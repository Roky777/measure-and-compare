import {coachHand, createCoach} from '../../../shared/coach.js?v=2';
import {Brush, WIDTH, loadArt} from './art.js?launch=3';
import {JOBS, newJob, playMove, readProgress, recordJob, measuredValue, cups} from './state.js';
import {STORY_INTRO_MS, currentTilt, draw} from './view.js?guide=2';
import {COPY, STORIES, direction} from './directions.js';
import {dropTarget, isDrag} from './drag.js';
import {GameFeedback, moveCue, prepareTownMusic, sceneCues} from './feedback.js?launch=2';
import {pourLevel} from './juice-pour.js';
import {finishLaunch, loadLaunchScene, setLaunchProgress, showLaunchError} from '../../../shared/launch.js?v=3';

const root = document.querySelector('#measure');
const controls = document.querySelector('#controls');
const updates = document.querySelector('#updates');
const storage = {
  getItem(key) {
    try { return globalThis.localStorage.getItem(key); } catch { return null; }
  },
  setItem(key, value) {
    try { globalThis.localStorage.setItem(key, value); } catch {}
  }
};
const stationLessons = {
  ramp: {phase:'measure', actions:['ruler','slot'], pick:'Pick up a measuring piece.', drop:'Put it on the marked spot.'},
  balance: {phase:'compare', actions:['load'], pick:'Pick up a parcel.', drop:'Put it on its pan.'},
  juice: {phase:'measure', actions:['pour'], pick:'Pick up the scoop.', drop:'Tap a jug to pour.'}
};
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

class MeasureGame {
  constructor(art) {
    this.coach = createCoach('measure');
    this.canvas = root.querySelector('canvas');
    this.b = new Brush(this.canvas.getContext('2d'), art);
    this.progress = readProgress(storage);
    try { this.muted = storage.getItem('measure-compare:muted') === 'true'; } catch { this.muted = false; }
    this.feedback = new GameFeedback(this.muted);
    this.motion = !motionPreference.matches;
    this.time = this.entered = this.lastInput = performance.now();
    this.scaleTilt = 0;
    this.buttons = new Map();
    this.hits = [];
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(root);
    window.addEventListener('resize', () => this.resize());
    motionPreference.addEventListener('change', e => { this.motion = !e.matches; });
    root.addEventListener('pointerdown', e => this.down(e));
    root.addEventListener('pointermove', e => this.move(e));
    root.addEventListener('pointerup', e => this.up(e));
    root.addEventListener('pointercancel', e => this.cancelPointer(e));
    root.addEventListener('lostpointercapture', e => this.cancelPointer(e));
    window.addEventListener('blur', () => { this.pointer = null; });
    window.addEventListener('keydown', e => {
      if(e.key === 'Escape' && this.s && this.s.phase !== 'payoff'){
        e.preventDefault();
        this.keyboard = true;
        this.feedback.unlock();
        this.feedback.cue('tap');
        this.open();
      }
    });
    this.frame = time => {
      this.time = time;
      this.feedback.tick(time);
      if(this.sceneUntil && (!this.motion||time>=this.sceneUntil)){
        this.sceneUntil=0;
        this.announce(COPY[direction(this.s)]);
      }
      const tilt=currentTilt(this.s);
      this.scaleTilt = this.motion ? this.scaleTilt + (tilt-this.scaleTilt)*.18 : tilt;
      this.syncButtons(draw(this));
      requestAnimationFrame(this.frame);
    };
  }

  resize() {
    const {width,height}=root.getBoundingClientRect();
    if(!width||!height)return;
    const scale=Math.min(width/WIDTH,height/940);
    const dpr=Math.min(window.devicePixelRatio||1,2,2560/Math.max(width,height));
    const pixelsWide=Math.round(width*dpr), pixelsHigh=Math.round(height*dpr);
    if(this.viewport?.width===width/scale&&this.viewport.height===height/scale&&
      this.viewport.scale===scale&&this.canvas.width===pixelsWide&&this.canvas.height===pixelsHigh)return;
    this.viewport={width:width/scale,height:height/scale,scale};
    this.canvas.width=pixelsWide;
    this.canvas.height=pixelsHigh;
    this.b.c.setTransform(pixelsWide/this.viewport.width,0,0,pixelsHigh/this.viewport.height,0,0);
    this.pointer=this.autoMove=null;
    this.syncButtons(draw(this));
  }

  announce(text) {
    updates.textContent = text;
  }

  open(station, round = 0) {
    this.s = station ? newJob(station,round) : null;
    this.scaleTilt = 0;
    this.entered = this.lastInput = this.time;
    const story=this.s&&STORIES[this.s.job.id];
    this.sceneUntil = story&&this.motion ? this.time+(story.introMs??STORY_INTRO_MS) : 0;
    this.feedback.setScene(this.sceneUntil?sceneCues(this.s,'intro'):[],this.time);
    this.selected = this.pointer = this.autoMove = null;
    this.pourEffects = [];
    this.feedbackUntil = 0;
    this.help = false;
    this.announce(this.sceneUntil?story.intro:this.s?COPY[direction(this.s)]:'Choose a station.');
    if(this.keyboard)this.nextFocus = true;
  }

  point(e) {
    const bounds=root.getBoundingClientRect();
    const {width,height}=this.viewport;
    return {x:(e.clientX-bounds.x)*width/bounds.width,y:(e.clientY-bounds.y)*height/bounds.height};
  }

  hit(p) {
    return this.hits.findLast(h => Math.abs(p.x-h.x)<=h.w/2 && Math.abs(p.y-h.y)<=h.h/2);
  }

  down(e) {
    if(this.pointer||e.button!==0)return;
    const p=this.point(e),start=this.hit(p);
    this.keyboard=false;
    this.lastInput=this.time;
    this.help=false;
    this.autoMove=null;
    if(!start)return;
    e.preventDefault();
    this.feedback.unlock();
    this.pointer={...p,origin:p,start,id:e.pointerId,dragging:false};
    try { root.setPointerCapture(e.pointerId); } catch {}
  }

  move(e) {
    const a=this.pointer;
    if(a?.id!==e.pointerId)return;
    const p=this.point(e);
    a.x=p.x;a.y=p.y;
    const dragging=isDrag(a,p,this.viewport.scale);
    if(dragging&&!a.dragging)this.feedback.cue('pickup');
    a.dragging=dragging;
  }

  up(e) {
    const start=this.pointer;
    if(start?.id!==e.pointerId)return;
    this.pointer=null;
    const p=this.point(e);
    if(isDrag(start,p,this.viewport.scale)){
      const target=dropTarget(this.hits,start,p,this.viewport.scale);
      this.selected=target?start.start:null;
      if(target)this.activate(target);
      else this.feedback.cue('undo');
    }else{
      const target=this.hit(p);
      if(target?.key===start.start.key)this.activate(target);
    }
  }

  cancelPointer(e) {
    if(this.pointer?.id===e.pointerId)this.pointer=null;
  }

  teachMove(hits) {
    const s=this.s, lesson=stationLessons[s?.station];
    if(!lesson||this.sceneUntil||this.help||this.pointer?.dragging)return this.coach.hide();
    if(s.phase==='estimate'){
      const guess=hits.filter(hit=>hit.action.type==='estimate');
      return this.coach.show('estimate',this.buttons.get(guess[Math.floor(guess.length/2)]?.key),
        'Tap any guess. Then we’ll measure!',false);
    }
    if(s.station==='ramp'&&s.phase==='apply'){
      const target=this.selected?hits.find(hit=>hit.action.type==='fit'):
        hits.find(hit=>hit.role==='source');
      return this.coach.show('fit-board',this.buttons.get(target?.key),
        this.selected?'Tap the gap or drag the piece there.':'Pick a piece that fits the gap.',Boolean(this.selected));
    }
    if(s.phase!==lesson.phase||this.coach.done(s.station))return this.coach.hide();
    const drop=hits.find(hit=>hit.autoSource&&lesson.actions.includes(hit.action.type)&&
      (!this.selected||this.selected.key===hit.autoSource));
    const key=this.selected?drop?.key:drop?.autoSource;
    this.coach.show(s.station,this.buttons.get(key),this.selected?lesson.drop:lesson.pick);
  }

  syncButtons(hits) {
    const {width,height}=this.viewport;
    const active=new Set();
    for(const h of hits){
      active.add(h.key);
      let button=this.buttons.get(h.key);
      if(!button){
        button=document.createElement('button');button.type='button';
        const useKeyboard=()=>{
          const current=this.hits.find(hit=>hit.key===h.key);
          if(current){this.pointer=null;this.keyboard=true;this.activate(current);}
        };
        button.onclick=e=>{if(e.detail===0)useKeyboard();};
        button.onkeydown=e=>{
          if(e.key!=='Enter' && e.key!==' ')return;
          e.preventDefault();
          if(!e.repeat)useKeyboard();
        };
        controls.append(button);
        this.buttons.set(h.key,button);
      }
      if(button.getAttribute('aria-label')!==h.label)button.setAttribute('aria-label',h.label);
      const chosen=h.role==='source' ? String(this.selected?.key===h.key) : null;
      if(chosen!==null && button.getAttribute('aria-pressed')!==chosen)button.setAttribute('aria-pressed',chosen);
      for(const [prop,val] of Object.entries({left:(h.x-h.w/2)*100/width,top:(h.y-h.h/2)*100/height,
        width:h.w*100/width,height:h.h*100/height})){
        const value=val.toFixed(3)+'%';
        if(button.style[prop]!==value)button.style[prop]=value;
      }
    }
    for(const [key,button] of this.buttons){
      if(!active.has(key)){button.remove();this.buttons.delete(key);}
    }
    this.teachMove(hits);
    if(this.nextFocus){
      const h=hits.find(hit=>hit.suggested)||hits.find(hit=>!['home','sound','hint'].includes(hit.key));
      if(h){this.buttons.get(h.key).focus({preventScroll:true});this.nextFocus=false;}
    }
  }

  activate(hit) {
    const {type,id}=hit.action;
    const s=this.s;
    this.feedback.unlock();
    this.lastInput=this.time;
    if(type!=='hint')this.help=false;
    if(type==='sound'){
      this.muted=!this.muted;
      storage.setItem('measure-compare:muted',String(this.muted));
      this.feedback.setMuted(this.muted);
      if(!this.muted)this.feedback.cue('tap');
      return;
    }
    if(type==='start'){
      const unfinished=JOBS[id].findIndex(job=>!this.progress[job.id]);
      this.open(id,unfinished<0?0:unfinished);
      this.feedback.cue('tap');
      return;
    }
    if(type==='menu'||type==='next'||type==='replay'){
      if(type!=='menu'&&!s)return;
      this.feedback.cue('tap');
      if(type==='menu'||type==='next'&&s.round===2)return this.open();
      return this.open(s.station,s.round+Number(type==='next'));
    }
    if(!s||s.phase==='payoff'||this.sceneUntil)return;
    if(type==='hint'){
      this.feedback.cue('tap');
      this.help=true;
      this.lastInput=this.time-720;
      this.announce(s.phase==='estimate'?COPY['any-guess']:'Look for the helping hand.');
      return;
    }
    if(hit.role==='source'){
      this.selected=this.selected?.key===hit.key?null:hit;
      this.feedback.cue(this.selected?'pickup':'tap');
      this.announce(s.phase==='apply'||s.phase==='transfer-fit'?COPY[direction(s,this.selected)]:this.selected?hit.label:COPY[direction(s)]);
      if(this.selected){
        if(this.keyboard){
          const targets=this.hits.filter(h=>h.role==='target');
          const focus=type==='pick'&&hit.key.startsWith('parcel-')
            ? targets.find(h=>h.action.id===Number(hit.key.at(-1))) : targets[0];
          this.buttons.get(focus?.key)?.focus();
        }
      }
      return;
    }
    let measure=hit.action, automatic;
    if(hit.role==='target'){
      const selected=this.selected || this.hits.find(h=>h.key===hit.autoSource);
      if(!selected || type==='load' && selected.key!=='parcel-'+id){
        this.selected=null;
        this.feedback.cue(selected?'wrong':'tap');
        this.announce(hit.label);
        return;
      }
      if(type==='fit')measure={...measure,id:selected.action.amount};
      if(!this.selected)automatic=selected;
      this.selected=null;
    }
    const before=s.phase, previousDirection=direction(s), misses=s.misses;
    if(!playMove(s,measure)){
      this.feedback.cue('wrong');
      if(s.misses>misses){
        this.feedbackUntil=this.time+1800;
        this.announce(COPY.retry+' '+COPY[direction(s)]);
      }
      return;
    }
    const lesson=stationLessons[s.station];
    if(before===lesson.phase&&lesson.actions.includes(type))this.coach.complete(s.station);
    if(type==='estimate')this.coach.complete('estimate');
    if(type==='fit'&&before==='apply')this.coach.complete('fit-board');
    this.feedbackUntil=0;
    if(automatic&&type!=='pour')this.autoMove={from:automatic,to:hit,at:this.time};
    if(type==='pour'){
      const {fills,capacities}=cups(s),to=fills[id]/capacities[id];
      const previous=this.pourEffects[id];
      const from=previous ? pourLevel(previous.from,previous.to,this.time-previous.at) : (fills[id]-1)/capacities[id];
      this.pourEffects[id]={from,to,at:this.time};
    }
    if(type==='serve'&&before!==s.phase)this.pourEffects=[];
    if(before!==s.phase){
      this.entered=this.time;
      this.selected=null;
      if((before==='apply'||before==='measure')&&s.phase==='transfer'&&this.motion)this.sceneUntil=this.time+STORY_INTRO_MS;
      if(this.motion&&(this.sceneUntil||s.phase==='payoff'))this.feedback.setScene(sceneCues(s,'finish'),this.time);
      if(this.keyboard)this.nextFocus=true;
    }else if(hit.role==='target' && this.keyboard){
      this.nextFocus=true;
    }
    const story=STORIES[s.job.id];
    if(s.phase==='payoff'){
      recordJob(s,this.progress);
      storage.setItem('measure-compare:v1',JSON.stringify(this.progress));
      this.announce(story
        ? COPY[story.ending]
        : 'You estimated '+s.guess+'. The measured result was '+measuredValue(s)+'.');
    }else if(this.sceneUntil){
      this.announce(story.firstDone);
    }else if(previousDirection!==direction(s)){
      this.announce(COPY[direction(s)]);
    }else this.announce(hit.label);
    this.feedback.cue(moveCue(type,before!==s.phase,s.phase==='payoff'));
  }
}

try {
  setLaunchProgress(10);
  const art = await loadArt((loaded,total)=>setLaunchProgress(10+76*loaded/total));
  const game = new MeasureGame(art);
  await loadLaunchScene(root, [coachHand, './assets/menu-play-gloss.webp'], 86, [], false);
  if (!game.muted) void prepareTownMusic();
  finishLaunch(() => {
    root.inert = false;
    game.feedback.unlock();
    requestAnimationFrame(game.frame);
    if(new URLSearchParams(location.search).has('debug'))window.__MEASURE_GAME=game;
  });
}catch(error){
  console.error(error);
  if (!showLaunchError()) {
    root.inert=false;
    const button=document.createElement('button');
    button.type='button';button.className='retry';button.setAttribute('aria-label','Reload the game');
    button.onclick=()=>location.reload();
    controls.append(button);
  }
}
