// Generalised TD street alignments and LandsD / MTR public points, all in
// Hong Kong Grid metres. The complete view stays quiet. No network queries.
import data from './map-details.json' with {type:'json'}
import {project} from './geography.mjs'
export const details=data
let paths
const cell=420,groups=new Map()
// Only consider street anchors in the visible grid cells while panning.
for(const p of data.anchors){
 const k=Math.floor(p[0]/cell)*100+Math.floor(p[1]/cell)
 if(!groups.has(k))groups.set(k,[])
 groups.get(k).push(p)
}
export function localRoads(c,v,stroke){
 if(v.zoom<1.1||v.m>12)return
 paths??=data.lines.map(x=>new Path2D(x))
 const thickness=Math.max(1,Math.min(3.4,5/v.m))
 for(const [level,limit] of [[2,3.5],[1,7],[0,12]]){
  if(v.m>limit)continue
  const size=thickness*(1.5-.25*level)
  stroke(paths[level],'#dadfd7',size+1)
  stroke(paths[level],'#fffefb',size)
 }
}
export function visibleStreets(v){
 const dx=v.w*v.m/2,dy=v.h*v.m/2
 const found=[]
 for(let i=Math.floor((v.x-dx)/cell);i<=Math.floor((v.x+dx)/cell);i++)
  for(let j=Math.floor((v.y-dy)/cell);j<=Math.floor((v.y+dy)/cell);j++)
   for(const a of groups.get(i*100+j)||[]){
    const [x,y,,span,id]=a,tier=data.streets[id][2]
    if(v.m>[12,7,3.5][tier]||span/v.m<19||Math.abs(x-v.x)>dx||Math.abs(y-v.y)>dy)continue
    const d=Math.hypot((x-v.x)/dx,(y-v.y)/dy)
    found.push({a,score:tier*1.25+d-Math.min(span/(150*v.m),1)*.6})
   }
 return found.sort((a,b)=>a.score-b.score).map(c=>c.a)
}
export function labelDensity(v){
 if(v.zoom<1.1)return {streets:0,stations:0,landmarks:0}
 const space=v.w*v.h/100000
 const room=Math.max(1,Math.min(4,space))
 return {
  streets:v.m>12?0:Math.ceil(room*(v.m>7?1.1:v.m>3.5?1.8:3.6)),
  stations:Math.ceil(room*(v.m>14?1.5:2.2)),landmarks:Math.ceil(room*(v.m>14?1.2:2.7))
 }
}
const inside=(v,x,y,pad)=>x>pad&&x<v.w-pad&&y>pad&&y<v.h-pad
const box=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2]
const overlap=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g
const halo=(c,text,x,y,ink)=>{
 c.strokeStyle='#fffefbf5';c.lineJoin='round';c.lineWidth=3.7
 c.strokeText(text,x,y);c.fillStyle=ink;c.fillText(text,x,y)
}
function symbol(c,x,y,station){
 const ink=station?'#ab234d':'#705296'
 c.beginPath()
 if(station)c.arc(x,y,6,0,Math.PI*2)
 else{c.moveTo(x,y-5);c.lineTo(x+5,y);c.lineTo(x,y+5);c.lineTo(x-5,y);c.closePath()}
 c.fillStyle=ink;c.fill();c.strokeStyle='white';c.lineWidth=1.8;c.stroke()
 if(station){
  c.save();c.font='800 8px system-ui,sans-serif';c.fillStyle='#fff'
  c.fillText('M',x,y+.3);c.restore()
 }
}
function localPoints(c,v,set,t,station,room,free,accept,stops=[]){
 const small=v.w<480
 let placed=0
 const subset=[]
 for(const a of set){
  const [x,y]=project(v,a)
  if(!inside(v,x,y,9))continue
  const level=a[4]
  if(v.m>(station?[38,14]:[32,9,5.5])[level])continue
  const served=station&&stops.some(([e,n])=>Math.hypot(e-a[0],n-a[1])<65)
  const cost=level*.67+Math.hypot((x-v.w/2)/v.w,(y-v.h/2)/v.h)-(served?2:0)
  subset.push({a,x,y,cost})
 }
 for(const {a,x,y} of subset.sort((a,b)=>a.cost-b.cost)){
  if(placed>=room)break
  const text=t(a[2],a[3]),ink=station?'#89254a':'#5d457e'
  const size=(small?11.5:12.5)+(station?.5:0)
  c.font=(station?690:580)+' '+size+'px system-ui,sans-serif'
  const width=Math.ceil(c.measureText(text).width),mark=station?13:10
  const origin=box(x,y,mark,mark)
  // A red M stays at the actual station centre unless a marker, control
  // or other label would hide it. Text tries either side before above/below.
  if(!free(origin,2,true))continue
  const d=width*.5+(station?12:10)
  const tries=[[d,0],[-d,0],[0,-18],[0,18],[d,-11],[-d,-11],[d,11],[-d,11]]
  const offset=tries.find(([u,w])=>free(box(x+u,y+w,width+4,16),4))
  if(!offset)continue
  const u=x+offset[0],z=y+offset[1],r=box(u,z,width+4,16)
  halo(c,text,u,z,ink);symbol(c,x,y,station)
  accept([origin,r],station?'station':'landmark',text);placed++
 }
}
function streetNames(c,v,t,room,free,accept){
 if(!room)return
 const zh=t(true,false),seen=new Set(),centres=[],size=v.w<480?11.5:12.25
 c.font='590 '+size+'px system-ui,sans-serif'
 for(const [x,y,angle,span,key]of visibleStreets(v)){
  if(seen.size>=room)break
  if(seen.has(key))continue
  const [tc,en,tier]=data.streets[key]
  const name=zh?tc:en
  const text=v.w<480&&!zh?name.replace(/\b(Road|Street|Avenue|Drive|Lane|Square|Place|Crescent)\b/g,
   k=>({Road:'Rd',Street:'St',Avenue:'Ave',Drive:'Dr',Lane:'Ln',Square:'Sq',Place:'Pl',Crescent:'Cres'})[k]):name
  // Orient by projected east/right, north/up. Keep Chinese characters
  // upright on north–south streets. English follows the baseline.
  const stack=zh&&Math.abs(angle)>59,theta=(stack&&angle<0?angle+180:angle)*Math.PI/180
  const w=stack?text.length*(size+1):Math.ceil(c.measureText(text).width)
  if(w>span/v.m*1.13||w>v.w*.63)continue
  const cos=Math.cos(theta),sin=Math.sin(theta),[a,b]=project(v,[x,y])
  const n=Math.max(2,Math.ceil(w/12)),step=w/n
  if(centres.some(p=>Math.hypot(p[0]-a,p[1]-b)<(v.w<480?46:58)))continue
  for(const shift of [0,14,-14,21,-21]){
   if(Math.abs(shift)*v.m>85)continue
   const u=a-shift*sin,z=b+shift*cos
   const samples=[]
   for(let j=0;j<n;j++){
    const k=(j-(n-1)/2)*step
    const r=box(u+k*cos,z+k*sin,15,15)
    if(!free(r,4))break
    samples.push(r)
   }
   if(samples.length!==n)continue
   const ink=tier===0?'#3e565f':'#52636a'
   c.save();c.translate(u,z)
   if(stack){
    for(let k=0;k<text.length;k++){
     const f=(k-(text.length-1)/2)*(size+1)
     halo(c,text[k],f*cos,f*sin,ink)
    }
   }else{c.rotate(theta);halo(c,text,0,0,ink)}
   c.restore()
   accept(samples,'street',name)
   centres.push([a,b]);seen.add(key);break
  }
 }
}
// Test collisions in CSS pixels. Collision boxes for sloping streets follow
// the baseline so their empty corners do not consume a whole neighbourhood.
export function placeLabels(c,v,t,used,trackPoints,stops=[]){
 const density=labelDensity(v),out={street:[],station:[],landmark:[]}
 if(!density.stations)return out
 const tracks=trackPoints.filter(([x,y])=>inside(v,x,y,-5)).map(p=>box(...p,6,6))
 const free=(r,g,marker=false)=>r[0]>=4&&r[1]>=4&&r[2]<=v.w-4&&r[3]<=v.h-4&&
   !used.some(q=>overlap(q,r,g))&&(marker||!tracks.some(q=>overlap(q,r,1)))
 const add=(rects,type,text)=>{used.push(...rects);out[type].push(text)}
 c.save()
 localPoints(c,v,data.stations,t,true,density.stations,free,add,stops)
 streetNames(c,v,t,density.streets,free,add)
 localPoints(c,v,data.landmarks,t,false,density.landmarks,free,add)
 c.restore()
 return out
}

// At a public destination, favour the station used by this journey over
// a nearby namesake. The track endpoint and station centre can differ.
export function stationFraming(v,endpoint,stop,t){
 if(!stop)return null
 const station=data.stations.find(([x,y])=>Math.hypot(x-stop[0],y-stop[1])<65)
 if(!station)return null
 const [x,y,zh,en]=station,dx=x-endpoint[0],dy=y-endpoint[1]
 const d=Math.hypot(dx,dy)
 if(d<60||d>765)return null
 const m=Math.max(2.25,Math.abs(dx)/(v.w-119),Math.abs(dy)/(v.h-92))
 if(m>Math.min(4.9,v.m*.78))return null
 return {name:t(zh,en),m,x:(x+endpoint[0])*.5+18*m,y:(y+endpoint[1])*.5-10*m}
}
