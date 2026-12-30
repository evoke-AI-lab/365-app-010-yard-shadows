// Fixed challenges use the Hong Kong 1980 Grid (EPSG:2326) throughout.
// Metres relative to E835000 / N815000, with positive northing pointing up.
import g from './preset-geography.json' with {type:'json'}
import {roadLinks} from './profile.mjs'
import {walkData,entryRoad,itinerary} from './places.mjs'
export const geography=g
const {bus,ship,rail}=g
export const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const distance=points=>points.slice(1).reduce((sum,p,k)=>sum+gap(p,points[k]),0)
const walk=k=>walkData[k][1]
export const glued=parts=>parts.flatMap((p,j)=>j&&gap(parts[j-1].at(-1),p[0])===0?p.slice(1):p)
export function pointAlong(line,fraction){
 let remaining=distance(line)*Math.max(0,Math.min(1,fraction))
 for(let k=1;k<line.length;k++){
  const a=line[k-1],b=line[k],length=gap(a,b)
  if(length>0&&remaining<=length)return a.map((n,i)=>n+(b[i]-n)*remaining/length)
  remaining-=length
 }
 return line.at(-1)
}
export const project=(v,p)=>[v.w*.5+(p[0]-v.x)/v.m,v.h*.5+(v.y-p[1])/v.m]
export const inverse=(v,u,y)=>[v.x+(u-v.w*.5)*v.m,v.y-(y-v.h*.5)*v.m]
// Transparent stroke targets can overlap. Compare the true point-to-segment
// distance in grid metres. On the same alignment, a second tap cycles choices.
export function closestRoute(lines,[x,y],m,pick=''){
 let best=Infinity
 const scores=lines.map(({line,id})=>{
  let d=Infinity
  for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],a=line[i][0]-u,b=line[i][1]-v
   const f=Math.min(1,Math.max(0,((x-u)*a+(y-v)*b)/(a*a+b*b||1)))
   d=Math.min(d,(x-u-f*a)**2+(y-v-f*b)**2)
  }
  const dist=Math.sqrt(d)
  best=Math.min(best,dist)
  return {dist,id}
 })
 const near=scores.filter(q=>q.dist<=best+.45*m)
 return near[(near.findIndex(q=>q.id===pick)+1)%near.length]?.id||''
}
export function fit(v,lines){
 const all=lines.flat()
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1])
 const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys)
 const compact=v.w<480,top=compact?32:44,bottom=compact?42:50
 const left=compact?27:43,right=compact?63:73
 const m=Math.max((b-a)/(v.w-left-right),(d-c)/(v.h-top-bottom),200/v.w)
 return {...v,m,x:(a+b+(right-left)*m)/2,y:(c+d+(top-bottom)*m)/2}
}
export function zoomAt(v,m,u=v.w/2,y=v.h/2){
 const p=inverse(v,u,y)
 return {...v,m,x:p[0]-(u-v.w/2)*m,y:p[1]+(y-v.h/2)*m}
}
export function scaleBar(m,w){
 const length=[10,20,50,100,200,500,1000,2000,5000,10000].filter(d=>d/m<=(w<450?66:88)).at(-1)||10
 return {length,width:length/m,text:length>=1000?length/1000+' km':length+' m'}
}
// Each fragment is a measured polyline or an explicitly marked short link.
// Links show connections between public anchors. Access time is already
// included in the corresponding stage, never charged again during playback.
function path(id,first,last,sources,stops=[]){
 const fragments=[],lengths=[]
 let previous=first
 const append=(kind,points,index)=>{
  if(points.length<2)return
  const length=distance(points)
  if(!length)return
  fragments.push({kind,points,index})
  lengths[index]=(lengths[index]||0)+length
  previous=points.at(-1)
 }
 for(const [index,[kind,line]] of sources.entries()){
  if(gap(previous,line[0]))append('link',[previous,line[0]],sources[index-1]?.[0]==='walk'?index-1:index)
  append(kind,line,index)
 }
 if(gap(previous,last))append('link',[previous,last],sources.length-1)
 const line=glued(fragments.map(f=>f.points))
 return {id,first,last,line,fragments,lengths,stops}
}
const leg=k=>k?[[walkData[k][3]?'link':'walk',walk(k)]]:[]
export function routeGeometry(s,i,r){
 const id=r.id,trip=itinerary(s,i),{first,last}=trip
 if(id==='foot')return path(id,first,last,[['foot',walk(trip.foot)]])
 if(id==='ship')return path(id,first,last,[...leg(trip.ship[0]),['ship',ship],...leg(trip.ship[1])])
 if(id==='bus'){
  const to=bus.slice(trip.start-1,trip.end-1)
  return path(id,first,last,[...leg(trip.bus[0]),['bus',glued(to)],...leg(trip.bus[1])],to.map(p=>p[0]).concat([to.at(-1).at(-1)]))
 }
 if(id==='train'){
  const lines=[rail.TST,rail.JOR,rail.YMT].slice(0,trip.j+1)
  return path(id,first,last,[...leg(trip.train[0]),['train',glued(lines)],...leg(trip.train[1])],lines.map(l=>l[0]).concat([lines.at(-1).at(-1)]))
 }
 if(id==='rail')return path(id,first,last,[...leg(trip.rail[0]),['rail',glued([rail.EXC,rail.HUH])],...leg(trip.rail[1])],
  [rail.EXC[0],rail.EXC.at(-1),rail.HUH.at(-1)])
 const legs=roadLinks(s,i,id),[a,b]=trip.car||[]
 const road=path(id,first,last,[...leg(a),['drive',legs.line],...leg(b)])
 // The sign's onward section is measured in the IRN model. Split the
 // drive stage by measured lengths without shifting adjacent walking legs.
 const stem=entryRoad(s,i)
 const entry=!a?gap(first,legs.line[0]):0,exit=!b?gap(legs.line.at(-1),last):0
 const pre=stem?distance(stem.line):0
 const full=distance(legs.line)-pre,tail=full*legs.beyond/(legs.m-(stem?.m||0))
 road.lengths.splice(a?1:0,1,...(stem?[pre+entry]:[]),full-tail,tail+exit)
 return road
}
export const modelLines=(s,i,routes,roadsOnly=false)=>routes.filter(r=>!roadsOnly||(i===1?r.id==='foot':r.car)).map(r=>routeGeometry(s,i,r))

// Return a screen-space offset only. The actual grid point stays on the line.
// Prefer a compact leader to hiding a second vehicle or covering a terminus.
export function riderOffset(x,y,r,w,h,obstacles,taken,id){
 const preferred=({foot:Math.PI,train:0,bus:Math.PI/2,rail:0,ship:Math.PI,WH:Math.PI,CH:-Math.PI/2,EH:0})[id]||0
 let best=Infinity,pair=[0,0]
 for(const n of [0,.83,1.30,1.96,2.48,3.1,3.8,4.3]){
  for(let j=0;j<(n?12:1);j++){
   const a=preferred+Math.ceil(j/2)*(j%2?1:-1)*Math.PI/6
   const dx=Math.round(r*n*Math.cos(a)),dy=Math.round(r*n*Math.sin(a)),u=x+dx,z=y+dy
   if(u<r+1||u>w-r-1||z<r+1||z>h-r-1)continue
   if(taken.some(([a,b])=>Math.hypot(a-u,b-z)<2*r+2))continue
   const hit=obstacles.some(b=>u+r>b[0]&&u-r<b[2]&&z+r>b[1]&&z-r<b[3])
   const score=n+(hit?5:0)+j/60
   if(score<best){best=score;pair=[dx,dy]}
  }
  if(best<5)break
 }
 return pair
}
