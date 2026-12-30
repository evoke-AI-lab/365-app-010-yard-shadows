import {dollars} from './atlas/text.mjs'
// The map widget publishes minutes and prices on its rendered trip buttons.
// Use those exact public values. Do not load a second graph or change fares.
function value(el){
 const price=el.textContent.trim()
 const amount=price.includes('$')?Math.round(Number(price.replace(/[^0-9.]/g,''))*10):0
 return {price,amount}
}
export function mainItem(row){
 const line=row.querySelector('.hk-line')
 const notes=line.querySelector('.hk-route-name small').textContent
 const walk=notes.split(' · ')[0].replace(/^(?:Walk|步行) /,'')
 const metres=/^([0-9]+) (?:米|m)$/.exec(walk)
 return {id:line.dataset.v,name:line.querySelector('.hk-route-name b').textContent,
  notes,walk,walkMetres:metres?+metres[1]:Infinity,walkScale:parseFloat(walk)*(metres?1:1000),
  minutes:parseInt(line.querySelector('.hk-figures b').textContent,10),...value(line.querySelector('.hk-figures span')),
  main:true,active:row.classList.contains('is-active')}
}

function directItem(line){
 const [title,metrics]=line.children
 const [stops,notes]=title.querySelectorAll('small')
 return {id:line.dataset.v,name:title.querySelector('b').textContent,
  notes:notes.textContent,stops:stops.textContent,minutes:parseInt(metrics.textContent,10),
  ...value(metrics.querySelector('small')),main:false}
}

// The axes are linear in minutes and tenths of a dollar. Keep the origin at
// zero even for routes with identical prices or trips with no paid option.
export function axis(end){
 const step=[1,2,5,10,15,20,25,30,40,50,60,75,100,150,200,250,300,500,1000]
  .find(k=>k*5>=end)||Math.ceil(end/500)*100
 const ticks=Math.max(2,Math.ceil(end/step))
 return Array.from({length:ticks+1},(_,i)=>step*i)
}

export function plotData(items){
 const x=axis(Math.max(0,...items.map(r=>r.minutes)))
 const y=axis(Math.max(0,...items.map(r=>r.amount)))
 const same=new Map()
 const points=items.map((r,i)=>{
  const key=r.minutes+'|'+r.amount
  if(!same.has(key))same.set(key,[])
  const group=same.get(key)
  group.push(i)
  return {x:r.minutes/x.at(-1)*100,y:r.amount/y.at(-1)*100,group}
 })
 return {x,y,points}
}

export function nextAt(group,index,direction=1){
 return group[(group.indexOf(index)+direction%group.length+group.length)%group.length]
}
export function nearest(points,ids,width,height,px,py,current){
 let slot=-1,best=Infinity
 for(const i of ids){
  const p=points[i]
  const d=(px-p.x*width/100)**2+(py-(1-p.y/100)*height)**2
  if(d<best){best=d;slot=i}
 }
 const group=points[slot]?.group.filter(i=>ids.includes(i))
 return group?.includes(current)?nextAt(group,current):slot
}

export function difference(t,start,other){
 const dt=other.minutes-start.minutes,dp=other.amount-start.amount
 const tm=dt===0?t('時間相同','Same time'):dt<0?t('快 '+(-dt)+' 分鐘',-dt+' min faster'):t('慢 '+dt+' 分鐘',dt+' min slower')
 const fee=dp===0?t('同價','Same cost'):dp<0?t('省 ','Save ')+dollars(-dp):t('多付 ','Pay ')+dollars(dp)+t('',' more')
 return tm+' · '+fee
}

// The original direct-service picker owns its native search index, NFKC
// matching, current extra service and actions. Read its displayed figures and
// keep its filter as the single authority for route and stop name matches.
export function matchingMain(main,query){
 const normalize=s=>s.normalize('NFKC').toUpperCase().replace(/\s/g,'')
 const key=normalize(query)
 return main.map((r,i)=>normalize(r.name).includes(key)?i:-1).filter(i=>i>=0)
}
export function showRoutes(c,main,level){
 const {dialog,t,e,b,icon}=c
 const root=dialog.querySelector('.hk-choice')
 if(!root)return
 const field=root.querySelector('.hk-field')
 const list=root.querySelector('.hk-extra-list'),included=root.querySelector('.hk-extra-now')
 const additions=list?Array.from(list.querySelectorAll('[data-a=hk-add-direct]'),directItem):[]
 const items=main.concat(additions),full=items.map((_,i)=>i)
 const byId=new Map(full.map(i=>[items[i].id,i]))
 const base=Math.max(0,items.findIndex(x=>x.active))
 const data=plotData(items)
 const other=t('其他直達','Other direct'),selected=t('主表','Main table')
 const cost=t('費用（港元）','Cost (HK$)'),time=t('時間（分鐘）','Time (min)')
 const repeat=t('同一時間與費用','Same time and cost')
 const tick=(series,key)=>series.map(n=>{
  const unit=key==='x'?n:dollars(n)
  const pos=key==='x'?'left':'bottom'
  return `<span class="mx-grid-${key}" style="${pos}:${n*100/series.at(-1)}%"><i>${unit}</i></span>`
 }).join('')
 const dot=data.points.map((p,i)=>`<i data-dot="${i}" class="mx-dot${items[i].main?' main':''}${p.group.length>1?' shared':''}" style="left:${p.x}%;bottom:${p.y}%"></i>`).join('')
 dialog.querySelector('h2').textContent=t('全部路線','All routes')+' · '+items.length
 root.className='mx-chart'
 root.innerHTML=`<div class="mx-graph">
  <div class="mx-legend">
   <span><em class="main"></em>${selected} <b>${main.length}</b></span>
   ${additions.length?`<span><em></em>${other} <b>${additions.length}</b></span>`:''}
   ${data.points.some(p=>p.group.length>1)?`<span title="${repeat}"><em class="shared"></em>${t('重疊','Overlap')}</span>`:''}
  </div>
  <div class="mx-graph-paper">
   <div class="mx-y-title">${cost}</div>
   <div class="mx-plot" role="slider" tabindex="0" aria-label="${t('按路線查看時間和費用','Inspect route times and costs')}" aria-valuemin="1" aria-valuemax="${items.length}" aria-valuenow="${base+1}">
    <div aria-hidden="true" class="mx-axes">${tick(data.x,'x')}${tick(data.y,'y')}</div>
    <div aria-hidden="true" class="mx-dots">${dot}</div>
    <div aria-hidden="true" class="mx-crosshair"><span></span></div>
   </div>
   <div class="mx-x-title">${time}</div>
  </div>
  <p class="mx-tip">${t('點選圓點或菱形。越靠左，時間越短。越靠下，費用越低。','Pick a dot or diamond. Further left is faster. Lower costs less.')}</p>
 </div>
 <div class="mx-inspect">
  <div class="mx-lookup"></div>
  <div class="mx-cycle">
   <button type="button" class="btn" data-step="-1" aria-label="${t('上一條路線','Previous route')}">${icon('arrow',20)}</button>
   <b class="mx-count"></b>
   <button type="button" class="btn" data-step="1" aria-label="${t('下一條路線','Next route')}">${icon('arrow',20)}</button>
  </div>
  <div class="mx-readout" role="status" aria-live="polite" aria-atomic="true"></div>
  <button type="button" class="btn mx-same"></button>
  <div class="mx-commit"></div>
  ${additions.length?`<p class="mx-conditions">${t('其他直達路線無須轉乘，步行合共不超過 2.35 公里。可另選一條加入比較。','Other services are direct, with up to 2.35 km on foot. Add one to compare.')}</p>`:''}
 </div>`
 const one=x=>root.querySelector(x)
 const lookup=one('.mx-lookup')
 if(included)lookup.append(included)
 if(field)lookup.append(field)
 else{
  const label=document.createElement('label')
  label.className='hk-field'
  label.innerHTML='<input type="search" id="hk-query" autocomplete="off" maxlength="50">'
  lookup.append(label)
 }
 const input=one('#hk-query')
 const caption=additions.length?t('路線名稱、編號或直達路線車站','Route, number or direct stop'):t('路線名稱或編號','Route or number')
 input.placeholder=additions.length?t('搜尋路線或車站','Route or stop'):t('搜尋路線','Route');input.setAttribute('aria-label',caption)
 
 const plot=one('.mx-plot'),count=one('.mx-count'),out=one('.mx-readout')
 const same=one('.mx-same'),commit=one('.mx-commit'),hair=one('.mx-crosshair')
 const steps=[...root.querySelectorAll('[data-step]')],dots=[...root.querySelectorAll('.mx-dot')]
 let filtered=full,index=base,group=[]
 function display(i){
  index=i
  const r=items[i],p=data.points[i]
  for(const [j,el] of dots.entries()){
   el.classList.toggle('muted',filtered!==full&&!filtered.includes(j))
   el.classList.toggle('current',j===i)
  }
  group=p?p.group.filter(j=>filtered.includes(j)):[]
  for(const button of steps)button.disabled=filtered.length<2
  same.hidden=group.length<2
  same.textContent=t('同點 '+(group.indexOf(i)+1)+' / '+group.length+'　下一條','Same point '+(group.indexOf(i)+1)+' / '+group.length+' · Next')
  same.title=repeat
  hair.hidden=!r
  if(!r){
   const none=t('沒有符合的路線','No matching routes')
   count.textContent='0 / '+items.length
   plot.setAttribute('aria-disabled','true');plot.setAttribute('aria-valuetext',none)
   out.innerHTML=`<b>${none}</b><p>${t('試試較短的站名，或清除搜尋再看所有路線。','Try a shorter stop name or clear the search to see every route.')}</p>`
   commit.replaceChildren()
   return
  }
  const n=filtered.indexOf(i)+1
  hair.style.width=p.x+'%';hair.style.height=p.y+'%'
  const source=r.main?selected:other
  count.textContent=source+' · '+n+' / '+filtered.length
  plot.removeAttribute('aria-disabled')
  plot.setAttribute('aria-valuemax',String(filtered.length))
  plot.setAttribute('aria-valuenow',String(n))
  const duration=r.minutes+t(' 分鐘',' min')
  const text=[count.textContent,r.name,r.stops,duration,r.price,r.notes].filter(Boolean)
  plot.setAttribute('aria-valuetext',text.join(' · '))
  const advanced=level==='advanced'&&i!==base?`<p class="mx-delta">${t('與地圖所選比較','Compared with your route')}<br><b>${difference(t,items[base],r)}</b></p>`:''
  out.innerHTML=`<b class="mx-service">${e(r.name)}</b>
   <div class="mx-pair"><b>${duration}</b><b>${e(r.price)}</b></div>
   ${r.stops?`<p>${e(r.stops)}</p>`:''}<p>${e(r.notes)}</p>${advanced}`
  const action=r.main?t('在地圖查看','Show on map'):t('加入比較','Add')
  const title=action+(r.main?'':' · '+r.name)
  commit.innerHTML=b(r.main?'mx-return':'hk-add-direct',e(title)+icon('arrow',18),'primary',r.id)
 }
 function cycle(step){if(filtered.length)display(nextAt(filtered,index,step))}
 for(const step of steps)step.addEventListener('click',()=>cycle(+step.dataset.step))
 same.addEventListener('click',()=>{if(group.length>1)display(nextAt(group,index))})
 plot.addEventListener('keydown',ev=>{
  if(!filtered.length||ev.isComposing)return
  const actions={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:10,PageDown:-10}
  if(ev.key==='Home')display(filtered[0])
  else if(ev.key==='End')display(filtered.at(-1))
  else if(Object.hasOwn(actions,ev.key))cycle(actions[ev.key])
  else if(ev.key==='Enter')commit.querySelector('button')?.click()
  else return
  ev.preventDefault();ev.stopPropagation()
 })
 plot.addEventListener('click',ev=>{
  const rect=plot.getBoundingClientRect()
  const x=ev.clientX-rect.left,y=ev.clientY-rect.top
  const candidate=nearest(data.points,filtered,rect.width,rect.height,x,y,index)
  const pt=data.points[candidate]
  if(pt&&Math.hypot(x-pt.x*rect.width/100,y-(1-pt.y/100)*rect.height)<32)display(candidate)
 })
 input.addEventListener('input',()=>{
  const more=list?Array.from(list.querySelectorAll('button'),el=>byId.get(el.dataset.v)).filter(Number.isInteger):[]
  filtered=input.value.trim()?[...more,...matchingMain(main,input.value)]:full
  display(filtered===full?base:filtered[0]??-1)
 })
 input.addEventListener('keydown',ev=>{
  if(ev.isComposing||!['Enter','ArrowDown'].includes(ev.key))return
  // Move into the visible inspector rather than the detached search index.
  ev.preventDefault();ev.stopImmediatePropagation()
  if(ev.key==='Enter'&&input.value.trim())commit.querySelector('button')?.click()
  else plot.focus({preventScroll:true})
 },true)
 display(base)
 if(matchMedia('(pointer:fine)').matches&&!navigator.maxTouchPoints)input.focus({preventScroll:true})
 else plot.focus({preventScroll:true})
 dialog.scrollTop=0
}
