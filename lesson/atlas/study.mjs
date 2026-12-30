import {language,symbol,dollars,number,time} from './text.mjs'
import {ico,hue} from './icons.mjs'
import {solve,ranked} from './router.mjs'
import {clamp} from './graph.mjs'

export function moments(values){
 if(!values.length)return null
 const list=values.slice().sort((a,b)=>a-b),n=list.length
 return {n,avg:list.reduce((a,b)=>a+b,0)/n,span:list.at(-1)-list[0],median:(list[n>>1]+list[(n-1)>>1])/2}
}
const inScope=(r,mode)=>mode==='all'||r.kind!=='car'
export function compareDepartures(rows,mode='all'){
 const samples=rows.map(({at,options,equal})=>{
  const list=options.filter(r=>inScope(r,mode))
  return {at,r:ranked({list})[0],options:list,equal:equal&&inScope(equal,mode)?equal:undefined}
 })
 return {rows:samples,stats:moments(samples.filter(x=>x.r).map(x=>x.r.minutes))}
}
export function investigate(g,s,current,result){
 const base=clamp(360,s.time-15,1170)
 const times=[...new Set([s.time,base,base+15,base+30])].sort((a,b)=>a-b)
 if(times.length>3)times.splice(s.time<375?0:3,1)
 if(!times.includes(s.time))times[s.time<375?0:2]=s.time
 const rows=times.map(at=>{
  const res=at===s.time?result:solve(g,{...s,time:at},result.pinned)
  const equal=res.list.find(r=>r.id===current.id)||res.list.find(r=>r.family===current.family)
  return {at,options:res.list,equal}
 })
 return compareDepartures(rows)
}

// Use the same whole-minute arrivals as the map. Budget is in tenths of HKD.
// Compare only the three displayed departures, never claim a global last bus.
export function onTime(rows,by,budget,mode='all',margin=0){
 const options=[]
 for(const {at,options:rides} of rows)for(const r of rides){
  const arrival=at+r.minutes,slack=by-margin-arrival
  if(inScope(r,mode)&&slack>=0&&r.fare<=budget)options.push({at,r,arrival,slack})
 }
 return options.sort((a,b)=>b.at-a.at||a.r.fare-b.r.fare||a.arrival-b.arrival)
}
export function schoolPlan(rows,by,budget,mode='public',margin=0){
 const deadline=by-margin
 const matches=onTime(rows,by,budget,mode,margin)
 const choices=rows.map(({at,options})=>{
  const hit=matches.find(x=>x.at===at)
  if(hit)return hit
  const rides=options.filter(r=>inScope(r,mode))
  if(!rides.length)return {at,unavailable:true}
  const late=Math.min(...rides.filter(r=>r.fare<=budget).map(r=>at+r.minutes-deadline))
  const extra=Math.min(...rides.filter(r=>at+r.minutes<=deadline).map(r=>r.fare-budget))
  return {at,late:Number.isFinite(late)?late:undefined,extra:Number.isFinite(extra)?extra:undefined}
 })
 return {deadline,rows:choices,best:matches[0]}
}
function criteria(s,study){
 const [h,m]=(study.by||time(s.time<=480?480:s.time+30)).split(':').map(Number)
 const by=60*h+m,budget=Math.round(10*(study.cash??5*s.crowd)),mode=study.mode||'public',margin=study.margin||0
 return {by,budget,mode,margin,plan:schoolPlan(study.rows,by,budget,mode,margin)}
}
const scopeTitle=(t,mode)=>mode==='all'?t('所有方式（包括私家車）','All modes including car'):t('公共交通及步行','Public transport and walking')
function problem(t,row){
 if(row.unavailable)return t('沒有可比較的路線','No routes in this group')
 const info=[]
 if(row.late)info.push(t('預算內最快仍遲 '+row.late+' 分鐘','Within budget, '+row.late+' min late'))
 if(row.extra)info.push(t('多付 '+dollars(row.extra)+' 可達標','On time for '+dollars(row.extra)+' more'))
 return info.join(' · ')||t('超時及超出預算','Late and over budget')
}
function table(headers,rows){
 return `<table><thead><tr>${headers.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
export function worksheet(c,g,s,result,study){
 const {t,print}=c
 const {minute,day,kind,distance,legend,clock,duration}=language(c,g)
 const {by,budget,mode,margin,plan}=criteria(s,study)
 const {rows,stats}=compareDepartures(study.rows,mode)
 const results=ranked(result).filter(r=>inScope(r,mode))
 // Keep printed and shared results independent of stop, road, line and place names.
 const heading=[t('主要方式','Main mode'),t('到達','Arrival'),t('全程','Total'),t('步行','On foot'),t('等候','Wait'),t('費用','Cost')]
 const lines=results.map((r,i)=>[i+1+' · '+kind(r.kind),clock(s.time+r.minutes),minute(r.minutes),distance(r.walk),duration(r.wait),dollars(r.fare)])
 const feasible=plan.rows.map(row=>{
  const {at,r,arrival,slack}=row
  if(!r)return `<tr><td>${time(at)}</td><td colspan="4">${problem(t,row)}</td></tr>`
  return `<tr><td>${time(at)}</td><td>${kind(r.kind)}</td><td>${time(arrival)}</td><td>${dollars(r.fare)}</td><td>${minute(slack)}</td></tr>`
 })
 const actual=s.records.filter(x=>x.real!==null&&inScope({kind:x.mode},mode))
 const observed=moments(actual.map(x=>Math.abs(x.real-x.min)))
 const trials=rows.map(({at,r})=>[time(at),...(r?[kind(r.kind),clock(at+r.minutes),minute(r.minutes),dollars(r.fare)]:['—','—','—','—'])])
 const actions=[t('你選哪一個出發時間？用到達時間和費用解釋。','When would you leave? Use the arrival time and cost to explain.'),t('若多等 5 分鐘，還能按目標時間到校嗎？','Would you still meet the target with an extra five-minute wait?')]
 const note=stats?`<p>${t('最快方案的全程時間','Fastest trip durations')}　${t('平均值','Mean')} ${minute(number(stats.avg))}　${t('中位數','Median')} ${minute(stats.median)}　${t('極差','Range')} ${minute(stats.span)}</p>`:''
 const headers=[t('出發','Depart'),t('主要方式','Main mode'),t('到達','Arrival'),t('費用','Cost'),t('比目標早','Time to spare')]
 c.close()
 print(`<div class="hk-sheet"><div class="print-label">DD365 · 010　　 A → B　　 ${t('自選地圖','MY MAP')}</div>
 <h1>${t('香港交通沙盤 · 我的路線選擇','Hong Kong in Motion · My route choice')}</h1>
 <p>${day(s.day)}　${time(s.time)}　${legend(s)}　${scopeTitle(t,mode)}　${t('步速','Pace')} ${s.speed} km/h　${t('道路車程','Road time')} ${s.traffic}%</p>
 <h2>1　${t('同時出發，比較全程','Compare the same departure')}</h2>${lines.length?table(heading,lines):`<p>${t('沒有可比較的路線','No routes in this group')}</p>`}
 <h2>2　${t('改變出發時間，哪個方案最快？','Which trip is fastest at each departure?')}</h2>
 ${table([t('出發','Depart'),t('主要方式','Main mode'),t('到達','Arrival'),t('全程','Journey'),t('費用','Cost')],trials)}${note}
 <h2>3　${t('上課鈴響前能到校嗎？','Can I make the bell?')}</h2>
 <p>${t('上課','Bell')} ${time(by)}　${t('預留','Allow')} ${minute(margin)}　${t('目標到校','Target')} ${time(plan.deadline)}　${t('全組預算','Group budget')} ${dollars(budget)}</p>
 <p>${t('每個時段只列符合條件而最便宜的方案。','Cheapest qualifying trip at each of the three departures.')} ${plan.best?t('最遲可選 ','Latest match ')+time(plan.best.at):t('沒有符合條件的方案。','No match.')}</p>
 <table><thead><tr>${headers.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${feasible.join('')}</tbody></table>
 <h2>4　${t('輪到我決定','My decision')}</h2>
 ${observed?`<p>${t('所選方式的實測次數','Observations in this group')} ${observed.n}　${t('估算與實測平均相差','Mean absolute difference')} ${minute(number(observed.avg))}</p>`:''}
 ${actions.map(q=>`<div class="keep"><div>${q}</div><div class="line"></div></div>`).join('')}
 <small>${t('按 2026 年 12 月 7 至 13 日歷史車速、班次及教學假設估算，並非即時路線。表內已隱去地點。','Estimates use traffic from 7–13 Dec 2026, schedules and assumptions. No locations included. For learning only.')}</small></div>`,
  '#paper .hk-sheet{line-height:1.32;font-size:10.5pt}#paper .hk-sheet h1{border-bottom:2pt solid #116451;padding-bottom:2mm}#paper .hk-sheet h2{margin:2.6mm 0 1.5mm;font-size:13pt}.hk-sheet th{color:#125841}#paper .hk-sheet td,#paper .hk-sheet th{padding:.85mm 1.5mm;text-align:left}.hk-sheet small{display:block;color:#405064;margin-top:2.3mm}#paper .hk-sheet p{margin:1.3mm 0}.hk-sheet .line{margin-bottom:1.4mm}')
}

function forecast(c,g,s,study){
 const {t,e}=c,{name,minute,clock}=language(c,g)
 const {rows,stats}=compareDepartures(study.rows,study.mode)
 const maximum=Math.max(...rows.map(row=>row.r?.minutes||0))
 const earliest=Math.min(...rows.map(({at,r})=>r?at+r.minutes:Infinity))
 return `<h3>${t('早出門，會早多少到達？','How much sooner will you arrive?')}</h3>
  <p class="hk-help">${t('每個時段選最快的路線，暫不設預算或到校限時。','Fastest trip per departure, before applying the budget or deadline.')}</p>
  ${rows.map(({at,r})=>r?`<div class="hk-sample ${at===s.time?'now':''}">
  <b>${time(at)}</b><div><span>${e(name(r))}</span><i style="width:${100*r.minutes/maximum}%;background:${hue[r.kind]}"></i><small>${minute(r.minutes)} · ${dollars(r.fare)}</small></div>
  <div><b>${clock(at+r.minutes)}</b><small>${at+r.minutes===earliest?t('最早到達','Earliest'):t('到達','Arrival')}</small></div></div>`:`<p class="hk-help">${time(at)} · ${t('沒有可比較的路線','No routes in this group')}</p>`).join('')}
  ${stats?`<div class="hk-averages">${[[t('平均值','Mean'),stats.avg],[t('中位數','Median'),stats.median],[t('極差','Range'),stats.span]].map(([label,n])=>`<div>${label}<b>${minute(number(n))}</b></div>`).join('')}</div>
  <p class="hk-help">${t('按 '+stats.n+' 次最快方案的全程時間計算。各次的路線可能不同。','Based on '+stats.n+' fastest predicted durations. Routes can differ.')}</p>`:''}`
}
function schoolResults(c,g,s,study){
 const {t,e,b}=c,{name,minute}=language(c,g)
 const {plan,margin}=criteria(s,study)
 const {best,deadline,rows}=plan
 const lead=best?t('三個時段中最遲可選 ','Latest of these three departures · ')+time(best.at):t('三個時段都沒有符合條件的方案。','No match at these three departures.')
 const description=t('每個時段列出達標而最便宜的方案。','Cheapest qualifying trip per departure.')
 return `<p class="hk-target">${t('目標到校 ','Arrive by ')}<strong>${time(deadline)}</strong> · ${t('已預留 ','Margin ')}${minute(margin)}</p>
 <p class="hk-help">${description}</p>
 ${rows.map(row=>{
  const {at,r,arrival,slack}=row
  return `<div class="hk-result ${at===best?.at?'chosen':''}"><b>${time(at)}</b>${r?`<div>${e(name(r))} · ${dollars(r.fare)}<span>${t('到達 ','Arrive ')}${time(arrival)} · ${slack?t('比目標早 ','Spare ')+minute(slack):t('剛好達標','Exactly on target')}</span></div>`:`<div>${problem(t,row)}</div>`}</div>`
 }).join('')}
 <p class="hk-verdict">${lead}</p>
 ${best?b('hk-use',ico('map',18)+t('套用出發時間及查看行程','Use this departure and view trip'),'light',best.at):`<p class="hk-help">${t('試試提早出門、調整預算或更改比較方式。','Try an earlier start, a different budget or another set of modes.')}</p>`}`
}
function observations(c,g,s,current){
 const {t,e,b,icon}=c
 const {name,minute,day,kind}=language(c,g)
 const records=s.records
 const measured=records.filter(r=>r.real!==null)
 const errors=moments(measured.map(q=>Math.abs(q.real-q.min)))
 return `<div class="hk-real">
  <div class="hk-label">${t('實測 · 地圖所選路線','Observe the selected map trip')}</div>
  <h3>${e(name(current))}</h3>
  <p class="hk-help">${day(s.day)} · ${time(s.time)} · ${t('預計 ','Estimate ')}<b>${minute(current.minutes)}</b> · ${dollars(current.fare)}</p>
  <label>${t('實際全程需時（分鐘）','Observed door-to-door time (min)')}<input id="hk-actual" type="number" min="1" max="999" step="1" placeholder="${t('輸入 1 至 999 的整數','Whole minutes, 1–999')}" inputmode="numeric"></label>
  <p class="hk-help">${t('請在成人陪同下觀察日常行程。停定後才記錄。','Observe a familiar trip with an adult. Record when stationary.')}</p>
  ${b('hk-add',icon('plus')+t('加入實測','Add observation'),'light','',c.off(records.length>=30))}
  <small aria-live="polite" id="hk-error"></small>
  ${errors?`<div class="hk-error-rate">${t('平均相差','Mean absolute difference')} <b>${minute(number(errors.avg))}</b> · ${records.length} / 30</div>`:''}
  ${records.length?`<div class="hk-log">${records.map((q,i)=>`<div>${symbol(q.mode,17)}<span>${day(q.day)} ${time(q.time)}　${kind(q.mode)}<small>${t('估算 ','Model ')}${q.min} · ${t('實測 ','Actual ')}${q.real===null?'—':minute(q.real)}</small></span>${b('hk-remove',icon('trash'),'flat',i,`aria-label="${t('刪除第 '+(i+1)+' 次實測','Remove observation '+(i+1))}"`)}</div>`).reverse().join('')}</div>
  ${b('hk-csv',icon('save')+t('下載實測表（無地點）','CSV without locations'),'')}`:''}
 </div>`
}
export function showStudy(c,g,s,current,study,openSchool=false){
 const {t,b,icon,show,dialog}=c
 const {minute,day,legend}=language(c,g)
 const {by,budget,mode,margin}=criteria(s,study)
 study.mode=mode
 const option=(value,label,active)=>`<option value="${value}" ${active?'selected':''}>${label}</option>`
 const setup=`<div class="hk-study-head">
   <div class="hk-label">${day(s.day)} · ${legend(s)}<small>${t('適用於時段比較及到校試算','For time and bell comparisons')}</small></div>
   <label><span>${t('比較方式','Compare')}</span><select id="hk-modes">${['public','all'].map(k=>option(k,scopeTitle(t,k),k===mode)).join('')}</select></label>
  </div>`
 const bell=`<details class="hk-bell" ${openSchool||study.expanded?'open':''}><summary>${t('上課鈴響前能到校嗎？','Can I make the bell?')}</summary>
   <div class="hk-two">
    <label>${t('上課時間','Bell time')}<input type="time" id="hk-bell" value="${time(by)}" required></label>
    <label>${t('提早到校','Arrive early by')}<select id="hk-margin">${[0,5,10].map(n=>option(n,minute(n),margin===n)).join('')}</select></label>
   </div>
   <label class="hk-cash">${t('全組預算（港元）','Group budget (HKD)')}<input type="number" min="0" max="9999" step=".1" inputmode="decimal" id="hk-money" value="${budget/10}" required></label>
   <div class="hk-bell-text" aria-live="polite"></div>
  </details>`
 const samples=`<div class="hk-forecast"><div class="hk-samples">${forecast(c,g,s,study)}</div>
  <div class="hk-row">${b('hk-print',icon('print')+t('列印比較表','Print sheet'),'primary')}<small>${t('不顯示地點','No locations')}</small></div>
  <small class="hk-invalid" hidden>${t('請先檢查上課時間及預算。','Check the bell time and budget before printing.')}</small>
 </div>`
 show(t('時間實驗室','Time lab'),`<section class="hk-lab">${setup}${bell}${samples}${observations(c,g,s,current)}</section>`,{wide:true})
 const q=selector=>dialog.querySelector(selector)
 const details=q('.hk-bell'),clock=q('#hk-bell'),cash=q('#hk-money'),modes=q('#hk-modes'),early=q('#hk-margin')
 study.expanded=details.open
 details.addEventListener('toggle',()=>{study.expanded=details.open})
 function evaluate(){
  const note=q('.hk-bell-text'),print=q('[data-a="hk-print"]')
  const [h,m]=clock.value.split(':').map(Number)
  const validTime=clock.validity.valid&&60*h+m>=+early.value
  print.disabled=!validTime||!cash.validity.valid
  clock.setAttribute('aria-invalid',String(!validTime))
  cash.setAttribute('aria-invalid',String(!cash.validity.valid))
  q('.hk-invalid').hidden=!print.disabled
  if(print.disabled){
   note.textContent=!validTime?t('請輸入當日時間，預留的時間須在同一天內。','Enter a bell time with room for the margin on the same day.'):t('請輸入 0 至 9,999 元，最多一位小數。','Enter $0–9,999 with at most one decimal place.')
   return
  }
  study.cash=cash.valueAsNumber;study.by=clock.value;study.margin=+early.value
  note.innerHTML=schoolResults(c,g,s,study)
 }
 modes.addEventListener('change',()=>{
  study.mode=modes.value
  q('.hk-samples').innerHTML=forecast(c,g,s,study)
  evaluate()
 })
 for(const input of [clock,cash])input.addEventListener('input',evaluate)
 early.addEventListener('change',evaluate)
 evaluate()
}
export function downloadData(c,g,s){
 const {t}=c,{kind,day}=language(c,g)
 const headers=[t('星期','Day'),t('出發','Departure'),t('方式','Mode'),t('估算分鐘','Estimated minutes'),t('實測分鐘','Observed minutes'),t('相差分鐘','Difference in minutes'),t('總費用（港元）','Total HKD')]
 const csv=[headers,...s.records.map(r=>[day(r.day),time(r.time),kind(r.mode),r.min,r.real,r.real===null?'':r.real-r.min,r.fare/10])].map(row=>row.join(',')).join('\r\n')
 c.download('DD365-010-observations.csv','\ufeff'+csv,'text/csv;charset=utf-8')
}
export function preferredTrip(s,study){
 return criteria(s,study).plan.best
}
