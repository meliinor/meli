/* Dragon Ball Versus · Redesign 2.0
   Navegação simplificada e organização visual. Não migra, apaga ou reescreve dados do RPG. */
(function(root){
'use strict';
if(root.AtlasVersusRedesign)return;
const $=id=>document.getElementById(id), main=document.querySelector('main');
if(!main||!root.AtlasCore)return;
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=document.createElement('style');
style.id='versusRedesignCss';
style.textContent=`
:root{--vx-bg:#f5f4f1;--vx-paper:#fff;--vx-ink:#171b20;--vx-muted:#69717c;--vx-line:#e5e5e2;--vx-accent:#d95c32;--vx-accent-dark:#a93c20;--vx-soft:#fff0e9;--vx-shadow:0 12px 34px rgba(24,29,35,.06)}
body[data-atlas-v1]{background:var(--vx-bg)!important;color:var(--vx-ink)!important;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif!important}
body[data-atlas-v1] main{max-width:1120px!important;padding:18px 18px 105px!important}
body[data-atlas-v1] #atlasHeader{padding:4px 0 15px!important;min-height:48px!important}
body[data-atlas-v1] #atlasHeader .atlas-mark{background:var(--vx-accent)!important;color:white!important;border-radius:13px!important}
body[data-atlas-v1] #atlasHeader .atlas-name{color:var(--vx-ink)!important;font-size:1rem!important;letter-spacing:-.04em!important}
body[data-atlas-v1] #atlasHeader .atlas-tag{color:var(--vx-muted)!important;letter-spacing:.04em!important}
body[data-atlas-v1] #atlasHero{background:transparent!important;border:0!important;color:var(--vx-ink)!important;padding:0 0 12px!important;margin:0!important;min-height:0!important}
body[data-atlas-v1] #atlasHero small{color:var(--vx-accent)!important;font-weight:850!important;letter-spacing:.13em!important}
body[data-atlas-v1] #atlasHero h1{color:var(--vx-ink)!important;font-size:1.45rem!important;letter-spacing:-.045em!important;margin:3px 0!important}
body[data-atlas-v1] #atlasHero p{color:var(--vx-muted)!important;font-size:.83rem!important}
body[data-atlas-v1] #atlasV1Crumb{display:none!important}
body[data-atlas-v1] #atlasNav{left:12px!important;right:12px!important;bottom:10px!important;top:auto!important;width:auto!important;min-height:68px!important;padding:7px!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important;border:1px solid rgba(20,25,30,.08)!important;border-radius:20px!important;background:rgba(255,255,255,.96)!important;box-shadow:0 12px 36px rgba(20,25,30,.14)!important;backdrop-filter:blur(18px)!important;z-index:1000!important}
body[data-atlas-v1] #atlasNav button{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;min-width:0!important;min-height:52px!important;padding:5px 2px!important;border:0!important;border-radius:14px!important;background:transparent!important;color:#737b84!important;font-size:.68rem!important;font-weight:750!important;line-height:1.1!important}
body[data-atlas-v1] #atlasNav button .nav-icon{font-size:1.18rem!important;line-height:1.2!important}
body[data-atlas-v1] #atlasNav button.on{background:var(--vx-soft)!important;color:var(--vx-accent-dark)!important}
body[data-atlas-v1] .card,body[data-atlas-v1] #atlasStudio49 .cs-card{background:var(--vx-paper)!important;border:1px solid var(--vx-line)!important;border-radius:18px!important;box-shadow:var(--vx-shadow)!important}
body[data-atlas-v1] button{transition:transform .16s ease,background .16s ease,box-shadow .16s ease}
body[data-atlas-v1] button:active{transform:scale(.985)}
body[data-atlas-v1] input,body[data-atlas-v1] textarea,body[data-atlas-v1] select{border:1px solid #dedfdd!important;border-radius:12px!important;background:#fff!important;color:var(--vx-ink)!important;box-shadow:none!important}
body[data-atlas-v1] label{color:#444c55!important;font-weight:750!important}
body[data-atlas-v1] .big,body[data-atlas-v1] #atlasStudio49 .cs-actions #go{background:var(--vx-accent)!important;color:#fff!important;border:0!important;border-radius:14px!important;box-shadow:0 7px 16px rgba(217,92,50,.18)!important}
body[data-atlas-v1] .sec,body[data-atlas-v1] #atlasStudio49 .cs-quiet{background:#fff!important;color:#333b44!important;border:1px solid var(--vx-line)!important;border-radius:12px!important}
#atlasV1Dashboard .v1-welcome,#atlasV1Dashboard .v1-tile{display:none!important}
#atlasV1Dashboard .v1-stats{display:none!important}
#atlasV1Dashboard .v1-sectionhead,#atlasV1Dashboard .v1-reminder{display:none!important}
#atlasV1Dashboard .vx-home{display:grid;gap:14px}
#atlasV1Dashboard .vx-welcome{position:relative;overflow:hidden;background:#191e25;border-radius:23px;padding:22px;color:#fff;box-shadow:0 14px 32px rgba(20,24,30,.14)}
#atlasV1Dashboard .vx-welcome:after{content:"";position:absolute;width:190px;height:190px;border:1px solid #ffffff18;border-radius:50%;right:-70px;top:-80px;box-shadow:0 0 0 24px #ffffff08,0 0 0 50px #ffffff05}
#atlasV1Dashboard .vx-eyebrow{font-size:.65rem;letter-spacing:.16em;font-weight:900;color:#ffad8d}
#atlasV1Dashboard .vx-welcome h2{font-size:1.45rem;line-height:1.16;letter-spacing:-.045em;color:#fff;margin:9px 0 6px;max-width:520px}
#atlasV1Dashboard .vx-welcome p{font-size:.82rem;color:#c7cbd1;line-height:1.5;margin:0 0 17px;max-width:560px}
#atlasV1Dashboard .vx-primary{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;padding:13px 15px;border:0;border-radius:14px;background:var(--vx-accent);color:#fff;font-weight:850}
#atlasV1Dashboard .vx-primary small{display:block;font-size:.68rem;font-weight:600;opacity:.85;margin-top:3px}
#atlasV1Dashboard .vx-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#atlasV1Dashboard .vx-stat{padding:12px 10px;background:#fff;border:1px solid var(--vx-line);border-radius:15px}
#atlasV1Dashboard .vx-stat strong{display:block;font-size:1.25rem;color:var(--vx-ink);letter-spacing:-.04em}
#atlasV1Dashboard .vx-stat span{display:block;font-size:.68rem;color:var(--vx-muted);font-weight:700;margin-top:2px}
#atlasV1Dashboard .vx-section{font-size:.78rem;letter-spacing:.09em;text-transform:uppercase;color:#7b8189;font-weight:900;margin:3px 0 -5px}
#atlasV1Dashboard .vx-quick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#atlasV1Dashboard .vx-tile{min-height:104px;padding:14px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:6px;background:#fff!important;color:var(--vx-ink)!important;border:1px solid var(--vx-line)!important;border-radius:17px!important;box-shadow:none!important}
#atlasV1Dashboard .vx-tile .vx-icon{font-size:1.25rem}
#atlasV1Dashboard .vx-tile strong{font-size:.83rem;color:var(--vx-ink)!important}
#atlasV1Dashboard .vx-tile small{font-size:.71rem;line-height:1.35;color:var(--vx-muted)!important}
#atlasV1Dashboard .vx-more{display:flex;align-items:center;justify-content:space-between;width:100%;padding:14px 15px;background:#fff!important;color:var(--vx-ink)!important;border:1px solid var(--vx-line)!important;border-radius:15px!important;font-weight:800}
#atlasV1More{max-width:850px;margin:0 auto 90px}
#atlasV1More .vx-group{margin:0 0 19px}
#atlasV1More .vx-group h2{font-size:.78rem;letter-spacing:.11em;text-transform:uppercase;color:#7b8189;margin:0 0 9px}
#atlasV1More .vx-menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#atlasV1More .vx-menu button{min-width:0;min-height:78px;padding:13px;text-align:left;display:flex;gap:10px;align-items:center;background:#fff;color:var(--vx-ink);border:1px solid var(--vx-line);border-radius:15px;font-weight:800;font-size:.82rem}
#atlasV1More .vx-menu button span:first-child{font-size:1.2rem;width:28px;text-align:center}
#atlasV1More .vx-menu small{display:block;color:var(--vx-muted);font-weight:500;font-size:.68rem;line-height:1.3;margin-top:3px}
#atlasV1More .vx-note{font-size:.76rem;color:var(--vx-muted);line-height:1.45;margin:0 0 14px}
#atlasStudio49{max-width:900px!important}
#atlasStudio49 .cs-head{padding:4px 0 14px!important}
#atlasStudio49 .cs-kicker{color:var(--vx-accent)!important}
#atlasStudio49 .cs-tabs{background:#ececea!important;border-radius:14px!important}
#atlasStudio49 .cs-tabs button.cs-selected{background:#222831!important;color:#fff!important}
#atlasStudio49 .cs-config-callout{border-color:#f0d2c5!important;background:#fff7f3!important}
#atlasStudio49 .cs-card{box-shadow:none!important}
#atlasStudio49 .cs-actions #go{min-height:52px!important}
@media(min-width:760px){
 body[data-atlas-v1] main{margin-left:220px!important;padding:28px 34px 45px!important;max-width:1240px!important}
 body[data-atlas-v1] #atlasNav{left:18px!important;right:auto!important;top:18px!important;bottom:18px!important;width:184px!important;min-height:0!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;padding:78px 10px 12px!important;border-radius:22px!important}
 body[data-atlas-v1] #atlasNav button{flex-direction:row!important;justify-content:flex-start!important;gap:12px!important;min-height:48px!important;padding:10px 13px!important;font-size:.83rem!important}
 body[data-atlas-v1] #atlasNav button .nav-icon{width:23px;font-size:1.15rem!important}
 #atlasV1Dashboard .vx-quick{grid-template-columns:repeat(3,minmax(0,1fr))}
 #atlasV1More .vx-menu{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:390px){body[data-atlas-v1] main{padding-left:13px!important;padding-right:13px!important}#atlasV1Dashboard .vx-welcome{padding:18px}#atlasV1Dashboard .vx-stat{padding:10px 7px}#atlasV1Dashboard .vx-stat span{font-size:.63rem}}
:root[data-theme="dark"] body[data-atlas-v1]{--vx-bg:#11151a;--vx-paper:#1b2027;--vx-ink:#f0f2f4;--vx-muted:#aab1ba;--vx-line:#303741;--vx-soft:#3a2823;background:var(--vx-bg)!important;color:var(--vx-ink)!important}
:root[data-theme="dark"] body[data-atlas-v1] #atlasNav{background:rgba(27,32,39,.96)!important;border-color:#343b45!important}
:root[data-theme="dark"] body[data-atlas-v1] #atlasNav button{color:#aeb5bf!important}
:root[data-theme="dark"] body[data-atlas-v1] #atlasNav button.on{color:#ffb092!important;background:#3b2924!important}
:root[data-theme="dark"] #atlasV1Dashboard .vx-stat,:root[data-theme="dark"] #atlasV1Dashboard .vx-tile,:root[data-theme="dark"] #atlasV1Dashboard .vx-more,:root[data-theme="dark"] #atlasV1More .vx-menu button{background:#1b2027!important;color:#f0f2f4!important;border-color:#303741!important}
:root[data-theme="dark"] #atlasV1Dashboard .vx-stat strong,:root[data-theme="dark"] #atlasV1Dashboard .vx-tile strong{color:#f0f2f4!important}
:root[data-theme="dark"] #atlasV1More .vx-group h2{color:#aab1ba}
:root[data-theme="dark"] body[data-atlas-v1] input,:root[data-theme="dark"] body[data-atlas-v1] textarea,:root[data-theme="dark"] body[data-atlas-v1] select{background:#1c2229!important;color:#f1f2f4!important;border-color:#3b444e!important}
/* VERSUS 3.0 · experiência de jogo */
body[data-atlas-v1] #atlasHero{display:none!important}
body[data-atlas-v1] #atlasHeader{padding:5px 0 8px!important;min-height:38px!important}
body[data-atlas-v1] #atlasHeader .atlas-name{font-size:.88rem!important;letter-spacing:-.02em!important}
body[data-atlas-v1] #atlasHeader .atlas-tag{font-size:.58rem!important}
body[data-atlas-v1] main h1{font-size:1.22rem!important;line-height:1.2!important;letter-spacing:-.035em!important}
body[data-atlas-v1] main h2{font-size:1.02rem!important;line-height:1.25!important;letter-spacing:-.025em!important}
body[data-atlas-v1] main h3{font-size:.88rem!important;line-height:1.3!important}
body[data-atlas-v1] main .eyebrow,body[data-atlas-v1] main .cs-kicker{font-size:.58rem!important;letter-spacing:.1em!important}
#atlasV1Dashboard{max-width:760px!important;margin:0 auto 88px!important}
#atlasV1Dashboard .vx-home{gap:13px!important}
#atlasV1Dashboard .vx-welcome{padding:17px!important;border-radius:19px!important;background:linear-gradient(145deg,#202630,#14191f)!important;box-shadow:none!important}
#atlasV1Dashboard .vx-welcome:after{width:120px;height:120px;right:-54px;top:-60px}
#atlasV1Dashboard .vx-eyebrow{font-size:.58rem!important;letter-spacing:.12em!important}
#atlasV1Dashboard .vx-welcome h2{font-size:1.05rem!important;line-height:1.25!important;margin:5px 0 4px!important}
#atlasV1Dashboard .vx-welcome p{font-size:.76rem!important;line-height:1.4!important;margin:0 0 12px!important}
#atlasV1Dashboard .vx-primary{min-height:54px!important;padding:12px 14px!important;border-radius:12px!important;font-size:.9rem!important}
#atlasV1Dashboard .vx-primary small{font-size:.65rem!important}
#atlasV1Dashboard .vx-stats{display:flex!important;gap:7px!important;flex-wrap:wrap!important}
#atlasV1Dashboard .vx-stat{flex:1 1 0!important;min-width:0!important;padding:8px 9px!important;border:0!important;background:transparent!important;border-radius:8px!important}
#atlasV1Dashboard .vx-stat strong{font-size:1rem!important}
#atlasV1Dashboard .vx-stat span{font-size:.62rem!important;font-weight:600!important}
#atlasV1Dashboard .vx-section{font-size:.65rem!important;letter-spacing:.07em!important;margin:2px 0 -5px!important}
#atlasV1Dashboard .vx-quick{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important}
#atlasV1Dashboard .vx-tile{min-height:78px!important;padding:10px 8px!important;align-items:center!important;text-align:center!important;justify-content:center!important;gap:5px!important;border-radius:13px!important;box-shadow:none!important}
#atlasV1Dashboard .vx-tile .vx-icon{font-size:1.05rem!important}
#atlasV1Dashboard .vx-tile strong{font-size:.72rem!important}
#atlasV1Dashboard .vx-tile small{display:none!important}
#atlasV1Dashboard .vx-more{padding:11px 13px!important;border-radius:12px!important;font-size:.76rem!important}
#atlasV1More .vx-group{margin-bottom:14px!important}
#atlasV1More .vx-group h2{font-size:.68rem!important;letter-spacing:.08em!important}
#atlasV1More .vx-menu button{min-height:62px!important;padding:10px!important;border-radius:12px!important;font-size:.75rem!important}
#atlasV1More .vx-menu small{font-size:.62rem!important}
#atlasStudio49 .cs-head{padding:0 0 9px!important;align-items:center!important}
#atlasStudio49 .cs-head h2{font-size:1.05rem!important;margin:2px 0!important}
#atlasStudio49 .cs-head p{font-size:.72rem!important;margin:3px 0!important}
#atlasStudio49 .cs-tabs{gap:4px!important;padding:4px!important}
#atlasStudio49 .cs-tabs button{font-size:.7rem!important;padding:9px 8px!important}
#atlasStudio49 .cs-card{border-radius:13px!important;padding:12px!important}
#atlasStudio49 .cs-view{gap:9px!important}
#atlasStudio49 label{font-size:.7rem!important}
#atlasStudio49 input,#atlasStudio49 textarea,#atlasStudio49 select{font-size:.88rem!important}
#atlasStudio49 .cs-actions #go{min-height:48px!important;font-size:.86rem!important}
@media(max-width:390px){#atlasV1Dashboard .vx-welcome{padding:15px!important}#atlasV1Dashboard .vx-tile{min-height:72px!important}#atlasV1Dashboard .vx-stat{padding:7px 5px!important}}
`;
document.head.appendChild(style);
const dashboard=$('atlasV1Dashboard');
if(!dashboard)return;
const more=document.createElement('section');more.id='atlasV1More';more.className='atlas-v1-view pg';more.setAttribute('aria-label','Mais ferramentas');
more.innerHTML=`
 <p class="vx-note">As ferramentas continuam todas aqui. Elas foram agrupadas para deixar a navegação principal mais simples.</p>
 <section class="vx-group"><h2>História e comunidade</h2><div class="vx-menu">
 <button data-vx-route="players"><span>👥</span><span>Social<small>Jogadores, mensagens e cenas pendentes</small></span></button>
 <button data-vx-route="events"><span>📚</span><span>Histórico de eventos<small>Importar e consultar narrações</small></span></button>
 <button data-vx-route="missions"><span>✦</span><span>Missões<small>Temporadas e tarefas</small></span></button>
 </div></section>
 <section class="vx-group"><h2>Personagem e combate</h2><div class="vx-menu">
 <button data-vx-route="growth"><span>↗</span><span>Treinos e evolução<small>XP, níveis, moedas e técnicas</small></span></button>
 <button data-vx-route="combat"><span>⚔</span><span>Arena<small>Ki, buffs e cálculos</small></span></button>
 <button data-vx-route="adm"><span>⚖</span><span>Central ADM<small>Regras, nerfs e administração</small></span></button>
 </div></section>
 <section class="vx-group"><h2>Configurações e segurança</h2><div class="vx-menu">
 <button data-vx-route="system"><span>⚙</span><span>Regras do RPG<small>Referências e configurações</small></span></button>
 <button id="vxGeminiSettings" type="button"><span>🤖</span><span>Gemini<small>Conectar, testar e escolher modelo</small></span></button>
 <button id="atlasCloudMenuButton" type="button"><span>☁</span><span>Cloud e conta<small>Login, sincronização e backup</small></span></button>
 <button data-vx-route="diagnostic"><span>🛡</span><span>Backup e diagnóstico<small>Verificar, exportar e restaurar dados</small></span></button>
 </div></section>
 <section class="vx-group"><h2>Organização</h2><div class="vx-menu">
 <button data-vx-route="sceneManager"><span>▤</span><span>Gerenciar cenas<small>Criar, trocar e organizar histórias</small></span></button>
 </div></section>`;
main.appendChild(more);
const nav=$('atlasNav');
function activeNav(key){nav?.querySelectorAll('button').forEach(b=>{const on=b.dataset.area===key;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false')})}
function showCustom(page){
 document.querySelectorAll('.pg').forEach(p=>p.classList.remove('atlas-visible'));
 page.classList.add('atlas-visible');
 if($('atlasHero'))$('atlasHero').hidden=true;
 if($('atlasSubnav'))$('atlasSubnav').hidden=true;
 if($('atlasV1Crumb'))$('atlasV1Crumb').hidden=true;
 window.scrollTo(0,0);
}
function showMore(){showCustom(more);activeNav('more')}
function refreshHome(){
 const d=root.AtlasCore.overview(),active=root.cc?.(),name=active?.name||'Seu personagem';
 const last=d.last;
 dashboard.innerHTML=`<div class="vx-home">
 <section class="vx-welcome"><div class="vx-eyebrow">AVENTURA ATUAL</div><h2>${safe(name)}</h2><p>${last?'Última cena: '+safe(last.name||'Sua história continua'):'Sua jornada está pronta para começar.'}</p>
 <button class="vx-primary" id="vxContinue"><span>${last?'CONTINUAR AVENTURA':'COMEÇAR A JOGAR'}<small>${last?'Voltar exatamente de onde você parou':'Abrir o estúdio de cenas'}</small></span><span aria-hidden="true">→</span></button></section>
 <div class="vx-stats"><div class="vx-stat"><strong>${d.scenes}</strong><span>Cenas abertas</span></div><div class="vx-stat"><strong>${d.pending}</strong><span>Respostas</span></div><div class="vx-stat"><strong>${d.players}</strong><span>Jogadores</span></div></div>
 <div class="vx-section">ATALHOS</div><div class="vx-quick">
 <button class="vx-tile" data-vx-route="central"><span class="vx-icon">♟</span><strong>Ficha</strong></button>
 <button class="vx-tile" data-vx-route="players"><span class="vx-icon">💬</span><strong>Mensagens</strong></button>
 <button class="vx-tile" data-vx-route="missions"><span class="vx-icon">✦</span><strong>Missões</strong></button>
 </div>
 <button class="vx-more" id="vxMore">Outras opções <span>→</span></button>
 </div>`;
 $('vxContinue').onclick=()=>{if(last){root.appShow('scene');root.sceneSwitch?.(last.id);root.AtlasSceneEntry?.openEditor?.()}else root.appShow('scene')};
 dashboard.querySelectorAll('[data-vx-route]').forEach(b=>b.onclick=()=>root.appShow(b.dataset.vxRoute));
 $('vxMore').onclick=showMore;
}
const oldRefresh=root.AtlasCore.refreshDashboard;
root.AtlasCore.refreshDashboard=function(){oldRefresh?.();refreshHome()};
refreshHome();
nav.innerHTML='';
const navItems=[['dashboard','⌂','Jogar'],['scene','✍','Cenas'],['central','♟','Ficha'],['more','☰','Mais']];
navItems.forEach(([area,icon,label])=>{const b=document.createElement('button');b.type='button';b.dataset.area=area;b.innerHTML='<span class="nav-icon">'+icon+'</span><span>'+label+'</span>';b.onclick=()=>{if(area==='more')showMore();else{root.appShow(area);activeNav(area)}};nav.appendChild(b)});
more.querySelectorAll('[data-vx-route]').forEach(b=>b.addEventListener('click',()=>{const route=b.dataset.vxRoute;if(route==='sceneManager'){root.appShow('scene');setTimeout(()=>{$('sceneManageToggle')?.click()},80)}else root.appShow(route);activeNav('more')}));
const originalAppShow=root.appShow;
root.appShow=function(route,page){
 const result=originalAppShow(route,page);
 const group=['players','events','missions','growth','combat','adm','system','diagnostic'].includes(route)?'more':route==='central'?'central':route==='scene'?'scene':'dashboard';
 activeNav(group);
 return result;
};
root.addEventListener('atlas-state-changed',()=>{if(dashboard.classList.contains('atlas-visible'))refreshHome()});
root.addEventListener('atlas-fichas-updated',()=>{if(dashboard.classList.contains('atlas-visible'))refreshHome()});
const brand=document.querySelector('#atlasHeader .atlas-name');if(brand)brand.textContent='Dragon Ball Versus';
const oldTag=document.querySelector('.atlas-tag');if(oldTag)oldTag.textContent='VERSÃO 2.0';
document.title='Dragon Ball Versus · 2.0';
root.AtlasVersusRedesign={version:'2.0',refresh:refreshHome,openMore:showMore};
activeNav('dashboard');
})(window);
