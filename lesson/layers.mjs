import {stationFraming} from './local-labels.mjs'
// A camera local to the three fixed games. No geolocation, online tiles or saved viewport.
import {fit,pointAlong,zoomAt,scaleBar,modelLines,closestRoute,inverse} from './geography.mjs'
import {surface,annotate} from './streetscape.mjs'

export function createChart(area,t){
 let target=null,stop=null,view=null,action=null,ref='',raf=0
 const reset=()=>{view=null;ref=''}
 const before=()=>{stop?.();stop=null;action=null;target=null;cancelAnimationFrame(raf)}
 function mount(s,i,rs,layer,pending){
  const map=area.querySelector('.geo-map')
  if(!map)return
  target=map
  const surfaceEl=map.querySelector('.geo-paper'),lines=modelLines(s,i,rs,layer)
  const svg=map.querySelector('svg.cityscene')
  const controls=map.querySelector('.geo-controls'),scale=map.querySelector('[data-scale]')
  const key=[i,s.from,s.dest,+layer].join('.')
  if(key!==ref||pending)reset()
  ref=key
  const controller=new AbortController(),events=(el,name,fn,props={})=>el.addEventListener(name,fn,{...props,signal:controller.signal})
  const pick=map.dataset.pick
  let active='',over='',initial=null,start=null,held=false,suppress=false,along=false
  const all=lines.map(q=>q.line)
  const paths=map.querySelector('.geo-paths')
  const vertices=[...paths.querySelectorAll('[data-locus]')]
  const hovered=id=>{
   const focus=lines.some(q=>q.id===id)?id:pick
   if(active===focus&&map.dataset.highlight!==undefined)return
   active=focus
   map.dataset.highlight=focus
   for(const e of vertices){
    const hit=e.dataset.locus===focus
    e.classList.toggle('focused',hit)
    e.classList.toggle('muted',!!focus&&!hit)
    if(hit)paths.append(e)
   }
   for(const button of area.querySelectorAll('.tr-option,.tr-gate'))button.classList.toggle('geo-hover',!!id&&button.dataset.v===id)
  }
  hovered('')
  function limit(v){
   const m=Math.max(.50,Math.min(initial.m,v.m))
   if(m>=initial.m-.00001)return {...initial}
   const bound=(x,mid,r)=>Math.min(mid+r,Math.max(mid-r,x))
   return {...v,m,x:bound(v.x,initial.x,(initial.m-m)*v.w*.60),y:bound(v.y,initial.y,(initial.m-m)*v.h*.60)}
  }
  function draw(){
   if(target!==map||!view)return
   const v={...view,zoom:initial.m/view.m},m=v.m
   map.dataset.zoom=v.zoom.toFixed(4)
   surface(surfaceEl,v)
   svg.setAttribute('viewBox',[v.x-v.w*m*.5,-v.y-v.h*m*.5,v.w*m,v.h*m].join(' '))
   const vehicles=map.querySelector('.geo-vehicles')
   if(vehicles)vehicles.setAttribute('viewBox',svg.getAttribute('viewBox'))
   for(const glyph of map.querySelectorAll('[data-glyph]'))glyph.setAttribute('transform','scale('+m*(v.w<450?.78:1)+')')
   for(const dot of svg.querySelectorAll('[data-stop]')){
    dot.setAttribute('r',m*(dot.classList.contains('interchange')?4:v.w<450?2:2.7))
    dot.setAttribute('stroke-width',m*1.8)
   }
   const bar=scaleBar(m,v.w)
   scale.style.width=bar.width+'px';scale.textContent=bar.text
   map.classList.toggle('zoomed',m<initial.m)
   map.dataset.metres=m.toFixed(6)
   map.dataset.east=String(Math.round(v.x+835000))
   map.dataset.north=String(Math.round(v.y+815000))
   for(const button of controls.querySelectorAll('button')){
    const disabled=(button.dataset.v==='plus'&&m<=.50)||(['minus','fit'].includes(button.dataset.v)&&m>=initial.m)
    button.setAttribute('aria-disabled',String(disabled))
   }
   const labels=annotate(map.querySelector('.geo-ink'),v,map,lines,i,t,!area.querySelector('.tr-on-track')&&!pending)
   map.dispatchEvent(new Event('geo-view'))
   return labels
  }
  function resize(){
   const w=map.clientWidth,h=map.clientHeight
   if(!w||!h)return
   if(view&&view.w===w&&view.h===h&&initial)return
   const wasFit=!view||!initial&&view.m>=fit(view,all).m-.01||initial&&view.m>=initial.m-.01
   initial=fit({w,h},all)
   view=wasFit?{...initial}:limit({...view,w,h})
   draw()
  }
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(map)
  const observer2=new MutationObserver(draw)
  observer2.observe(map.closest('.transport'),{attributes:true,attributeFilter:['class']})
  stop=()=>{controller.abort();observer.disconnect();observer2.disconnect()}
  function pan(dx,dy){
   along=false
   view=limit({...view,x:view.x-dx*view.m,y:view.y+dy*view.m})
   cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)
  }
  action=(cmd,u,y)=>{
   if(!initial)return
   if(cmd!=='plus'||u!==undefined)along=false
   if(cmd==='fit')view={...initial}
   else if(cmd==='origin'||cmd==='destination'){
    const [x,y]=cmd==='origin'?lines[0].first:lines[0].last
    // Try a nearby framing only if this small viewport has room for
    // very few names. Every candidate keeps the chosen endpoint on screen.
    const stops=lines.find(l=>l.id==='train'||l.id==='rail')?.stops
    const frame=stationFraming(initial,[x,y],stops?.at(cmd==='origin'?0:-1),t)
    const candidates=[[2.25,18,0],[2.7,-32,23],[1.8,42,-17],[3.3,13,-38]].map(([scale,dx,dy])=>{
     const m=Math.min(scale,initial.m/2.1)
     return {m,x:x+dx*m,y:y+dy*m}
    })
    if(frame)candidates.unshift(frame)
    let best,score=-1
    for(const candidate of candidates){
     view=limit({...view,...candidate})
     const {street,station,landmark}=draw()
     const served=frame&&station.includes(frame.name)
     const q=(street.length?4:0)+Math.min(3,street.length)+2*Math.min(2,station.length+landmark.length)+(served?8:0)
     if(q>score){best=view;score=q}
     if(q>=7&&(!frame||served))break
    }
    view=best
   }
   else if(cmd==='focus'){
    const selected=lines.find(q=>q.id===pick)
    if(selected){
     const focus=fit(view,[selected.line])
     if(focus.m<initial.m*.87)view=limit(focus)
     else{
      const [x,y]=pointAlong(selected.line,.5)
      view=limit({...view,m:initial.m/1.85,x,y})
     }
    }
   }else{
    const m=Math.max(.50,Math.min(initial.m,view.m*(cmd==='minus'?1.6:1/1.6)))
    // With no pointer anchor, a harbour crossing's bounding box may
    // centre on open sea. Bring both ends closer on the first +, then
    // approach the destination. A drag or a specific zoom point takes over.
    if(u===undefined&&cmd==='plus'&&(i===0||i===2)&&(view.m===initial.m||along)){
     const {first,last}=lines[0],f=along?1:.5
     const target=last.map((n,i)=>first[i]*(1-f)+n*f)
     const dx=(initial.m-m)*view.w*.52,dy=(initial.m-m)*view.h*.52
     const near=(a,b,d)=>Math.max(a-d,Math.min(a+d,b))
     view=limit({...view,m,x:near(initial.x,target[0]+m*16,dx),y:near(initial.y,target[1],dy)})
     along=true
    }else view=limit(zoomAt(view,m,u,y))
   }
   draw()
   map.querySelector('.geo-status').textContent=t('地圖比例 ','Map scale ')+Math.round(initial.m/view.m*100)+'% · '+map.querySelector('.geo-index').textContent
  }
  events(svg,'keydown',ev=>{
   if(ev.ctrlKey||ev.metaKey||ev.altKey)return
   const control={Home:'fit','+':'plus','=':'plus','-':'minus',_:'minus'}[ev.key]
   const arrow={ArrowLeft:[44,0],ArrowRight:[-44,0],ArrowUp:[0,44],ArrowDown:[0,-44]}[ev.key]
   if(control){ev.preventDefault();action(control)}
   if(arrow&&view.m<initial.m){ev.preventDefault();pan(...arrow)}
  })
  events(map,'pointerdown',ev=>{
   if(ev.button!==0||!ev.isPrimary||ev.target.closest('button'))return
   held=false;suppress=false
   if(view.m===initial.m)return
   start={x:ev.clientX,y:ev.clientY,id:ev.pointerId}
  })
  events(map,'pointermove',ev=>{
   if(!start||ev.pointerId!==start.id)return
   const dx=ev.clientX-start.x,dy=ev.clientY-start.y
   if(!held&&Math.abs(dx)+Math.abs(dy)<5)return
   if(!held){map.setPointerCapture(ev.pointerId);held=true;map.classList.add('dragging')}
   start.x=ev.clientX;start.y=ev.clientY
   pan(dx,dy)
  })
  const release=ev=>{
   if(start?.id!==ev.pointerId)return
   suppress=held;start=null;held=false;map.classList.remove('dragging')
  }
  events(map,'pointerup',release);events(map,'pointercancel',release)
  const resolve=ev=>{
   const r=map.getBoundingClientRect()
   return closestRoute(lines,inverse(view,ev.clientX-r.left,ev.clientY-r.top),view.m,pick)
  }
  events(map,'click',ev=>{
   if(ev.detail&&ev.target.matches('.geo-hit'))ev.target.dataset.closest=resolve(ev)
   if(suppress&&ev.detail){ev.stopPropagation();suppress=false}
  },{capture:true})
  events(map,'dblclick',ev=>{
   if(ev.target.closest('[data-a]'))return
   const r=map.getBoundingClientRect();action('plus',ev.clientX-r.left,ev.clientY-r.top)
  })
  const idOf=el=>el?.closest?.('.tr-gate,.tr-option,.geo-hit')?.dataset.v||''
  events(svg,'pointermove',ev=>{
   if(ev.pointerType==='mouse'&&!held&&!start&&ev.target.matches('.geo-hit')){
    over=resolve(ev);hovered(over)
   }
  })
  events(area,'pointerover',ev=>{if(ev.pointerType==='mouse'&&!held){over=idOf(ev.target);hovered(over)}})
  events(area,'pointerleave',()=>{over='';hovered('')})
  events(area,'focusin',ev=>hovered(idOf(ev.target)))
  events(area,'focusout',ev=>hovered(idOf(ev.relatedTarget)||over))
 }
 return {mount,reset,before,control:key=>action?.(key)}
}
