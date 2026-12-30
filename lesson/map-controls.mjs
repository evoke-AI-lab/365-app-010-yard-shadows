import {limits} from './atlas/state.mjs'
import {time} from './atlas/text.mjs'

function div(cls){
 const tag=document.createElement('div')
 tag.className=cls
 return tag
}

// All choices are visible together. The selected segment is the original
// select itself, still usable as a native picker from touch or keyboard.
// Its neighbours choose another value through the same form events.
function strip(select,title,shorten=false){
 const key=select.name||select.id.slice(3)
 const form=div('mx-group mx-'+key)
 const fields=div('mx-segments')
 fields.setAttribute('role','group');fields.setAttribute('aria-label',title)
 const heading=document.createElement('b')
 heading.textContent=title
 form.append(heading,fields)
 select.setAttribute('aria-label',title)
 const choices=Array.from(select.options,(opt,i)=>{
  const button=document.createElement('button')
  button.type='button'
  button.className='btn'
  button.dataset.choose=key
  button.dataset.value=opt.value
  button.setAttribute('aria-label',opt.textContent)
  opt.setAttribute('aria-label',opt.textContent)
  if(shorten){
   if(key==='modes')opt.textContent=opt.textContent.replace('Public transport and walking','Transit + walk').replace('All modes including car','Include cars').replace('所有方式（包括私家車）','包括私家車')
   else if(key==='margin')opt.textContent=opt.textContent.replace(' 分鐘','分')
   else if(key==='adult')opt.textContent=opt.textContent.replace('Student Octopus','Student').replace('Child (4–11)','Child')
   else opt.textContent=opt.textContent.replace(/^星期/,'')
  }
  if(key==='adult')opt.textContent=opt.textContent.replace('小童（4 至 11 歲）','小童 4–11 歲')
  button.textContent=opt.textContent
  button.style.gridColumn=String(i+1)
  fields.append(button)
  button.addEventListener('click',()=>{
   select.value=opt.value
   select.dispatchEvent(new Event('input',{bubbles:true}))
   select.dispatchEvent(new Event('change',{bubbles:true}))
   select.focus({preventScroll:true})
  })
  return button
 })
 fields.append(select)
 function sync(){
  select.style.gridColumn=String(select.selectedIndex+1)
  const full=select.selectedOptions[0]?.getAttribute('aria-label')
  select.title=full||title
  choices.forEach((btn,i)=>{btn.hidden=i===select.selectedIndex})
 }
 select.addEventListener('input',sync)
 select.addEventListener('change',sync)
 fields.style.setProperty('--choices',String(choices.length))
 sync()
 return form
}
export function nudge(current,step){
 const [low,high]=limits.time
 return Math.max(low,Math.min(current+step,high))
}
export function tripControls(c,op){
 const {dialog,b,t}=c,form=dialog.querySelector('form.hk-settings')
 if(!form||form.classList.contains('mx-setup'))return
 const field=k=>form.elements.namedItem(k)
 const [first,second]=form.querySelectorAll(':scope > .hk-help')
 const quick=form.querySelector('.hk-quick')
 const right=form.querySelector('details'),footer=form.querySelector('.hk-settings-footer')
 const day=strip(field('day'),t('出發日','Departure day'),matchMedia('(max-width:460px)').matches)
 const fare=strip(field('adult'),t('全組票種','Fare type for everyone'),matchMedia('(max-width:370px)').matches)
 const size=strip(field('crowd'),t('同行人數','Group size'))
 const hour=field('hour'),minute=field('min')
 const adjust=div('mx-adjust')
 const step=n=>{
  const el=document.createElement('button')
  el.type='button';el.className='btn';el.dataset.shift=String(n)
  el.textContent=n<0?'−'+(-n):'+'+n
  el.setAttribute('aria-label',n<0?t('提早 '+(-n)+' 分鐘',-n+' min earlier'):t('延遲 '+n+' 分鐘',n+' min later'))
  return el
 }
 hour.setAttribute('aria-label',t('出發小時','Departure hour'))
 minute.setAttribute('aria-label',t('出發分鐘','Departure minute'))
 adjust.append(step(-15),step(-1),hour,':',minute,step(1),step(15))
 const announce=document.createElement('output')
 announce.className='mx-clock-output';announce.setAttribute('aria-live','polite')
 adjust.append(announce)
 const clock=()=>Number(hour.value)+Number(minute.value)
 function align(){
  const now=clock()
  for(const btn of adjust.querySelectorAll('button')){
   btn.disabled=nudge(now,+btn.dataset.shift)===now
  }
  announce.textContent=t('出發時間 ','Departure ')+time(now)
 }
 adjust.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-shift]')
  if(!btn)return
  const next=nudge(clock(),+btn.dataset.shift)
  hour.value=String(next-next%60);minute.value=String(next%60)
  hour.dispatchEvent(new Event('input',{bubbles:true}))
  hour.dispatchEvent(new Event('change',{bubbles:true}))
  if(btn.disabled)hour.focus({preventScroll:true})
 })
 form.addEventListener('input',align)
 form.addEventListener('change',align)
 form.addEventListener('click',ev=>{if(ev.target.closest('[data-a=hk-settime]'))align()})
 const core=div('mx-core')
 core.append(day,adjust,quick,first,fare,size,second)
 const panes=div('mx-panes')
 panes.innerHTML=`<button type="button" class="btn" data-part="time">${t('出發及票種','Time & fares')}</button><button type="button" class="btn" data-part="cost">${t('步速及成本','Pace & costs')}</button>`
 const setPart=key=>{
  form.dataset.part=key
  if(key==='cost')right.open=true
  for(const btn of panes.children)btn.setAttribute('aria-pressed',String(btn.dataset.part===key))
 }
 panes.addEventListener('click',ev=>{
  const key=ev.target.dataset.part
  if(key)setPart(key)
 })
 right.open=true
 form.classList.add('mx-setup')
 footer.querySelector('[data-a=hk-apply]').insertAdjacentHTML('beforebegin',b('$close',t('取消','Cancel'),'flat'))
 form.replaceChildren(panes,core,right,footer)
 setPart(op==='hk-settings'?'cost':'time')
 align()
 dialog.scrollTop=0
}
export function studyControls(c){
 const {dialog,t}=c,lab=dialog.querySelector('.hk-lab')
 if(!lab||lab.classList.contains('mx-lab'))return
 lab.classList.add('mx-lab')
 const replace=(id,title)=>{
  const select=lab.querySelector('#hk-'+id)
  const label=select.closest('label')
  label.replaceWith(strip(select,title,matchMedia('(max-width:800px)').matches))
 }
 replace('modes',t('比較方式','Compare'))
 replace('margin',t('提早到校','Arrive early by'))
 const log=lab.querySelector('.hk-log')
 if(log&&log.children.length>1){
  const rows=Array.from(log.children)
  const pager=div('mx-record-page')
  const prev=document.createElement('button'),next=prev.cloneNode()
  prev.type=next.type='button';prev.className=next.className='btn'
  prev.setAttribute('aria-label',t('較新的實測','Newer observation'))
  next.setAttribute('aria-label',t('較早的實測','Older observation'))
  prev.textContent='←';next.textContent='→'
  const label=document.createElement('span')
  label.setAttribute('role','status')
  pager.append(prev,label,next)
  log.before(pager)
  let page=0
  const display=n=>{
   page=Math.min(rows.length-1,Math.max(0,n))
   label.textContent=String(page+1)+' / '+rows.length
   rows.forEach((el,i)=>{el.hidden=i!==page})
   prev.disabled=!page;next.disabled=page===rows.length-1
  }
  prev.addEventListener('click',()=>display(page-1))
  next.addEventListener('click',()=>display(page+1))
  display(0)
 }
 dialog.scrollTop=0
}
