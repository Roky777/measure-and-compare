export const STATIONS = [
  {id:'ramp', name:'Ramp Builder'},
  {id:'balance', name:'Parcel Lift'},
  {id:'juice', name:'Juice Crew'}
];

export const JOBS = {
  ramp: [
    {id:'ramp-blocks', lengths:[4,6], answer:1, target:6, transfer:4, guesses:[4,6,8], unit:'block', tool:'block'},
    {id:'ramp-label', lengths:[8,6], answer:0, target:8, guesses:[6,8,10], unit:'cm', tool:'ruler', vertical:true, align:1},
    {id:'ramp-metres', lengths:[1,2], answer:1, target:2, guesses:[1,2,3], unit:'m', tool:'strip', align:0}
  ],
  balance: [
    {id:'lift-parcels', loads:[2,4], art:['parcel','parcel'], answer:1, target:4, transferWeight:2, guesses:[2,4,6], tool:'weight'},
    {id:'lift-stone', loads:[3,5], art:['large-parcel','stone'], answer:1, target:5, guesses:[3,5,7], tool:'weight'},
    {id:'lift-equal', loads:[3,3], art:['parcel','parcel'], answer:'equal', target:3, guesses:[2,3,5], tool:'weight'}
  ],
  juice: [
    {id:'juice-full', levels:[0,1,2], answer:2, capacities:[3,5], transferCapacities:[4,2], guesses:[3,5,7], tool:'scoop'},
    {id:'juice-empty', levels:[1,2,0], answer:2, capacities:[4,6], guesses:[4,6,8], tool:'scoop'},
    {id:'juice-half', levels:[2,1,0], answer:1, capacities:[2,3], guesses:[2,3,4], tool:'scoop', large:true}
  ]
};

export function recommendedStation(progress) {
  return STATIONS.find(station => JOBS[station.id].some(job => !progress[job.id])) || STATIONS[0];
}

export function newJob(station, round) {
  const job = JOBS[station]?.[round];
  if (!job) return null;
  return {
    station, round, job, phase:'compare', aligned:job.align === undefined,
    loaded:[false,false], prediction:null, guess:null, slots:0, transferSlots:0, ruler:false, read:false,
    weights:0, transferWeights:0, fills:[0,0], transferFills:[0,0],
    misses:0, compareMisses:0, measureMisses:0, assisted:false
  };
}

export function measuredValue(s) {
  return s.station === 'juice' ? Math.max(...s.job.capacities) : s.job.target;
}

export function weighing(s) {
  return s.phase==='transfer'
    ? {target:s.job.transferWeight,weights:s.transferWeights}
    : {target:s.job.target,weights:s.weights};
}

export function cups(s) {
  return s.phase==='transfer'||s.phase==='transfer-fit'
    ? {capacities:s.job.transferCapacities,fills:s.transferFills}
    : {capacities:s.job.capacities,fills:s.fills};
}

function miss(s) {
  s.misses++;
  if (s.phase === 'compare' || s.phase === 'predict') s.compareMisses++;
  if (['measure','apply','transfer','transfer-fit'].includes(s.phase)) s.measureMisses++;
  return false;
}

function advance(s, phase) {
  s.phase = phase;
  s.misses = 0;
  return true;
}

export function playMove(s, {type, id}) {
  const j = s.job;
  switch (s.phase) {
    case 'compare':
      if (s.station === 'ramp' && type === 'align' && id === j.align && !s.aligned) {
        s.aligned = true;
        return true;
      }
      if (s.station === 'balance' && type === 'load' && [0,1].includes(id) && !s.loaded[id]) {
        s.loaded[id] = true;
        return true;
      }
      if (type !== 'compare' || !s.aligned || s.station === 'balance' && !s.loaded.every(Boolean)) return false;
      if (id !== j.answer) return miss(s);
      return advance(s, s.station === 'juice' ? 'predict' : j.unit && j.unit !== 'block' ? 'unit' : 'estimate');
    case 'predict':
      if (type !== 'predict' || ![0,1].includes(id)) return false;
      s.prediction = id;
      return advance(s, 'estimate');
    case 'unit':
      if (type !== 'unit' || !['cm','m'].includes(id)) return false;
      if (id !== j.unit) return miss(s);
      return advance(s, 'estimate');
    case 'estimate':
      if (type !== 'estimate' || !j.guesses.includes(id)) return false;
      s.guess = id;
      return advance(s, 'measure');
    case 'measure':
      if (type === 'lift' && s.station === 'balance' && s.weights === j.target) return advance(s, j.transferWeight?'transfer':'payoff');
      if (type === 'slot' && s.station === 'ramp' && j.unit !== 'cm') {
        if (id !== s.slots || s.slots >= j.target) return miss(s);
        s.slots++;
        if (s.slots === j.target) return advance(s, 'apply');
      } else if (type === 'ruler' && j.unit === 'cm' && !s.ruler) {
        if (id !== 0) return miss(s);
        s.ruler = true;
      } else if (type === 'read' && s.ruler) {
        if (id !== j.target) return miss(s);
        s.read = true;
        return advance(s, 'apply');
      } else if (s.station === 'balance' && type === 'weight' && s.weights < Math.max(...j.guesses)) {
        s.weights++;
      } else if (s.station === 'juice' && type === 'pour' && [0,1].includes(id)) {
        if (s.fills[id] >= j.capacities[id]) return false;
        s.fills[id]++;
        if (s.fills.every((n,i) => n === j.capacities[i])) return advance(s, 'apply');
      } else if (type === 'undo' && (s.slots || s.weights)) {
        if (s.station === 'ramp') s.slots--;
        else s.weights--;
      } else {
        return false;
      }
      s.misses = 0;
      return true;
    case 'apply':
      if (type === 'undo' && s.station === 'ramp' && s.slots > 0) {
        s.slots--;
        return advance(s, 'measure');
      }
      if (s.station === 'ramp' && type === 'fit') return id === j.target ? advance(s, j.transfer?'transfer':'payoff') : miss(s);
      if (s.station === 'juice' && type === 'serve') {
        return j.capacities[id] === measuredValue(s) ? advance(s, j.transferCapacities?'transfer':'payoff') : miss(s);
      }
      return false;
    case 'transfer':
      if(s.station==='balance'){
        if(type==='lift'&&s.transferWeights===j.transferWeight)return advance(s,'payoff');
        if(type==='weight'&&s.transferWeights<Math.max(...j.guesses))s.transferWeights++;
        else if(type==='undo'&&s.transferWeights>0)s.transferWeights--;
        else return false;
        s.misses=0;
        return true;
      }
      if(s.station==='juice'){
        if(type!=='pour'||![0,1].includes(id)||s.transferFills[id]>=j.transferCapacities[id])return false;
        s.transferFills[id]++;
        if(s.transferFills.every((n,i)=>n===j.transferCapacities[i]))return advance(s,'transfer-fit');
        return true;
      }
      if (type === 'undo' && s.transferSlots > 0) {
        s.transferSlots--;
        s.misses = 0;
        return true;
      }
      if (type !== 'slot') return false;
      if (id !== s.transferSlots || s.transferSlots >= j.transfer) return miss(s);
      s.transferSlots++;
      if (s.transferSlots === j.transfer) return advance(s, 'transfer-fit');
      s.misses = 0;
      return true;
    case 'transfer-fit':
      if(s.station==='juice'){
        if(type!=='serve')return false;
        return j.transferCapacities[id]===Math.max(...j.transferCapacities)?advance(s,'payoff'):miss(s);
      }
      if (type === 'undo') {
        s.transferSlots--;
        return advance(s, 'transfer');
      }
      if (type !== 'fit') return false;
      return id === j.transfer ? advance(s, 'payoff') : miss(s);
    default: return false;
  }
}

export const tilt = (left, right) => Math.max(-1, Math.min(1, (left - right) / 3));

export function readProgress(storage) {
  try {
    const raw = JSON.parse(storage.getItem('measure-compare:v1')) || {};
    const all = Object.values(JOBS).flat();
    return Object.fromEntries(all.filter(job => raw[job.id]?.measured === (job.target ?? Math.max(...job.capacities)) &&
      job.guesses.includes(raw[job.id].guess)).map(job => [job.id, raw[job.id]]));
  } catch {
    return {};
  }
}

export function recordJob(s, progress) {
  if (s.phase !== 'payoff') return;
  const previous = progress[s.job.id];
  progress[s.job.id] = {
    guess:s.guess, measured:measuredValue(s), prediction:s.prediction,
    unaidedCompare:previous?.unaidedCompare || !s.compareMisses && !s.compareHelp,
    unaidedMeasure:previous?.unaidedMeasure || !s.measureMisses && !s.measureHelp,
    assisted:s.assisted
  };
}
