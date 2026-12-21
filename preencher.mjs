import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {priority,today,profile} from './perfil.mjs'

export function preencher({url,dados}){
  if(location.origin+location.pathname!==url || document.querySelector('input[type=password]')) return []
  const campos=new Map([
    ['nome completo','nome'],['e-mail','email'],['email','email'],['cidade','cidade'],
    ['telefone','telefone'],['celular','telefone'],['numero de celular','telefone'],
    ['linkedin','linkedin'],['url do linkedin','linkedin'],['apresente-se','apresentacao'],
    ['carta de apresentacao','apresentacao'],['fale sobre voce','apresentacao'],
    ['resumo profissional','apresentacao']
  ])
  const filled=[]
  for(const el of document.querySelectorAll('input,textarea')){
    if(!['text','email','tel','url','textarea'].includes(el.type)||el.value||el.disabled||el.readOnly||!el.checkVisibility()||!el.getClientRects().length) continue
    const label=el.labels?.[0]?.innerText||el.getAttribute('aria-label')||el.placeholder
    const key=campos.get(label.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[*!:]/g,'').replace(/\(opcional\)/,'').trim())
    if(!key||!dados[key]||el.maxLength>=0&&el.maxLength<dados[key].length) continue
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,dados[key])
    el.dispatchEvent(new Event('input',{bubbles:true}))
    filled.push(key)
  }
  return filled
}

if(import.meta.main){
  const report=JSON.parse(fs.readFileSync('local/vagas.json'))
  if(report.date!==today()) throw Error('Atualize com node buscar.mjs')
  const ids=process.argv.length>2?process.argv.slice(2).map(Number):[...priority.keys()]
  const jobs=report.results.filter(j=>ids.includes(j.id)&&j.expires>=today()&&/^[a-z0-9-]+$/.test(j.board)&&Number.isSafeInteger(j.id))
  if(!jobs.length) throw Error('Sem vagas válidas')
  const browser=await chromium.launch({channel:'msedge',headless:false})
  const context=await browser.newContext({viewport:null})
  await Promise.all(jobs.map(async j=>{
    const p=await context.newPage()
    const url='https://'+j.board+'.gupy.io/candidates/jobs/'+j.id+'/apply'
    const dados={...profile(),apresentacao:j.apresentacao}
    const seen=new Set()
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>console.warn(j.id,'Confira a conexão'))
    while(!p.isClosed()){
      const keys=await p.evaluate(preencher,{url,dados}).catch(()=>[])
      for(const key of keys) seen.add(key)
      if(keys.length) fs.writeFileSync('local/'+j.id+'.json',JSON.stringify({data:today(),preenchidos:[...seen],status:'Revisar na tela'},null,2))
      for(const key of keys) delete dados[key]
      await new Promise(resolve=>setTimeout(resolve,1500))
    }
  }))
  await browser.close()
}
