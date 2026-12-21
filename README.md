# Busca de vagas da Martina

Requer Windows com Edge e Node.js 24.13 ou superior. Execute npm ci na pasta do projeto.

1. Execute npm run buscar para atualizar local/revisao.md e local/vagas.json. O relatório anterior é substituído. Revise também os avisos de consulta.
2. Execute .\agendar.ps1 uma vez no PowerShell para registrar a busca e preparação de rascunhos às 8h locais. O Windows precisa de conexão e de uma sessão do usuário. Confira com Get-ScheduledTaskInfo -TaskName Martina-Busca-Gupy.
3. Execute npm run preencher para abrir as vagas prioritárias no Edge ou npm run preencher -- 13041565 para escolher um ID do relatório do dia. Entre somente na conta da Martina. A sessão é temporária. Fechar as abas encerra o preenchimento.
4. Confira os campos na tela. O programa tenta preencher apenas campos de texto vazios reconhecidos na rota exata de candidatura. Não clica em botões, não avança etapas e não envia inscrições. A plataforma pode salvar edições automaticamente. Rotas diferentes, perguntas específicas, salário, consentimentos e anexos exigem revisão manual. Aguarde aprovação explícita antes de finalizar qualquer inscrição.

A busca lê oito páginas públicas da Gupy, filtra por título e modalidade remota e verifica prazo e link. As duas vagas prioritárias são verificadas diretamente. A ordenação usa menções de ferramentas de AGENTS.md, sem avaliar domínio ou requisitos eliminatórios. Textos em perfil.mjs devem ser revistos quando o histórico mudar. Não publique local/, que contém contatos e registros dos campos tratados. npm test usa um formulário simulado no Edge.

Para desativar, use Disable-ScheduledTask -TaskName Martina-Busca-Gupy.
