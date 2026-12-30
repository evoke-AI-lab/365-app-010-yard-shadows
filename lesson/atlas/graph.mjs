// All routing uses metres, elapsed seconds and tenths of a Hong Kong dollar.
// Grid projections preserve grade-separated vertices and one-way edges.
export const xy=(g,k)=>[g.x[k],g.y[k]]
export const placeXY=r=>[r[2],r[3]]
export const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const offsets=(counts,scale=1)=>{
 const base=new Uint32Array(counts.length+1)
 for(let i=0;i<counts.length;i++)base[i+1]=base[i]+counts[i]*scale
 return base
}
export const clamp=(lo,x,hi)=>x<lo?lo:x>hi?hi:x

// Reusable binary heap, with lazy deletion of worse labels in the searches.
export class Queue{
 constructor(){this.keys=[];this.cost=[];this.length=0}
 put(id,d){
  const {keys,cost}=this
  let i=this.length++
  while(i>0){
   const j=(i-1)>>1
   if(cost[j]<=d)break
   keys[i]=keys[j];cost[i]=cost[j];i=j
  }
  keys[i]=id;cost[i]=d
 }
 take(){
  const {keys,cost}=this
  const first=keys[0], n=--this.length
  const last=keys[n], d=cost[n]
  let i=0,j=1
  while(j<n){
   if(j+1<n && cost[j+1]<cost[j])j++
   if(cost[j]>=d)break
   keys[i]=keys[j];cost[i]=cost[j];i=j;j=j*2+1
  }
  keys[i]=last;cost[i]=d
  return first
 }
}

export function nearest(g,p,road=false){
 if(!p)return null
 const [x,y]=p, mask=road?g.nodeFlags:g.use
 let best=-1,dist=Infinity,score=Infinity
 // A map pin does not imply access through water, from a motorway, or through a building.
 const cap=road ? 285 : p[2] && 'sebp'.includes(p[2][0]) ? 220 : 155
 for(let i=0;i<g.x.length;i++){
  const dx=Math.abs(g.x[i]-x)
  if(dx>cap || dx>score || (!road&&(mask[i]&4)))continue
  const dy=Math.abs(g.y[i]-y)
  if(dy>cap || dy>score || (road && !(mask[i]&2)))continue
  const d=Math.sqrt(dx*dx+dy*dy)
  if(d>cap)continue
  // School coordinates can fall on a short, isolated campus loop. Prefer a
  // public network access point within the same existing 220 m search limit.
  const value=road ? d : d+((mask[i]&1)?0:13)+((mask[i]&2)?0:p[2]?.[0]==='s'?155:78)
  if(value<score){best=i;score=value;dist=d}
 }
 return best<0?null:{node:best,lead:Math.ceil(dist),tip:p.slice(0,2)}
}

// A station pin represents its concourse. The nearest elevated pavement may be
// on the wrong level. Start a directed search at each of that station's published
// exits, paying a walking cost to the exit. Never open a concourse as a shortcut
// for unrelated map pins, or for an unverified work-file place key.
export function endpoint(graph,p){
 const {foot,lines,links}=graph
 if(p&&/^m\d+$/.test(p[2])){
  const i=Number(p[2].slice(1)),station=lines.stations[i]
  if(station&&station[2]===p[0]&&station[3]===p[1]){
   const doors=[]
   for(const stop of station[4]){
    const node=links.anchor[stop]
    if(node<0)continue
    const xy=placeXY(lines.stops[stop])
    const lead=Math.ceil(gap(p,xy)*1.15+links.lead[stop]+32)
    doors.push({node,lead,xy,stop})
   }
   doors.sort((a,b)=>a.lead-b.lead)
   if(doors.length)return {...doors[0],doors,station:i,tip:p.slice(0,2)}
  }
 }
 return nearest(foot,p)
}
export function linksGraph(g){
 const n=g.x.length,head=new Int32Array(n).fill(-1)
 const count=g.meters.length*2,next=new Int32Array(count),dest=new Int32Array(count)
 let edge=0
 for(let u=0;u<n;u++)for(let j=0;j<g.degree[u];j++){
  const v=u+g.delta[edge>>1]
  next[edge]=head[u];dest[edge]=v;head[u]=edge++
  next[edge]=head[v];dest[edge]=u;head[v]=edge++
 }
 // AccessTime OPEN / Every Day only. Packed as 11-bit start and end minutes.
 const hours=new Uint32Array(g.meters.length)
 for(const [edge,open,close] of g.hours||[])hours[edge]=(open<<11)|close
 return {head,next,dest,hours}
}
export function makeWorkspace(g){
 const n=g.x.length
 return {cost:new Float64Array(n).fill(Infinity),pred:new Int32Array(n),distance:new Uint32Array(n),
    lights:new Uint16Array(n),visited:new Int32Array(n),count:0,queue:new Queue()}
}
export function walkTree(graph,work,source,reverse,limit,delay,end=-1,reach=0,at=-1){
 const {foot:g,walkNet:{head,next,dest,hours}}=graph
 const {cost,pred,distance,lights,queue,visited}=work
 for(let k=0;k<work.count;k++)cost[visited[k]]=Infinity
 work.count=0;queue.length=0
 if(!source)return
 work.source=source
 // Generalised walking cost is in decimetres. Signal delays are priced at the chosen walking speed.
 // Retain the actual root for geometry even where the winner is not the nearest gate.
 if(source.doors)work.roots??=new Int32Array(g.x.length)
 for(const {node:s,lead} of source.doors||[source]){
  if(cost[s]!==Infinity)continue
  cost[s]=distance[s]=lead*10;lights[s]=0;pred[s]=-1
  if(source.doors)work.roots[s]=s
  visited[work.count++]=s
  queue.put(s,cost[s])
 }
 let bound=limit*10
 while(queue.length){
  const d=queue.cost[0],u=queue.take()
  if(d>bound)break
  if(cost[u]!==d)continue
  if(u===end){
   if(d>=reach*10)break
   bound=reach*10
  }
  for(let e=head[u];e>=0;e=next[e]){
   const j=e>>1,flags=g.flags[j]
   if(!(flags&1)&&(e&1)!==+reverse)continue
   // Use a time-limited passage only if its entire 300-minute search horizon
   // fits. This includes the return search where arrival is not known yet.
   const hoursHere=hours[j]
   if(hoursHere&&(at<(hoursHere>>11)||at+300>(hoursHere&2047)))continue
   const v=dest[e],m=g.meters[j],l=(flags>>1)&1
   const nd=d+m+delay*l
   if(nd>=cost[v] || nd>bound)continue
   if(cost[v]===Infinity)visited[work.count++]=v
   cost[v]=nd;pred[v]=e;distance[v]=distance[u]+m;lights[v]=lights[u]+l
   if(source.doors)work.roots[v]=work.roots[u]
   queue.put(v,nd)
  }
 }
}

export const walkSec=(s,m,lights=0)=>m*3.6/s.speed+lights*s.signals
export function walkLeg(s,meters,lights,detail){
 return {kind:'walk',meters,lights,sec:walkSec(s,meters,lights),fare:0,wait:0,...detail}
}
export function startLink(work,v){
 return work.source.doors?work.source.doors.find(p=>p.node===work.roots[v]):work.source
}
export function accessWalk(g,work,s,anchor,index,reverse,maxMeters=1650){
 const stop=g.lines.stops[index]
 if(anchor.station!==undefined&&stop[4]===3&&stop[5]===anchor.station){
  // Boarding at the named station. Access to the platform is priced inside
  // railTrip. A walk out to street level and back in would charge it twice.
  return walkLeg(s,0,0,{inside:anchor.tip,stop:index,reverse,lead:0})
 }
 // At the four named West Rail / Light Rail interchange stations the
 // station-centre pin represents a passenger already in the concourse.
 // Use a visible estimated link, never an unverified neighbourhood shortcut.
 if(anchor.station!==undefined&&stop[4]===4&&[295,430,100,600].includes(stop[5])&&
    g.lines.stations[anchor.station][0]+'輕鐵站'===stop[0]){
  const meters=Math.max(90,Math.ceil(gap(anchor.tip,placeXY(stop))*1.15))
  return walkLeg(s,meters,0,{interchange:true,lead:meters,source:anchor,stop:index,reverse})
 }
 const v=g.links.anchor[index],d=g.links.lead[index]
 if(v<0 || work.cost[v]===Infinity)return
 const meters=work.distance[v]/10+d
 if(meters>maxMeters)return
 return walkLeg(s,meters,work.lights[v],{source:anchor,dest:v,stop:index,reverse,lead:d+startLink(work,v).lead})
}
export function walkGeometry(g,leg){
 if(leg.interchange){
  const pts=[leg.source.tip,placeXY(g.lines.stops[leg.stop])]
  return [{kind:'walk',pts:leg.reverse?pts.reverse():pts,dash:true}]
 }
 if(leg.inside)return [{kind:'walk',pts:[leg.inside],dash:true}]
 const {foot:w,walkNet:{dest:other},originTree,endTree,lines:{stops},links}=g
 let start=leg.source, target=leg.dest, work=leg.reverse?endTree:originTree,
   endTip=leg.stop===undefined?leg.tip:placeXY(stops[leg.stop])
 if(leg.transfer){
  const [i,j]=leg.transfer
  start={node:links.anchor[i],lead:links.lead[i],tip:placeXY(stops[i])}
  target=links.anchor[j];endTip=placeXY(stops[j])
  if(i===j)return []
  work=g.transferTree??=makeWorkspace(w)
  // Match the 17 m per signal metric used for the bundled walking links.
  walkTree(g,work,start,false,1150,170,target)
  if(work.cost[target]===Infinity)return [{kind:'walk',pts:[start.tip,endTip],dash:true}]
 }
 const root=startLink(work,target)
 let u=target
 const path=[xy(w,u)]
 let flags=0
 while(u!==root.node){
  const e=work.pred[u]
  if(e<0||path.length>20000)throw Error('Unreachable walk trace')
  flags|=w.flags[e>>1];u=other[e^1];path.push(xy(w,u))
 }
 leg.flags=flags
 path.reverse()
 const chunks=[
  {kind:'walk',pts:[start.tip,...(root.xy?[root.xy]:[]),path[0]],dash:true},
  {kind:'walk',pts:path},
  {kind:'walk',pts:[path.at(-1),...(leg.exit?[leg.exit]:[]),endTip],dash:true}]
 if(leg.reverse){chunks.reverse();for(const part of chunks)part.pts.reverse()}
 return chunks
}
