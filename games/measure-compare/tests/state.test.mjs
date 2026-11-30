import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JOBS, newJob, playMove, readProgress, recordJob, recommendedStation, tilt} from '../src/state.js';

const move = (s,type,id) => playMove(s,{type,id});

function introduce(s, guess=s.job.guesses[0]) {
  const j=s.job;
  if(j.align!==undefined)assert.equal(move(s,'align',j.align),true);
  if(s.station==='balance')for(const id of [0,1])assert.equal(move(s,'load',id),true);
  assert.equal(move(s,'compare',j.answer),true);
  if(s.phase==='predict')assert.equal(move(s,'predict',0),true);
  if(s.phase==='unit')assert.equal(move(s,'unit',j.unit),true);
  assert.equal(move(s,'estimate',guess),true);
  assert.equal(s.phase,'measure');
}

test('all nine jobs must pass comparison, estimation and physical measurement before payoff',()=>{
  const progress={};
  for(const [station,jobs] of Object.entries(JOBS))jobs.forEach((job,round)=>{
    const s=newJob(station,round);
    assert.equal(move(s,'estimate',job.guesses[1]),false);
    introduce(s);
    if(station==='ramp'){
      assert.equal(move(s,'fit',job.target),false);
      if(job.unit==='cm'){
        assert.equal(move(s,'ruler',1),false);
        assert.equal(move(s,'ruler',0),true);
        assert.equal(move(s,'read',job.target),true);
      }else{
        assert.equal(move(s,'slot',1),false);
        for(let i=0;i<job.target;i++){
          assert.equal(move(s,'slot',i),true);
          assert.equal(move(s,'slot',i),false);
        }
        if(job.unit==='m')assert.equal(s.slots,2);
      }
      assert.equal(move(s,'fit',job.target),true);
      if(job.transfer){
        assert.equal(s.phase,'transfer');
        assert.equal(s.slots,job.target);
        assert.equal(s.transferSlots,0);
        assert.equal(move(s,'fit',job.target),false);
        assert.equal(move(s,'slot',1),false);
        for(let i=0;i<job.transfer;i++)assert.equal(move(s,'slot',i),true);
        assert.equal(s.phase,'transfer-fit');
        assert.equal(move(s,'fit',job.target),false);
        assert.equal(move(s,'undo'),true);
        assert.equal(s.phase,'transfer');
        assert.equal(move(s,'slot',job.transfer-1),true);
        assert.equal(move(s,'fit',job.transfer),true);
      }
    }else if(station==='balance'){
      assert.equal(move(s,'lift'),false);
      for(let i=0;i<job.target;i++)move(s,'weight');
      move(s,'weight');
      assert.equal(move(s,'lift'),false);
      move(s,'undo');
      assert.equal(move(s,'lift'),true);
      if(job.transferWeight){
        assert.equal(s.phase,'transfer');
        assert.equal(s.transferWeights,0);
        assert.equal(move(s,'lift'),false);
        for(let i=0;i<job.transferWeight+1;i++)assert.equal(move(s,'weight'),true);
        assert.equal(move(s,'lift'),false);
        assert.equal(move(s,'undo'),true);
        assert.equal(move(s,'lift'),true);
      }
    }else{
      assert.equal(move(s,'serve',1),false);
      for(let i=0;i<2;i++){
        for(let n=0;n<job.capacities[i];n++)assert.equal(move(s,'pour',i),true);
        assert.equal(move(s,'pour',i),false);
      }
      assert.equal(move(s,'serve',0),false);
      assert.equal(move(s,'serve',1),true);
      assert.deepEqual(s.fills,job.capacities);
      if(job.transferCapacities){
        assert.equal(s.phase,'transfer');
        assert.deepEqual(s.transferFills,[0,0]);
        assert.equal(move(s,'serve',0),false);
        job.transferCapacities.forEach((capacity,id)=>{
          for(let i=0;i<capacity;i++)assert.equal(move(s,'pour',id),true);
          assert.equal(move(s,'pour',id),false);
        });
        assert.equal(s.phase,'transfer-fit');
        assert.equal(move(s,'serve',1),false);
        assert.equal(move(s,'serve',0),true);
      }
    }
    assert.equal(s.phase,'payoff');
    assert.equal(move(s,'weight'),false);
    recordJob(s,progress);
    assert.equal(progress[job.id].guess,job.guesses[0]);
  });
  const restored=readProgress({getItem:()=>JSON.stringify(progress)});
  assert.deepEqual(restored,progress);
  assert.equal(Object.keys(restored).length,9);
});

test('height needs a baseline, equal loads are level and every offered estimate proceeds',()=>{
  const vertical=newJob('ramp',1);
  assert.equal(move(vertical,'compare',0),false);
  assert.equal(move(vertical,'align',1),true);
  assert.equal(move(vertical,'compare',1),false);
  assert.equal(move(vertical,'compare',0),true);
  assert.equal(move(vertical,'unit','m'),false);
  assert.equal(move(vertical,'unit','cm'),true);
  for(const guess of JOBS.balance[1].guesses){
    const balance=newJob('balance',1);
    introduce(balance,guess);
    assert.equal(balance.guess,guess);
  }
  assert.ok(tilt(3,5)<0);
  assert.equal(tilt(3,3),0);
});

test('the station menu suggests the first unfinished station and keeps a replay after all jobs', () => {
  const progress = {};
  assert.equal(recommendedStation(progress).id, 'ramp');
  progress[JOBS.ramp[0].id] = {guess:4, measured:6};
  assert.equal(recommendedStation(progress).id, 'ramp');
  for (const job of JOBS.ramp) progress[job.id] = {guess:job.guesses[0], measured:job.target};
  assert.equal(recommendedStation(progress).id, 'balance');
  for (const job of JOBS.balance) progress[job.id] = {guess:job.guesses[0], measured:job.target};
  assert.equal(recommendedStation(progress).id, 'juice');
  for (const job of JOBS.juice) progress[job.id] = {guess:job.guesses[0], measured:Math.max(...job.capacities)};
  assert.equal(recommendedStation(progress).id, 'ramp');
});
