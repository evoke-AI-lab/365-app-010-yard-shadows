import {gap,placeXY} from './graph.mjs'

export const placeTitles={
 p:['地標','Landmark'],s:['學校','School'],e:['屋邨及屋苑','Housing'],l:['地區','Area'],b:['屋苑及地標','Buildings'],m:['港鐵站','MTR'],t:['車站及碼頭','Stops and piers'],r:['街道取樣點','Along a street']
}
const category={
 p:1,m:0,s:1,e:2,l:3,b:4,r:5,t:6
}
const normal=value=>value.normalize('NFKC').toLowerCase()
 .replace(/尖沙嘴/g,'尖沙咀').replace(/裏/g,'裡').replace(/茘/g,'荔').replace(/恒/g,'恆').replace(/邨/g,'村').replace(/臺/g,'台').replace(/巿/g,'市')
 .replace(/滙/g,'匯').replace(/峯/g,'峰').replace(/綫/g,'線').replace(/灣仔碼頭/g,'灣仔渡輪碼頭')
 .replace(/[^a-z0-9\u3400-\u9fff]/g,'')
const schools=[['小學','Primary'],['中學','Secondary'],['幼稚園','Early years']]
export function makeGazetteer(g){
 const {schools,estates,localities,buildings}=g.names
 const streets=g.roads.signs.map(([x,y,_,i])=>[...g.roads.streets[i],x,y])
 const pools={p:g.names.landmarks||[],m:g.lines.stations,s:schools,e:estates,b:buildings,t:g.lines.stops,r:streets,l:localities}
 const entries=[],byId=new Map()
 for(const [type,list] of Object.entries(pools))for(let i=0;i<list.length;i++){
  const r=list[i],id=type+i
  const row={id,type,r,point:[r[2],r[3],id]}
  if(type==='m')row.r=[r[0]+'站',r[1]+' Station',r[2],r[3]]
  byId.set(id,row)
  if((type==='l'&&['Harbour','Bay','Strait','Island'].includes(r[4]))||type==='t'&&r[4]===3)continue
  const aliases=type==='m'?[r[0]+'站',r[1]+' Station',r[0]+'港鐵站','MTR '+r[1], '港鐵'+r[0]+'站']:type==='s'?[r[5]+r[0],r[6]+r[1]]:[]
  if(r[0]==='九龍寨城公園')aliases.push('九龍城寨公園')
  if(r[0]==='前九廣鐵路鐘樓')aliases.push('尖沙咀鐘樓','Tsim Sha Tsui Clock Tower')
  if(r[0]==='香港抗戰及海防博物館')aliases.push('香港海防博物館')
  if(r[0]==='啟德體育園')aliases.push('Kai Tak Sports Park')
  if(r[0].includes('渡輪碼頭'))aliases.push(r[0].replace('渡輪',''))
  if(type==='m'&&r[0]==='迪士尼')aliases.push('迪士尼樂園站')
  if(type==='t'&&r[4]===1){
   if(r[0].includes('天星渡輪碼頭'))aliases.push('尖沙咀碼頭','尖沙咀天星碼頭','尖沙咀渡輪碼頭','Tsim Sha Tsui Pier','Star Ferry Pier')
   if(r[0].includes('灣仔渡輪碼頭'))aliases.push('灣仔碼頭','Wan Chai Pier')
   if(r[0].includes('中環')&&r[0].includes('七號碼頭'))aliases.push('中環碼頭','中環天星碼頭','Central Ferry Pier','Central Pier')
  }
  row.keys=[r[0],r[1],...aliases].filter(Boolean).map(normal)
  entries.push(row)
 }
 function lookup(p){
  if(!p)return
  const item=byId.get(p[2])
  if(item&&item.point[0]===p[0]&&item.point[1]===p[1])return item
 }
 function search(query,prefer='a',filter='',origin,cap=32){
  const q=normal(query)
  const words=query.split(/\s+/).map(normal).filter(x=>x.length>1)
  const hits=[]
  for(const item of entries){
   const {keys,type,r}=item
   if(filter && !filter.includes(type))continue
   let score=1e6
   if(q){
    for(const key of keys){
     if(key===q){score=0;break}
     const pos=key.indexOf(q)
     if(pos>=0)score=Math.min(score,(pos===0?14:30)+Math.min(22,key.length-q.length)*.4)
     else if(words.length>1&&words.every(v=>key.includes(v)))score=Math.min(score,48)
    }
    if(score===1e6)continue
   }else score=0
   const d=origin?gap(origin,item.point):0
   score+=(prefer==='b'&&type==='s'?-4:category[type])+(type==='b'?r[4]*.3:0)
   if(origin)score+=q?Math.min(d/6500,1.8):d/75
   hits.push({item,score,d})
  }
  hits.sort((a,b)=>a.score-b.score)
  const out=[]
  for(const hit of hits){
   const {item}=hit
   if(out.some(({item:t})=>t.r[0]===item.r[0]&&(t.type===item.type||item.type==='b'||item.type==='t')&&gap(t.point,item.point)<(item.type==='r'?4800:270)))continue
   out.push(hit)
   if(out.length>=cap)break
  }
  return out
 }
 // A manually placed pin stays at the clicked coordinates. Its caption describes a nearby
 // landmark rather than silently snapping the student to a different building.
 function near(p,max=420){
  if(!p)return
  let row,d=max
  for(const item of entries){
   const {point,type}=item
   if(type==='t'||type==='b'&&item.r[4]===3)continue
   const dx=Math.abs(p[0]-point[0]),dy=Math.abs(p[1]-point[1])
   if(dx>max||dy>max)continue
   const v=Math.sqrt(dx*dx+dy*dy)+(type==='r'?40:0)
   if(v<d){d=v;row=item}
  }
  return row
 }
 return {entries,byId,lookup,search,near,pools}
}
export function itemLabel(item,en){
 const r=item.r
 return en?(r[1]||r[0]):(r[0]||r[1])
}
export function caption(item,en){
 const {r,type}=item,i=+en
 if(type==='s')return [r[5+i],schools[r[4]][i]].join(' · ')
 if(type==='t'&&r[4]===4)return ['輕鐵站','Light Rail stop'][i]
 if(type==='t')return r[4]===1?['渡輪碼頭','Ferry pier'][i]:r[4]===2?['電車站','Tram stop'][i]:['巴士及小巴站','Bus / minibus'][i]
 return placeTitles[type][i]
}
export function pinTitle(g,p,en){
 if(!p)return en?'Choose a place':'選擇地點'
 const item=g.lookup(p)
 if(item)return itemLabel(item,en)
 const nearby=g.near(p)
 if(!nearby)return en?'Map pin':'地圖選點'
 return en?'Near '+itemLabel(nearby,true):itemLabel(nearby,false)+'附近'
}
