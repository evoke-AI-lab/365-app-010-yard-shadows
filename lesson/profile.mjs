import {validState} from './atlas/state.mjs'
import {openingMap} from './atlas/school-examples.mjs'
import geometry from './roads.json' with {type:'json'}
export {geometry}
import data from './mobility.json' with {type:'json'}
import {walkData,startsByGame,dests,sizes,stationIndex,legacyPair,entryRoad,signFor,signRoad,itinerary,directWalk,boardNames,alightNames} from './places.mjs'
import {integer,exact} from './work.mjs'
export const slots=data.cols
export {walkData,startsByGame,dests,signFor as lane}
export const kinds=[['ship','rail','CH','EH'],['foot','bus','train'],['WH','CH','EH']]
export const labels={
 ship:['天星小輪','Star Ferry'],rail:['港鐵轉車','MTR via Hung Hom'],foot:['步行','Walk'],bus:['九巴 1 號','KMB 1'],train:['港鐵荃灣綫','Tsuen Wan Line'],
 CH:['私家車 · 紅隧','Car · Cross-Harbour'],WH:['私家車 · 西隧','Car · Western'],EH:['私家車 · 東隧','Car · Eastern']}
export const origins=[startsByGame[0][0],startsByGame[1][0],...startsByGame[2].slice(0,2)]
export const days=[['一','Mon'],['二','Tue'],['三','Wed'],['四','Thu'],['五','Fri'],['六','Sat'],['日','Sun']]
export const settings={day:[0,6],time:[465,1170],dest:[0,sizes(dests)],from:[0,sizes(startsByGame)],speed:[2,7],signals:[0,120],wait:[0,25],traffic:[50,200],petrol:[0,50],park:[0,100],search:[0,20],people:[1,5],kids:[0,4],budget:[0,200],railWait:[0,12]}
export const initial=i=>i===3?openingMap():({day:i===2?4:6,time:i===2?1050:540,from:0,dest:0,speed:4,signals:30,wait:0,traffic:100,petrol:18,park:12,search:5,people:1,kids:0,budget:i===2?80:15,railWait:3,goal:'time',bet:'',reveal:false,rounds:[],field:[],paces:[],note:''})
// An optional bell follows this task and its history. Old work has no plan.
const confKeys=[...Object.keys(settings),'goal','bet']
const conf=x=>Object.fromEntries((x.plan?[...confKeys,'plan']:confKeys).map(k=>[k,x[k]]))
const validPlan=p=>exact(p,['bell','early','school','capped'])&&integer(p.bell,465,1260)&&p.bell%5===0&&
 integer(p.early,0,30)&&p.early%5===0&&typeof p.school==='boolean'&&typeof p.capped==='boolean'
const known=(s,keys)=>exact(s,keys)||(exact(s,[...keys,'plan'])&&validPlan(s.plan))
const validDraft=(s,i)=>{
 const keys=Object.keys(initial(i))
 if(known(s,keys))return true
 const q=s?.study
 return known(s,[...keys,'study'])&&exact(q,['key','school'])&&
  ['minutes','total'].includes(q.key)&&typeof q.school==='boolean'
}
const check=(s,i)=>Object.entries(settings).every(([k,[a,b]])=>k==='speed'?typeof s.speed==='number'&&integer(s.speed*10,a*10,b*10):integer(s[k],a,b))&&s.kids<s.people&&s.time%5===0&&s.from<startsByGame[i].length&&s.dest<dests[i].length&&['time','price','budget'].includes(s.goal)&&(!s.bet?s.bet==='':kinds[i]?.includes(s.bet)||s.bet==='none'&&s.goal==='budget')
export function valid(s,i=0){
 if(i===3)return validState(s)
 return !!(validDraft(s,i)&&check(s,i)&&typeof s.reveal==='boolean'&&(!s.reveal||s.bet)&&typeof s.note==='string'&&s.note.length<=360&&
 Array.isArray(s.paces)&&s.paces.length<=(i===2?0:24)&&s.paces.every(q=>exact(q,['m','ds'])&&lengths.includes(q.m)&&integer(q.ds,1,3600))&&
 Array.isArray(s.field)&&s.field.length<=80&&s.field.every(x=>exact(x,['route','dest','from','seconds','tag'])&&kinds[i].includes(x.route)&&integer(x.dest,0,dests[i].length-1)&&integer(x.from,0,startsByGame[i].length-1)&&integer(x.seconds,1,21600)&&['am','pm','other'].includes(x.tag))&&
 Array.isArray(s.rounds)&&s.rounds.length<=30&&s.rounds.every(x=>known(x,confKeys)&&x.bet&&check(x,i)))
}
export const stamp=n=>[Math.floor(n/60)%24,n%60].map(x=>String(x).padStart(2,'0')).join(':')
export const money=c=>'$'+(c/100).toFixed(2).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1')
export const toll=(id,day,m)=>data.tolls[day===6?2:id==='WH'?0:1].filter(([a])=>a<=m).at(-1)[1]
export function sample(location,id,day,m){
 const row=data.weeks[day][Math.min(156,Math.max(0,Math.round((m-420)/5)))]
 const j=data.cols.indexOf(location+'.'+id)
 return j<0||!row[j+1]?null:{at:row[0],min:row[j+1],location}
}
export function statistics(values){
 if(!values.length)return null
 const a=[...values].sort((x,y)=>x-y),n=a.length
 return {n,min:a[0],max:a[n-1],mean:a.reduce((x,y)=>x+y,0)/n,median:(a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2,range:a[n-1]-a[0]}
}
export function rank(routes,goal,budget){
 const pool=routes.filter(r=>goal!=='budget'||r.total<=budget*100)
 const k=goal==='price'?'total':'minutes',low=Math.min(...pool.map(x=>x[k]))
 return pool.filter(x=>x[k]===low)
}
export function play(s){
 return {...s,reveal:true,rounds:[...s.rounds,conf(s)].slice(-30)}
}
const piece=(zh,en,minutes=0,cents=0,src='model')=>({zh,en,minutes,cents,src})
const route=(id,parts,details={})=>({id,parts,total:parts.reduce((a,p)=>a+p.cents,0),minutes:parts.reduce((a,p)=>a+p.minutes,0),...details})
export function roadLinks(s,i,id){
 const route=signRoad(s,i,id),access=entryRoad(s,i)
 if(!route)throw Error('Unsupported route')
 return {...route,m:route.m+(access?.m||0),line:access?[...access.line.slice(0,-1),...route.line]:route.line}
}
// Travel on road links outside the sign: a teachable 30 km/h moving speed,
// plus a configurable mean wait at each modelled signal. Both are estimates.
const mins=(metres,signals,s)=>metres/500+signals*s.signals/60
export function tickets(s,id){
 let adult,child
 if(id==='ship'){adult=s.day>=5?650:500;child=s.day>=5?390:290}
 else if(id==='rail'||id==='train'){
  const code=id==='rail'?'94-80':'3-'+(stationIndex(s)+4)
  adult=data.rail[code]*10;child=data.childRail[code]*10
 }else if(id==='bus'){adult=data.bus*10;child=Math.ceil(data.bus/2)*10}
 else return null
 const kids=s.kids||0
 return {adult,child,kids,adults:s.people-kids,total:adult*(s.people-kids)+child*kids}
}
export function calculate(s,i){
 const {time:m,day:d}=s,trip=itinerary(s,i),original=legacyPair(s,i)
 const walk=(k,cross=walkData[k][2]||0)=>{
  const dist=walkData[k][0],sec=dist*3.6/s.speed+s.signals*cross
  return piece('步行 '+dist+' 米'+(cross?' ＋ '+cross+' 次等燈':''),'Walk '+dist+' m'+(cross?' + '+cross+' crossings':''),sec/60,0,'land')
 }
 const byFoot=key=>key?[walk(key)]:[]
 const rail=(id,min,cross,[a,b])=>{
  const [zh,en]=cross?['會展經紅磡轉車至尖東','Exhibition Centre via Hung Hom to East TST']:
   original?['尖沙咀乘荃灣綫','From Tsim Sha Tsui']:
   ['尖沙咀 → '+dests[1][trip.j][0],'Tsim Sha Tsui → '+dests[1][trip.j][1]]
  return route(id,[walk(a),piece('進出車站','Station access',4),piece('等車','Wait',s.railWait),
   piece(zh,en,min,tickets(s,id).total,'mtr'),...byFoot(b)])
 }
 const road=x=>x*s.traffic/100
 function car(id){
  const leg=roadLinks(s,i,id),pre=entryRoad(s,i)
  const [entry,exit]=trip.car||[],approach=byFoot(entry)
  const access=pre?mins(pre.m,pre.lights,s):0
  const at=m+(approach[0]?.minutes||0)+road(access)
  const src=sample(signFor(s,i),id,d,at)
  if(!src)return null
  // The signs are a finite archive. A long approach can run past the final sample.
  if(at>data.weeks[d].at(-1)[0])src.boundary=true
  const tail=mins(leg.beyond,leg.lights,s)
  const km=leg.m/1000
  const travel=road(src.min)
  // A simulated toll point about 65% of the sign segment. Never a toll quote.
  const when=Math.floor(at+travel*.65),fee=toll(id,d,when)
  return route(id,[...approach,...(access?[piece('駛到路牌 · '+pre.m+' 米','To sign · '+pre.m+' m',road(access),0,'irn')]:[]),
   piece(src.location+' → '+id+' · '+stamp(src.at)+' 原值 '+src.min+' 分'+(src.boundary?'（沿用最後紀錄）':''),
    src.location+' → '+id+' · '+stamp(src.at)+' base '+src.min+' min'+(src.boundary?' (last reading held)':''),travel,0,'td'),
   piece('接駁路段 '+leg.beyond+' 米 · '+leg.lights+' 個燈位','Onward '+leg.beyond+' m · '+leg.lights+' signals',road(tail),0,'irn'),
   piece(exit?'泊車及步行至路邊':'泊車及步行',exit?'Park and reach street':'Park and walk',s.search,s.park*100),...byFoot(exit),
   piece('約 '+stamp(when)+' 通過收費點','Estimated toll point '+stamp(when),0,fee*100,'toll'),
   piece('行車約 '+km.toFixed(1)+' 公里','Driving ~'+km.toFixed(1)+' km',0,Math.round(leg.m*s.petrol/100),'irn')],{car:true,src,fee,when,metres:leg.m,lights:leg.lights+(access?pre.lights:0)})
 }
 const wait=h=>piece('候車或候船 · 約半班距及額外等候','Half a headway + extra wait',h/2+s.wait,0,'wait')
 if(i===0){
  const [a,b]=trip.ship,before=byFoot(a),at=m+(before[0]?.minutes||0)
  const fc=d===6?at<780?20:12:at<472?11:at<552?8:at<1008?12:at<1104?8:12
  return [route('ship',[...before,wait(fc),piece('上落船','Board and exit',2),piece('天星小輪 · 航行','Star Ferry · crossing',8,tickets(s,'ship').total,'ferry'),...byFoot(b)]),
   rail('rail',9,1,trip.rail),car('CH'),car('EH')].filter(Boolean)
 }
 if(i===1){
  const {j,start}=trip,access=walk(trip.bus[0])
  // Keep the original challenges' departure-slot rule. Other journeys estimate
  // the headway at the time of reaching the chosen boarding stop.
  const at=original?m:m+access.minutes
  const [, ,interval]=data.heads[d===6?2:d===5?1:0].find(([start,end])=>at>=start&&at<end)
  const [zh,en]=alightNames[j],board=boardNames[start-1]
  const ride=[7,13,19][j]-[0,3,5][start-1]
  return [route('foot',[walk(trip.foot,directWalk(s).n)]),
   route('bus',[access,wait(interval),
    piece('九巴 1 號 · '+(original?'':board[0]+' → ')+zh,'KMB 1 · '+(original?'':board[1]+' → ')+en,road(ride),tickets(s,'bus').total,'bus'),
    walk(trip.bus[1])]),rail('train',[2,4,6][j],0,trip.train)]
 }
 return [car('WH'),car('CH'),car('EH')].filter(Boolean)
}
export function series(s,i){
 return days.map((_,day)=>{
  const r=calculate({...s,day},i)
  return {day,r,w:rank(r,s.goal,s.budget).map(a=>a.id)}
 })
}
export function checkLive(xml,site){
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.querySelector('parsererror'))throw Error()
 const list=[]
 for(const node of doc.getElementsByTagNameNS('*','jtis_journey_time')){
  const f=k=>node.getElementsByTagNameNS('*',k)[0]?.textContent.trim()
  if(f('LOCATION_ID')!==site)continue
  const id=f('DESTINATION_ID'),stamp=f('CAPTURE_DATE'),n=+f('JOURNEY_DATA'),ok=f('JOURNEY_TYPE')==='1'
  if(!['CH','WH','EH'].includes(id)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(stamp)||list.some(v=>v.id===id))continue
  list.push({id,stamp,min:ok&&integer(n,1,99)?n:null})
 }
 if(!list.length)throw Error()
 return list
}

export const fieldSet=(s,id,period='all')=>s.field.map((v,index)=>({...v,index})).filter(q=>q.dest===s.dest&&q.from===s.from&&q.route===id&&(period==='all'||period===q.tag))
// Later trips need not be slower. Enumerate the five-minute slots backwards
// rather than assuming that a route's arrival time is monotone in departure.
export function arrive(s,i,by,weekdays=false){
 const eligible=r=>s.goal!=='budget'||r.total<=s.budget*100
 const grouped=series(s,i).slice(0,weekdays?5:7)
 const rows=kinds[i].map(id=>{
  const days=grouped.map(({day,r})=>{
   const q=r.find(v=>v.id===id),eta=q?s.time+q.minutes:null
   const over=q?!eligible(q):false
   return {day,eta,over,total:q?.total??null,success:eta!==null&&eta<=by&&!over}
  })
  return {id,days,succeeded:days.filter(x=>x.success).length,latest:null}
 })
 for(let time=Math.min(settings.time[1],5*Math.floor((by-1)/5));time>=settings.time[0]&&rows.some(x=>x.latest===null);time-=5){
  const candidates=grouped.map(({day})=>calculate({...s,day,time},i))
  for(const row of rows){
   if(row.latest===null&&candidates.every(routes=>routes.some(r=>r.id===row.id&&time+r.minutes<=by&&eligible(r))))row.latest=time
  }
 }
 return rows
}
export function tradeoff(routes){
 const fast=rank(routes,'time',0).sort((a,b)=>a.total-b.total)[0]
 const cheap=rank(routes,'price',0).sort((a,b)=>a.minutes-b.minutes)[0]
 const saved=cheap.minutes-fast.minutes
 return {fast,cheap,saved,diff:fast.total-cheap.total}
}

// A course is homogeneous. We never combine a 10 m stopwatch time with a 20 m time.
// A speed outside the supported range remains observable; never clamp it to a false result.
export const lengths=[10,20,30,50]
export function paceStats(paces,m){
 const times=paces.map((v,index)=>({...v,index})).filter(v=>v.m===m)
 if(!times.length)return null
 const t=statistics(times.map(x=>x.ds)),kmh=36*m/t.median,usable=kmh>=settings.speed[0]&&kmh<=settings.speed[1]
 return {times,n:t.n,median:t.median/10,mean:t.mean/10,range:t.range/10,kmh,usable,speed:usable?Math.round(kmh*10)/10:null}
}
