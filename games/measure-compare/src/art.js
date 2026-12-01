import {ATLASES, VESSELS} from './art-frames.js';
import {CAPTION_FRAMES} from './caption-frames.js';
import {decodeGameImage} from '../../../shared/launch.js?v=3';

export const WIDTH = 720;
export const HEIGHT = 1080;

const FILES = ['menu-painted-town','menu-caramel-card','menu-play-gloss','menu-star',
  'play-surface','play-button-face','play-green-face','play-captions','estimate-face','jug-choice-face',
  'board-short','board-long','board-metre','board-two-metres','board-sign','board-stream-strip','job-sign',
  'bridge-side-banks','bridge-side-short','bridge-car','bridge-deck','bridge-brake-dust',
  'story-lift-dock','story-lift-platform','story-juice-stall','upstairs-shopkeeper','juice-customers',
  'orange-sign','ramp-stream-banks','orange-crate','delivery-van','ramp-juice-kiosk',
  'sound-gloss','sound-muted-gloss','menu-story-ramp','menu-story-balance','menu-story-juice',
  'block','post','parcel','weight','large-parcel','stone','scoop',
  'orange','carafe','pitcher','hand','scale-stand','scale-pan','ruler-maple','ruler-maple-short',...Object.keys(ATLASES)];

async function loadFrame(name) {
  const image=await decodeGameImage(new URL('../assets/'+name+'.webp',import.meta.url));
  return [image,0,0,image.width,image.height];
}

export async function loadArt(onProgress = () => {}) {
  let loaded=0;
  const art=Object.fromEntries(await Promise.all(FILES.map(async name=>{
    const frame=await loadFrame(name);
    onProgress(++loaded,FILES.length);
    return [name,frame];
  })));
  for (const [atlas, frames] of Object.entries({...ATLASES,'play-captions':CAPTION_FRAMES})) {
    for (const [name, rect] of Object.entries(frames)) art[name] = [art[atlas][0], ...rect];
  }
  return art;
}

export class Brush {
  constructor(context, art) {
    this.c = context;
    this.art = art;
  }

  sprite(id, x, y, w, h = w, exact = false) {
    const [image, sx, sy, sw, sh] = this.art[id];
    if (!exact) {
      const ratio = Math.min(w / sw, h / sh);
      w = sw * ratio;
      h = sh * ratio;
    }
    this.c.drawImage(image,sx,sy,sw,sh,x-w/2,y-h/2,w,h);
  }

  cover(id,x,y,w,h,alignY=.5) {
    const [image,sx,sy,sw,sh]=this.art[id];
    const scale=Math.max(w/sw,h/sh),cropW=w/scale,cropH=h/scale;
    this.c.drawImage(image,sx+(sw-cropW)/2,sy+(sh-cropH)*alignY,cropW,cropH,x-w/2,y-h/2,w,h);
  }

  signal(id,x,y,size=46,rotation=0) {
    const c=this.c;
    c.save();
    c.translate(x,y);
    c.rotate(rotation);
    this.sprite('icon-'+id,0,0,size);
    c.restore();
  }

  number(value,x,y,size=36) {
    const glyphs = String(value).match(/cm|m|[0-9]| /g);
    if (!glyphs) return;
    const width = glyph => size * (glyph === ' ' ? .25 : glyph === 'cm' ? 1.45 : glyph === 'm' ? .98 : .72);
    const advances=glyphs.map((glyph,i)=>width(glyph)-(/^\d\d$/.test(glyph+(glyphs[i+1]||''))?size*.22:0));
    let left = x - advances.reduce((total,amount)=>total+amount,0) / 2;
    glyphs.forEach((glyph,i)=>{
      const w=width(glyph);
      if (glyph !== ' ') this.sprite((/\d/.test(glyph) ? 'number-' : 'unit-')+glyph,left+w/2,y,w,size);
      left+=advances[i];
    });
  }

  segment(id,x1,y1,x2,y2,thickness=4) {
    const c=this.c;
    c.save();
    c.translate((x1+x2)/2,(y1+y2)/2);
    c.rotate(Math.atan2(y2-y1,x2-x1));
    this.sprite(id,0,0,Math.hypot(x2-x1,y2-y1),thickness,true);
    c.restore();
  }

  plate(x,y,w,h,active=false) {
    const [image,sx,sy,sw,sh]=this.art[active?'plate-active':'play-surface'];
    const sourceEdge=active?64:110;
    const edge=Math.min(active?32:47,h/2-1,w/2-1);
    const sourceX=[0,sourceEdge,sw-sourceEdge,sw], sourceY=[0,sourceEdge,sh-sourceEdge,sh];
    const destX=[x-w/2,x-w/2+edge,x+w/2-edge,x+w/2], destY=[y-h/2,y-h/2+edge,y+h/2-edge,y+h/2];
    for (let row=0;row<3;row++) for (let col=0;col<3;col++) {
      this.c.drawImage(image,sx+sourceX[col],sy+sourceY[row],
        sourceX[col+1]-sourceX[col],sourceY[row+1]-sourceY[row],
        destX[col],destY[row],destX[col+1]-destX[col],destY[row+1]-destY[row]);
    }
  }

  reveal(id,x,y,w,h,top) {
    const [image,sx,sy,sw,sh]=this.art[id];
    const start=Math.round(sh*top);
    if (start>=sh) return;
    this.c.drawImage(image,sx,sy+start,sw,sh-start,x,y+h*start/sh,w,h*(1-start/sh));
  }
}

export function floor(b,y,left=122,right=598) {
  b.segment('baseline-shadow',left,y+6,right,y+6,9);
  b.segment('baseline',left,y,right,y,4);
}

export function ruler(b,x,y,span,count) {
  const step=span/count;
  b.sprite('ruler-maple',x+span/2,y+38.5,span+30,77);
  for (let i=0;i<=count;i++) {
    const hx=x+step*i;
    b.segment(i===0?'measure-line':'tick',hx,y+9,hx,y+(i%5===0?31:24),i===0?3.8:2.6);
    b.number(i,hx,y+47,20);
  }
  b.number('cm',x+span/2,y+65,15);
}

// The liquid PNG is pre-masked to the vessel. The measured amount controls which rows are visible.
export function vessel(b,shape,x,bottom,level,size=1,inside) {
  const {width,height,center,base,full,edges}=VESSELS[shape];
  const w=width*size,h=height*size,left=x-center*size,top=bottom-base*size;
  b.sprite(shape+'-glass',left+w/2,top+h/2,w,h,true);
  if (level>0) {
    const row=base-(base-full)*Math.min(level,1);
    b.reveal(shape+'-fill',left,top,w,h,row/height);
    const [a,z]=edges[Math.round(row)];
    if (z>a+8)b.sprite('juice-surface',left+(a+z)*size/2,top+row*size,(z-a)*size*.96,7*size,true);
  }
  inside?.();
  b.sprite(shape+'-rim',left+w/2,top+h/2,w,h,true);
}
