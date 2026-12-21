import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
export const norm = s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
export const today = ()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})
export const priority = new Map([[13041565,'ativagr'],[13012472,'cresolcarreiras']])
export function role(title){
  const s=norm(title)
  if(/banco de talentos|estagio|coordenador|gerente|lider|especialista/.test(s)) return
  if(/\bqa\b|quality (assurance|engineer)|testes? (de software|automatizados)|analista de testes?|analista testes|qualidade de software|tester/.test(s) && !/\b(junior|jr)\b/.test(s)) return 'QA'
  if(/customer success|sucesso do cliente|onboarding|experiencia do cliente/.test(s) && /\b(junior|jr|i)\b/.test(s)) return 'CS'
  if(/analista (funcional|de (sistemas|requisitos|implantacao|suporte a aplicacoes|negocios de ti))/.test(s) && !/desenvolvedor|java|fullstack/.test(s)) return 'Sistemas'
}
export function profile(){
  const md=fs.readFileSync('AGENTS.md','utf8')
  return {nome:md.match(/^# (.+)/m)[1],email:md.match(/mailto:([^)]+)/)[1],
    telefone:md.match(/\(\d\d\) \d{5}-\d{4}/)[0],linkedin:md.match(/https:\/\/www.linkedin.com\/in\/[^)]+/)[0],
    cidade:md.match(/^- (.+?), RS/m)[1]}
}
export function intro(id,area){
  if(area==='CS') return 'Quero fazer a transição de QA para Customer Success. Na CI&T, investiguei falhas, documentei as necessidades dos usuários e acompanhei correções com produto e desenvolvimento. Quero aplicar essa experiência no onboarding e na adoção de sistemas.'
  if(area==='Sistemas') return 'Sou formada em Análise e Desenvolvimento de Sistemas. Na CI&T, analisei requisitos e regras de negócio, escrevi cenários em Gherkin e acompanhei a homologação de funcionalidades com as equipes de produto, negócio e desenvolvimento.'
  const start='Tenho mais de 13 anos de experiência em qualidade de software. '
  if(id===13041565) return start+'Na F1, planejei testes para plataformas de e-commerce. Na CI&T, validei jornadas web e mobile, executei testes exploratórios e de regressão e testei APIs REST com Postman. Na Ativa GR, quero contribuir desde a análise das regras de negócio até a homologação, com atenção à usabilidade e à consistência dos dados.'
  if(id===13012472) return start+'Na CI&T, participei de projetos em diferentes setores, incluindo o bancário. Implantei a automação de interface com Cypress desde o início de um projeto e desenvolvi testes de API com Karate DSL e Postman. Quero contribuir na Cresol com a rastreabilidade dos testes, usando minha experiência com Zephyr e Jira para acompanhar defeitos até a validação das correções.'
  return start+'Na CI&T, planejei testes funcionais, exploratórios e de regressão, implantei automação com Cypress e desenvolvi testes de API com Postman e Karate DSL. Trabalhei com produto e desenvolvimento desde a análise dos requisitos até a homologação.'
}
