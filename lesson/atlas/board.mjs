import {clamp} from './graph.mjs'
import {inverse,project,zoomAt,mapFrame,scaleLabel,fit} from './cartography.mjs'
import {startRace} from './replay.mjs'

export function mountBoard(c,graph,s,ui,view,selected,routes,onPoint,onClear){
 const {area,en}=c
 const canvas=area.querySelector('#hk-map')
 const overlay=area.querySelector('#hk-run')
 const ctx=canvas.getContext('2d',{alpha:false})
 const scale=area.querySelector('.hk-scale')
 const pending=area.querySelector('.hk-place-mark')
 const fields=area.querySelector('.hk-pins')
 const floating=area.querySelectorAll('.hk-pins,.hk-prompt,.hk-buttons,.hk-runbar,.hk-key,.hk-pop,.hk-replay,.hk-pickbar,.hk-attribution')
 let occlusion=[]
 function measureCards(){
  const map=canvas.getBoundingClientRect()
  if(innerWidth>800)fields.parentElement.style.setProperty('--pin-bottom',(fields.offsetTop+fields.offsetHeight)+'px')
  occlusion=[]
  for(const el of floating){
   const r=el.getBoundingClientRect()
   if(!r.width||!r.height||r.bottom<=map.top||r.top>=map.bottom)continue
   occlusion.push([r.left-map.left+r.width/2,r.top-map.top+r.height/2,r.width+8,r.height+8])
  }
 }
 const controls=new AbortController()
 const active=new Map()
 const pins=[s.a,s.b]
 const v=view
 let hits=[],frame=0,drag='',ghost=null,gesture=null,race=null,dead=false
 const point=(x,y)=>inverse(v,x,y).map((u,k)=>clamp(1,Math.round(u),k?47999:63999)).concat('')
 const pinPos=k=>project(v,s[k])
 function closePin(u,z){
  for(const k of ['a','b']){
   if(!s[k])continue
   const [x,y]=pinPos(k)
   if(Math.abs(x-u)<23&&z>=y-50&&z<=y+5)return k
  }
  return ''
 }
 function focusTrip(){
  const paths=ui.playing?routes:[selected].filter(Boolean)
  const pts=paths.flatMap(q=>q.parts.flatMap(p=>p.pts))
  fit(v,[...pins,...pts],ui.playing?[48,70,82,155]:null)
  // Keep endpoints clear of the floating search card on wide screens.
  if(innerWidth>800){
   const barrier=occlusion.filter(([x,y,w])=>x-w/2<34&&w<v.w*.94&&y<215)
   const overlap=p=>{
    const [u,z]=project(v,p)
    return barrier.some(([x,y,w,h])=>u<x+w/2+22&&z<y+h/2+54)
   }
   const blocked=pins.filter(Boolean).some(overlap)||pts.some(overlap)
   if(blocked)fit(v,[...pins,...pts],[v.w<550?46:78,Math.min(v.h*.39,Math.max(...barrier.map(([,y,,h])=>y+h/2+58))),94,ui.playing?168:110])
  }
  if(!s.a&&!s.b)fit(v,[],[16,32,16,28])
 }
 function draw(){
  if(dead||!v.w||!v.h)return
  const ghosted=ghost&&drag?{...s,[drag]:ghost}:s
  hits=mapFrame(ctx,graph,v,ghosted,{occlusion,racing:ui.playing,en:en(),layer:ui.layer,models:ghost?[]:routes,selected:ghost?null:selected,compact:ui.playing||!!ghost})
  const bar=scaleLabel(v,en())
  scale.style.width=bar.width+'px';scale.textContent=bar.text
  if(pending&&ui.pending){
   const [x,y]=project(v,ui.pending)
   pending.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`
  }
  if(race)race.paint()
 }
 function update(){
  v.x=clamp(0,v.x,64000);v.y=clamp(0,v.y,48000)
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
 }
 function resize(){
  if(dead)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const pixelRatio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(5600000/(w*h)))
  const measure=!v.w||ui.refit||Math.abs(w-v.w)>14||Math.abs(h-v.h)>72
  v.w=w;v.h=h;measureCards()
  for(const layer of [canvas,overlay])if(layer){
   layer.width=Math.round(w*pixelRatio);layer.height=Math.round(h*pixelRatio)
   layer.getContext('2d').setTransform(layer.width/w,0,0,layer.height/h,0,0)
  }
  if(measure){
   if(ui.focus){[v.x,v.y,v.m]=ui.focus;ui.focus=null}
   else focusTrip()
   ui.refit=false
  }
  draw()
 }
 const observer=new ResizeObserver(()=>{
  if(dead)return
  if(canvas.clientWidth!==v.w || canvas.clientHeight!==v.h)resize()
  else{measureCards();update()}
 })
 observer.observe(canvas)
 for(const el of floating)observer.observe(el)
 resize()
 if(ui.playing&&overlay&&routes.length)race=startRace(c,s,v,routes)
 function local(ev){
  const box=canvas.getBoundingClientRect()
  return [ev.clientX-box.left,ev.clientY-box.top]
 }
 const listen=(type,fn,el=canvas)=>el.addEventListener(type,fn,{passive:false,signal:controls.signal})
 function tap(x,y){
  if(ui.playing)return
  const id=hits.find(q=>Math.abs(q.u-x)<Math.max(12,q.w)&&Math.abs(q.z-y)<q.h)?.id
  const p=id?graph.places.byId.get(id)?.point:null
  onPoint(p||point(x,y),'')
 }
 function pinch(){
  const [a,b]=active.values()
  return {x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5,d:Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]))}
 }
 listen('pointerdown',ev=>{
  if(ev.button!==0)return
  const [x,y]=local(ev)
  try{canvas.setPointerCapture(ev.pointerId)}catch{}
  active.set(ev.pointerId,[x,y])
  if(active.size===1){
   drag=ui.playing?'':closePin(x,y)
   gesture={x,y,cx:v.x,cy:v.y,m:v.m,moved:false,pin:drag?pinPos(drag):null}
  }else if(active.size===2){
   drag='';ghost=null
   const h=pinch()
   gesture={m:v.m,initial:h,center:inverse(v,h.x,h.y),moved:true}
  }
  canvas.style.cursor='grabbing'
 })
 listen('pointermove',ev=>{
  const [x,y]=local(ev)
  if(!active.has(ev.pointerId)){
   canvas.style.cursor=closePin(x,y)?'move':ui.choosing?'crosshair':'grab'
   return
  }
  active.set(ev.pointerId,[x,y])
  if(!gesture)return
  if(active.size>=2){
   const h=pinch(),[cx,cy]=gesture.center
   v.m=clamp(.32,gesture.m*gesture.initial.d/h.d,260)
   v.x=cx-(h.x-v.w*.5)*v.m;v.y=cy+(h.y-v.h*.5)*v.m
  }else{
   const dx=x-gesture.x,dy=y-gesture.y
   if(!gesture.moved&&Math.hypot(dx,dy)<5)return
   gesture.moved=true
   if(drag)ghost=point(gesture.pin[0]+dx,gesture.pin[1]+dy)
   else{v.x=gesture.cx-dx*v.m;v.y=gesture.cy+dy*v.m}
  }
  update()
 })
 function up(ev){
  if(!active.has(ev.pointerId))return
  const [x,y]=local(ev)
  active.delete(ev.pointerId)
  if(active.size===1){
   const [[u,z]]=active.values()
   gesture={x:u,y:z,cx:v.x,cy:v.y,m:v.m,moved:true}
   return
  }
  if(active.size)return
  const clicked=!gesture?.moved,which=drag,p=ghost
  gesture=null;drag='';ghost=null
  canvas.style.cursor='grab'
  if(ev.type!=='pointerup'||x<0||y<0||x>v.w||y>v.h){update();return}
  if(which&&p)onPoint(p,which)
  else if(which&&clicked)onPoint(s[which],which,true)
  else if(clicked)tap(x,y)
 }
 listen('pointerup',up);listen('pointercancel',up);listen('lostpointercapture',up)
 listen('wheel',ev=>{
  if(!ev.ctrlKey&&!ev.metaKey&&matchMedia('(max-width: 740px)').matches&&!ui.full)return
  ev.preventDefault()
  const d=ev.deltaMode===1?ev.deltaY*20:ev.deltaY
  zoomAt(v,Math.exp(clamp(-.68,d*(ev.ctrlKey?.012:.002),.68)),...local(ev));update()
 })
 listen('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return
  const dir={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[ev.key]
  if(dir){
   v.x+=dir[0]*v.m*(ev.shiftKey?16:88);v.y+=dir[1]*v.m*(ev.shiftKey?16:88)
  }else if(ev.key==='='||ev.key==='+')zoomAt(v,.65)
  else if(ev.key==='-')zoomAt(v,1.55)
  else if(ev.key==='Home')focusTrip()
  else if(ev.key==='Enter'||ev.key===' ')onPoint(point(v.w/2,v.h/2),'')
  else return
  ev.preventDefault();update()
 })
 listen('keydown',ev=>{
  if(ev.key==='Escape'&&!c.dialog.open&&!c.app.querySelector('.coach:not([hidden])')){
   if(active.size){ghost=null;drag='';active.clear();gesture=null;update()}
   else onClear()
  }
 },document)
 return {
  center:()=>point(v.w/2,v.h/2),toggle:()=>race?.play(),
  jump(x,y,m){v.x=x;v.y=y;v.m=m;update()},
  zoom(mode){
   if(mode==='home')focusTrip()
   else if(mode==='hk')fit(v,[],[12,36,22,36])
   else zoomAt(v,mode==='in'?.58:1.72)
   update()
  },
  dispose(){dead=true;cancelAnimationFrame(frame);observer.disconnect();controls.abort();race?.dispose()}
 }
}
