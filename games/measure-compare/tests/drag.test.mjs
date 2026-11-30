import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dragCenter,dropTarget,isDrag} from '../src/drag.js';

const slot=(x,y)=>({role:'target',x,y,w:36,h:40});
const gesture=(start,origin=start)=>({start,origin,dragging:false});

test('a held piece keeps its grip offset and drops where the piece lands',()=>{
  const block={role:'source',x:160,y:320};
  const first=slot(200,100), next=slot(239,100);
  const drag=gesture(block,{x:199,y:320}), release={x:239,y:100};
  assert.deepEqual(dragCenter(drag,release),{x:200,y:100});
  assert.equal(dropTarget([first,next],drag,release,.5),first);
});

test('the ruler can land by its zero and the post by its base',()=>{
  const zero=slot(125,100);
  const ruler=gesture({role:'source',x:360,y:400,dropOffset:{x:-230,y:0}});
  assert.equal(dropTarget([zero],ruler,{x:355,y:100},.5),zero);
  const baseline=slot(200,240);
  const post=gesture({role:'source',x:200,y:108,dropOffset:{x:0,y:80}});
  assert.equal(dropTarget([baseline],post,{x:200,y:160},.5),baseline);
});

test('nearby releases snap, but a different slot or a distant release keeps its meaning',()=>{
  const drag=gesture({role:'source',x:300,y:400});
  const first=slot(200,100), next=slot(236,100);
  assert.equal(dropTarget([first,next],drag,{x:200,y:130},.5),first);
  assert.equal(dropTarget([first,next],drag,{x:236,y:100},.5),next);
  assert.equal(dropTarget([first,next],drag,{x:200,y:160},.5),undefined);
});

test('the release can start a drag when the browser skipped its move events',()=>{
  const drag=gesture({role:'source',x:20,y:40});
  assert.equal(isDrag(drag,{x:33,y:40},.5),false);
  assert.equal(isDrag(drag,{x:40,y:40},.5),true);
  assert.equal(isDrag(gesture({x:20,y:40}),{x:40,y:40},.5),false);
});
