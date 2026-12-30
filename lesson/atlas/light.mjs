import {period} from './frequency.mjs'
import {placeXY,gap} from './graph.mjs'

// MTR special service 506P. PR-23-057-E, p.7 lists the calling points.
// The published 07:20 and 07:35 departures are at the pier, not at Tuen Mun.
// Use the median of regular stop-to-stop times on shared track. Two unique
// connectors use the same distance-based fallback as the regular data build.
const cached=new WeakMap()
const schoolService=lines=>{
 if(cached.has(lines))return cached.get(lines)
 const {first,count,routes}=lines.light
 const ids=[1,10,15,20,30,40,50,60,295,300,310,320,330,340,100]
 const ref=new Map()
 for(let i=first;i<first+count;i++)ref.set(lines.stops[i][5],i)
 const stops=ids.map(id=>ref.get(id))
 if(stops.some(s=>s===undefined))return routes
 const seconds=stops.slice(1).map((b,k)=>{
  const a=stops[k],samples=[]
  for(const [,,chain,sec] of routes){
   const i=chain.indexOf(a)
   if(i>=0&&chain[i+1]===b)samples.push(sec[i])
  }
  if(!samples.length)return Math.max(60,Math.round(24+gap(placeXY(lines.stops[a]),placeXY(lines.stops[b]))*3.6/27))
  samples.sort((a,b)=>a-b)
  const half=samples.length>>1
  return Math.round((samples[half]+samples[(samples.length-1)>>1])/2)
 })
 const all=[...routes,['506P',1,stops,seconds,null,false]]
 cached.set(lines,all)
 return all
}
export function nextSchoolTrain(day,readySeconds,offsetSeconds){
 if(day<0||day>=5)return
 return [440,455].find(t=>{
  const gap=t*60+offsetSeconds-readySeconds
  return gap>=0&&gap<=40*60
 })
}

// 11 regular MTR Light Rail lines. Direct rides only: an Octopus transfer
// need not cost two fares, so never invent a second fare for a rail connection.
export function directLight(lines,s,from,to,accept){
 const {light,lightFares}=lines
 if(!light)return
 const routes=s.day<5&&s.time>=395&&s.time<=510?schoolService(lines):light.routes
 const {first,count}=light,tariff=s.adult===2?2:s.adult?0:1
 for(let k=0;k<routes.length;k++){
  const [code,dir,stops,seconds,intervals,loop]=routes[k],n=stops.length
  for(let i=0;i<n;i++){
   const origin=stops[i],start=from[origin]
   if(!start)continue
   const at=s.time+start.sec/60
   const school=code==='506P'
   const headway=school?0:intervals[period(s.day,at)]
   let wait=headway/2+s.wait*60,departure
   if(school){
    const offset=seconds.slice(0,i).reduce((sum,x)=>sum+x,0)
    const ready=at*60+s.wait*60
    departure=nextSchoolTrain(s.day,ready,offset)
    if(departure===undefined)continue
    wait=Math.max(0,departure*60+offset-at*60)
   }
   let ride=0
   for(let j=i+1;j<(loop?i+n:n);j++){
    ride+=seconds[(j-1)%n]
    const end=stops[j%n],finish=to[end]
    if(!finish)continue
    const fare=lightFares[3*((origin-first)*count+end-first)+tariff]*s.crowd
    if(!fare)continue
    const r={op:'LRT',code,dir,id:'l'+k,label:'L'+code,stops,loop}
    accept([start,{kind:'light',r,i,j,from:origin,to:end,fare,sec:wait+ride,ride,wait,headway,departure},finish])
   }
  }
 }
}
export function lightGeometry(g,leg){
 const {stops}=leg.r,pts=[]
 let meters=0
 for(let i=leg.i;i<=leg.j;i++){
  const point=placeXY(g.lines.stops[stops[i%stops.length]])
  if(pts.length)meters+=gap(point,pts.at(-1))
  pts.push(point)
 }
 leg.meters=meters
 return [{kind:'light',pts,dash:true}]
}
