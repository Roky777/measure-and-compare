import {pourLevel, pouringVessel} from './juice-pour.js';

function spriteHeight(b,id,width){
  const [, , ,originalWidth,originalHeight]=b.art[id];
  return width*originalHeight/originalWidth;
}

function progress(elapsed){
  const t=Math.min(1,Math.max(0,elapsed));
  return t*t*(3-2*t);
}

export function liftStory(b,x,bottom,width,parcel,elapsed,raising){
  const height=spriteHeight(b,'story-lift-dock',width);
  const top=bottom-height, left=x-width/2;
  const platformX=left+width*.37, shelfY=top+height*.305;
  const windowW=width*.38;
  const windowH=spriteHeight(b,'upstairs-shopkeeper',windowW);
  b.sprite('upstairs-shopkeeper',left+width*.82,shelfY-windowH/2+3,windowW,windowH);
  b.sprite('story-lift-dock',x,top+height/2,width,height);

  const arrival=raising?1:progress(elapsed/660);
  const vanW=width*.38, vanH=spriteHeight(b,'delivery-van',vanW);
  const vanX=left-width*(.155+.28*(1-arrival));
  b.sprite('delivery-van',vanX,bottom-vanH/2,vanW,vanH);

  const rise=raising?progress(elapsed/760):0;
  const handoff=raising?progress((elapsed-760)/340):0;
  const deckY=top+height*(.885-.58*rise), platformW=width*.43;
  b.sprite('story-lift-platform',platformX,deckY+platformW*.034,platformW);
  const loading=raising?1:progress((elapsed-610)/540);
  const fromX=vanX-vanW*.24;
  const boxX=fromX+(platformX-fromX)*loading+width*.45*handoff;
  const bedY=bottom-vanH*.52;
  const boxBottom=bedY+(deckY-bedY)*loading-width*.07*Math.sin(Math.PI*loading);
  const boxW=width*(parcel==='large-parcel'?.19:.17);
  const boxH=spriteHeight(b,parcel,boxW);
  b.sprite(parcel,boxX,boxBottom-boxH/2+1,boxW,boxH);
}

export function juiceStory(b,x,ground,width,elapsed,serving){
  const counter='story-juice-stall';
  const height=spriteHeight(b,counter,width), counterX=x-width*.19;
  const arriving=serving?1:progress(elapsed/690);
  const peopleW=width*.46, peopleH=spriteHeight(b,'juice-customers',peopleW);
  const stepForward=serving?progress((elapsed-700)/350)*.05:0;
  const peopleX=x+width*(.60+.12*(1-arriving)-stepForward);
  b.sprite('juice-customers',peopleX,ground-peopleH/2,peopleW,peopleH);
  b.sprite(counter,counterX,ground-height/2,width,height);
  const glassY=ground-height*.86;
  const glassSize=width/990;
  for(const [i,side] of [-1,1].entries()){
    const cx=counterX+side*width*.22;
    const pourTime=serving?elapsed-i*270:-1;
    pouringVessel(b,'cup',cx,glassY,pourLevel(0,1,pourTime),glassSize,pourTime);
  }
  b.sprite('orange',counterX,glassY-13,width*.086);
}
