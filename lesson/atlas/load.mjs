import {files} from './payload.mjs'
const types={u1:Uint8Array,u2:Uint16Array,u4:Uint32Array,i4:Int32Array}
export async function decode(value){
 const bytes=atob(value), raw=new Uint8Array(bytes.length)
 for(let i=0;i<bytes.length;i++)raw[i]=bytes.charCodeAt(i)
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
 const buffer=await new Response(stream).arrayBuffer()
 const n=new DataView(buffer).getUint32(0,true)
 const [meta,keys]=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)))
 const start=4+Math.ceil(n/4)*4
 for(const [key,t,off,sz] of keys)meta[key]=new types[t](buffer,start+off,sz)
 return meta
}

// Local script wrappers work for both a mounted host and the unzipped file:// preview.
// The filenames are constant across all journeys. No search, map tile or route requests.
function read(src){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  let payload
  tag.ddHK=v=>{payload=v}
  tag.src=src
  tag.onload=()=>{
   tag.remove()
   if(!payload){reject(Error('Missing map resources'));return}
   resolve(decode(payload))
   payload=null
  }
  tag.onerror=()=>{tag.remove();reject(Error('Cannot read local map resources'))}
  document.head.append(tag)
 })
}
let job
export function loadResources(asset,progress=()=>{}){
 if(!job)job=(async()=>{
  if(typeof DecompressionStream!=='function')throw Error('gzip')
  const result={}
  const keys=Object.keys(files)
  let done=0
  // Two parallel packages bound peak memory on tablets.
  async function take(){
   while(keys.length){
    const name=keys.shift()
    result[name]=await read(asset(files[name]))
    progress(++done, Object.keys(files).length)
   }
  }
  await Promise.all([take(),take()])
  return result
 })().catch(err=>{job=undefined;throw err})
 return job
}
