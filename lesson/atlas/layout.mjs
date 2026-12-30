import {ico,hue} from './icons.mjs'
import {language,time,dollars,symbol} from './text.mjs'
import {pinTitle,itemLabel} from './places.mjs'
import {metric,ranked} from './router.mjs'
import {raceEntries} from './replay.mjs'

export function nav(c,labels,ready){
 const {t,tabs,b}=c
 return `<nav class="hk-top" aria-label="${t('交通活動','Traffic activities')}">${tabs(labels)}
 ${ready?`<div class="hk-extras">${b('hk-new',c.icon('plus',17)+`<span>${t('自選兩點','New trip')}</span>`,'light','',`aria-label="${t('由空白地圖選擇兩點','Start a new trip')}"`)}${b('hk-journeys',ico('library',18)+`<span>${t('試試例子','Examples')}</span>`,'flat','',`aria-label="${t('試試例子','Examples')}"`)}${b('hk-data',ico('info',18)+`<span>${t('數據來源','Sources')}</span>`,'flat','',`aria-label="${t('地圖與估算方法','Map and model')}"`)}</div>`:''}</nav>`
}
export function waiting(c,labels,error){
 const {t,b}=c
 return `<div class="hk">${nav(c,labels,false)}<div class="hk-loading" role="status">
 ${ico('map',42)}<h2>${error?t('未能載入地圖','Map could not load'):t('正在展開香港地圖','Opening the Hong Kong map')}</h2>
 <span>${error==='gzip'?t('請使用支援解壓縮功能的較新瀏覽器。','This map needs a browser with gzip decompression.'):error?t('請檢查地圖資料是否已完整解壓縮。','Check the entire folder was extracted.'):t('正在讀取本機地圖及交通資料，不需要定位。','Reading bundled map and transport data. No GPS needed.')}</span>
 ${error?b('hk-reload',t('再試一次','Retry'),'primary'):'<progress id="hk-progress" value="0" max="6"></progress>'}</div></div>`
}
function pinFields(c,g,s,ui){
 const {en,t,b,e}=c
 return `<div class="hk-pins">
 <div>${['a','b'].map(k=>{
  const title=pinTitle(g.places,s[k],en())
  const label=k==='a'?t('起點','From'):t('終點','To')
  return b('hk-search',`<i>${k.toUpperCase()}</i><span><small>${label}</small><b>${e(title)}</b></span>${c.icon('search',17)}`,'hk-pin '+k+(ui.choosing===k?' chosen':''),k,`title="${e(title)}" aria-label="${label} · ${e(title)} · ${t('搜尋地點','Search')}"`)
 }).join('')}</div>
 ${b('hk-swap',ico('swap'),'hk-swap','',`title="${t('對調起點和終點','Swap start and end')}" aria-label="${t('對調起點和終點','Swap start and end')}"`+c.off(!s.a&&!s.b))}
 </div>`
}
function playCard(c,g,s,entries){
 const {t,b,e}=c,{kind,name}=language(c,g)
 return `<div class="hk-replay"><div>
  <output id="hk-now">${time(s.time)}</output>
  <input id="hk-play-at" aria-label="${t('移動模擬時間','Move simulated clock')}" type="range" min="0" max="1000" value="0"/>
  ${b('hk-pause',c.icon('pause'),'primary')}${b('hk-endplay',ico('close'),'flat','',`aria-label="${t('結束模擬','Close replay')}"`)}
 </div>
 <div class="hk-runners">${entries.map((r,i)=>`<div class="hk-runner" style="--ink:${hue[r.kind]}" title="${e(name(r))}"><b>${i+1}</b><span>${e(r.kind==='bus'?r.legs.find(l=>l.kind==='bus')?.r.code||kind(r.kind):kind(r.kind))}</span><small></small><em></em></div>`).join('')}</div>
 </div>`
}
function actions(c,g,s,ui,selected,entries){
 const {en,t,b,e,on,icon}=c
 const plain=(op,text,attr,val='',cls='')=>b(op,text,'hk-ball '+cls,val,`aria-label="${e(attr)}" title="${e(attr)}"`)
 const controls=`<div class="hk-buttons">
  ${plain('hk-full',ico(ui.full?'shrink':'expand'),ui.full?t('返回比較','Back to results'):t('放大地圖','Expand map'))}
  <div>${plain('hk-zoom',icon('plus',21),t('放大','Zoom in'),'in')}${plain('hk-zoom',icon('minus',21),t('縮小','Zoom out'),'out')}</div>
  ${plain('hk-zoom',icon('focus',21),t('顯示全程','Fit trip'),'home')}
  ${plain('hk-layers',ico('layers'),t('地圖圖層','Map layers'),'',ui.layer==='base'?'':'active')}
 </div>`
 const attribution=`<div class="hk-attribution"><div class="hk-scale"></div>${b('hk-data',t('© 香港特區政府 · 教學估算','© HKSAR Gov · Estimates'),'flat')}</div>`
 let bar=''
 if(ui.playing)bar=playCard(c,g,s,entries)
 else if(ui.pending){
  const title=pinTitle(g.places,ui.pending,en())
  bar=`<div class="hk-place-mark">${ico('pin',34)}</div><div class="hk-pop">
   <div><strong>${e(title)}</strong>${plain('hk-cancel',ico('close',18),t('取消選點','Cancel'))}</div>
   <div>${b('hk-here','A　'+t('由此出發','Start here'),'primary','a')}${b('hk-here','B　'+t('到這裏','Go here'),'hk-terra','b')}</div>
  </div>`
 }else if(ui.choosing){
  const k=ui.choosing
  bar=`<div class="hk-pickbar"><b>${k==='a'?t('點選起點 A','Tap your start A'):t('點選終點 B','Tap destination B')}</b>${b('hk-centre',ico('locate',18)+t('選中心','Centre'),'light',k)}${plain('hk-cancel',ico('close',18),t('取消','Cancel'))}</div>`
 }else if(selected&&s.reveal){
  bar=`<div class="hk-runbar">
    ${b('hk-play',icon('play',17)+t(entries.length>1?'同時出發':'重播路線',entries.length>1?'Race routes':'Replay'),'primary')}
    ${b('hk-guess',ico('guess',19)+t('先猜一猜','Predict'),'flat')}
  </div>`
 }
 const layer=ui.layer==='traffic'?`<div class="hk-key"><b>${time(s.time)}　km/h</b><span><em></em>&lt; 18</span><span><em></em>18–34</span><span><em></em>35+</span></div>`:ui.layer==='schools'?`<div class="hk-key">${ico('school',16)}${t('放大查看學校','Zoom in for schools')}</div>`:''
 return controls+bar+layer+attribution
}
function lists(c,g,s,result,ui,current){
 const {t,e,b,on}=c,{distance,minute,kind,name,duration,clock}=language(c,g)
 if(!result.list.length){
  const text={
   missing:t('先選起點和終點。','Choose your start and destination.'),
   close:t('兩點相距不足 35 米，請把圖釘移遠一點。','These pins are under 35 m apart. Move one further away.'),
   a:t('起點 A 附近沒有足夠的行人路網。請把 A 移到附近街道。','No walking connection near A. Move it to a nearby street.'),
   b:t('終點 B 附近沒有足夠的行人路網。請把 B 移到附近街道。','No walking connection near B. Move it to a nearby street.'),
   none:t('在目前班次和步行範圍內找不到連接。請移近車站或更改出發時間。','No connection within these walking and timetable limits. Move a pin near a stop or change departure time.')}
  const missing=result.reason==='a'||result.reason==='b'?result.reason:''
  const near=missing?g.places.search('',missing,'mt',s[missing],12).filter(({item,d})=>d<1300&&(item.type==='m'||g.links.anchor[+item.id.slice(1)]>=0)).slice(0,2):[]
  const options=near.length?`<div class="hk-suggestions"><small>${t('可改用附近站點（直線距離）','Try a nearby stop (straight-line distance)')}</small>${near.map(({item,d})=>b('hk-near',e(itemLabel(item,c.en()))+' · '+distance(d),'light',item.id)).join('')}</div>`:''
  return `<div class="hk-none" role="status">${ico('map',42)}<h3>${text[result.reason]}</h3>
  <p>${t('可直接點選地圖，或搜尋學校和附近的公共地標。','Tap the map, or search for a school and a public landmark.')}</p>
  ${options}<div class="hk-row">${b('hk-search',t('選起點 A','Choose A'),'light','a')}${b('hk-search',t('選終點 B','Choose B'),'light','b')}</div></div>`
 }
 const list=ranked(result,s.target)
 const goals=[['time',t('最快','Fastest')],['cost',t('最省錢','Cheapest')],['walk',t('少步行','Less walking')]]
 const cue=s.target==='time'?t('哪種方式最早到達？','Which arrives first?'):s.target==='cost'?t('哪種方式全程最省錢？','Which costs least?'):t('哪種方式的步程最短？','Which needs the least walking?')
 const sort=`<div class="hk-sort" aria-label="${t('比較準則','Compare by')}">${goals.map(([key,title])=>b('hk-sort',ico(key,17)+title,'',key,on(s.target===key))).join('')}</div>`
 if(!s.reveal){
  const available=['walk','rail','light','bus','car','tram','ferry'].filter(k=>list.some(r=>r.kind===k))
  return sort+`<div class="hk-game"><div class="hk-label">${t('輪到你預測','Your prediction')}</div><h2>${cue}</h2>
   <p>${t('先選一種方式，再查看時間和車費。','Pick one mode before revealing the numbers.')}</p>
   <div class="hk-two">${available.map(k=>b('hk-bet',symbol(k)+kind(k),'',k)).join('')}</div>
   ${b('hk-skip',t('直接比較','Show results')+c.icon('arrow'),'flat')}</div>`
 }
 const best=metric(list[0],s.target),leader=list.filter(r=>metric(r,s.target)===best)
 const correct=leader.some(r=>r.kind===s.guess)
 const guess=s.guess?`<div class="hk-feedback" role="status">${ico(correct?'ok':'guess',19)}
 <span>${t('你選了','You chose ')}${kind(s.guess)}${t('。','. ')}${correct?t('猜對了！','Correct!'):t('看看勝出的路線，哪一段造成差距？','Which leg made the difference?')}</span>${b('hk-guess',t('再猜','Again'),'flat')}</div>`:''
 const rows=list.map((r,i)=>{
  const win=metric(r,s.target)===best,active=current===r
  const notes=[]
  if(r.kind!=='walk')notes.push(t('步行 ','Walk ')+distance(r.walk))
  else notes.push(distance(r.walk))
  if(r.wait>0)notes.push(t('等候 ','Wait ')+duration(r.wait))
  if(r.changes>0)notes.push(t('轉乘 '+r.changes+' 次',r.changes+(r.changes===1?' change':' changes')))
  if(r.kind==='car'&&r.legs[0].tolls.length)notes.push(t('含隧道費','Tolls incl.'))
  const fare=r.fare===0&&r.kind==='walk'?t('免費','Free'):dollars(r.fare)
  const desc=`${symbol(r.kind,23)}<span class="hk-route-name"><b>${e(name(r))}</b><small>${notes.join(' · ')}</small></span>
   <span class="hk-figures"><b>${r.minutes}<small> ${t('分','min')}</small></b><span>${fare}</span></span>`
  const label=name(r)+', '+minute(r.minutes)+', '+fare+', '+notes.join(', ')
  const btn=b('hk-route',desc,'hk-line',r.id,on(active)+` aria-label="${e(label)}" title="${e(label)}"`)
  return `<div class="hk-option-row ${active?'is-active':''}" style="--ink:${hue[r.kind]}">
    ${btn}${b('hk-detail',ico('detail',19),'hk-go',r.id,`aria-label="${e(t('查看詳情 · ','Show details · ')+name(r))}" title="${t('查看詳情','Details')}"`)}
    ${active?`<div class="hk-chosen"><span>${clock(s.time+r.minutes)} ${t('到達','arrival')}${win?' · '+goals.find(([k])=>k===s.target)[1]:''}</span>${b('hk-detail',t('行程詳情','Trip details')+c.icon('arrow',16),'flat',r.id)}</div>`:''}
  </div>`
 }).join('')
 const cheap=ranked(result,'cost')[0],fast=ranked(result,'time')[0]
 
 const meta=t('比較 '+list.length+' 條路線',list.length+' routes')
 const summary=cheap.fare<fast.fare&&cheap.minutes>fast.minutes?t('最快的路線可節省 '+(cheap.minutes-fast.minutes)+' 分鐘，需多付 '+dollars(fast.fare-cheap.fare)+'。','The fastest saves '+(cheap.minutes-fast.minutes)+' min for '+dollars(fast.fare-cheap.fare)+' more.'):t('同一對起點和終點，為何所需時間有別？','Same places. Why do journey times differ?')
 return sort+guess+`<div class="hk-meta" aria-live="polite"><strong>${meta}</strong>${result.direct.length||s.include?b('hk-other',ico('bus',18)+t('其他直達路線','More direct routes'),'light'):`<span>${t('直線距離 ','Direct ')}${distance(result.straight)}</span>`}</div>
  <div data-scroll="hk-lines" class="hk-cards">${result.extended?`<p class="hk-notice">${t('附近車站較少，已放寬接駁步程。請查看各段距離。','Few stops nearby. Check the longer walks to transit.')}</p>`:''}
  ${Math.max(result.a.lead,result.b.lead)>90?`<p class="hk-notice">${t('選點距離行人路網較遠。部分接駁屬粗略估算，試試移近出入口。','A pin is far from the footpath network. Access is approximate. Try moving it to an entrance.')}</p>`:''}${rows}
  <div class="hk-help hk-after">${result.direct.length||s.include?t('直線距離 ','Direct ')+distance(result.straight)+' · ':''}${!result.walkable?(result.connected?t('全程步行超出搜尋範圍，或未找到連續步道。','Walk too long or no continuous path found.'):t('兩端步行路網不相連，未列全程步行。','Separate walking networks. No through walk.')):''} ${!list.some(r=>r.kind==='car')?t('未找到符合條件的私家車路線。','No modelled drive found.'):''}
  ${!list.some(r=>r.kind!=='walk'&&r.kind!=='car')?t('未找到合適的班次或接駁。','No suitable transit service or access found.'):''}
  ${t('只比較已找到的路線，詳情列出各段估算。','Only the routes found are compared. Open a trip for assumptions.')}</div></div>
  <div class="hk-lesson"><p>${summary}</p><div>${b('hk-school',ico('school',18)+t('上學時間','School trip'),'light')}${b('hk-stats',ico('compare',18)+t('比較時段及實測','Time lab'))}</div></div>`
}
export function layout(c,labels,g,s,result,ui,selected){
 const {t,b,en,off,e}=c,{day,legend}=language(c,g)
 const entries=selected?raceEntries(result.list,selected):[]
 const tips=t('點選地圖或拖動圖釘。請用公共地標代替住址。','Tap the map or drag a pin. Use a public landmark, not a home address.')
 const aria=t('香港地圖。方向鍵移動，加減鍵縮放，Enter 選擇中心點。','Map of Hong Kong. Arrows pan. Plus and minus zoom. Enter picks the centre.')
 const days=`<div class="hk-timing">
  <div>${b('hk-time',ico('time',19)+`<span>${day(s.day)} <strong>${time(s.time)}</strong></span>`,'flat') }
  ${b('hk-shift','−15','',-15,off(s.time<375)+` aria-label="${t('提早十五分鐘','15 minutes earlier')}"`)}
  ${b('hk-shift','+15','',15,off(s.time>1185)+` aria-label="${t('延後十五分鐘','15 minutes later')}"`)}</div>
  ${b('hk-settings',ico('tune',19)+`<span>${legend(s)}</span>`,'flat','',`title="${t('設定步速、票價、成本及交通','Set walking speed, fares and traffic')}"`)}
  </div>`
 return `<div class="hk ${ui.full?'hk-large':''} ${en()?'hk-en':''}">${nav(c,labels,true)}
 <div class="hk-work">
  <section class="hk-stage ${ui.playing?'racing':''}" aria-label="${t('香港地圖','Hong Kong map')}">
   ${pinFields(c,g,s,ui)}
   <div class="hk-surface">
    <canvas id="hk-map" tabindex="0" aria-label="${aria}">${aria}</canvas>
    ${ui.playing?'<canvas id="hk-run" aria-hidden="true"></canvas>':''}
    <i class="hk-crosshair ${ui.choosing?'visible':''}"></i>
    ${actions(c,g,s,ui,selected,entries)}
   </div>
   <div class="hk-prompt">${ico('pin',16)}<span>${tips}</span></div>
  </section>
  <section class="hk-side" aria-label="${t('比較行程','Compare routes')}">
   ${days}
   ${lists(c,g,s,result,ui,selected)}
  </section>
 </div></div>`
}
