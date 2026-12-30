// Minutes. MTR Service Hours, consulted 29 Dec 2026. Midpoints where the
// operator publishes a range. Period boundaries are a classroom assumption.
const intervals={
 ISL:[1.9,2.1,4.3,3.9,4.3],TWL:[2.1,2.1,4.25,3.2,4.05],
 KTL:[2.1,2.3,4.25,3.75,4.05],WHA:[4.3,4.6,4.25,5.2,5.6],
 TKL:[2.2,2.2,5.25,2.35,5.25],POA:[3.25,3.25,5.25,3.75,5.25],LHP:[6.7,6.7,11.5,6.7,11.5],
 SIL:[3.3,3.3,6.25,5.35,6],TCL:[3.5,4,8.5,8.25,8.25],TUC:[7,6.5,8.5,8.25,8.25],
 DRL:[5,5,7.5,7.5,7.5],TML:[2.85,3.35,6.5,6,6.65],EAL:[4.1,3.2,6,5.9,5.9]
}
export function period(day,at){
 if(day>=5)return day-2
 const m=at%1440
 return m>=420&&m<570?0:m>=1020&&m<1170?1:2
}
export function trainInterval(stations,steps,start,day,minute){
 const mode=steps[start].line
 let line=mode
 // A branch train must serve both the boarding and alighting stations.
 for(let k=start;k<steps.length&&steps[k].line===mode;k++){
  const {a,b}=steps[k],has=name=>stations[a][0]===name||stations[b][0]===name
  if(mode==='KTL'&&has('黃埔'))line='WHA'
  if(mode==='TCL'&&(has('欣澳')||has('東涌')))line='TUC'
  if(mode==='TKL'){
   if(has('康城'))line='LHP'
   else if(line!=='LHP'&&(has('寶琳')||has('坑口')))line='POA'
  }
 }
 const m=minute%1440
 const base=intervals[line][period(day,m)]
 const gap=(day===5&&m>=615&&line==='LHP')?11.5:(day===5&&m>=615&&line==='TKL')?5.25:base
 return Math.round(60*(m<390||m>1350?Math.max(8,gap):gap))
}
