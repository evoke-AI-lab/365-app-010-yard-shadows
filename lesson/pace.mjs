import {lengths,paceStats} from './profile.mjs'
import {vehicle} from './scene.mjs'

const concise=n=>Number(n.toFixed(2))
export function paceLab(c,{field,choose}){
 const {get,idx,set,b,t,art,show,close,dialog,say,download}=c
 let timer=0,started=0,metres=20
 const group=()=>paceStats(get().paces,metres)
 const sec=n=>concise(n)+t(' 秒',' s')
 const stop=()=>{clearInterval(timer);timer=0}
 const qs=sel=>dialog.querySelector(sel)
 function explain(s,m,p){
  const pairs=p.times.map((x,i)=>({...x,pos:i+1})).sort((a,b)=>a.ds-b.ds)
  const lo=Math.floor((p.n-1)/2),hi=Math.floor(p.n/2)
  return `<div class="tr-typical"><div><small>${t('這段路的代表步速','Pace from median time')}</small><strong>${concise(p.kmh)} <small>km/h</small></strong></div>
   <div>${m} m ÷ ${sec(p.median)} × 3.6
   <p>${t('現用步速','Current pace')} ${s.speed} km/h</p></div></div>
   <section class="tr-timeset"><b>${m} m · ${p.n} ${t('次，按時間排列','walks by time')}</b>
   <p>${t('中間的橙色數字','Orange in the middle')}${lo===hi?t('就是中位數。',' gives the median.'):t('的平均是中位數。',' values are averaged for the median.')}</p>
   <div>${pairs.map((x,i)=>`<span class="${i===lo||i===hi?'median':''}">${(x.ds/10).toFixed(1)}</span>`).join('')}</div>
   <div class="tr-metrics">${[t('平均時間','Mean'),t('中位數','Median'),t('極差','Range')].map((label,i)=>`<div>${label}<strong>${sec([p.mean,p.median,p.range][i])}</strong></div>`).join('')}</div>
   <p class="tip">${t('只比較同一距離。短程步速套用到街道時，假設沿途步速不變，另外計算等燈時間。','Only the same distance is grouped. Applying it assumes a constant pace on a longer route. Signal delays are separate.')}</p></section>
   ${p.usable?b('pace-use',t('用每小時 '+p.speed+' 公里再猜一次','Try again at '+p.speed+' km/h'),'primary full'):`<div role="status" class="tr-reason">${t('保留了實測值。模型只可套用每小時 2 至 7 公里。請核對距離及秒數。','Saved. The model accepts 2–7 km/h only. Check the distance and time.')}</div>`}
   <details><summary>${t('查看或移除記錄','Review or remove trials')}</summary>
   <div class="tr-pace-delete">${p.times.map((x,i)=>`<div class="row"><strong>${i+1}.　${sec(x.ds/10)}</strong>${b('pace-delete',t('移除','Remove'),'flat push',x.index)}</div>`).join('')}</div></details>`
 }
 function open(m){
  if(idx()===2)return
  const s=get()
  metres=lengths.includes(m)?m:s.paces.at(-1)?.m??20
  const p=group()
  show(t('量度步速','My walking pace'),`<div class="tr-pace"><div class="flow tr-pace-entry">
    <p>${t('請教師在平坦空曠的地方量好路程。二人一組，一人照常步行，另一人站定計時。相同距離試三次，不必競速。','Ask a teacher to measure a clear, level course. One person walks at a normal pace. A stationary partner times three walks of the same distance. No racing.')}</p>
    <div class="tr-track" aria-hidden="true"><span></span><span></span>${vehicle('foot')}<b>${metres} m</b></div>
    <div class="seg" role="group" aria-label="${t('選擇已量的距離','Measured distance')}">${lengths.map(n=>b('pace-dist',n+' m','',n,c.on(metres===n))).join('')}</div>
    <div class="tr-timer"><label>${t('秒數','Seconds')}<input id="pace-seconds" inputmode="decimal" placeholder="0.0" maxlength="6" autocomplete="off"></label>
    ${b('pace-time',art('clock',t('開始計時','Start timer')))}${b('pace-add',t('記錄','Record'),'primary')}</div>
    <small id="pace-status" role="status">${p?t('已記錄 '+p.n+' 次。','Saved '+p.n+' trial(s).'):t('可以用計時器，或直接填上秒數。','Time a walk or enter seconds directly.')}</small>
    <div class="row">${b('pace-back',t('返回實測簿','Trip times'),'flat')}${s.paces.length?b('pace-export',art('save',t('全部步速 CSV','All walks CSV')),'push'):''}</div></div>${p?`<div class="flow tr-pace-review">${explain(s,metres,p)}</div>`:''}</div>`,{wide:!!p,done:stop})
 }
 function clock(el){
  const box=qs('#pace-seconds'),label=qs('#pace-status')
  if(timer){
   stop();box.readOnly=false
   box.value=(Math.min(3600,Math.round((performance.now()-started)/100))/10).toFixed(1)
   el.innerHTML=art('clock',t('重新計時','Restart'))
   label.textContent=t('時間已停下。按「記錄」加入這一次。','Stopped. Press Record to add the walk.')
   for(const x of dialog.querySelectorAll('[data-a^="pace-"]'))x.disabled=false
   return
  }
  started=performance.now()
  box.readOnly=true
  label.textContent=t('請由站定的同伴按停止。','The stationary partner stops the timer.')
  for(const x of dialog.querySelectorAll('[data-a^="pace-"]'))x.disabled=x!==el
  el.textContent=t('停止','Stop')
  const tick=()=>{
   const n=Math.min(3600,Math.round((performance.now()-started)/100))
   box.value=(n/10).toFixed(1)
   if(n===3600&&timer)clock(el)
  }
  timer=setInterval(tick,80);tick()
 }
 function handle(op,v,el){
  if(idx()===2)return
  if(op==='pace')open()
  if(op==='pace-time')return clock(el)
  if(timer)return
  if(op==='pace-dist')open(+v)
  if(op==='pace-back')field()
  const s=get(),p=group()
  if(op==='pace-add'){
   const box=qs('#pace-seconds')
   const raw=box.value.trim().replace('．','.').replace(/[０-９]/g,x=>String.fromCharCode(x.charCodeAt(0)-65248))
   const ds=Math.round(10*Number(raw))
   if(!/^(?:\d{1,3}(?:\.\d)?|\.\d)$/.test(raw)||ds<1||ds>3600){
    qs('#pace-status').textContent=t('請輸入 0.1 至 360 秒，最多一位小數。','Use 0.1–360 seconds, with at most one decimal.');box.focus();return
   }
   if(s.paces.length>=24){qs('#pace-status').textContent=t('已錄得 24 次。請先移除舊記錄。','24 trials saved. Remove an older trial first.');return}
   s.paces.push({m:metres,ds})
   if(set(s))open(metres)
  }
  if(op==='pace-delete'){
   s.paces.splice(+v,1)
   if(set(s))open(metres)
  }
  if(op==='pace-use'&&p?.usable){
   close();choose({speed:p.speed})
   say(t('步速已設為每小時 '+p.speed+' 公里。請再預測一次。','Set to '+p.speed+' km/h. Make another prediction.'))
  }
  if(op==='pace-export'){
   const rows=[['trial','metres','seconds','km_per_hour','median_seconds_same_distance','source']]
   s.paces.forEach(({m,ds},i)=>rows.push([i+1,m,(ds/10).toFixed(1),(36*m/ds).toFixed(3),paceStats(s.paces,m).median,'measured']))
   download('010-walks.csv','\ufeff'+rows.map(x=>x.join(',')).join('\r\n'),'text/csv;charset=utf-8')
  }
 }
 function paper(s){
  return lengths.filter(m=>s.paces.some(x=>x.m===m)).map(m=>{
   const p=paceStats(s.paces,m)
   return `<p>${t('步速實驗','Walk test')} · ${m} m　n=${p.n}　${t('中位時間 ','Median ')}${sec(p.median)}　${t('推算步速 ','Pace ')}${concise(p.kmh)} km/h</p>`
  }).join('')
 }
 return {handle,paper}
}
