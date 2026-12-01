import {WIDTH, HEIGHT, floor, ruler, vessel} from './art.js';
import {VESSELS} from './art-frames.js';
import {JOBS, STATIONS, cups, measuredValue, recommendedStation, tilt, weighing} from './state.js';

import {STORIES, direction} from './directions.js';
import {dragCenter} from './drag.js';
import {juiceStory, liftStory} from './story-scenes.js';
import {pourLevel, pouringVessel, POUR_MS} from './juice-pour.js';
const toolNames = {block:'wooden block',ruler:'centimetre ruler',strip:'metre strip',weight:'counterweight',scoop:'full scoop'};
const mid = [221, 493];
export const STORY_INTRO_MS = 1450;

function control(v, key, x, y, w, h, label, action, role) {
  const {dx=0,dy=0,scale=1}=v.section||{};
  v.hits.push({key,x:dx+x*scale,y:dy+y*scale,w:w*scale,h:h*scale,label,action,role});
  return v.hits.at(-1);
}

// Draw a group and register its controls in the same viewport coordinates.
function section(v, dx, dy, paint, scale=1) {
  const {c}=v.b;
  v.section={dx,dy,scale};
  c.save();
  c.translate(dx,dy);
  c.scale(scale,scale);
  paint();
  c.restore();
  v.section=null;
}

function iconButton(v, key, x, y, icon, label, action, chosen = false, width = 70) {
  v.b.sprite(chosen?'play-green-face':'play-button-face',x,y,width,70,true);
  v.b.signal(icon,x,y,40);
  return control(v,key,x,y,width,74,label,action);
}

function caption(b, key, x, y, width=550, height=42) {
  b.sprite('copy-'+key,x,y,width,height);
}

function held(v,key) {
  return v.pointer?.dragging&&v.pointer.start.key===key;
}

function item(v, key, kind, x, y, w, h, role, action, label) {
  const b=v.b, selected = v.selected?.key === key;
  if(role==='source') b.plate(x,y,w,h,selected);
  if(!held(v,key))b.sprite(kind,x,y,w-16,h-16);
  const hit=control(v,key,x,y,w,h,label || kind,action,role);
  if(role==='source')hit.preview={art:kind,w:w-16,h:h-16};
  return hit;
}

function menu(v) {
  const {b,viewport:{width,height}}=v, primary=recommendedStation(v.progress);
  const step=height*.204;
  const x=width/2, cardWidth=616, cardHeight=Math.min(196,step-18);
  const artworkX=x-96, playX=x+199;
  // The town ends just below the top fifth of the source PNG.
  const horizon=Math.max(height,width*1.5)*.232;
  const firstY=Math.max(height*.352,horizon+18+cardHeight/2);
  STATIONS.forEach((station,index)=>{
    const y=firstY+index*step;
    const earned=JOBS[station.id].filter(job=>v.progress[job.id]).length;
    b.sprite('menu-caramel-card',x,y,cardWidth,cardHeight,true);
    b.sprite('menu-story-'+station.id,artworkX,y-5,350,124);
    b.sprite('menu-play-gloss',playX,y-11,144,76);
    for(let i=0;i<earned;i++){
      b.sprite('menu-star',playX+(i-(earned-1)/2)*31,y+41,24);
    }
    const hit=control(v,'station-'+station.id,x,y,cardWidth,cardHeight,station.name,{type:'start',id:station.id});
    hit.suggested=station.id===primary.id;
  });
}

function bridgeOpening(s) {
  return s.job.id==='ramp-blocks'&&s.phase==='compare';
}

function laterRampOpening(s) {
  return s.station==='ramp'&&s.round>0&&s.phase==='compare';
}

function compareLengths(v,offsetY=0) {
  const {s,b}=v,j=s.job, origin=160;
  const art=j.unit==='m'?['board-metre','board-two-metres']:['board-short','board-long'];
  if(j.vertical){
    const baseline=718+offsetY;
    floor(b,baseline,110,609);
    if(s.misses)b.segment('guide-active',111,baseline,609,baseline,6);
    j.lengths.forEach((n,i)=>{
      const x=mid[i], h=n*28, bottom=baseline-(i===j.align&&!s.aligned?60:0), y=bottom-h/2;
      if(i!==j.align||!held(v,'post'))b.sprite('post',x,y,106,h,true);
      if(s.aligned) {
        control(v,'compare-'+i,x,y,148,h,'Post '+(i+1),{type:'compare',id:i});
      }else if(i===j.align){
        const post=control(v,'post',x,y,137,h,'Move the floating post to the line',{type:'pick',id:'post'},'source');
        post.preview={art:'post',w:106,h,exact:true};
        post.dropOffset={x:0,y:h/2};
        control(v,'align-'+i,x,baseline+1,141,62,'Place the post on the shared line',{type:'align',id:i},'target').autoSource='post';
      }
    });
  }else if(s.aligned){
    j.lengths.forEach((amount,i)=>{
      const y=(bridgeOpening(s)?590:490)+i*139+offsetY,len=(j.unit==='m'?205:64)*amount;
      b.sprite(art[i],origin+len/2,y,len,83);
      control(v,'compare-'+i,origin+len/2,y,len+24,116,i===0?'Upper board':'Lower board',{type:'compare',id:i});
    });
  }else{
    b.segment(s.misses?'guide-active':'guide',origin,447+offsetY,origin,722+offsetY,s.misses?6:4.5);
    j.lengths.forEach((amount,i)=>{
      const y=490+i*150+offsetY,len=205*amount, start=origin+(i===j.align?62:0), x=start+len/2;
      if(i!==j.align||!held(v,'plank'))b.sprite(art[i],x,y,len,83);
      if(i===j.align){
        const plank=control(v,'plank',x,y,len,99,'Move the plank to the shared line',{type:'pick',id:'plank'},'source');
        plank.preview={art:art[i],w:len,h:83};
        plank.dropOffset={x:-len/2,y:0};
        control(v,'align-'+i,origin-10,y,66,106,'Align the left edge',{type:'align',id:i},'target').autoSource='plank';
      }
    });
  }
}

function choiceTool(v) {
  const {s,b}=v, j=s.job;
  if(j.unit==='cm')b.sprite('orange-sign',360,494,245,183);
  else sideCrossing(b,360,540,518,{stream:true});
  ['cm','m'].forEach((unit,i)=>{
    const x=mid[i];
    const y=715+(v.pointer?.start.key==='unit-'+unit?4:0);
    b.sprite('estimate-face',x,y,218,150);
    lengthTool(b,unit,x,y-22);
    b.number(unit,x,y+30,36);
    control(v,'unit-'+unit,x,715,218,150,'Use '+(unit==='cm'?'centimetres':'metres'),{type:'unit',id:unit});
  });
}

function lengthTool(b,unit,x,y){
  if(unit==='m'){
    b.sprite('board-stream-strip',x,y,168,31);
    for(const dx of [-61,61])b.segment('beam-highlight',x+dx,y-7,x+dx,y+7,2.5);
  }else{
    b.sprite('ruler-maple-short',x,y,138,34);
    for(let i=0;i<9;i++){
      const mark=x-53+i*13.25;
      b.segment('tick',mark,y-9,mark,y+(i%4===0?6:0),2);
    }
  }
}

// Coordinates on the banks PNGs where the flat crossing surface begins and ends.
const bridgeWidth=1180;
function sideCrossing(b,x,groundY,width,{short=false,stream=false,approach,across}={}){
  const land=stream?'ramp-stream-banks':short?'bridge-side-short':'bridge-side-banks';
  const scale=width/bridgeWidth;
  // The bank edges are authored in the original illustration's coordinates.
  const landWidth=(short&&!stream?1018:1180)*scale;
  const landHeight=landWidth*b.art[land][4]/b.art[land][3];
  const landX=x-landWidth/2;
  const left=landX+(stream?291:348)*scale, right=landX+(stream?888:short?670:832)*scale;
  b.sprite(land,x,groundY+landHeight*(stream?.26:.22),landWidth,landHeight);
  if(stream){
    const stallX=landX+landWidth-width*.057;
    drawStall(b,stallX,groundY,width*.107);
  }
  const crossing=across!==undefined;
  if(crossing){
    const deckWidth=right-left+14*scale;
    const deckHeight=deckWidth*b.art['bridge-deck'][4]/b.art['bridge-deck'][3];
    b.sprite('bridge-deck',(left+right)/2,groundY+deckHeight/2,deckWidth,deckHeight);
  }

  const carW=width*(stream?.155:.158);
  const wait=left-carW/2-8*scale;
  let carX=wait, noseDip=0;
  if(crossing){
    const t=Math.min(1,across/1100), travel=t*t*(3-2*t);
    const lastX=right+carW*(stream?.34:.66);
    carX=wait+(lastX-wait)*travel;
  }else if(approach!==undefined){
    const t=Math.min(1,approach/770);
    carX=landX+carW*.54+(wait-landX-carW*.54)*t;
    const braking=(approach-740)/390;
    if(braking>0&&braking<1){
      noseDip=.095*Math.sin(braking*Math.PI*2)*(1-braking);
      b.c.save();
      b.c.globalAlpha=(1-braking)*.86;
      b.sprite('bridge-brake-dust',carX-carW*.5,groundY-4,carW*.68,carW*.31);
      b.c.restore();
    }
  }
  b.c.save();
  b.c.translate(carX,groundY);
  b.c.rotate(noseDip);
  if(stream)drawVan(b,0,0,carW,true);
  else drawCustomer(b,0,0,carW);
  b.c.restore();
  return {left,right};
}

function estimate(v) {
  const {b,s}=v,j=s.job;
  if(s.station==='ramp'){
    if(j.unit==='cm')b.sprite('orange-sign',360,518,326,81);
    else sideCrossing(b,360,528,570,{stream:j.unit==='m'});
  }else if(s.station==='balance'){
    drawScale(v, false, 551);
  }else {
    vessel(b,'flask',219,602,0,.82);
    vessel(b,'jug',477,602,0,.82);
    if(s.prediction!==null)b.signal('question',mid[s.prediction],627,27);
  }
  if(j.unit==='cm' || j.unit==='m')lengthTool(b,j.unit,360,707);
  else b.sprite(j.tool,360,707,j.large?119:88);
  b.signal('question',459,709,42);
  j.guesses.forEach((n,i)=>{
    const x=154+i*206;
    const key='estimate-'+n;
    const y=843+(v.pointer?.start.key===key?4:0);
    b.sprite('estimate-face',x,y,175,134);
    if(j.unit==='cm'||j.unit==='m'){
      b.number(n,x,y-14,52);
      b.number(j.unit,x,y+29,25);
    }else{
      b.number(n,x,y-27,49);
      const columns=n<=4?n:Math.ceil(n/2);
      for(let p=0;p<n;p++){
        const row=Math.floor(p/columns);
        const rowCount=Math.min(columns,n-row*columns);
        const iconY=y+(n<=4?27:14+row*21);
        b.sprite(j.tool,x+(p%columns-(rowCount-1)/2)*27,iconY,23,22);
      }
    }
    control(v,key,x,843,175,134,'Estimate '+n+' '+(j.unit||toolNames[j.tool]),{type:'estimate',id:n});
  });
  if(v.help)caption(b,'any-guess',360,929,262,25);
}

function fitChoices(v, x, y, maximum) {
  const {job,phase}=v.s, n=job.target;
  const correct=phase==='transfer-fit'?job.transfer:n;
  const shorter=job.transfer || (n===2 ? 1 : n-2);
  const options=[shorter,n];
  if(v.s.round===1)options.reverse();
  options.forEach((amount,i)=>{
    const art=amount===n?'board-long':'board-short';
    item(v,amount===correct?'board':'short-board',art,x+i*241,y,maximum*amount/n,85,'source',
      {type:'pick',id:'plank',amount},'Pick up the board measuring '+amount);
  });
}

function measureLength(v) {
  const {s,b}=v,j=s.job;
  if(j.unit==='cm'){
    const x=121, step=46, span=step*10, endpoint=x+step*j.target;
    const center=(x+endpoint)/2;
    b.sprite('board-sign',center,503,endpoint-x,83);
    b.sprite('orange',center,503,46);
    b.segment('measure-line',x,454,x,688,4.5);
    if(s.ruler){
      ruler(b,x,565,span,10);
      b.segment('guide-active',endpoint,471,endpoint,611,4.5);
      if(s.phase==='measure'){
        for(const n of j.guesses){
          const tick=x+n*step;
          b.sprite('coin-circle',tick,716,58);
          b.number(n,tick,717,24);
          control(v,'read-'+n,tick,716,63,70,'Read '+n+' centimetres',{type:'read',id:n});
        }
      }
    }else{
      control(v,'zero',x+26,610,103,105,'Align zero with the left end',{type:'ruler',id:0},'target').autoSource='ruler';
      if(!held(v,'ruler'))ruler(b,130,786,span,10);
      const tool=control(v,'ruler',360,826,475,114,'Pick up the ruler',{type:'pick',id:'ruler'},'source');
      tool.preview={ruler:true,w:span,count:10};
      tool.dropOffset={x:-span/2,y:0};
    }
    if(s.phase==='apply') {
      const postX=355;
      b.sprite('post',postX,795,100,194,true);
      control(v,'fit',postX,769,182,76,'Fit the measured sign to its post',{type:'fit',id:j.target},'target');
      fitChoices(v,226,859,168);
    }
    return;
  }
  const short=s.phase==='transfer'||s.phase==='transfer-fit';
  const fitting=s.phase==='apply'||s.phase==='transfer-fit';
  const count=short?j.transfer:j.target, placed=short?s.transferSlots:s.slots;
  const deckY=566;
  const {left,right}=sideCrossing(b,360,deckY,586,{short,stream:j.unit==='m'});
  const step=(right-left)/count;
  const h=j.unit==='m'?27:step-2;
  if(fitting){
    control(v,'fit',(left+right)/2,deckY+12,right-left,70,'Place the board across the gap',{type:'fit',id:count},'target');
    fitChoices(v,240,826,210);
  }else{
    const piece=j.unit==='m'?'board-stream-strip':'block';
    for(let i=0;i<count;i++){
      const cx=left+step*(i+.5), cy=deckY+h/2;
      if(i<placed){
        b.sprite(piece,cx,cy,step-2,h);
        if(j.unit==='m')b.number('1 m',cx,cy,21);
      }else b.sprite('ghost',cx,cy,step-3,h,true);
      const hit=control(v,'slot-'+i,cx,cy,step,Math.max(63,h+28),'Measuring space '+(i+1),
        {type:'slot',id:i},'target');
      if(i===placed)hit.autoSource='unit-piece';
    }
    if(j.unit==='m'){
      b.plate(360,827,285,103,v.selected?.key==='unit-piece');
      if(!held(v,'unit-piece')){
        b.sprite(piece,360,827,step-2,h);
        b.number('1 m',360,827,21);
      }
      control(v,'unit-piece',360,827,285,112,'Pick up a one metre strip',{type:'pick',id:'strip'},'source')
        .preview={art:piece,w:step-2,h,label:'1 m'};
    }else item(v,'unit-piece','block',360,831,117,106,'source',{type:'pick',id:'block'},'Pick up a wooden block');
  }
  if(placed)iconButton(v,'undo',116,fitting?890:832,'minus','Remove the last unit',{type:'undo'});
}

function drawScale(v, compare, pivot=582) {
  const {s,b}=v,j=s.job,d=v.scaleTilt,left=mid[0],right=mid[1];
  b.sprite('shadow',357,pivot+127,278,46,true);
  b.sprite('scale-stand',357,pivot+21,185,212,true);
  const panY=[pivot+46+d*42,pivot+46-d*42];
  b.segment('beam',left,panY[0]-83,right,panY[1]-83,18);
  b.segment('beam-highlight',left,panY[0]-87,right,panY[1]-87,5);
  b.sprite('pivot',357,pivot-37,39);
  for(let i=0;i<2;i++){
    const x=mid[i],y=panY[i];
    for(const side of [-1,1])b.segment('rope',x,y-82,x+side*79,y,4.5);
    b.sprite('scale-pan',x,y+3,178,43,true);
    if(compare ? s.loaded[i] : i===0){
      const id=compare?j.art[i]:s.phase==='transfer'?'large-parcel':j.art[j.answer==='equal'?0:j.answer];
      const size={parcel:91,'large-parcel':120,stone:58}[id];
      b.sprite(id,x,y-4-size*.36,size,size);
    }else if(!compare && i===1){
      const n=weighing(s).weights;
      for(let k=0;k<n;k++){
        const row=Math.floor(k/4), len=Math.min(4,n-row*4), step=35;
        b.sprite('weight',x+(k%4-(len-1)/2)*step,y-23-row*31,40,49);
      }
      if(n)b.number(n,x,y+34,25);
    }
  }
  return panY;
}

function compareBalance(v,story=false) {
  const {b,s}=v,j=s.job;
  const pans=drawScale(v,true,story?670:582);
  j.art.forEach((art,i)=>{
    if(!s.loaded[i]){
      const x=mid[i];
      const parcelX=story?x+(i===0?-28:28):x;
      item(v,'parcel-'+i,art,parcelX,821,story?128:143,story?105:119,'source',
        {type:'pick',id:art},'Pick up parcel '+(i+1));
      control(v,'pan-'+i,x,pans[i]-15,173,145,'Put parcel '+(i+1)+' on the balance',{type:'load',id:i},'target').autoSource='parcel-'+i;
    }
  });
  if(s.loaded.every(Boolean) && Math.abs(v.scaleTilt-currentTilt(s))<.14){
    if(j.answer==='equal') iconButton(v,'compare-equal',360,829,'equal','The two parcels weigh the same',{type:'compare',id:'equal'},true,140);
    for(let i=0;i<2;i++)control(v,'compare-'+i,mid[i],pans[i]-32,144,150,'Choose parcel '+(i+1),{type:'compare',id:i});
  }
}

function balanceWork(v) {
  const {b,s}=v;
  const pans=drawScale(v,false);
  const {weights,target}=weighing(s);
  item(v,'weight','weight',539,819,132,112,'source',{type:'pick',id:'weight'},'Pick up one counterweight');
  control(v,'weight-pan',mid[1],pans[1]-21,158,145,'Put one counterweight on the pan',{type:'weight'},'target').autoSource='weight';
  if(weights)iconButton(v,'undo',171,819,'minus','Take one weight off',{type:'undo'});
  if(weights===target){
    iconButton(v,'lift',351,819,'check','Raise the balanced lift',{type:'lift'},true,108);
  }
}

function predictJuice(v) {
  const {b}=v,cardY=591,cardW=242,cardH=288,scale=.81;
  ['flask','jug'].forEach((kind,i)=>{
    const x=220+i*280,key='predict-'+i;
    const lift=v.pointer?.start.key===key?4:0;
    const {center,width}=VESSELS[kind];
    b.sprite('jug-choice-face',x,cardY+lift,cardW,cardH);
    vessel(b,kind,x+(center-width/2)*scale,cardY+95+lift,0,scale);
    control(v,key,x,cardY,cardW,cardH,i===0?'Predict the tall jug holds more':'Predict the wide jug holds more',{type:'predict',id:i});
  });
}

function compareJuice(v,story=false) {
  const {b,s}=v,j=s.job;
  // Show the target fill level as a picture apart from the three choices.
  vessel(b,'cup',360,story?664:492,j.levels[j.answer]/2,story?.47:.60);
  b.signal('equal',360,story?685:538,story?32:62);
  for(let i=0;i<3;i++){
    const x=story?154+206*i:144+216*i;
    const y=story?776:691,w=story?146:163,h=story?146:234;
    b.plate(x,y,w,h);
    vessel(b,'cup',x,story?821:765,j.levels[i]/2,story?.74:1.1);
    control(v,'compare-'+i,x,y,w,h,
      ({0:'Empty cup',1:'Half-full cup',2:'Full cup'})[j.levels[i]],{type:'compare',id:i});
  }
}

function pour(v) {
  const {b,s}=v,j=s.job;
  const {capacities,fills}=cups(s);
  const serving=s.phase==='apply'||s.phase==='transfer-fit';
  const followUp=s.phase==='transfer'||s.phase==='transfer-fit';
  const lower=followUp?24:0;
  for(let i=0;i<2;i++){
    const x=mid[i], bottom=699+lower,full=fills[i]===capacities[i];
    const size=followUp?(i===0?1.14:.75):1, mouth=bottom-(i===0?213:147)*size;
    const effect=v.pourEffects?.[i];
    const elapsed=v.motion&&effect?v.time-effect.at:Infinity;
    const level=elapsed<POUR_MS?pourLevel(effect.from,effect.to,elapsed):fills[i]/capacities[i];
    pouringVessel(b,i===0?'flask':'jug',x,bottom,level,size,elapsed);
    if(full&&!serving&&elapsed>=POUR_MS)b.signal('check',x+79,mouth+42,42);
    b.number(fills[i],x,739+lower,38);
    for(let n=0;n<fills[i];n++)b.sprite('pip',x+(n-(fills[i]-1)/2)*17,768+lower,9);
    if(serving){
      const top=mouth-18;
      control(v,'serve-'+i,x+(i===0?0:22),(top+bottom)/2,i===0?192:240,bottom-top,
        'Serve from container '+(i+1),{type:'serve',id:i});
    }else if(!full){
      const top=mouth-38;
      control(v,'pour-'+i,x+(i===0?0:22),(top+bottom)/2,i===0?192:240,bottom-top,
        'Add one scoop to container '+(i+1),{type:'pour',id:i},'target').autoSource='scoop';
    }
  }
  if(!serving){
    item(v,'scoop','scoop',360,855,j.large?183:138,107,'source',{type:'pick',id:'scoop'},'Pick up a full scoop');
  }
}

function ease(t){
  const progress=Math.max(0,Math.min(1,t));
  return progress*progress*(3-2*progress);
}

function drawCustomer(b,x,groundY,width){
  const height=width*b.art['bridge-car'][4]/b.art['bridge-car'][3];
  b.sprite('bridge-car',x,groundY-height/2,width,height);
}

function drawVan(b,x,groundY,width,loaded){
  const height=width*b.art['delivery-van'][4]/b.art['delivery-van'][3];
  b.sprite('delivery-van',x,groundY-height/2,width,height);
  if(loaded)drawCrate(b,x-width*.24,groundY-height*.52,width*.37);
}

function drawCrate(b,x,bottom,width){
  const height=width*b.art['orange-crate'][4]/b.art['orange-crate'][3];
  b.sprite('orange-crate',x,bottom-height/2,width,height);
}

function drawStall(b,x,groundY,width){
  const height=width*b.art['ramp-juice-kiosk'][4]/b.art['ramp-juice-kiosk'][3];
  b.sprite('ramp-juice-kiosk',x,groundY-height/2,width,height);
  return groundY-height*.385;
}

function signStory(b,x,groundY,elapsed,hanging){
  const counterX=x+27, counterTop=drawStall(b,counterX,groundY,218);
  const postX=x+179, postH=159, postW=102;
  b.sprite('post',postX,groundY-postH/2,postW,postH);

  const mountedY=groundY-postH*.61;
  const progress=hanging?1-ease(elapsed/700):ease((elapsed-430)/520);
  const boardX=postX+20*progress, boardY=mountedY+(groundY+5-mountedY)*progress;
  b.c.save();
  b.c.translate(boardX,boardY);
  b.c.rotate(.19*progress);
  b.sprite('orange-sign',0,0,postW*.84,26);
  b.c.restore();

  const arrival=ease((elapsed-(hanging?800:680))/635);
  const carX=x-269+arrival*110;
  drawCustomer(b,carX,groundY,85);
  const full=hanging?ease((elapsed-1410)/270):0;
  vessel(b,'cup',counterX-37,counterTop,full,.39);
  b.sprite('orange',counterX+41,counterTop-13,37);
}

function orangeDelivery(b,x,groundY,elapsed){
  const counterX=x+113,top=drawStall(b,counterX,groundY,250);
  const vanX=x-135,width=130;
  drawVan(b,vanX,groundY,width,false);

  const height=width*b.art['delivery-van'][4]/b.art['delivery-van'][3];
  const unload=ease((elapsed-1330)/560);
  const startX=vanX-width*.24, startY=groundY-height*.52;
  const crateX=startX+(counterX-37-startX)*unload;
  const crateY=startY+(top-startY)*unload-33*Math.sin(Math.PI*unload);
  drawCrate(b,crateX,crateY,width*.37);
  vessel(b,'cup',counterX+46,top,ease((elapsed-1900)/265),.43);
}

function deliveryMoment(v,x,y,elapsed){
  const {s,b}=v,j=s.job;
  if(s.station==='ramp'&&j.unit==='cm'){
    signStory(b,x,y+147,elapsed,true);
  }else if(s.station==='ramp'&&j.unit==='m'&&elapsed>=1260){
    orangeDelivery(b,x,y+147,elapsed);
  }else if(s.station==='ramp'){
    sideCrossing(b,x,y+45,598,{short:!!j.transfer,stream:j.unit==='m',across:elapsed});
  }else if(s.station==='balance'){
    const parcel=j.transferWeight?'large-parcel':j.art[j.answer==='equal'?0:j.answer];
    liftStory(b,x,y+185,320,parcel,elapsed,true);
  }else juiceStory(b,x,y+192,330,elapsed,true);
}

function comparisonCard(v,top,bottom) {
  v.b.plate(360,(top+bottom)/2,620,bottom-top);
  caption(v.b,direction(v.s),360,top+35,510,36);
}

function rampCompareScene(v,bottom) {
  const {b,s}=v;
  const elapsed=v.sceneUntil?v.time-v.entered:STORIES[s.job.id].introMs;
  if(s.job.unit==='cm'){
    b.c.save();
    b.c.translate(360,450);
    b.c.scale(.89,.89);
    signStory(b,0,0,elapsed,false);
    b.c.restore();
    if(elapsed>=845)caption(b,'sign-needed',360,487,430,31);
  }else{
    sideCrossing(b,360,419,550,{stream:true,approach:elapsed});
    if(elapsed>=645)caption(b,'orange-pickup',360,487,430,31);
  }
  if(v.sceneUntil)return;
  comparisonCard(v,525,bottom);
  compareLengths(v,145);
}

function stationIntro(v,completed){
  const {s,b}=v,elapsed=v.time-v.entered;
  if(s.station==='ramp')sideCrossing(b,360,540,586,{across:elapsed});
  else if(s.station==='balance')liftStory(b,380,711,315,'parcel',elapsed,completed);
  else juiceStory(b,360,728,390,elapsed,completed);
}

function firstStationComparison(s){
  return s.round===0&&s.station!=='ramp'&&s.phase==='compare';
}

function stationComparison(v,bottom){
  const {b,s,viewport}=v;
  const elapsed=v.sceneUntil?v.time-v.entered:STORIES[s.job.id].introMs;
  const width=viewport.height<1080?176:216;
  if(s.station==='balance'){
    // Hold the close view while the van unloads, then make room for the scale.
    const close=1-ease((elapsed-1150)/800);
    const ground=460+175*close;
    liftStory(b,379+88*close,ground,width+(390-width)*close,'parcel',elapsed,false);
    if(elapsed>=850)caption(b,'parcel-upstairs',360,ground+29,460,31);
  }else{
    juiceStory(b,360,448,width*1.24,elapsed,false);
    if(elapsed>=500)caption(b,'thirsty-customers',360,489,460,31);
  }
  if(v.sceneUntil)return;
  comparisonCard(v,525,bottom);
  if(s.station==='balance')compareBalance(v,true);
  else compareJuice(v,true);
}

function resultButtons(v,y) {
  const {b,s}=v,last=s.round===2;
  b.sprite('play-green-face',360,y,225,101);
  caption(b,last?'back':'next',346,y-3,90,36);
  b.signal(last?'home':'arrow',411,y-3,32);
  control(v,last?'stations':'next',360,y,225,101,last?'Choose another station':'Next job',{type:last?'menu':'next'});

  const secondaryY=y+106;
  const secondary=(key,x,icon,text,label,type)=>{
    b.sprite('play-button-face',x,secondaryY,73);
    b.signal(icon,x,secondaryY-2,46);
    caption(b,text,x,secondaryY+51,151,26);
    control(v,key,x,secondaryY+14,151,104,label,{type});
  };
  secondary('again',last?360:267,'again','replay','Replay this job','replay');
  if(!last)secondary('stations',453,'home','menu-label','Choose a station','menu');
}

function payoff(v) {
  const {b,s}=v;
  const story=STORIES[s.job.id];
  const ready=story?.finishMs??1100;
  const elapsed=v.motion?v.time-v.entered:ready;
  if(story)b.plate(360,426,650,s.station==='ramp'?316:356);
  else b.plate(360,408,650,483);
  deliveryMoment(v,360,391,elapsed);
  if(elapsed<ready)return;
  if(story){
    const bottom=s.station==='ramp'?585:605;
    b.sprite('menu-star',360,bottom,51);
    caption(b,story.ending,360,bottom+48,470,37);
    resultButtons(v,bottom+135);
    return;
  }
  b.sprite('menu-star',360,645,51);
  caption(b,'done',360,691,325,37);
  b.plate(360,775,535,106);
  const icon=resultTool(s);
  caption(b,'your-guess',237,748,181,26);
  caption(b,'measured',485,748,191,26);
  b.number(s.guess,237,791,42);
  b.signal('arrow',360,787,48);
  b.sprite(icon,458,792,44);
  b.number(measuredValue(s),515,791,42);
  resultButtons(v,875);
}

function resultTool(s) {
  const tool=s.job.tool;
  if(tool==='ruler')return 'ruler-maple';
  if(tool==='strip')return 'board-stream-strip';
  return tool;
}

function hint(v) {
  const {s,hits,b}=v;
  if(!v.help||s.phase==='payoff')return;
  const selected=v.selected;
  const get=key=>hits.find(h=>h.key===key);
  let source,target,answer=false;
  if(s.phase==='compare'){
    if(!s.aligned){source=hits.find(h=>h.role==='source');target=get('align-'+s.job.align);}
    else if(s.station==='balance'&&!s.loaded.every(Boolean)){
      const i=selected?.key.startsWith('parcel-')?Number(selected.key.at(-1)):s.loaded.indexOf(false);
      source=get('parcel-'+i);target=get('pan-'+i);
    }else if(s.misses>=2||v.help){
      target=get('compare-'+s.job.answer);answer=true;
    }
  }else if(s.phase==='measure'||s.phase==='transfer'){
    if(s.station==='ramp'){
      if(s.job.unit==='cm'){
        if(s.ruler && (s.misses>=2||v.help)){target=get('read-'+s.job.target);answer=true;}
        else if(!s.ruler){source=get('ruler');target=get('zero');}
      }else{source=get('unit-piece');target=get('slot-'+(s.phase==='transfer'?s.transferSlots:s.slots));}
    }else if(s.station==='balance'){
      const {weights,target:goal}=weighing(s);
      if(weights===goal)target=get('lift');
      else if(weights>goal)target=get('undo');
      else{source=get('weight');target=get('weight-pan');}
    }else{source=get('scoop');target=get('pour-0')||get('pour-1');}
  }else if(s.phase==='apply'||s.phase==='transfer-fit'){
    if(s.station==='ramp'){
      source=selected||((v.help||s.misses>=2)?get('board'):null);
      if(source)target=get('fit');
    }else if(s.misses>=2||v.help){const {capacities}=cups(s);target=get('serve-'+capacities.indexOf(Math.max(...capacities)));answer=true;}
  }else if(s.phase==='unit'&&(s.misses>=2||v.help)){
    target=get('unit-'+s.job.unit);answer=true;
  }
  if(!target)return;
  if(answer||source||['measure','apply','transfer','transfer-fit'].includes(s.phase)){
    s.assisted=true;
    if(['compare','predict','unit'].includes(s.phase))s.compareHelp=true;
    else s.measureHelp=true;
  }
  const t=v.motion?Math.min(1,(v.time-v.lastInput)%1700/800):.72;
  const a=source&&!selected?source:target;
  b.c.save();b.c.globalAlpha=.91;
  b.sprite('hand',a.x+(target.x-a.x)*t+27,a.y+(target.y-a.y)*t+32,82);
  b.c.restore();
}

function stageIndicator(v) {
  const {b,s}=v;
  b.sprite('job-sign',360,62,345,93);
  caption(b,s.job.id,360,48,286,32);
  caption(b,'job-'+(s.round+1),360,78,156,22);
}

function workbenchBottom(s) {
  if(bridgeOpening(s))return 815;
  if(firstStationComparison(s))return s.station==='balance'?894:875;
  if(laterRampOpening(s))return 917;
  if(s.phase==='compare')return {ramp:s.job.vertical||!s.aligned?790:767,balance:927,juice:855}[s.station];
  if(s.phase==='predict')return 775;
  if(s.phase==='unit')return 848;
  return 948;
}

function workbench(v, bottom) {
  const {b,s}=v;
  if(s.phase==='predict'){
    caption(b,direction(s),360,374);
    predictJuice(v);
    return;
  }
  if(firstStationComparison(s)){
    stationComparison(v,bottom);
    return;
  }
  if(laterRampOpening(s)){
    rampCompareScene(v,bottom);
    return;
  }
  if(bridgeOpening(s)){
    const approach=v.sceneUntil?v.time-v.entered:undefined;
    sideCrossing(b,360,400,575,{approach});
    if(v.sceneUntil)return;
    comparisonCard(v,485,bottom);
    compareLengths(v);
    return;
  }
  const top=322;
  b.plate(360,(top+bottom)/2,620,bottom-top);
  caption(b,direction(s,v.selected),360,374);
  if(s.phase==='estimate')estimate(v);
  else if(s.station==='ramp'){
    if(s.phase==='compare')compareLengths(v);
    else if(s.phase==='unit')choiceTool(v);
    else measureLength(v);
  }else if(s.station==='balance'){
    if(s.phase==='compare')compareBalance(v);
    else balanceWork(v);
  }else if(s.phase==='compare')compareJuice(v);
  else pour(v);
}

export function draw(v) {
  const {b,s,viewport:{width,height}}=v;
  const extra=height-HEIGHT;
  const column=(width-WIDTH)/2;
  const soundX=column+652;
  v.hits=[];
  b.cover('menu-painted-town',width/2,height/2,width,height,0);
  b.sprite(v.muted?'sound-muted-gloss':'sound-gloss',soundX,62,70);
  control(v,'sound',soundX,62,70,74,v.muted?'Turn sound on':'Turn sound off',{type:'sound'});
  if(!s){menu(v);return v.hits;}
  iconButton(v,'home',column+67,62,'home','Choose a station',{type:'menu'});
  if(s.phase==='payoff'){
    section(v,column,0,()=>stageIndicator(v));
    const scale=Math.min(1,(height-146)/870);
    const top=Math.max(115,166+extra*.46);
    section(v,(width-WIDTH*scale)/2,top-166*scale,()=>payoff(v),scale);
    return v.hits;
  }

  const storyComparison=firstStationComparison(s), laterRamp=laterRampOpening(s), bridge=bridgeOpening(s);
  const bottom=workbenchBottom(s);
  const horizon=Math.max(height,width*1.5)*.232;
  const preferredY=bridge
    ? Math.max(extra*.26,horizon-286)
    : s.phase==='predict'?Math.max(extra*.32,horizon-328)
    : extra*((laterRamp||storyComparison)?.26:extra>=0?.47:.9);
  const boardY=bridge||laterRamp||storyComparison?Math.min(preferredY,height-bottom-118):preferredY;
  const footerY=Math.min(bottom+52,height-boardY-66);
  const helpX=595;
  section(v,column,0,()=>stageIndicator(v));
  section(v,column,boardY,()=>{
    if(v.sceneUntil&&!bridge&&!laterRamp&&!storyComparison){
      stationIntro(v,s.phase==='transfer');
      return;
    }
    workbench(v,bottom);
    if(v.sceneUntil)return;
    b.sprite('play-button-face',helpX,footerY-4,70);
    b.sprite('hand',helpX,footerY-6,38);
    caption(b,'show',helpX,footerY+44,134,24);
    control(v,'hint',helpX,footerY+12,132,98,'Show me the next move',{type:'hint'});
    if(v.time<v.feedbackUntil)caption(b,'retry',236,footerY,258,34);
  });
  if(!v.pointer?.dragging)hint(v);
  const move=v.autoMove;
  if(move && v.motion && v.time-move.at<320 && !v.pointer?.dragging){
    const t=(v.time-move.at)/320;
    const x=move.from.x+(move.to.x-move.from.x)*t,y=move.from.y+(move.to.y-move.from.y)*t;
    b.c.save();b.c.globalAlpha=1-t;
    const id=move.from.preview?.art||move.from.action.id;
    b.sprite(id==='ruler'?'ruler-maple':id,x,y-25,72,67);
    b.c.restore();
  }
  if(v.pointer?.dragging){
    const {x,y}=dragCenter(v.pointer);
    const {art,w,h,ruler:isRuler,count,exact,label}=v.pointer.start.preview;
    if(isRuler)ruler(b,x-w/2,y-39,w,count);
    else b.sprite(art,x,y,w,h,exact);
    if(label)b.number(label,x,y,21);
  }
  return v.hits;
}

export function currentTilt(s) {
  if(s?.station!=='balance')return 0;
  if(s.phase==='compare'){
    return tilt(s.loaded[0]?s.job.loads[0]:0,s.loaded[1]?s.job.loads[1]:0);
  }
  const {weights,target}=weighing(s);
  return tilt(target,s.phase==='estimate'?0:weights);
}
