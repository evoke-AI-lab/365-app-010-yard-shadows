import {expect,it} from 'vitest'
const geo='../lesson/geography.mjs',model='../lesson/profile.mjs',clock='../lesson/timeline.mjs'
const tasks='../lesson/challenges.mjs'
type Pt = number[]
it('follows the official rail corridors via Hung Hom and connects the TD ferry piers',async()=>{
 const {geography:g,gap,distance,modelLines}=await import(geo)
 const {initial,calculate}=await import(model)
 const s=initial(0),[ferry,rail]=modelLines(s,0,calculate(s,0))
 expect(g.ship).toEqual([[1205,1018],[419,2205]])
 expect(Math.round(distance(g.ship))).toBe(1424)
 expect(ferry.fragments.map((p:{kind:string})=>p.kind)).toEqual(['link','ship','link'])
 expect(rail.stops).toEqual([[1107,870],[1752,3233],[1039,2376]])
 expect(g.rail.EXC.at(-1)).toEqual(g.rail.HUH[0])
 expect(Math.max(...g.rail.EXC.map(([x]:Pt)=>x))).toBeGreaterThan(2000)
 expect(g.rail.EXC.length).toBeGreaterThan(40)
 expect(distance(g.rail.EXC)).toBeGreaterThan(3100)
 expect(distance(g.rail.HUH)).toBeGreaterThan(1180)
 for(const [a,b] of [['EXC','HUH'],['HUH','ETS'],['TST','JOR'],['JOR','YMT'],['YMT','MOK']]){
  expect(gap(g.rail[a][0],g.stations[a])).toBeLessThan(a==='HUH'?64:7)
  expect(gap(g.rail[a].at(-1),g.stations[b])).toBeLessThan(b==='HUH'?64:7)
 }
})
it('serves the first 4, 6 or 8 TD stops on KMB 1, and 2, 3 or 4 Tsuen Wan Line stations',async()=>{
 const {modelLines}=await import(geo)
 const {initial,calculate,walkData}=await import(model)
 const busStops=[[470,2239],[790,2450],[761,2895],[728,3411],[677,3968],[651,4171],[563,4649],[504,4957]]
 const stations=[[782,2641],[729,3428],[628,4317],[492,5033]]
 for(const dest of [0,1,2]){
  const s={...initial(1),dest}
  const [foot,bus,train]=modelLines(s,1,calculate(s,1))
  expect(foot.line).toEqual(walkData['star-'+['jor','ymt','mok'][dest]][1])
  expect(bus.stops).toEqual(busStops.slice(0,4+2*dest))
  expect(train.stops).toEqual(stations.slice(0,2+dest))
  expect(bus.fragments.find((q:{kind:string})=>q.kind==='bus').points.length).toBeGreaterThan(bus.stops.length)
 }
})
it('keeps all 31 complete routes on a common grid with shared endpoints across 10 layouts',async()=>{
 const {modelLines,distance,fit,project,inverse,gap,zoomAt,scaleBar}=await import(geo)
 const {initial,calculate,roadLinks}=await import(model)
 let count=0
 for(const i of [0,1,2])for(let from=0;from<=(i===2?1:0);from++)for(let dest=0;dest<=(i?2:0);dest++){
  const s={...initial(i),dest,from},routes=calculate(s,i)
  const paths=modelLines(s,i,routes)
  const lines=[]
  for(const p of paths){
   count++
   expect(p.line[0]).toEqual(paths[0].first)
   expect(p.line.at(-1)).toEqual(paths[0].last)
   expect(distance(p.line)).toBeCloseTo(p.lengths.reduce((x:number,y:number)=>x+y,0),5)
   expect(p.lengths.every((n:number)=>n>0)).toBe(true)
   for(let k=1;k<p.fragments.length;k++)expect(p.fragments[k].points[0]).toEqual(p.fragments[k-1].points.at(-1))
   for(const f of p.fragments){
    if(f.kind==='link')expect(distance(f.points)).toBeLessThan(267)
    if(f.kind==='drive')expect(f.points).toEqual(roadLinks(s,i,p.id).line)
   }
   if(i===2){
    expect(p.first).toEqual([[1426,5573],[4208,5679]][from])
    expect(p.last).toEqual([[2743,1027],[-382,1380],[5282,1497]][dest])
    expect(p.fragments).toHaveLength(1)
   }
   lines.push(p.line)
  }
  for(const [w,h] of [[294,211],[364,254],[891,423],[498,490],[810,442]]){
   const v=fit({w,h},lines)
   const pixels=lines.flat().map(p=>project(v,p))
   expect(pixels.every(([x,y]:Pt)=>x>=26.99&&x<=w-62.99&&y>=31.99&&y<=h-41.99)).toBe(true)
   const start=paths[0].first,[u,z]=project(v,start)
   const zoom=zoomAt(v,v.m/3,u,z)
   expect(gap(inverse(zoom,u,z),start)).toBeLessThan(1e-6)
   const bar=scaleBar(v.m,w)
   expect(bar.width*v.m).toBeCloseTo(bar.length)
  }
 }
 expect(count).toBe(31)
})
it('places a waiting rider at the boarding point throughout all 36 A/B trials',async()=>{
 const {routeGeometry,distance,pointAlong,gap}=await import(geo)
 const {elapsedAt,segments}=await import(clock)
 const {pairs,scenario}=await import(tasks)
 const {calculate}=await import(model)
 let count=0,waits=0
 for(let i=0;i<3;i++)for(const k of pairs[i].keys())for(const b of [false,true]){
  const s=scenario(i,k,b)
  count++
  for(const r of calculate(s,i)){
   const p=routeGeometry(s,i,r),parts=segments(r,p.lengths)
   let j=0
   for(const part of parts){
    if(['wait','station','park','board'].includes(part.id)){
     expect(part.dx).toBe(0)
     if((part.id==='wait'||part.id==='station')&&p.stops.length){
      expect(gap(pointAlong(p.line,part.x),p.stops[0])).toBeLessThan(.01)
      waits++
     }
    }else expect(part.dx*distance(p.line)).toBeCloseTo(p.lengths[j++],4)
   }
   expect(j).toBe(p.lengths.length)
   expect(parts.at(-1).end).toBeCloseTo(r.minutes*60)
   expect(elapsedAt(parts,r.minutes*60).type).toBe('end')
  }
 }
 expect(count).toBe(36)
 expect(waits).toBeGreaterThan(25)
})
it('selects the closest projected line, cycles shared strokes and separates coincident icons',async()=>{
 const {closestRoute,riderOffset}=await import(geo)
 const paths=[{id:'train',line:[[0,10],[0,0],[0,0]]},{id:'bus',line:[[0,10],[0,6],[2,0]]}]
 expect(closestRoute(paths,[0,1],1)).toBe('train')
 expect(closestRoute(paths,[2,0],1)).toBe('bus')
 expect(closestRoute(paths,[0,9],1,'train')).toBe('bus')
 expect(closestRoute(paths,[0,9],1,'bus')).toBe('train')
 const taken:Pt[]=[]
 for(const id of ['ship','rail','CH','EH']){
  const [dx,dy]=riderOffset(47,50,15,290,211,[[22,25,38,45]],taken,id)
  const x=47+dx,y=50+dy
  expect(taken.every(([u,v])=>Math.hypot(x-u,y-v)>=32)).toBe(true)
  expect(x).toBeGreaterThan(15)
  expect(y).toBeGreaterThan(15)
  taken.push([x,y])
 }
})
