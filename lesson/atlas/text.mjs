import {modes,ico,hue} from './icons.mjs'
import {railLabels} from './rail.mjs'

export const week=[['星期一','Mon'],['星期二','Tue'],['星期三','Wed'],['星期四','Thu'],['星期五','Fri'],['星期六','Sat'],['星期日','Sun']]
export const time=x=>String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(Math.floor(x%60)).padStart(2,'0')
export const dollars=fee=>'$'+(fee%10?(fee/10).toFixed(1):fee/10)
export const number=x=>String(Math.round(x*10)/10)
export const symbol=(kind,size=22)=>`<span class="hk-mode" style="--ink:${hue[kind]}">${ico(kind,size)}</span>`
export function language(c,g){
 const {t,en,e}=c
 const local=row=>row?.[+en()]||row?.[0]||''
 const kind=k=>local(modes[k])
 const distance=n=>n<1000?Math.round(n)+t(' 米',' m'):number(n/1000)+t(' 公里',' km')
 const minute=n=>n+t(' 分鐘',' min')
 const clock=at=>(at>=1440?t('翌日 ','+1d '):'')+time(at)
 const duration=sec=>minute(number(sec/60))
 const tripName=leg=>{
  if(leg.kind==='bus'){
   const type=leg.r.op==='GMB'?t('小巴','Minibus'):t('巴士','Bus')
   return type+(leg.r.code?' '+leg.r.code:'')
  }
  if(leg.kind==='light')return kind('light')+' '+leg.r.code
  if(leg.kind==='rail')return t('港鐵','MTR')
  if(leg.kind==='ferry'&&[7030,7031].includes(leg.r.uid))return t('天星小輪','Star Ferry')
  return kind(leg.kind)
 }
 const railName=k=>local(railLabels[k])
 const lineName=(leg,full=false)=>{
  if(leg.kind==='rail')return leg.codes.filter(k=>k!=='W').map(k=>full||!en()?railName(k):k).join(' → ')
  if(leg.kind==='car'){
   const via=leg.via||leg.tolls[0]?.k
   return via?local(g.roads.prices[via-1]):local(g.roads.streets[leg.main])
  }
  if(leg.kind==='bus')return tripName(leg)
  return tripName(leg)
 }
 const name=r=>{
  const rides=r.legs.filter(z=>z.kind!=='walk')
  if(!rides.length)return t('全程步行','Walk all the way')
  if(rides.length>1)return rides.map(tripName).join(' → ')
  const leg=rides[0],line=lineName(leg,true)
  if(leg.kind==='bus'||leg.kind==='ferry'||leg.kind==='tram'||leg.kind==='light')return tripName(leg)
  if(leg.kind==='rail'&&leg.codes.length>1)return t('港鐵轉綫','MTR transfer')
  return tripName(leg)+(line?' · '+line:'')
 }
 const stop=i=>local(g.lines.stops[i])
 const title=(r,s)=>name(r)+' · '+minute(r.minutes)+' · '+dollars(r.fare)
 const day=n=>local(week[n])
 const legend=(s)=>[s.crowd+t(' 人',' ×'),s.adult===2?t('學生','Student'):s.adult?t('成人','Adult'):t('小童','Child')].join(' ')
 return {local,minute,kind,distance,duration,tripName,lineName,railName,stop,name,title,day,legend,clock}
}
