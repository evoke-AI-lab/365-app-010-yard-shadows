import {tripControls,studyControls} from './map-controls.mjs'
import {createMap} from './atlas/studio.mjs'
import {ico} from './atlas/icons.mjs'
import {language} from './atlas/text.mjs'
import {showRoutes,mainItem} from './route-plot.mjs'

// The atlas still owns the graph, comparison order, selected route, drawing,
// predictions and work model. Lay out its controls before the map is measured.
// One zoom step means the same thing on a keyboard and the map controls.
export function zoomKey({key,altKey,metaKey,ctrlKey,isComposing}){
 if(altKey||metaKey||ctrlKey||isComposing)return ''
 return key==='+'||key==='='?'in':key==='-'?'out':''
}
export function rowPlan(count,h){
 const room=h-157
 const cols=count<2?1:Math.ceil(count/Math.max(1,Math.floor((room+4)/50)))
 const lines=Math.ceil(count/cols)
 return {cols,lines,row:lines?Math.floor((room+4)/lines)-4:0}
}

// A fare sort can put two wrapped captions on separate lines of the grid.
// Try the actual translated rows. Keep the selected trip's journey evidence
// below the map if repeating it on every card would displace the footer.
export function fitEvidence(work,cards){
 work.classList.remove('mx-details-below')
 if(!cards?.clientHeight)return
 if(cards.scrollHeight>cards.clientHeight+1)work.classList.add('mx-details-below')
}

// Walking over a kilometre is rounded for display. Do not infer an exact
// winner from a rounded distance when the original metre count is unavailable.
export function leaders(items,target){
 const value=item=>target==='walk'?item.walkMetres:target==='cost'?item.amount:item.minutes
 const min=Math.min(...items.map(value))
 return new Set(items.filter(item=>Number.isFinite(min)&&value(item)===min).map(item=>item.id))
}

export function shortTrip(name){
 if(name.length<31)return name
 return name.replace(/^Car · /,'')
  .replace('Tsing Sha Control Area (Eagle’s Nest Tunnel and Sha Tin Heights Tunnel)','Tsing Sha · Eagle’s Nest + Sha Tin Heights')
  .replace("Tsing Sha Control Area (Eagle's Nest Tunnel and Sha Tin Heights Tunnel)","Tsing Sha · Eagle's Nest + Sha Tin Heights")
  .replace('Central Kowloon Bypass (Yau Ma Tei Section Tunnel)','Central Kowloon Bypass · Yau Ma Tei')
}

export function mapDesk(c,labels,levels){
 const {area,b,e,t,show,close}=c
 const {clock}=language(c)
 let board,resize,fitLevel,frame=0,items=[],notes='',noticeTimer,messages,loading
 function notify(message){
  const box=area.querySelector('.mx-status')
  if(!box)return c.say(message)
  clearTimeout(noticeTimer)
  box.textContent=message;box.hidden=false
  noticeTimer=setTimeout(()=>{box.hidden=true},3400)
 }
 // File and classroom replies also use the prompt gutter. Keep their live
 // region clear of the map, the selected trip and the departure controls.
 function watchStatus(cue){
  const news=c.app?.querySelector('#news')
  if(!news)return
  function forward(){
   if(!news.hidden&&news.textContent&&cue.offsetHeight&&!c.dialog.open){
    news.hidden=true
    notify(news.textContent)
   }
  }
  messages=new MutationObserver(forward)
  messages.observe(news,{childList:true,attributes:true,attributeFilter:['hidden']})
  forward()
 }
 function openDialog(title,html,options){
  // On touch screens, do not summon the keyboard before the student chooses
  // search. The chart gets the focus just after the native picker opens.
  if(html.includes('hk-extra-list')&&navigator.maxTouchPoints){
   show(title,html,{...options,focus:'[data-a="$close"]'})
  }else show(title,html,options)
 }
 // Loading can finish between pointerdown and click, or between the two
 // halves of a Space keystroke. Let that navigation finish before repainting.
 function guardNavigation(nav){
  const listeners=new AbortController(),opts={signal:listeners.signal,capture:true}
  const held=new Set()
  let queued=false,flush=0
  function release(ev){
   if(ev.type==='blur')held.clear()
   else held.delete(ev.pointerId??ev.key)
   if(held.size||!queued||flush)return
   flush=requestAnimationFrame(()=>{
    flush=0
    if(nav.isConnected&&c.idx()===3&&!held.size)c.render()
   })
  }
  nav.addEventListener('pointerdown',ev=>held.add(ev.pointerId),opts)
  nav.addEventListener('keydown',ev=>{if(ev.key===' ')held.add(ev.key)},opts)
  for(const type of ['pointerup','pointercancel','keyup'])window.addEventListener(type,release,opts)
  window.addEventListener('blur',release,{signal:listeners.signal})
  return {
   pending(){if(held.size)queued=true;return queued},
   dispose(){listeners.abort();if(flush)cancelAnimationFrame(flush)}
  }
 }
 board=createMap({...c,say:notify,show:openDialog,render:()=>{
  if(!loading?.pending())c.render()
 }},labels)
 function configure(s){
  const root=area.querySelector('.hk')
  const work=root?.querySelector('.hk-work')
  if(!root)return
  root.classList.add('mx-map')
  if(!work){
   const nav=root.querySelector('.hk-top')
   if(nav)loading=guardNavigation(nav)
   return
  }
  const one=k=>root.querySelector(k)
  const side=one('.hk-side'),stage=one('.hk-stage'),timing=one('.hk-timing')
  const rows=Array.from(side.querySelectorAll('.hk-option-row'))
  const pins=[...stage.querySelectorAll('.hk-pin')]
  stage.querySelector('#hk-map')?.addEventListener('keydown',ev=>{
   const direction=zoomKey(ev)
   if(!direction)return
   ev.preventDefault();ev.stopImmediatePropagation()
   board.action('hk-zoom',direction)
  },true)
  const meta=one('.hk-meta'),sort=one('.hk-sort')
  items=rows.map(el=>mainItem(el))
  const chosen=items.find(item=>item.active)
  const summary=one('.hk-lesson p')
  const help=[...side.querySelectorAll('.hk-notice,.hk-after')]
  const warning=side.querySelector('.hk-notice')
  notes=[...help,summary].filter(Boolean).map(q=>'<p>'+e(q.textContent.trim())+'</p>').join('')
  for(const node of help)node.remove()
  if(summary)summary.remove()
  // A and B sit outside the canvas. The native map remains responsible for
  // pin dragging, layers, pan, replay, the scale and all geographic labels.
  const cue=one('.hk-prompt')
  if(cue){
   cue.innerHTML=ico('pin',16)+'<span>'+t('請選公共地標代替住址。點選地圖或拖動圖釘。','Use public places, not addresses. Tap the map or drag a pin.')+'</span>'
   const feedback=one('.hk-feedback')
   if(feedback)cue.replaceChildren(feedback)
   cue.insertAdjacentHTML('beforeend','<span class="mx-status" role="status" hidden></span>')
   watchStatus(cue)
  }
  work.dataset.count=String(items.length)
  if(items.length&&meta){
   const wins=leaders(items,s.target)
   const metric=item=>s.target==='cost'?item.amount:s.target==='walk'?item.walkScale:item.minutes
   const max=Math.max(1,...items.map(metric))
   work.dataset.goal=s.target
   const next=items.some(item=>s.time+item.minutes>=1440)
   work.classList.toggle('mx-next',next)
   const total=items.length
   for(const [k,row] of rows.entries()){
    const info=items[k],caption=row.querySelector('.hk-route-name b'),line=row.querySelector('.hk-line')
    const title=shortTrip(info.name)
    const same=items.filter(x=>x.name===info.name)
    const suffix=same.length>1?' · '+(same.indexOf(info)+1):''
    caption.textContent=title+suffix
    if(info.name!==title||suffix)caption.title=info.name+suffix
    if(suffix)line.setAttribute('aria-label',info.name+suffix+' · '+line.getAttribute('aria-label'))
    const arrival=clock(s.time+info.minutes)
    const best=wins.has(info.id)
    const units=row.querySelector('.hk-figures b small')
    if(units)units.textContent=t(' 分',' min')
    row.classList.toggle('mx-best',best)
    if(best)caption.insertAdjacentHTML('beforeend','<span class="mx-tick" aria-hidden="true">✓</span>')
    if(s.target==='walk')row.querySelector('.hk-figures').insertAdjacentHTML('beforeend','<span class="mx-walk">'+e(info.walk)+'</span>')
    line.setAttribute('aria-label',line.getAttribute('aria-label')+' · '+t('到達 ','Arrival ')+arrival+(best?' · '+t('並列或排名第一','Joint or sole leader'):''))
    row.style.setProperty('--share',100*metric(info)/max+'%')
    row.dataset.route=info.id
    row.querySelector('.hk-line').insertAdjacentHTML('beforeend','<span class="mx-arrive">'+arrival+'</span>')
    // A dedicated arrow is always visible. Keep the native detail handler.
    row.querySelector('.hk-chosen')?.remove()
   }
   const all=t('全部路線','All routes'),tip=t('全部路線及其他直達路線 · 比較時間和費用','All routes, including other direct services · Compare time and cost')
   if(!meta.querySelector('[data-a=hk-other]'))meta.insertAdjacentHTML('beforeend',b('hk-other',all,'light'))
   const other=meta.querySelector('[data-a=hk-other]')
   other.innerHTML=ico('compare',17)+'<span>'+all+'</span>'
   other.setAttribute('aria-label',tip);other.title=tip
   sort.appendChild(other)
   const title=t('路線','Routes')+' · '+total
   const note=t('查看比較方法及限制','Read the comparison and limits')
   meta.innerHTML=`<strong>${title}</strong><span class="mx-walk-tip">${t('步行・等候・轉乘','Walk · wait · changes')}</span>
    <span class="mx-time-label">${t('時間','Time')}</span><span class="mx-cost-label">${t('費用','Cost')}</span><span class="mx-arr-label">${t('到達','Arrival')}</span>
    ${b('mx-info',ico('info',18),'flat','','aria-label="'+note+'" title="'+note+'"')}`
   const footer=one('.hk-lesson')
   if(footer&&chosen){
    const lab=footer.querySelector('[data-a=hk-stats]')
    lab.title=lab.textContent;lab.setAttribute('aria-label',lab.title)
    lab.innerHTML=ico('compare',18)+t('時段實測','Time lab')
    const at=clock(s.time+chosen.minutes)
    const picked=t('到達','Arrival')
    footer.insertAdjacentHTML('afterbegin',`<div class="mx-pick"><small>${picked}</small><b>${at}</b></div>`)
    if(warning){
     const button=meta.querySelector('[data-a=mx-info]')
     button.classList.add('mx-warning')
     button.setAttribute('aria-label',warning.textContent+' '+note)
     button.title=warning.textContent
    }
   }
   if(chosen&&summary){
    const statement=summary.textContent
    const fare=t('全組車費及成本','Group cost')
    const tag=t('選取路線','Selected route')
    const label=`<b>${e(chosen.name)}</b><span>${e(chosen.notes)}</span>`
    const short=`<span>${e(statement)}</span>`
    const aria=tag+' · '+chosen.name+' · '+fare+' '+chosen.price
    stage.insertAdjacentHTML('beforeend',`<div class="mx-explain" aria-label="${e(aria)}"><div class="mx-statement">${short}</div><div class="mx-facts">${label}</div></div>`)
   }
  }
  if(timing)timing.classList.add('mx-timebar')
  if(!sort)side.classList.add('mx-no-choice')
  // Keep pin labels to two lines and expose unabridged names on tap and
  // to assistive technology. Do this against live type metrics, also on resize.
  function fitPin(pin){
   const node=pin.querySelector('b')
   const limit=Number.parseFloat(getComputedStyle(node).lineHeight)*2+1
   if(!node.clientWidth||root.classList.contains('hk-large'))return
   const name=pin.title
   node.textContent=name
   if(node.getBoundingClientRect().height<=limit)return
   const letters=Array.from(name)
   let lo=0,hi=letters.length
   while(hi-lo>1){
    const m=Math.floor((lo+hi)/2)
    node.textContent=letters.slice(0,m).join('').trimEnd()+'…'
    if(node.getBoundingClientRect().height<=limit)lo=m
    else hi=m
   }
   node.textContent=letters.slice(0,lo).join('').trimEnd()+'…'
  }
  const cards=one('.hk-cards')
  const measure=()=>{
   const {cols,lines,row}=rowPlan(items.length,work.clientHeight)
   const value=work.clientWidth<820||work.clientHeight<310?1:cols
   const packed=work.clientHeight<485
   const flags=[work.clientWidth,work.clientHeight,levels.level(),value,row,lines]
   const overflow=()=>cards?.clientHeight&&cards.scrollHeight>cards.clientHeight+1
   if(work.dataset.layout===flags.join('.')&&!overflow())return
   work.dataset.layout=flags.join('.')
   work.dataset.columns=String(value)
   work.style.setProperty('--mx-cols',String(value))
   work.style.setProperty('--mx-lines',String(lines))
   work.classList.toggle('mx-grid',value>1)
   work.classList.toggle('mx-short',row<54)
   work.classList.toggle('mx-low',packed)
   work.classList.toggle('mx-mid',work.clientHeight<590)
   if(matchMedia('(min-width:900px) and (min-height:620px)').matches){
    fitEvidence(work,cards)
    if(overflow()&&value===1&&items.length>1){
     work.classList.add('mx-grid')
     work.style.setProperty('--mx-cols','2')
     work.style.setProperty('--mx-lines',String(Math.ceil(items.length/2)))
     work.dataset.columns='2'
     fitEvidence(work,cards)
    }
   }else work.classList.remove('mx-details-below')
   pins.forEach(fitPin)
  }
  fitLevel=measure
  measure()
  resize=new ResizeObserver(()=>{
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0
    if(work.isConnected)measure()
   })
  })
  resize.observe(work)
  if(cards)resize.observe(cards)
 }
 function steps(){
  const current=board.steps()
  current[2]=['.hk-timing',t('何時出發？','When will you leave?'),t('按日期設定出發時間和票種。試用前後十五分鐘的按鍵，只改出發時間。','Set the day, time and fare. Try a 15-minute shift without changing the trip.')]
  if(area.querySelector('.hk-game')){
   current[3]=['.hk-game',t('先猜，再比較','Predict, then compare'),t('先選一種交通方式，揭曉後再查看時間和費用。','Choose a mode first. Then check time and cost.')]
  }else if(items.length){
   current[3]=['.hk-side',t('如何選擇？','Which route?'),t('選最快、最省錢或少步行。按路線看地圖，按箭嘴看每段。進階模式另列步程、等候和轉乘。','Sort by time, cost or walking. Tap a row for its map and its arrow for the stages. Advanced adds walk, wait and changes.')]
   current[4]=['[data-a=hk-other]',t('同一程，還有哪些選擇？','A different trade-off?'),t('按「全部路線」比較時間與費用。左下方的點用時較短、費用較低。選一點，再看它是否適合你的上學時間。','Open All routes. A point near the bottom left is faster and cheaper. Select it and check School trip.')]
  }
  return current
 }
 return {
  ...board,steps,
  fitLevel(){fitLevel?.()},
  mount(s){configure(s);board.mount(s)},
  before(){
   clearTimeout(noticeTimer)
   if(frame)cancelAnimationFrame(frame)
   frame=0
   loading?.dispose();loading=null
   messages?.disconnect();messages=null
   resize?.disconnect();resize=null;fitLevel=null
   board.before();items=[]
  },
  action(op,v,el){
   if(op==='mx-info'){
    show(t('比較這些路線時','Reading the comparison'),'<div class="mx-why">'+notes+'</div>')
    return
   }
   if(op==='mx-return'){
    close()
    if(!items.some(r=>r.id===v&&r.active))board.action('hk-route',v,el)
    area.querySelector('.hk-option-row.is-active .hk-line')?.focus({preventScroll:true})
    return
   }
   const result=board.action(op,v,el)
   if(op==='hk-search'&&el?.title&&c.dialog.open){
    const field=c.dialog.querySelector('.hk-field')
    if(field)field.insertAdjacentHTML('beforebegin','<div class="mx-full-pin"><b>'+v.toUpperCase()+'</b> '+e(el.title)+'</div>')
   }
   if(!c.dialog.open)return result
   if(op==='hk-other'&&items.length)showRoutes(c,items,levels.level())
   if(['hk-time','hk-settings','hk-defaults'].includes(op))tripControls(c,op)
   if(['hk-stats','hk-school','hk-add','hk-remove'].includes(op))studyControls(c)
   return result
  }
 }
}
