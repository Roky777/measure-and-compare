import assert from 'node:assert/strict';
import test from 'node:test';
import {CAPTION_FRAMES} from '../src/caption-frames.js';
import {COPY, direction} from '../src/directions.js';
import {newJob, playMove} from '../src/state.js';

test('every gameplay caption has a PNG frame', () => {
  assert.deepEqual(Object.keys(CAPTION_FRAMES).sort(),Object.keys(COPY).map(key=>'copy-'+key).sort());
});

test('the ramp changes from comparing to filling, fitting, and placing', () => {
  const s=newJob('ramp',0);
  assert.equal(COPY[direction(s)],'Tap the longer board');
  playMove(s,{type:'compare',id:1});
  assert.equal(direction(s),'guess-blocks');
  playMove(s,{type:'estimate',id:4});
  assert.equal(direction(s),'fill-gap');
  for(let id=0;id<s.job.target;id++)playMove(s,{type:'slot',id});
  assert.equal(direction(s),'fit');
  assert.equal(direction(s,{key:'board'}),'drop-board');
  playMove(s,{type:'fit',id:s.job.target});
  assert.equal(direction(s),'new-gap');
  for(let id=0;id<s.job.transfer;id++)playMove(s,{type:'slot',id});
  assert.equal(direction(s),'fit');
});

test('the scale explains both balancing and correcting an extra weight', () => {
  const s=newJob('balance',0);
  assert.equal(direction(s),'load-scale');
  for(let id=0;id<2;id++)playMove(s,{type:'load',id});
  assert.equal(direction(s),'heavier');
  playMove(s,{type:'compare',id:1});
  playMove(s,{type:'estimate',id:4});
  assert.equal(direction(s),'weights');
  for(let i=0;i<s.job.target;i++)playMove(s,{type:'weight'});
  assert.equal(direction(s),'lift');
  playMove(s,{type:'weight'});
  assert.equal(direction(s),'undo-weight');
});

test('the juice cues name the level to look for and the container to serve from', () => {
  const s=newJob('juice',2);
  assert.equal(direction(s),'half');
  playMove(s,{type:'compare',id:1});
  assert.equal(direction(s),'predict');
  playMove(s,{type:'predict',id:0});
  playMove(s,{type:'estimate',id:2});
  assert.equal(direction(s),'pour');
  s.job.capacities.forEach((count,id)=>{
    for(let i=0;i<count;i++)playMove(s,{type:'pour',id});
  });
  assert.equal(direction(s),'serve');
});
