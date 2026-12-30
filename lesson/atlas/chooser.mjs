import {ico} from './icons.mjs'
import {pinTitle,itemLabel,caption} from './places.mjs'
import {language,time,week,dollars} from './text.mjs'
import {examples,limits} from './state.mjs'

export const journeys=[...examples,[[35463,17244,'t24'],[36205,16018,'t4312']],[[30213,26038,'m88'],[37027,15702,'m21']],[[37027,15702,'m21'],[37811,15929,'m22']],[[18522,34282,'m67'],[17930,35472,'s1070']]]
export function choosePoint(c,g,key){
 const {e,t,b,en,$,get,show,dialog}=c
 const {distance}=language(c,g)
 const active=key==='a',other=get()[active?'b':'a']
 const label=active?t('起點','Start'):t('終點','Destination')
 const controls=[['',t('全部','All')],['s',t('學校','Schools')],['ebp',t('屋邨及地標','Housing / places')],['mt',t('車站及碼頭','Transit')],['lr',t('地區及街道','Streets')]]
 show(key.toUpperCase()+' · '+t('選擇','Choose ')+label,`<div class="hk-choice">
  <label class="hk-field">${ico('pin')}<input autocomplete="off" spellcheck="false" maxlength="80" id="hk-query" aria-label="${t('搜尋地點','Find a place')}" type="search" placeholder="${t('搜尋學校、屋邨、地標或街名','School, estate, place or street')}"></label>
  <p class="hk-help">${t('請用附近地標代替住址。工作檔會保留選點，請勿公開。','Use a nearby landmark instead of your address. Keep your work file private. It includes both pins.')}</p>
  <div class="hk-row">${b('hk-pick',ico('map')+t('在地圖上選點','Pick on map'),'light',key)}${b('hk-centre',ico('locate')+t('使用地圖中心','Use map centre'),'',key)}</div>
  <div class="hk-filter">${controls.map(([k,text])=>b('hk-filter',text,'',k,c.on(k===''))).join('')}</div>
  <p id="hk-result-label" role="status"></p><div id="hk-found" class="hk-found"></div>
  </div>`,{focus:'#hk-query'})
 const q=$('#hk-query',dialog),list=$('#hk-found',dialog),status=$('#hk-result-label',dialog)
 let filter=''
 function draw(){
  let term=q.value.trim()
  const near=other||get()[key]
  const hits=g.places.search(term,key,filter||(!term?(active?'emblp':'s'):''),near,48)
  status.textContent=term?(hits.length?t('相符地點','Matching places'):t('找不到相符地點','No matching places')):near?t('附近地點 · 以下為直線距離','Nearby · straight-line distances'):t('選擇地點','Choose a place')
  list.innerHTML=hits.map(({item,d})=>{
   const name=itemLabel(item,en()),note=caption(item,en()),tag=near?distance(d):''
   const pic=({m:'rail',e:'home',s:'school',r:'map',b:'home',l:'pin',t:item.r[4]===1?'ferry':item.r[4]===4?'light':'bus'})[item.type]
   return `<div class="hk-option">${b('hk-place',ico(pic)+`<span>${e(name)}<small>${e(note)}${!en()&&item.r[1]&&item.r[1]!==name?' · '+e(item.r[1]):''}</small></span><em>${tag}</em>`,'',item.id)}${b('hk-look',ico('map',18),'',item.id,`aria-label="${e(t('在地圖上查看 ','Locate ')+name)}" title="${t('在地圖上查看','Locate on map')}"`)}</div>`
  }).join('') || `<p class="hk-help">${t('可縮短名稱、改用另一種語言，或在地圖點選附近街道。','Try a shorter name or a different language, or use the map to select a nearby street.')}</p>`
  list.scrollTop=0
 }
 q.addEventListener('input',draw)
 q.addEventListener('keydown',ev=>{
  if(ev.isComposing)return
  if(ev.key==='Enter'&&q.value.trim()){ev.preventDefault();ev.stopPropagation();list.querySelector('button')?.click()}
  if(ev.key==='ArrowDown'){ev.preventDefault();list.querySelector('button')?.focus()}
 })
 dialog.querySelector('.hk-filter').addEventListener('click',ev=>{
  const button=ev.target.closest('[data-a="hk-filter"]')
  if(!button)return
  filter=button.dataset.v
  for(const m of dialog.querySelectorAll('[data-a="hk-filter"]'))m.setAttribute('aria-pressed',String(m===button))
  draw()
 })
 draw()
}
export function showExamples(c,g){
 const {t,b,e,en}=c
 const prompts=[t('預算 3 元，能在 08:00 前到校嗎？','Can you reach school before 08:00 for $3?'),t('走到鐵路站需要多久？','How long to reach the train?'),t('乘船會較快嗎？','Will the ferry win?'),t('過海隧道有甚麼分別？','How do the tunnels compare?'),t('近距離都值得乘車嗎？','Is a ride worth it for a short trip?'),t('乘輕鐵比全程步行早多少到校？','How much earlier would Light Rail get you to school than walking?')]
 c.show(t('自選旅程，或試一個例子','Start your own trip or try an example'),`<div class="hk-examples">
  ${b('hk-blank',ico('map',25)+`<span>${t('由空白地圖開始','Start with a blank map')}<small>${t('搜尋兩個地點，或在香港地圖上逐一選點。','Search or place two pins on the Hong Kong map.')}</small></span>`,'light')}
  ${journeys.map(([a,bp],i)=>b('hk-example',`<b>0${i+1}</b><span>${e(pinTitle(g.places,a,en()))} → ${e(pinTitle(g.places,bp,en()))}<small>${prompts[i]}</small></span>`,'',i)).join('')}
  </div>`)
}
export function showSettings(c,s,timeOnly=false){
 const {b,t,e,off,icon}=c
 const options=(labels,value)=>labels.map(([i,x])=>`<option value="${i}" ${+i===value?'selected':''}>${e(x)}</option>`).join('')
 const select=(key,title,pairs)=>`<label>${title}<select name="${key}">${options(pairs,s[key])}</select></label>`
 const range=(key,title,step,format)=>`<label class="hk-slider"><span>${title}<output for="hk-val-${key}">${format(s[key])}</output></span><input id="hk-val-${key}" type="range" name="${key}" value="${s[key]}" min="${limits[key][0]}" max="${limits[key][1]}" step="${step}"></label>`
 const formatters={speed:n=>n+t(' 公里／小時',' km/h'),signals:n=>n+t(' 秒',' sec'),wait:n=>'+'+n+t(' 分鐘',' min'),traffic:n=>n+'%',park:n=>'$'+n,fuel:n=>dollars(n)+t('／公里','/km')}
 const bars=[
  ['speed',t('步行速度','Walking speed'),1],['signals',t('每次等候過路燈','At each signalised crossing'),5],
  ['wait',t('額外候車或候船時間','Extra waiting time'),1],['traffic',t('道路車程倍數','Road travel time'),5],
  ['fuel',t('私家車每公里成本','Car running cost'),1],['park',t('私家車停車費','Parking fee'),1]]
 const hours=Array.from({length:15},(_,i)=>[360+60*i,time(360+i*60)])
 const mins=Array.from({length:60},(_,i)=>[i,String(i).padStart(2,'0')])
 const day=select('day',t('出發日','Day'),week.map(([z,a],i)=>[i,t(z,a)]))
 const timeFields=`<div class="hk-depart">${day}<label>${t('小時','Hour')}<select name="hour">${options(hours.map(([k,x])=>[k,x.slice(0,2)]),s.time-s.time%60)}</select></label><label>${t('分鐘','Minute')}<select name="min">${options(mins,s.time%60)}</select></label></div>`
 const costFields=`<div class="hk-two">${select('adult',t('車資類別','Fare type'),[[0,t('小童（4 至 11 歲）','Child (4–11)')],[2,t('學生八達通','Student Octopus')],[1,t('成人','Adult')]])}${select('crowd',t('同行人數','Group size'),[1,2,3,4,5].map(n=>[n,n+t(' 人','')]))}</div>`
 c.show(t('設定比較條件','Trip settings'),`<form class="hk-settings">
  ${timeFields}<p class="hk-help">${t('可選 06:00 至 20:00。道路車速採用 2026 年 12 月 7 至 13 日的同星期、同時段紀錄。','06:00–20:00. Driving uses the corresponding time and weekday from 7–13 Dec 2026.')}</p>
  <div class="hk-quick">${[420,450,480,780,930,1050].map(m=>b('hk-settime',time(m),'',m,c.on(s.time===m))).join('')}</div>
  ${costFields}
  <p class="hk-help">${t('全組使用同一票種。持有效學生身分八達通乘搭港鐵、輕鐵及新界西北港鐵巴士按學生價估算，其餘按成人價。私家車由成人駕駛，全組共乘一車。','One fare type for the group. Student Octopus uses student fares on MTR, Light Rail and Northwest MTR Bus, with adult fares elsewhere. One car, driven by an adult.')}</p>
  <details ${timeOnly?'':'open'}><summary>${t('步速、等候及行車成本','Walking speed, waiting and car costs')}</summary>
   ${bars.map(([key,title,step])=>range(key,title,step,formatters[key])).join('')}
   <p class="hk-help">${t('每次上車或上船都加上額外等候時間，港鐵轉綫時只計正常候車。道路車程倍數適用於巴士、小巴及私家車。停車費為零時預留 2 分鐘上落客，否則預留 5 分鐘。','Extra wait applies to each boarding except changes within the MTR. Road time scales buses, minibuses and cars. Allow two minutes for a drop-off or five for paid parking.')}</p>
  </details>
  <div class="hk-settings-footer">${b('hk-defaults',t('還原條件','Defaults'),'flat')}${b('hk-apply',t('重新比較','Compare')+icon('arrow'),'primary')}</div>
 </form>`)
 const form=c.dialog.querySelector('form')
 const field=k=>form.elements.namedItem(k)
 form.addEventListener('submit',ev=>ev.preventDefault())
 function sync(){
  if(+field('hour').value===1200)field('min').value='0'
  field('min').disabled=+field('hour').value===1200
  for(const btn of form.querySelectorAll('[data-a="hk-settime"]'))btn.setAttribute('aria-pressed',String(+btn.dataset.v===+field('hour').value+ +field('min').value))
  for(const [k,,] of bars)field(k).closest('label').querySelector('output').textContent=formatters[k](+field(k).value)
 }
 form.addEventListener('input',sync);form.addEventListener('change',sync)
 form.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-a="hk-settime"]')
  if(!btn)return
  const n=+btn.dataset.v
  field('hour').value=String(n-n%60);field('min').value=String(n%60);sync()
 })
 sync()
}
export function readSettings(c){
 const form=c.dialog.querySelector('form.hk-settings')
 const field=k=>+form.elements.namedItem(k).value
 return Object.fromEntries(Object.keys(limits).map(k=>[k,k==='time'?field('hour')+field('min'):field(k)]))
}

// Use only routes computed for the two pins and the selected time. The text
// typed into the filter is transient and never enters the work file.
export function directPicker(c,g,s,result){
 const {t,e,b,show,dialog}=c
 const {name,stop,distance,minute,duration}=language(c,g)
 const norm=x=>x.normalize('NFKC').toUpperCase().replace(/\s/g,'')
 const extra=result.direct.map(r=>{
  const leg=r.legs.find(q=>q.r)
  const point=i=>g.lines.stops[i].slice(0,2).join(' ')
  return {r,leg,search:norm([leg.r.code,name(r),point(leg.from),point(leg.to)].join(' '))}
 })
 const chosen=result.list.find(r=>r.family===s.include)
 show(t('其他直達路線','Other direct services'),`<div class="hk-choice">
  ${s.include?`<div class="hk-extra-now"><strong>${chosen?e(name(chosen)):t('這個時段未找到所選路線。','Selected service unavailable at this time.')}</strong>${b('hk-forget',t('取消加入','Remove'),'flat')}</div>`:''}
  ${extra.length?`<label class="hk-field">${ico('bus')}<input type="search" id="hk-query" autocomplete="off" maxlength="50" aria-label="${t('搜尋直達路線','Find a direct route')}" placeholder="${t('路線號碼或上落車站','Line or boarding stop')}"></label>
  <p class="hk-help">${t('選一條加入地圖和上學時間比較。只顯示本次搜尋中無須轉車、步程合共不超過 2.35 公里的額外路線。','Add one route to the map and School trip. These extra services need no changes and at most 2.35 km of walking in total.')}</p>
  <small id="hk-extra-count" role="status"></small><div class="hk-found hk-extra-list"></div>`:''}
  </div>`,{focus:extra.length?'#hk-query':'[data-a="hk-forget"]'})
 if(!extra.length)return
 const q=dialog.querySelector('#hk-query'),list=dialog.querySelector('.hk-extra-list'),count=dialog.querySelector('#hk-extra-count')
 const draw=()=>{
  const key=norm(q.value),matches=extra.filter(x=>!key||x.search.includes(key))
  if(key)matches.sort((a,b)=>Number(norm(b.leg.r.code||'')===key)-Number(norm(a.leg.r.code||'')===key))
  count.textContent=matches.length?t(matches.length+' 條其他直達路線',matches.length+(matches.length===1?' more service':' more services')):t('沒有符合的額外路線。也可查看原來的比較列表。','No additional match. Check the main comparisons too.')
  list.innerHTML=matches.map(({r,leg})=>b('hk-add-direct',`<span><b>${e(name(r))}</b><small>${e(stop(leg.from))} → ${e(stop(leg.to))}</small><small>${t('步行 ','Walk ')}${distance(r.walk)} · ${t('等候 ','Wait ')}${duration(r.wait)}</small></span><span>${minute(r.minutes)}<small>${dollars(r.fare)}</small></span>${ico('detail',18)}`,'',r.id)).join('')
  list.scrollTop=0
 }
 q.addEventListener('input',draw)
 q.addEventListener('keydown',ev=>{
  if(ev.isComposing)return
  if(ev.key==='Enter'||ev.key==='ArrowDown'){
   ev.preventDefault();ev.stopPropagation()
   const top=list.querySelector('button')
   if(ev.key==='Enter'&&q.value.trim())top?.click()
   else top?.focus()
  }
 })
 draw()
}
