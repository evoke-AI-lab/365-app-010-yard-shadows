// No storage or browser state. Times are minute offsets in HKT and costs are integer cents.
import {arrive,kinds,series,statistics} from './profile.mjs'

export const proposedPlan=s=>s.plan??{bell:s.time+25,early:0,school:false,capped:s.goal==='budget'}
const outcome=(s,eta,total)=>{
 if(eta===null||total===null)return {at:null,margin:null,left:null,status:'missing'}
 // Round up arrival, never a fractional minute of lateness down to success.
 const at=Math.ceil(eta),margin=s.plan.bell-s.plan.early-at
 const left=s.plan.capped?s.budget*100-total:null
 const over=left!==null&&left<0
 return {at,margin,left,status:over?(margin<0?'both':'over'):(margin<0?'late':'ok')}
}
export const decision=(s,r)=>r?outcome(s,s.time+r.minutes,r.total):outcome(s,null,null)

// The race and the arrival target are separate questions. A cheapest winner can still miss the bell.
export function planRows(s,i){
 const {bell,early,school,capped}=s.plan
 const rows=arrive({...s,goal:capped?'budget':'time'},i,bell-early,school)
 return rows.map(row=>({...row,days:row.days.map(d=>({...d,...outcome(s,d.eta,d.total)}))}))
}

export function costParts(r){
 if(!r.car)return null
 const sum=src=>r.parts.filter(p=>p.src===src).reduce((n,p)=>n+p.cents,0)
 return {toll:sum('toll'),running:sum('irn'),parking:sum('model')}
}

// Rows with missing days remain visible but cannot win a comparison of full periods.
export function distributions(s,i,key,school){
 const week=series(s,i).slice(0,school?5:7)
 const rows=kinds[i].map(id=>{
  const points=week.map(({day,r})=>({day,value:r.find(q=>q.id===id)?.[key]??null}))
  const sorted=points.filter(p=>p.value!==null).sort((a,b)=>a.value-b.value||a.day-b.day)
  const stats=statistics(sorted.map(q=>q.value))
  return {id,points,sorted,stats,wins:week.filter(d=>d.w.includes(id)).length}
 })
 const full=rows.filter(q=>q.stats?.n===week.length)
 const low=Math.min(...full.map(q=>q.stats.range))
 return {week,rows,steady:full.filter(q=>q.stats.range===low).map(q=>q.id)}
}

export function appendEvidence(note,sentence){
 if(note.split('\n').includes(sentence))return note
 const next=note?note+'\n'+sentence:sentence
 return next.length>360?null:next
}

// The ferry may include a walk at either or both piers. Group by source,
// not position, keeping the three original legend keys and their colours.
export function ferryBreakdown(r){
 const groups=[['waiting','wait'],['board','model'],['ride','ferry'],['walkKey','land']]
 const parts=groups.map(([key,src])=>({key,minutes:r.parts.filter(p=>p.src===src).reduce((n,p)=>n+p.minutes,0)}))
 return parts.filter(p=>p.key!=='walkKey'||p.minutes>0)
}
