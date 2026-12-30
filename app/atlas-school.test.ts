import {describe,expect,it} from 'vitest'
const load=(name:string)=>import('../lesson/atlas/'+name+'.mjs')

// Times in the classroom model use whole minutes, costs use tenths of HKD.
const rides=[
 {at:435,options:[{kind:'walk',minutes:46,fare:0},{kind:'light',minutes:44,fare:28},{kind:'rail',minutes:22,fare:32}]},
 {at:450,options:[{kind:'rail',minutes:22,fare:32},{kind:'bus',minutes:28,fare:32},{kind:'car',minutes:12,fare:70}]},
 {at:465,options:[{kind:'rail',minutes:22,fare:32},{kind:'car',minutes:15,fare:70}]}
]
describe('School-day comparisons',()=>{
 it('changes every sample, including the averages, without mutating the original routes',async()=>{
  const {compareDepartures}=await load('study')
  const copy=structuredClone(rides)
  const student=compareDepartures(rides,'public')
  expect(student.rows.map((r:{r:{kind:string}})=>r.r.kind)).toEqual(['rail','rail','rail'])
  expect(student.stats).toEqual({avg:22,span:0,n:3,median:22})
  expect(compareDepartures(rides,'all').stats.median).toBe(15)
  expect(compareDepartures([{at:440,options:[{kind:'car',minutes:5,fare:50}]}],'public').stats).toBeNull()
  expect(rides).toEqual(copy)
 })
 it('selects the latest qualifying departure, cheapest fare there, then earliest arrival',async()=>{
  const {schoolPlan}=await load('study')
  expect(schoolPlan(rides,480,70,'all',0).best).toMatchObject({at:465,arrival:480,slack:0,r:{kind:'car'}})
  expect(schoolPlan(rides,480,70,'public',0).best).toMatchObject({at:450,arrival:472,slack:8,r:{kind:'rail'}})
  expect(schoolPlan(rides,480,70,'public',5).best).toMatchObject({at:450,slack:3})
  expect(schoolPlan(rides,480,70,'public',10).best).toMatchObject({at:435,slack:13})
  expect(schoolPlan(rides,480,28,'public',0).best).toMatchObject({at:435,arrival:479,slack:1,r:{kind:'light'}})
  expect(schoolPlan(rides,480,28,'public',5).best).toBeUndefined()
  expect(schoolPlan(rides,481,0,'public',0).best).toMatchObject({at:435,slack:0,r:{kind:'walk'}})
 })
 it('distinguishes late or over-budget estimates from absent services',async()=>{
  const {schoolPlan}=await load('study')
  const p=schoolPlan([...rides,{at:470,options:[{kind:'car',minutes:5,fare:10}]}],480,30,'public',5)
  expect(p.deadline).toBe(475)
  expect(p.rows).toMatchObject([{late:4},{extra:2},{late:undefined},{unavailable:true}])
 })
})
describe('Sharing an estimate',()=>{
 it('keeps school criteria on the sheet and excludes names, pins and car trips from a public-only sheet',async()=>{
  const {worksheet}=await load('study')
  const {fresh}=await load('state')
  let sheet=''
  const c={en:()=>true,t:(_:string,en:string)=>en,close:()=>{},print:(s:string)=>sheet=s}
  const sample={...fresh(),a:[12345,23456,'s1075'],b:[33221,22133,'e194']}
  const result={list:rides[1].options.map(r=>({...r,walk:100,wait:63,id:'privateKey',name:'Private location'}))}
  worksheet(c,{},sample,result,{rows:rides,mode:'public',by:'08:00',margin:5,cash:3.2})
  expect(sheet).toContain('07:55')
  expect(sheet).toContain('07:52')
  expect(sheet).toContain('3 min')
  expect(sheet).toContain('$3.2')
  expect(sheet).not.toMatch(/12345|23456|s1075|33221|22133|e194|privateKey|Private location|Car|NaN|undefined/)
 })
})
describe('Reading motor and rail journeys',()=>{
 it('splits station access, interchange, waiting and ride without counting a minute twice',async()=>{
  const {splitTime,trainBoardings}=await load('detail')
  const rail={kind:'rail',enter:90,leave:60,access:150,exchange:80,wait:230,ride:720,sec:1180,
   phases:[{kind:'wait',sec:60,at:0},{kind:'rail',sec:300},{kind:'walk',sec:80},{kind:'wait',sec:170,at:1},{kind:'rail',sec:420}]}
  expect(trainBoardings(rail)).toEqual([{station:0,offset:150,wait:60},{station:1,offset:700,wait:170}])
  expect(splitTime([{kind:'walk',sec:30},rail,{kind:'walk',transfer:[0,1],sec:20},{kind:'bus',sec:300,wait:50}])).toEqual({walk:180,change:100,wait:280,ride:970})
  expect(splitTime([{kind:'car',sec:500,a:{sec:30},b:{sec:50}}])).toEqual({walk:80,change:0,wait:0,ride:420})
 })
 it('uses the Light Rail route stop list and wraps at the end of a circular line',async()=>{
  const {direction}=await load('detail')
  const {caption}=await load('places')
  const c={t:(zh:string,en:string)=>en}
  const stops=['Start','School','Pier']
  const g={lines:{at:[]}},stop=(i:number)=>stops[i]
  const leg={kind:'light',r:{stops:[0,1,2],loop:false},i:0,j:1}
  expect(direction(c,g,leg,stop)).toContain('Towards Pier')
  expect(direction(c,g,{...leg,r:{...leg.r,loop:true},i:2,j:4},stop)).toContain('next stop Start')
  expect(caption({type:'t',r:['','',0,0,4]},false)).toBe('輕鐵站')
 })
})
