import {expect,it} from 'vitest'

const profile='../lesson/profile.mjs', geography='../lesson/geography.mjs', clock='../lesson/timeline.mjs'
const locations='../lesson/places.mjs', labels='../lesson/local-labels.mjs'
const journey='../lesson/journey.mjs', work='../lesson/work.mjs'

it('joins 200 independently selectable pairs to 656 measured routes and matching stages',async()=>{
 const {initial,calculate,valid,startsByGame,dests,kinds,play,fieldSet}=await import(profile)
 const {modelLines,gap,distance,pointAlong}=await import(geography)
 const {segments}=await import(clock)
 const {notebook}=await import(work)
 const codes=['Cross','Street','Tunnels']
 const book=notebook({key:'city-race',codes,initial,valid})
 let count=0,runs=0
 for(const [i,code]of codes.entries()){
  const rows=new Set<string>()
  expect([startsByGame[i].length,dests[i].length]).toEqual([[7,8],[6,9],[9,10]][i])
  for(const from of startsByGame[i].keys())for(const dest of dests[i].keys()){
   const field={route:kinds[i][0],from,dest,seconds:995,tag:'am'}
   const s=play({...initial(i),from,dest,bet:field.route,field:[field]})
   expect(valid(s,i)).toBe(true)
   expect(fieldSet(s,field.route)).toHaveLength(1)
   expect(fieldSet({...s,from:(from+1)%startsByGame[i].length},field.route)).toHaveLength(0)
   expect(fieldSet({...s,dest:(dest+1)%dests[i].length},field.route)).toHaveLength(0)
   expect(book.set(code,s)).toBe(true)
   expect(book.read(book.request().text)[code]).toEqual(s)
   expect(book.exercise(book.packet(code,'return',s)).value).toEqual(s)
   const rs=calculate(s,i),paths=modelLines(s,i,rs)
   const {first,last}=paths[0]
   rows.add([first,last].join('/'));count++
   expect(rs.map((r:{id:string})=>r.id)).toEqual(kinds[i])
   for(const [k,r]of rs.entries()){
    const p=paths[k],length=distance(p.line),steps=segments(r,p.lengths)
    expect(gap(p.line[0],first)+gap(p.line.at(-1),last)).toBeLessThan(0.001)
    expect(steps.at(-1).end).toBeCloseTo(r.minutes*60)
    expect(p.lengths.reduce((a:number,b:number)=>a+b,0)).toBeCloseTo(length,5)
    let n=0
    for(const step of steps){
     if(step.dx)expect(step.dx*length).toBeCloseTo(p.lengths[n++],4)
     if(step.id==='wait'||step.id==='station'){
      const here=pointAlong(p.line,step.x)
      expect(step.dx).toBe(0)
      const stop=r.id==='ship'?(from?[1205,1018]:first):p.stops[0]
      expect(gap(here,stop)).toBeLessThan(.02)
     }
    }
    expect(n).toBe(p.lengths.length)
    runs++
   }
  }
  expect(rows.size).toBe(startsByGame[i].length*dests[i].length)
  for(const key of ['from','dest']){
   const invalid=key==='from'?startsByGame[i].length:dests[i].length
   const s=book.get(code)
   expect(valid({...s,[key]:invalid},i)).toBe(false)
   expect(valid({...s,rounds:[{...s.rounds[0],[key]:invalid}]},i)).toBe(false)
   expect(valid({...s,field:[{...s.field[0],[key]:invalid}]},i)).toBe(false)
  }
 }
 expect([count,runs]).toEqual([200,656])
})
it('prices the actual rail stop and KMB 1 stop pair, timing the headway after new walks',async()=>{
 const {calculate,initial,tickets}=await import(profile)
 const {itinerary}=await import(locations)
 const {geography:g,routeGeometry}=await import(geography)
 for(const [from,board]of [1,1,1,2,2,3].entries())for(const [dest,j]of [0,1,2,0,0,1,1,2,2].entries()){
  const s={...initial(1),from,dest,time:580,people:2,kids:1}
  const [,bus,train]=calculate(s,1),stop=[4,6,8][j]
  expect(itinerary(s,1)).toMatchObject({start:board,end:stop,j})
  expect(tickets(s,'train').adult).toBe([490,490,590][j])
  expect(tickets(s,'bus')).toMatchObject({adult:670,child:340,total:1010})
  const route=routeGeometry(s,1,bus)
  expect(route.stops[0]).toEqual(g.bus[board-1][0])
  expect(route.stops.at(-1)).toEqual(g.bus[stop-2].at(-1))
  expect(routeGeometry(s,1,train).stops).toHaveLength(j+2)
  expect(bus.parts[2].minutes).toBe([7,13,19][j]-[0,3,5][board-1])
  expect(bus.parts[1].minutes).toBe(from===5?10:12.5)
 }
})
it('keeps the original ferry split and groups both walks without changing the waiting term',async()=>{
 const {initial,calculate}=await import(profile)
 const {ferryBreakdown}=await import(journey)
 const run=(from:number,dest:number,wait:number)=>calculate({...initial(0),from,dest,wait},0)[0]
 const legacy=ferryBreakdown(run(0,0,0))
 expect(legacy.map((v:{minutes:number})=>v.minutes)).toEqual([10,2,8])
 for(const from of [0,1,2,3,4,5,6])for(const dest of [0,1,2,3,4,5,6,7]){
  const r=run(from,dest,0),a=ferryBreakdown(r),b=ferryBreakdown(run(from,dest,7))
  expect(a).toHaveLength(from||dest?4:3)
  expect(a.reduce((n:number,v:{minutes:number})=>n+v.minutes,0)).toBeCloseTo(r.minutes)
  expect(b[0].minutes).toBe(a[0].minutes+7)
  expect(b.slice(1)).toEqual(a.slice(1))
 }
 expect(ferryBreakdown(run(6,3,0))[3].minutes).toBeCloseTo(12.56)
 const shifted=calculate({...initial(0),day:0,time:550,from:3,dest:4},0)[0]
 expect(ferryBreakdown(shifted)[0].minutes).toBe(6)
})
it('reaches the correct sign before using its archive, then prices the simulated toll point',async()=>{
 const {initial,calculate,roadLinks,lane,sample,toll}=await import(profile)
 const {entryRoad}=await import(locations)
 for(const [i,from,dest]of [[0,6,3],[2,4,9],[2,7,6],[2,8,4]]){
  const s={...initial(i),from,dest,day:0,time:1170,traffic:200,signals:120}
  const pre=entryRoad(s,i)
  for(const r of calculate(s,i))if(r.car){
   const access=(pre.m/500+2*pre.lights)*2
   const m=s.time+access+(i===0?r.parts[0].minutes:0)
   const sign=lane(s,i)
   expect(sign).toBe(i===0?'H1':from<6?'K03':'K08')
   expect(r.src).toMatchObject(sample(sign,r.id,s.day,m))
   expect(r.when).toBe(Math.floor(m+1.3*r.src.min))
   expect(r.fee).toBe(toll(r.id,s.day,r.when))
   expect(r.metres).toBe(roadLinks(s,i,r.id).m)
   if(from===4)expect(r.src.boundary).toBe(true)
  }
 }
})
it('keeps the overview quiet and selects accurate local bilingual labels as the scale changes',async()=>{
 const {details:d,labelDensity,visibleStreets}=await import(labels)
 const v={m:2.4,w:364,h:254,x:740,y:2970,zoom:1}
 expect(labelDensity(v)).toEqual({stations:0,landmarks:0,streets:0})
 expect(labelDensity({...v,zoom:1.6}).streets).toBeGreaterThan(0)
 expect(visibleStreets({...v,m:28})).toHaveLength(0)
 expect(d.anchors).toHaveLength(5903)
 expect(d.landmarks).toHaveLength(120)
 expect(d.stations).toHaveLength(50)
 expect(d.stations).toContainEqual([784,2641,'尖沙咀站','Tsim Sha Tsui',0,'TST'])
 expect(d.stations).toContainEqual([1039,2376,'尖東站','East Tsim Sha Tsui',0,'ETS'])
 expect(d.stations).toContainEqual([1107,864,'會展站','Exhibition Centre',0,'EXC'])
 expect(d.landmarks).toContainEqual([950,1144,'金紫荊廣場','Golden Bauhinia Square',0])
 const names=new Map<string,string>(d.streets.map(([z,e]:string[])=>[z,e]))
 expect(names.size).toBe(1336)
 expect(names.get('啟祥道')).toBe('Kai Cheung Road')
 expect(names.get('啟福道')).toBe('Kai Fuk Road')
 expect(names.get('英皇道')).toBe("King's Road")
 expect(names.get('皇后大道東')).toBe("Queen's Road East")
 expect(names.get('夏慤道')).toBe('Harcourt Road')
 for(const [tc,en]of names)expect(tc+en).not.toMatch(/[-－]99|[\ue000-\uf8ff]|啓|'S\b/)
 const anchors=visibleStreets({...v,zoom:2})
 expect(anchors.some((a:number[])=>d.streets[a[4]][0]==='彌敦道'&&a[2]>65&&a[2]<90)).toBe(true)
})

it('frames the served Mong Kok station with the Fa Yuen Street destination on small screens',async()=>{
 const {stationFraming}=await import(labels)
 const {initial,calculate}=await import(profile)
 const {fit,modelLines,project}=await import(geography)
 for(const from of [1,5])for(const [w,h]of [[294,210],[364,254]]){
  const s={...initial(1),from,dest:8}
  const paths=modelLines(s,1,calculate(s,1)),train=paths[2]
  const v=fit({w,h},paths.map((p:{line:number[][]})=>p.line))
  const stop=train.stops.at(-1)
  const frame=stationFraming(v,train.last,stop,(_:string,en:string)=>en)
  expect(frame.name).toBe('Mong Kok')
  for(const pt of [train.last,stop]){
   const [x,y]=project({...v,...frame},pt)
   expect(x).toBeGreaterThan(12)
   expect(x).toBeLessThan(w-55)
   expect(y).toBeGreaterThan(14)
   expect(y).toBeLessThan(h-36)
  }
 }
})
