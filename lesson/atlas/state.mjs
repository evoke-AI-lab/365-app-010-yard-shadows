import {exact,integer} from '../work.mjs'

// Only a grid point and an optional bundled place key may enter the work file.
// Search strings, GPS data and typed addresses are never kept.
export const examples=[
 [[39415,21654,'e194'],[36433,21869,'s1075']],
 [[38991,27401,'b875'],[37735,26262,'s42']]
]
export const fresh=()=>({
 a:[...examples[0][0]], b:[...examples[0][1]], day:0, time:450, speed:4,
 adult:0, traffic:100, wait:0, park:0, fuel:18, crowd:1, signals:20, target:'time', guess:'', reveal:true, records:[]
})
export const limits={day:[0,6],time:[360,1200],speed:[2,7],adult:[0,2],traffic:[50,200],wait:[0,20],park:[0,100],fuel:[0,50],crowd:[1,5],signals:[0,90]}
const point=a=>a===null || (Array.isArray(a) && a.length===3 && integer(a[0],1,63999) && integer(a[1],1,47999) && typeof a[2]==='string' && /^(?:[pseblmtr]\d{1,5})?$/.test(a[2]))
export const kinds=['walk','bus','rail','car','ferry','tram','light']
function validRecord(r){
 return exact(r,['key','day','time','min','fare','mode','real']) && typeof r.key==='string' && /^[\w:-]{1,80}$/.test(r.key)
   && integer(r.day,0,6) && integer(r.time,360,1200) && integer(r.min,1,3000) && integer(r.fare,0,999999)
   && kinds.includes(r.mode) && (r.real===null||integer(r.real,1,999))
}
export function validState(s){
 const keys=Object.keys(fresh())
 // An extra service is optional. Preserve earlier work files byte for byte
 // when no pin is chosen. Never save the student's search text.
 if(s&&Object.hasOwn(s,'include')){
  keys.push('include')
  if(typeof s.include!=='string'||!/^[BGFTL][A-Za-z0-9. -]{0,22}$/.test(s.include))return false
 }
 return exact(s,keys) && point(s.a) && point(s.b)
   && Object.entries(limits).every(([key,[lo,hi]])=>integer(s[key],lo,hi)) && ['time','cost','walk'].includes(s.target)
   && (s.guess==='' || kinds.includes(s.guess)) && typeof s.reveal==='boolean'
   && Array.isArray(s.records) && s.records.length<=30 && s.records.every(validRecord)
}
export const routeKey=s=>JSON.stringify([s.a,s.b,s.include,...Object.keys(limits).map(k=>s[k])])
export const changedTrip=(s,patch)=>{
 const next={...s,...patch,guess:'',records:[]}
 delete next.include
 return next
}
