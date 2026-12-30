import {bench,fitShell} from './workbench.mjs'
import {mapDesk} from './map-workbench.mjs'
import {learningView} from './levels.mjs'
import {paceLab} from './pace.mjs'
import {racePanel,createReplay,segments} from './timeline.mjs'
import {pairs,match,scenario} from './challenges.mjs'
import {createChart} from './layers.mjs'
import {investigations} from './investigate.mjs'
import {decision,costParts,distributions} from './journey.mjs'
import {verdict,splitDuration} from './race.mjs'
import {city,paint,vehicle,shortName} from './scene.mjs'
import {directWalk,itinerary,boardNames,alightNames,legacyPair} from './places.mjs'
import {labels,kinds,startsByGame,dests,days,lane,stamp,money,calculate,rank,statistics,fieldSet,series,play,checkLive,settings,initial,tickets} from './profile.mjs'
export function studio(c){
 fitShell(c.app)
 const {t,e,b,on,off,get,set,idx,tabs,show,close,icon,art,dialog,area,say,render}=c
 const L=a=>t(...a),name=id=>id==='none'?t('全部超出預算','All over budget'):L(labels[id])
 const weekday=d=>t('星期'+days[d][0],days[d][1]),date=d=>t('12月'+(7+d)+'日','Dec '+(7+d))+' '+weekday(d)
 const minute=x=>Number(x.toFixed(1))+t(' 分鐘',' min')
 const origin=(s,i)=>L(startsByGame[i][s.from])
 const dest=(s,i)=>L(dests[i][s.dest])
 const goals=()=>[t('最快','Fastest'),t('最省錢','Cheapest'),t('限額內最快','Within budget')]
 const keys=['time','price','budget'],short=(s,i)=>origin(s,i)+' → '+dest(s,i)
 const label=()=>[t('過海','Harbour'),t('上街','On foot'),t('三隧','Tunnels'),t('自選地圖','My map')]
 const pick=(key,title,options,value)=>`<label class="tr-select"><span>${title}</span><select data-tr="${key}">${options.map((v,i)=>`<option value="${i}" ${i===value?'selected':''}>${v}</option>`).join('')}</select></label>`
 const slider=(key,title,s,unit='',step=1)=>`<label class="tr-knob"><span>${title}</span><output>${s[key]}${unit}</output><input data-knob="${key}" data-unit="${unit}" min="${settings[key][0]}" max="${settings[key][1]}" step="${step}" value="${s[key]}" type="range"></label>`
 const wins=(s,i,rs=calculate(s,i))=>{const w=rank(rs,s.goal,s.budget);return w.length?w.map(v=>v.id):['none']}
 const read=(s,i)=>s.reveal?date(s.day)+' '+stamp(s.time)+' · '+short(s,i)+' · '+goals()[keys.indexOf(s.goal)]+' · '+wins(s,i).map(name).join(' / ')+' · '+calculate(s,i).map(x=>name(x.id)+' '+minute(x.minutes)+' '+money(x.total)).join(' / '):''
 let racing=false,live=null,abort=null,watch=0,layer=false,period='all'
 const party=s=>t((s.people-s.kids)+' 名成人'+(s.kids?'、'+s.kids+' 名小童':''),(s.people-s.kids)+(s.people-s.kids>1?' adults':' adult')+(s.kids?' + '+s.kids+(s.kids===1?' child':' children'):''))
 const bill=(s,id)=>{
  const x=tickets(s,id)
  return x?`<div class="tr-sum"><b>${t('成人','Adults')}</b> ${x.adults} × ${money(x.adult)} ${x.kids?' + <b>'+t('小童','Children')+'</b> '+x.kids+' × '+money(x.child):''} = <strong>${money(x.total)}</strong></div>`:''
 }
 function pairChange(i,k){
  const key=Object.keys(pairs[i][k].change)[0],a=scenario(i,k),z=scenario(i,k,true)
  const label={time:['出發','Start'],dest:['終點','Finish'],day:['日期','Day'],signals:['每次等燈','Per light'],
   kids:['小童人數','Children'],people:['全組人數','Group size'],budget:['全組預算','Budget'],traffic:['行車時間','Road time'],
   wait:['候船','Ferry wait'],railWait:['候車','Rail wait'],search:['泊車及步行','Park and walk']}
  const val=s=>{
   if(key==='time')return stamp(s.time)
   if(key==='dest')return dest(s,i)
   if(key==='day')return weekday(s.day)
   if(key==='signals')return s.signals+t(' 秒',' s')
   if(key==='traffic')return s.traffic+'%'
   if(key==='budget')return money(s.budget*100)
   if(key==='wait')return minute(calculate(s,i).find(r=>r.id==='ship').parts.find(q=>q.src==='wait').minutes)
   if(key==='railWait'||key==='search')return minute(s[key])
   return s[key]
  }
  return `<span class="tr-variable">${L(label[key])} <b>${val(a)}</b> → <b>${val(z)}</b></span>`
 }
 function deck(){
  const i=idx(),x=get(),current=match(x,i)
  const played=x.rounds.map(r=>match(r,i))
  show(t('兩次出發，相差甚麼？','Two trips, one change'),`<div class="flow tr-deck">
   <p>${t('先試 A，再猜 B。每題只改一項條件，看看首選會否改變。','Try A, then predict B. Change one setting and see if the winner changes.')}</p>
   ${pairs[i].map((q,k)=>{
    const progress=[0,1].map(phase=>played.some(r=>r&&r.k===k&&r.phase===phase))
    return b('pick-case',`<span class="tr-tag">${k+1}</span><span class="stretch"><b>${L(q.title)}</b>${pairChange(i,k)}</span>
     <span class="tr-badges">${progress.map((done,n)=>`<span class="${done?'done':''}">${done?'✓ ':''}${n?'B':'A'}</span>`).join('')}</span>`,'tr-deal tr-pair',k,current?.k===k?'aria-current="true"':'')
   }).join('')}<p class="tip">${t('✓ 表示已試。按最近 30 局計算。選題會由 A 開始，保留原有記錄。','✓ means tried in the last 30 rounds. Each pair opens at A. Records are kept.')}</p></div>`,{wide:true})
 }
 function contrast(s,i){
  const h=match(s,i)
  if(!h||!s.reveal||!h.phase)return ''
  const before=scenario(i,h.k),r1=calculate(before,i),r2=calculate(s,i)
  const a=wins(before,i,r1),z=wins(s,i,r2)
  const title=a.join()===z.join()?t('首選不變','Same winner'):t('首選改變了','Different result')
  const winner=ids=>ids.map(id=>id==='none'?name(id):shortName(id,t)).join(' / ')
  const cell=(r,w)=>`<td class="${w.includes(r.id)?'ok':''}">${w.includes(r.id)?'✓ ':''}${minute(r.minutes)}<br>${money(r.total)}</td>`
  return `<section class="tr-effect" data-screen="compare" hidden>
   <div class="tr-find"><h3 tabindex="-1">${title}</h3>${back()}</div>${pairChange(i,h.k)}
   <div class="tr-leads"><span><b>A</b>${winner(a)}</span>${icon('arrow')}<span><b>B</b>${winner(z)}</span></div>
   <table><tr><th scope="col">${t('路線','Route')}</th><th scope="col">A</th><th scope="col">B</th></tr>
   ${r1.map(r=>`<tr><th scope="row">${name(r.id)}</th>${cell(r,a)}${cell(r2.find(x=>x.id===r.id),z)}</tr>`).join('')}</table>
   <p class="tip">${t('✓ 表示符合本局目標。若全部超額，便沒有勝出的路線。','✓ Meets this goal. If all exceed the budget there is no winner.')}</p>
   <strong>${L(h.p.why)}</strong></section>`
 }
 const transport=createReplay(area,t),chart=createChart(area,t)
 const extra=investigations(c,{name,minute,short,choose,goal:s=>goals()[keys.indexOf(s.goal)]})
 const {w}=extra
 const desk=bench(c,{choose,party,w})
 const pace=paceLab(c,{field,choose})
 const back=()=>b('pane',icon('back',17)+t('結果','Results'),'light','result')
 function mapPanel(s,i,rs){
  const layerStats=rs.filter(r=>i===1?r.id==='foot':r.car).map(r=>`<b style="color:${paint[r.id]}">${shortName(r.id,t)} ${r.metres??directWalk(s).m} m</b>`).join('')
  const text=layer?t('全部路線','All routes'):i===1?t('步行路網','Walk map'):t('行車路網','Road map')
  const layers=b('layer',art('grid',text),'tr-layers','',on(layer)+` aria-label="${text}" title="${text}"`)
  const picked=!s.reveal&&rs.find(r=>r.id===s.bet)
  const clueHere=picked?`<span class="mx-compact-clue" aria-live="polite">${clue(s,i,picked)}</span>`:''
  const hints=`${clueHere}<span class="tr-map-key">${t('按「起」或「終」放大','Tap S or F to zoom')}<span> · ${i===2?t('地標附近道路','Roads near landmarks'):i===0?t('虛線示意航程及接駁','Ferry and links estimated'):t('虛線示意接駁','Dashed access links')}</span></span>
    <span class="tr-map-legend"><b>M</b> ${t('港鐵','Rail')} <i>◆</i> ${t('地標','Places')}</span>`
  const walk=i===1?b('pace',art('clock',s.speed+' km/h'),'tr-personal','',`aria-label="${t('量度步速','My walking pace')} · ${s.speed} km/h"`):''
  const tools=`<div class="tr-map-tools">
    ${desk.dateControl(s)}
    ${layer?`<div class="tr-distances">${layerStats}</div>`:s.reveal?racePanel(rs,t,b):`<label class="tr-slide"><span>07:45</span>${desk.range('data-time',s)}<span>19:30</span></label>`}
    ${!layer&&!s.reveal?walk:''}${layers}
   </div>`
  return `<div class="tr-left"><div class="tr-board">
   <div class="tr-ends">${desk.station(s,'from',racing)}${icon('arrow',21)}${desk.station(s,'dest',racing)}</div>
   <div class="tr-place">${city(t,i,s,rs,racing,layer)}</div>
   ${racing?'':tools}
   </div>
   ${racing?'':`<div class="tr-times tr-under"><span role="status" class="tr-status" hidden></span>
    ${layer?`<span>${i===1?t('地政總署行人路網距離','Lands Department walk distances'):t('只顯示私家車路線','Only car routes shown')} · ${t('教學估算','Modelled')}</span>`:hints}
    <strong>${party(s)}</strong>
    ${extra.pin(s,i)}
   </div>`}
  </div>`
 }
 function duration(seconds){
  const [m,z]=splitDuration(seconds)
  if(!m&&!z)return w('lessSecond')
  return [m?m+t(z?' 分':' 分鐘',' min'):'',z?z+t(' 秒',' s'):''].filter(Boolean).join(' ')
 }
 function explanation(s,rs){
  const describe=id=>idx()===2?shortName(id,t):name(id)
  const v=verdict(s,rs),lead=v.lead&&describe(v.lead.id),other=v.reference&&describe(v.reference.id)
  const cap=w('under',{lead,cash:money(v.room||0)})
  if(v.kind==='empty')return [name('none'),w('noFit',{cash:money(v.reference.total),gap:money(v.short)})]
  if(v.kind==='available')return [cap,'']
  if(v.kind==='over')return [w('myOver',{other,cash:money(v.short)}),cap]
  if(v.kind==='only')return [w('onlyFit',{lead}),w('groupRemaining',{cash:money(v.room)})]
  if(v.kind==='tie')return [w('draw',{names:v.wins.map(r=>describe(r.id)).join(' / ')}),w('detailHint')]
  const delta=duration(v.seconds),cash=money(Math.abs(v.cents))
  return s.goal==='price'?
   [w('cheaper',{lead,other,cash}),w(!v.seconds?'equalTime':v.seconds<0?'extraTime':'savingTime',{delta})]:
   [w('timeAhead',{lead,other,delta}),w(!v.cents?'equalCost':v.cents>0?'extraCost':'saving',{cash})]
 }
 function clue(s,i,r){
  if(r.id==='foot')return w('panelWalk',{dist:directWalk(s).m,n:directWalk(s).n})
  if(r.id==='bus'){
   const {j,start}=itinerary(s,i)
   return legacyPair(s,i)?w('panelBus'):L(boardNames[start-1])+' → '+L(alightNames[j])
  }
  if(r.id==='ship')return legacyPair(s,i)?w('panelBoat'):t('步行接駁兩岸碼頭','Walks at the piers')
  if(r.id==='rail')return w('panelRail')
  if(r.id==='train'){
   const {j}=itinerary(s,i)
   return legacyPair(s,i)?w(j?'panelTrain':'panelOneStop',{n:j+1}):t('尖沙咀 → ','Tsim Sha Tsui → ')+L(dests[1][j])
  }
  return w(i===2?'panelSign':'panelCar',{km:(r.metres/1000).toFixed(1),n:r.src.min})
 }
 function choice(s,i,rs){
  const h=match(s,i),win=wins(s,i,rs),correct=win.includes(s.bet)
  const compact=id=>id==='none'?name(id):shortName(id,t)
  if(racing)return `<section class="panel tr-roll tr-live flow">
    <div class="tr-stream"><span></span>${w('yourGuess')} · ${name(s.bet)}</div>
    <h1 tabindex="-1">${w('playAlong')}</h1>
    ${racePanel(rs,t,b,s.bet)}
   </section>`
  const order=r=>s.goal==='budget'&&r.total>s.budget*100?1:0
  const ordered=s.reveal?[...rs].sort((a,b)=>order(a)-order(b)||(s.goal==='price'?a.total-b.total:a.minutes-b.minutes)):rs
  const cue=h?`<div class="tr-cue" role="status"><i>${h.phase?'B':'A'}</i><span><b>${L(h.p.title)}</b>${L(h.phase?h.p.second:h.p.first)}</span></div>`:''
  const change=h?b('scenario',t(h.phase?'下一題':'再猜 B',h.phase?'Next pair':'Try B')+icon('arrow'),'primary stretch'):b('new',art('undo',t('改條件再猜','Change one thing')),'primary stretch')
  const maximum=Math.max(1,...rs.map(r=>s.goal==='price'?r.total:r.minutes))
  const rows=ordered.map(r=>{
   const id=r.id,v=s.goal==='price'?r.total:r.minutes,won=s.reveal&&win.includes(id)
   const status=s.reveal?`<span class="tr-values"><strong>${minute(r.minutes)}</strong>　${money(r.total)} ${s.goal==='budget'&&!s.plan?.capped?' · '+w(r.total>s.budget*100?'over':'groupRemaining',{cash:money(Math.abs(r.total-s.budget*100))}):''}</span>${extra.arrival(s,r)}<span class="tr-meter"><i style="width:${100*v/maximum}%"></i></span>`:`<small class="tr-clue">${clue(s,i,r)}</small>`
   const label=`<span class="tr-full-name">${name(id)}</span><span class="tr-short-name" aria-hidden="true">${compact(id)}</span>`
   return b(s.reveal?'inspect':'bet',`<span class="tr-car">${vehicle(id)}</span><span class="stretch"><span class="tr-caption">${label} ${won?`<em>${t('勝出','Winner')}</em>`:''}${s.reveal&&s.bet===id?`<em class="mine">${w('yourGuess')}</em>`:''}</span>${status}</span>${s.reveal?icon('next'):`<i class="tr-radio">${s.bet===id?icon('check',18):''}</i>`}`,'tr-option'+(won?' won':'')+(s.bet===id?' selected':''),id,`style="--track:${paint[id]}" ${s.reveal?'':on(id===s.bet)+' aria-label="'+name(id)+' · '+clue(s,i,r)+'"'}`)
  }).join('')
  const prompt=w(['aimFast','aimPrice','aimLimit'][keys.indexOf(s.goal)])
  const [main,detail]=s.reveal?explanation(s,rs):['','']
  const count=s.rounds.length===30?'30+':s.rounds.length+(s.reveal?0:1)
  const title=`<span class="tr-round label">${t('第 ','Round ')}${count}${t(' 局','')}</span>`
  const aim=`<div class="seg tr-objective" role="group" aria-label="${w('goalTitle')}">${goals().map((g,j)=>b('goal',g,'',keys[j],on(s.goal===keys[j]))).join('')}</div>
   ${s.goal==='budget'?slider('budget',t('全組預算','Group budget'),s,' HKD',1):''}`
  const picks=`<div class="tr-options" role="group" aria-label="${s.reveal?t('分段時間和費用','Trip breakdowns'):prompt}" style="--routes:${rs.length}">${rows}${s.goal==='budget'&&!s.reveal?b('bet',name('none'),'tr-none full','none',on(s.bet==='none')):''}</div>`
  if(!s.reveal)return `<section class="panel tr-roll tr-ready">
    <div class="tr-question"><h1 tabindex="-1">${prompt}</h1>${title}</div>
    ${aim}${cue}${picks}
    <p class="tip tr-how">${s.bet?w('journeyLine'):w('pickWhere')}</p>
    ${b('race',art('play',s.bet?w('raceNow',{pick:compact(s.bet)}):t('先選一條路線','Pick a route first')),'primary large full tr-process','',off(!s.bet))}
   </section>`
  const pair=h?.phase?b('pane',t('比較 A/B','A/B table'),'light tr-pair-open','compare',on(false)):''
  return `<section class="panel tr-roll tr-scored" data-panel="result">
   <div data-screen="result" class="tr-actual">
    <div class="tr-verdict ${correct?'hit':'miss'}" role="status">
     <h1 tabindex="-1">${icon(correct?'star':'flag',22)}${correct?t('猜中了！','You got it!'):w('yourResult')}</h1>
     ${b('goal-menu',(s.goal==='budget'?money(s.budget*100):goals()[keys.indexOf(s.goal)])+icon('down',15),'tr-objective tr-goal-menu','','aria-haspopup="dialog" aria-label="'+w('goalTitle')+' · '+goals()[keys.indexOf(s.goal)]+(s.goal==='budget'?' '+money(s.budget*100):'')+'"')}
     <strong>${main}</strong>${detail?`<p>${detail}</p>`:''}
    </div>${picks}
    <p class="tip tr-how">${w('detailHint')}</p>
   </div>
   ${contrast(s,i)}
   ${extra.trial(s,i,back())}
   <div class="tr-vary tr-process">${extra.button()}${pair}${change}</div>
  </section>`
 }
 function changeGoal(){
  const s=get()
  show(w('goalTitle'),`<div class="flow tr-rule">
   <div class="seg">${goals().map((g,j)=>b('choose-goal',g,'',keys[j],on(s.goal===keys[j]))).join('')}</div>
   <div id="tr-rule-limit" ${s.goal==='budget'?'':'hidden'}>${slider('budget',t('全組預算','Group budget'),s,' HKD',1)}</div>
   <p class="tip">${t('改動目標後再猜一次。上一局保留在記錄內。','A change starts a new prediction. The previous round stays in History.')}</p>
   ${b('apply-goal',t('套用目標','Apply goal'),'primary full')}
  </div>`,{focus:'[data-a=choose-goal][aria-pressed=true]'})
 }
 function historyPage(page=0){
  const s=get(),i=idx(),items=s.rounds.map((p,n)=>({p,n})).reverse(),max=Math.ceil(items.length/4)
  show(t('預測記錄 · 最近 30 局','Last 30 rounds'),`<div class="tr-log">
   ${items.slice(page*4,page*4+4).map(({p,n})=>`<div class="inset">
    <div class="row"><b class="stretch">${n+1} · ${short(p,i)}</b>${b('restore',t('重試','Retry'),'light',n)}</div>
    <p>${date(p.day)} ${stamp(p.time)} · ${goals()[keys.indexOf(p.goal)]} · ${t('我猜','Pick')} ${name(p.bet)}</p>
    <div class="tr-log-cost">${calculate(p,i).map(r=>`<span style="color:${paint[r.id]}">${wins(p,i).includes(r.id)?'✓ ':''}${shortName(r.id,t)} ${minute(r.minutes)} · ${money(r.total)}</span>`).join('')}</div>
    ${p.plan?`<small>${extra.heading(p)}</small>`:''}</div>`).join('')}
   ${max>1?`<div class="row">${b('history',icon('back')+t('較新','Newer'),'',page-1,off(!page))}<b>${page+1} / ${max}</b>${b('history',t('較舊','Older')+icon('next'),'',page+1,off(page+1===max))}</div>`:''}
  </div>`,{wide:true})
 }
 function setup(){
  const s=get(),i=idx(),m=t(' 分鐘',' min')
  show(t('改一項，再猜一次','Change a condition'),`<div class="flow" data-lab>
   <p class="tip">${t('每次只改一個條件，找出哪一項會改變結果。','Change one variable at a time to find out what matters.')}</p>
   ${slider('people',t('全組人數（包括小童）','Party size including children'),s)}
   <div id="tr-family" ${s.people===1?'hidden':''}>${slider('kids',t('其中小童（4 至 11 歲）','Of these, children 4–11'),s).replace('max="4"','max="'+(s.people-1)+'"')}</div>
   <p class="tip" id="tr-party" aria-live="polite">${party(s)}</p>
   ${i!==2?slider('speed',t('步速','Pace'),s,' km/h',.1)+slider('railWait',t('候車 · 港鐵','Rail wait'),s,m)+slider('wait',t('額外等候 · 巴士或渡輪','Extra bus or ferry wait'),s,m):''}
   ${slider('signals',t('每個燈位等候','Wait at each light'),s,t(' 秒',' s'),10)}
   ${slider('traffic',t('道路行車時間 · 原值為 100%','Road time · 100% = baseline'),s,'%',10)}
   ${i!==1?slider('park',t('泊車費','Parking'),s,' HKD')+slider('search',t('找車位及步行','Park and walk'),s,m)+slider('petrol',t('每公里行車成本','Cost per km'),s,t(' 角',' × $0.10')):''}
   <div class="row">${b('defaults',t('標準條件','Defaults'))}${b('apply',t('套用條件','Apply'),'primary push')}</div></div>`,{wide:true})
 }
 function inspect(id){
  const s=get(),i=idx(),rs=calculate(s,i),r=rs.find(a=>a.id===id)
  const source={irn:t('道路網＋估算','Road network + model'),land:t('路網＋估算','Network + model'),td:t('路牌×路況','Sign × factor'),toll:t('分時收費','Toll table'),mtr:t('票價＋估時','Fare + model'),bus:t('票價＋估時','Fare + model'),wait:t('班距＋估算','Headway + model'),ferry:t('公布資料','Published'),model:t('假設','Model')}
  const bars=r.parts.map((p,k)=>p.minutes?`<i style="flex:${p.minutes};background:${['#f0bd5a','#396ba9','#12987d','#b75030','#8371c3'][k%5]}"></i>`:'').join('')
  show(name(id),`<div class="tr-inspector"><div class="flow tr-part-list"><h3>${short(s,i)}</h3><div class="tr-total">${minute(r.minutes)} · ${money(r.total)} <small>${t('全組','group')}</small></div><div class="tr-parts">${bars}</div>
  ${r.parts.map(p=>`<div class="tr-part"><div>${t(p.zh,p.en)}<small>${source[p.src]}</small></div><strong>${p.minutes?minute(p.minutes):'—'}</strong><b>${money(p.cents)}</b></div>`).join('')}
  ${bill(s,id)}${extra.arrival(s,r)}</div><div class="flow tr-explain"><p class="tr-vs">${extra.compare(rs)}</p>
  <p class="tr-reason">${t('全組 '+s.people+' 人，平均每人約 ','Average per person, group of '+s.people+' · ')}${money(Math.round(r.total/s.people))} ${r.car?t('隧道費、行車及泊車按一輛車計。','One car pays toll, running and parking costs once.'):id==='foot'?t('步行不用付車費。','No fare on foot.'):t('車費按每名乘客的票價相加。','Add the individual fares.')}</p>
  <p class="tip">${r.car?t('路牌只量度一段行程。路牌原值及兩端的估計車程均乘以 '+s.traffic+'%。收費點假定在路牌路段時間約 65% 處。接駁路段以時速 30 公里及每個燈位等待 '+s.signals+' 秒估算。','Sign time and estimated road links use '+s.traffic+'%. Toll point at 65% of sign time. Road links at 30 km/h plus '+s.signals+' s per light.'):t('步行分鐘＝米數 ÷（每小時公里數 × 1,000）× 60，再加入等燈時間。列車及巴士行駛時間是教學假設。','Walking minutes = metres ÷ (km/h × 1,000) × 60, plus crossings. Rail and bus ride times are assumptions.')}</p>
  ${r.car?`<div class="inset">${t('道路模型長度 ','Modelled distance ')}${r.metres} m · ${t('路牌外的燈位 ','Lights outside sign segment ')}${r.lights}<br>${t('每公里行車成本 ','Cost per km ')}${money(s.petrol*10)} × ${r.metres/1000} km = ${money(r.parts.at(-1).cents)}</div>`:''}${b('methods',art('info',t('資料及假設','Data and assumptions')),'flat')}</div></div>`,{wide:true})
 }
 function graphCSV(){
  const s=get(),i=idx(),scope=extra.scope(s)
  const rows=[['HKT','origin','destination','route','minutes','total_HKD','group_size','sign','capture_time','sign_minutes','traffic_percent','goal','won','adults','children_4_to_11','budget_HKD','pace_kmh','signal_s','bus_ferry_extra_min','rail_wait_min','parking_HKD','park_walk_min','running_HKD_per_km',
   'toll_HKD','running_HKD','estimated_arrival_HKT','bell_HKT','early_min','in_plan_period','buffer_min','remaining_HKD','plan_status','sample_period','analyse','bell_period','plan_capped','last_sign_held']]
  for(const d of series(s,i).slice(0,scope.school?5:7))for(const r of d.r){
   const split=costParts(r),check=s.plan?decision(s,r):null,inPeriod=s.plan&&(!s.plan.school||d.day<5)
   rows.push(['2026-12-'+String(7+d.day).padStart(2,'0')+' '+stamp(s.time),origin(s,i),dest(s,i),r.id,r.minutes.toFixed(3),(r.total/100).toFixed(2),s.people,r.src?.location||'',r.src?stamp(r.src.at):'',r.src?.min||'',s.traffic,s.goal,+d.w.includes(r.id),s.people-s.kids,s.kids,s.budget,s.speed,s.signals,s.wait,s.railWait,s.park,s.search,s.petrol/10,
    split?(split.toll/100).toFixed(2):'',split?(split.running/100).toFixed(2):'',stamp(Math.ceil(s.time+r.minutes)),s.plan?stamp(s.plan.bell):'',
    s.plan?.early??'',s.plan?+inPeriod:'',check?.margin??'',check?.left!=null?(check.left/100).toFixed(2):'',inPeriod?check.status:'',scope.school?'Mon-Fri':'Mon-Sun',
    scope.key==='total'?'total_HKD':'minutes',s.plan?(s.plan.school?'Mon-Fri':'Mon-Sun'):'',s.plan?+s.plan.capped:'',r.src?+!!r.src.boundary:''])
  }
  c.download(scope.school?'010-mon-fri.csv':'010-week.csv','\ufeff'+rows.map(r=>r.join(',')).join('\r\n'),'text/csv;charset=utf-8')
 }

 const dataLinks=[
 ['行車時間牌與規格','Journey times','https://data.gov.hk/tc-data/dataset/hk-td-sm_8-journey-time-indicators-v2'],
 ['三隧收費','Tolls','https://www.td.gov.hk/tc/transport_in_hong_kong/tunnels_and_bridges_n/tvt/index_t.html'],
 ['道路網絡','Roads','https://data.gov.hk/en-data/dataset/hk-td-tis_15-road-network-v2'],
 ['行人路網','Walks','https://data.gov.hk/tc-data/dataset/hk-landsd-openmap-3d-pedestrian-network'],
 ['班次資料','GTFS','https://data.gov.hk/tc-data/dataset/hk-td-tis_11-pt-headway-en'],
 ['九巴小童票價','KMB child fare','https://www.kmb.hk/storage/friend_note.html'],
 ['渡輪','Ferry','https://www.td.gov.hk/tc/transport_in_hong_kong/public_transport/ferries/service_details/#i05'],
 ['鐵路走廊','Rail alignments','https://data.gov.hk/en-data/dataset/hk-landsd-openmap-b100k-topographic-map-of-hong-kong'],
 ['港鐵票價','Rail fares','https://data.gov.hk/tc-data/dataset/mtr-data-routes-fares-barrier-free-facilities']]
 function methods(section=0){
  const s=get(),i=idx()
  const labels=[t('公開資料','Open data'),t('地圖','Map'),t('假設','Estimates'),...(i===1?[]:[t('路牌','Signs')])]
  const panel=n=>`<section data-source="${n}" class="flow" ${section===n?'':'hidden'}>`
  show(t('哪些是實際資料？','What is measured?'),`<div class="flow tr-info">
  <div class="seg">${labels.map((text,n)=>b('method-page',text,'',n,on(section===n))).join('')}</div>
  ${panel(0)}
  <h3>${t('香港開放數據 · 2026 年 12 月','Open data · Dec 2026')}</h3><p>${t('資料包括地政總署行人路網計算的節點間距離、九巴 1 號班距及車費、港鐵成人及小童八達通票價、天星小輪班距及公布的航程、私家車隧道費和運輸署行車時間牌。','Derived walking distances, KMB 1 fares and headways, adult and child MTR Octopus fares, ferry intervals and crossing, private car tolls and Transport Department sign estimates.')}</p>
  <div class="row">${dataLinks.map(([z,a,url])=>`<a href="${url}" rel="noopener noreferrer" target="_blank">${t(z,a)} ↗</a>`).join('')}</div>
  <p>${t('小童例子統一採用 4 至 11 歲。九巴 1 號在本實驗三個上車站的成人票價均為 6.7 元，小童半價不足一角作一角計，即 3.4 元。小輪的小童票價平日 2.9 元、週末 3.9 元。','Examples use ages 4–11. KMB 1 from all three boarding stops is $6.70 per adult and $3.40 for a child, rounded up from half. Ferry child fares are $2.90 on weekdays and $3.90 at weekends.')}</p>
  </section>${panel(1)}<h3>${t('如何閱讀地圖？','How to read the map')}</h3>
  <p>${t('底圖按香港方格網繪製，海岸線及道路已簡化。車輛圖示按各段估算時間前進，重疊時用短線指向原位。隧道及高架道路在平面圖上可能與海面重疊。','The Hong Kong Grid map simplifies the coast and roads. Icons move by estimated stage time. A short line connects a displaced icon to its position. Tunnels and viaducts may overlap water in plan view.')}</p>
  ${i!==2?`<p>${t('虛線為示意接駁，車站中心和出入口並非同一點。鐵路沿地政總署 2020 年地形圖的概略走廊繪製，當時東鐵過海段仍在興建。','Dashed links join station centres, entrances and other nearby points. Rail follows generalised 2020 Lands Department alignments. The East Rail crossing was then under construction.')} ${i===0?t('小輪連接運輸署兩個碼頭位置，並非實際航跡。','The ferry line joins TD pier locations. It is not a recorded sailing.'):t('九巴 1 號按運輸署站間線段繪製。','KMB 1 follows TD stop-to-stop geometry.')}</p>`:''}
  <p>${t('按「起」或「終」查看附近。放大後，紅色 M 表示港鐵站，紫色菱形表示地標。街名沿道路排列，擠迫時只顯示部分名稱。','Press S or F to explore nearby. A red M marks an MTR station and a purple diamond a landmark. Street names follow roads. Some labels hide when space is tight.')}</p>
  </section>${panel(2)}<h3>${t('我們設定的模型','What we modelled')}</h3>
  <p>${[
   t('小輪經灣仔及尖沙咀碼頭，港鐵經會展、紅磡及尖東。地標至碼頭、車站及上落車處的步程另計，虛線包括估算的街道接駁。','The ferry links Wan Chai and Tsim Sha Tsui piers. Rail follows Exhibition Centre, Hung Hom and East Tsim Sha Tsui. Walks to piers, stations and car access points count separately. Dashed links include estimated connections.'),
   t('九巴 1 號按選定起點由尖沙咀碼頭、中間道或金巴利道上車。上車站後移，估計車程分別減少 3 或 5 分鐘。港鐵由尖沙咀站上車。抵達指定站後步行至地標，路線不一定最短。','KMB 1 boards at the pier, Middle Road or Kimberley Road. For the two later stops we subtract 3 or 5 ride minutes. Rail starts at Tsim Sha Tsui. Walk from each specified stop to the landmark. These routes may involve detours.'),
   t('地標代表附近道路接入點。先經九龍醫院附近或啟祥道的指定路牌，再過海。這是比較隧道的共同條件，路線可能繞行，並不表示當地可供上落客或泊車。','Landmarks represent nearby road points. All cars from the same start pass the same sign near Kowloon Hospital or on Kai Cheung Road. This comparison may involve detours. No parking or pickup access is implied.')
  ][i]}</p>
  <p>${t('私家車路線從運輸署道路網絡計算。以指定路口及隧道限制路徑，接駁路段按每小時 30 公里及每個燈位等候時間估算。未計所有行車限制，不可用作導航。','Car journeys use the TD road network through fixed points and crossings. Other links use 30 km/h plus delays at signals. Restrictions are incomplete. Do not navigate with this model.')}</p>
  <p>${t('車程、等候、泊車、步速、等燈次數、收費點位置及路牌以外的路段均含假設。巴士及小輪預計等半班距，再加額外等候。新增行程用抵達上車站或碼頭時的時段估算班距，原有車站題沿用出發時段。隧道費按估計通過時刻計算。未計其他優惠、固定養車成本或突發改道。','Ride times, waits, parking, pace, crossings, toll point and road links beyond the sign are assumptions. Bus and ferry waits use half a headway plus extra. New journeys use the interval at the stop or pier. The original station exercises use the departure slot. Tolls use the estimated crossing time. No discounts, ownership costs or sudden disruptions.')}</p>
  </section>${i!==1?`${panel(3)}<p>${t('所選日期取自 12 月 7 至 13 日。按到達路牌的時刻取最接近的牌面紀錄。超出資料時段則沿用最後紀錄。行車時間牌顯示前往不同隧道的估計時間，不能直接當作到達同一目的地的車程。','7–13 December: nearest reading on reaching the sign. Arrivals outside the archive use the final reading. Signs estimate journeys to different crossings, not to the common destination.')}</p>
  <div class="inset flow"><strong>${lane(s,i)} · ${i===0?t('告士打道近稅務大樓','Gloucester Road near Revenue Tower'):L(startsByGame[2][lane(s,i)==='K03'?0:1])}</strong>${(live?.site===lane(s,i))?liveTable(live):''}
  <p class="tip">${t('按下才連接政府公開網址，只讀取時間牌。沒有送出作品、地點或姓名。最新牌面另列，不會取代課堂數據。','An optional direct request to the public feed. No project, location or name sent. A new reading stays separate from the lesson.')}</p>
  ${b('live',t('讀取最新路牌','Check latest signs'),'light')}<span role="status" id="tr-live"></span></div></section>`:''}
  <p class="tip">${t('原始資料 © 香港特別行政區政府及相關營運商。只供學習。','Original data © HKSAR Government and relevant operators. For learning only.')}</p></div>`,{wide:true,done:()=>abort?.abort()})
 }
 function liveTable(data){
  return data.list.map(r=>`<div>${name(r.id)} <b>${r.min?minute(r.min):t('沒有數值','No reading')}</b> · ${e(r.stamp.replace('T',' '))} HKT</div>`).join('')
 }
 async function loadSign(el){
  abort=new AbortController()
  const task=abort,site=lane(get(),idx()),msg=dialog.querySelector('#tr-live')
  const timer=setTimeout(()=>task.abort(),9500)
  el.disabled=true;msg.textContent=t('正在讀取…','Checking…')
  try{
    const resp=await fetch('https://resource.data.one.gov.hk/td/jss/Journeytimev2.xml',{signal:task.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
    if(!resp.ok)throw Error()
    const xml=await resp.text()
    if(xml.length>400000||task.signal.aborted)throw Error()
    live={site,list:checkLive(xml,site)}
    if(el.isConnected)methods(3)
  }catch{msg.textContent=t('無法取得最新牌面。仍可用七天封存資料。','Latest signs unavailable. The archive still works.')}
  finally{clearTimeout(timer);el.disabled=false}
 }
 function field(saved=null){
  const s=get(),i=idx(),modes=kinds[i]
  const tags=[t('上午','Morning'),t('下午','Afternoon'),t('其他','Other')],obs=modes.flatMap(id=>fieldSet(s,id,period))
  const available=modes.filter(id=>obs.some(r=>r.route===id))
  const selected=available.includes(saved?.route)?saved.route:available[0]
  const pageTable=xs=>{
   const totals=Math.ceil(xs.length/3)
   return Array.from({length:totals},(_,n)=>`<div data-page="${n}" ${n?'hidden':''}>
     ${xs.slice().reverse().slice(3*n,3*n+3).map(x=>`<div class="row">${tags[['am','pm','other'].indexOf(x.tag)]}　${Math.floor(x.seconds/60)+t(' 分 ',' min ')+(x.seconds%60)+t(' 秒',' s')}${b('remove',t('刪除','Remove'),'flat push',x.index)}</div>`).join('')}
     ${totals>1?`<div class="row tr-pages">${b('record-page',icon('back'),'ico',n-1,off(!n)+' aria-label="'+t('上一頁','Previous page')+'"')}<span>${n+1} / ${totals}</span>${b('record-page',icon('next'),'ico',n+1,off(n+1>=totals)+' aria-label="'+t('下一頁','Next page')+'"')}</div>`:''}
    </div>`).join('')
  }
  show(t('我的實測簿','Field notebook'),`<div class="tr-field"><div class="flow tr-write-obs"><h3>${short(s,i)}</h3>
  ${i!==2?b('pace',`<span class="tr-car">${vehicle('foot')}</span><span class="stretch"><strong>${t('量度步速','My walking pace')}</strong><small>${t('在校內量一小段路，再放入模型。','Time a short walk, then try it in the model.')}</small></span>${icon('next')}`,'tr-deal tr-course'):''}
  <p class="tr-reason">${t('請在成人陪同下量度全程。停定後才操作，亦可輸入過往記錄。請勿在駕駛或步行時操作。','Measure the whole trip with an adult. Record only when stationary. Do not operate while walking or driving.')}</p>
  <div class="tr-form">${pick('route',t('方式','Route'),modes.map(name),saved?modes.indexOf(saved.route):0)}${pick('tag',t('時段','Period'),tags,Math.max(0,['am','pm','other'].indexOf(saved?.tag||period)))}</div>
  <div class="row"><label class="stretch">${t('分鐘','Minutes')}<input id="tr-min" type="number" step="1" min="0" max="360" placeholder="0"></label><label class="stretch">${t('秒','Seconds')}<input id="tr-sec" type="number" step="1" min="0" max="59" placeholder="0"></label>
  ${b('clock',art('clock',t('開始計時','Time it')))}</div>
  ${b('add',t('加入實測','Add measurement'),'primary full')}<span class="tip" id="watch-error" role="status">${saved?w('recorded',{route:name(saved.route)}):''}</span>
  ${obs.length?'<p class="tip">'+w('fieldLimit')+'</p>':''}
  <p class="tip">${t('只比較相同起訖點、方式和篩選時段的記錄。選「全部時段」時合併計算。每個任務最多 80 項。','Grouped by endpoints and mode, for the selected period. Up to 80 records per task in the work file.')}</p>
  </div><div class="tr-results flow"><div class="row"><h3 class="stretch">${t('同一起點及終點','Same origin and destination')} · ${obs.length}</h3>
  <label class="tr-period">${t('只看','Show')}<select id="tr-filter"><option value="all">${t('全部時段','All periods')}</option>${['am','pm','other'].map((v,i)=>`<option value="${v}" ${period===v?'selected':''}>${tags[i]}</option>`).join('')}</select></label></div>
  ${!available.length?`<div class="tr-placeholder">
   ${icon('table',32)}<h3>${period==='all'?t('還未有這段路的記錄','No trips recorded yet'):t('這個時段暫無記錄','No entries in this period')}</h3>
   <p>${t('加入兩次行程，比較平均值、中位數與極差。','Record two journeys to compare the mean, median and range.')}</p></div>`:''}
  ${available.length>1?`<div class="seg">${available.map(id=>b('record-mode',shortName(id,t),'',id,on(selected===id))).join('')}</div>`:''}
  ${available.map(id=>{const xs=obs.filter(x=>x.route===id),m=statistics(xs.map(x=>x.seconds/60))
  const estimate=calculate(s,i).find(r=>r.id===id)?.minutes
  const delta=m&&estimate!=null?Math.round((m.median-estimate)*60):null
  return !m?'':`<div class="inset flow" data-group="${id}" ${selected===id?'':'hidden'}><b>${name(id)} · n = ${m.n}</b>${t('平均 ','Mean ')}${minute(m.mean)} · ${t('中位數 ','Median ')}${minute(m.median)} · ${t('極差 ','Range ')}${minute(m.range)}<p>${t('對照目前模型 ','Current model ')}${estimate==null?'—':minute(estimate)}</p>
  ${delta===null?'':`<p class="tr-measured">${w(delta===0?'matches':delta<0?'faster':'slower',{delta:duration(delta)})} ${m.n<2?w('oneRecord'):''}</p>`}${pageTable(xs)}</div>`}).join('')}
  ${obs.length?b('field-csv',art('save',t('匯出這組實測 CSV','Export shown data CSV'))):''}
</div></div>`,{wide:true,done:()=>{clearInterval(watch);watch=0}})
 }
 function recordTime(el){
  if(watch){clearInterval(watch);watch=0;el.textContent=t('重新計時','Restart');return}
  const m=dialog.querySelector('#tr-min'),ss=dialog.querySelector('#tr-sec'),began=Date.now()
  const tick=()=>{const n=Math.floor((Date.now()-began)/1000);m.value=Math.floor(n/60);ss.value=n%60}
  tick();watch=setInterval(tick,200);el.textContent=t('停止計時','Stop')
 }
 function add(){
  const s=get(),m=+dialog.querySelector('#tr-min').value,ss=+dialog.querySelector('#tr-sec').value
  const seconds=m*60+ss,err=msg=>dialog.querySelector('#watch-error').textContent=msg
  if(watch)return err(t('請先停止計時。','Stop the timer first.'))
  if(!Number.isInteger(m)||!Number.isInteger(ss)||ss>59||ss<0||m<0||seconds<1||seconds>21600)return err(t('請填寫 1 秒至 360 分鐘。秒數為 0 至 59。','Use 1 second to 360 minutes, seconds from 0 to 59.'))
  if(s.field.length>=80)return err(t('已達 80 項。','80 records reached.'))
  s.field.push({route:kinds[idx()][+dialog.querySelector('[data-tr=route]').value],tag:['am','pm','other'][+dialog.querySelector('[data-tr=tag]').value],dest:s.dest,from:s.from,seconds})
  if(set(s)){if(period!=='all')period=s.field.at(-1).tag;field(s.field.at(-1))}
 }
 function paper(){
  const i=idx(),s=get(),rs=calculate(s,i),scope=extra.scope(s)
  close()
  const snaps=distributions(s,i,scope.key,scope.school)
  const val=x=>x===null?'—':scope.key==='total'?money(Math.round(x)):Number(x.toFixed(2))
  const scopeHeading=[w('studyScope'),w(scope.school?'schoolDays':'allDays'),w(scope.key==='total'?'amount':'timing'),
   w(scope.key==='total'?'costUnit':'timeUnit'),w('sameDepart',{time:stamp(s.time),end:scope.school?11:13})].join(' · ')
  const win=wins(s,i,rs),longest=Math.max(...rs.map(r=>r.minutes))
  const bands=r=>segments(r).map(a=>{
   const col=a.id==='wait'?'#bb7001':['walk','station','board','park'].includes(a.id)?'#63788f':'#08675f'
   return '<i style="display:block;width:'+a.n*100/(60*longest)+'%;border-top:7px '+(a.id==='wait'?'dotted':['walk','station','board','park'].includes(a.id)?'dashed':'solid')+' '+col+'"></i>'
  }).join('')
  const config=[
   t('道路時間','Road time')+' '+s.traffic+'%', t('每燈','Per signal')+' '+s.signals+t(' 秒',' s'),
   ...(i===2?[]:[t('步速','Pace')+' '+s.speed+' km/h', t('等港鐵','Rail wait')+' '+minute(s.railWait),
     (i?t('巴士多等','Extra bus wait'):t('小輪多等','Extra ferry wait'))+' '+minute(s.wait)]),
   ...(i===1?[]:[t('泊車','Parking')+' '+money(s.park*100)+' · '+minute(s.search), money(s.petrol*10)+'/km'])
  ]
  c.print(`<div class="print-label">DD365　010　/　${t('香港交通沙盤','Hong Kong in Motion')}　·　2026/12/07 – 13</div>
  <h1>${short(s,i)}</h1><p>${date(s.day)} · ${stamp(s.time)} · ${party(s)} · ${goals()[keys.indexOf(s.goal)]} ${s.goal==='budget'?money(s.budget*100):''} · ${t('預測','Pick')} ${s.bet?name(s.bet):'________'}</p>
  <p class="params">${config.join('　·　')}</p>
  ${s.plan?`<p><b>${extra.record(s,i)}</b></p>`:''}
  <table><thead><tr><th>${t('路線','Route')}</th>${i===1?'':'<th>'+t('路牌讀數','Sign')+'</th>'}<th>${t('全程估算','Total')}</th><th>${t('全組費用','Group')}</th></tr></thead>
  ${rs.map(r=>`<tr><td>${name(r.id)}</td>${i===1?'':'<td>'+(r.src?r.src.location+' '+stamp(r.src.at)+' · '+minute(r.src.min)+(r.src.boundary?t('（沿用最後紀錄）',' (last reading held)'):''):'—')+'</td>'}<td style="width:33%">${minute(r.minutes)}<div style="display:flex;align-items:center;margin:3px 0 1px">${bands(r)}</div></td><td>${money(r.total)}</td></tr>`).join('')}</table>
  <p class="params">${t('實線代表車船行程，點線代表等候，虛線代表步行、進出站、上落船或泊車。','Solid = riding, dotted = waiting, dashed = on foot, access, boarding or parking.')}</p>
  <p><b>${t('符合目標','Result')}　${win.map(name).join(' / ')}</b></p>
  <h2>${scopeHeading}</h2>
  <table><tr><th>${w('route')}</th>${snaps.week.map(({day})=>'<th>'+L(days[day])+'</th>').join('')}<th>${w('mean')}</th><th>${w('median')}</th><th>${w('range')}</th></tr>
  ${snaps.rows.map(r=>'<tr><th>'+name(r.id)+'</th>'+[...r.points.map(p=>p.value),r.stats?.mean??null,r.stats?.median??null,r.stats?.range??null].map(x=>'<td>'+val(x)+'</td>').join('')+'</tr>').join('')}</table>
  <section style="margin-top:9px">${pace.paper(s)}</section><h2>${t('實測對照 · 同起點及終點','Field tests · matching endpoints')}</h2>
  ${rs.map(r=>{const a=statistics(s.field.filter(p=>p.from===s.from&&p.dest===s.dest&&p.route===r.id).map(p=>p.seconds/60));return '<p>'+name(r.id)+(a?'　n='+a.n+'　'+t('平均 ','mean ')+minute(a.mean)+'　'+t('中位數 ','median ')+minute(a.median):'　_________________________')+'</p>'}).join('')}
  <h2>${w('note')}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">${e(s.note)}</p><div class="line"></div><div class="line"></div>
  <p class="params" style="margin-top:10px">${t('資料來自運輸署、地政總署及港鐵。只有路牌路段採用歷史行車時間估算。全程是模型結果，不能用作導航。','Sources · TD, LandsD, MTR. Only sign segments use historical traffic estimates. Modelled totals. Do not use for navigation.')}</p>`,'#paper{font-size:10.5pt;line-height:1.43}#paper .params{font-size:9pt;color:#405261;margin:5px 0 9px}#paper h1{color:#095d53}#paper h2{font-size:13pt;margin:14px 0 6px;break-after:avoid} #paper td,#paper th{padding:4px 4px} #paper th{color:#134d51}#paper table{font-size:9.2pt}#paper p{margin-bottom:6px}#paper .line{height:7mm}')
 }
 function choose(opts){
  let s={...get(),...opts,bet:'',reveal:false}

  racing=false;set(s)
 }
 function predict(s,id){
  if(layer&&((idx()===1&&id!=='foot')||(idx()===0&&['ship','rail'].includes(id))))layer=false
  set({...s,bet:id})
  const start=area.querySelector('[data-a=race]')
  const clipped=innerWidth<800&&area.querySelector('.geo-map')?.getBoundingClientRect().top<0
  if(start&&(clipped||start.getBoundingClientRect().bottom>innerHeight))
   start.scrollIntoView({block:'end',behavior:'instant'})
 }
 function focusRound(){
  const panel=area.querySelector('.tr-board'),heading=area.querySelector('.tr-roll h1')
  if(area.contains(document.activeElement)||document.activeElement===document.body)heading?.focus({preventScroll:true})
  if(innerWidth<900&&panel)panel.scrollIntoView({block:'start',behavior:'instant'})
 }
 function complete(){
  if(!racing)return
  racing=false;render();focusRound()
 }
 const preset={
  before(){transport.stop();chart.before()},
  mount(s,i){const rs=calculate(s,i);chart.mount(s,i,rs,layer,racing);if(s.reveal&&!layer)transport.start(s,rs,racing,complete)},
  enter(){
   racing=false;live=null;layer=false;period='all';chart.reset()
   const notice=c.app?.querySelector?.('#news')
   if(notice)notice.hidden=true
  },
  render(s,i){
   const rs=calculate(s,i)
   const tool=(op,image,text,cls='')=>b(op,art(image,text),'flat '+cls,'',`aria-label="${text}" title="${text}"`)
   const dock=!racing&&(s.reveal||s.note||s.rounds.length)
   const menu=`<div class="tr-toolbelt">
     ${tool('deck','book',t('情境題','Pairs'),'tr-pack')}
     ${tool('setup','grid',t('改條件','Settings'))}
     <i></i>
     ${tool('field','clock',t('實測簿','Measure'))}
     ${tool('stats','table',t('七天比較','7 days'))}
     ${tool('methods','info',t('資料','Data'),'tr-ico')}
     ${tool('paper','print',t('列印','Print'),'tr-ico')}
   </div>`
   return `<div class="wrap transport tr-studio${racing?' tr-pending':''}" data-game="${i}" ${s.goal==='budget'?'data-limit':''} ${s.plan?'data-bell':''}>
    <div class="block-cap">${tabs(label())}${racing?`<span class="tr-race-time">${icon('clock')}${weekday(s.day)} · ${stamp(s.time)}</span>`:menu}</div>
    <div class="rows tr-arena">${mapPanel(s,i,rs)}${choice(s,i,rs)}</div>
    ${dock?`<div class="tr-bench">${desk.notes(s)}${s.reveal?extra.trialControl(s,i):''}</div>`:''}
   </div>`
  },
  steps(){
   // Keep the active six-step walkthrough attached while the model is running.
   if(area?.querySelector?.('.tr-scored:not([data-panel=result])'))desk.pane('result',false)
   if(!racing&&area?.querySelector?.('.tr-on-track'))transport.end()
   if(racing)return ['.tr-ends','.tr-player','.tr-stream','.tr-lanes','.tr-player','.tr-key'].map((sel,n)=>[sel,w(n===4?'resultsNow':'playAlong'),w('replayTip')])
   return [
   ['.tr-ends',w('tripTitle'),w(['tripCross','tripStreet','tripTunnels'][idx()])],
   ['.tr-map-tools',w('dayTitle'),w('dayTip')],
   ['.tr-objective',w('goalTitle'),w('goalTip')],
   ['.tr-options',w('pickTitle'),get().reveal?w('pickTip'):w('chooseOnMap')],
   ['.tr-process',w('seeTitle'),w('seeTip')],
   ['[data-a=stats]',w('proofTitle'),w('proofTip')]
  ]},
  reading(s,i){
   if(racing)return ''
   // A classroom response has a hard 240-character limit. Keep the complete note in the work file.
   const whole=[read(s,i),s.reveal&&extra.record(s,i),s.note].filter(Boolean).join(' · ')
   if(whole.length<=240)return whole
   if(!s.reveal)return s.note.split('\n').reverse().find(x=>x.trim()&&x.length<=240)||''
   const routes=calculate(s,i),selected=routes.find(r=>r.id===s.bet)??rank(routes,'price',s.budget)[0]
   const when=stamp(s.time)+' '+weekday(s.day)
   const pick=(s.bet==='none'?name('none')+' · ':'')+name(selected.id)+' '+minute(selected.minutes)+' '+money(selected.total)
   const check=s.plan?extra.heading(s):goals()[keys.indexOf(s.goal)]
   const summary=[short(s,i),when,pick,check].join(' · ')
   return summary.length<=240?summary:[when,pick,check].join(' · ')
  },
  action(op,v,el){
   if(op==='pane'&&area.querySelector('.tr-on-track'))transport.end()
   if(desk.action(op,v,el)||extra.action(op,v))return
   const s=get(),i=idx()
   if(op==='deck')deck()
   if(op==='goal-menu')changeGoal()
   if(op==='choose-goal'){
    for(const btn of dialog.querySelectorAll('[data-a=choose-goal]'))btn.setAttribute('aria-pressed',String(btn===el))
    dialog.querySelector('#tr-rule-limit').hidden=v!=='budget'
   }
   if(op==='apply-goal'){
    const goal=dialog.querySelector('[data-a=choose-goal][aria-pressed=true]').dataset.v
    const budget=goal==='budget'?+dialog.querySelector('[data-knob=budget]').value:s.budget
    close()
    if(goal!==s.goal||budget!==s.budget)choose({goal,budget})
   }
   if(op==='pick-case'||op==='scenario'){
    const h=match(s,i)
    const k=op==='pick-case'?+v:h?(h.k+h.phase)%pairs[i].length:0
    const phase=op==='scenario'&&h?.phase===0
    close();layer=false
    choose(scenario(i,k,phase))
    const x=area.querySelector('.tr-cue')
    if(x&&innerWidth<900)area.querySelector('.tr-board').scrollIntoView({block:'start'})
   }
   if(op==='layer'){layer=!layer;render()}
   if(op==='geo-control')chart.control(v)
   if(op==='route-pin'||op==='route-stroke'){
    if(op==='route-stroke')v=el.dataset.closest||v
    if(s.reveal)inspect(v)
    else predict(s,v)
   }
   if(op==='setup'||op==='new')setup()
   if(op==='defaults'){
    const z=initial(i)
    for(const input of dialog.querySelectorAll('[data-knob]')){input.value=z[input.dataset.knob];input.dispatchEvent(new Event('input',{bubbles:true}))}
   }
   if(op==='apply'){const o={};for(const x of dialog.querySelectorAll('[data-knob]'))o[x.dataset.knob]=+x.value;close();choose(o)}
   if(op==='goal'&&s.goal!==v)choose({goal:v})
   if(op==='bet')predict(s,v)
   if(op==='race'&&s.bet&&!s.reveal){
    chart.reset();layer=false
    racing=!matchMedia('(prefers-reduced-motion: reduce)').matches
    if(!set(play(s))){racing=false;return}
    focusRound()
   }
   if(op==='replay')transport.play()
   if(op==='finish')transport.end()
   if(op==='inspect')inspect(v)
   if(op==='csv')graphCSV()
   if(op==='paper')paper()
   if(op==='methods')methods()
   if(op==='method-page'){
    for(const btn of dialog.querySelectorAll('[data-a=method-page]'))btn.setAttribute('aria-pressed',String(btn===el))
    for(const panel of dialog.querySelectorAll('[data-source]'))panel.hidden=panel.dataset.source!==v
   }
   if(op==='field')field()
   if(op==='record-mode'||op==='record-page'){
    const tab=el.closest('.tr-results')
    if(op==='record-mode'){
     for(const btn of tab.querySelectorAll('[data-a=record-mode]'))btn.setAttribute('aria-pressed',String(btn===el))
     for(const entry of tab.querySelectorAll('[data-group]'))entry.hidden=entry.dataset.group!==v
    }else{
     const entry=el.closest('[data-group]')
     for(const page of entry.querySelectorAll('[data-page]'))page.hidden=page.dataset.page!==v
     entry.querySelector('[data-page="'+v+'"] button')?.focus({preventScroll:true})
    }
   }
   if(op==='pace'||op.startsWith('pace-'))return pace.handle(op,v,el)
   if(op==='add')add()
   if(op==='field-csv'){
    const rows=[['origin','destination','mode','period','seconds','minutes','source']]
    for(const id of kinds[i])for(const q of fieldSet(s,id,period))rows.push([origin(s,i),dest(s,i),name(id),q.tag,q.seconds,(q.seconds/60).toFixed(3),'measured'])
    c.download('010-field-'+period+'.csv','\ufeff'+rows.map(r=>r.join(',')).join('\r\n'),'text/csv;charset=utf-8')
   }
   if(op==='remove'&&confirm(t('要刪除這項實測嗎？','Remove this measurement?'))){s.field.splice(+v,1);set(s);field()}
   if(op==='clock')recordTime(el)
   if(op==='live')return loadSign(el)
   if(op==='history')historyPage(+v)
   if(op==='restore'){
    close()
    const previous=s.rounds[+v],next={...s,...previous,bet:'',reveal:false}
    if(!previous.plan)delete next.plan
    set(next)
   }
  },
  input(el){
   if(el.matches('[data-seek]'))transport.seek(+el.value)
   if(el.matches('[data-trial]')&&area.querySelector('.tr-on-track'))transport.end()
   desk.input(el);extra.input(el)
   if(el.matches('[data-knob]'))el.parentElement.querySelector('output').textContent=el.value+el.dataset.unit
   if(el.dataset.knob==='people'||el.dataset.knob==='kids'){
    const people=+dialog.querySelector('[data-knob=people]').value,kids=dialog.querySelector('[data-knob=kids]')
    kids.max=String(people-1);kids.value=String(Math.min(people-1,+kids.value))
    kids.parentElement.querySelector('output').textContent=kids.value
    dialog.querySelector('#tr-family').hidden=people===1
    dialog.querySelector('#tr-party').textContent=party({people,kids:+kids.value})
   }
   if(el.matches('[data-idea]'))set({...get(),note:el.value},false)
  },
  keydown(el,ev){
   if(desk.keydown(el,ev))return
   if(!el.matches('button[data-a=bet],button[data-a=route-pin][aria-pressed]')||ev.altKey||ev.ctrlKey||ev.metaKey)return
   const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[ev.key]
   if(!step)return
   ev.preventDefault()
   const opts=[...area.querySelectorAll('button[data-a=bet]')]
   const index=opts.findIndex(item=>item.dataset.v===el.dataset.v)
   const id=opts[(index+step+opts.length)%opts.length].dataset.v
   predict(get(),id)
   const same=area.querySelector('[data-a="'+el.dataset.a+'"][data-v="'+id+'"]')
   const next=same||area.querySelector('[data-a=bet][data-v="'+id+'"]')
   next?.focus({preventScroll:true})
   if(next&&next.getBoundingClientRect().top<0)next.scrollIntoView({block:'nearest',behavior:'instant'})
  },
  change(el){
   if(el.id==='tr-filter'){
    if(watch){el.value=period;dialog.querySelector('#watch-error').textContent=t('請先停止計時。','Stop the timer first.');return}
    const m=dialog.querySelector('#tr-min').value,ss=dialog.querySelector('#tr-sec').value,route=dialog.querySelector('[data-tr=route]').value,tag=dialog.querySelector('[data-tr=tag]').value
    period=el.value;field();dialog.querySelector('#tr-filter').focus();dialog.querySelector('#tr-min').value=m;dialog.querySelector('#tr-sec').value=ss;dialog.querySelector('[data-tr=route]').value=route;if(m||ss)dialog.querySelector('[data-tr=tag]').value=tag;return
   }
   if(!area.contains(el))return
   if(el.dataset.tr)choose({[el.dataset.tr]:+el.value})
   if(el.matches('[data-time]')&&+el.value!==get().time)choose({time:+el.value})
   if(el.dataset.knob==='budget'&&+el.value!==get().budget)choose({budget:+el.value})
   const sel=el.matches('[data-time]')?'[data-time]':el.dataset.tr?'[data-tr="'+el.dataset.tr+'"]':el.dataset.knob==='budget'?'[data-knob=budget]':''
   if(sel)area.querySelector(sel)?.focus({preventScroll:true})
  }
 }
 const levels=learningView(c)
 const local=mapDesk(c,label,levels)
 const screen=()=>idx()===3?local:preset
 return {
  before(){preset.before();local.before()},
  enter(...args){preset.enter(...args);local.enter(...args)},
  mount(...args){levels.mount();screen().mount(...args)},
  render(...args){return screen().render(...args)},
  reading(...args){return screen().reading(...args)},
  steps(){return screen().steps()},
  action(...args){
   if(args[0]==='learn'){
    levels.change(args[1])
    if(idx()===3)local.fitLevel()
    return
   }
   return screen().action(...args)
  },
  keydown(...args){if(idx()!==3)return preset.keydown(...args)},
  change(...args){return screen().change?.(...args)},
  input(...args){return screen().input?.(...args)}
 }
}
