import fs from 'node:fs'
import {priority,role,profile,intro,today,norm} from './perfil.mjs'
const boards=['ativagr','cresolcarreiras','stefanini','clicksign','softexpert','inmetrics','neogridcarreiras','caju']
const pending=new Map(priority), results=[], errors=[]
async function get(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'})
  if(!r.ok) throw Error(String(r.status))
  return r.text()
}
let count=0
for(const board of boards){
  try{
    const html=await get('https://'+board+'.gupy.io/')
    const jobs=JSON.parse(html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)[1]).props.pageProps.jobs
    count+=jobs.length
    for(const j of jobs) if(Number.isSafeInteger(j.id)&&role(j.title)&&j.workplace?.workplaceType==='remote'&&!pending.has(j.id)) pending.set(j.id,board)
  }catch(e){errors.push(board+' '+e.message)}
}
const md=norm(fs.readFileSync('AGENTS.md','utf8'))
const skills=['Cypress','Postman','Karate','Zephyr','Jira','SQL','Gherkin','Selenium','Scrum','Kanban','Git','API','BDD','Cucumber','Qase','Firebase','AWS'].filter(x=>md.includes(norm(x)))
for(const [id,board] of pending){
  const url='https://'+board+'.gupy.io/jobs/'+id
  try{
    const html=await get(url)
    const post=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1])).find(x=>x['@type']==='JobPosting')
    if(!post) throw Error('Sem dados estruturados')
    const area=role(post.title), expires=post.validThrough?.slice(0,10)
    const path='/candidates/jobs/'+id+'/apply'
    if(!area||!expires||expires<today()||!html.includes('href="'+path)){
      if(priority.has(id)) errors.push(board+' fora do prazo ou sem inscrição confirmada')
      continue
    }
    const desc=norm(post.description.replace(/<[^>]*>/g,' '))
    const matches=skills.filter(x=>new RegExp('\\b'+norm(x)+'s?\\b').test(desc))
    results.push({id,board,area,title:post.title,url,apply:new URL(path,url).href,expires,matches,apresentacao:intro(id,area),status:'Aguardando revisão'})
  }catch(e){errors.push(url+' '+e.message)}
}
results.sort((a,b)=>Number(priority.has(b.id))-Number(priority.has(a.id))||b.matches.length-a.matches.length)
const report={date:today(),count,errors,results,contato:profile()}
fs.mkdirSync('local',{recursive:true})
fs.writeFileSync('local/vagas.tmp',JSON.stringify(report,null,2))
fs.renameSync('local/vagas.tmp','local/vagas.json')
const lines=['# Vagas remotas em '+report.date,count+' anúncios consultados. '+results.length+' selecionados. Nenhuma inscrição enviada.',...errors,...results.map(j=>'## '+j.title+' • '+j.board+'\n\n[Anúncio]('+j.url+') · Até '+j.expires+' · '+j.matches.join(', ')+'\n\n'+j.apresentacao+'\n\nAguardando revisão · '+j.id)]
fs.writeFileSync('local/revisao.md',lines.join('\n\n'))
console.log(count,results.map(j=>j.id),errors)
if(!count) process.exitCode=1
