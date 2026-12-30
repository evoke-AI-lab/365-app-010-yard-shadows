import {Queue,offsets,xy,walkSec,clamp,walkGeometry} from './graph.mjs'

export function roadIndex(r){
 const head=new Int32Array(r.x.length).fill(-1),next=new Int32Array(r.u.length*2)
 const arms=new Int32Array(next.length),turns=Array(r.text.length)
 for(let i=0;i<r.u.length;i++){
  const a=i*2,b=a+1
  arms[a]=r.v[i];arms[b]=r.u[i]
  if(r.travel[i]&1){next[a]=head[r.u[i]];head[r.u[i]]=a}
  if(r.travel[i]&2){next[b]=head[r.v[i]];head[r.v[i]]=b}
 }
 for(const list of r.turns)(turns[list.at(-2)]??=[]).push(list)
 const count=next.length
 return {head,next,arms,turns,start:offsets(r.shape,2),queue:new Queue(),parent:new Int32Array(count),
   dist:new Float64Array(count),elapsed:new Float64Array(count)}
}
const harbour=[0,7,10,8]
export const tollAt=(r,k,day,minute)=>{
 const slots=r.prices[k-1][day===6?3:2]
 let fee=slots[0][1]
 for(const [start,price] of slots){
  if(start>minute%1440)break
  fee=price
 }
 return fee
}
function forbidden(r,index,arc,id){
 if(arc<0)return false
 const prev=r.rid[arc>>1],options=index.turns[prev]
 if(prev===id||!options)return false
 for(const chain of options){
  if(chain.at(-1)!==id)continue
  let last=prev,i=chain.length-3,p=arc
  while(i>=0 && p>=0){
   p=index.parent[p]
   if(p<0)break
   const next=r.rid[p>>1]
   if(next===last)continue
   if(next!==chain[i])break
   last=next;i--
  }
  if(i<0)return true
 }
 return false
}
function observed(r,id,day,minute){
 const trace=r.trace[id],slot=Math.round((minute-360)/15)
 if(!trace||slot<0||slot>60)return 0
 return r.observed[((trace-1)*7+day)*61+slot]
}
// Pair nearby car access points with a reachable *walking* vertex. The nearest kerb
// alone may be one-way, on the wrong side of a fence, or disconnected from the school.
function approaches(g,s,p,tree,reverse){
 const r=g.roads,w=g.foot,choices=[],nodes=[]
 const origin=tree.source
 if(!origin)return choices
 for(let i=0;i<tree.count;i++){
  const node=tree.visited[i]
  if(tree.distance[node]<=3700)nodes.push(node)
 }
 for(let i=0;i<r.x.length;i++){
  const x=r.x[i],y=r.y[i]
  if(Math.abs(x-p[0])>285||Math.abs(y-p[1])>285||!(r.nodeFlags[i]&2))continue
  const air=Math.hypot(x-p[0],y-p[1])
  if(air>285)continue
  let near=-1,d=55*55
  for(const node of nodes){
   const q=(w.x[node]-x)**2+(w.y[node]-y)**2
   if(q<d || (q===d&&tree.cost[node]<tree.cost[near])){d=q;near=node}
  }
  if(near<0)continue
  const jump=Math.ceil(Math.sqrt(d)),lead=tree.distance[near]/10+jump
  if(lead>380)continue
  const sec=walkSec(s,lead,tree.lights[near])
  choices.push({node:i,lead,sec,tip:p.slice(0,2),jump,foot:{source:origin,dest:near,reverse,tip:[x,y]}})
 }
 return choices.sort((a,b)=>a.sec-b.sec).slice(0,16)
}
// A speed-limit fallback for a quiet open road overpredicts speed between
// urban junctions. Taper the weekday school/commuter peaks so a minute shift
// does not create a sudden jump. Detector values always take precedence.
export function busy(day,minute){
 if(day>=5)return 0
 const pulse=(a,b)=>clamp(0,Math.min((minute-a+45)/45,(b+45-minute)/45),1)
 return Math.max(pulse(435,540),.7*pulse(1035,1140))
}
function junction(r,index,arc,z){
 if(arc<0)return false
 const prev=arc>>1,next=z>>1,u=index.arms[arc],a=index.arms[arc^1],b=index.arms[z]
 if(r.rid[prev]===r.rid[next]||r.tier[r.rid[next]]===3)return false
 const dx=r.x[u]-r.x[a],dy=r.y[u]-r.y[a],ex=r.x[b]-r.x[u],ey=r.y[b]-r.y[u]
 // At least a 45-degree bend between different road links.
 return dx*ex+dy*ey<.7071*Math.sqrt((dx*dx+dy*dy)*(ex*ex+ey*ey))
}
function travel(r,index,s,starts,finishes,avoid=0,byLength=false){
 if(!starts.length||!finishes.length)return
 const {head,next,arms,dist,parent,elapsed,queue}=index
 const turn=s.traffic/100,arrivals=new Map(finishes.map(p=>[p.node,p]))
 dist.fill(Infinity);queue.length=0
 const costOf=link=>byLength?link.lead*30:link.sec
 starts.forEach((p,i)=>queue.put(-1-i,costOf(p)))
 let final=-1,b,bestTotal=Infinity
 while(queue.length){
  const best=queue.cost[0],arc=queue.take()
  if(best>=bestTotal)break
  if(arc>=0 && dist[arc]!==best)continue
  const u=arc<0?starts[-1-arc].node:arms[arc]
  if(arc>=0&&arrivals.has(u)){
   const p=arrivals.get(u)
   if(best+costOf(p)<bestTotal){final=arc;bestTotal=best+costOf(p);b=p}
  }
  const spent=arc<0?starts[-1-arc].sec:elapsed[arc],minute=s.time+spent/60
  for(let z=head[u];z!==-1;z=next[z]){
   if(arc>=0 && z===(arc^1))continue
   if(dist[z]<=best)continue
   const e=z>>1,id=r.rid[e]
   if(avoid && (harbour[r.cross[id]]===avoid||r.gate[e]===avoid))continue
   if(forbidden(r,index,arc,id))continue
   const historic=observed(r,id,s.day,minute),limit=r.limit[id]||50
   const pressure=busy(s.day,minute)
   const open=r.tier[id]===3
   const fallback=open?limit*(.76-.08*pressure):Math.min(limit*(.56-.15*pressure),30-9*pressure)
   const kmh=historic?clamp(3,historic,limit):fallback
   const lights=(r.nodeFlags[arms[z]]&1)&&!historic?18+13*pressure:0
   const bend=junction(r,index,arc,z)?(historic?3:7)+pressure*(historic?4:8):0
   const duration=(r.dm[e]*.36/kmh+lights+bend)*turn
   const d=best+(byLength?r.dm[e]:duration)
   if(d>=dist[z]||d>=bestTotal)continue
   dist[z]=d;elapsed[z]=spent+duration;parent[z]=arc
   queue.put(z,d)
  }
 }
 if(final<0)return
 const path=[]
 for(let z=final;z>=0;z=parent[z])path.push(z)
 path.reverse()
 const a=starts[-1-parent[path[0]]]
 let dm=0,seen=0,via=0,prev=a.sec
 const gates=new Map(),crossed=new Map(),streets=new Map()
 for(const arc of path){
  const e=arc>>1,id=r.rid[e],m=s.time+prev/60,k=r.gate[e],tunnel=harbour[r.cross[id]]
  if(k && !gates.has(k))gates.set(k,m)
  if(tunnel){via=tunnel;crossed.set(tunnel,m)}
  if(observed(r,id,s.day,m))seen+=r.dm[e]
  dm+=r.dm[e]
  if(r.text[id])streets.set(r.text[id],(streets.get(r.text[id])||0)+r.dm[e])
  prev=elapsed[arc]
 }
 // A ramp can carry a toll marker too. Charge each crossing only once. Prefer the
 // actual toll feature; use the harbour tube ID only where a marker is missing.
 for(const [k,m] of crossed)if(!gates.has(k))gates.set(k,m)
 const tolls=Array.from(gates,([k,m])=>({k,m,fee:tollAt(r,k,s.day,m)}))
 const gas=Math.round(dm*s.fuel/10000)
 const fare=gas+s.park*10+tolls.reduce((n,v)=>n+v.fee,0)
 const lead=a.lead+b.lead,parking=s.park>0?300:120,sec=elapsed[final]+parking+b.sec
 const main=[...streets].sort((a,b)=>b[1]-a[1])[0]?.[0]||0
 return {kind:'car',meters:dm/10,observed:Math.round(100*seen/dm),via,main,tolls,gas,parking,lead,
    wait:0,sec,fare,a,b,path}
}
export function driving(g,s){
 const r=g.roads,net=g.driving
 const a=approaches(g,s,s.a,g.originTree,false),b=approaches(g,s,s.b,g.endTree,true)
 const first=travel(r,net,s,a,b)
 if(!first||first.meters<90)return []
 const list=[first]
 const ban=first.via||first.tolls[0]?.k||0
 const alt=travel(r,net,s,a,b,ban,!ban)
 if(alt && alt.meters>90 && alt.sec<first.sec*2.6 && (alt.via!==first.via||alt.fare<first.fare-7))list.push(alt)
 return list
}
export function carGeometry(g,leg){
 const r=g.roads,{start,arms}=g.driving
 const pts=[xy(r,leg.a.node)]
 for(const arc of leg.path){
  const k=arc>>1,back=arc&1
  for(let i=0;i<r.shape[k];i++){
   const u=start[k]+2*(back?r.shape[k]-1-i:i)
   pts.push([r.path[u],r.path[u+1]])
  }
  pts.push(xy(r,arms[arc]))
 }
 return [...walkGeometry(g,leg.a.foot),{kind:'car',pts},...walkGeometry(g,leg.b.foot)]
}
