import {beforeAll, describe, expect, it} from 'vitest'
import {readFileSync} from 'node:fs'

// Exercise the same compressed public data as the browser. No request is made.
const use = (name:string)=>import('../lesson/atlas/'+name+'.mjs')
type Pin = [number,number,string]
type Trip = {id:string,kind:string,minutes:number,fare:number,family:string,walk:number,sec:number,legs:{kind:string,wait:number,headway?:number,meters:number,sec:number,a:{sec:number},b:{sec:number},parking:number,i:number,j:number,codes?:string[],from?:number,access?:number,tolls:{k:number,fee:number}[],gas:number}[],parts:{pts:number[][]}[]}
type Result = {direct:Trip[],list:Trip[],extended?:boolean,connected:boolean,reason:string}
type Stop = {item:{point:Pin}}
let solveTrip:(patch?:object,include?:string)=>Result
let departures:(time:number)=>{at:number,options:Trip[]}[]
let find:(key:string,filter?:string)=>Pin
let pin:(id:string)=>Pin
beforeAll(async()=>{
  const [{files},{decode},{buildGraph,solve},{makeGazetteer},{fresh}]=await Promise.all(['payload','load','router','places','state'].map(use))
  const data:Record<string,unknown>={}
  for(const [name,file] of Object.entries(files)){
    data[name]=await decode(readFileSync('lesson/resources/'+file,'utf8').split('"')[1])
  }
  const graph=buildGraph(data)
  const names=makeGazetteer(graph)
  pin=id=>names.byId.get(id).point
  find=(q,filter='')=>(names.search(q,'a',filter)[0] as Stop).item.point
  solveTrip=(patch,include)=>solve(graph,{...fresh(),...patch},include)
  const {investigate}=await use('study')
  departures=time=>{
    const result=solveTrip({time})
    return investigate(graph,{...fresh(),time},result.list[0],result).rows
  }
},15000)
describe('Hong Kong school journeys · reproducible snapshot',()=>{
  it('accepts names in both languages and keeps distinct locations',()=>{
    expect(find('Sha Tin Government Secondary School','s')).toEqual(find('沙田官立中學','s'))
    expect(find('彩虹邨')).toEqual(pin('e194'))
    expect(find('九龍塘官立小學','s')).toEqual(pin('s1075'))
    expect(find('尖沙嘴站','m')).toEqual(find('Tsim Sha Tsui Station','m'))
  })
  it('recomputes a custom door-to-door journey for both directions',()=>{
    const a=find('沙田第一城'),b=find('沙田官立中學','s')
    for(const [start,end] of [[a,b],[b,a]]){
      const {list}=solveTrip({a:start,b:end})
      expect(list.length).toBeGreaterThan(2)
      for(const trip of list){
        expect(trip.parts[0].pts[0]).toEqual(start.slice(0,2))
        expect(trip.parts.at(-1)?.pts.at(-1)).toEqual(end.slice(0,2))
      }
    }
  })
  it('keeps a free walking route and uses group fares for one shared car and multiple tickets',()=>{
    const prices=(adult:number,crowd:number)=>Object.fromEntries(solveTrip({adult,crowd}).list.map(r=>[r.family,r.fare]))
    const one=prices(0,1),three=prices(0,3),adult=prices(1,1),student=prices(2,1)
    expect(one.foot).toBe(0)
    expect(one.M).toBe(32)
    expect(adult.M).toBe(59)
    expect(student.M).toBe(32)
    expect(three.M).toBe(96)
    const car=Object.keys(one).find(k=>k.startsWith('c'))!
    expect(three[car]).toBe(one[car])
    expect(student.B22).toBe(adult.B22)
  })
  it('does not create a walk over the harbour and charges each tunnel once',()=>{
    const crossing=(day:number)=>solveTrip({a:pin('t24'),b:pin('t4312'),day}).list
    const monday=crossing(0),saturday=crossing(5)
    expect(monday.some(r=>r.kind==='walk')).toBe(false)
    expect(monday.find(r=>r.kind==='ferry')?.fare).toBe(29)
    expect(saturday.find(r=>r.kind==='ferry')?.fare).toBe(39)
    const cars=monday.filter(q=>q.kind==='car')
    expect(cars.length).toBeGreaterThan(1)
    for(const r of cars){
      const [leg]=r.legs
      expect(leg.tolls).toHaveLength(1)
      expect(r.fare).toBe(leg.gas+leg.tolls[0].fee)
    }
  })
  it('compares the same three departures within the group budget and bell time',async()=>{
    const {fresh}=await use('state')
    const {onTime,moments}=await use('study')
    const s=fresh(),current=solveTrip()
    const rows=departures(s.time)
    expect(rows.map(r=>r.at)).toEqual([435,450,465])
    for(const time of [360,365,1197,1200]){
      const times=departures(time).map(r=>r.at)
      expect(new Set(times).size).toBe(3)
      expect(times).toContain(time)
      expect(times.every(t=>t>=360&&t<=1200)).toBe(true)
    }
    const options=onTime(rows,480,50)
    expect(options[0]).toMatchObject({at:450,arrival:472,r:{family:'M',fare:32}})
    // Bus 22 runs at a 35-minute headway at this time. A lucky
    // departure at the boundary of a frequency block is not guaranteed.
    expect(options[1]).toMatchObject({at:435,arrival:479,r:{family:'B10',fare:28}})
    expect(options.every((q:{at:number,r:Trip})=>q.r.fare<=50&&q.at+q.r.minutes<=480)).toBe(true)
    expect(options.some((q:{at:number,r:Trip})=>q.r.family==='B22'&&q.at===450)).toBe(false)
    expect(onTime(rows,480,0)).toHaveLength(0)
    expect(moments([22,18,20,16])).toEqual({n:4,avg:19,median:19,span:6})
    expect(moments([])).toBe(null)
    expect(current.list[0].minutes+s.time).toBe(466)
  })
  it('keeps the long access leg in rural comparisons and waits for a less frequent ferry',()=>{
    const rural=solveTrip({a:pin('e113'),b:pin('s799'),day:5,time:470})
    expect(rural.extended).toBe(true)
    expect(rural.list.some(q=>q.walk>1650)).toBe(true)
    const island=solveTrip({a:pin('e328'),b:pin('s3008'),day:3,time:1044})
    expect(island.list.some(q=>q.legs.some(z=>z.kind==='ferry'&&z.wait>40*60))).toBe(true)
    expect(island.list.some(q=>q.kind==='car'||q.kind==='walk')).toBe(false)
  })
  it('returns an explanation for missing, coincident and disconnected points',()=>{
    expect(solveTrip({a:null}).reason).toBe('missing')
    expect(solveTrip({a:pin('e194'),b:pin('e194')}).reason).toBe('close')
    expect(solveTrip({a:pin('p6')}).reason).toBe('a')
    expect(solveTrip({b:[1,1,'']}).list).toHaveLength(0)
  })
  it('inverts screen points exactly while zooming around the pointer',async()=>{
    const {project,fit,inverse,zoomAt}=await use('cartography')
    const v={x:0,y:0,w:390,h:386,m:1}
    fit(v,[pin('e194'),pin('s1075')])
    const [x,y]=inverse(v,199,120)
    zoomAt(v,.61,199,120)
    const [u,z]=project(v,[x,y])
    expect(u).toBeCloseTo(199,8)
    expect(z).toBeCloseTo(120,8)
  })
})

describe('school morning access and service',()=>{
  it('finds real Light Rail stops and fares rather than quoting a franchise bus fare',()=>{
    const trip=(adult:number,crowd=1)=>solveTrip({a:pin('m67'),b:pin('s1070'),adult,crowd}).list.find(r=>r.family==='L751')
    expect(trip(2)).toMatchObject({kind:'light',fare:22})
    expect(trip(1)?.fare).toBe(53)
    expect(trip(0,3)?.fare).toBe(66)
    expect(trip(0)?.legs.find(l=>l.kind==='light')?.headway).toBe(540)
    expect(solveTrip({a:pin('e157'),b:pin('s1087')}).list.find(r=>r.family==='L761P')?.fare).toBe(26)
  })
  it('uses the interchange access of a station pin, not an outdoor lap around the station',()=>{
    for(const [a,b] of [['m29','s1100'],['m62','s2925'],['m8','s523']]){
      const list=solveTrip({a:pin(a),b:pin(b)}).list
      const train=list.find(r=>r.family==='M')
      expect(train?.legs[0].meters).toBeLessThan(260)
      expect(train?.parts[0].pts[0]).toEqual(pin(a).slice(0,2))
      expect(train?.parts.at(-1)?.pts.at(-1)).toEqual(pin(b).slice(0,2))
    }
  })
  it('reaches the cross-harbour bus from the connected Lam Tin Station exits',()=>{
    const q=solveTrip({a:pin('m44'),b:pin('s1090'),adult:2}).list.find(t=>t.family==='B606X')
    expect(q?.fare).toBe(144)
    expect(q?.legs[0].meters).toBeLessThan(630)
    expect(q?.minutes).toBeLessThan(51)
  })
  it('uses line and time-specific MTR headways even after the tree is cached',()=>{
    const train=(day:number,time:number,wait=0)=>solveTrip({time,day,wait}).list.find(r=>r.family==='M')!.legs.find(q=>q.kind==='rail')!
    expect(train(0,450).headway).toBe(126)
    expect(train(0,450).wait).toBe(63)
    expect(train(1,780).wait).toBeGreaterThan(train(0,450).wait)
    expect(train(6,450).wait).toBeGreaterThan(train(0,450).wait)
    expect(train(0,450,4).wait).toBe(303)
  })
  it('does not reward a cross-harbour detour with extra line changes for a tiny time saving',()=>{
    const rail=solveTrip({a:pin('m88'),b:pin('s1094')}).list.find(r=>r.family==='M')
    expect(rail?.legs.find(l=>l.kind==='rail')?.codes).toEqual(['TWL','ISL'])
  })
  it('accounts for weekday traffic at local junctions on roads without speed history',()=>{
    const drive=(day:number,time:number)=>{
      const leg=solveTrip({a:pin('m67'),b:pin('s1070'),day,time}).list.find(t=>t.kind==='car')!.legs[0]
      return leg.sec-leg.parking-leg.a.sec-leg.b.sec
    }
    expect(drive(0,450)).toBeGreaterThan(drive(6,450))
    expect(drive(0,450)).toBeGreaterThan(drive(0,730))
  })
})

describe('open hours and transfer margins',()=>{
  it('never uses an indoor through path before opening and reserves the complete trip window',async()=>{
    const {linksGraph,makeWorkspace,walkTree}=await use('graph')
    const foot={x:[0,1,2],degree:[2,1,0],delta:[1,2,1],meters:[100,500,100],flags:[1,1,1],hours:[[0,420,1380]]}
    const g={foot,walkNet:linksGraph(foot)}
    const path=(clock:number,back=false)=>{
      const w=makeWorkspace(foot)
      walkTree(g,w,{node:back?2:0,lead:0},back,900,0,-1,0,clock)
      return w.distance[back?0:2]
    }
    expect(path(410)).toBe(500)
    expect(path(420)).toBe(200)
    expect(path(450,true)).toBe(200)
    expect(path(1170)).toBe(500)
  })
  it('reserves a boarding margin before a feeder and reports separate access and waiting minutes',()=>{
    const trip=solveTrip({a:pin('m74'),b:pin('s425'),adult:2}).list.find(r=>r.family==='M/G70')
    expect(trip).toBeDefined()
    const first=trip!.legs.find(r=>r.kind==='rail')!
    const second=trip!.legs.find(r=>r.kind==='bus')!
    expect(first.access).toBeGreaterThan(0)
    expect(second.wait).toBeGreaterThanOrEqual(45)
  })
})

describe('service windows and useful direct rides',()=>{
  it('preserves the first departure after a service gap and waits through a headway switch',async()=>{
    const {nextRun}=await use('transit')
    const route={start:0,n:2,kind:'bus',time:0,until:5}
    const state={day:0,traffic:100,wait:0}
    const routeAt=(m:number,times:number[],transfer=false)=>nextRun(
      {portion:[0,65535],times}, {...route,until:times.length},state,0,m*60,transfer)
    expect(routeAt(450,[1,456,540,720,1440]).wait).toBe(360)
    expect(routeAt(450,[1,456,456,900,1440]).wait).toBe(360)
    expect(routeAt(450,[1,450,450,0,1440])).toBeUndefined()
    expect(routeAt(449,[1,450,450,0,1440],true)).toBeUndefined()
    expect(routeAt(450,[1,429,451,600,1440,1,451,521,1200,1440]).wait).toBe(630)
    // A scheduled trip followed by a frequency block still belongs to
    // the same service; don't promise a timed bus just after a transfer.
    expect(routeAt(450,[1,435,435,0,1450,1,455,540,600,1440],true).wait).toBe(600)
    expect(routeAt(450,[2,455,500,900,1440])).toBeUndefined()
  })
  it('retains distinct direct fare and walking trade-offs for a school trip',()=>{
    const q=solveTrip().list
    const lessWalk=q.find(r=>r.family==='B22')
    const cheaper=q.find(r=>r.family==='B10')
    expect(lessWalk?.fare).toBe(32)
    expect(cheaper?.fare).toBe(28)
    expect(lessWalk!.walk).toBeLessThan(q.find(r=>r.kind==='rail')!.walk)
    expect(lessWalk!.minutes).toBeGreaterThan(30)
    expect(q.find(r=>r.family==='foot')?.fare).toBe(0)
  })
})

describe('School day departures, other direct services and repeatable estimates',()=>{
  it('keeps a familiar direct service available without crowding the summary',()=>{
    const res=solveTrip({a:pin('m38'),b:pin('s664'),adult:2})
    const all=[...res.list,...res.direct]
    expect(new Set(all.map(r=>r.family)).size).toBe(all.length)
    expect(res.direct.every(r=>r.legs.filter(q=>q.kind!=='walk').length===1)).toBe(true)
    expect(all.find(r=>r.family==='B3C')).toMatchObject({fare:51,kind:'bus'})
    expect(solveTrip({a:null}).direct).toEqual([])
    expect(solveTrip({a:pin('e59'),b:pin('s993')}).direct.some(r=>r.family==='B970')).toBe(true)
  })
  it('rebuilds the geometry of a requested one-seat service even after an unrelated trip',()=>{
    const patch={a:pin('m38'),b:pin('s664'),adult:2}
    const original=solveTrip(patch)
    const alt=original.direct.find(r=>r.family==='B3C')!
    expect(alt).toBeDefined()
    solveTrip()
    const chosen=solveTrip(patch,'B3C')
    const trip=chosen.list.find(r=>r.family==='B3C')!
    expect(trip.parts[0].pts[0]).toEqual(patch.a.slice(0,2))
    expect(trip.parts.at(-1)?.pts.at(-1)).toEqual(patch.b.slice(0,2))
    expect(trip.minutes).toBe(alt.minutes)
    expect(chosen.direct.some(r=>r.family==='B3C')).toBe(false)
    expect(chosen.list).toHaveLength(original.list.length+1)
    expect(solveTrip(patch,'notAService').list.map(r=>r.id)).toEqual(original.list.map(r=>r.id))
  })
  it('restores the selected line without adding text or a new compulsory field to old work files',async()=>{
    const {fresh,validState,changedTrip,routeKey}=await use('state')
    const old=fresh()
    const include='B3C'
    const picked={...old,include}
    expect(validState(old)).toBe(true)
    expect(validState(picked)).toBe(true)
    expect(routeKey(picked)).not.toBe(routeKey(old))
    expect(changedTrip(picked,{a:null}).include).toBeUndefined()
    expect(validState({...old,include:123})).toBe(false)
    expect(validState({...old,include:'<i>B3C</i>'})).toBe(false)
    expect(validState({...old,include:'B3C',privateNote:'abc'})).toBe(false)
  })
  it('distinguishes Northwest MTR buses, East Rail feeders, and the Aberdeen kaito',async()=>{
    const {tickets}=await use('transit')
    const charge=(op:string,uid:number,raw:number,code:string,adult:number,crowd=1)=>tickets({fares:[raw]},{op,code,uid,fare:0,n:2},0,1,{day:0,adult,crowd})
    const prices=(op:string,uid:number,raw:number,code:string)=>[0,2,1].map(k=>charge(op,uid,raw,code,k))
    expect(prices('LRTFeeder',1875,51,'K58')).toEqual([22,22,51])
    expect(prices('LRTFeeder',1000076,101,'K52A')).toEqual([51,51,101])
    expect(prices('KMB',1424,48,'K12')).toEqual([24,48,48])
    expect(prices('FERRY',7051,30,'')).toEqual([15,30,30])
    expect(charge('LRTFeeder',1875,51,'K58',2,4)).toBe(88)
    const scenario={a:pin('m69'),b:pin('s1097'),adult:2}
    const q=solveTrip(scenario,'BK58').list
    expect(q.find(r=>r.family==='BK58')?.fare).toBe(22)
  })
  it('keeps the two 506P departures on school mornings only',async()=>{
    const {nextSchoolTrain}=await use('light')
    expect(nextSchoolTrain(0,440*60,0)).toBe(440)
    expect(nextSchoolTrain(4,440*60+1,0)).toBe(455)
    expect(nextSchoolTrain(0,455*60+1,0)).toBeUndefined()
    expect(nextSchoolTrain(5,439*60,0)).toBeUndefined()
    expect(nextSchoolTrain(6,439*60,0)).toBeUndefined()
    expect(nextSchoolTrain(0,360*60,0)).toBeUndefined()
    const findRun=(day:number,time:number)=>{
      const {list,direct}=solveTrip({a:pin('m69'),b:pin('s1097'),day,time,adult:2})
      return [...list,...direct].find(r=>r.family==='L506P')
    }
    expect(findRun(0,450)).toMatchObject({kind:'light',fare:22})
    // A named Tuen Ma interchange should not require a walk out to the
    // street and back via a different concourse. Walking speed still matters.
    expect(findRun(0,450)?.legs[0].meters).toBeLessThan(200)
    expect(findRun(0,450)!.minutes).toBeLessThan(findRun(0,451)!.minutes)
    expect(findRun(4,450)?.legs[1].headway).toBe(0)
    expect(findRun(5,450)).toBeUndefined()
    expect(findRun(0,515)).toBeUndefined()
  })
  it('models a wait interval only for a single regular ride, never a guaranteed arrival',async()=>{
    const {waitTrial}=await use('detail')
    const s={time:450,wait:0}
    const {list}=solveTrip()
    // 22 crosses a change of frequency. A uniform interval would be misleading here.
    expect(waitTrial(s,list.find(t=>t.family==='B22'))).toBeNull()
    const r=list.find(t=>t.family==='B10')!
    const q=waitTrial(s,r)
    expect(q.nominal).toBe(s.time+r.minutes)
    expect(q.late-q.early).toBe(20)
    expect(q.late).toBeGreaterThan(q.nominal)
    expect(waitTrial(s,list.find(t=>t.kind==='walk'))).toBeNull()
    expect(waitTrial(s,list.find(t=>t.kind==='car'))).toBeNull()
    expect(waitTrial(s,solveTrip({a:pin('m7'),b:pin('s594')}).list.find(t=>t.family==='M'))).toBeNull()
    expect(waitTrial(s,{legs:[{kind:'light',headway:0}]})).toBeNull()
  })
  it('opens only fixed public school examples, never arbitrary coordinates',async()=>{
    const {schoolExample}=await use('school-examples')
    expect(schoolExample('17')).toMatchObject({a:pin('m38'),b:pin('s664'),time:450,day:0,adult:2})
    const a=schoolExample('1')
    a.a[0]=0
    expect(schoolExample('1').a).toEqual(pin('e194'))
    for(const x of [null,'27','-1','0','1.5','22.351,114.178','__proto__'])expect(schoolExample(x)).toBeNull()
  })
})
