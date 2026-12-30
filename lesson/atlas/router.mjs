import {linksGraph,makeWorkspace,walkTree,walkLeg,walkGeometry,endpoint,startLink,gap} from './graph.mjs'
import {roadIndex,driving,carGeometry} from './drive.mjs'
import {lightGeometry} from './light.mjs'
import {railIndex,railGeometry} from './rail.mjs'
import {transitIndex,transitOptions,busGeometry} from './transit.mjs'

export function buildGraph(d){
 return {...d,walkNet:linksGraph(d.foot),originTree:makeWorkspace(d.foot),endTree:makeWorkspace(d.foot),
  driving:roadIndex(d.roads),rail:railIndex(d.lines),transit:transitIndex(d.lines,d.links)}
}
function summary(legs){
 let sec=0,fare=0,wait=0,walk=0,changes=-1,longest=0,kind='walk',family='',id=''
 for(const leg of legs){
  sec+=leg.sec;fare+=leg.fare;wait+=leg.wait
  if(leg.kind==='walk'){walk+=leg.meters;continue}
  walk+=leg.walk||leg.lead||0;changes+=1+(leg.changes||0)
  if(leg.sec-leg.wait>longest){longest=leg.sec-leg.wait;kind=leg.kind}
  if(family){family+='/';id+='-'}
  if(leg.r){family+=leg.r.label;id+='b'+leg.r.id}
  else if(leg.kind==='rail'){family+='M';id+='m'+leg.a+'_'+leg.b}
  else {id='c'+leg.via+'_'+leg.main+'_'+Math.round(leg.meters);family=id}
 }
 return {legs,sec,minutes:Math.max(1,Math.ceil(sec/60)),fare,wait,walk:Math.round(walk),kind,
  changes:Math.max(0,changes),family:family||'foot',id:id||'foot'}
}
export const metric=(r,goal)=>goal==='cost'?r.fare:goal==='walk'?r.walk:r.minutes
export const orderBy=(goal='time')=>(a,b)=>metric(a,goal)-metric(b,goal)||a.minutes-b.minutes||a.fare-b.fare||a.changes-b.changes||a.walk-b.walk||a.sec-b.sec
export function ranked(result,goal='time'){
 return result.list.slice().sort(orderBy(goal))
}
function select(rows,shortWalk){
 const list=[...rows.values()].sort(orderBy())
 if(!list.length)return []
 const fastest=list[0].minutes
 // Keep choices with a clear classroom trade-off. Do not fill the list with
 // costly transfers when a simpler service is better on all shown metrics.
 const foot=list.find(r=>r.kind==='walk')
 const eligible=list.filter(r=>{
  // A very short journey should not suggest a longer walk to a slower paid detour.
  if(foot&&r.kind!=='car'&&r.fare>0&&r.walk>foot.walk+120&&r.minutes>=foot.minutes)return false
  return !r.fare||r.changes===0||r.minutes<=fastest*2+25
 })
 const chosen=new Map()
 const add=r=>{if(r&&!chosen.has(r.id))chosen.set(r.id,r)}
 const transit=r=>r.kind!=='car'&&r.kind!=='walk'
 const publicRides=eligible.filter(transit)
 const low=items=>items.slice().sort(orderBy('cost'))[0]
 const sensible=[]
 for(const r of publicRides){
  if(sensible.some(q=>q.minutes<=r.minutes&&q.fare<=r.fare&&q.changes<=r.changes&&
   q.walk<=r.walk+(r.changes>0?120:25)&&q.kind===r.kind))continue
  if(r.changes>0&&sensible.some(q=>q.minutes<=r.minutes&&q.fare<=r.fare&&q.changes<r.changes&&q.walk<=r.walk+100))continue
  sensible.push(r)
 }
 add(list[0]);add(low(list));add(list.find(r=>r.kind==='walk'))
 add(publicRides[0]);add(low(publicRides))
 for(const type of ['car','bus','rail','light','ferry','tram']){
  const ride=sensible.find(r=>r.kind===type)||eligible.find(r=>r.kind===type && r.changes===0)
  if(!ride)continue
  if(ride.minutes<=fastest*2.3+20||type==='rail')add(ride)
 }
 add(eligible.find(r=>r.kind==='bus'&&r.changes===0))
 add(eligible.find(r=>r.family==='M'))
 for(const r of eligible)if(r.kind==='car')add(r)
 const cap=shortWalk?5:7
 // A short last walk can be worth a longer wait at a stop. Preserve a
 // single-seat, low-walking option alongside the quickest and cheapest
 // choices, even if a long headway pushes it past the 14-minute shortlist.
 if(chosen.size<cap && publicRides.length){
  const base=publicRides[0]
  const accessible=sensible.filter(r=>!r.changes&&r.walk+120<=base.walk&&
    r.minutes<=Math.min(base.minutes+25,2*base.minutes+4))
  add(accessible.sort(orderBy('walk'))[0])
 }
 for(const r of sensible){
  if(chosen.size>=cap)break
  if(r.minutes<=(publicRides[0].minutes+14)&&r.changes<2 && r.walk<1700)add(r)
 }
 return [...chosen.values()].sort(orderBy())
}
export function solve(g,s,include=s.include){
 const result={list:[],direct:[],reason:'',access:[0,0],straight:0}
 if(!s.a||!s.b){result.reason='missing';return result}
 const a=endpoint(g,s.a),b=endpoint(g,s.b)
 result.a=a;result.b=b;result.straight=gap(s.a,s.b)
 if(!a||!b){result.reason=!a?'a':'b';return result}
 if(result.straight<35){result.reason='close';return result}
 const connected=(a.doors||[a]).some(u=>(b.doors||[b]).some(v=>g.foot.component[u.node]===g.foot.component[v.node]))
 const delay=Math.round(s.speed*s.signals*10/3.6)
 const reach=2600,far=connected && result.straight<=12000
 walkTree(g,g.originTree,a,false,far?15100:reach,delay,far&&!b.doors?b.node:-1,reach,s.time)
 walkTree(g,g.endTree,b,true,reach,delay,-1,0,s.time)
 const tree=g.originTree
 const groups=new Map()
 const accept=legs=>{
  const r=summary(legs)
  if(r.minutes>300)return
  const prev=groups.get(r.family)
  if(!prev || r.minutes<prev.minutes || (r.minutes===prev.minutes && (r.fare<prev.fare||(r.fare===prev.fare&&r.walk<prev.walk))))groups.set(r.family,r)
 }
 if(far)for(const end of b.doors||[b]){
  const v=end.node
  if(tree.cost[v]===Infinity)continue
  const d=tree.distance[v]/10+end.lead
  if(d<=12000)accept([walkLeg(s,d,tree.lights[v],{source:a,dest:v,tip:b.tip,exit:end.xy,lead:startLink(tree,v).lead+end.lead})])
 }
 result.walkable=groups.has('foot')
 result.connected=connected
 const cars=driving(g,s)
 for(const car of cars)accept([car])
 result.access=transitOptions(g,s,a,b,accept)
 const publicRide=()=>Array.from(groups.values()).some(q=>q.kind!=='walk'&&q.kind!=='car')
 if(!publicRide()&&result.straight>=900&&Math.min(...result.access)<12){
  // Sparse areas may require a longer walk to a stop. Only widen the
  // bounds on a failed public-transport search. Never insert a missing path.
  result.access=transitOptions(g,s,a,b,accept,true)
  result.extended=publicRide()
 }
 result.list=select(groups,result.straight<500)
 // A valid one-seat service can be slower and dearer than a minibus,
 // yet be the one a family recognises. Keep its best boarding pair on
 // demand without drawing dozens of lines or slowing the default replay.
 const shown=new Set(result.list.map(r=>r.id))
 result.direct=[...groups.values()].filter(r=>!shown.has(r.id)&&!r.changes&&
   r.legs.some(leg=>leg.r)&&r.walk<=2350).sort(orderBy())
 if(include){
  const i=result.direct.findIndex(r=>r.family===include)
  if(i>=0){
   result.list.push(...result.direct.splice(i,1))
   result.list.sort(orderBy())
  }
  if(result.list.some(r=>r.family===include))result.pinned=include
 }
 for(const route of result.list)materialise(g,route)
 if(!result.list.length)result.reason='none'
 return result
}
export function materialise(g,route){
  if(route.parts)return route
  route.parts=[]
  for(const leg of route.legs){
   const parts=leg.kind==='car'?carGeometry(g,leg):leg.kind==='walk'?walkGeometry(g,leg):leg.kind==='rail'?railGeometry(g,leg):leg.kind==='light'?lightGeometry(g,leg):busGeometry(g,leg)
   leg.parts=parts
   route.parts.push(...parts)
  }
 return route
}
