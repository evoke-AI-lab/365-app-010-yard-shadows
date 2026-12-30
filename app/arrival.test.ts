import {it,expect} from 'vitest'
const model='../lesson/profile.mjs'
it('computes punctuality independently of wins and checks every later departure',async()=>{
 const {initial,arrive,calculate,series}=await import(model)
 for(let i=0;i<3;i++)for(const weekdays of [false,true]){
  const s=initial(i),goal=s.time+32
  const rows=arrive(s,i,goal,weekdays)
  const raw=series(s,i).slice(0,weekdays?5:7)
  for(const r of rows){
   expect(r.days).toHaveLength(raw.length)
   expect(r.succeeded).toBe(raw.filter((x:any)=>x.r.find((m:any)=>m.id===r.id).minutes<=32).length)
   if(r.latest!==null){
    expect(r.latest%5).toBe(0)
    for(const x of raw)expect(r.latest+calculate({...s,time:r.latest,day:x.day},i).find((q:any)=>q.id===r.id).minutes).toBeLessThanOrEqual(goal)
   }
   for(let t=r.latest===null?465:r.latest+5;t<goal;t+=5)expect(raw.some((z:any)=>t+calculate({...s,time:t,day:z.day},i).find((q:any)=>q.id===r.id).minutes>goal)).toBe(true)
  }
 }
})
it('keeps late and over-budget days visible in the school week, including ties and boundaries',async()=>{
 const {initial,arrive}=await import(model)
 const s={...initial(2),time:465,goal:'budget',budget:0}
 for(const r of arrive(s,2,555,true)){
  expect(r.succeeded).toBe(0);expect(r.latest).toBeNull()
  expect(r.days[0].over).toBe(true)
 }
 for(const x of arrive({...initial(1),time:1170},1,1350,false))expect(x.latest).toBe(1170)
})
it('keeps the statistics from real observations separated by endpoint and period',async()=>{
 const {fieldSet,initial,statistics}=await import(model)
 const s=initial(1)
 s.field=[{route:'foot',tag:'am',seconds:1500,dest:0,from:0},{route:'foot',tag:'pm',seconds:1700,dest:0,from:0},{route:'foot',tag:'pm',seconds:2900,dest:1,from:0}]
 expect(statistics(fieldSet(s,'foot').map((q:any)=>q.seconds)).mean).toBe(1600)
 expect(fieldSet(s,'foot','am')).toHaveLength(1)
 expect(fieldSet(s,'bus')).toHaveLength(0)
 expect(fieldSet({...s,dest:1},'foot')[0].seconds).toBe(2900)
})

it('measures all 20 fixed IRN routes from common endpoints and charges by vehicle',async()=>{
 const {geometry,initial,calculate,roadLinks}=await import(model)
 expect(Object.keys(geometry.routes)).toHaveLength(21)
 for(const i of [0,2])for(const from of (i===2?[0,1]:[0]))for(const dest of (i===2?[0,1,2]:[0])){
  const s={...initial(i),from,dest}
  const r=calculate(s,i).filter((x:any)=>x.car)
  const legs=r.map((x:any)=>roadLinks(s,i,x.id))
  expect(new Set(legs.map((x:any)=>x.line[0].join(','))).size).toBe(1)
  expect(new Set(legs.map((x:any)=>x.line.at(-1).join(','))).size).toBe(1)
  for(const [j,leg] of legs.entries()){
   expect(leg.m).toBeGreaterThan(5000)
   expect(leg.m).toBeLessThan(22000)
   const x=r[j]
   expect(x.total).toBe(Math.round(leg.m*s.petrol/100)+(x.fee+s.park)*100)
   expect(x.parts.some((u:any)=>u.src==='irn')).toBeTruthy()
  }
 }
 expect(roadLinks(initial(0),0,'CH').m).toBe(7359)
 expect(roadLinks(initial(2),2,'CH').m).toBe(6378)
})
it('compares the shortest journey with the least-cost one under the same settings',async()=>{
 const {initial,calculate,tradeoff}=await import(model)
 const result=tradeoff(calculate(initial(1),1))
 expect(result.cheap.id).toBe('foot')
 expect(result.saved).toBeGreaterThanOrEqual(0)
 expect(result.diff).toBe(result.fast.total)
})
