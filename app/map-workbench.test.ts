import {expect,it} from 'vitest'

const desk='../lesson/map-workbench.mjs', chart='../lesson/route-plot.mjs'
const levels='../lesson/levels.mjs', settings='../lesson/map-controls.mjs'
const english=(_zh:string,en:string)=>en

it('uses the available rows without a cap on the number of trips',async()=>{
 const {rowPlan}=await import(desk)
 expect(rowPlan(10,427)).toMatchObject({cols:2,lines:5})
 expect(rowPlan(7,615).cols).toBe(1)
 for(const h of [427,460,519,627,680,853]){
  for(let n=1;n<=30;n++){
   const plan=rowPlan(n,h)
   expect(plan.lines*plan.cols).toBeGreaterThanOrEqual(n)
   expect(plan.row).toBeGreaterThanOrEqual(46)
  }
 }
})

it('moves secondary evidence when translated rows overflow, then restores it at full height',async()=>{
 const {fitEvidence}=await import(desk)
 const classes=new Set<string>()
 const area={classList:{add:(name:string)=>classes.add(name),remove:(name:string)=>classes.delete(name)}}
 for(const [height,scroll,compact] of [[362,408,true],[402,408,true],[409,408,false],[362,362,false]] as const){
  fitEvidence(area,{clientHeight:height,scrollHeight:scroll})
  expect(classes.has('mx-details-below')).toBe(compact)
 }
})

it('shows all ties and never infers a precise walking winner from rounded kilometres',async()=>{
 const {leaders}=await import(desk)
 const routes=[
  {id:'a',minutes:27,amount:204,walkMetres:262},
  {id:'b',minutes:27,amount:332,walkMetres:262},
  {id:'c',minutes:64,amount:95,walkMetres:Infinity},
  {id:'d',minutes:37,amount:95,walkMetres:475}
 ]
 expect([...leaders(routes,'time')]).toEqual(['a','b'])
 expect([...leaders(routes,'cost')]).toEqual(['c','d'])
 expect([...leaders(routes,'walk')]).toEqual(['a','b'])
 expect(leaders([routes[2]],'walk').size).toBe(0)
})

it('keeps all 170 marks and cycles only points at identical minutes and fare',async()=>{
 const {plotData,nearest,nextAt}=await import(chart)
 const rows=Array.from({length:170},(_,i)=>i<7?{minutes:35,amount:39}:{minutes:i,amount:100+i})
 const {x,y,points}=plotData(rows)
 expect(points.length).toBe(170)
 expect(points[0].group).toEqual([0,1,2,3,4,5,6])
 expect(points.at(-1).group).toEqual([169])
 const ids=rows.map((_,i)=>i)
 let index=-1
 for(let i=0;i<15;i++){
  index=nearest(points,ids,600,330,600*35/x.at(-1),330*(1-39/y.at(-1)),index)
  expect(index).toBe(i%7)
 }
 expect(nextAt(ids,169)).toBe(0)
 expect(nextAt(ids,0,-1)).toBe(169)
 expect(nextAt([3,6],6,10)).toBe(6)
 expect(nearest(points,[],600,330,0,0,0)).toBe(-1)
 expect(nearest(points,[0,2],600,330,0,330,0)).toBe(2)
})

it('maps zero fare to the baseline and never rounds plotted data to tick marks',async()=>{
 const {plotData,axis}=await import(chart)
 for(const value of [0,1,5,17,28,100,451,3762,93054]){
  const ticks=axis(value)
  expect(ticks[0]).toBe(0)
  expect(ticks.at(-1)).toBeGreaterThanOrEqual(value)
  expect(ticks.length).toBeLessThanOrEqual(6)
 }
 const result=plotData([{minutes:2,amount:0},{minutes:12,amount:94}])
 expect(result.points[0].y).toBe(0)
 expect(result.points[1].y*result.y.at(-1)/100).toBeCloseTo(94)
 expect(result.points[1].x/result.points[0].x).toBeCloseTo(6)
 expect(plotData([{minutes:30,amount:0}]).points[0].y).toBe(0)
})

it('searches displayed primary names in either script, including full-width input',async()=>{
 const {matchingMain}=await import(chart)
 const list=[{name:'小巴 33M'},{name:'Bus 3C'},{name:'MTR · Kwun Tong'}]
 expect(matchingMain(list,'３３ｍ')).toEqual([0])
 expect(matchingMain(list,'小巴 33')).toEqual([0])
 expect(matchingMain(list,'KWUN TONG')).toEqual([2])
 expect(matchingMain(list,'３c')).toEqual([1])
 expect(matchingMain(list,'QZXXX')).toEqual([])
})

it('compares money in tenths with signs relative to the active route',async()=>{
 const {difference}=await import(chart)
 const a={minutes:16,amount:48},b={minutes:27,amount:0}
 expect(difference(english,a,b)).toBe('11 min slower · Save $4.8')
 expect(difference(english,b,a)).toBe('11 min faster · Pay $4.8 more')
 expect(difference(english,b,b)).toBe('Same time · Same cost')
})

it('keeps minute nudges within the historical traffic window',async()=>{
 const {nudge}=await import(settings)
 expect([nudge(360,-1),nudge(361,-15),nudge(1190,15),nudge(1200,1),nudge(1200,-1)]).toEqual([360,360,1200,1200,1199])
})

it('uses map zoom only for unmodified canvas shortcuts',async()=>{
 const {zoomKey}=await import(desk)
 expect(['+','=','-','Home','ArrowRight'].map(key=>zoomKey({key}))).toEqual(['in','in','out','',''])
 for(const key of ['+','=','-'])for(const prop of ['ctrlKey','altKey','metaKey','isComposing'])expect(zoomKey({key,[prop]:true})).toBe('')
})

it('does not change a work file or rerender a race when switching levels',async()=>{
 const {learningView}=await import(levels)
 const buttons=['simple','advanced'].map(v=>({dataset:{v},pressed:'',
  setAttribute(_k:string,value:string){this.pressed=value}}))
 const root={dataset:{level:'simple'},querySelectorAll:()=>buttons}
 const forbidden=()=>{throw Error('Mode must not modify a journey, work file or replay')}
 const area={querySelector:()=>root}
 const view=learningView({area,set:forbidden,render:forbidden,save:forbidden})
 expect(view.level()).toBe('simple')
 view.change('advanced')
 expect(root.dataset.level).toBe('advanced')
 expect(buttons.map(x=>x.pressed)).toEqual(['false','true'])
 view.change('not-a-level')
 expect(view.level()).toBe('advanced')
 view.change('simple')
 expect(buttons.map(x=>x.pressed)).toEqual(['true','false'])
})
