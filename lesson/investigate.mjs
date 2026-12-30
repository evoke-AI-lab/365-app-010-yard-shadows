import {journeyWords} from '../lib/i18n.ts'
import {calculate,days,money,rank,settings,stamp,tradeoff} from './profile.mjs'
import {appendEvidence,costParts,ferryBreakdown,decision,distributions,planRows,proposedPlan} from './journey.mjs'
import {paint,shortName} from './scene.mjs'

const marker={ok:'✓',late:'×',over:'$',both:'×$',missing:'—'}

export function investigations(c,{name,minute,short,goal,choose}){
 const {t,b,on,off,en,art,icon,get,idx,set,show,close,say,dialog,area}=c
 let hideNotice
 function notify(short,full){
  const line=area.querySelector('.tr-status')
  if(!line){say(full);return}
  clearTimeout(hideNotice)
  line.hidden=false;line.textContent=short
  hideNotice=setTimeout(()=>{line.hidden=true},2800)
 }
 const w=(key,v={})=>journeyWords[key][en()?'en':'zh-HK'].replace(/\{(\w+)\}/g,(_,id)=>v[id])
 const dayName=d=>t(...days[d])
 const span=school=>w(school?'schoolDays':'allDays')
 const button=()=>b('attend',art('clock',t('趕得及嗎？','On time?')),'light')
 const target=p=>stamp(p.bell-p.early)
 const equation=p=>p.early?w('planEquation',{bell:stamp(p.bell),early:minute(p.early),target:target(p)}):w('by')+' '+target(p)
 const heading=s=>w('planRange',{period:span(s.plan.school),title:equation(s.plan),limit:s.plan.capped?w('planCap')+' '+money(s.budget*100):w('unlimited')})
 const gap=d=>d.at===null?w('noData'):[w(d.margin<0?'late':'spare',{min:minute(Math.abs(d.margin))}),
  d.left===null?'':w(d.left<0?'over':'left',{cash:money(Math.abs(d.left))})].filter(Boolean).join(' · ')
 const anchor=(sel)=>{
  const node=area.querySelector(sel)
  node?.focus({preventScroll:true})
  node?.scrollIntoView({block:'center',behavior:'instant'})
 }
 function compare(rs){
  const {fast,cheap,diff,saved}=tradeoff(rs)
  if(fast.id===cheap.id)return t(name(fast.id)+' 同時達到最快及最省錢。',name(fast.id)+' is both fastest and cheapest.')
  return t('最省錢的是 '+name(cheap.id)+'。改選 '+name(fast.id)+'，多付 '+money(diff)+'，可快約 '+minute(saved)+'。','Cheapest is '+name(cheap.id)+'. Taking '+name(fast.id)+' instead costs '+money(diff)+' more and saves about '+minute(saved)+'.')
 }

 // Every change in the dialog is a trial until a pupil deliberately applies it.
 let draft,rows,route=0
 function planReport(){
  rows=planRows(draft,idx())
  return `<div class="tr-equation"><strong>${equation(draft.plan)}</strong><span>${draft.plan.capped?w('planCap')+' '+money(draft.budget*100):w('unlimited')}</span></div>
   <div class="tr-plan-switch" role="group" aria-label="${w('route')}">${rows.map((r,j)=>b('plan-route',`<b>${shortName(r.id,t)}</b><strong>${r.succeeded} / ${r.days.length}</strong>`,'',j,on(j===route)+` style="--route:${paint[r.id]}"`)).join('')}</div>
   <p class="tip">${w('arrivalLegend')}</p>
   ${rows.map((r,j)=>`<div class="tr-factor" style="--route:${paint[r.id]}" ${route===j?'':'hidden'}>
    <div class="row"><b>${name(r.id)}</b><strong class="push">${r.succeeded} / ${r.days.length} ${w('met')}</strong></div>
    <div class="tr-dots${r.days.length===5?' five':''}" style="--days:${r.days.length}">${r.days.map(d=>`<span class="${d.success?'ok':'late'}">
     <b>${marker[d.status]} ${dayName(d.day)}</b><span>${d.at===null?'—':stamp(d.at)}</span>
     <small>${d.at===null?'—':w(d.margin<0?'late':'spare',{min:minute(Math.abs(d.margin))})}</small>
     ${d.left===null?'':`<small>${w(d.left<0?'over':'left',{cash:money(Math.abs(d.left))})}</small>`}</span>`).join('')}</div>
    ${r.latest===null?`<p>${w('noStart')}</p>`:`<div class="row"><p class="stretch">${w('latestLabel')} <b>${stamp(r.latest)}</b></p>
     ${r.latest===draft.time?`<span class="tip">${w('sameStart')}</span>`:b('plan-try',w('latest',{time:stamp(r.latest)}),'light',r.id,`aria-label="${name(r.id)} · ${w('latest',{time:stamp(r.latest)})}"`)}</div>`}
   </div>`).join('')}`
 }
 function attend(){
  const s=get(),p={...proposedPlan(s)}
  draft={...s,plan:p};route=0
  const control=(k,key,v,min,max,step,label)=>`<label class="tr-knob"><span>${w(key)}</span><output>${label}</output>
   <input type="range" data-plan="${k}" ${k==='bell'?'data-allow':''} min="${min}" max="${max}" step="${step}" value="${v}" aria-valuetext="${label}"></label>`
  show(w('bellTitle'),`<div class="tr-planner"><div class="flow tr-plan-left">
   <div class="row"><div class="stretch"><h3>${short(s,idx())}</h3><p class="tip">${w('planning',{time:stamp(s.time)})}</p></div>
    <div class="seg">${[false,true].map(a=>b('school',span(a),'',+a,on(p.school===a))).join('')}</div></div>
   <div class="tr-plan-controls">${control('bell','bell',p.bell,465,1260,5,stamp(p.bell))}${control('early','early',p.early,0,30,5,minute(p.early))}</div>
   <div class="tr-plan-controls tr-cap-controls"><label class="row"><input type="checkbox" data-plan="capped" ${p.capped?'checked':''}>${w('budget')}</label>
    <div id="tr-cap" ${p.capped?'':'hidden'}>${control('budget','planCap',s.budget,0,200,1,money(s.budget*100))}</div></div>
   <div class="row">${b('plan-save',w('planSave'),'primary stretch')}${s.plan?b('plan-remove',w('planRemove'),'flat'):''}</div>
   <p class="tip" id="tr-shared" ${p.capped?'':'hidden'}>${w('planRace')}</p>
   </div><div class="flow tr-plan-right">
   <div class="flow" id="tr-plan" aria-live="polite">${planReport()}</div>
   <p class="tip">${w('arrivalLimit')}</p></div></div>`,{wide:true})
 }
 function replan(){
  dialog.querySelector('#tr-plan').innerHTML=planReport()
 }
 function updatePlan(el){
  const k=el.dataset.plan
  if(k==='capped'){
   draft.plan.capped=el.checked
   for(const n of dialog.querySelectorAll('#tr-cap,#tr-shared'))n.hidden=!el.checked
   if(!el.checked){
    draft.budget=get().budget
    const input=dialog.querySelector('[data-plan=budget]')
    input.value=draft.budget
    input.setAttribute('aria-valuetext',money(draft.budget*100))
    input.parentNode.querySelector('output').textContent=money(draft.budget*100)
   }
  }else{
   if(k==='budget')draft.budget=+el.value
   else draft.plan[k]=+el.value
   const text=k==='budget'?money(draft.budget*100):k==='bell'?stamp(draft.plan.bell):minute(draft.plan.early)
   el.parentNode.querySelector('output').textContent=text
   el.setAttribute('aria-valuetext',text)
  }
  replan()
 }
 function commit(id){
  const s=get(),time=id?rows.find(r=>r.id===id)?.latest:s.time
  if(time==null)return
  const redo=time!==s.time||(s.goal==='budget'&&draft.budget!==s.budget)
  close()
  if(redo)choose({time,plan:draft.plan,budget:draft.budget})
  else set({...s,plan:draft.plan,budget:draft.budget})
  notify(redo?t('出發時間改為 ','New start ')+stamp(time):t('已保留到達目標','Arrival target saved'),redo?w('planTried',{time:stamp(time)}):w('planSaved'))
  anchor(redo?'[data-a=bet]':'.tr-pin')
 }
 function pin(s,i){
  if(!s.plan)return ''
  const text=heading(s),limit=s.plan.school&&s.day>=5?w('dayExcluded'):''
  return `<section tabindex="-1" class="tr-pin">
   ${b('plan-edit',icon('flag',16)+`<span>${stamp(s.plan.bell)}${s.plan.early?' → '+target(s.plan):''}</span>`,'light','',`title="${text}" aria-label="${w('planEdit')} · ${text} ${limit}"`)}
   ${limit?`<small>${t('週末另計','Weekend excluded')}</small>`:''}
  </section>`
 }
 function record(s,i){
  return s.plan?w('bellScope')+' · '+heading(s)+' · '+planRows(s,i).map(r=>name(r.id)+' '+r.succeeded+'/'+r.days.length).join(' / '):''
 }
 function arrival(s,r){
  if(!s.plan)return ''
  const d=decision(s,r)
  return `<span class="tr-margin ${d.status==='ok'?'met':'miss'}">${marker[d.status]} ${t('週','')}${dayName(s.day)} ${stamp(d.at)} · ${gap(d)}</span>`
 }

 // Change exactly one input. Do not mutate the completed race or add guesses during a drag.
 const trialKeys=['wait','speed','petrol']
 const trialLabel=(v,i)=>i===0?minute(v):i===1?v+' km/h':money(v*10)+'/km'
 function trialReport(s,i){
  const rs=calculate(s,i)
  const ship=i===0?ferryBreakdown(rs.find(r=>r.id==='ship')):[]
  const legend=[ship.map(p=>p.key),['walkKey','otherTime'],['toll','running','parking']][i]
  const all=(i===0?rs.filter(r=>r.id==='ship'):rs).map(r=>{
   const walk=r.parts.filter(p=>p.src==='land').reduce((n,p)=>n+p.minutes,0)
   const split=i===2?Object.values(costParts(r)):i===1?[walk,r.minutes-walk]:ship.map(p=>p.minutes)
   return {r,split,value:i===2?r.total:r.minutes}
  })
  const fmt=i===2?money:minute
  const max=Math.max(1,...all.map(q=>q.value))
  const result=rank(rs,s.goal,s.budget).map(q=>name(q.id)).join(' / ')||name('none')
  return `<div class="tr-partkey">${legend.map((key,j)=>`<span><i class="seg${j}"></i>${w(key)}</span>`).join('')}</div>
   ${all.map(({r,split,value})=>`<div class="tr-stack"><div class="tr-stack-head"><b>${shortName(r.id,t)}</b>
    <span>${split.map(fmt).join(' + ')} ${i===2?'=':'≈'} <strong>${fmt(value)}</strong></span></div>
    <div class="tr-stack-bar" aria-hidden="true">${split.map((n,j)=>`<i class="seg${j}" data-piece="${legend[j]}" style="width:${100*n/max}%"></i>`).join('')}</div>
    ${r.car?`<small>${t('路牌 ','Sign ')}${r.src.min} → ${minute(r.minutes)} · ${t('收費 ','Toll ')}${stamp(r.when)}${r.src.boundary?t(' · 沿用最後路牌紀錄',' · Last sign reading held'):''}${s.goal==='budget'?' · '+w(r.total>s.budget*100?'over':'left',{cash:money(Math.abs(s.budget*100-r.total))}):''}</small>`:''}</div>`).join('')}
   <div class="tr-trial-result">${w('trialWinner',{goal:goal(s),result})}</div>`
 }
 function trialControl(s,i){
  const key=trialKeys[i],[low,high]=settings[key],v=s[key]
  const text=w(['extraWait','speed','runningRate'][i])
  return `<div class="tr-trial">
    ${b('pane',t('試算','What if?')+icon('next',15),'light','trial',on(false))}
    <label class="tr-knob"><span>${text}</span><output>${trialLabel(v,i)}</output>
     <input type="range" data-trial="${key}" min="${low}" max="${high}" step="${i===1?0.1:1}" value="${v}" aria-valuetext="${trialLabel(v,i)}"></label>
   </div>`
 }
 function trial(s,i,back){
  const original=s[trialKeys[i]]
  return `<section class="tr-stacks" data-screen="trial" hidden>
   <div class="tr-find"><h2 tabindex="-1">${w(['compareWait','compareWalk','compareCar'][i])}</h2>${back}</div>
   <p class="tip tr-original">${w('original')} · ${trialLabel(original,i)} · ${w('scratch')}</p>
   <div id="tr-preview" aria-live="polite">${trialReport(s,i)}</div>
   <p class="tip tr-units">${w(i===2?'wholeCar':'paceDelta')}</p>
   ${b('retest',w('keepTry'),'primary full','','disabled')}
  </section>`
 }
 function updateTrial(el){
  const k=el.dataset.trial,s=get(),i=idx(),v=+el.value
  const label=trialLabel(v,i)
  el.setAttribute('aria-valuetext',label)
  el.parentNode.querySelector('output').textContent=label
  area.querySelector('[data-a=retest]').disabled=s[k]===v
  area.querySelector('#tr-preview').innerHTML=trialReport({...s,[k]:v},i)
 }

 // The question is about variability. Wins always follow the current race rule instead.
 let key='minutes',school=false,analysis=null,evidence=''
 const raw=n=>n===null?'—':key==='total'?Number((n/100).toFixed(2)):Number(n.toFixed(2))
 const fmt=n=>key==='total'?money(Math.round(n)):raw(n)+' '+w('timeUnit')
 const scope=s=>dialog.querySelector('#tr-week')?{key,school}:s.study??{key:s.goal==='price'?'total':'minutes',school:s.plan?.school??false}
 const metric=()=>w(key==='total'?'amount':'timing')
 function chart({week,rows}){
  const max=Math.max(1,...rows.map(q=>q.stats?.max||0))
  const x=d=>64+d*554/(week.length-1),y=n=>176-150*n/max
  const lines=rows.map(({id,points},j)=>{
   const available=points.filter(p=>p.value!==null)
   const path=available.map(p=>[x(p.day),y(p.value)].join(',')).join(' ')
   const patterns=['none','10 4','3 4','16 3 3 3']
   return `<g data-series="${id}" stroke="${paint[id]}">${available.length===week.length?`<polyline fill="none" stroke-width="4" stroke-dasharray="${patterns[j]}" points="${path}"/>`:''}
    ${available.map(p=>`<circle cx="${x(p.day)}" cy="${y(p.value)}" r="5" stroke-width="2.5" fill="white"><title>${name(id)} · ${dayName(p.day)} · ${fmt(p.value)}</title></circle>`).join('')}</g>`
  }).join('')
  return `<figure class="tr-statplot"><svg viewBox="0 0 660 220" role="img" aria-label="${metric()} · ${w('allNumbers')}">
   ${[0,.5,1].map(z=>`<line x1="60" x2="628" y1="${y(max*z)}" y2="${y(max*z)}" stroke="#c6d3d3"/><text x="53" y="${y(max*z)+6}" text-anchor="end">${+(key==='total'?max*z/100:max*z).toFixed(1)}</text>`).join('')}
   ${week.map(({day})=>`<text x="${x(day)}" y="206" text-anchor="middle">${dayName(day)}</text>`).join('')}${lines}</svg>
   <figcaption>${metric()} · ${w(key==='total'?'costUnit':'timeUnit')}</figcaption></figure>`
 }
 function stats(){
  const s=get()
  const selected=scope(s)
  key=selected.key
  school=selected.school
  show(w('weekly'),`<div class="flow tr-inquiry">
   <div class="row tr-week-tabs"><h3 class="stretch">${short(s,idx())}</h3>
    <div class="seg">${['minutes','total'].map((k,j)=>b('metric',w(j?'amount':'timing'),'',k,on(k===key))).join('')}</div>
    <div class="seg">${[false,true].map(a=>b('period',span(a),'',+a,on(school===a))).join('')}</div>
   </div>
   <div id="tr-week" class="flow"></div>
   <div class="row tr-study-tools"><p class="tip stretch">${w('weekLimit')}</p>${button()}${b('csv',art('save',w('csv')))}${b('paper',art('print',w('print')))}</div>
  </div>`,{wide:true})
  refresh()
 }
 function refresh(){
  const s=get()
  analysis=distributions(s,idx(),key,school)
  evidence=''
  dialog.querySelector('[data-a=csv] span').textContent=w(school?'weekdayCsv':'csv')
  const {week,rows}=analysis
  const selected=dialog.querySelectorAll('[data-a=period],[data-a=metric]')
  for(const n of selected)n.setAttribute('aria-pressed',String(n.dataset.a==='period'?Boolean(+n.dataset.v)===school:n.dataset.v===key))
  dialog.querySelector('#tr-week').innerHTML=`<div class="flow tr-question-plot"><p class="tip">${w('sameDepart',{time:stamp(s.time),end:school?11:13})}</p>
   ${chart(analysis)}
   <div><h3>${w('whichSteady')}</h3><p class="tip">${w('steadyHint')}</p></div>
   <div class="tr-predict">${rows.map(({id,stats},j)=>b('spread',`<i class="sample${j}" aria-hidden="true"></i>${name(id)}`,'',id,`style="--route:${paint[id]}" ${on(false)} ${off(stats?.n!==week.length)}`)).join('')}</div>
   </div><div class="tr-evidence">
    <div class="tr-explain-range">${icon('table',32)}<strong>${w('range')}</strong><p>${t('最大值 − 最小值','Maximum − minimum')}</p>
    <span>${t('選擇路線，即可查看排序和計算。','Choose a route to see its sorted values and calculations.')}</span></div>
    <div id="tr-proof" aria-live="polite" hidden></div>
   </div>
   <details class="tr-data"><summary>${w('allNumbers')}</summary>
   <div class="tr-scroll" tabindex="0" role="region" aria-label="${w('allNumbers')}"><table><thead><tr><th>${w('route')}</th>${week.map(d=>'<th>'+dayName(d.day)+'</th>').join('')}<th>${w('mean')}</th><th>${w('median')}</th><th>${w('range')}</th><th>${w('winners')}</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><th style="color:${paint[r.id]}">${name(r.id)}</th>${r.points.map(x=>'<td>'+raw(x.value)+'</td>').join('')}${['mean','median','range'].map(k=>'<td>'+(r.stats?fmt(r.stats[k]):'—')+'</td>').join('')}<td>${r.wins}/${week.length}</td></tr>`).join('')}</tbody></table></div>
   <p class="tip">${w('winsBy',{goal:goal(s)})}</p></details>`
 }
 function prove(id){
  const {rows,steady}=analysis,r=rows.find(x=>x.id===id)
  if(!r?.stats||!steady.length)return
  const {stats:m,sorted}=r,s=get(),middle=(m.n-1)/2
  const best=rows.find(q=>q.id===steady[0]).stats.range
  for(const n of dialog.querySelectorAll('[data-a=spread]'))n.setAttribute('aria-pressed',String(n.dataset.v===id))
  const plot=dialog.querySelector('.tr-statplot svg')
  for(const n of plot.querySelectorAll('[data-series]')){
   const active=n.dataset.series===id
   n.setAttribute('opacity',active?'1':'.23')
   if(active)plot.append(n)
  }
  const proof=dialog.querySelector('#tr-proof')
  evidence=w('dataNote',{period:span(school),time:stamp(s.time),places:short(s,idx()),route:name(id),metric:metric(),median:fmt(m.median),range:fmt(m.range)})
  proof.hidden=false
  proof.innerHTML=`<div class="flow tr-proof" style="--route:${paint[id]}">
   <div><strong>${w(steady.includes(id)?'steadyRight':'steadyElse')}</strong> ${w('smallest',{names:steady.map(name).join(' / '),value:fmt(best)})}</div>
   <div><b>${name(id)} · ${w('ranked')}</b><p class="tip">${w('middle',{n:middle+1})}</p></div>
   <ol class="tr-sort${m.n===5?' five':''}" style="--days:${m.n}">${sorted.map((p,j)=>`<li class="${j===middle?'middle':''}"><span>${dayName(p.day)}</span><b>${raw(p.value)}</b></li>`).join('')}</ol>
   <div class="tr-calc"><span>${w('range')}　<b>${fmt(m.max)} − ${fmt(m.min)} ${key==='total'?'=':'≈'} ${fmt(m.range)}</b></span>
    <span>${w('median')}　<b>${fmt(m.median)}</b></span><span>${w('mean')}　<b>${fmt(m.mean*m.n)} ÷ ${m.n} ≈ ${fmt(m.mean)}</b></span></div>
   <div class="row">${b('note-evidence',w('addNote'),'primary')}<span class="tip stretch" role="status" id="tr-full"></span></div></div>`
  if(innerWidth<900&&proof.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom)proof.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function note(){
  if(!evidence)return
  const s=get(),text=appendEvidence(s.note,evidence)
  if(text===null){dialog.querySelector('#tr-full').textContent=w('noRoom');return}
  close()
  if(set({...s,note:text,study:{key,school}})){
   anchor('[data-idea]')
   area.querySelector('[data-idea]')?.setSelectionRange(text.length,text.length)
   notify(t('數據已加入筆記','Figures in notes'),w('noteAdded'))
  }
 }
 function action(op,v){
  if(op==='stats')stats()
  else if(op==='attend'||op==='plan-edit')attend()
  else if(op==='plan-route'){
   route=+v
   for(const btn of dialog.querySelectorAll('[data-a=plan-route]'))btn.setAttribute('aria-pressed',String(btn.dataset.v===v))
   for(const [j,panel] of dialog.querySelectorAll('.tr-factor').entries())panel.hidden=route!==j
  }
  else if(op==='school'){
   draft.plan.school=!!+v
   for(const n of dialog.querySelectorAll('[data-a=school]'))n.setAttribute('aria-pressed',String(n.dataset.v===v))
   replan()
  }else if(op==='plan-try'||op==='plan-save')commit(v)
  else if(op==='plan-remove'){
   const next=get()
   delete next.plan
   close();set(next);notify(t('已移除到達目標','Target removed'),w('planRemoved'))
   anchor(next.reveal?'[data-a=attend]':'[data-a=stats]')
  }else if(op==='metric'){key=v;refresh()}
  else if(op==='period'){school=!!+v;refresh()}
  else if(op==='spread')prove(v)
  else if(op==='note-evidence')note()
  else if(op==='retest'){
   const el=area.querySelector('[data-trial]')
   choose({[el.dataset.trial]:+el.value})
   anchor('[data-a=bet]')
  }else if(op==='back-map'&&!c.assigned)c.switchTo(3)
  else return false
  return true
 }
 function input(el){
  if(el.matches('[data-plan]'))updatePlan(el)
  if(el.matches('[data-trial]'))updateTrial(el)
 }
 return {w,button,action,input,compare,pin,trial,trialControl,arrival,record,scope,heading}
}
