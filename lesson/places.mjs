// Append-only option IDs. Saved work stores each index in its game, so old
// observations and teacher examples still refer to the same pair of places.
import model from './locations-model.json' with {type:'json'}
import legacy from './mobility.json' with {type:'json'}
import irn from './roads.json' with {type:'json'}
const {starts,ends,names,pins,roads,sign,board,at}=model
const options=lists=>lists.map(keys=>keys.map(key=>names[key]))
export const startsByGame=options(starts),dests=options(ends)
export const sizes=lists=>Math.max(...lists.map(list=>list.length))-1
export const walkData={...legacy.walk,...model.walks}
export const stationIndex=s=>at[s.dest]
export const legacyPair=(s,i)=>i===2?s.from<2&&s.dest<3:!s.from&&s.dest<(i===0?1:3)
export const signFor=(s,i)=>i===0?'H1':i===1?'':sign[starts[2][s.from]]||starts[2][s.from]
export const entryRoad=(s,i)=>i===1?null:roads[starts[i][s.from]]||(i===0?irn.routes.access:null)
export const signRoad=(s,i,id)=>irn.routes[signFor(s,i)+'-'+s.dest+'-'+id]||roads[signFor(s,i)+'-'+ends[i][s.dest]+'-'+id]
export const boardNames=[['尖沙咀碼頭','Star Ferry Pier'],['中間道','Middle Road'],['金巴利道','Kimberley Road']]
export const alightNames=[['寶靈街','Bowring St'],['文明里','Man Ming Lane'],['奶路臣街','Nelson St']]
export function itinerary(s,i){
 const a=starts[i][s.from],b=ends[i][s.dest]
 const endpoints={first:pins[a],last:pins[b]}
 if(i===2)return endpoints
 if(i===0)return {...endpoints,
  ship:[s.from?a+'-pier':null,s.dest?'star-'+b:null],
  rail:[a+'-exc','ets-'+b],
  car:[s.from?a+'-car'+a:null,s.dest?'car'+b+'-'+b:null]}
 const j=stationIndex(s),stop=ends[1][j],start=board[s.from],end=[4,6,8][j]
 return {...endpoints,j,start,end,foot:a+'-'+b,
  bus:[a+'-bus'+start,'bus'+end+'-'+b],
  train:[a+'-tst',b===stop?null:stop+'-'+b]}
}
export function directWalk(s){
 const [m,,n]=walkData[itinerary(s,1).foot]
 return {m,n:n??[3,6,9][s.dest]}
}
