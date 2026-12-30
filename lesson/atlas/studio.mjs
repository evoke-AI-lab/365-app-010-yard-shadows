import {fresh,limits,routeKey,changedTrip} from './state.mjs'
import {loadResources} from './load.mjs'
import {buildGraph,solve,ranked} from './router.mjs'
import {makeGazetteer} from './places.mjs'
import {features} from './cartography.mjs'
import {mountBoard} from './board.mjs'
import {raceEntries} from './replay.mjs'
import {waiting,layout} from './layout.mjs'
import {choosePoint,directPicker,showSettings,showExamples,readSettings,journeys} from './chooser.mjs'
import {explain,dataNotes} from './detail.mjs'
import {investigate,showStudy,worksheet,downloadData,preferredTrip} from './study.mjs'
import {language,time,dollars} from './text.mjs'
import {ico} from './icons.mjs'

function interfaceState(){
 return {refit:true,playing:false,layer:'base',full:false,choosing:'',pending:null,active:'',focus:null}
}
export function createMap(c,labels){
 const {idx,t,get,set,render,area,b,show,close,say,en}=c
 let g,job,error='',result,lastKey,current,board,was='',stats,key='',view={},ui=interfaceState(),lookup=''
 function load(){
  if(job||error)return
  job=loadResources(c.asset,n=>{const p=area.querySelector('#hk-progress');if(p)p.value=n}).then(raw=>{
   g=buildGraph(raw)
   g.places=makeGazetteer(g);g.features=features(g)
  }).catch(err=>{
   error=err.message||'map';g=undefined
  }).finally(()=>{if(idx()===3)render()})
 }
 function layers(){
  const options=[['base','map',t('香港街道','Streets'),t('道路、鐵路及公共地標','Roads, stations and landmarks')],['schools','school',t('尋找學校','Schools'),t('優先顯示附近學校；放大可查看更多。','Emphasise schools. Zoom in for more.')],['traffic','traffic',t('歷史車速','Historical speeds'),time(get().time)+t(' 時段 · 只標示有速度紀錄的道路。',' · Only roads with data are coloured.')]]
  show(t('地圖圖層','Map layers'),`<div class="hk-examples">${options.map(([k,pic,title,text])=>b('hk-layer',ico(pic,25)+`<span>${title}<small>${text}</small></span>`,ui.layer===k?'light':'',k,c.on(ui.layer===k))).join('')}${b('hk-view',ico('map')+t('查看全香港','View all Hong Kong'),'flat')}</div>`)
 }
 function calculate(s){
  const k=routeKey(s)
  if(lastKey!==k){
   ui.top=true
   result=solve(g,s)
   if(lastKey)ui.refit=true
   lastKey=k
  }
  current=s.reveal?(result.list.find(r=>r.id===ui.active)||(!ui.active&&s.include&&result.list.find(r=>r.family===s.include))||ranked(result,s.target)[0]):null
  if(ui.lastSort!==s.target||ui.shown!==s.reveal)ui.top=true
  ui.lastSort=s.target;ui.shown=s.reveal
  const identity=s.target+'-'+(current?.id||'')
  if(was!==identity)ui.refit=true
  was=identity
 }
 function changeEnds(patch,startAgain=false){
  const s=get()
  if(s.records.length&&!confirm(t('更改路線會清除這一程的實測紀錄。要繼續嗎？','Changing places clears observations for this trip. Continue?')))return
  close()
  stats=null
  ui.pending=null;ui.choosing='';ui.active='';ui.refit=true;ui.playing=false
  const next=changedTrip(s,patch)
  if(!next.a)ui.choosing='a'
  else if(!next.b)ui.choosing='b'
  if(!next.a&&!next.b){ui.choosing='';ui.focus=null}
  if(startAgain)ui.layer='base'
  if(next.a&&!next.b)ui.focus=[next.a[0],next.a[1],Math.max(3,Math.min(9,view.m||6))]
  if(!next.a&&next.b)ui.focus=[next.b[0],next.b[1],Math.max(3,Math.min(9,view.m||6))]
  set(next)
  if(!next.a&&!next.b)area.querySelector('#hk-map')?.focus({preventScroll:true})
 }
 function choose(p,which,edit=false){
  if(ui.playing)return
  if(edit){lookup=which;choosePoint(c,g,which);return}
  if(which||ui.choosing){changeEnds({[which||ui.choosing]:p});return}
  if(!get().a||!get().b){changeEnds({[get().a?'b':'a']:p});return}
  ui.pending=p;render()
  area.querySelector('[data-a="hk-here"]')?.focus({preventScroll:true})
 }
 function clear(){
  if(ui.pending||ui.choosing){ui.pending=null;ui.choosing=''}
  else if(ui.playing){ui.playing=false;ui.refit=true}
  else if(ui.full){ui.full=false;ui.refit=true}
  else return
  render()
 }
 function update(patch){
  close()
  ui.playing=false;ui.active='';ui.choosing='';ui.pending=null
  set({...get(),...patch,guess:''})
 }
 function study(openSchool=false){
  const s=get()
  if(!current)return
  const sessionKey=lastKey+'|'+current.id
  if(!stats||key!==sessionKey){
   // Keep classroom criteria while comparing times for this pair of places.
   // They are temporary controls, never added to the student's work file.
   const prefs=stats?{by:stats.by,margin:stats.margin,cash:stats.cash,mode:stats.mode,expanded:stats.expanded}:{}
   stats={...investigate(g,s,current,result),...prefs};key=sessionKey
  }
  showStudy(c,g,s,current,stats,openSchool)
 }
 function find(id){
  return result.list.find(r=>r.id===id)
 }
 return {
  render(s){
   if(!g)return waiting(c,labels(),error)
   calculate(s)
   return layout(c,labels(),g,s,result,ui,current)
  },
  before(){board?.dispose();board=null},
  enter(){ui=interfaceState();view={};was='';stats=null},
  mount(s){
   if(!g){load();return}
   const routes=ui.playing&&current?raceEntries(result.list,current):s.reveal?result.list:[]
   const rows=area.querySelector('.hk-cards')
   if(ui.top&&rows)rows.scrollTop=0
   ui.top=false
   board=mountBoard(c,g,s,ui,view,current,routes,choose,clear)
   const key=area.querySelector('.hk-work')
   const top=key.getBoundingClientRect().top+window.scrollY
   key.style.setProperty('--top',Math.round(Math.min(195,Math.max(94,top)))+'px')
  },
  reading(s){
   if(!current||!s.reveal)return ''
   const {minute,kind,duration}=language(c,g)
   // Teacher responses omit both marker coordinates and place names.
   return [kind(current.kind),minute(current.minutes),dollars(current.fare),t('等候 ','Wait ')+duration(current.wait)].join(' · ')
  },
  steps(){
   return [
    ['.hk-pins',t('第一步 · 從哪裏出發？','1 · Pick two places'),t('按 A 搜尋附近的公共地標，再按 B 搜尋學校。不要輸入私人地址。','Press A for a public landmark and B for a school. Keep your address private.')],
    ['.hk-surface',t('也可以直接在圖上選點','Or choose on the map'),t('拖動圖釘，或點選街道再指定 A 或 B。放大後可見學校和街名。','Drag a pin, or tap a street and choose A or B. Zoom in for schools and street names.')],
    ['.hk-timing',t('第二步 · 何時出發？','2 · Set a departure'),t('按時間改日子和時刻，按右面的設定調校步速及費用。每次只改一項。','Choose the time and weekday. Open settings to change pace and costs. Try changing one factor.')],
    ['.hk-side',t('第三步 · 比較路線','3 · Compare journeys'),t('按「最快」或「最省錢」，點選一條路線看地圖，再按箭嘴查看步行、候車及車費。','Choose Fastest or Cheapest. Select a route to see it, then open its arrow to inspect walking, waiting and cost.')],
    ['.hk-stage',t('哪一段最影響結果？','What makes the difference?'),t('按「同時出發」觀察等候時間。再按「上學時間」，試試預留 5 分鐘，找出預算內最遲可選的出發時間。','Race the routes and watch who waits. Open School trip. Allow five minutes before the bell and find the latest departure within budget.')]
   ]
  },
  action(op,v,el){
   const s=get()
   if(op==='hk-reload'){job=null;error='';render();return}
   if(!g)return
   if(op==='hk-search'){lookup=v;choosePoint(c,g,v)}
   if(op==='hk-near'&&['a','b'].includes(result.reason)){const p=g.places.byId.get(v);if(p)changeEnds({[result.reason]:p.point})}
   if(op==='hk-place'){const p=g.places.byId.get(v);if(p)changeEnds({[lookup]:p.point})}
   if(op==='hk-look'){
    const p=g.places.byId.get(v)
    if(!p)return
    close();ui.pending=null;ui.choosing=lookup;ui.playing=false;ui.refit=true
    ui.focus=[p.point[0],p.point[1],1.15];render()
   }
   if(op==='hk-other')directPicker(c,g,s,result)
   if(op==='hk-add-direct'||op==='hk-forget'){
    const route=op==='hk-add-direct'?result.direct.find(r=>r.id===v):null
    if(!route&&op!=='hk-forget')return
    close()
    const next={...s,guess:''}
    if(route)next.include=route.family
    else delete next.include
    ui.active=route?.id||'';ui.pending=null;ui.choosing='';ui.playing=false;ui.refit=true
    set(next)
    const row=area.querySelector('.hk-option-row.is-active')
    if(row){
     row.querySelector('.hk-line')?.focus({preventScroll:true})
     if(innerWidth<=800)area.querySelector('.hk-stage')?.scrollIntoView({block:'start',behavior:'instant'})
     else row.scrollIntoView({block:'nearest',behavior:'instant'})
    }
    if(route&&current?.id===route.id)say(t('已加入比較 · ','Added to comparisons · ')+language(c,g).title(current,s))
    return
   }
   if(op==='hk-journeys')showExamples(c,g)
   if(op==='hk-blank'||op==='hk-new')changeEnds({a:null,b:null},true)
   if(op==='hk-example'){
    const [a,bp]=journeys[+v]
    changeEnds({a,b:bp},true)
   }
   if(op==='hk-swap')changeEnds({a:s.b,b:s.a})
   if(op==='hk-pick'){
    close();ui.pending=null;ui.playing=false;ui.choosing=v;render()
    area.querySelector('#hk-map')?.focus({preventScroll:true})
   }
   if(op==='hk-centre')changeEnds({[v]:board.center()})
   if(op==='hk-here'&&ui.pending)changeEnds({[v]:ui.pending})
   if(op==='hk-cancel')clear()
   if(op==='hk-zoom')board.zoom(v)
   if(op==='hk-view'){close();board.zoom('hk')}
   if(op==='hk-full'){ui.full=!ui.full;ui.refit=true;render()}
   if(op==='hk-layers')layers()
   if(op==='hk-layer'){close();ui.layer=v;render()}
   if(op==='hk-data')dataNotes(c,g)
   if(op==='hk-time'||op==='hk-settings')showSettings(c,s,op==='hk-time')
   if(op==='hk-apply')update(readSettings(c))
   if(op==='hk-defaults')showSettings(c,fresh())
   if(op==='hk-shift')update({time:s.time+(+v)})
   if(op==='hk-sort')update({target:v})
   if(op==='hk-route'&&find(v)){
    if(current?.id===v){explain(c,g,s,current);return}
    ui.active=v;ui.pending=null;ui.choosing='';ui.playing=false;ui.refit=true;render()
    if(innerWidth<=800&&area.querySelector('.hk-surface').getBoundingClientRect().top< -30){
     area.querySelector('.hk-stage').scrollIntoView({block:'start',behavior:'instant'})
    }
   }
   if(op==='hk-detail'&&find(v)){
    ui.active=v;ui.playing=false;ui.pending=null;ui.choosing='';render()
    explain(c,g,s,current)
   }
   if(op==='hk-stats'||op==='hk-school')study(op==='hk-school')
   if(op==='hk-use'&&stats){
    const pick=preferredTrip(s,stats)
    if(!pick||pick.at!==+v)return
    close();ui.active=pick.r.id;ui.playing=false;ui.choosing='';ui.pending=null;ui.refit=true
    set({...s,time:pick.at,guess:''})
    const card=area.querySelector('.hk-option-row.is-active')
    if(innerWidth<=800)area.querySelector('.hk-stage')?.scrollIntoView({block:'start',behavior:'instant'})
    else card?.scrollIntoView({block:'nearest',behavior:'instant'})
    if(current?.id===pick.r.id)explain(c,g,get(),current)
   }
   if(op==='hk-print')worksheet(c,g,s,result,stats)
   if(op==='hk-add'){
    const input=c.dialog.querySelector('#hk-actual'),real=input.valueAsNumber
    if(!Number.isInteger(real)||real<1||real>999){
     c.dialog.querySelector('#hk-error').textContent=t('請輸入 1 至 999 的整數。','Enter a whole number from 1 to 999.')
     input.focus();return
    }
    const record={key:current.id,day:s.day,time:s.time,min:current.minutes,fare:current.fare,mode:current.kind,real}
    if(s.records.length<30&&set({...s,records:[...s.records,record]}))study()
   }
   if(op==='hk-remove'){set({...s,records:s.records.filter((_,i)=>i!==Number(v))});study()}
   if(op==='hk-csv')downloadData(c,g,s)
   if(op==='hk-guess'){ui.playing=false;ui.full=false;update({reveal:false})}
   if(op==='hk-skip')update({reveal:true})
   if(op==='hk-bet'){ui.active='';set({...s,reveal:true,guess:v})}
   if(op==='hk-play'&&current){ui.playing=true;ui.refit=true;ui.choosing='';ui.pending=null;render()}
   if(op==='hk-endplay'){ui.playing=false;ui.refit=true;render()}
   if(op==='hk-pause')board.toggle()
  }
 }
}
