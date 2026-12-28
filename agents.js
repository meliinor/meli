/* Dragon Ball Versus · Central de Agentes gratuita */
(function(root){
'use strict';
if(root.AtlasAgents)return;
const $=id=>document.getElementById(id), KEY='rpgGeminiKey', MODEL='rpgGeminiModel', REPORTS='atlasAgentsReports1';
const agents=[
{id:'guardian',name:'Guardião da Ficha',icon:'🛡️',desc:'Confere personagem, atributos, técnicas, itens e conquistas.',task:'Compare o material com a ficha ativa. Identifique somente contradições comprováveis, itens/técnicas não registrados e alterações de atributos sem autorização. Não invente dados ausentes.'},
{id:'rules',name:'Revisor de Regras',icon:'⚖️',desc:'Verifica regras ON/OFF, limites e formato de cena.',task:'Revise o material pelas regras de RPG. Procure ações ou resultados atribuídos a outros jogadores, resultados garantidos em modo ON, custos inventados, status indevido, mudança de HP e violações do formato. Diferencie erro confirmado de dúvida.'},
{id:'continuity',name:'Analista de Continuidade',icon:'🧩',desc:'Procura contradições com acontecimentos e cenas anteriores.',task:'Analise a continuidade narrativa. Procure contradições de tempo, local, acontecimentos, relações e consequências. Não crie fatos para preencher lacunas.'},
{id:'technical',name:'Auditor Técnico',icon:'🔧',desc:'Verifica módulos carregados, armazenamento e erros registrados.',task:'Analise o relatório técnico do aplicativo. Separe falhas confirmadas, riscos e testes que ainda precisam ser feitos. Não diga que inspecionou código que não foi fornecido.'}
];
const css=document.createElement('style');css.textContent='\
#atlasAgents{max-width:940px;margin:0 auto 100px;color:var(--vx-ink,#171b20)}\
#atlasAgents *{box-sizing:border-box}\
#atlasAgents .aa-hero{padding:20px;border-radius:20px;background:#191e25;color:#fff;margin-bottom:12px}\
#atlasAgents .aa-hero small{color:#ffad8d;font-weight:850;letter-spacing:.14em}\
#atlasAgents h2{font-size:1.3rem;margin:7px 0;color:inherit}\
#atlasAgents p{font-size:.82rem;line-height:1.5;color:var(--vx-muted,#69717c)}\
#atlasAgents .aa-hero p{color:#c7cbd1;margin:6px 0}\
#atlasAgents .aa-card{background:var(--vx-paper,#fff);border:1px solid var(--vx-line,#e5e5e2);border-radius:16px;padding:14px;margin:10px 0}\
#atlasAgents .aa-agent{display:flex;align-items:flex-start;gap:11px}\
#atlasAgents .aa-icon{width:42px;height:42px;flex:0 0 42px;border-radius:13px;background:var(--vx-soft,#fff0e9);display:grid;place-items:center;font-size:1.3rem}\
#atlasAgents .aa-agent strong{display:block;font-size:.9rem}\
#atlasAgents .aa-agent p{margin:4px 0 8px}\
#atlasAgents button{border:0;border-radius:11px;padding:11px 14px;background:var(--vx-accent,#d95c32);color:#fff;font-weight:800;min-height:42px;cursor:pointer}\
#atlasAgents button.aa-alt{background:var(--vx-soft,#fff0e9);color:var(--vx-accent-dark,#a93c20);border:1px solid var(--vx-line,#e5e5e2)}\
#atlasAgents button:disabled{opacity:.55}\
#atlasAgents textarea,#atlasAgents select{width:100%;padding:12px;border:1px solid var(--vx-line,#ddd);border-radius:11px;background:var(--vx-paper,#fff);color:var(--vx-ink,#171b20);font:inherit}\
#atlasAgents textarea{min-height:145px;resize:vertical}\
#atlasAgents label{display:block;font-size:.78rem;font-weight:800;margin:10px 0 6px}\
#atlasAgents .aa-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}\
#atlasAgents .aa-row button{flex:1 1 150px}\
#atlasAgents .aa-result{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.83rem;line-height:1.55;margin-top:10px;padding:12px;border-radius:12px;background:var(--vx-bg,#f5f4f1);border:1px solid var(--vx-line,#e5e5e2)}\
#atlasAgents .aa-status{font-size:.8rem;font-weight:750;min-height:1.3em;margin-top:8px}\
#atlasAgents .aa-local{border-left:4px solid #268a62}\
#atlasAgents .aa-report{border-top:1px solid var(--vx-line,#ddd);padding:10px 0}\
:root[data-theme="dark"] #atlasAgents .aa-card{background:#1b2027;border-color:#303741}\
:root[data-theme="dark"] #atlasAgents textarea,:root[data-theme="dark"] #atlasAgents select{background:#1c2229;color:#f1f2f4;border-color:#3b444e}\
:root[data-theme="dark"] #atlasAgents .aa-result{background:#11151a;border-color:#303741}';
document.head.appendChild(css);
const page=document.createElement('section');page.id='atlasAgents';page.className='pg atlas-v1-view';page.hidden=true;
page.innerHTML='\
<section class="aa-hero"><small>VERSUS · INTELIGÊNCIA ARTIFICIAL</small><h2>Central de Agentes</h2><p>Uma equipe de especialistas para revisar o RPG, encontrar inconsistências e apontar problemas. As verificações locais são grátis e não usam IA.</p></section>\
<section class="aa-card aa-local"><strong>⚡ Verificação local gratuita</strong><p>Confere armazenamento, ficha ativa, conexão Gemini e módulos carregados sem fazer nenhuma chamada à IA.</p><button id="aaLocal" class="aa-alt">Executar diagnóstico gratuito</button><div id="aaLocalOut" class="aa-result" hidden></div></section>\
<section class="aa-card"><strong>🧠 Equipe de especialistas</strong><p>Escolha um agente para uma análise pontual ou rode a equipe completa. Cada agente usa uma chamada Gemini; a equipe completa pode consumir até cinco chamadas.</p><div id="aaAgentList"></div></section>\
<section class="aa-card"><strong>Material para análise</strong><p>Cole uma cena, ficha, regra ou relatório. Para revisar continuidade, inclua também o resumo das cenas anteriores.</p><label for="aaInput">Conteúdo / cena / relatório</label><textarea id="aaInput" placeholder="Cole aqui o conteúdo que deseja revisar..."></textarea><label for="aaContext">Contexto adicional (opcional)</label><textarea id="aaContext" style="min-height:90px" placeholder="Ex.: ficha atual, acontecimentos anteriores ou regras específicas..."></textarea><div class="aa-row"><button id="aaAll">Executar equipe completa</button><button id="aaClear" class="aa-alt">Limpar campos</button></div><div id="aaStatus" class="aa-status" role="status"></div></section>\
<section class="aa-card"><strong>Relatórios recentes</strong><p>Os relatórios ficam salvos somente neste aparelho.</p><div id="aaHistory"></div></section>';
document.querySelector('main')?.appendChild(page);
const more=$('atlasV1More');
if(more){let group=more.querySelector('.vx-group:nth-of-type(3)');if(!group){group=document.createElement('section');group.className='vx-group';group.innerHTML='<h2>Inteligência artificial</h2><div class="vx-menu"></div>';more.appendChild(group)}const menu=group.querySelector('.vx-menu')||group;const b=document.createElement('button');b.innerHTML='<span>🤖</span><span>Central de Agentes<small>Equipe de análise e diagnóstico</small></span>';b.addEventListener('click',open);menu.appendChild(b)}
function open(){document.querySelectorAll('main .pg').forEach(x=>x.classList.remove('atlas-visible'));page.hidden=false;page.classList.add('atlas-visible');document.querySelectorAll('#atlasNav button').forEach(b=>b.classList.toggle('on',b.dataset.area==='more'));if($('atlasHero'))$('atlasHero').hidden=true;if($('atlasSubnav'))$('atlasSubnav').hidden=true;window.scrollTo(0,0);renderHistory()}
function activeCharacter(){try{return root.cc?.()||null}catch(e){return null}}
function getKey(){try{return (localStorage.getItem(KEY)||'').trim()}catch(e){return ''}}
function localChecks(){
const out=[];let data=null;try{data=JSON.parse(localStorage.getItem('rpgS')||'null');out.push('✓ Armazenamento do RPG: leitura realizada')}catch(e){out.push('✕ Armazenamento do RPG: JSON inválido ou indisponível')}
const ch=activeCharacter();out.push(ch?'✓ Personagem ativo: '+(ch.name||ch.id||'selecionado'):'⚠ Nenhum personagem ativo');out.push(getKey()?'✓ Chave Gemini encontrada neste aparelho':'⚠ Gemini não configurado');
['AtlasCore','AtlasSceneStudio','AtlasFichas','AtlasUnified','AtlasPlayers','AtlasEventos','AtlasAdm'].forEach(n=>out.push((root[n]?'✓ ':'⚠ ')+n+(root[n]?' carregado':' não detectado')));
try{out.push(root.AtlasErrorReport?.report?.('Central de Agentes','Diagnóstico manual')?'✓ Relatório técnico disponível':'⚠ Relatório técnico indisponível')}catch(e){out.push('⚠ Não foi possível gerar relatório técnico')}
return {lines:out,data,ch};
}
function runLocal(){const r=localChecks(),el=$('aaLocalOut');el.hidden=false;el.textContent=r.lines.join('\n')+'\n\nNenhuma chamada de IA foi realizada.';return r}
$('aaLocal').onclick=runLocal;
function history(){try{return JSON.parse(localStorage.getItem(REPORTS)||'[]')}catch(e){return []}}
function saveReport(item){const h=history();h.unshift(item);localStorage.setItem(REPORTS,JSON.stringify(h.slice(0,15)));renderHistory()}
function renderHistory(){const el=$('aaHistory');if(!el)return;el.replaceChildren();const h=history();if(!h.length){el.textContent='Nenhuma análise realizada ainda.';return}h.slice(0,8).forEach(x=>{const d=document.createElement('div');d.className='aa-report';const b=document.createElement('strong');b.textContent=x.agent+' · '+new Date(x.at).toLocaleString('pt-BR');const p=document.createElement('p');p.textContent=x.text;d.append(b,p);el.appendChild(d)})}
function addAgentCards(){const box=$('aaAgentList');agents.forEach(a=>{const card=document.createElement('div');card.className='aa-card';card.innerHTML='<div class="aa-agent"><div class="aa-icon">'+a.icon+'</div><div><strong>'+a.name+'</strong><p>'+a.desc+'</p><button class="aa-alt">Executar agente</button></div></div><div class="aa-result" id="aaResult-'+a.id+'" hidden></div>';box.appendChild(card);card.querySelector('button').addEventListener('click',()=>runAgent(a))})}
async function callGemini(prompt){
const key=getKey();if(!key)throw Error('Gemini não configurado. Abra Regras e Gemini e salve sua chave gratuita.');
const model=localStorage.getItem(MODEL)||'gemini-3.6-flash',url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000);
try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.25,maxOutputTokens:1400}}),signal:controller.signal});const data=await response.json().catch(()=>({}));if(!response.ok){const msg=String(data?.error?.message||'Erro do Google').replaceAll(key,'[CHAVE OCULTA]');if(response.status===429)throw Error('Limite gratuito do Gemini atingido. Aguarde a renovação da cota.');throw Error('Gemini HTTP '+response.status+': '+msg.slice(0,220))}const answer=(data?.candidates?.[0]?.content?.parts||[]).map(x=>x.text||'').join('').trim();if(!answer)throw Error('O Gemini não retornou texto. Motivo: '+(data?.candidates?.[0]?.finishReason||'resposta vazia'));return answer}finally{clearTimeout(timer)}
}
function makePrompt(agent,input,context,diagnostic){
let sheet='Ficha ativa indisponível.';try{sheet=JSON.stringify(activeCharacter()||JSON.parse(localStorage.getItem('rpgS')||'{}')).slice(0,14000)}catch(e){}
if(agent.id==='technical'){try{diagnostic+='\\n\\nRELATÓRIO DE ERROS REGISTRADOS:\\n'+(root.AtlasErrorReport?.report?.('Auditor Técnico','Análise solicitada')||'Relatório indisponível')}catch(e){}}\nreturn ['Você é '+agent.name+', especialista independente do Dragon Ball Versus.','OBJETIVO: '+agent.task,'REGRAS: responda em português brasileiro, direto e objetivo. Não invente fatos, não altere dados, não execute ações. Separe ERROS CONFIRMADOS, POSSÍVEIS PROBLEMAS e PONTOS SEM INFORMAÇÃO. Para cada erro, cite o trecho que comprova e sugira correção segura. Se não encontrar erro, diga isso sem fabricar problemas.','PERSONAGEM / DADOS DISPONÍVEIS: '+sheet,'DIAGNÓSTICO LOCAL: '+diagnostic,'CONTEXTO DO USUÁRIO: '+context,'MATERIAL PARA ANALISAR: '+input].join('\n\n')
}
let busy=false;
async function runAgent(agent){if(busy)return;const input=$('aaInput').value.trim();if(!input){$('aaStatus').textContent='Cole o material que deseja analisar primeiro.';return}busy=true;setBusy(true);$('aaStatus').textContent='⏳ '+agent.name+' está analisando...';const result=$('aaResult-'+agent.id);result.hidden=false;result.textContent='Analisando...';try{const checks=runLocal(),answer=await callGemini(makePrompt(agent,input,$('aaContext').value,checks.lines.join('\n')));result.textContent=answer;saveReport({agent:agent.name,at:Date.now(),text:answer});$('aaStatus').textContent='✓ Análise concluída. Nada foi alterado automaticamente.'}catch(e){result.textContent='Falha: '+e.message;$('aaStatus').textContent='⚠ '+e.message;root.AtlasErrorReport?.error('Agentes',agent.name,e)}finally{busy=false;setBusy(false)}}
function setBusy(v){document.querySelectorAll('#atlasAgents button').forEach(b=>{if(b.id!=='aaLocal'&&b.id!=='aaClear')b.disabled=v})}
async function runAll(){
if(busy)return;const input=$('aaInput').value.trim();if(!input){$('aaStatus').textContent='Cole o material que deseja analisar primeiro.';return}
busy=true;setBusy(true);const checks=runLocal(),context=$('aaContext').value;let reports=[];
try{
for(let i=0;i<agents.length;i++){const a=agents[i];$('aaStatus').textContent='⏳ Agente '+(i+1)+' de '+agents.length+': '+a.name;const box=$('aaResult-'+a.id);box.hidden=false;box.textContent='Analisando...';try{const answer=await callGemini(makePrompt(a,input,context,checks.lines.join('\n')));box.textContent=answer;reports.push('### '+a.name+'\n'+answer);saveReport({agent:a.name,at:Date.now(),text:answer})}catch(e){box.textContent='Falha: '+e.message;reports.push('### '+a.name+'\nFalha: '+e.message);if(/limite gratuito|HTTP 429/i.test(e.message))break}}
if(reports.length){$('aaStatus').textContent='⏳ Supervisor reunindo os relatórios...';const supervisor={name:'Supervisor',task:'Compare os relatórios dos especialistas. Elimine duplicações, identifique divergências, priorize riscos e produza uma conclusão final. Não invente novos achados.'};try{const summary=await callGemini(makePrompt(supervisor,input,context,'DIAGNÓSTICO LOCAL:\n'+checks.lines.join('\n')+'\n\nRELATÓRIOS:\n'+reports.join('\n\n')));const box=document.createElement('div');box.className='aa-card';box.innerHTML='<strong>🧭 Parecer do Supervisor</strong><div class="aa-result" id="aaSupervisor"></div>';$('aaAgentList').prepend(box);$('aaSupervisor').textContent=summary;saveReport({agent:'Supervisor',at:Date.now(),text:summary});$('aaStatus').textContent='✓ Equipe concluiu. Nenhuma alteração foi aplicada automaticamente.'}catch(e){$('aaStatus').textContent='⚠ Agentes concluíram parcialmente; supervisor não conseguiu consolidar: '+e.message}}else $('aaStatus').textContent='⚠ Nenhum agente conseguiu concluir.'
}finally{busy=false;setBusy(false)}
}
$('aaAll').addEventListener('click',runAll);
$('aaClear').addEventListener('click',()=>{$('aaInput').value='';$('aaContext').value='';$('aaStatus').textContent='Campos limpos.'});
addAgentCards();
const oldAppShow=root.appShow;root.appShow=function(route,...args){if(route==='agents'){open();return}return oldAppShow.call(root,route,...args)};
root.AtlasAgents={open,runLocal,agents,version:'1.0'};
})(window);