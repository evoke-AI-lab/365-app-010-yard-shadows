// The map stays mounted while a pupil explores a date or a different place.
// Cancelling any picker leaves the finished trip, selection and notebook intact.
import {startsByGame,dests,days,stamp} from './profile.mjs'

export function nextTile(key,index,count,columns){
 const step={ArrowUp:-columns,ArrowDown:columns,ArrowLeft:-1,ArrowRight:1}[key]
 if(key==='Home')return 0
 if(key==='End')return count-1
 if(!step)return null
 return Math.min(count-1,Math.max(0,index+step))
}
export const departure=(minutes,change)=>Math.max(465,Math.min(1170,minutes+change))

export function bench(c,{choose,party,w}){
 const {t,e,b,off,on,get,idx,show,dialog,close,area,icon,art,set}=c
 const options=tag=>(tag==='from'?startsByGame:dests)[idx()]
 const pin=tag=>tag==='from'?t('起點','From'):t('終點','To')
 const short=tag=>tag==='from'?w('tripStart'):w('tripEnd')
 const active=(tag,s=get())=>t(...options(tag)[s[tag]])
 const focus=sel=>area.querySelector(sel)?.focus({preventScroll:true})
 const pop='aria-haspopup="dialog"'
 function station(s,tag,racing){
  const v=active(tag,s),from=tag==='from',caption=pin(tag)
  const tip=t('放大'+caption+'附近 · ','Zoom to '+(from?'start':'finish')+' · ')+v
  const badge=`<small>${short(tag)}</small>`
  const lens=`<button type="button" data-a="geo-control" data-v="${from?'origin':'destination'}" title="${e(tip)}" aria-label="${e(tip)}" class="tr-zoom-place">${badge}<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.1"/><path d="m10 10 4 4"/></svg></button>`
  const picker=`<button type="button" class="tr-station" data-a="place-menu" data-v="${tag}" aria-label="${e(caption+' · '+v)}" ${pop}><span>${e(v)}</span>${icon('down',17)}</button>`
  return `<div class="tr-point">${racing?badge+'<span>'+e(v)+'</span>':lens+picker}</div>`
 }
 function places(tag){
  const s=get(),from=tag==='from',opposite=from?'dest':'from'
  const title=from?t('從哪裏出發？','Where will you start?'):t('你要去哪裏？','Where will you finish?')
  const list=options(tag).map((a,i)=>b('place-pick',icon(i===s[tag]?'check':'pin',19)+'<span>'+e(t(...a))+'</span>','tr-tile',i,on(s[tag]===i))).join('')
  show(title,`<div class="tr-chooser" data-place="${tag}">
   <p>${icon('pin',17)}<span>${pin(opposite)}</span><b>${e(active(opposite,s))}</b></p>
   <div class="tr-tiles" role="group" aria-label="${pin(tag)}">${list}</div>
  </div>`,{focus:'[data-a=place-pick][aria-pressed=true]'})
 }
 const range=(k,s)=>`<input aria-label="${t('出發時間','Start time')}" ${k} type="range" min="465" max="1170" step="5" value="${s.time}" aria-valuetext="${stamp(s.time)}">`
 function dateControl(s){
  return b('go-time',icon('clock')+`<span>${t('週','')+t(...days[s.day])}</span><strong id="tr-time">${stamp(s.time)}</strong>`+icon('down',16),'tr-clock-link','',pop+` aria-label="${w('changeClock')} · ${t('星期'+days[s.day][0],days[s.day][1])} ${stamp(s.time)}"`)
 }
 function clock(){
  const s=get(),title=t('出發日期與時間','Departure day and time')
  const tiles=days.map((d,i)=>b('pick-day',`<span>${t('週','')+t(...d)}</span><b>${7+i}</b>`,'tr-day',i,on(s.day===i))).join('')
  show(title,`<div class="tr-calendar">
   <div class="row"><b>${t('2026 年 12 月','December 2026')}</b><span class="push">${party(s)}</span></div>
   <div class="tr-day-strip" role="group" aria-label="${t('選擇日期','Choose day')}">${tiles}</div>
   <div class="tr-dial">${[-5,5].map((n,i)=>b('step-clock',icon(i?'plus':'minus')+' 5','',n,` aria-label="${i?t('晚五分鐘','Five minutes later'):t('早五分鐘','Five minutes earlier')}"`+off(s.time===departure(s.time,n)))).join('<output for="tr-depart">'+stamp(s.time)+'</output>')}</div>
   <label class="tr-slide"><span>07:45</span>${range('id="tr-depart"',s)}<span>19:30</span></label>
   ${b('apply-clock',t('設定出發時間','Set departure'),'primary full')}
  </div>`,{focus:'[data-a=pick-day][aria-pressed=true]'})
 }
 function timeFeedback(el){
  const time=+el.value
  el.setAttribute('aria-valuetext',stamp(time))
  if(el.id==='tr-depart'){
   dialog.querySelector('.tr-dial output').textContent=stamp(time)
   for(const btn of dialog.querySelectorAll('[data-a=step-clock]'))btn.disabled=time===departure(time,+btn.dataset.v)
  }else area.querySelector('#tr-time').textContent=stamp(time)
 }
 function notes(s){
  return `<div class="tr-writing">
   ${s.rounds.length?b('history',art('book',t('記錄','History')+' · '+s.rounds.length),'flat tr-history','',pop+' aria-label="'+t('預測記錄','History')+' · '+s.rounds.length+'"'):''}
   <label class="tr-note">${icon('pen')}<textarea data-idea maxlength="360" rows="1" placeholder="${t('寫下你的理由…','Explain your choice…')}" aria-label="${e(w('note'))}">${e(s.note)}</textarea></label>
   ${b('write',icon('focus'),'ico','',pop+' aria-label="'+t('展開筆記','Expand notes')+'" title="'+t('展開筆記','Expand notes')+'"')}
  </div>`
 }
 function write(){
  const s=get()
  show(t('我的交通筆記','My travel notes'),`<div class="flow tr-writing-pad">
   <h3>${e(active('from',s))} → ${e(active('dest',s))}</h3>
   <label for="tr-draft">${e(w('note'))}</label><textarea id="tr-draft" rows="6" maxlength="360">${e(s.note)}</textarea>
   <div class="row"><output for="tr-draft">${s.note.length} / 360</output>${b('$close',t('完成','Done'),'primary push')}</div>
   ${!c.assigned?`<div class="row tr-back"><p class="tip stretch">${w('placesTip')}</p>${b('back-map',w('realPlace')+icon('arrow'),'light')}</div>`:''}
  </div>`,{focus:'#tr-draft'})
 }
 function pane(value,focusPanel=true){
  const panel=area.querySelector('.tr-scored')
  if(!panel||!panel.querySelector('[data-screen="'+value+'"]'))return
  const active=panel.dataset.panel===value&&focusPanel?'result':value
  panel.dataset.panel=active
  for(const el of panel.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==active
  for(const btn of area.querySelectorAll('[data-a=pane]'))btn.setAttribute('aria-pressed',String(btn.dataset.v===active))
  if(focusPanel)focus('[data-screen="'+active+'"] [tabindex="-1"]')
 }
 function action(op,v,el){
  if(op==='place-menu')places(v)
  else if(op==='place-pick'){
   const tag=dialog.querySelector('[data-place]').dataset.place
   close()
   if(get()[tag]!==+v)choose({[tag]:+v})
   focus('[data-a=place-menu][data-v="'+tag+'"]')
  }else if(op==='go-time')clock()
  else if(op==='pick-day'){
   for(const btn of dialog.querySelectorAll('[data-a=pick-day]'))btn.setAttribute('aria-pressed',String(btn===el))
  }else if(op==='step-clock'){
   const x=dialog.querySelector('#tr-depart')
   x.value=departure(+x.value,+v);timeFeedback(x)
  }else if(op==='apply-clock'){
   const d=+dialog.querySelector('[data-a=pick-day][aria-pressed=true]').dataset.v,time=+dialog.querySelector('#tr-depart').value
   close()
   if(get().day!==d||get().time!==time)choose({day:d,time})
   focus('[data-a=go-time]')
  }else if(op==='write')write()
  else if(op==='pane')pane(v)
  else return false
  return true
 }
 function keydown(el,ev){
  if(ev.altKey||ev.ctrlKey||ev.metaKey)return false
  if(ev.key==='Escape'&&!dialog.open&&area.querySelector('.tr-scored:not([data-panel=result])')){
   ev.preventDefault();pane('result');return true
  }
  if(el.matches('[data-a=place-menu],[data-a=go-time]')&&ev.key==='ArrowDown'){
   ev.preventDefault();el.click();return true
  }
  const list=el.closest?.('.tr-tiles,.tr-day-strip')
  if(!list)return false
  const opts=Array.from(list.querySelectorAll('button')),cols=opts.filter(btn=>btn.offsetTop===opts[0].offsetTop).length
  const n=nextTile(ev.key,opts.indexOf(el),opts.length,cols)
  if(n===null)return false
  ev.preventDefault();opts[n].focus()
  return true
 }
 function input(el){
  if(el.id==='tr-depart'||el.matches('[data-time]'))timeFeedback(el)
  if(el.id==='tr-draft'){
   area.querySelector('[data-idea]').value=el.value
   dialog.querySelector('[for=tr-draft]:is(output)').textContent=el.value.length+' / 360'
   set({...get(),note:el.value},false)
  }
  if(el.matches('[data-trial]'))pane('trial',false)
 }
 return {station,dateControl,range,notes,action,keydown,input,pane}
}

// Portal navigation and the credit line are optional. Observe their actual
// size, not a hard-coded browser or device height. The classroom bar is a
// normal auto-sized grid row and can change language or wrap independently.
export function fitShell(app){
 if(!app?.closest||typeof ResizeObserver==='undefined')return
 const shell=app.closest('.shell'),footer=shell?.querySelector(':scope > .foot')
 const update=()=>{
  const offset=Math.round(app.getBoundingClientRect().top+scrollY)+(footer?.offsetHeight||0)
  const h=Math.floor(document.documentElement.clientHeight-offset)+'px'
  if(app.style.getPropertyValue('--studio-height')!==h)app.style.setProperty('--studio-height',h)
 }
 let frame
 const queue=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
 const observer=new ResizeObserver(queue)
 for(const el of [footer,shell?.querySelector(':scope > .bar')])if(el)observer.observe(el)
 window.addEventListener('resize',queue)
 update()
}
