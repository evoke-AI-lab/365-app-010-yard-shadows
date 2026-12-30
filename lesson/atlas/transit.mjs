import {accessWalk,walkLeg,placeXY,offsets,gap} from './graph.mjs'
import {period} from './frequency.mjs'
import {directLight} from './light.mjs'
import {railTrip} from './rail.mjs'

// Each direction has its own stop order, day mask, schedule and fare triangle.
export function transitIndex(lines,links){
 let start=0,fare=0,time=0
 const routes=lines.services.map(([op,code,uid,dir,n,schedules,detailed],id)=>{
  const kind=op==='FERRY'?'ferry':op==='TRAM'?'tram':'bus'
  const r={id,op,code,uid,dir,kind,n,detailed,start,fare,time,until:time+schedules*5,
   label:kind==='ferry'?'F'+uid:kind==='tram'?'T':(op==='GMB'?'G':'B')+code}
  start+=n;fare+=n*(n-1)/2;time+=schedules*5
  return r
 })
 return {routes,transfer:offsets(links.count),shape:offsets(lines.size,2)}
}
export const triangular=(n,i,j)=>i*(2*n-i-1)/2+j-i-1
const half=['KMB','LWB','CTB','KMB+CTB','LWB+CTB','NLB']
export function tickets(lines,r,i,j,s){
 const raw=lines.fares[r.fare+triangular(r.n,i,j)]
 if(!raw)return 0
 let price=raw
 if(r.uid===7030||r.uid===7031)price=s.adult?(s.day>=5?65:50):(s.day>=5?39:29)
 else if(r.kind==='tram')price=s.adult?33:16
 // TD LRTFeeder = Northwest MTR Bus. K12/14/17/18 are recorded as
 // KMB in this release and do not share the student concession.
 // Match the published fare tier as well as the service (HK$ tenths).
 else if(r.op==='LRTFeeder'&&s.adult!==1&&raw===51)price=22
 else if(r.op==='LRTFeeder'&&s.adult!==1&&raw===101&&r.code==='K52A')price=51
 else if(r.uid===7051&&r.kind!=='bus'&&!s.adult&&raw===30)price=15
 else if(!s.adult&&half.includes(r.op))price=Math.ceil(raw/2)
 return s.crowd*price
}

// An intermediate departure is an estimate. An end of a frequency window
// is not a guaranteed last bus. Carry remaining service into an adjoining
// block when its rate changes rather than handing out a zero-second wait.
const spanAt=(lines,r,span,s,minute)=>{
 if(r.kind!=='bus')return span
 const peak=period(s.day,minute)<2
 const floor=lines.streetTime?.[r.start+r.n-1]||0
 // Avoid applying an extra slowdown to services already timetabled more slowly.
 return (peak?Math.max(span,floor):span)*s.traffic/100
}
export function nextRun(lines,r,s,i,at,connecting=false){
 const pct=lines.portion[r.start+i]/65535
 const {times}=lines,mask=1<<s.day
 // Allow a short margin before boarding, especially on changing vehicles.
 const margin=connecting?75:r.kind==='ferry'?60:45
 const ready=at+margin,maxWait=(r.kind==='ferry'?75:40)*60
 let chosen=Infinity,duration=0,headway=0,end=-Infinity,left=.5,covered=-Infinity
 for(let k=r.time;k<r.until;k+=5){
  if(!(times[k]&mask))continue
  const span=spanAt(lines,r,times[k+4],s,at/60),shift=pct*span
  const first=times[k+1]*60+shift,last=times[k+2]*60+shift
  // A timetable split is not a first bus. Only treat a service as
  // starting again after a gap larger than our waiting horizon.
  const firstAfterGap=first>covered+maxWait
  covered=Math.max(covered,last)
  if(last<ready)continue
  const interval=times[k+3]
  let board=first
  // If already at the stop when this service starts, estimate from its
  // first run. A change in frequency alone is not a new start of service.
  if(interval&&last>first&&!(ready<=first&&firstAfterGap)){
   if(Math.abs(end-first)>1)left=.5
   const start=Math.max(ready,first)
   board=start+interval*left
   if(board>last){
    end=last;left-=(last-start)/interval
    continue
   }
   left=.5;end=-Infinity
  }
  if(board>=ready&&board<chosen){chosen=board;duration=span;headway=interval}
 }
 if(chosen-at>maxWait||!duration)return
 return {span:duration,wait:chosen-at+s.wait*60,headway,margin}
}
function nominal(lines,r,s){
 const {times}=lines,mask=1<<s.day
 let best=1e6,span=0,wait=0
 for(let k=r.time;k<r.until;k+=5){
  if(!(times[k]&mask))continue
  const e=times[k+2]+times[k+4]/60
  if(e<s.time||times[k+1]>s.time+210)continue
  const diff=Math.max(0,times[k+1]-s.time-30,s.time+30-e)
  if(diff<best){best=diff;span=spanAt(lines,r,times[k+4],s,s.time);wait=times[k+3]/2}
 }
 return span?{span,wait}:null
}
function ride(lines,s,r,i,j,fare,run){
 const k=r.start+i,l=r.start+j
 const vehicle=run.span*(lines.portion[l]-lines.portion[k])/65535
 const sec=run.wait+Math.max(20,vehicle)+(r.kind==='ferry'?120:0)
 return {kind:r.kind,r,i,j,from:lines.at[k],to:lines.at[l],fare,sec,wait:run.wait,headway:run.headway,margin:run.margin,
   standard:!s.adult && !half.includes(r.op) && r.kind!=='tram' && ![7030,7031,7051].includes(r.uid) && r.op!=='LRTFeeder'}
}

// Keep distinct feeder labels per stop: best elapsed time, a lower fare and a shorter approach.
// Final connections are always re-priced against the actual predicted arrival at the second stop.
function pushBounded(store,key,p){
 let list=store[key]
 if(!list){store[key]=[p];return}
 for(let k=0;k<list.length;k++){
  const a=list[k]
  if(a.label===p.label){
   if(a.score>p.score)list[k]=p
   return
  }
 }
 list.push(p)
 if(list.length<=4)return
 list.sort((a,b)=>a.score-b.score)
 let keep=4
 if(list[4].fare<Math.min(...list.slice(0,4).map(q=>q.fare)) || list[4].walk<Math.min(...list.slice(0,4).map(q=>q.walk)))keep=3
 list.splice(keep,1)
}
function link(g,s,k,i){
 const {links}=g,j=links.to[k]
 return walkLeg(s,links.dm[k]/10,links.lights[k],{transfer:[i,j],lead:i===j?0:links.lead[i]+links.lead[j]})
}
function secondLeg(g,s,p,elapsed){
 const run=nextRun(g.lines,p.r,s,p.i,s.time*60+elapsed,true)
 return run?ride(g.lines,s,p.r,p.i,p.j,p.fare,run):null
}
function railEntries(g,s,near,feeders,back,extended){
 const sides=[],{lines,links,transit:{transfer}}=g
 const {stations,stops}=lines
 for(let station=0;station<stations.length;station++){
  for(const stop of stations[station][4]){
   const w=near[stop]
   if(w)pushBounded(sides,station,{stop,station,sec:w.sec,walk:w.meters,score:w.sec,fare:0,label:'foot',w})
  }
 }
 // Links are directed, so for a feeder before rail the source is a bus stop, after rail an exit.
 for(let from=0;from<stops.length;from++){
  if(back?stops[from][4]!==3:!feeders[from])continue
  for(let k=transfer[from];k<transfer[from+1];k++){
   const to=links.to[k],stop=back?from:to,group=feeders[back?to:from]
   if(stops[stop][4]!==3||!group)continue
   const station=stops[stop][5],w=link(g,s,k,from)
   for(const p of group){
    const walk=p.walk+w.meters,sec=p.sec+w.sec
    if(walk>(extended?2400:1750))continue
    pushBounded(sides,station,{station,stop,sec,score:sec+walk*.12+150,walk,fare:p.fare,p,w,label:p.label})
   }
  }
 }
 const list=[]
 for(const group of sides)if(group){
  group.sort((a,b)=>a.score-b.score)
  const best=group[0],direct=group.find(p=>!p.p)
  list.push(best)
  if(direct&&direct!==best)list.push(direct)
  else if(group[1]&&group[1].score<best.score+420)list.push(group[1])
 }
 return list.sort((a,b)=>a.score-b.score).filter((p,i)=>i<19||!p.p)
}
export function transitOptions(g,s,a,b,accept,extended=false){
 const limit=extended?2250:1650
 const {lines,links,transit:{routes,transfer}}=g
 const {at,stops,allow}=lines,n=stops.length, from=new Array(n),to=new Array(n)
 const before=new Array(n),after=new Array(n)
 let firstCount=0,lastCount=0
 for(let k=0;k<n;k++){
  const distance=stops[k][4]===3?Math.max(limit,1950):limit
  if((from[k]=accessWalk(g,g.originTree,s,a,k,false,distance)))firstCount++
  if((to[k]=accessWalk(g,g.endTree,s,b,k,true,distance)))lastCount++
 }
 if(!firstCount || !lastCount)return [firstCount,lastCount]
 directLight(lines,s,from,to,accept)
 const launch=s.time*60
 for(const r of routes){
  const z=r.start
  let near=false
  for(let i=0;i<r.n;i++){
   const k=at[z+i]
   if(from[k]||to[k]){near=true;break}
  }
  if(!near)continue
  const avg=nominal(lines,r,s)
  if(!avg)continue
  for(let i=0;i<r.n-1;i++){
   const access=from[at[z+i]]
   if(!access||allow[z+i]&1)continue
   const run=nextRun(lines,r,s,i,launch+access.sec)
   if(!run)continue
   for(let j=i+1;j<r.n;j++){
    if(allow[z+j]&2)continue
    const fare=tickets(lines,r,i,j,s)
    if(!fare)continue
    const bus=ride(lines,s,r,i,j,fare,run),end=to[bus.to]
    const sec=access.sec+bus.sec
    if(end)accept([access,bus,end])
    if(sec>9000)continue
    pushBounded(before,bus.to,{label:r.label,bus,access,sec,fare,walk:access.meters,score:sec+access.meters*.12})
   }
  }
  for(let j=1;j<r.n;j++){
   const end=to[at[z+j]]
   if(!end||allow[z+j]&2)continue
   for(let i=0;i<j;i++){
    if(allow[z+i]&1)continue
    const fare=tickets(lines,r,i,j,s)
    if(!fare)continue
    const sec=end.sec+avg.wait+avg.span*(lines.portion[z+j]-lines.portion[z+i])/65535
    pushBounded(after,at[z+i],{r,i,j,label:r.label,end,fare,sec,walk:end.meters,score:sec+end.meters*.12})
   }
  }
 }
 for(let i=0;i<n;i++){
  if(!before[i])continue
  for(let k=transfer[i];k<transfer[i+1];k++){
   const dest=after[links.to[k]]
   if(!dest)continue
   const w=link(g,s,k,i)
   for(const p of before[i])for(const q of dest){
    if(p.label===q.label || p.walk+w.meters+q.walk>(extended?3200:2350))continue
    const bus=secondLeg(g,s,q,p.sec+w.sec)
    if(bus)accept([p.access,p.bus,w,bus,q.end])
   }
  }
 }
 const starts=railEntries(g,s,from,before,false,extended),ends=railEntries(g,s,to,after,true,extended)
 for(const first of starts)for(const last of ends){
  if(first.walk+last.walk>(extended?3400:2900))continue
  const train=railTrip(g,s,first.stop,last.stop,first.sec,first.w.inside,last.w.inside)
  if(!train)continue
  const legs=first.p?[first.p.access,first.p.bus,first.w,train]:[first.w,train]
  if(last.p){
   const bus=secondLeg(g,s,last.p,first.sec+train.sec+last.w.sec)
   if(!bus||bus.r.label===first.label)continue
   legs.push(last.w,bus,last.p.end)
  }else legs.push(last.w)
  accept(legs)
 }
 return [firstCount,lastCount]
}
export function busGeometry(g,leg){
 const {lines,transit:{shape}}=g
 const {r,i,j}=leg,pts=[]
 let meters=0
 for(let k=r.start+i;k<=r.start+j;k++){
  pts.push(placeXY(lines.stops[lines.at[k]]))
  if(k<r.start+j)for(let p=shape[k];p<shape[k+1];p+=2)pts.push([lines.coords[p],lines.coords[p+1]])
 }
 for(let k=1;k<pts.length;k++)meters+=gap(pts[k-1],pts[k])
 leg.meters=meters
 return [{kind:leg.kind,pts,dash:!r.detailed}]
}
