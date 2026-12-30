import {rank} from './profile.mjs'

export function splitDuration(seconds){
 const whole=Math.round(Math.abs(seconds))
 return [Math.floor(whole/60),whole%60]
}

// When a prediction misses, compare the predicted route with the actual winner.
// If the prediction wins, use the next eligible alternative as a reference instead.
export function verdict(s,routes){
 const wins=rank(routes,s.goal,s.budget)
 const picked=routes.find(r=>r.id===s.bet)
 const cap=s.budget*100
 if(!wins.length){
  const cheap=rank(routes,'price',0)[0]
  return {kind:'empty',won:s.bet==='none',lead:null,reference:cheap,short:cheap.total-cap,wins}
 }
 const won=wins.includes(picked),lead=won?picked:wins[0]
 const result={won,lead,wins,room:cap-lead.total}
 if(!picked)return {...result,kind:'available'}
 if(s.goal==='budget'&&picked.total>cap)return {...result,kind:'over',reference:picked,short:picked.total-cap}
 if(won&&wins.length>1)return {...result,kind:'tie'}
 const reference=won?rank(routes.filter(q=>q!==lead),s.goal,s.budget)[0]:picked
 if(!reference)return {...result,kind:'only'}
 return {...result,kind:'compare',reference,seconds:(reference.minutes-lead.minutes)*60,cents:lead.total-reference.total}
}
