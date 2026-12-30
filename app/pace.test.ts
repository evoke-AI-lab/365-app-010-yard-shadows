import {expect,it} from 'vitest'
const file='../lesson/profile.mjs'
it('separates distances, exposes the middle times and preserves outliers',async()=>{
 const {initial,paceStats,valid}=await import(file)
 const trial=(ds:number,m=20)=>({ds,m})
 const paces=[trial(300),trial(450,50),trial(150),trial(165)]
 expect(tempo(0)).toBeNull()
 function tempo(m:number){return paceStats(paces,m)}
 expect(tempo(20)).toMatchObject({median:16.5,range:15,mean:20.5,n:3,speed:4.4})
 expect(tempo(50)).toMatchObject({n:1,speed:4})
 paces.push(trial(160))
 expect(tempo(20)).toMatchObject({median:16.25,n:4,speed:4.4})
 expect(paceStats([trial(50)],20)).toMatchObject({kmh:14.4,usable:false,speed:null})
 const p={...initial(1),paces,speed:4.4}
 expect(valid(p,1)).toBe(true)
 for(const speed of [4.42,'4.4',{},7.01])expect(valid({...p,speed},1)).toBe(false)
 for(const row of [trial(0),trial(2.1),trial(3601),trial(120,100),{ds:'22',m:10}])expect(valid({...p,paces:[row]},1)).toBe(false)
 expect(valid({...p,paces:Array(25).fill(trial(140))},1)).toBe(false)
})
it('uses measured pace on every walk but not drive time, and can read prior work',async()=>{
 const {initial,calculate,valid,play}=await import(file)
 const lib='../lesson/work.mjs'
 const {notebook}=await import(lib)
 const book=notebook({key:'city-race',codes:['Cross','Street','Tunnels'],initial,valid})
 const raw=JSON.parse(book.request().text)
 for(const s of Object.values(raw.data))delete (s as {paces?:unknown}).paces
 const s=book.read(JSON.stringify(raw)).Street
 expect(s.paces).toEqual([])
 const a=calculate(s,1),b=calculate({...s,speed:3.3},1)
 for(const [i,r] of a.entries())expect(b[i].minutes).toBeGreaterThan(r.minutes)
 expect(valid(play({...s,bet:'foot',speed:3.3}),1)).toBe(true)
 const t=initial(0)
 expect(calculate(t,0)[2].minutes).toBe(calculate({...t,speed:5},0)[2].minutes)
})
