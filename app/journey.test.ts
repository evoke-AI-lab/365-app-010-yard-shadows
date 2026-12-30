import { it, expect } from 'vitest'
const activity = '../lesson/profile.mjs'
const travel = '../lesson/journey.mjs'
const work = '../lesson/work.mjs'
const plan = {bell:565, early:5, school:false, capped:true}

it('uses the fixed bell, buffer and whole group cost independently of the race',async()=>{
 const {initial,calculate} = await import(activity)
 const {decision,planRows} = await import(travel)
 const s = {...initial(0), budget:6, plan}
 const ship = calculate(s,0)[0]
 expect(decision(s,ship)).toMatchObject({at:560, margin:0, left:-50, status:'over'})
 expect(decision({...s,budget:7},ship).status).toBe('ok')
 expect(decision({...s,plan:{...plan,early:10}},ship).status).toBe('both')
 expect(decision({...s,plan:{...plan,early:10,capped:false}},ship)).toMatchObject({left:null,status:'late'})
 expect(decision(s,null).status).toBe('missing')
 expect(decision(s,{minutes:20.001,total:600})).toMatchObject({margin:-1,left:0,status:'late'})
 const rows=planRows(s,0)
 expect(rows[0].succeeded).toBe(5)
 expect(rows[0].latest).toBeNull()
 expect(rows[0].days.at(-1)).toMatchObject({day:6,status:'over',left:-50})
 const weekdays=planRows({...s,plan:{...plan,school:true}},0)
 expect(weekdays[0].succeeded).toBe(5)
 expect(weekdays[0].latest).toBe(545)
 expect(s.goal).toBe('time')
})
it('finds a feasible latest departure and retains the target when the departure changes',async()=>{
 const {initial,calculate} = await import(activity)
 const {decision,planRows} = await import(travel)
 for(const i of [0,1,2]){
  const s={...initial(i),plan:{...plan,bell:580,school:true,capped:true},budget:90}
  for(const row of planRows(s,i)){
   const meets=(time:number)=>[0,1,2,3,4].every(day=>{
    const q=calculate({...s,day,time},i).find((r:any)=>r.id===row.id)
    return decision({...s,time},q).status==='ok'
   })
   if(row.latest!==null) expect(meets(row.latest)).toBe(true)
   for(let t=(row.latest??460)+5;t<580;t+=5)expect(meets(t)).toBe(false)
  }
 }
})
it('preserves optional plans in work and exercise files, validates strictly and keeps older work valid',async()=>{
 const {initial,valid,play}=await import(activity)
 const {notebook}=await import(work)
 const book=notebook({key:'city-race',codes:['Cross','Street','Tunnels','Map'],initial,valid})
 const original=book.request().text
 const s=play({...initial(0),plan,study:{key:'total',school:true},bet:'ship'})
 expect(book.set('Cross',s)).toBe(true)
 expect(book.dirty()).toBe(true)
 const file=book.request().text
 expect(book.read(file).Cross).toMatchObject({plan,rounds:[{plan}]})
 expect(book.exercise(book.packet('Cross','return',s)).value.plan).toEqual(plan)
 expect(book.undo()).toBe('Cross')
 expect(book.dirty()).toBe(false)
 expect(book.redo()).toBe('Cross')
 expect(book.get('Cross').plan).toEqual(plan)
 expect(book.read(original).Cross.plan).toBeUndefined()
 for(const bad of [false,null,{}, {...plan,bell:566},{...plan,bell:465,early:45},{...plan,school:1},{...plan,capped:'false'},{...plan,extra:1}]){
  expect(valid({...s,plan:bad},0)).toBe(false)
  expect(valid({...s,rounds:[{...s.rounds[0],plan:bad}]},0)).toBe(false)
 }
 expect(valid({...s,place:'home'},0)).toBe(false)
 expect(book.get('Cross').study).toEqual({key:'total',school:true})
 for(const bad of [null,{}, {key:'seconds',school:true},{key:'total',school:1},{key:'total',school:true,id:1}])expect(valid({...s,study:bad},0)).toBe(false)
 const noPlan=book.get('Cross')
 delete noPlan.plan
 expect(valid(noPlan,0)).toBe(true)
})
it('uses raw values to find all minimum ranges, preserves sorted day labels and charges a car once',async()=>{
 const {initial,calculate}=await import(activity)
 const {distributions,costParts}=await import(travel)
 const street=distributions(initial(1),1,'total',false)
 expect(street.steady).toEqual(['foot','bus','train'])
 expect(street.rows.every((r:any)=>r.stats.n===7&&r.stats.range===0)).toBe(true)
 const all=distributions(initial(0),0,'total',false)
 const ferry=all.rows[0]
 expect(ferry.stats).toMatchObject({mean:(5*500+2*650)/7,median:500,range:150})
 expect(ferry.sorted.at(-1)).toEqual({day:6,value:650})
 expect(distributions(initial(0),0,'total',true).rows[0].stats.range).toBe(0)
 const car=calculate({...initial(2),people:5,kids:3},2)[1]
 const costs=costParts(car)
 expect(costs).toEqual({toll:car.fee*100,running:1148,parking:1200})
 expect(costs.toll+costs.running+costs.parking).toBe(car.total)
 expect(costParts(calculate(initial(0),0)[0])).toBeNull()
})
it('appends evidence exactly once without replacing or truncating a pupil’s text', async()=>{
 const {appendEvidence}=await import(travel)
 expect(appendEvidence('My choice','7 days')).toBe('My choice\n7 days')
 expect(appendEvidence('My choice\n7 days','7 days')).toBe('My choice\n7 days')
 expect(appendEvidence('中'.repeat(358),'12')).toBeNull()
 expect(appendEvidence('中'.repeat(357),'12')?.length).toBe(360)
})

it('provides matching written instructions and placeholders in both languages', async()=>{
 const {journeyWords}=await import('@/lib/i18n')
 for(const [key,pair] of Object.entries(journeyWords)){
  expect(pair['zh-HK'].trim().length,key).toBeGreaterThan(0)
  expect(pair.en.trim().length,key).toBeGreaterThan(0)
  expect((pair.en.match(/\{\w+\}/g)||[]).sort(),key).toEqual((pair['zh-HK'].match(/\{\w+\}/g)||[]).sort())
  expect(pair.en,key).not.toMatch(/[\u3400-\u9fff]/)
 }
})
