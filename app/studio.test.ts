import {expect,it} from 'vitest'

const tools='../lesson/workbench.mjs', model='../lesson/profile.mjs'
const lesson='../lesson/view.mjs', assignments='../lesson/challenges.mjs'

it('moves through real grid columns and handles a short last row',async()=>{
 const {nextTile,departure}=await import(tools)
 expect(nextTile('ArrowDown',0,7,2)).toBe(2)
 expect(nextTile('ArrowDown',5,7,2)).toBe(6)
 expect(nextTile('ArrowUp',6,7,4)).toBe(2)
 expect(nextTile('ArrowLeft',0,10,2)).toBe(0)
 expect(nextTile('Home',7,9,2)).toBe(0)
 expect(nextTile('End',3,9,2)).toBe(8)
 expect(nextTile('Escape',3,9,2)).toBeNull()
 expect([departure(465,-5),departure(540,5),departure(1170,5)]).toEqual([465,545,1170])
})

// Use the real renderer and model. The browser suite also checks focus,
// pointer targets, dialog dismissal and the box geometry on each viewport.
function context(i:number,en:boolean,get:()=>unknown){
 const d={place:'from',day:6,time:540,shown:'',focus:'',pick:{}}
 const c={
  t:(zh:string,english:string)=>en?english:zh,en:()=>en,idx:()=>i,get,e:String,
  icon:(s:string)=>'<i>'+s+'</i>',art:(_i:string,s:string)=>s,tabs:()=>'',close:()=>{},
  b:(op:string,text:string,cls='',val='',attrs='')=>`<button data-a="${op}" class="${cls}" data-v="${val}" ${attrs}>${text}</button>`,
  on:(flag:boolean)=>` aria-pressed="${flag}"`,off:(flag:boolean)=>flag?' disabled':'',
  show:(_title:string,html:string)=>{d.shown=html},
  area:{querySelector:(s:string)=>({focus:()=>{d.focus=s}})},
  dialog:{querySelector:(s:string)=>s==='#tr-depart'?{value:d.time}:{dataset:{place:d.place,v:d.day}}}
 }
 return {c,d}
}

it('offers every public place in both languages without changing a result on re-selection',async()=>{
 const {bench}=await import(tools)
 const {initial,play,startsByGame,dests,kinds}=await import(model)
 let tiles=0
 for(const i of [0,1,2])for(const en of [true,false]){
  const s=play({...initial(i),bet:kinds[i][0],note:'A / B'}),copy=structuredClone(s)
  const {c,d}=context(i,en,()=>s)
  const edits:unknown[]=[]
  const panel=bench(c,{choose:(x:unknown)=>edits.push(x),w:String,party:()=>''})
  for(const key of ['from','dest']){
   d.place=key
   panel.action('place-menu',key)
   const source=(key==='from'?startsByGame:dests)[i]
   expect(d.shown.match(/data-a="place-pick"/g)).toHaveLength(source.length)
   expect(d.shown.match(/aria-pressed="true"/g)).toHaveLength(1)
   for(const row of source){expect(d.shown).toContain(row[+en]);tiles++}
   const count=edits.length
   panel.action('place-pick',String(s[key]))
   expect(edits).toHaveLength(count)
   expect(d.focus).toContain(key)
   panel.action('place-pick',String(source.length-1))
   expect(edits.at(-1)).toEqual({[key]:source.length-1})
   expect(s).toEqual(copy)
  }
 }
 expect(tiles).toBe(98)
})

it('stages the departure independently of the saved trip and validates one change on apply',async()=>{
 const {bench}=await import(tools)
 const {initial,play}=await import(model)
 const s=play({...initial(0),bet:'ship',note:'Amounts are estimates.'})
 const {c,d}=context(0,true,()=>s)
 const edits:unknown[]=[]
 const panel=bench(c,{choose:(x:unknown)=>edits.push(x),w:String,party:()=>''})
 panel.action('go-time','')
 expect(d.shown.match(/data-a="pick-day"/g)).toHaveLength(7)
 panel.action('apply-clock','')
 expect(edits).toHaveLength(0)
 d.day=0;d.time=465
 panel.action('apply-clock','')
 expect(edits).toEqual([{day:0,time:465}])
 expect(s.rounds).toHaveLength(1)
 expect(s.note).toBe('Amounts are estimates.')
})

it('keeps prediction, explanation, trial and paired tables separate for every A/B experiment',async()=>{
 const {studio}=await import(lesson)
 const {initial,play,kinds}=await import(model)
 const {scenario,pairs}=await import(assignments)
 let rounds=0
 for(const i of [0,1,2])for(const en of [false,true]){
  let s=initial(i)
  const {c}=context(i,en,()=>s)
  const view=studio(c)
  for(const k of pairs[i].keys())for(const phase of [false,true]){
   s={...initial(i),...scenario(i,k,phase),bet:kinds[i][0]}
   const before=view.render(s,i)
   expect(before).not.toMatch(/<select|data-screen="result"|data-trial=/)
   expect(before.match(/data-a="place-menu"/g)).toHaveLength(2)
   expect(before).toContain('data-a="race"')
   s=play(s)
   const after=view.render(s,i)
   expect(after).toContain('data-screen="result"')
   expect(after).toContain('data-screen="trial" hidden')
   expect(after.includes('data-screen="compare" hidden')).toBe(phase)
   expect(after).toContain('data-a="goal-menu"')
   expect(after).toContain('data-idea')
   expect(after.match(/data-a="inspect"/g)).toHaveLength(kinds[i].length)
   expect(after).not.toContain('undefined')
   rounds++
  }
 }
 expect(rounds).toBe(72)
})
