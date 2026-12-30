import {it,expect} from 'vitest'
const file='../lesson/profile.mjs', game='../lesson/race.mjs'
it('explains a missed prediction against the actual pick, even in last place',async()=>{
 const {initial,calculate}=await import(file)
 const {verdict,splitDuration}=await import(game)
 const s={...initial(1),bet:'foot'}
 const r=verdict(s,calculate(s,1))
 expect(r.lead.id).toBe('train')
 expect(r.reference.id).toBe('foot')
 expect(r.won).toBe(false)
 expect(splitDuration(r.seconds)).toEqual([8,9])
 expect(r.cents).toBe(490)
 expect(splitDuration(496)).toEqual([8,16])
 expect(splitDuration(59.8)).toEqual([1,0])
 expect(splitDuration(-120)).toEqual([2,0])
 expect(splitDuration(0.01)).toEqual([0,0])
})
it('compares correct choices, ties and over-budget picks without fabricating a winner',async()=>{
 const {verdict}=await import(game)
 const {initial,calculate}=await import(file)
 const s={...initial(2),goal:'budget',bet:'CH'}
 const rows=calculate(s,2)
 expect(verdict(s,rows)).toMatchObject({won:true,kind:'compare',lead:{id:'CH'},reference:{id:'EH'}})
 expect(verdict({...s,bet:'WH'},rows)).toMatchObject({won:false,kind:'over',short:1381})
 expect(verdict({...s,bet:'none'},rows)).toMatchObject({won:false,kind:'available',room:1652})
 expect(verdict({...s,budget:0,bet:'none'},rows)).toMatchObject({won:true,kind:'empty',short:6348,lead:null})
 expect(verdict({...s,budget:64},rows)).toMatchObject({won:true,kind:'only',room:52})
 const tied=[{id:'bus',minutes:10,total:400},{id:'foot',minutes:10,total:0}]
 expect(verdict({goal:'time',bet:'foot',budget:1},tied)).toMatchObject({won:true,kind:'tie',lead:{id:'foot'}})
 expect(verdict({goal:'price',bet:'bus',budget:5},tied)).toMatchObject({won:false,cents:-400})
})
it('keeps stops stationary and enumerates each role in all 36 paired trips',async()=>{
 const {verdict}=await import(game)
 const {calculate,rank}=await import(file)
 const c='../lesson/challenges.mjs',l='../lesson/timeline.mjs'
 const {scenario,pairs}=await import(c)
 const {segments,elapsedAt}=await import(l)
 for(let i=0;i<3;i++)for(const k of pairs[i].keys())for(const phase of [false,true]){
  const s=scenario(i,k,phase),rs=calculate(s,i)
  const winners=rank(rs,s.goal,s.budget)
  for(const r of rs){
   const v=verdict({...s,bet:r.id},rs)
   expect(v.won).toBe(winners.includes(r))
   if(v.kind==='compare'&&!v.won)expect(v.reference).toBe(r)
   const parts=segments(r)
   for(const part of parts){
    if(['station','park','wait','board'].includes(part.id))expect(part.dx).toBe(0)
    expect(elapsedAt(parts,(part.start+part.end)/2).type).toBe(part.id)
   }
   expect(elapsedAt(parts,r.minutes*60).type).toBe('end')
  }
 }
})
it('shows walking and waiting at the drawn platform, preserving all actual phase times',async()=>{
 const path='../lesson/timeline.mjs',scene='../lesson/scene.mjs'
 const {segments,elapsedAt}=await import(path)
 const {city}=await import(scene)
 const geo='../lesson/geography.mjs'
 const {routeGeometry,distance}=await import(geo)
 const {initial,calculate}=await import(file)
 for(const dest of [0,1,2]){
  const s={...initial(1),dest,reveal:true,bet:'train'}
  const rows=calculate(s,1)
  const train=rows.find((r:{id:string})=>r.id==='train')
  const route=routeGeometry(s,1,train)
  const access=route.lengths[0]/distance(route.line)
  const base=segments(train),steps=segments(train,route.lengths)
  expect(steps.map((p:{n:number})=>p.n)).toEqual(base.map((p:{n:number})=>p.n))
  for(const p of steps){
   const pos=elapsedAt(steps,(p.start+p.end)/2)
   if(p.id==='walk')expect(pos.progress).toBeLessThan(access)
   if(p.id==='station'||p.id==='wait')expect(pos.progress).toBeCloseTo(access)
   if(p.id==='rail')expect(pos.progress).toBeGreaterThan(access)
  }
  expect(elapsedAt(steps,410).type).toEqual('walk')
  const pending=city((zh:string)=>zh,1,s,rows,true)
  expect(pending).toContain('data-parts=')
  expect(pending).toContain('class="tr-idle"')
  expect(pending).not.toContain('data-a="route-pin"')
  const pick=city((zh:string)=>zh,1,{...s,reveal:false},rows)
  expect(pick.match(/data-a="route-pin"/g)).toHaveLength(3)
  expect(pick.match(/data-a="route-stroke"/g)).toHaveLength(3)
  expect(pick).toContain('aria-pressed="true"')
 }
})
