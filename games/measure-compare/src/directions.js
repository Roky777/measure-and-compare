import {weighing} from './state.js';

export const STORIES = {
  'ramp-blocks':{intro:'A car approaches a broken bridge.',firstDone:'The car crosses the first bridge.',ending:'both-fixed'},
  'ramp-label':{intro:'The juice stall sign falls just as a customer arrives.',introMs:2200,finishMs:1730,ending:'sign-ready'},
  'ramp-metres':{intro:'The van needs to take oranges across the stream to the stall.',introMs:2100,finishMs:2260,ending:'stream-crossed'},
  'lift-parcels':{intro:'The delivery van arrives, but the shopkeeper is upstairs.',introMs:2150,firstDone:'The shopkeeper gets the first parcel.',ending:'both-lifted'},
  'juice-full':{intro:'Two thirsty customers arrive at the juice stand.',introMs:1900,firstDone:'The first order is ready.',ending:'both-served'}
};

export const COPY = {
  'ramp-blocks':'Fix the bridge',
  'ramp-label':'Hang the sign',
  'ramp-metres':'Cross the stream',
  'lift-parcels':'Lift the parcels',
  'lift-stone':'Lift the stone',
  'lift-equal':'Balance the parcels',
  'juice-full':'Serve the juice',
  'juice-empty':'Fill the jugs',
  'juice-half':'Make more juice',
  'job-1':'Job 1 of 3',
  'job-2':'Job 2 of 3',
  'job-3':'Job 3 of 3',
  'longer':'Tap the longer board',
  'taller':'Tap the taller post',
  'align-boards':'Line up the boards',
  'align-posts':'Line up the posts',
  'load-scale':'Put a parcel on each pan',
  'heavier':'Tap the heavier parcel',
  'same':'Heavier or the same?',
  'full':'Tap the full cup',
  'empty':'Tap the empty cup',
  'half':'Tap the half-full cup',
  'predict':'Which jug holds more?',
  'unit':'Pick cm or m',
  'guess-blocks':'How many blocks? Guess!',
  'guess-length':'How long is it? Guess!',
  'guess-weights':'How many weights? Guess!',
  'guess-scoops':'How many scoops? Guess!',
  'any-guess':'Any guess is OK',
  'fill-gap':'Fill the gap, one piece at a time',
  'new-gap':'Measure the new gap',
  'new-parcel':'Balance the new parcel',
  'new-order':'Fill the new jugs',
  'zero':'Line up 0 with the left edge',
  'read':'Tap the number at the end',
  'weights':'Add weights to balance it',
  'undo-weight':'Take one weight off',
  'lift':'Balanced! Tap the check',
  'pour':'Fill both jugs, one scoop at a time',
  'fit':'Pick a board that fits',
  'fit-sign':'Pick a sign that fits',
  'drop-board':'Tap the gap',
  'drop-sign':'Tap the top of the post',
  'serve':'Tap the jug that holds more',
  'show':'Show me',
  'retry':'Try another one',
  'done':'You did it!',
  'both-fixed':'Both bridges fixed!',
  'sign-needed':'The sign fell!',
  'orange-pickup':'The stall needs oranges',
  'sign-ready':'Open for juice!',
  'stream-crossed':'Oranges delivered!',
  'parcel-upstairs':'The parcels go upstairs',
  'thirsty-customers':'They want juice!',
  'both-lifted':'Both parcels delivered!',
  'both-served':'Both orders served!',
  'your-guess':'Your guess',
  'measured':'You measured',
  'next':'Next',
  'back':'Menu',
  'menu-label':'Menu',
  'replay':'Play again'
};

export function direction(s, selected) {
  const {station,phase,job}=s;
  switch(phase){
    case 'compare':
      if(station==='ramp'){
        if(job.vertical)return s.aligned?'taller':'align-posts';
        return s.aligned?'longer':'align-boards';
      }
      if(station==='balance'){
        if(!s.loaded.every(Boolean))return 'load-scale';
        return job.answer==='equal'?'same':'heavier';
      }
      return ['empty','half','full'][job.levels[job.answer]];
    case 'predict': return 'predict';
    case 'unit': return 'unit';
    case 'estimate':
      if(station==='balance')return 'guess-weights';
      if(station==='juice')return 'guess-scoops';
      return job.unit==='block'?'guess-blocks':'guess-length';
    case 'transfer':
      if(station==='ramp')return 'new-gap';
      if(station==='juice')return 'new-order';
      return balanceDirection(s,'new-parcel');
    case 'measure':
      if(station==='balance'){
        return balanceDirection(s,'weights');
      }
      if(station==='juice')return 'pour';
      if(job.unit==='cm')return s.ruler?'read':'zero';
      return 'fill-gap';
    case 'transfer-fit':
    case 'apply':
      if(station==='juice')return 'serve';
      if(selected)return job.unit==='cm'?'drop-sign':'drop-board';
      return job.unit==='cm'?'fit-sign':'fit';
    case 'payoff': return 'done';
  }
}

function balanceDirection(s, instruction) {
  const {weights,target}=weighing(s);
  if(weights>target)return 'undo-weight';
  return weights===target?'lift':instruction;
}
