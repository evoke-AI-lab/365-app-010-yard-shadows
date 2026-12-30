// Local public sample links. Only an integer ID can be supplied by the caller;
// the coordinates come from the same gazetteer as the app, never the URL.
import {fresh} from './state.mjs'
const schoolPairs=[
 [[39415,21654,"e194"],[36433,21869,"s1075"]],
 [[38991,27401,"b875"],[37063,26369,"s1107"]],
 [[18522,34282,"m67"],[17930,35472,"s1070"]],
 [[30213,26038,"m88"],[32494,16152,"s1094"]],
 [[35831,15410,"m20"],[37758,15848,"s1083"]],
 [[33019,11641,"b13213"],[34607,12221,"s698"]],
 [[12010,16466,"e16"],[11388,15997,"s35"]],
 [[37302,26990,"m8"],[36829,21108,"s523"]],
 [[32097,22097,"m62"],[33335,22831,"s2925"]],
 [[44834,18722,"m76"],[44238,20822,"s480"]],
 [[29100,24364,"m74"],[36714,20944,"s425"]],
 [[42024,18653,"m44"],[42027,14750,"s1090"]],
 [[17652,36107,"e157"],[19898,33441,"s1087"]],
 [[35600,34701,"b314"],[35356,34009,"s496"]],
 [[42744,15310,"m29"],[37959,16263,"s1100"]],
 [[45539,19637,"e269"],[41439,21565,"s1101"]],
 [[38019,22511,"m38"],[39126,23075,"s664"]],
 [[41491,18563,"b1770"],[42500,18857,"s620"]],
 [[42476,13975,"m30"],[41980,14851,"s1111"]],
 [[36455,25953,"m7"],[35892,19518,"s594"]],
 [[15294,28442,"m69"],[15943,27910,"s1097"]],
 [[28175,24235,"e24"],[29774,25947,"s1089"]],
 [[32203,12378,"e59"],[32354,16222,"s993"]],
 [[31191,40223,"m14"],[32946,38531,"s1105"]],
 [[30978,25363,"e82"],[32417,24978,"s521"]],
 [[42080,19692,"e174"],[35349,19157,"s376"]]
]
export function schoolExample(key){
 if(typeof key!=='string'||!(/^[1-9]\d?$/.test(key)))return null
 const entry=schoolPairs[Number(key)-1]
 return entry?{...fresh(),a:[...entry[0]],b:[...entry[1]],adult:2}:null
}
export function openingMap(){
 if(typeof location==='undefined'||location.hash!=='#Map')return fresh()
 const params=new URLSearchParams(location.search)
 if(params.has('ddstep')||params.has('prepare'))return fresh()
 return schoolExample(params.get('schoolCase'))||fresh()
}
