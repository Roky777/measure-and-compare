const townMusic = new URL('../assets/audio/plaza-breeze.mp3',import.meta.url);
const musicLevel = .78;
let musicBytes;

export function prepareTownMusic(){
  return musicBytes??=fetch(townMusic,{priority:'low'})
    .then(response=>{
      if(!response.ok)throw new Error('Music failed to load');
      return response.arrayBuffer();
    })
    .catch(()=>{musicBytes=null;return null;});
}

// Pitches, start offsets, lengths, levels and optional ending pitches.
const tones = {
  tap: [[610,0,.063,.075,480]],
  pickup: [[420,0,.10,.083,720],[760,.042,.065,.039]],
  place: [[210,0,.095,.105,138],[450,.018,.09,.046]],
  weight: [[440,0,.14,.092],[680,.023,.12,.048]],
  pour: [[680,0,.125,.045,330],[495,.075,.17,.047,230]],
  undo: [[440,0,.095,.064,320]],
  correct: [[523,0,.16,.095],[659,.075,.16,.098],[784,.15,.20,.07]],
  wrong: [[294,0,.15,.087,260],[220,.072,.17,.069,180]],
  complete: [[523,0,.21,.097],[659,.095,.22,.094],[784,.19,.24,.089],[1047,.285,.32,.09],[523,.285,.29,.053]],
  drive: [[107,0,.42,.042,164],[214,0,.36,.022,290]],
  brake: [[405,0,.23,.050,140]],
  lift: [[195,0,.16,.055,262],[294,.105,.23,.060,440],[523,.29,.14,.039]]
};

const textures = {
  place:[.077,.06,900],
  pour:[.28,.087,1350],
  drive:[.37,.024,410],
  brake:[.23,.07,1500],
  lift:[.35,.034,700]
};

const vibration = {
  tap:9,pickup:12,place:15,weight:16,pour:13,undo:9,
  correct:[16,28,26],wrong:[22,44,13],complete:[18,35,22,38,34]
};

export class GameFeedback {
  constructor(muted){
    this.muted=muted;
    this.unlocked=false;
    this.effects=new Set();
    this.scene=[];
    document.addEventListener('visibilitychange',()=>this.sync());
  }

  unlock(){
    this.unlocked=true;
    this.sync();
  }

  setMuted(muted){
    this.muted=muted;
    if(muted){
      try{navigator.vibrate?.(0);}catch{}
    }
    this.sync();
  }

  get audible(){
    return this.unlocked&&!this.muted&&!document.hidden;
  }

  sync(){
    if(!this.audible){
      this.scene=[];
      for(const source of this.effects)source.stop();
      this.effects.clear();
      this.context?.suspend().catch(()=>{});
      return;
    }

    if(!this.context){
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext)return;
      try{
        this.context=new AudioContext();
        this.musicGain=this.context.createGain();
        this.musicGain.connect(this.context.destination);
      }catch{
        this.context=null;
        return;
      }
    }

    const ctx=this.context;
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    if(!this.musicBuffer&&!this.musicLoading){
      this.musicLoading=prepareTownMusic()
        .then(bytes=>bytes?ctx.decodeAudioData(bytes):null)
        .then(buffer=>{this.musicBuffer=buffer;this.startMusic();})
        .catch(()=>{})
        .finally(()=>{this.musicLoading=null;});
    }
    this.startMusic();
  }

  startMusic(){
    if(!this.audible||!this.musicBuffer||this.music)return;
    const now=this.context.currentTime;
    this.musicGain.gain.setValueAtTime(0,now);
    this.musicGain.gain.linearRampToValueAtTime(musicLevel,now+.85);
    this.music=this.context.createBufferSource();
    this.music.buffer=this.musicBuffer;
    this.music.loop=true;
    this.music.connect(this.musicGain);
    this.music.start(now);
  }

  track(source){
    this.effects.add(source);
    source.onended=()=>this.effects.delete(source);
  }

  cue(name,interactive=true){
    if(!this.audible)return;
    if(interactive&&vibration[name])this.haptic(name);
    const ctx=this.context;
    if(!ctx)return;
    const now=ctx.currentTime;
    for(const [pitch,offset,duration,volume,end] of tones[name]||[]){
      const osc=ctx.createOscillator(), envelope=ctx.createGain(), start=now+offset;
      osc.type=name==='wrong'||name==='place'?'triangle':'sine';
      osc.frequency.setValueAtTime(pitch,start);
      if(end)osc.frequency.exponentialRampToValueAtTime(end,start+duration);
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(volume,start+.014);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
      osc.connect(envelope).connect(ctx.destination);
      this.track(osc);
      osc.start(start);
      osc.stop(start+duration+.014);
    }
    if(textures[name])this.texture(now,textures[name]);
  }

  texture(now,[duration,volume,cutoff]){
    const ctx=this.context;
    if(!this.noise){
      this.noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.45),ctx.sampleRate);
      const samples=this.noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), envelope=ctx.createGain();
    source.buffer=this.noise;
    filter.type='lowpass';
    filter.frequency.value=cutoff;
    envelope.gain.setValueAtTime(.0001,now);
    envelope.gain.exponentialRampToValueAtTime(volume,now+.031);
    envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
    source.connect(filter).connect(envelope).connect(ctx.destination);
    this.track(source);
    source.start(now);
    source.stop(now+duration);
  }

  haptic(name){
    try{
      if(navigator.vibrate?.(vibration[name]))return;
      window.lib?.haptics?.play(name==='complete'||name==='correct'?'success':'tap');
    }catch{}
  }

  setScene(cues,start){
    this.scene=this.audible?cues.map(([delay,name])=>({time:start+delay,name})):[];
  }

  tick(time){
    while(this.scene.length&&this.scene[0].time<=time){
      const next=this.scene.shift();
      if(time-next.time<200)this.cue(next.name,false);
    }
  }
}

export function moveCue(type,advanced,finished){
  if(finished)return 'complete';
  if(type==='pour')return 'pour';
  if(type==='weight')return 'weight';
  if(type==='undo')return 'undo';
  if(type==='estimate'||type==='predict')return 'tap';
  return advanced?'correct':'place';
}

export function sceneCues(s,part){
  if(!s)return [];
  if(part==='intro'){
    return ({
      'ramp-blocks':[[45,'drive'],[760,'brake']],
      'ramp-label':[[700,'drive'],[936,'place']],
      'ramp-metres':[[45,'drive'],[760,'brake']],
      'lift-parcels':[[45,'drive'],[1110,'place']],
      'juice-full':[[520,'tap'],[684,'weight']]
    })[s.job.id]||[];
  }
  if(s.station==='balance')return [[90,'lift'],[1020,'place']];
  if(s.station==='juice')return [[135,'pour'],[470,'pour']];
  if(s.job.unit==='cm')return [[635,'place'],[805,'drive'],[1490,'pour']];
  if(s.job.unit==='m')return [[100,'drive'],[1780,'place'],[1960,'pour']];
  return [[100,'drive']];
}
