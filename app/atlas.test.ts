import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const load = (p: string) => import('../lesson/atlas/' + p + '.mjs')
const loadOld = (p: string) => import('../lesson/' + p + '.mjs')
describe('Choose my Hong Kong trip', () => {
  it('offers a real fourth lesson, with bounded and reversible local selections',async()=>{
    const {fresh, validState} = await load('state')
    const {initial,valid} = await loadOld('profile')
    const s=fresh()
    expect(validState(s)).toBe(true)
    expect(initial(3)).toEqual(s)
    expect(valid({...s, a:[35555,18666,'']},3)).toBe(true)
    for (const v of [[0,0,''], [Infinity,22000,''], [55555,18222,'<x>'], [37751,18888,'personal data'], [36500,15320]]) {
      expect(validState({...s,b:v})).toBe(false)
    }
    expect(validState({...s,a:null,b:null})).toBe(true)
    expect(validState({...s,speed:0})).toBe(false)
    expect(validState({...s,time:0})).toBe(false)
    expect(validState({...s,day:7})).toBe(false)
    expect(validState({...s,extra:'a'})).toBe(false)
  })
  it('imports the original three challenge files without losing their records',async()=>{
    const {initial,valid} = await loadOld('profile')
    const {notebook}=await loadOld('work')
    const codes=['Cross','Street','Tunnels']
    const old=notebook({codes,key:'city-race',initial,valid})
    old.set('Street',{...initial(1),note:'A five minute walk'})
    const next=notebook({codes:[...codes,'Map'],key:'city-race',initial,valid})
    const recovered=next.read(old.request().text)
    expect(recovered.Street.note).toBe('A five minute walk')
    expect(recovered.Map).toEqual(initial(3))
    expect(JSON.stringify(recovered.Map)).not.toBe(JSON.stringify(initial(2)))
  })
  it('bundles the graph without geolocation, hidden storage, student or third-party requests',async()=>{
    const {files}=await load('payload')
    expect(Object.keys(files).sort()).toEqual(['foot','land','lines','links','names','roads'])
    for (const file of Object.values(files) as string[]){
      const txt=readFileSync('lesson/resources/'+file,'utf8')
      expect(txt.startsWith('document.currentScript.ddHK("')).toBe(true)
      expect(txt.endsWith('");\n')).toBe(true)
    }
  })
})
