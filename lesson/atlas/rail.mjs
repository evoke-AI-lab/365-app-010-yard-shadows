import {placeXY,gap,walkSec} from './graph.mjs'
import {trainInterval} from './frequency.mjs'

export const railLabels={
 EAL:['東鐵綫','East Rail','#2987ce'],KTL:['觀塘綫','Kwun Tong','#138442'],
 TWL:['荃灣綫','Tsuen Wan','#cf2835'],ISL:['港島綫','Island','#1a63ae'],
 TML:['屯馬綫','Tuen Ma','#9b492c'],TCL:['東涌綫','Tung Chung','#dc6818'],
 SIL:['南港島綫','South Island','#809b15'],DRL:['迪士尼綫','Disneyland Resort','#d73380'],
 TKL:['將軍澳綫','Tseung Kwan O','#79589d'],W:['站外步行','Outside interchange','#486670']
}
// State includes the line, so a change costs time even if both platforms share a station.
export function railIndex(lines){
 const {stations,tracks}=lines,edges=stations.map(()=>[])
 for(const [a,b,line,sec] of tracks){
  edges[a].push({a,b,line,sec});edges[b].push({a:b,b:a,line,sec})
 }
 return {edges,cache:[]}
}
function railTree(index,start){
 const labels=new Map(),best=[]
 const queue=[{line:'',b:start,sec:0,changes:0,steps:[]}]
 while(queue.length){
  // Compare transfer inconvenience only when choosing a path. The estimate
  // below separately prices interchange walks and actual line frequencies.
  queue.sort((a,b)=>b.sec-a.sec||b.changes-a.changes)
  const p=queue.pop(),key=p.b+p.line
  if(labels.has(key))continue
  labels.set(key,p)
  if(!best[p.b]&&p.line&&p.line!=='W')best[p.b]=p
  for(const step of index.edges[p.b]){
   if((step.line==='W'&&!p.line)||labels.has(step.b+step.line)||step.b===start||p.steps.some(s=>s.a===step.b))continue
   const change=p.line && step.line!==p.line && step.line!=='W'?1:0
   queue.push({line:step.line,b:step.b,sec:p.sec+step.sec+change*350,changes:p.changes+change,steps:[...p.steps,step]})
  }
 }
 return best
}
export function railTrip(g,s,from,to,elapsed=0,insideA,insideB){
 const {rail,lines:{stops,stations,railFares}}=g
 const a=stops[from][5],b=stops[to][5]
 if(a===b)return
 const fare=railFares[3*(a*stations.length+b)+(s.adult===2?2:s.adult?0:1)]
 if(!fare)return
 const choices=rail.cache[a]??=railTree(rail,a),path=choices[b]
 if(!path)return
 // Concourse to platform access varies with the gate used. Named station
 // endpoints are already in the station. No double bill for a walk to street level.
 const gate=(i,k,inStation)=>Math.round(32+(inStation?0:1.15*gap(placeXY(stations[i]),placeXY(stops[k]))))
 const enterM=gate(a,from,insideA),leaveM=gate(b,to,insideB)
 const enter=walkSec(s,enterM),leave=walkSec(s,leaveM)
 const codes=[],exits=[],changes=path.changes
 let meters=0,walk=enterM+leaveM,sec=enter,wait=0,headway=0,ride=0,exchange=0
 const phases=[]
 const add=(kind,dt,at,to)=>{phases.push({kind,sec:dt,at,to});sec+=dt}
 for(let i=0;i<path.steps.length;i++){
  const q=path.steps[i],d=gap(placeXY(stations[q.a]),placeXY(stations[q.b]))
  meters+=d
  if(q.line!==codes.at(-1)){
   if(codes.length)exits.push(q.a)
   if(q.line!=='W'){
    if(codes.length){
     const move=codes.at(-1)==='W'?35:105
     const dt=walkSec(s,move)
     add('walk',dt,q.a,q.a);walk+=move;exchange+=dt
    }
    const interval=trainInterval(stations,path.steps,i,s.day,s.time+(elapsed+sec)/60)
    const pause=interval/2+(codes.length?0:s.wait*60)
    if(!headway)headway=interval
    wait+=pause
    add('wait',pause,q.a,q.a)
   }
   codes.push(q.line)
  }
  if(q.line==='W'){
   const move=Math.max(d*1.13,q.sec/0.9)
   walk+=move
   const dt=walkSec(s,move)
   add('walk',dt,q.a,q.b);exchange+=dt
  }else{
   add('rail',q.sec,q.a,q.b);ride+=q.sec
  }
 }
 return {kind:'rail',fare:fare*s.crowd,from,to,a,b,changes,exits,steps:path.steps,codes,phases,
   headway,wait,ride,exchange,enter,leave,access:enter+leave,sec:sec+leave,meters,walk,insideA,insideB}
}
export function railGeometry(g,leg){
 const {stations,stops}=g.lines
 return [
  {kind:'walk',dash:true,pts:[leg.insideA||placeXY(stops[leg.from]),placeXY(stations[leg.a])]},
  ...leg.steps.map(({a,b,line})=>({kind:line==='W'?'walk':'rail',line,dash:true,
     pts:[placeXY(stations[a]),placeXY(stations[b])]})),
  {kind:'walk',dash:true,pts:[placeXY(stations[leg.b]),leg.insideB||placeXY(stops[leg.to])]}
 ]
}
