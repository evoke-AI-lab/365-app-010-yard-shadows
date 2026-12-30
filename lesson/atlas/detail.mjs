import {language,symbol,dollars} from './text.mjs'
import {ico,hue} from './icons.mjs'
import {pinTitle} from './places.mjs'

// Split elapsed seconds once. Access and transfer walks also appear in the
// route's distance on foot, so neither belongs in the in-vehicle time.
export function splitTime(legs){
 const parts={walk:0,change:0,wait:0,ride:0}
 for(const l of legs){
  if(l.kind==='walk'){parts[l.transfer?'change':'walk']+=l.sec;continue}
  const walk=l.kind==='car'?l.a.sec+l.b.sec:l.access||0
  const change=l.exchange||0,wait=l.wait||0
  parts.walk+=walk;parts.change+=change;parts.wait+=wait
  parts.ride+=l.ride??(l.sec-walk-change-wait)
 }
 return parts
}
export function trainBoardings(leg){
 const boards=[]
 let offset=leg.enter
 for(const phase of leg.phases){
  offset+=phase.sec
  if(phase.kind==='wait')boards.push({station:phase.at,offset,wait:phase.sec})
 }
 return boards
}
export function direction({t},g,leg,stop){
 const {r,i,j}=leg,n=j-i
 const text=r.loop
  ?t('循環綫，下一站','Circular, next stop ')+stop(r.stops[(i+1)%r.stops.length])
  :t('往','Towards ')+stop(leg.kind==='light'?r.stops.at(-1):g.lines.at[r.start+r.n-1])
 return text+' · '+n+t(' 個站距',n===1?' stop':' stops')
}
// Change the wait, not the pace or the vehicle. Do not show a continuous
// range for fixed departures, service boundaries or a connecting vehicle.
export function waitTrial(s,r){
 if(!r||r.changes)return null
 const rides=r.legs.filter(q=>q.kind!=='walk')
 const leg=rides[0]
 if(rides.length!==1||!leg.headway||leg.changes||!Number.isFinite(leg.wait))return null
 const half=leg.headway/2
 if(Math.abs(leg.wait-((leg.margin||0)+s.wait*60+half))>.5)return null
 const arrival=x=>s.time+Math.max(1,Math.ceil((r.sec+x)/60))
 return {early:arrival(-half),nominal:arrival(0),late:arrival(half),interval:leg.headway}
}
function waitCard(c,s,r,clock,duration){
 const q=waitTrial(s,r),{t}=c
 if(!q)return ''
 const points=[[t('剛好趕上','Right away'),q.early],[t('等半個班距','Half an interval'),q.nominal],[t('剛好錯過','Just missed it'),q.late]]
 return `<section class="hk-wait-try"><strong>${t('如果剛好錯過一班呢？','What if I just miss it?')}</strong>
 <div>${points.map(([label,at])=>`<div><small>${label}</small><b>${clock(at)}</b></div>`).join('')}</div>
 <small>${t('假設每隔 '+duration(q.interval)+' 一班，只改等候時間。三個到達時間均屬試算，並非實際班次。','Assume a service every '+duration(q.interval)+'. Only the wait changes. These are arrival scenarios, not a timetable.')}</small></section>`
}
export function explain(c,g,s,r){
 const {b,t,e,en}=c
 const {name,day,legend,tripName,distance,duration,minute,stop,local,railName,clock}=language(c,g)
 const kmh=s.speed+t(' 公里／小時',' km/h')
 let elapsed=0
 const pie=splitTime(r.legs),details=[]
 const start=pinTitle(g.places,s.a,en()),end=pinTitle(g.places,s.b,en())
 for(const leg of r.legs){
  const from=s.time+elapsed/60,at=from+leg.wait/60
  elapsed+=leg.sec
  let label=tripName(leg),detail='',metric='',foot=''
  if(leg.kind==='walk'){
   if(leg.meters<.5)continue
   if(leg.transfer)label=t('步行轉乘','Transfer on foot')
   else if(leg.stop!==undefined)label=leg.reverse?t('步行至終點','Walk to B'):t('步行到站','Walk to stop')
   metric=distance(leg.meters)
   const extras=[leg.flags&4?t('樓梯','stairs'):'',leg.flags&8?t('天橋','footbridge'):'',leg.flags&32?t('行人隧道','subway'):''].filter(Boolean)
   detail=[kmh,leg.lights?t('等候 '+leg.lights+' 次過路燈','Wait at '+leg.lights+' signals'):'',...extras].filter(Boolean).join(' · ')
   if(leg.interchange)foot=t('這是站內轉乘的估算步程，未計等候升降機的時間。','Estimated station transfer. Lift waiting time is excluded.')
   else if(leg.lead)foot=t('包括約 '+Math.round(leg.lead)+' 米估算接駁。','Includes about '+Math.round(leg.lead)+' m of approximate access links.')
  }else if(leg.kind==='car'){
   const lead=leg.a.sec+leg.b.sec
   metric=distance(leg.meters)
   label+=leg.main?' · '+local(g.roads.streets[leg.main]):''
   const rows=[
    t('行車','Driving')+' '+duration(leg.sec-lead-leg.parking),
    t('接駁步程','Access')+' '+distance(leg.lead)+' · '+duration(lead),
    (s.park?t('停車','Parking'):t('上落客','Drop-off'))+' '+duration(leg.parking)+' · '+dollars(s.park*10),
    t('行車成本','Running cost')+' '+dollars(s.fuel)+t('／公里','/km')+' → '+dollars(leg.gas),
    ...leg.tolls.map(q=>local(g.roads.prices[q.k-1])+' · '+clock(q.m)+' · '+dollars(q.fee))]
   detail=rows.join('\n')
   foot=t('按里程計，'+leg.observed+'% 有該時段的歷史車速，其餘按道路類別和車速限制估算。','Historical speeds cover '+leg.observed+'% of the drive by distance. Other sections use road class and speed limits.')
  }else{
   metric=dollars(leg.fare)
   const body=[]
   if(leg.kind==='rail'){
    label+=' · '+leg.codes.map(railName).join(' → ')
    const station=k=>local(g.lines.stations[k])+t('站',' Station')
    body.push((leg.insideA?station(leg.a):stop(leg.from))+' → '+(leg.insideB?station(leg.b):stop(leg.to)))
    body.push(t('進站 ','Entry ')+duration(leg.enter)+' · '+t('出站 ','Exit ')+duration(leg.leave))
    const codes=leg.codes.filter(k=>k!=='W')
    trainBoardings(leg).forEach(({offset,station:k,wait},i)=>{
     body.push((i?t('轉乘 ','Change '):t('預計上車 ','Board '))+clock(from+offset/60)+' · '+station(k)+' · '+railName(codes[i])+' · '+t('候車 ','Wait ')+duration(wait))
    })
    body.push(t('列車行駛 ','Train ride ')+duration(leg.ride)+(leg.exchange?' · '+t('轉綫步行 ','Interchange walk ')+duration(leg.exchange):''))
    foot=t('進出站及轉綫步程按步速估算。各站以虛線連接。','Station walks use your walking speed. Dashed lines join stations.')
   }else{
    body.push(stop(leg.from)+' → '+stop(leg.to),direction(c,g,leg,stop))
    if(leg.kind==='bus')label+=' · '+leg.r.op
    const ferry=leg.kind==='ferry'
    body.push((ferry?t('預計上船 ','Board ferry '):t('預計上車 ','Board '))+clock(at)+' · '+t('等候 ','Wait ')+duration(leg.wait)+' · '+(ferry?t('航程連上落船 ','Sailing & boarding '):t('乘搭 ','Ride '))+duration(leg.sec-leg.wait))
    if(leg.headway)body.push(t('估計班距 ','Estimated interval ')+duration(leg.headway))
    if(leg.kind==='light')foot=t('輕鐵只比較直達路線。','Only direct Light Rail trips are compared.')
    if(leg.departure)foot=t('上學日特別班次。屯門碼頭於 07:20 和 07:35 開出。中途站時間為估算。週末、學校假期及公眾假期不設服務。','School-day special. Pier departures at 07:20 and 07:35. Intermediate times estimated. No service on weekends, school or public holidays.')
    if(leg.margin)foot=t('等候包括至少 '+leg.margin+' 秒上車或上船準備時間。','Wait includes at least '+leg.margin+' seconds to prepare for boarding.')
    if(leg.r.op==='LRTFeeder'&&s.adult===2)foot+=' '+t('新界西北港鐵巴士。此票價須使用有學生身分的個人八達通。','Northwest MTR Bus. Requires a Personalised Octopus with Student Status.')
    if(leg.standard)foot+=' '+t('未套用小童優惠，此程以原價估算。','The regular fare is used on this leg. Child reductions may differ.')
    if(!leg.r.detailed)foot+=' '+t('虛線按車站或碼頭順序連接。','Dashed lines connect stops or piers in order.')
    if(leg.kind==='ferry')foot+=' '+t('已計上落船 2 分鐘。','Includes 2 min to board and exit.')
   }
   detail=body.join('\n')
  }
  details.push(`<div class="hk-leg" style="--ink:${hue[leg.kind]}"><time>${clock(from)}</time>${symbol(leg.kind,19)}<div><h4>${e(label)}</h4><span>${duration(leg.sec)} · ${metric}</span><p>${e(detail)}</p>${foot?`<small>${e(foot.trim())}</small>`:''}</div></div>`)
 }
 const rideLabel=r.kind==='car'?t('行車及停車','Drive & stops'):r.legs.some(l=>l.kind==='ferry')?t('乘搭及上落船','Ride & boarding'):t('車程','Ride')
 const parts=[[pie.walk,t('步行','Walk'),'#b3541f'],[pie.wait,t('等候','Waiting'),'#e9ad34'],
  [pie.change,t('轉乘步行','Change on foot'),'#7453a5'],[pie.ride,rideLabel,'#116d87']].filter(([n])=>n>0)
 const chart=`<div class="hk-bar" aria-hidden="true">${parts.map(([n,,color])=>`<i style="width:${100*n/r.sec}%;background:${color}"></i>`).join('')}</div>
 <div class="hk-breakdown">${parts.map(([n,x,color])=>`<span><em style="background:${color}"></em>${x} <b>${duration(n)}</b></span>`).join('')}</div>`
 const arrival=clock(s.time+r.minutes)
 c.show(name(r),`<section class="hk-detail">
  <div class="hk-total"><div><small>${day(s.day)} · ${clock(s.time)} → ${arrival}</small><b>${minute(r.minutes)}</b></div><div><small>${legend(s)} · ${t('總費用','Total')}</small><b>${dollars(r.fare)}</b></div></div>
  ${chart}
  ${waitCard(c,s,r,clock,duration)}
  <div class="hk-leg-list"><strong>A　${e(start)}</strong>${details.join('')}<strong>B　${e(end)} · ${arrival}</strong></div>
  <p class="hk-help">${t('全程分鐘數向上取整，各段時間四捨五入至小數一位。轉乘步行另列，未計轉乘優惠。教學估算不作導航。','Whole-trip minutes round up. Parts round to tenths, with transfer walks listed separately. Transfer discounts excluded. For learning only.')}</p>
  <div class="hk-row">${b('hk-data',ico('info')+t('計算方法','Method'),'')}${b('hk-stats',ico('compare')+t('比較時段','Try other times'),'primary')}</div>
 </section>`)
}
export function dataNotes(c,g){
 const {t,show,b}=c
 const groups=[
  [t('哪些來自公開資料？','What comes from open data?'),t('地政總署的行人路網和建築物、規劃署的土地用途、房屋委員會屋邨屋苑及教育局校址。地圖以香港 1980 方格網繪製。學校和屋苑以代表點顯示，並非指定出入口。','Lands Department pedestrian network and buildings, Planning Department land use, Housing Authority estates and EDB schools. The map uses Hong Kong 1980 Grid. School and estate markers are representative points, not gates.')],
  [t('比較範圍','What is compared'),t('步行、私家車、巴士、小巴、港鐵、輕鐵、電車及渡輪。到站步程每端通常上限 1.65 公里，港鐵站為 1.95 公里。車站較少又找不到合適班次時可放寬至 2.25 公里。全程步行上限 12 公里。只比較列出的候選路線，全程上限 300 分鐘。另可查看步程合共不超過 2.35 公里的其他直達車。','Walk, drive, bus, minibus, MTR, Light Rail, tram and ferry. Walks to stops at either end are normally limited to 1.65 km, or 1.95 km for MTR. In sparse areas with no suitable services the limit can rise to 2.25 km. Walk-only trips are capped at 12 km. Only listed candidates up to 300 minutes are compared.')],
  [t('路網及轉乘','Network and transfers'),t('10,066 個站點及出入口中有 10,009 個接上行人路網，站間有 96,188 條單向步行接駁。比較直達、一次車船轉乘及港鐵兩端的接駁。一般轉乘步程上限 265 米，涉及碼頭或港鐵站為 480 米，渡輪與港鐵之間最多 990 米。輕鐵只比較直達路線。','10,009 of 10,066 stops and entrances connect to footpaths. There are 96,188 directed walking links between stops. We compare direct rides, one surface transfer and connections at both ends of MTR journeys. Transfers allow 265 m or 480 m near MTR or ferry stops. Ferry-to-MTR links can reach 990 m. Light Rail is direct only.')],
  [t('實線、虛線和步行','Lines and walking'),t('實線沿道路或已配對的公共交通路線。點線表示步行，虛線表示估算接駁或按站序連線。行人路網有 563,497 個節點和 624,329 段路，長約 9,153 公里。按步速和燈位計時。已知每日開放時段的通道須涵蓋出發後整段 300 分鐘才供搜尋使用。未核實閘門、私有通道、樓梯及無障礙設施。','Solid lines follow roads or matched transport routes. Dots show walks. Dashes can indicate access estimates or connections between stops. The walking network has 563,497 nodes and 624,329 links covering about 9,153 km. Times include walking pace and crossing delays. Where daily hours are known, a passage must stay open for the full 300-minute search window. Gates, private access, stairs and accessibility are unverified.')],
  [t('等候和班次','Waits and services'),t('運輸署班次與站序按 2026 年 12 月 7 至 13 日取樣。定時班次按開車時間，頻密班次以半個班距估算。首次乘巴士、小巴或電車至少預留 45 秒，上船 60 秒，轉乘這些交通工具 75 秒。未加自訂等候前，略去候車超過 40 分鐘或候船超過 75 分鐘的組合。中途站時間按路段比例估算。','Transport Department stops and services for 7–13 Dec 2026. We use scheduled departures or half a service interval. First boarding allows at least 45 seconds for buses, minibuses and trams or 60 seconds for ferries. Connections to these modes allow 75 seconds. Base waits over 40 minutes are skipped, or 75 minutes for ferries. Times between stops are interpolated.')],
  [t('港鐵及輕鐵','MTR and Light Rail'),t('港鐵涵蓋 93 站，輕鐵涵蓋 68 站、11 條路綫。按路綫、星期及時段，以半個班距估算候車。港鐵進出站及轉綫按步速估算，轉綫後再計候車。自訂額外等候只在首次乘搭港鐵時加入。未涵蓋機場快綫和部分口岸。','The model covers 93 MTR stations and 68 Light Rail stops on 11 Light Rail routes. Expected waits use half the interval for the line, day and time. MTR access and transfers use your walking speed. We add another wait after each change, with your extra delay added only on the first MTR boarding. Airport Express and some boundary stations are outside scope.')],
  [t('上學日特別班次','School-day service'),t('星期一至五假定為正常上課日。另計輕鐵 506P 屯門碼頭 07:20、07:35 的班次，經屯門和杯渡往兆康。中途時間按共用路段或站距推算。沒有計入按需要加開的班次、改綫後的延續行程或學校假期。','Monday–Friday are treated as school days. Two 506P trips leave Tuen Mun Ferry Pier at 07:20 and 07:35 for Siu Hong via Tuen Mun and Pui To. Intermediate times use shared track or distance. School holidays, on-demand extras and through-running beyond the terminus are not modelled.')],
  [t('私家車和隧道','Driving and tolls'),t('按運輸署道路網的行車方向、部分私家車限制和禁止轉彎計算。優先參考相近時段的歷史車速中位數，缺少紀錄時按道路類別、車速限制和繁忙時段估算。部分路口另計等燈及轉彎時間。隧道按估計抵達收費點的時間計。未計即時封路、折舊及回程。','Transport Department roads include travel direction, modelled car restrictions and prohibited turns. We use median historical speeds near the trip time. Missing data is estimated from road class, speed limits and peak hours. Some lights and turns add time. Tolls use estimated crossing times. No live closures, depreciation or return trip.')],
  [t('車費及全組預算','Fares and group budget'),t('全組採用同一票種。港鐵、輕鐵及新界西北港鐵巴士按八達通車費估算，學生須有獲批的學生身分，其他交通工具的學生價按成人價。巴士及小巴按站對票價，主要專營巴士小童半價向上取至一角。電車、天星小輪和香港仔至鴨脷洲 S1 街渡另計小童票價，尖沙咀至中環按普通上層收費。未取得小童價時採用原價。未計轉乘優惠、月票或特別節日。私家車費用按一輛車計算。','The group uses one fare type. MTR, Light Rail and Northwest MTR Bus use Octopus fares, with approved status for student fares. Students pay adult prices on other modes in this model. Buses and minibuses use stop-pair fares. Child fares on major franchised buses are half, rounded up to ten cents. Child prices for trams, the Aberdeen–Ap Lei Chau S1 ferry and Star Ferry are included, using the upper deck to Central. Otherwise regular fare applies. Discounts, passes and special holidays are excluded. Driving costs cover one shared car.')],
  [t('保護地點私隱','Location privacy'),t('地圖資料隨作品提供，不讀取裝置定位。搜尋及試算在本機完成。下載的工作檔包括兩個選點，只供自己保留。分享時請使用不顯示地點的比較表。','Bundled map. No GPS. Search and modelling stay on the device. Your saved work contains both pins. Keep it private. Share the comparison sheet without locations instead.')]
 ]
 show(t('地圖與估算方法','Map and model'),`<div class="hk-notes"><p class="hk-tip">${t('這是學習模型，請勿依照地圖出行。實測須由成人陪同，停定後才記錄。','For learning, not directions. Only record observations when stationary with an adult.')}</p>
 ${groups.map(([name,body],i)=>`<details ${i===0?'open':''}><summary>${name}</summary><p>${body}</p></details>`).join('')}
 <small>© ${t('香港特別行政區政府 · 教育局、地政總署、規劃署、運輸署及房屋委員會。車資參考港鐵、香港電車及天星小輪。詳見隨附資料來源。','HKSAR Government · EDB, LandsD, PlanD, TD and HA. Fares from MTR, Hong Kong Tramways and Star Ferry. See bundled source notes.')}</small></div>`)
}
