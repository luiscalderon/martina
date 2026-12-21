import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {preencher} from './preencher.mjs'
import {role,profile} from './perfil.mjs'
assert.equal(role('Analista de Testes Pleno'),'QA')
assert.equal(role('Customer Success Júnior'),'CS')
assert.equal(role('QA Jr'),undefined)
assert.ok(profile().linkedin.includes('linkedin.com'))
const b=await chromium.launch({channel:'msedge'})
try{
  const p=await b.newPage()
  const url='https://ativagr.gupy.io/candidates/jobs/13041565/apply'
  await p.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<form onsubmit="throw Error()"><input placeholder="Nome completo"><input placeholder="Email" value="original"><textarea aria-label="Apresente-se"></textarea><input placeholder="CPF"><button>Enviar</button></form>'}))
  await p.goto(url)
  const dados={nome:'Teste',email:'novo',apresentacao:'Apresentação'}
  assert.deepEqual(await p.evaluate(preencher,{url:url+'2',dados}),[])
  assert.deepEqual(await p.evaluate(preencher,{url,dados}),['nome','apresentacao'])
  assert.deepEqual(await p.evaluate(preencher,{url,dados}),[])
  assert.equal(await p.locator('input').nth(1).inputValue(),'original')
  assert.equal(await p.locator('input').last().inputValue(),'')
  assert.equal(p.url(),url)
  console.log('OK')
}finally{await b.close()}
