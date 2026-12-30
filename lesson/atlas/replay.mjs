import {gap,clamp} from './graph.mjs'
import {project} from './cartography.mjs'
import {hue} from './icons.mjs'

function segment(kind,sec,pts){
 const line=[],lengths=[]
 let d=0
 for(const pt of pts){
  if(line.length)d+=gap(line.at(-1),pt)
  line.push(pt);lengths.push(d)
 }
 return {kind,sec,pts:line,lengths,d}
}
function raceModel(s,r){
 const steps=[]
 for(const leg of r.legs){
  const pts=leg.parts.flatMap(p=>p.pts)
  if(!pts.length)continue
  if(leg.kind==='rail'&&leg.phases){
   const path=leg.parts
   steps.push(segment('walk',leg.enter,path[0].pts))
   let i=1
   for(const phase of leg.phases){
    const pts=phase.at===phase.to?[path[i].pts[0]]:path[i++].pts
    steps.push(segment(phase.kind,phase.sec,pts))
   }
   steps.push(segment('walk',leg.leave,path.at(-1).pts))
   continue
  }
  if(leg.wait>0)steps.push(segment('wait',leg.wait,[pts[0]]))
  if(leg.kind==='car'){
   const start=leg.a.sec,end=leg.b.sec,k=leg.parts.findIndex(p=>p.kind==='car')
   steps.push(segment('walk',start,leg.parts.slice(0,k).flatMap(p=>p.pts)))
   steps.push(segment('car',leg.sec-start-end-leg.parking,leg.parts[k].pts))
   steps.push(segment('park',leg.parking,[leg.parts[k].pts.at(-1)]))
   steps.push(segment('walk',end,leg.parts.slice(k+1).flatMap(p=>p.pts)))
  }else steps.push(segment(leg.kind,leg.sec-leg.wait,pts))
 }
 return {steps,r}
}
export function position(model,sec){
 for(const step of model.steps){
  if(step.sec<=sec){sec-=step.sec;continue}
  if(step.d<1)return {p:step.pts[0],kind:step.kind}
  const d=step.d*sec/step.sec
  let i=1
  while(i<step.pts.length-1 && step.lengths[i]<d)i++
  const a=step.pts[i-1],b=step.pts[i]
  const f=(d-step.lengths[i-1])/Math.max(1e-8,step.lengths[i]-step.lengths[i-1])
  return {p:[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])],kind:step.kind}
 }
 return {p:model.steps.at(-1)?.pts.at(-1),kind:'done'}
}
export function raceEntries(list,current){
 const items=[]
 for(const r of [current,...list])if(r && !items.some(q=>q.kind===r.kind)&&items.length<4)items.push(r)
 if(items.length===1&&list.length>1)items.push(list.find(q=>q!==current))
 return items.sort((a,b)=>a.sec-b.sec)
}
export function startRace(c,s,v,entries){
 const {area,t}=c
 const overlay=area.querySelector('#hk-run')
 const slider=area.querySelector('#hk-play-at')
 const read=area.querySelector('#hk-now')
 const toggle=area.querySelector('[data-a="hk-pause"]')
 const models=entries.map(r=>raceModel(s,r)),end=Math.ceil(Math.max(...entries.map(r=>r.sec)))
 const rows=[...area.querySelectorAll('.hk-runner')]
 const names={light:t('乘搭輕鐵','Light Rail'),walk:t('步行','Walking'),bus:t('乘車','Riding'),rail:t('乘車','Riding'),car:t('行車','Driving'),ferry:t('乘船','Sailing'),tram:t('乘車','Riding'),park:t('停車','Stopping'),wait:t('候車船','Waiting'),done:t('已到達','Arrived')}
 let sec=0,start=0,raf=0,live=false
 const duration=17000
 function paint(){
  const ctx=overlay.getContext('2d')
  ctx.clearRect(0,0,v.w,v.h)
  const bubbles=[]
  const now=s.time+Math.floor(sec/60)
  read.textContent=String(Math.floor(now/60)%24).padStart(2,'0')+':'+String(now%60).padStart(2,'0')
  slider.value=Math.round(sec/end*1000)
  slider.setAttribute('aria-valuetext',read.textContent)
  models.forEach((model,i)=>{
   const {p,kind}=position(model,sec)
   const row=rows[i],color=hue[model.r.kind]
   const elapsed=clamp(0,sec/model.r.sec,1)
   row.querySelector('small').textContent=kind==='done'?model.r.minutes+t(' 分鐘',' min'):names[kind]
   row.querySelector('em').style.transform=`scaleX(${elapsed})`
   row.classList.toggle('arrived',kind==='done')
   if(kind==='done'||!p)return
   const [x,y]=project(v,p)
   let cx=x,cy=y
   for(let j=0;j<bubbles.length+2&&bubbles.some(([a,b])=>Math.hypot(a-cx,b-cy)<28);j++){
    cx=x+(j%2?1:-1)*30;cy=y+Math.floor(j/2)*30
   }
   bubbles.push([cx,cy])
   if(cx!==x||cy!==y){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx,cy);ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke()
   }
   ctx.beginPath();ctx.arc(cx,cy,13,0,Math.PI*2)
   ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()
   ctx.fillStyle='white';ctx.font='bold 14px system-ui';ctx.textBaseline='middle';ctx.textAlign='center'
   ctx.fillText(String(i+1),cx,cy+.2)
  })
 }
 function update(){
  const label=live?t('暫停','Pause'):sec>=end?t('重播','Replay'):t('繼續','Play')
  toggle.innerHTML=c.icon(live?'pause':'play')+'<span>'+label+'</span>'
  toggle.setAttribute('aria-label',label)
 }
 function stop(){live=false;cancelAnimationFrame(raf);update()}
 function frame(now){
  if(!live)return
  sec=clamp(0,(now-start)*end/duration,end)
  paint()
  if(sec>=end)stop()
  else raf=requestAnimationFrame(frame)
 }
 function play(){
  if(live)return stop()
  if(sec>=end)sec=0
  start=performance.now()-duration*sec/end
  live=true;update();raf=requestAnimationFrame(frame)
 }
 function seek(){stop();sec=end*slider.value/1000;paint();update()}
 slider.addEventListener('input',seek)
 paint();update()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play()
 return {paint,play,dispose(){cancelAnimationFrame(raf);slider.removeEventListener('input',seek)}}
}
