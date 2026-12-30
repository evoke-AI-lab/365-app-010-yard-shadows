import {clamp,offsets,xy,placeXY} from './graph.mjs'
import {itemLabel,pinTitle} from './places.mjs'
import {railLabels} from './rail.mjs'
import {hue} from './icons.mjs'

// Local HK1980 metre grid. One and only one inverse projection is used for hit tests.
export const project=(v,p)=>[(p[0]-v.x)/v.m+v.w*.5,(v.y-p[1])/v.m+v.h*.5]
export const inverse=(v,u,y)=>[v.x+(u-v.w*.5)*v.m,v.y-(y-v.h*.5)*v.m]
export function fit(v,points,zone){
 const list=points.filter(Boolean)
 if(!list.length){list.push([600,2200],[62900,45000])}
 let x=Infinity,y=Infinity,r=-Infinity,t=-Infinity
 for(const p of list){x=Math.min(x,p[0]);y=Math.min(y,p[1]);r=Math.max(r,p[0]);t=Math.max(t,p[1])}
 const narrow=v.w<560,[l,top,right,bottom]=zone||[narrow?42:90,narrow?75:103,narrow?83:100,narrow?91:103]
 const w=Math.max(130,v.w-l-right),h=Math.max(90,v.h-top-bottom)
 v.m=clamp(.65,Math.max((r-x)/w,(t-y)/h,360/w),260)
 v.x=(r+x)/2+(right-l)*v.m/2;v.y=(t+y)/2+(top-bottom)*v.m/2
}
export function zoomAt(v,k,x=v.w/2,y=v.h/2){
 const p=inverse(v,x,y)
 v.m=clamp(.32,v.m*k,260)
 v.x=p[0]-(x-v.w/2)*v.m;v.y=p[1]+(y-v.h/2)*v.m
}
export function features(g){
 const {land,names,roads:r,lines}=g
 const fills=Array.from({length:5},()=>new Path2D())
 let i=0
 land.size.forEach((length,k)=>{
  const p=fills[land.type[k]]
  p.moveTo(land.x[i],land.y[i]);i++
  for(let j=1;j<length;j++,i++)p.lineTo(land.x[i],land.y[i])
  p.closePath()
 })
 const shapes=offsets(names.size,2)
 const roadBounds=new Uint16Array(r.u.length*4)
 const start=g.driving.start
 for(let k=0;k<r.u.length;k++){
  const p=r.u[k],q=r.v[k]
  let x=Math.min(r.x[p],r.x[q]),y=Math.min(r.y[p],r.y[q]),a=Math.max(r.x[p],r.x[q]),b=Math.max(r.y[p],r.y[q])
  for(let l=start[k];l<start[k+1];l+=2){
   const u=r.path[l],v=r.path[l+1]
   x=Math.min(x,u);a=Math.max(a,u);y=Math.min(y,v);b=Math.max(b,v)
  }
  const h=k*4
  roadBounds[h]=x;roadBounds[h+1]=y;roadBounds[h+2]=a;roadBounds[h+3]=b
 }
 const labels=names.localities.map((p,i)=>({p,i})).sort((a,b)=>(a.p[4]==='Town'?-1:0)-(b.p[4]==='Town'?-1:0))
 return {fills,shapes,roadBounds,labels}
}
function bbox(v,buffer=0){
 const a=v.w*v.m*.5+buffer,b=v.h*v.m*.5+buffer
 return [v.x-a,v.y-b,v.x+a,v.y+b]
}
const water='#a8d8e7',land='#f5f2e8',coast='#76bdc8'
function paintBase(ctx,g,v,s,layer){
 const {features:{fills,shapes,roadBounds},roads:r,names:n,lines}=g
 const m=v.m
 ctx.fillStyle=water;ctx.fillRect(0,0,v.w,v.h)
 ctx.save()
 ctx.translate(v.w/2,v.h/2);ctx.scale(1/m,-1/m);ctx.translate(-v.x,-v.y)
 ctx.lineJoin='round';ctx.lineCap='round'
 const colors=[land,'#c6e3bb','#abdab0',water,'#c7e8c4']
 for(let k=0;k<5;k++){
  ctx.fillStyle=colors[k]
  if(k===0){ctx.strokeStyle=coast;ctx.lineWidth=m*2.5;ctx.stroke(fills[k])}
  ctx.fill(fills[k],'evenodd')
 }
 const [x,y,a,b]=bbox(v,30)
 if(m<9){
  const p=new Path2D(),hl=new Path2D(),ar=n.coords
  const outset=210
  for(let k=0;k<n.size.length;k++){
   if(n.extent[k]<m*3)continue
   const start=shapes[k],i=ar[start],j=ar[start+1]
   if(i<x-outset||i>a+outset||j<y-outset||j>b+outset)continue
   const target=n.extent[k]>65?hl:p
   target.moveTo(i,j)
   for(let u=start+2;u<shapes[k+1];u+=2)target.lineTo(ar[u],ar[u+1])
   target.closePath()
  }
  ctx.fillStyle='#e4e2dc';ctx.fill(p)
  ctx.fillStyle='#dcdedb';ctx.fill(hl)
  if(m<1.5){ctx.lineWidth=m*.7;ctx.strokeStyle='#d5d3cb';ctx.stroke(p);ctx.stroke(hl)}
 }
 const major=Array.from({length:4},()=>new Path2D())
 const speeds=Array.from({length:3},()=>new Path2D())
 const slot=(s.day*61)+Math.round((s.time-360)/15)
 for(let k=0;k<r.u.length;k++){
  const h=k*4
  if(roadBounds[h]>a || roadBounds[h+2]<x || roadBounds[h+1]>b || roadBounds[h+3]<y)continue
  const id=r.rid[k],tier=r.tier[id]
  if(tier<3 && m>[4.2,16,34][tier])continue
  const speed=layer==='traffic'&&r.trace[id]?r.observed[(r.trace[id]-1)*7*61+slot]:0
  const z=speed?speeds[speed<18?0:speed<35?1:2]:major[tier]
  z.moveTo(r.x[r.u[k]],r.y[r.u[k]])
  for(let l=g.driving.start[k];l<g.driving.start[k+1];l+=2)z.lineTo(r.path[l],r.path[l+1])
  z.lineTo(r.x[r.v[k]],r.y[r.v[k]])
 }
 const w=clamp(.6,1.55/Math.sqrt(m),2.1)
 const sizes=[2.8*w,4.4*w,5.2*w,6.2*w]
 const casing=m>16?'#f4f0de':'#d8d5c6'
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<4;i++){
   ctx.lineWidth=(sizes[i]+(layer===0?(m>9?.9:1.65):0))*m
   ctx.strokeStyle=layer===0?casing:i===3?'#ffe3a1':i===2?'#fff5d4':'#fff'
   ctx.stroke(major[i])
  }
 }
 if(layer==='traffic')speeds.forEach((path,k)=>{
  ctx.strokeStyle=['#cc3854','#de871b','#16846d'][k];ctx.lineWidth=Math.max(2.5,w*5)*m;ctx.stroke(path)
 })
 if(m<=35&&layer!=='traffic'){
  ctx.setLineDash([3*m,4*m]);ctx.lineWidth=m*(m<10?1.8:1.1)
  ctx.globalAlpha=.47
  for(const [i,j,line] of lines.tracks){
   if(line==='W')continue
   const p=lines.stations[i],q=lines.stations[j]
   ctx.strokeStyle=railLabels[line][2]
   ctx.beginPath();ctx.moveTo(p[2],p[3]);ctx.lineTo(q[2],q[3]);ctx.stroke()
  }
  ctx.setLineDash([]);ctx.globalAlpha=1
 }
 if(m<.9&&layer!=='traffic'){
  // Pale walking network at street scale only.
  const path=new Path2D(),f=g.foot
  let k=0
  for(let i=0;i<f.x.length;i++){
   const px=f.x[i],py=f.y[i]
   if(px<x-120||px>a+120||py<y-120||py>b+120){k+=f.degree[i];continue}
   for(let j=0;j<f.degree[i];j++,k++){
    const q=i+f.delta[k]
    path.moveTo(px,py);path.lineTo(f.x[q],f.y[q])
   }
  }
  ctx.strokeStyle='#b2936a98';ctx.lineWidth=m*1.1;ctx.setLineDash([1.6*m,3.2*m]);ctx.stroke(path)
 }
 ctx.restore()
}
const font=(size,weight=650)=>`${weight} ${size}px -apple-system,BlinkMacSystemFont,"PingFang HK","Noto Sans HK",system-ui,sans-serif`
const rect=(ctx,x,y,w,h,r,fill,stroke='',width=1)=>{
 ctx.beginPath();ctx.roundRect(x,y,w,h,r)
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function shadow(ctx,blur=8){
 ctx.shadowColor='rgba(21,54,66,.22)';ctx.shadowOffsetY=2;ctx.shadowBlur=blur
}
function plain(ctx,text,x,y,size=12,color='#31495c',weight=620,bg='rgba(255,255,255,.96)'){
 ctx.font=font(size,weight);ctx.textAlign='center';ctx.textBaseline='middle'
 if(bg){ctx.strokeStyle=bg;ctx.lineJoin='round';ctx.lineWidth=3.3;ctx.strokeText(text,x,y)}
 ctx.fillStyle=color;ctx.fillText(text,x,y)
}

function paintLabels(ctx,g,v,layer,en,boxes,hits,racing){
 const m=v.m,[x,y,a,b]=bbox(v)
 const inside=p=>p[2]>x&&p[2]<a&&p[3]>y&&p[3]<b
 const label=(p,id,style,size=12)=>{
  if(!inside(p))return
  const [u,z]=project(v,placeXY(p))
  const str=p[+en]||p[0],water=style==='sea',rail=style==='metro',school=style==='school',big=style==='area'
  if(!str || str.length>(en?38:16))return
  ctx.font=font(size,big?745:630)
  const width=ctx.measureText(str).width
  const top=z+(school||rail?16:0)
  if(u-width/2<0||u+width/2>v.w||top>v.h-10||top<10)return
  if(!boxes.hit(u,top-(rail||school?6:0),width+14,rail||school?39:size+10))return
  if(rail||school){
   ctx.save();ctx.translate(u,z)
   if(rail){
    rect(ctx,-7,-7,14,14,4,'#94364d','#fff',1.7)
    plain(ctx,'M',0,.6,9,'white',820,'')
   }else{
    ctx.fillStyle='#3c728e';ctx.strokeStyle='white';ctx.lineWidth=3
    ctx.beginPath();ctx.moveTo(-7,-1);ctx.lineTo(0,-7);ctx.lineTo(7,-1);ctx.lineTo(6,-1);ctx.lineTo(6,6);ctx.lineTo(-6,6);ctx.lineTo(-6,-1);ctx.closePath();ctx.stroke();ctx.fill()
    ctx.fillStyle='white';ctx.fillRect(-1.5,1,3,5)
   }
   ctx.restore()
  }
  plain(ctx,str,u,top,size,water?'#326e8c':rail?'#713749':school?'#265c78':big?'#3f5a62':style==='hill'?'#457352':'#58676e',big?745:620,water?'#d4eef6':'#fffffff2')
  if(id&&!water)hits.push({id,u,z,w:width*.5,h:school||rail?23:12})
 }
 const {pools}=g.places
 const towns=g.features.labels
 if(m>=33){
  for(const p of [['香港島','Hong Kong Island',37500,12700],['九龍','Kowloon',36980,20480],['新界','New Territories',34800,32600],['大嶼山','Lantau Island',16900,17700]])label(p,'','area',16)
 }
 function markSchools(){
  for(let i=0;i<pools.s.length;i++){
   const p=pools.s[i]
   if(m>2.2&&p[4]===2)continue
   label(p,'s'+i,'school',12)
  }
 }
 if(layer==='schools'&&m<24)markSchools()
 for(const {p,i} of towns){
  if(p[4]==='Town'&&m<110 || p[4]==='Area'&&m<35)label(p,'l'+i,'area',m>19?13:15)
  if(p[4]==='Harbour'&&m<65||p[4]==='Bay'&&m<11)label(p,'','sea',m>9?13:15)
 }
 if(m<12)for(let i=0;i<pools.p.length;i++)label(pools.p[i],'p'+i,'asset',13)
 if(m<22)for(let i=0;i<pools.m.length;i++)label(pools.m[i],'m'+i,'metro',12)
 if(racing)return
 if(layer!=='schools'&&m<2.7)markSchools()
 if(m<10)for(let i=0;i<pools.e.length;i++)label(pools.e[i],'e'+i,'estate',12)
 if(m<10)for(const {p,i} of towns){
  if(p[4]==='Village')label(p,'l'+i,'village',12)
  if(p[4]==='Hill')label(p,'','hill',12)
 }
 if(m<4.5)for(let i=0;i<pools.r.length;i++){
  const p=pools.r[i]
  if(!inside(p))continue
  const [u,z]=project(v,placeXY(p)),[,,angle,,length]=g.roads.signs[i]
  const str=p[+en]||p[0]
  if(!str||str.length>(en?26:9)||length<m*22||(m>1.6&&Math.abs(angle)>66))continue
  const width=12*(en?str.length*.57:str.length),theta=angle*Math.PI/180
  if(!boxes.hit(u,z,Math.abs(width*Math.cos(theta))+12,Math.abs(width*Math.sin(theta))+19))continue
  ctx.save();ctx.translate(u,z);ctx.rotate(-theta)
  plain(ctx,str,0,0,11.5,'#6f695a',575,'#ffffffed')
  ctx.restore()
 }
 if(m<3.3)for(let i=0;i<pools.b.length;i++){
  const p=pools.b[i]
  if(m>1.8&&p[4]===3)break
  label(p,'b'+i,'building',11.5)
 }
}
function reservations(){
 const taken=[]
 return {hit(x,y,w,h,force=false){
  if(!force)for(const q of taken)if(Math.abs(x-q[0])*2<w+q[2]&&Math.abs(y-q[1])*2<h+q[3])return false
  taken.push([x,y,w,h]);return true
 }}
}
function trace(ctx,v,part,color,width,dash=false){
 const points=part.pts
 if(points.length<2)return
 ctx.beginPath()
 let prev=null
 for(let i=0;i<points.length;i++){
  const u=project(v,points[i])
  if(prev&&i<points.length-1&&Math.abs(u[0]-prev[0])+Math.abs(u[1]-prev[1])<1.25)continue
  if(!prev)ctx.moveTo(...u)
  else ctx.lineTo(...u)
  prev=u
 }
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
 if(dash)ctx.setLineDash(part.kind==='walk'?[1,6]:[9,5])
 ctx.stroke()
 if(dash)ctx.setLineDash([])
}
function drawPaths(ctx,v,models,selected,layer,boxes,racing){
 if(!selected)return
 if(layer!=='traffic'||racing){
  for(const q of models)if(q!==selected){
   ctx.globalAlpha=.55
   for(const part of q.parts)trace(ctx,v,part,'white',5.3)
   ctx.globalAlpha=racing?.88:.65
   for(const part of q.parts)trace(ctx,v,part,racing?hue[q.kind]:'#7e9eae',racing?4.5:3.1,racing&&(part.dash||part.kind==='walk'))
  }
 }
 ctx.globalAlpha=layer==='traffic'?.8:1
 for(const part of selected.parts)trace(ctx,v,part,'#fffffff9',part.kind==='walk'?7.1:9.6)
 for(const part of selected.parts){
  const color=hue[part.kind]
  trace(ctx,v,part,color,part.kind==='walk'?4.1:5.8,part.dash||part.kind==='walk')
  let d=15,n=0
  for(let k=1;k<part.pts.length;k++){
   const [x,y]=project(v,part.pts[k-1]),[u,t]=project(v,part.pts[k])
   const len=Math.hypot(x-u,y-t)
   if(!len)continue
   for(;d<len;d+=40,n++){
    const px=x+(u-x)*d/len,py=y+(t-y)*d/len
    if(px<0||py<0||px>v.w||py>v.h)continue
    boxes.hit(px,py,26,23,true)
    if(n%2||part.kind==='walk'||len<4||part.dash)continue
    ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(t-y,u-x))
    ctx.lineWidth=2;ctx.strokeStyle='white';ctx.beginPath();ctx.moveTo(-3,-2.5);ctx.lineTo(0,0);ctx.lineTo(-3,2.5);ctx.stroke();ctx.restore()
   }
   d-=len
  }
 }
 ctx.globalAlpha=1
}
function drawPin(ctx,v,pt,type,text,boxes,en){
 const [x,y]=project(v,pt),color=type==='A'?'#006b57':'#bd4527'
 if(x< -12||x>v.w+12||y<0||y>v.h+50)return
 const narrow=v.w<550
 ctx.save()
 ctx.translate(x,y)
 shadow(ctx,6)
 ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.fillStyle=color
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-3,-5,-17,-17,-17,-28)
 ctx.arc(0,-28,17,Math.PI,Math.PI*2);ctx.bezierCurveTo(17,-17,3,-5,0,0);ctx.closePath();ctx.stroke();ctx.fill()
 ctx.shadowColor='transparent'
 plain(ctx,type,0,-27,17,'#fff',840,'')
 ctx.restore()
 boxes.hit(x,y-22,43,54,true)
 if(!text)return
 const max=narrow?116:194
 ctx.font=font(13,705)
 let str=text
 while(ctx.measureText(str).width>max)str=str.slice(0,-2)+'…'
 const w=ctx.measureText(str).width+20,middle=clamp(w/2+5,x,v.w-w/2-5)
 const offset=w/2+30
 const tries=[[middle,y+24],[middle,y-69],[x+offset,y-27],[x-offset,y-27],[x+offset-9,y+15],[x-offset+9,y+15]]
 for(const [cx,cy] of tries){
  if(cx-w/2<4||cx+w/2>v.w-4||cy>v.h-18||cy<18||!boxes.hit(cx,cy,w+7,31))continue
  ctx.save();shadow(ctx,6);rect(ctx,cx-w/2,cy-13,w,26,9,'white')
  ctx.restore()
  plain(ctx,str,cx,cy+.2,13,color,705,'')
  break
 }
}
function legMarkers(ctx,g,v,q,en,boxes){
 if(!q)return
 for(const leg of q.legs){
  if(!Number.isInteger(leg.from))continue
  for(const i of [leg.from,leg.to]){
   const at=g.lines.stops[i], [x,y]=project(v,placeXY(at)),name=at[+en]||at[0]
   if(x<0||y<0||x>v.w||y>v.h)continue
   ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();ctx.strokeStyle=hue[leg.kind];ctx.lineWidth=3;ctx.stroke()
   if(v.m<8&&name.length<(en?28:14)){
    const w=13*(en?name.length*.56:name.length)
    for(const cy of [y-18,y+18])if(x>w/2&&x<v.w-w/2&&cy>10&&cy<v.h-10&&boxes.hit(x,cy,w+16,22)){
     plain(ctx,name,x,cy,12,hue[leg.kind],730)
     break
    }
   }
  }
 }
}
export function mapFrame(ctx,g,v,s,{en,layer,models,selected,compact=false,occlusion=[],racing=false}){
 const boxes=reservations(),hits=[]
 paintBase(ctx,g,v,s,layer)
 for(const box of occlusion)boxes.hit(...box,true)
 drawPaths(ctx,v,models,selected,layer,boxes,racing)
 if(s.a)drawPin(ctx,v,s.a,'A',compact?'':pinTitle(g.places,s.a,en),boxes,en)
 if(s.b)drawPin(ctx,v,s.b,'B',compact?'':pinTitle(g.places,s.b,en),boxes,en)
 legMarkers(ctx,g,v,selected,en,boxes)
 paintLabels(ctx,g,v,layer,en,boxes,hits,racing)
 return hits
}
export function scaleLabel(v,en){
 let width=Math.min(v.w<550?78:120,v.w*.22)
 const u=v.m*width,base=10**Math.floor(Math.log10(u))
 const meters=(u/base>=5?5:u/base>=2?2:1)*base
 return {width:meters/v.m,text:meters>=1000?meters/1000+(en?' km':' 公里'):meters+(en?' m':' 米')}
}
