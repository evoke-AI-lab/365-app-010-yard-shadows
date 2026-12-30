// This preference lives with the open lesson, outside the work file, undo
// history and classroom response. Changing it never rebuilds the canvas.
export function learningView(c){
 const {t,b,on,area}=c
 let level='simple'
 function mount(){
  const root=area.querySelector('.tr-studio,.hk')
  const bar=root?.querySelector('.block-cap,.hk-top')
  if(!bar)return
  root.dataset.level=level
  const labels=[[t('簡易','Simple'),t('比較時間和費用','Compare time and cost')],
   [t('進階','Advanced'),t('查看分段資料和比較工具','Show journey evidence and comparison tools')]]
  bar.insertAdjacentHTML('beforeend',`<div class="mx-switch" role="group" aria-label="${t('學習模式','Learning mode')}">
   ${['simple','advanced'].map((v,j)=>b('learn',labels[j][0],'',v,on(level===v)+' title="'+labels[j][1]+'"')).join('')}
  </div>`)
 }
 function change(v){
  if(!['simple','advanced'].includes(v))return
  level=v
  const root=area.querySelector('[data-level]')
  if(!root)return
  root.dataset.level=v
  for(const btn of root.querySelectorAll('[data-a=learn]'))btn.setAttribute('aria-pressed',String(btn.dataset.v===v))
 }
 return {mount,change,level:()=>level}
}
