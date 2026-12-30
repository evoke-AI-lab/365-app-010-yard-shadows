import {modelLines} from './geography.mjs'
// Original vehicle artwork for the fixed-route games.
export const paint={ship:'#087158',rail:'#6043bf',bus:'#a44418',foot:'#057156',train:'#6843b7',WH:'#6a3acc',CH:'#c23428',EH:'#07569e',none:'#596773'}
function artwork(id){
 const car=['CH','WH','EH'].includes(id)
 const wheel=x=>`<circle cx="${x}" cy="43" r="6.5" fill="#14324b"/><circle cx="${x}" cy="43" r="3" fill="#a4b9c2"/>`
 const body=car?`<path d="M4 41V30Q5 26 12 26L20 15Q24 12 42 14L52 26Q61 27 61 34V41Z" fill="${paint[id]}"/><path d="M17 26l7-9h7v9zm18 0v-9h6l7 9" fill="#d9f9ff"/><path d="M5 36h5m44-4h6" stroke="#fff4a2" stroke-width="4"/>${wheel(17)}${wheel(48)}`:
 id==='foot'?'<circle cx="35" cy="10" r="6" fill="#153347"/><path d="M30 21l-6 11 7 3 5-13-3-5Z" fill="#e8a629" stroke="#e8a629" stroke-width="7"/><path d="m12 29 10-9 8-1 10 10 9-1m-18 6 10 6 2 12M26 32l-6 14-13 1" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="#113451" stroke-width="5"/>':
 id==='ship'?'<path fill="#fff9e8" d="M10 16h41l6 20H6Z"/><path d="M3 34h59L51 47H12Z" fill="#05664e"/><path d="M8 16h46M6 27h51M21 16V9h16v7" stroke="#144840" stroke-width="4" fill="#eead39"/><path d="M11 23h42m-44 8h45" stroke-dasharray="4 2" stroke="#16887f" stroke-width="4"/><path d="M4 46q7 8 14 0 7 8 14 0 7 8 14 0 7 8 14 0" fill="none" stroke="#047ebb" stroke-width="3"/>':
 id==='bus'?`<rect x="8" y="6" width="48" height="37" rx="5" fill="#db521b"/><path d="M13 14h41m-41 12h41" stroke-width="8" stroke="#143d58" stroke-dasharray="9 2"/><path d="M9 34h47" stroke="#ffbf55" stroke-width="4"/>${wheel(18)}${wheel(46)}`:
 id==='none'?'<circle cx="32" cy="27" r="19" fill="none" stroke="#52657a" stroke-width="5"/><path d="M18 40 47 13" stroke="#52657a" stroke-width="5"/>':
 `<path fill="#2d4562" d="M4 10h38q13 0 19 29H4Z"/><path d="M4 34h56v9H4Z" fill="#acbfc8"/><path d="M4 32h55" stroke="#bc243c" stroke-width="4"/><path d="M9 22h38" stroke-dasharray="10 3" stroke="#bfeaf3" stroke-width="9"/><path d="M2 49h60m-48-5h33" stroke="#102f46" stroke-width="3"/>`
 return body
}
export function vehicle(id){
 const body=artwork(id)
 return `<svg width="48" height="42" viewBox="0 0 64 56" aria-hidden="true">${body}</svg>`
}
const names={ship:['小輪','Ferry'],rail:['港鐵','Rail'],train:['港鐵','Rail'],foot:['步行','Walk'],bus:['巴士','Bus'],WH:['西隧','West'],EH:['東隧','East'],CH:['紅隧','CHT']}
export const shortName=(id,t)=>t(...names[id])

const d=points=>'M'+points.map(p=>p[0]+' '+(-p[1])).join('L')
const line=(coords,style,extra='')=>`<path d="${d(coords)}" class="${style}" vector-effect="non-scaling-stroke" ${extra}/>`
const shade=(id)=>`style="--track:${paint[id]}"`
function rider(id,chosen){
 return `<g data-rider="${id}" style="display:none"><path data-stem stroke="${paint[id]}" stroke-width="1.8" vector-effect="non-scaling-stroke"/>
  <g data-shift><g data-glyph>
  <circle cy="3" r="18" fill="#142d41" opacity=".14"/>
  <circle r="17" fill="#fff" stroke="${paint[id]}" stroke-width="2.6"/>
  <g transform="translate(-13 -11.4) scale(.41)">
   <g class="tr-moving">${artwork(id)}</g>
   <g class="tr-walking">${artwork('foot')}</g>
   <g class="tr-idle"><circle cx="32" cy="28" r="22" fill="#ffdf89" stroke="#153248" stroke-width="4.8"/>
    <path d="M32 14v15l9 5" fill="none" stroke="#153248" stroke-width="5" stroke-linecap="round"/></g>
  </g>
  ${chosen?'<circle cx="12" cy="-12" r="7" fill="#ffcd53" stroke="white" stroke-width="2"/><path d="M9 -12l2.5 2.5 4-5" stroke="#17375a" stroke-width="2" fill="none"/>':''}</g></g></g>`
}
const controls={
 plus:['放大','Zoom in','M5 12h14M12 5v14'],
 minus:['縮小','Zoom out','M5 12h14'],
 fit:['顯示全部路線','Fit all routes','M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 12h6M12 9v6'],
 focus:['放大所選路線','Fit chosen route','M4 15l6-6 4 4 6-6M15 7h5v5M4 20h16']
}
export function city(t,i,s,routes,pending=false,only=false){
 const paths=modelLines(s,i,routes,only)
 const pick=paths.find(p=>p.id===s.bet)?.id||''
 const beds=[],strokes=[],touch=[],pins=[],cars=[]
 for(const p of paths){
  const {id,fragments,stops}=p,chosen=id===pick,routeName=shortName(id,t)
  const parts=fragments.map(f=>line(f.points,'geo-'+f.kind)).join('')
  const tag=`data-track="${id}" data-parts="${p.lengths.join(',')}"`
  const path=line(p.line,'geo-centre',tag)
  beds.push(path)
  const nextWalk=fragments.some((f,j)=>f.kind==='walk'&&j>0&&fragments.slice(0,j).some(q=>q.kind===id))
  const boarding=(nextWalk&&(s.from||s.dest>=3)?stops:stops.slice(0,-1)).map(([x,y],j)=>`<g transform="translate(${x} ${-y})"><circle data-stop="${id}" class="${id==='rail'&&j===1?'interchange':''}"/></g>`).join('')
  const trail=s.reveal?line(p.line,'geo-trail',`data-trail="${id}" pathLength="1" stroke-dasharray="0 1" opacity="0"`):''
  strokes.push(`<g data-locus="${id}" ${shade(id)}>${parts}${boarding}${trail}</g>`)
  if(!pending){
   touch.push(line(p.line,'geo-hit',`data-a="route-stroke" data-v="${id}"`))
   pins.push(`<button type="button" class="tr-gate" data-a="route-pin" data-v="${id}" ${shade(id)}
    aria-label="${s.reveal?t('查看分段','Breakdown'):t('選擇路線','Choose route')} · ${routeName}" ${s.reveal?'':'aria-pressed="'+chosen+'"'}><span>${routeName}</span></button>`)
  }
  if(s.reveal)cars.push(rider(id,chosen))
 }
 const buttons=['plus','minus','fit',...(pick&&paths.length>1&&!pending?['focus']:[])].map(key=>{
  const [zh,en,icon]=controls[key],text=t(zh,en)
  return `<button type="button" data-a="geo-control" data-v="${key}" aria-label="${text}" title="${text}">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon}"/></svg></button>`
 }).join('')
 const title=t('香港地圖。點選路線。按起或終放大附近街道、港鐵站及地標，可拖動。以方向鍵平移，按加號或減號縮放，Home 顯示全圖。','Hong Kong map. Select a line. Zoom to S or F for streets, stations and landmarks. Drag to pan. Use arrows to pan, plus or minus to zoom and Home to fit all routes.')
 const limits=t('按比例 · 非導航','To scale · for study')
 return `<div class="geo-map" role="group" aria-label="${title}" data-pick="${pick}">
  <canvas class="geo-paper" aria-hidden="true"></canvas>
  <svg class="cityscene" xmlns="http://www.w3.org/2000/svg" aria-label="${title}" role="img" tabindex="0" fill="none" stroke-linejoin="round" stroke-linecap="round">
   ${beds.join('')}<g class="geo-paths">${strokes.join('')}</g>${touch.join('')}
  </svg>
  <canvas class="geo-ink" aria-hidden="true"></canvas>
  ${cars.length?`<svg class="geo-vehicles" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">${cars.join('')}</svg>`:''}
  ${pins.join('')}
  <div class="geo-north" aria-hidden="true"><b>N</b><svg viewBox="0 0 20 22" width="18" height="20"><path d="M10 0L0 22l10-5Z" fill="#143c4b"/><path d="M10 0L20 22l-10-5Z" fill="#58a0ab"/></svg></div>
  <div class="geo-controls" role="group" aria-label="${t('地圖視野','Map view')}">${buttons}</div>
  <span class="geo-measure"><span data-scale></span></span>
  <span class="geo-legal">${limits} · © ${t('香港特區政府','HKSAR')}</span>
  <span class="geo-index"></span><span class="geo-status" role="status"></span>
 </div>`
}
