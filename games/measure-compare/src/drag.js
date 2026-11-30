export function isDrag(gesture, point, scale) {
  return gesture.start.role==='source' &&
    (gesture.dragging || Math.hypot(point.x-gesture.origin.x,point.y-gesture.origin.y)*scale>=7);
}

export function dragCenter(gesture, point=gesture) {
  return {
    x:gesture.start.x+point.x-gesture.origin.x,
    y:gesture.start.y+point.y-gesture.origin.y
  };
}

function distanceTo(hit, point) {
  return Math.hypot(
    Math.max(0,Math.abs(point.x-hit.x)-hit.w/2),
    Math.max(0,Math.abs(point.y-hit.y)-hit.h/2)
  );
}

export function dropTarget(hits,gesture,point,scale) {
  const targets=hits.filter(hit=>hit.role==='target');
  const center=dragCenter(gesture,point);
  const points=[center,point];
  const anchor=gesture.start.dropOffset;
  if(anchor)points.unshift({x:center.x+anchor.x,y:center.y+anchor.y});

  // Honor a clear placement before looking for a nearby landing edge.
  for(const anchor of points){
    const exact=targets.find(hit=>distanceTo(hit,anchor)===0);
    if(exact)return exact;
  }
  let closest, distance=9/scale;
  for(const hit of targets){
    const gap=Math.min(...points.map(anchor=>distanceTo(hit,anchor)));
    if(gap<distance){
      closest=hit;
      distance=gap;
    }
  }
  return closest;
}
