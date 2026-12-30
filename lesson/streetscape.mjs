// Offline map painting. The raster-derived coast and transport lines share one projection.
// The whole map is redrawn only on a camera change. Moving markers are a separate SVG.
import {geography as g,project,distance} from './geography.mjs'
import {localRoads,placeLabels} from './local-labels.mjs'
import {paint} from './scene.mjs'

let land,roads
export function surface(canvas,v){
 if(!land){
  land=g.land.map(d=>new Path2D(d))
  roads=g.road.map(d=>new Path2D(d))
 }
 const d=Math.min(2,devicePixelRatio||1)
 if(canvas.width!==Math.round(v.w*d))canvas.width=Math.round(v.w*d)
 if(canvas.height!==Math.round(v.h*d))canvas.height=Math.round(v.h*d)
 const c=canvas.getContext('2d')
 c.setTransform(d,0,0,d,0,0)
 c.fillStyle='#b5dfe8';c.fillRect(0,0,v.w,v.h)
 c.save()
 c.translate(v.w/2,v.h/2);c.scale(1/v.m,-1/v.m);c.translate(-v.x,-v.y)
 c.lineCap='round';c.lineJoin='round'
 const stroke=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=v.m*w;c.stroke(p)}
 const fill=(p,col)=>{c.fillStyle=col;c.fill(p,'evenodd')}
 stroke(land[0],'#d3eef1',6)
 stroke(land[0],'#80b7c4',2.1)
 fill(land[0],'#f8f5eb')
 c.clip(land[0],'evenodd')
 if(v.m<20)fill(land[4],'#d7e8cc')
 fill(land[1],'#d1e7c7')
 fill(land[2],'#bddcb7')
 fill(land[3],'#abdbe6')
 const size=Math.max(1,Math.min(3,11/v.m))
 if(v.m<10){
  stroke(roads[2],'#dcded5',.8*size+.9)
  stroke(roads[2],'#fffef8',.8*size)
 }
 if(v.m<20){
  stroke(roads[1],'#e0e0d4',1.15*size+1.1)
  stroke(roads[1],'#fff',1.15*size)
 }
 stroke(roads[0],'#d8d9ca',1.45*size+1.2)
 stroke(roads[0],'#fffef7',1.45*size)
 localRoads(c,v,stroke)
 c.restore()
 return c
}
const rect=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2]
const near=(a,b,pad)=>a[0]<b[2]+pad&&a[2]>b[0]-pad&&a[1]<b[3]+pad&&a[3]>b[1]-pad
const clear=(v,r,used,gap=3)=>r[0]>=4&&r[2]<=v.w-4&&r[1]>=4&&r[3]<=v.h-4&&!used.some(u=>near(r,u,gap))
const around=(x,y)=>[[x,0],[-x,0],[0,-y],[0,y],[-x,-y],[x,-y],[-x,y],[x,y]]
const dots=(c,x,y,color,size=3.4)=>{
 c.fillStyle=color;c.beginPath();c.arc(x,y,size,0,2*Math.PI);c.fill()
 c.strokeStyle='#fff';c.lineWidth=1.7;c.stroke()
}
function lead(c,from,x,y,color){
 c.strokeStyle='#ffffffee';c.lineWidth=3
 c.beginPath();c.moveTo(...from);c.lineTo(x,y);c.stroke()
 c.strokeStyle=color;c.lineWidth=1.1;c.stroke()
}
const font=(c,size,bold=600)=>c.font=bold+' '+size+'px system-ui,sans-serif'
const onScreen=(v,[x,y],pad=2)=>x>pad&&x<v.w-pad&&y>pad&&y<v.h-pad
function terminal(c,v,used,pt,start,t,i){
 if(!onScreen(v,pt))return
 const [x,y]=pt
 const ink=start?'#183b50':'#00664e'
 const shifts=(i===0?start?[[0,24],[-23,12],[24,10],[-24,0]]:[[-22,-10],[0,-25],[-24,1]]:
   start?[[-25,0],[25,0],[0,24]]:[[25,0],[-25,0],[0,-25]]).concat(around(27,27),around(39,39))
 const room=shifts.find(([a,b])=>clear(v,rect(x+a,y+b,24,24),used,1))
 dots(c,x,y,ink,5)
 used.push(rect(x,y,15,15))
 if(!room)return
 const u=x+room[0],z=y+room[1]
 used.push(rect(u,z,24,24))
 lead(c,pt,u,z,ink)
 dots(c,x,y,ink,4.8)
 c.fillStyle=ink
 c.beginPath();c.roundRect(u-11,z-11,22,22,7);c.fill()
 c.strokeStyle='white';c.lineWidth=1.7;c.stroke()
 font(c,13,780);c.fillStyle='white'
 c.fillText(start?t('起','S'):t('終','F'),u,z+.4)
}
function samples(points,n){
 const segs=points.slice(1).map((p,j)=>Math.hypot(points[j][0]-p[0],points[j][1]-p[1]))
 let start=0,k=0
 const len=segs.reduce((a,b)=>a+b,0)
 const result=[]
 for(let i=0;i<=n;i++){
  const at=len*i/n
  while(k+1<segs.length&&at>start+segs[k])start+=segs[k++]
  const ratio=(at-start)/(segs[k]||1)
  result.push(points[k].map((p,d)=>p+ratio*(points[k+1][d]-p)))
 }
 return result
}
const mid={ship:.50,rail:.58,CH:.48,EH:.42,WH:.40,foot:.38,train:.68,bus:.36}
function flags(c,v,map,lines,used,i,points){
 // Route labels are attached with a short leader. Try several distinct anchors
 // and keep the full transparent touch area clear of neighbours and terminals.
 const compact=v.w<480
 const targets=[...map.querySelectorAll('.tr-gate')]
 const local=v.zoom>=1.1&&v.m<=5
 const sorted=targets.map(el=>{
  el.hidden=false
  const id=el.dataset.v
  const preferred=lines.find(l=>l.id===id).fragments.find(f=>['foot','ship','rail','drive','bus','train'].includes(f.kind))
  const seek=samples(preferred.points,36).map((p,k)=>({p:project(v,p),f:k/36})).filter(q=>onScreen(v,q.p,8))
  return {el,id,seek}
 }).sort((a,b)=>a.seek.length-b.seek.length)
 const size=compact?25:31
 for(const {el,id,seek} of sorted){
  let best=null,cost=Infinity
  const w=Math.max(44,el.offsetWidth),h=44
  const offsets=i===1?(id==='bus'?[[size+10,0],[-size-10,0]]:[[-size-12,0],[size+12,0]]):[]
  offsets.push(...around(size+6,size),...around(size+22,size+12))
  for(let j=0;j<offsets.length;j++){
   const [dx,dy]=offsets[j]
   for(const {p,f} of seek){
    const x=p[0]+dx,y=p[1]+dy
    const box=rect(x,y,w,h)
    if(!clear(v,box,used,1))continue
    // At street scale the callout dot and its short leader must also
    // stay clear of station badges, place labels and terminal markers.
    if(local&&[0,.2,.4,.6,.8].some(f=>!clear(v,rect(p[0]+dx*f,p[1]+dy*f,8,8),used,1)))continue
    const covers=points.reduce((n,q)=>n+(q[0]>x-w*.43&&q[0]<x+w*.43&&q[1]>y-12&&q[1]<y+12?1:0),0)
    const score=Math.abs(f-mid[id])*64+Math.hypot(dx,dy)*.38+Math.min(9,j)*.7+covers*5
    if(score<cost){cost=score;best={p,x,y,box}}
   }
  }
  el.hidden=!best
  if(best){
   const {p,x,y,box}=best
   el.style.left=x+'px';el.style.top=y+'px'
   used.push(box)
   lead(c,p,x,y,paint[id]);dots(c,...p,paint[id],3.2)
  }
 }
}
function districts(c,v,i,used,points,t,metadata){
 const onLand=(u,z)=>{
  const x=v.x+(u-v.w*.5)*v.m,y=v.y-(z-v.h*.5)*v.m
  c.save();c.resetTransform()
  const found=c.isPointInPath(land[0],x,y,'evenodd')
  c.restore()
  return found
 }
 const words=i===1?['九龍公園','尖沙咀','油麻地','西九文化區','星光大道','旺角','紅磡','前九廣鐵路鐘樓','何文田','大角咀','灣仔','維多利亞港']:
  ['維多利亞港','尖沙咀','紅磡','九龍灣','北角','中環','觀塘','灣仔','旺角','銅鑼灣','鰂魚涌','何文田','西九文化區','土瓜灣','油麻地','九龍城','大角咀','跑馬地','上環','筲箕灣','西營盤','西環']
 const water='維多利亞港'
 let n=0
 for(const key of words){
  const [en,X,Y]=g.places[key]
  const sea=key===water,park=key==='九龍公園',landmark=park||key==='前九廣鐵路鐘樓'||key==='星光大道'
  const text=t(key==='前九廣鐵路鐘樓'?'鐘樓':key,({'前九廣鐵路鐘樓':'Clock Tower','中環':'Central','西九文化區':'West Kowloon'})[key]||en)
  const [x,y]=project(v,[X,Y])
  if(!onScreen(v,[x,y])||n>(v.w<450?5:12))continue
  if(metadata.station.some(n=>n===text||n===key+'站')||metadata.landmark.includes(text))continue
  if(v.zoom>=1.1&&v.m<4&&!sea)continue
  font(c,(v.w<450?11:13)+(sea?1:0),sea?650:landmark?540:630)
  const w=c.measureText(text).width,h=16
  // The gazetteer point for Victoria Harbour is on the rail corridor.
  // Place the type only over open water around that location.
  const options=sea?[0,15,-15,30,-30].flatMap(d=>[0,30,45,60,75,90,110,-45,-60,-85,-100,-120].map(a=>[a,d])):[[0,0],...around(Math.min(30,w*.5),15)]
  const found=options.find(([a,b])=>{
   const r=rect(x+a,y+b,w+6,h)
   if(!clear(v,r,used,6))return false
   if(!sea&&Math.hypot(a,b)*v.m>(landmark?85:330))return false
   if(sea&&Math.hypot(a,b)*v.m>2000)return false
   if(points.some(p=>near(r,rect(...p,5,5),2)))return false
   return [0,-.32,.32].every(k=>onLand(x+a+w*k,y+b)!==sea)
  })
  if(!found)continue
  const u=x+found[0],z=y+found[1]
  c.lineWidth=3;c.lineJoin='round';c.strokeStyle=sea?'#b5dfe8':'#fbf9efea'
  c.strokeText(text,u,z)
  c.fillStyle=sea?'#307687':park?'#337250':'#617079'
  c.fillText(text,u,z)
  used.push(rect(u,z,w+9,h+2))
  n++
 }
}
export function annotate(canvas,v,map,lines,i,t,showPins){
 const d=Math.min(2,devicePixelRatio||1)
 if(canvas.width!==Math.round(v.w*d))canvas.width=Math.round(v.w*d)
 if(canvas.height!==Math.round(v.h*d))canvas.height=Math.round(v.h*d)
 const c=canvas.getContext('2d')
 c.setTransform(d,0,0,d,0,0)
 c.clearRect(0,0,v.w,v.h)
 const used=[[0,0,41,54],[0,v.h-35,104,v.h],[v.w-169,v.h-30,v.w,v.h]]
 const controls=map.querySelector('.geo-controls')
 used.push([controls.offsetLeft,controls.offsetTop,controls.offsetLeft+controls.offsetWidth,controls.offsetTop+controls.offsetHeight])
 const points=lines.flatMap(l=>samples(l.line,Math.max(1,Math.min(v.zoom>=1.1?10000:320,Math.ceil(distance(l.line)/(v.m*6))))).map(p=>project(v,p)))
 c.textAlign='center';c.textBaseline='middle'
 terminal(c,v,used,project(v,lines[0].first),true,t,i)
 terminal(c,v,used,project(v,lines[0].last),false,t,i)
 const actors=map.querySelector('.geo-vehicles')
 // At street scale give place names first choice of space. The line
 // itself and its corresponding card remain selectable in a tight view.
 const close=v.zoom>=1.1&&v.m<=5
 if(showPins&&!close)flags(c,v,map,lines,used,i,points)
 const stops=lines.filter(l=>l.id==='train'||l.id==='rail').flatMap(l=>l.stops)
 const metadata=placeLabels(c,v,t,used,points,stops)
 if(showPins&&close)flags(c,v,map,lines,used,i,points)
 const names=Object.entries(metadata).filter(([,items])=>items.length)
  .map(([type,items])=>t(...({street:['街道','Streets'],station:['港鐵','MTR'],landmark:['地標','Landmarks']})[type])+' · '+items.join(t('、',', ')))
 map.querySelector('.geo-index').textContent=names.join(' / ')
 if(actors)actors.dataset.obstacles=JSON.stringify(used)
 districts(c,v,i,used,points,t,metadata)
 return metadata
}
