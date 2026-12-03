/* Dragon RPG ATLAS 1.0.5 — sistema de navegação, continuidade, backup e diagnóstico.
   Camada de integração: preserva as estruturas rpgS, dragonAtlasAdm31, atlasFichas42,
   atlasEventos46. Não reescreve fichas nem migra dados silenciosamente. */
(function(root){
'use strict';
if(root.AtlasCore||!root.S||!root.appShow||!root.AtlasSceneEntry)return;
const VERSION='1.0.5', $=id=>document.getElementById(id), arr=v=>Array.isArray(v)?v:[], safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c])), now=()=>Date.now();
const baseShow=root.appShow;
const main=document.querySelector('main'),nav=$('atlasNav'),header=$('atlasHeader'),hero=$('atlasHero');
if(!main||!nav||!header||!hero)return;
// Registra arquivos realmente presentes para o diagnóstico, sem pedir dados à internet.
const modules=[['RPG',()=>!!root.S&&!!root.cc],['Cenas',()=>!!root.AtlasSceneStudio],['Fichas',()=>!!root.AtlasFichas],['Central',()=>!!root.AtlasUnified],['Social',()=>!!root.AtlasPlayers],['Eventos',()=>!!root.AtlasEventos],['ADM',()=>!!root.AtlasAdm]];
let currentRoute='dashboard',lastValidBackup=null,autoRefreshTimer=null;
const style=document.createElement('style');style.id='atlasCoreOneCss';style.textContent=`
:root{--atlas1-ink:#20372f;--atlas1-green:#147157;--atlas1-gold:#d7b56e;--atlas1-line:#dce5dd;--atlas1-bg:#f4f6ef;--atlas1-surface:#fff;--atlas1-muted:#6a8074}
body{--green:#147157;--tx:#20372f;--mu:#687c70;--bd:#dbe4dc;--soft:#f1f5ee;--card:#fff;background:var(--atlas1-bg)!important;color:var(--atlas1-ink)!important;font-family:system-ui,-apple-system,'Segoe UI',sans-serif!important}
body[data-atlas-v1] #atlasHeader{position:relative!important;z-index:10;background:transparent!important;box-shadow:none!important;min-height:57px!important}
body[data-atlas-v1] #atlasHeader .atlas-brand .atlas-name{font-weight:900!important;letter-spacing:-.025em}
body[data-atlas-v1] #atlasHeader .atlas-tag{font-size:.67rem!important;letter-spacing:.08em;color:#447c64!important}
body[data-atlas-v1] #atlasHero{border-radius:21px!important;background:linear-gradient(117deg,#143e32,#1b6653)!important;color:white!important;padding:21px!important;min-height:0!important;border:1px solid #286853!important;margin-bottom:14px!important}
body[data-atlas-v1] #atlasHero small{color:#bee8d3!important}body[data-atlas-v1] #atlasHero h1{color:#fff!important;font-size:1.45rem!important;margin:5px 0!important}body[data-atlas-v1] #atlasHero p{color:#e2f4e8!important;margin:4px 0!important}
body[data-atlas-v1] #atlasNav{box-shadow:0 -7px 22px #173d2d16!important;border-color:#dbe5d9!important;background:#fffefb!important;display:flex!important;gap:2px!important;justify-content:space-evenly!important;overflow:visible!important}
body[data-atlas-v1] #atlasNav button{flex:1 1 0!important;min-width:0!important;max-width:none!important;padding:9px 1px!important;border-radius:13px!important;line-height:1.1!important;font-size:.64rem!important;transition:background .16s}
body[data-atlas-v1] #atlasNav button .nav-icon{font-size:1.18rem!important;line-height:1.3!important}
body[data-atlas-v1] #atlasNav button.on{color:#0f6b4d!important;background:#e2f3e8!important}
body[data-atlas-v1] #atlasNav button:focus-visible,body[data-atlas-v1] button:focus-visible{outline:3px solid #d7b56e!important;outline-offset:2px}
body[data-atlas-v1] .card,body[data-atlas-v1] #atlasStudio49 .cs-card{border-radius:18px!important;border-color:var(--bd)!important}
body[data-atlas-v1] #atlasSubnav{gap:7px!important;overflow-x:auto!important;scrollbar-width:none}
body[data-atlas-v1] #atlasSubnav button{white-space:nowrap!important}
body[data-atlas-v1] #atlasHero:has(+ #atlasSubnav + #atlasUnifiedPage){display:none}
body[data-atlas-v1] .atlas-v1-view{display:none;margin:0 auto 85px;max-width:980px}
body[data-atlas-v1] .atlas-v1-view.atlas-visible{display:block!important}
#atlasV1Dashboard *,#atlasV1Diagnostic *{box-sizing:border-box}
#atlasV1Dashboard .v1-welcome{background:#fff;border:1px solid var(--bd);border-radius:20px;padding:22px;margin:0 0 12px;box-shadow:0 5px 22px #153b2b0b}
#atlasV1Dashboard .v1-eyebrow{font-size:.67rem;font-weight:900;letter-spacing:.17em;text-transform:uppercase;color:#348363}
#atlasV1Dashboard h2{font-size:1.4rem;line-height:1.2;margin:8px 0}
#atlasV1Dashboard p,#atlasV1Diagnostic p{font-size:.84rem;line-height:1.5;color:var(--mu,#61746b);margin:6px 0 14px}
#atlasV1Dashboard .v1-welcome .v1-hero-actions{display:flex;flex-wrap:wrap;gap:9px}
#atlasV1Dashboard button,#atlasV1Diagnostic button{min-height:42px;padding:10px 13px;border:1px solid transparent;background:#17684e;color:white;border-radius:12px;font-size:.82rem;font-weight:800;cursor:pointer}
#atlasV1Dashboard button.v1-light,#atlasV1Diagnostic button.v1-light{background:var(--soft,#eff5ed);color:var(--tx,#193f2c);border-color:var(--bd,#c6d8cb)}
#atlasV1Dashboard .v1-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:13px 0}
#atlasV1Dashboard .v1-stat{padding:13px 10px;background:#eaf3ed;border:1px solid #d5e7da;border-radius:15px;text-align:center}
#atlasV1Dashboard .v1-stat strong{display:block;color:#134d3a;font-size:1.55rem;line-height:1.2}
#atlasV1Dashboard .v1-stat span{font-size:.73rem;color:#426a57;font-weight:750}
#atlasV1Dashboard .v1-sectionhead{font-size:.94rem;font-weight:900;margin:19px 0 9px;color:var(--tx,#20372f)}
#atlasV1Dashboard .v1-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#atlasV1Dashboard .v1-tile{background:#fff!important;color:#234538!important;display:flex;flex-direction:column;gap:7px;text-align:left;align-items:flex-start;justify-content:start;background:#fff;color:#234538;border:1px solid var(--bd,#dfe9df);border-radius:16px;min-height:136px;padding:15px;box-shadow:0 4px 15px #1a422d0a}
#atlasV1Dashboard .v1-tile small{color:#60786a!important}#atlasV1Dashboard .v1-tile strong{color:#1d4232!important}
#atlasV1Dashboard .v1-tile .v1-icon{font-size:1.45rem;line-height:1.4}
#atlasV1Dashboard .v1-tile strong{font-size:.9rem}
#atlasV1Dashboard .v1-tile small{font-size:.74rem;color:var(--mu,#6f7e75);line-height:1.4;font-weight:500}
#atlasV1Dashboard .v1-tile:active{background:#e7f3e9}
#atlasV1Dashboard .v1-reminder{border:1px solid #dcc5a6;background:#fff9f0;border-radius:14px;padding:12px 14px;color:#71512b;font-size:.8rem;margin-top:12px}
#atlasV1Diagnostic .v1-panel{border:1px solid var(--bd);border-radius:18px;background:var(--card,#fff);padding:16px;margin:12px 0}
#atlasV1Diagnostic h2{font-size:1.25rem;margin:4px 0 10px}
#atlasV1Diagnostic h3{font-size:1rem;margin:3px 0 8px}
#atlasV1Diagnostic .v1-test{padding:8px 0;border-bottom:1px solid var(--bd);display:flex;gap:8px;justify-content:space-between;font-size:.82rem}
#atlasV1Diagnostic .v1-test span{color:var(--mu)}#atlasV1Diagnostic .v1-test strong{color:#16764d}
#atlasV1Diagnostic #v1BackupFile{display:block;max-width:100%;margin:11px 0}
#atlasV1Diagnostic .v1-buttons{display:flex;flex-wrap:wrap;gap:8px}
#atlasV1Diagnostic .v1-warning{border-left:3px solid #bd643c;background:#fff3e5;padding:9px 12px;border-radius:6px;color:#854f2f;font-size:.79rem}
#atlasV1Toast{position:fixed;bottom:84px;left:50%;transform:translateX(-50%);z-index:99999;background:#18392d;color:white;border-radius:12px;padding:12px 15px;box-shadow:0 12px 40px #142b2477;max-width:min(95vw,520px);width:max-content;font-size:.83rem;font-weight:720;text-align:center;pointer-events:none}
#atlasV1Toast[hidden]{display:none}
@media(min-width:750px){body[data-atlas-v1] #atlasNav{left:18px!important;right:auto!important;top:24px!important;bottom:24px!important;display:flex!important;flex-direction:column!important;width:194px!important;justify-content:flex-start!important;padding:65px 10px 12px!important;border:1px solid var(--bd)!important;border-radius:22px!important;box-shadow:0 12px 30px #17473113!important}
 body[data-atlas-v1] #atlasNav button{flex:0 0 auto!important;min-height:48px!important;display:flex!important;flex-direction:row!important;gap:12px!important;justify-content:flex-start!important;padding:9px 15px!important;font-size:.88rem!important}
 #atlasV1Dashboard .v1-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:380px){#atlasV1Dashboard .v1-stats{gap:5px}#atlasV1Dashboard .v1-stat{padding:10px 5px}body[data-atlas-v1] #atlasNav button{font-size:.58rem!important}}

:root[data-theme="dark"] body[data-atlas-v1]{--atlas1-ink:#e1efe5;--atlas1-bg:#101e1a;--atlas1-surface:#1c2d26;--atlas1-line:#365148;--atlas1-muted:#aec4b4;--tx:#e1efe5;--mu:#a9bcae;--bd:#355148;--soft:#21382e;--card:#1b2b24;background:#101e1a!important;color:#e2f0e8!important}
:root[data-theme="dark"] body[data-atlas-v1] #atlasNav{background:#1c2e26!important}
:root[data-theme="dark"] body[data-atlas-v1] #atlasNav button.on{background:#24513c!important;color:#e4f6e9!important}
:root[data-theme="dark"] #atlasV1Dashboard .v1-welcome,:root[data-theme="dark"] #atlasV1Dashboard .v1-tile,:root[data-theme="dark"] #atlasV1Diagnostic .v1-panel{background:#1b2d25!important;color:#e4f3e9!important;border-color:#345246!important}
:root[data-theme="dark"] #atlasV1Dashboard .v1-tile strong,:root[data-theme="dark"] #atlasV1Dashboard .v1-tile small{color:#d5ebe0!important}
:root[data-theme="dark"] #atlasV1Dashboard .v1-stats .v1-stat{background:#214434;border-color:#345946}
:root[data-theme="dark"] #atlasV1Dashboard .v1-stats strong{color:#e1f1e8}
:root[data-theme="dark"] #atlasV1Dashboard .v1-stats span{color:#bdd6c6}
:root[data-theme="dark"] #atlasV1Dashboard .v1-reminder{background:#443820;border-color:#756341;color:#f3d5a6}
:root[data-theme="dark"] #atlasV1Diagnostic .v1-warning{background:#493322;color:#ffcf9b}
:root[data-theme="dark"] #atlasV1Dashboard button.v1-light,:root[data-theme="dark"] #atlasV1Diagnostic button.v1-light{background:#284839;color:#d2eee0;border-color:#416550}
@media(prefers-reduced-motion:reduce){body[data-atlas-v1] *{scroll-behavior:auto!important;transition:none!important}}
`;document.head.appendChild(style);
document.body.dataset.atlasV1='true';
const dashboard=document.createElement('section');dashboard.className='atlas-v1-view pg';dashboard.id='atlasV1Dashboard';dashboard.setAttribute('aria-label','Página inicial do ATLAS');
const diagnostic=document.createElement('section');diagnostic.className='atlas-v1-view pg';diagnostic.id='atlasV1Diagnostic';diagnostic.setAttribute('aria-label','Diagnóstico e backup do ATLAS');
main.append(dashboard,diagnostic);
const toast=document.createElement('div');toast.id='atlasV1Toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.hidden=true;document.body.appendChild(toast);
function showToast(message,danger=false){toast.textContent=String(message);toast.style.background=danger?'#923e3e':'#18392d';toast.hidden=false;clearTimeout(showToast._timer);showToast._timer=setTimeout(()=>{toast.hidden=true},4900)}
function scenes(){return arr(root.S?.scenes)}
function closed(s){return !!(s.closed||s.atlasFlow?.stage==='finalizada')}
function peopleCount(){try{return root.AtlasPlayers?.getPeople?.().length||0}catch(e){return 0}}
function overview(){const open=scenes().filter(x=>!closed(x));return {scenes:open.length,pending:open.reduce((sum,s)=>sum+arr(s.inbox).filter(m=>!m.done).length,0),players:peopleCount(),last:open.find(s=>s.id===root.S?.act)||open[open.length-1]}}
function refreshDashboard(){const d=overview(),active=root.cc?.(),character=active?.name||'personagem';
  const hudName=$('hn'),hudInitial=$('hav'),hudLevel=$('hl'),hudDetail=$('hs');
  if(hudName)hudName.textContent=character;
  if(hudInitial)hudInitial.textContent=character.charAt(0).toUpperCase();
  if(hudLevel)hudLevel.textContent=String(active?.lv||0);
  if(hudDetail)hudDetail.textContent='Level '+(active?.lv||0)+' · '+(active?.fx?.raca||'Novo personagem');
  dashboard.innerHTML=`
<div class="v1-welcome"><span class="v1-eyebrow">DRAGON RPG / ATLAS · ESTÁVEL</span><h2>Bem-vindo ao seu RPG.</h2><p>Personagem ativo: <strong>${safe(character)}</strong>. Suas cenas, personagens e eventos, organizados para você continuar sem procurar ferramentas.</p><div class="v1-hero-actions"><button data-v1-go="scene">✍️ Escrever cena</button><button class="v1-light" data-v1-go="central">📋 Minha ficha</button></div></div>
<div class="v1-stats"><div class="v1-stat"><strong>${d.scenes}</strong><span>Cenas abertas</span></div><div class="v1-stat"><strong>${d.pending}</strong><span>Devo resposta</span></div><div class="v1-stat"><strong>${d.players}</strong><span>Jogadores</span></div></div>
${d.last?`<div class="v1-reminder">▶ Última cena aberta: <strong>${safe(d.last.name)}</strong>. <button class="v1-light" style="margin-left:5px" data-v1-last="${safe(d.last.id)}">Abrir esta cena</button></div>`:''}
<div class="v1-sectionhead">O que você quer fazer?</div><div class="v1-grid">
<button class="v1-tile" data-v1-go="scene"><span class="v1-icon">✍️</span><strong>Cenas</strong><small>Iniciar, continuar, editar e revisar histórico</small></button>
<button class="v1-tile" data-v1-go="central"><span class="v1-icon">📋</span><strong>Central de Fichas</strong><small>Minha ficha, jogadores, level, PDL e molde oficial</small></button>
<button class="v1-tile" data-v1-go="players"><span class="v1-icon">👥</span><strong>Social</strong><small>Em cena, amigos, respostas pendentes e encerrar cenas</small></button>
<button class="v1-tile" data-v1-go="missions"><span class="v1-icon">📜</span><strong>Missões</strong><small>Temporadas, tarefas diárias e geração em massa</small></button>
<button class="v1-tile" data-v1-go="events"><span class="v1-icon">📜</span><strong>Eventos</strong><small>Importar histórico do WhatsApp e resumir narrações</small></button>
<button class="v1-tile" data-v1-go="combat"><span class="v1-icon">⚔️</span><strong>Arena</strong><small>Ki, buffs, técnicas e cálculos de combate</small></button>
<button class="v1-tile" data-v1-go="adm"><span class="v1-icon">⚖️</span><strong>Central ADM</strong><small>Poderes, análises, nerfs, mobs e regras</small></button>
</div><div class="v1-sectionhead">Ferramentas e segurança</div><div class="v1-grid">
<button class="v1-tile" data-v1-go="growth"><span class="v1-icon">↗️</span><strong>Treinos e evolução</strong><small>Treinos, XP, moedas e técnicas</small></button>
<button class="v1-tile" data-v1-go="system"><span class="v1-icon">📖</span><strong>Regras e Gemini</strong><small>Referências, configurações de IA e backups antigos</small></button>
<button class="v1-tile" data-v1-go="diagnostic"><span class="v1-icon">🛡️</span><strong>Segurança e backup</strong><small>Diagnóstico, exportação e restauração</small></button>
</div>`;
 dashboard.querySelectorAll('[data-v1-go]').forEach(b=>b.onclick=()=>open(b.dataset.v1Go));
 dashboard.querySelectorAll('[data-v1-last]').forEach(b=>b.onclick=()=>{const id=b.dataset.v1Last;open('scene');root.sceneSwitch?.(id);root.AtlasSceneEntry?.openEditor?.()});
}
const navItems=[['dashboard','⌂','Início'],['scene','✍️','Cenas'],['central','📋','Fichas'],['players','👥','Social'],['combat','⚔️','Arena'],['adm','⚖️','ADM']];
nav.innerHTML='';for(const [area,icon,label] of navItems){const b=document.createElement('button');b.type='button';b.dataset.area=area;b.innerHTML=`<span class="nav-icon">${icon}</span><span>${label}</span>`;b.onclick=()=>open(area);nav.appendChild(b)}
const crumb=document.createElement('div');crumb.id='atlasV1Crumb';crumb.style.cssText='display:flex;align-items:center;gap:8px;font-size:.75rem;color:var(--mu,#6e7c70);margin:0 0 10px;line-height:1.3';
crumb.innerHTML='<button type="button" id="atlasV1Home" style="background:none;color:inherit;border:0;padding:5px 0;font-weight:760">⌂ Início</button><span aria-hidden="true">/</span><strong id="atlasV1Place">Início</strong>';main.insertBefore(crumb,hero);$('atlasV1Home').onclick=()=>open('dashboard');
const titles={missions:['Central de Missões','Missões diárias e histórico da temporada.'],dashboard:['Seu universo de RPG','Tudo pronto para continuar.'],scene:['Estúdio de Cenas','Três formas de começar, editor, histórico e configurações.'],central:['Central de Fichas','Todas as fichas, atualizações, level e PDL.'],players:['Social e cenas pendentes','Jogadores em cenas abertas e mensagens recebidas.'],events:['Leitor de Eventos','Históricos de WhatsApp, ordem cronológica e resumos.'],combat:['Arena de Combate','Combates, Ki, buffs e cálculos.'],adm:['Central ADM','Administração, poderes, nerfs e narrações.'],growth:['Treinos e evolução','Progressão, recompensas e criação de poderes.'],system:['Regras e ferramentas','Referências e configurações do RPG.'],diagnostic:['Segurança e backup','Verificação do aplicativo e cópias dos seus dados.']};
const visibleTo=(route)=>{document.querySelectorAll('.pg').forEach(p=>p.classList.remove('atlas-visible'));dashboard.classList.toggle('atlas-visible',route==='dashboard');diagnostic.classList.toggle('atlas-visible',route==='diagnostic')};
function stateTitle(route){const [name,desc]=titles[route]||titles.dashboard;const title=$('atlasHeroTitle'),text=$('atlasHeroDesc');if(title)title.textContent=name;if(text)text.textContent=desc;const place=$('atlasV1Place');if(place)place.textContent=name;const isHub=route==='dashboard'||route==='diagnostic'||route==='missions';if(hero)hero.hidden=isHub;crumb.hidden=route==='dashboard';nav.querySelectorAll('button').forEach(b=>{const active=b.dataset.area===route||(route==='events'&&b.dataset.area==='scene');b.classList.toggle('on',active);b.setAttribute('aria-current',active?'page':'false')});const tag=document.querySelector('.atlas-tag');if(tag)tag.textContent='ATLAS · 1.0.5';document.title='Dragon RPG ATLAS · 1.0.5';}
function open(route='dashboard',page){route=String(route||'dashboard');if(route==='hero'){page=({p2:'mine',p13:'arsenal',p15:'race',p7:'new'})[page]||'mine';route='central'}if(route==='fichas'){route='central';page=page||'reader'}if(route==='social')route='players';if(route==='evento')route='events';
 currentRoute=route;
 if(route==='missions'){if(!root.AtlasMissions){open('dashboard');showToast('Central de Missões ainda está carregando.');return}visibleTo(route);document.body.classList.remove('atlas-adm-mode');$('atlasSubnav').hidden=true;root.AtlasMissions.open();stateTitle(route);window.scrollTo(0,0);return;}
 $('atlasMissions')?.classList.remove('atlas-visible');
 if(route==='dashboard'||route==='diagnostic'){
  if(route==='dashboard')refreshDashboard();else renderDiagnostic();
  visibleTo(route);document.body.classList.remove('atlas-adm-mode');$('atlasSubnav').hidden=true;stateTitle(route);window.scrollTo(0,0);return;
 }
 // Os módulos antigos continuam sendo a única fonte da verdade para as telas e seus dados.
 if(route==='central'){root.AtlasUnified?.open?.((page==='level'||page==='players'||page==='reader'||page==='arsenal'||page==='new'||page==='race')?page:'mine');}
 else if(route==='players'){root.AtlasPlayers?.open?.(page||'pending');}
 else if(route==='events'){root.AtlasEventos?.open?.();}
 else if(route==='scene'){baseShow('scene','p0');}
 else if(route==='growth'&&page==='p4'){root.AtlasUnified?.open?.('level');route='central';}
 else baseShow(route,page);
 currentRoute=route;dashboard.classList.remove('atlas-visible');diagnostic.classList.remove('atlas-visible');stateTitle(route);
 if(route==='events'||route==='central'||route==='players')$('atlasSubnav').hidden=true;
 try{sessionStorage.setItem('atlasV1Route',route)}catch(e){}
}
root.appShow=function(area,page){return open(area,page)};
function bytes(n){return n>1024*1024?(n/1024/1024).toFixed(2)+' MB':(n/1024).toFixed(1)+' KB'}
function diagnosticRows(){const failures=[];let moduleRows=modules.map(([name,fn])=>{let ok=false;try{ok=!!fn()}catch(e){}if(!ok)failures.push(name);return `<div class="v1-test"><span>${safe(name)}</span><strong style="color:${ok?'#16764d':'#ae5140'}">${ok?'✓ Disponível':'⚠ Ausente'}</strong></div>`}).join('');
 let keys=[],size=0,writeOK=true,storageError='';try{const key='atlas-v1-health-check';localStorage.setItem(key,'ok');writeOK=localStorage.getItem(key)==='ok';localStorage.removeItem(key);for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k){keys.push(k);size+=(localStorage.getItem(k)||'').length*2}}}catch(e){writeOK=false;storageError=e.message}
 let charCount=arr(root.S?.chars).length,sceneCount=scenes().length;return {failures,moduleRows,keys,size,writeOK,storageError,charCount,sceneCount};}
function renderDiagnostic(){const d=diagnosticRows();diagnostic.innerHTML=`<div class="v1-panel"><span class="v1-eyebrow">ATLAS 1.0.5 · VERIFICAÇÃO</span><h2>Estado do aplicativo</h2><p>Esta checagem funciona sem internet. Não consulta o Gemini nem modifica suas fichas.</p>${d.moduleRows}
 <div class="v1-test"><span>Gravação no navegador</span><strong style="color:${d.writeOK?'#14724c':'#b34444'}">${d.writeOK?'✓ Funcionando':'⚠ Falhou'}</strong></div>
 <div class="v1-test"><span>Personagens / cenas salvos</span><strong>${d.charCount} / ${d.sceneCount}</strong></div>
 <div class="v1-test"><span>Dados locais aproximados</span><strong>${bytes(d.size)}</strong></div>
 ${d.storageError?`<p class="v1-warning">${safe(d.storageError)}</p>`:''}</div>
 <div class="v1-panel"><h3>Backup completo</h3><p>Exporta cenas, fichas, histórico de ADM e eventos. Chaves de API, senhas e tokens NÃO entram no arquivo.</p><div class="v1-buttons"><button id="v1Export" type="button">↓ Baixar backup ATLAS</button><button id="v1Check" class="v1-light" type="button">↻ Repetir diagnóstico</button></div><p id="v1ExportStatus" aria-live="polite"></p></div>
 <div class="v1-panel"><h3>Restaurar backup</h3><p class="v1-warning">Restaurar substitui os dados correspondentes. Faça o download de um backup do estado atual antes de prosseguir.</p><input type="file" id="v1BackupFile" accept=".json,application/json"><div class="v1-buttons"><button id="v1Inspect" class="v1-light" type="button">Conferir arquivo</button><button id="v1Restore" type="button" disabled>Restaurar arquivo conferido</button></div><p id="v1RestoreStatus" aria-live="polite"></p></div>
 <div class="v1-panel"><h3>Compatibilidade</h3><p>Dados existentes permanecem nas mesmas chaves: <code>rpgS</code>, <code>atlasFichas42</code>, <code>dragonAtlasAdm31</code>. Os eventos continuam em IndexedDB (<code>atlasEventos46</code>). Nenhuma migração destrutiva é executada ao abrir esta versão.</p><p>Se o Gemini ficar indisponível, as cenas e os backups locais continuam disponíveis. O modelo e a chave de IA permanecem nas suas configurações atuais.</p></div>`;
 $('v1Export').onclick=downloadBackup;$('v1Check').onclick=renderDiagnostic;$('v1BackupFile').onchange=()=>{lastValidBackup=null;$('v1Restore').disabled=true;$('v1RestoreStatus').textContent='Arquivo selecionado. Toque em Conferir arquivo.'};$('v1Inspect').onclick=inspectBackup;$('v1Restore').onclick=restoreBackup;
}
function isSecret(k){return /(?:key|secret|token|password|senha|auth|credential)/i.test(k)}
async function loadEventRows(){try{const db=await root.AtlasEventos?.db?.();if(!db)return [];return await new Promise((resolve,reject)=>{const tx=db.transaction('eventos','readonly');const req=tx.objectStore('eventos').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error)})}catch(e){console.warn('Eventos não incluídos no backup:',e);throw new Error('Não foi possível ler os eventos. Tente o backup individual no Leitor de Eventos.')}}
function getStorageDump(){const storage={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||isSecret(k)||k==='atlas-v1-health-check')continue;const v=localStorage.getItem(k);if(v!==null)storage[k]=v}return storage}
function saveFile(filename,content){const blob=new Blob([content],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
async function downloadBackup(){const msg=$('v1ExportStatus');msg.textContent='Preparando arquivos locais…';try{const storage=getStorageDump();let events=[],eventsWarning='';try{events=await loadEventRows()}catch(e){eventsWarning='⚠ Eventos não incluídos: '+e.message}const data={eventsWarning,format:'dragon-rpg-atlas-backup',version:VERSION,createdAt:new Date().toISOString(),storage,events};const text=JSON.stringify(data,null,2);saveFile('ATLAS_1.0.5_BACKUP_'+new Date().toISOString().slice(0,10)+'.json',text);msg.textContent=(eventsWarning?eventsWarning+' · ':'✓ ')+ 'Backup preparado ('+bytes(text.length*2)+', '+events.length+' eventos). Confira se o download terminou no seu celular.';showToast('Backup preparado. Verifique o arquivo em Downloads.');}catch(e){msg.textContent='⚠ '+e.message;showToast('Backup incompleto: '+e.message,true)}}
async function inspectBackup(){const input=$('v1BackupFile'),msg=$('v1RestoreStatus'),file=input.files?.[0];lastValidBackup=null;$('v1Restore').disabled=true;if(!file){msg.textContent='Escolha um arquivo JSON.';return}if(file.size>30e6){msg.textContent='Arquivo acima de 30 MB. Use um backup menor.';return}
 try{const obj=JSON.parse(await file.text());if(obj.format!=='dragon-rpg-atlas-backup'||!obj.storage||typeof obj.storage!=='object'||Array.isArray(obj.storage)||!Array.isArray(obj.events))throw new Error('Formato de backup ATLAS 1.0.5 não reconhecido. Não vou sobrescrever dados com um arquivo diferente.');const keys=Object.keys(obj.storage);if(!keys.length)throw new Error('Backup sem dados.');for(const k of keys){if(isSecret(k)||typeof obj.storage[k]!=='string')throw new Error('Formato inesperado no backup: '+k)}if(obj.events.some(x=>!x||typeof x.id!=='string'))throw new Error('Evento inválido no arquivo.');lastValidBackup=obj;$('v1Restore').disabled=false;msg.textContent='✓ Arquivo conferido: '+keys.length+' grupos de dados e '+obj.events.length+' eventos. Ainda não alterei nada.';}catch(e){msg.textContent='⚠ '+e.message}}
async function restoreBackup(){if(!lastValidBackup)return;const msg=$('v1RestoreStatus'),obj=lastValidBackup;
 if(!confirm('ATENÇÃO: restaurar este backup substituirá dados locais do RPG e da ADM nas chaves presentes no arquivo. Fez backup do estado atual?'))return;
 const previous={};try{for(const k of Object.keys(obj.storage))previous[k]=localStorage.getItem(k);
  // Confere espaço disponível e restaura chaves sem limpar outros dados da instalação.
  for(const [k,v] of Object.entries(obj.storage))localStorage.setItem(k,v);
 }catch(e){for(const [k,v] of Object.entries(previous))try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(_){}msg.textContent='⚠ Falha na restauração. Os dados anteriores foram recuperados quando possível: '+e.message;return}
 try{if(obj.events.length){const db=await root.AtlasEventos.db();await new Promise((resolve,reject)=>{const tx=db.transaction('eventos','readwrite'),os=tx.objectStore('eventos');obj.events.forEach(x=>os.put(x));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}}
 catch(e){msg.textContent='⚠ Dados locais restaurados, mas os eventos não foram totalmente recuperados: '+e.message+'. Reinicie e confira o histórico.';return}
 msg.textContent='✓ Restauração concluída. Recarregando o aplicativo…';setTimeout(()=>location.reload(),450);
}
async function importWelcome(data){
 if(!data||data.format!=='dragon-rpg-atlas-backup'||!data.storage||typeof data.storage.rpgS!=='string'||!Array.isArray(data.events))throw new Error('Arquivo incompatível com backup ATLAS 1.0.5.');
 let rpg;try{rpg=JSON.parse(data.storage.rpgS)}catch(e){throw new Error('Dados de personagem inválidos no backup.')}
 if(!Array.isArray(rpg.chars)||!rpg.chars.length)throw new Error('Backup não contém personagens válidos.');
 for(const [k,v] of Object.entries(data.storage)){if(isSecret(k)||typeof v!=='string')throw new Error('Chave inválida no backup: '+k)}
 if(!confirm('Restaurar o backup completo? Ele substituirá os dados correspondentes neste navegador.'))return false;
 const previous={};for(const k of Object.keys(data.storage))previous[k]=localStorage.getItem(k);
 try{for(const [k,v] of Object.entries(data.storage))localStorage.setItem(k,v)}catch(e){for(const [k,v] of Object.entries(previous))try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(_){}throw new Error('Falha ao recuperar os dados: '+e.message)}
 if(data.events.length){try{const db=await root.AtlasEventos.db();await new Promise((resolve,reject)=>{const tx=db.transaction('eventos','readwrite');const os=tx.objectStore('eventos');data.events.forEach(e=>os.put(e));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}catch(e){throw new Error('Personagens e cenas recuperados, mas houve falha nos eventos: '+e.message+'. Reinicie e verifique o backup.')}}
 setTimeout(()=>location.reload(),550);return true;
}
root.addEventListener('atlas-save-failed',e=>showToast('Falha ao salvar. Exporte um backup! '+String(e.detail?.message||''),true));
root.addEventListener('atlas-fichas-updated',()=>{if(currentRoute==='dashboard')refreshDashboard()});
root.addEventListener('atlas-state-changed',()=>{if(currentRoute==='dashboard'){clearTimeout(autoRefreshTimer);autoRefreshTimer=setTimeout(refreshDashboard,80)}});
// Acesso rápido para módulo independente e testes.
root.AtlasCore={version:VERSION,open,overview,diagnosticRows,refreshDashboard,getStorageDump,importWelcome};
// A primeira visita mostra o painel; os três botões de cenas continuam um toque adiante.
open('dashboard');
})(window);
