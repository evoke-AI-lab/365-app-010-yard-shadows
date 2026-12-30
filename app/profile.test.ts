import {it,expect} from 'vitest'
const file='../lesson/profile.mjs'
it('matches the first and last cents at the toll transitions',async()=>{
 const {toll}=await import(file)
 expect([449,450,487,488,614,615,643,990,1018,1140,1178].map(n=>toll('WH',0,n))).toEqual([20,22,58,60,60,58,30,32,60,58,20])
 expect([610,611,613,615,1155,1157,1159].map(n=>toll('EH',6,n))).toEqual([20,21,23,25,23,21,20])
 expect([468,614,615,623].map(n=>toll('CH',5,n))).toEqual([40,40,38,30])
})
it('only compares eligible routes to the same destination, includes access segments and shares costs once',async()=>{
 const {initial,calculate,rank,valid,statistics}=await import(file)
 for(let i=0;i<3;i++) {
  const s=initial(i)
  expect(valid(s,i)).toBe(true)
  expect(valid({...s,day:7},i)).toBe(false)
  expect(valid({...s,speed:0},i)).toBe(false)
  expect(valid({...s,bet:'<tag>'},i)).toBe(false)
  const routes=calculate(s,i)
  expect(rank(routes,'time',50).length).toBeGreaterThan(0)
  expect(rank(routes,'budget',0).length).toBe(i===1?1:0)
  for(const r of routes){
   expect(r.minutes).toBeGreaterThan(0)
   expect(r.total).toBe(r.parts.reduce((n:any,q:any)=>n+q.cents,0))
   const g=calculate({...s,people:4},i).find((a:any)=>a.id===r.id)
   expect(g.total).toBe(r.total*(r.car?1:4))
  }
 }
 expect(statistics([10,5,6,18])).toMatchObject({mean:9.75,median:8,min:5,max:18})
 expect(statistics([])).toBeNull()
 const r=calculate({...initial(0),day:6},0)
 expect(r[0].total).toBe(650)
 expect(r[0].minutes).toBeGreaterThan(8)
 expect(calculate(initial(1),1)[0].total).toBe(0)
 expect(rank([{id:'a',minutes:3,total:510},{id:'b',minutes:3,total:500}],'time',10)).toHaveLength(2)
})
it('counts child Octopus and ferry tickets, including upward tenths for the KMB fare',async()=>{
 const {initial,calculate,valid}=await import(file)
 const s={...initial(0),people:4,kids:2}
 expect(calculate(s,0).slice(0,2).map((r:any)=>r.total)).toEqual([2080,3200])
 expect(calculate({...s,day:0},0)[0].total).toBe(1580)
 expect(calculate(s,1).map((r:any)=>r.total)).toEqual([0,2020,1620])
 expect(valid({...s,kids:4},0)).toBe(false)
 expect(valid({...s,kids:-1},0)).toBe(false)
})
it('keeps the two journeys in a challenge identical except one condition',async()=>{
 const {initial,rank,calculate,valid}=await import(file)
 const src='../lesson/challenges.mjs'
 const {scenario,match,pairs}=await import(src)
 const outcomes:string[]=[],places:string[]=[]
 for(let i=0;i<3;i++)for(let k=0;k<pairs[i].length;k++){
  const two=[0,1].map(phase=>scenario(i,k,phase))
  expect(Object.keys(two[0]).filter(key=>two[0][key]!==two[1][key])).toHaveLength(1)
  const winner=two.map((x,phase)=>{
   expect(valid({...initial(i),...x},i)).toBe(true)
   expect(match(x,i)).toMatchObject({k,phase})
   return rank(calculate(x,i),x.goal,x.budget).map((v:any)=>v.id).join()||'none'
  })
  if(k<5)outcomes.push(winner.join('/'))
  else places.push(winner.join('/'))
 }
 expect(outcomes).toEqual([
  'ship/CH','CH/rail','ship/CH','ship/none','ship/ship',
  'train/bus','train/foot','foot/train','foot/train','train/train',
  'CH/WH','WH/CH','EH/WH','EH/CH','CH/CH'])
 expect(places).toEqual(['rail/CH','foot/train','WH/EH'])
 expect(outcomes.filter(x=>x.split('/')[0]===x.split('/')[1])).toHaveLength(3)
})
it('reopens adult-only traffic work from the first family-free build',async()=>{
 const {initial,valid,play}=await import(file)
 const src='../lesson/work.mjs'
 const {notebook}=await import(src)
 const book=notebook({key:'city-race',codes:['Cross','Street','Tunnels'],initial,valid})
 const raw=JSON.parse(book.request().text)
 const obj=play({...raw.data.Cross,bet:'ship'})
 raw.data.Cross=obj
 for(const r of [obj,...obj.rounds])delete r.kids
 expect(book.read(JSON.stringify(raw)).Cross).toMatchObject({kids:0,rounds:[{kids:0,bet:'ship'}]})
})
