// One question, two comparable runs. Each B alters precisely one visible model input.
// No answer keys here. Computing both runs uses exactly the same model as free play.
import {initial,settings} from './profile.mjs'
const card=(start,change,title,first,second,why)=>({start,change,title,first,second,why})
export const pairs=[
 [
 card({},{wait:10},['趕到碼頭','At the pier'],['小輪每 20 分鐘一班，先假設等 10 分鐘。','One ferry every 20 minutes. Assume a 10-minute wait.'],['剛錯過一班船。等船由 10 分鐘改為 20 分鐘。','The ferry just left. Wait 20 minutes instead of 10.'],['船程仍是 8 分鐘。多等了 10 分鐘，哪一種交通工具反超前？','The crossing is still 8 min. Which mode gains the lead after an extra 10 min?']),
 card({time:545,wait:10},{traffic:150},['路面擠塞','Road congestion'],['假設等船 20 分鐘，道路時間按原值。','Allow 20 min at the pier. Use the original road times.'],['等船時間不變。道路行車時間增至 1.5 倍。','Same ferry wait. Multiply road times by 1.5.'],['哪些路段受擠塞影響？請查閱路牌原值和調整後的時間。','Which parts changed? Check the original and adjusted sign times.']),
 card({time:575},{search:0},['到站即下車','A lift to the pier'],['先計入 5 分鐘找車位和步行的時間。','Include 5 min to park and walk.'],['假設車上乘客可以立即下車，省去 5 分鐘。','The passenger can get out immediately. Save 5 min.'],['只比較乘客到達時間。為了公平測試，泊車費仍然保留在全車成本內。','Compare passenger arrival. Leave the parking cost in the car total to isolate time.']),
 card({day:0,time:600,goal:'budget',budget:20,people:4,kids:2},{day:6},['一家四口過海','A family of four'],['星期一，兩名成人、兩名小童，合共 20 元。','Monday. Two adults, two children and $20 in total.'],['改在星期日同一時間出發，仍然只有 20 元。','Leave at the same time on Sunday with the same $20.'],['兩名成人及兩名小童各用哪種票價？你最少要再加多少錢？','Which tickets apply to the adults and children? How much more is needed?']),
 card({time:830,goal:'price'},{people:4},['四人同行','Travelling together'],['一人過海，先選最省錢的路線。','Crossing alone, choose the cheapest route.'],['換成四人同行，仍選最省錢的一條。','Now four travel together. Pick the cheapest again.'],['公共交通費用變為四倍。私家車費用不變，足以改變排名嗎？','Fares quadruple but the car cost stays the same. Does that change the ranking?']),
 card({from:6,dest:3},{dest:5},['游泳後參觀博物館','After a swim'],
  ['從灣仔游泳池到太空館。小輪靠岸後還要走多遠？','From Wan Chai Swimming Pool to the Space Museum. How far must you walk after the ferry?'],
  ['改去香港科學館。哪條路線下車後較快到達？','Switch to the Science Museum. Which route leaves a shorter walk?'],
  ['比較由尖東站及碼頭步行到兩館的時間。較快的班次是否足以抵銷較長的步程？','Compare both walks from East Tsim Sha Tsui and from the pier. Can a faster ride offset a longer walk?'])
 ],
 [
 card({},{time:900},['巴士何時到？','A busier timetable'],['星期日早上九時，從碼頭到佐敦站。','Start at 9 am on Sunday, heading to Jordan.'],['同一天，改在下午三時出發。','Same day. Leave at 3 pm.'],['巴士車程維持 7 分鐘。查閱兩局的候車時間，班距改變了多少？','The bus ride stays at 7 min. Compare the two waits. How did the headway change?']),
 card({speed:6,signals:10},{railWait:9},['快步走到佐敦','A brisk walk'],['步速每小時 6 公里，每次等燈 10 秒，等港鐵 3 分鐘。','Walk at 6 km/h. Allow 10 s per light and 3 min for the train.'],['步速不變，但要等港鐵 9 分鐘。','Keep the same pace. Wait 9 min for the train.'],['乘車也要走到車站。請比較兩條路線各自要走多少米。','A rail trip also includes a walk. How many metres do you walk either way?']),
 card({dest:1,people:4,kids:2,budget:15,goal:'budget'},{budget:20},['油麻地的車費','A fare to Yau Ma Tei'],['兩名成人和兩名小童，合共只有 15 元。','Two adults and two children share a $15 budget.'],['多了 5 元，全組現在有 20 元。','You find $5 more. The group now has $20.'],['付得起車費，會節省多少時間？找出仍然超出預算的一條路線。','How much time does the fare save? Which route is still too expensive?']),
 card({day:2,dest:2,people:4,goal:'budget',budget:20},{kids:2},['四人到旺角','Four to Mong Kok'],['四名成人一起前往旺角，合共有 20 元。','Four adults head to Mong Kok with $20 in total.'],['同行四人中，有兩名改用小童票價。','Two of the four now travel on child fares.'],['把成人及小童八達通車費逐項相加，不要把全組車費直接除以二。','Add adult and child Octopus fares separately. Do not simply halve the whole bill.']),
 card({day:3,dest:2,time:845,signals:30},{signals:10},['少等幾盞燈','Shorter red lights'],['到旺角，假設行人每次等燈 30 秒。','Walk to Mong Kok with a 30 s wait at each crossing.'],['每次只須等 10 秒。','Wait only 10 s at each crossing.'],['步行省了幾分鐘？足以超越其他路線嗎？','How many minutes did you save on foot? Is it enough?']),
 card({from:1,dest:3},{dest:8},['鐘樓旁的約會','Meet at the Clock Tower'],
  ['由鐘樓去戲曲中心。沿港鐵路線看看出站後的步程，乘車會繞路嗎？','From the Clock Tower to Xiqu Centre. Follow the walk after the train ride. Is there a detour?'],
  ['改去花園街市政大廈。先找旺角站，再猜最快路線。','Switch to Fa Yuen Street Complex. Find Mong Kok station, then predict the winner.'],
  ['比較兩局的時間。乘港鐵和全程步行，各相差多少分鐘？出站後還要步行多久？','In each round, compare rail with walking all the way. What is the time difference? How long is the walk after the train?'])
 ],
 [
 card({},{dest:1},['兩個集合地點','Change the meeting point'],['同一個起點，先到維多利亞公園。','From the same start, travel to Victoria Park first.'],['集合地點改為中環碼頭。','Meet at the Central piers instead.'],['路牌讀數相同。比較穿過隧道後到兩個終點的路程。','Sign values are unchanged. Compare the onward distances from each tunnel.']),
 card({time:540,day:5,dest:1},{day:6},['週六還是週日？','Saturday or Sunday?'],['星期六早上九時前往中環碼頭。','Reach the Central piers from a 9 am Saturday start.'],['改在星期日早上九時出發。','Start at 9 am on Sunday.'],['路牌讀數和隧道費都可能改變。哪一個影響時間？哪一個影響費用？','Sign times and tolls can both change. Which affects time and which affects cost?']),
 card({from:1,dest:1,budget:80,goal:'budget'},{budget:100},['多二十元的選擇','An extra $20'],['從啟祥道到中環，整輛車的預算為 80 元。','From Kai Cheung Road to Central with an $80 car budget.'],['路況不變，預算增至 100 元。','Same traffic, now with $100.'],['最快一條路是否值得多花這筆錢？用分鐘和港元說明。','Is the faster trip worth it? Explain in minutes and dollars.']),
 card({dest:2,time:915},{dest:0},['哪條隧道較近？','Which tunnel is closer?'],['由九龍醫院附近前往鰂魚涌公園。','Start near Kowloon Hospital and go to Quarry Bay Park.'],['目的地移到維多利亞公園。','Move the destination to Victoria Park.'],['打開行車路網，哪條隧道需要多走一段接駁路程？','Use the road map. Which tunnel needs a longer connecting trip?']),
 card({day:1,dest:2,time:805},{search:15},['難找車位','Nowhere to park'],['抵達後用 5 分鐘泊車及步行。','Allow 5 min to park and walk.'],['所有路線同樣改為 15 分鐘泊車及步行。','Allow 15 min on every route instead.'],['每條路線同樣增加 10 分鐘，會否改變排名？再檢查能否依時到達。','Does adding 10 min to every route change the order? Check which still arrive on time.']),
 card({from:6,dest:3},{dest:7},['從海事到電影','Ships and films'],
  ['從九龍灣公園去海事博物館。哪個隧道出口較近？','From Kowloon Bay Park to the Maritime Museum. Which tunnel exit is closer?'],
  ['改去香港電影資料館。按「終」看看它在港島哪一邊。','Switch to the Film Archive. Press F to locate it on Hong Kong Island.'],
  ['打開行車路網，比較西隧和東隧的全程距離。哪一次的最快路線也最省錢？','Open the road map. Compare the total distances via the western and eastern tunnels. When was the fastest route also the cheapest?'])
 ]
]
const vars=[...Object.keys(settings),'goal']
export function scenario(i,k,second=false){
 const p=pairs[i][k],x={...initial(i),...p.start,...second?p.change:{}}
 return Object.fromEntries(vars.map(key=>[key,x[key]]))
}
export function match(s,i){
 for(const [k,p] of pairs[i].entries())for(const phase of [0,1]){
  const cfg=scenario(i,k,phase)
  if(vars.every(key=>cfg[key]===s[key]))return {k,phase,p}
 }
 return null
}
