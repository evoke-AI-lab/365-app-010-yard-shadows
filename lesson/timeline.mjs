// Each lane follows the trip accounting, including stationary waits. Position
// interpolates along a generalised geographic path, never a GPS track. The slider is elapsed time.
import {paint,vehicle} from './scene.mjs'
import {riderOffset} from './geography.mjs'
import {stamp} from './profile.mjs'
const abbreviations={CH:['紅隧','Cross-Harbour'],WH:['西隧','West'],EH:['東隧','East'],rail:['港鐵','Rail'],train:['港鐵','Rail'],bus:['巴士','Bus'],ship:['小輪','Ferry'],foot:['步行','Walk']}
const tags={wait:['等候','Wait'],walk:['步行','Walk'],drive:['行車','Drive'],park:['泊車','Park'],board:['上落船','Board'],station:['進站','Station'],boat:['航行','Sail'],rail:['乘車','Rail'],bus:['乘車','Bus'],end:['抵達','Arrived']}
function type(q){
 if(q.src==='wait'||q.zh==='等車')return 'wait'
 if(q.src==='model')return q.zh==='進出車站'?'station':q.zh==='上落船'?'board':'park'
 return ({land:'walk',irn:'drive',td:'drive',mtr:'rail',ferry:'boat',bus:'bus'})[q.src]||'drive'
}
// Timing is identical to the model. Each moving piece covers its own measured
// polyline. Waiting, boarding, station access and parking do not advance it.
export function segments(r,lengths=null){
 const chunks=r.parts.filter(p=>p.minutes>0).map(p=>({n:p.minutes*60,id:type(p)}))
 let start=0,x=0,j=0
 const moving=a=>!['wait','board','park','station'].includes(a.id)
 const list=chunks.filter(moving)
 const spans=Array.isArray(lengths)&&lengths.length===list.length?lengths:list.map(a=>a.n)
 const run=spans.reduce((a,b)=>a+b,0)
 return chunks.map(a=>{
  const dx=moving(a)?spans[j++]/run:0
  const z={...a,start,end:start+a.n,x,dx};start=z.end;x+=dx
  return z
 })
}
export function elapsedAt(chunks,secs){
 const h=chunks.find(a=>secs<a.end-1e-6)
 if(!h)return {type:'end',progress:1}
 return {type:h.id,progress:h.x+h.dx*Math.max(0,(secs-h.start)/h.n)}
}
const endOf=rs=>Math.ceil(Math.max(...rs.map(r=>r.minutes))*60)
const duration=z=>Math.floor(z/60)+':'+String(Math.floor(z%60)).padStart(2,'0')
export function racePanel(rs,t,b,pick=null){
 const max=endOf(rs)
 return `<section class="tr-reel" aria-label="${t('逐段重播','Trip timeline')}">
 <div class="tr-player">${b('replay',t('重播','Replay'),'light')}<input type="range" min="0" max="${max}" value="${max}" step="1" data-seek aria-label="${t('已過時間（秒）','Elapsed time in seconds')}"><span class="tr-counter"><small>${t('分 · 秒','min : sec')}</small><b data-timer></b></span>${b('finish',pick?t('看結果','Results'):t('結束','End'),pick?'primary':'flat')}</div>
 <div class="tr-lanes">${rs.map(r=>`<div class="tr-timing" style="--ink:${paint[r.id]}" data-lane="${r.id}">
  ${pick?`<span class="tr-live-icon">${vehicle(r.id)}</span>`:''}
  <b>${t(...abbreviations[r.id])}${pick===r.id?`<em>${t('我選','My pick')}</em>`:''}</b><div class="tr-ticks">
  ${segments(r).map(a=>`<i style="width:${100*a.n/max}%" class="seg-${a.id}" title="${t(...tags[a.id])} · ${duration(Math.round(a.n))}"></i>`).join('')}</div><span data-tr-state></span></div>`).join('')}</div>
 <p class="tr-key">${t('位置只示意進度。黃色表示等候，斜紋表示步行、進站、上落船或泊車。可拖動時間軸。','Positions show progress only. Gold marks waits. Stripes mark walking, station access, boarding or parking. Drag to review.')}</p></section>`
}
export function createReplay(area,t){
 let frame,player
 function stop(){cancelAnimationFrame(frame);player=null}
 function start(s,rs,auto,complete){
  const panel=area.querySelector('.tr-reel')
  if(!panel)return
  const limit=endOf(rs),slider=panel.querySelector('[data-seek]'),clock=panel.querySelector('[data-timer]'),button=panel.querySelector('[data-a=replay]'),end=panel.querySelector('[data-a=finish]')
  const vehicleLayer=area.querySelector('.geo-vehicles'),map=area.querySelector('.geo-map')
  const actors=[...rs].sort((a,b)=>+(b.id===s.bet)-+(a.id===s.bet)).map(r=>{
    const path=area.querySelector('[data-track="'+r.id+'"]'),actor=area.querySelector('[data-rider="'+r.id+'"]'),row=panel.querySelector('[data-lane="'+r.id+'"]')
    const trail=area.querySelector('[data-trail="'+r.id+'"]')
    const len=path.getTotalLength(),access=path.dataset.parts.split(',').map(Number)
    return {row,actor,path,trail,len,marker:actor.querySelector('[data-shift]'),stem:actor.querySelector('[data-stem]'),label:row.querySelector('[data-tr-state]'),chunks:segments(r,access),id:r.id}
  })
  let time=auto?0:limit,run=false,then=0,previous=-1
  const read=()=>{
   panel.style.setProperty('--elapsed',100*time/limit+'%')
   if(Math.floor(time)!==previous){
    previous=Math.floor(time)
    clock.textContent=duration(previous)
    slider.value=String(previous)
    const mins=s.time+Math.floor(time/60)
    slider.setAttribute('aria-valuetext',duration(previous)+t('，時間 ','. Clock time ')+stamp(mins))
   }
   const touched=[],m=+map.dataset.metres,view=vehicleLayer.viewBox.baseVal
   const vw=view.width/m,vh=view.height/m
   const obstacles=JSON.parse(vehicleLayer.dataset.obstacles||'[]')
   for(const {actor,path,trail,len,label,chunks,row,id,marker,stem} of actors){
    const phase=elapsedAt(chunks,time)
    const off=phase.type==='end'||time>=limit
    trail.setAttribute('stroke-dasharray',Math.min(1,phase.progress)+' 1')
    trail.setAttribute('opacity',time>=limit?'0':'.8')
    actor.style.display=off?'none':''
    if(!off){
     const pt=path.getPointAtLength(Math.min(1,phase.progress)*len)
     const u=(pt.x-view.x)/m,v=(pt.y-view.y)/m
     if(u>=0&&v>=0&&u<=vw&&v<=vh){
      const [dx,dy]=riderOffset(u,v,vw<450?15:19,vw,vh,obstacles,touched,id)
      touched.push([u+dx,v+dy])
      actor.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
      marker.setAttribute('transform','translate('+dx*m+' '+dy*m+')')
      stem.setAttribute('d',dx||dy?'M0 0L'+dx*m+' '+dy*m:'')
     }else actor.style.display='none'
    }
    if(row.dataset.phase!==phase.type){
     row.dataset.phase=phase.type
     label.textContent=(phase.type==='end'?'✓ ':'')+t(...tags[phase.type])
     actor.dataset.stage=phase.type
    }
   }
  }
  const ui=()=>{
   button.textContent=run?t('暫停','Pause'):time>=limit?t('重播','Replay'):t('繼續','Resume')
   end.disabled=time>=limit
   const view=area.querySelector('.transport')
   view?.classList.toggle('tr-is-running',run)
   view?.classList.toggle('tr-on-track',time<limit)
   button.setAttribute('aria-label',button.textContent)
  }
  const finish=()=>{
   if(!auto||!complete)return
   const done=complete
   complete=null
   done()
  }
  const loop=now=>{
   if(!run)return
   if(then)time=Math.min(limit,time+(now-then)*limit/5500)
   then=now;read()
   if(time>=limit){run=false;ui();finish();return}
   frame=requestAnimationFrame(loop)
  }
  function play(){
   if(!run&&map.getBoundingClientRect().top<0)area.querySelector('.tr-board')?.scrollIntoView({block:'start',behavior:'instant'})
   cancelAnimationFrame(frame);then=0
   if(time>=limit){time=0;read()}
   run=!run;ui()
   if(run)frame=requestAnimationFrame(loop)
  }
  function seek(n){
   cancelAnimationFrame(frame);run=false;time=Math.max(0,Math.min(limit,n));read();ui();if(time>=limit)finish()
  }
  map.addEventListener('geo-view',read)
  player={play,seek,end:()=>seek(limit)}
  read();ui()
  if(auto)play()
 }
 return {start,stop,play:()=>player?.play(),end:()=>player?.end(),seek:n=>player?.seek(n)}
}
