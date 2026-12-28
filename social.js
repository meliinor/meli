/* DRAGON RPG ATLAS v45 — Players, cenas pendentes e editor com cópia/salvamento.
   Módulo independente. Não altera o modelo da ficha nem dados da ADM. */
(function(root){
'use strict';
if(!root.S||!root.appShow||!root.AtlasSceneEntry||!root.AtlasFichas||!document.getElementById('p0'))return;
const $=id=>document.getElementById(id), S=new Proxy({}, {get:(_,k)=>root.S?.[k],set:(_,k,v)=>{root.S[k]=v;return true}}), now=()=>Date.now(), uid=p=>p+now().toString(36)+Math.random().toString(36).slice(2,8);
const arr=v=>Array.isArray(v)?v:[], clean=v=>String(v||'').trim();
const normal=v=>clean(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const safe=v=>clean(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
const date=v=>{try{return new Date(v).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
function sceneList(){return arr(S.scenes)}
function current(){return sceneList().find(x=>x.id===S.act)||null}
function scene(id){return sceneList().find(x=>x.id===id)||null}
function isClosed(c){return !!(c.closed||c.atlasFlow?.stage==='finalizada')}
function save(){try{root.sv2();return true}catch(e){console.error('Erro salvando RPG',e);return false}}
function storedScene(id){try{const raw=JSON.parse(localStorage.getItem('rpgS')||'null');if(!raw)return null;let scenes=arr(raw.scenes);if(raw.iso){const c=arr(raw.chars).find(c=>c.id===raw.ch);scenes=arr(c?.dt?.scenes)}return scenes.find(s=>s.id===id)||null}catch(e){return null}}
function verifiedDraft(s,d,copy=false){const remote=storedScene(s.id);const record=arr(remote?.atlasDrafts).find(x=>x.id===d.id);return !!(record&&record.text===d.text&&(!copy||!!record.copiedAt))}

function closedStatus(c,on){if(on){c.closed=true;c.closedAt=now();if(c.atlasFlow){c.atlasBeforeClose=c.atlasFlow.stage;c.atlasFlow.stage='finalizada'}}else{c.closed=false;c.closedAt=0;if(c.atlasFlow&&c.atlasFlow.stage==='finalizada')c.atlasFlow.stage=c.atlasBeforeClose||'continuacao'} }
function activeNames(c){const people=new Set(arr(c.participants).map(clean).filter(Boolean));for(const m of arr(c.inbox)){if(m.fromName)people.add(m.fromName)}for(const r of arr(c.scenePrefs?.mp?.rows)){if(r.w&&r.w.trim())people.add(r.w.trim())}return [...people]}
function owing(c){return !isClosed(c)&&arr(c.inbox).some(m=>!m.done)}
function getDirectory(){return S.playersDirectory=arr(S.playersDirectory)}
function infoFromFile(){let entries=[];try{let raw=JSON.parse(localStorage.getItem('atlasFichas42')||'[]');if(Array.isArray(raw))entries=raw}catch(e){}let result=[];entries.forEach(x=>{try{let p=root.AtlasFichas.parse(x.output||x.original||'');if(p?.empty||!p?.character)return;result.push({name:p.senderName||p.player||p.character,nick:p.character,contact:p.senderName||'',phone4:p.sender4||'',source:'Ficha'})}catch(e){}});return result}
function infoFromAdm(){let result=[];try{let d=JSON.parse(localStorage.getItem('dragonAtlasAdm31')||'null');for(const p of arr(d?.usedPowers)){let n=clean(p.senderName)||clean(p.player)||clean(p.character);if(n)result.push({name:n,nick:p.character||'',contact:p.senderName||'',phone4:p.sender4||'',source:'ADM'})}}catch(e){}return result}
function allPeople(){let map=new Map();for(const p of [...infoFromAdm(),...infoFromFile(),...getDirectory().map(p=>({...p,source:'Manual'}))]){let name=clean(p.name)||clean(p.nick);if(!name||/^(?:final\d{4}|naoinformado|desconhecido)$/i.test(normal(name)))continue;let id=normal(name)+'/'+normal(p.nick||'');let prev=map.get(id);if(!prev)map.set(id,{name,nick:p.nick||'',contact:p.contact||'',phone4:p.phone4||'',source:p.source||'Manual',note:p.note||'',manualId:p.id||''});else{if(p.source==='Manual')Object.assign(prev,{note:p.note||prev.note,manualId:p.id||prev.manualId});if(p.contact)prev.contact=p.contact;if(p.phone4)prev.phone4=p.phone4}}
for(const c of sceneList())for(const name of activeNames(c)){let id=normal(name)+'/';if(!map.has(id)&&![...map.values()].some(p=>normal(p.name)===normal(name)||normal(p.nick)===normal(name)))map.set(id,{name,nick:'',contact:'',phone4:'',source:'Cena',note:'',manualId:''})}
return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))}
function activeSceneNames(n){return sceneList().filter(s=>!isClosed(s)&&activeNames(s).some(x=>normal(x)===normal(n)))}
function makeScene(name){const s={id:uid('pl'),name:clean(name)||'Cena recebida '+new Date().toLocaleDateString('pt-BR'),type:'Cena recebida',log:[],participants:[],inbox:[],atlasFlow:{v:1,kind:'recebida',stage:'continuacao',turns:[],draft:{source:'player',input:'',idea:''}}};S.scenes.push(s);save();return s}
function sceneToEditor(s){if(!s)return;root.appShow('scene','p0');root.sceneSwitch(s.id);save();root.drawScenes?.();root.refreshScenePicker?.();root.AtlasSceneEntry.openEditor();}
function pendingReply(c,m){if(!c||!m)return;sceneToEditor(c);c.replyingMessageId=m.id;
 if(c.atlasFlow){c.closed=false;c.atlasFlow.stage='continuacao';c.atlasFlow.draft={source:'player',input:m.text,idea:''}}else{c.scenePrefs=c.scenePrefs||{};c.scenePrefs.nar=m.text}
 save();root.AtlasSceneFlow?.render?.();let nar=$('nar');if(nar){nar.value=m.text;nar.dispatchEvent(new Event('input',{bubbles:true}))}root.scrollTo({top:0,behavior:'instant'});
}
function addInbox(s,from,text){from=clean(from);text=clean(text);if(!s||!from||!text)return false;s.inbox=arr(s.inbox);if(s.inbox.some(i=>i.fromName===from&&i.text===text))return false;s.inbox.push({id:uid('msg'),fromName:from,text,at:now(),done:false});s.participants=arr(s.participants);if(!s.participants.some(n=>normal(n)===normal(from)))s.participants.push(from);save();return true}
const page=$('p0');const social=document.createElement('section');social.id='atlasPlayersPage';social.className='pg';social.setAttribute('aria-label','Jogadores e cenas pendentes');document.querySelector('main').appendChild(social);
const nav=$('atlasNav'); // Área social agora aparece abaixo das três escolhas de cena.

const theme=document.createElement('style');theme.id='atlasSocial44Style';theme.textContent=`
#atlasPlayersPage{display:none;max-width:940px;margin:0 auto 80px}#atlasPlayersPage.atlas-visible{display:block!important}
#atlasPlayersPage *,#atlasCleanEditor *{box-sizing:border-box}
#atlasPlayersPage h2{font-size:1.35rem;margin:2px 0 8px}#atlasPlayersPage h3{font-size:1rem;margin:0 0 9px}
#atlasPlayersPage .ap-card,#atlasCleanEditor .ae-card{background:var(--card,#fff);border:1px solid var(--bd,#d6dfd6);border-radius:18px;padding:14px;margin:10px 0;box-shadow:0 5px 20px #203f2910}
#atlasPlayersPage .ap-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
#atlasPlayersPage .ap-number{background:var(--soft,#eef4ed);border:1px solid var(--bd,#d6dfd6);border-radius:14px;padding:12px 5px;text-align:center}
#atlasPlayersPage .ap-number strong{font-size:1.7rem;display:block;color:var(--tx,#16432d)}#atlasPlayersPage .ap-number small{font-size:.72rem;color:var(--mu,#667)}
#atlasPlayersPage .ap-tabs{display:flex;gap:6px;overflow:auto;margin:12px 0}#atlasPlayersPage .ap-tabs button{flex:1 0 auto;background:var(--soft,#e9f1e9);color:var(--tx,#152c22);border:1px solid var(--bd,#ccd6cb);border-radius:999px;padding:10px 12px;font-size:.82rem;font-weight:800}
#atlasPlayersPage .ap-tabs button[aria-current="true"]{background:#1f6549!important;color:white!important}
#atlasPlayersPage input,#atlasPlayersPage select,#atlasPlayersPage textarea,#atlasCleanEditor textarea,#atlasCleanEditor input{display:block;width:100%;min-height:42px;padding:10px 11px;margin:5px 0 11px;border-radius:10px;border:1px solid var(--bd,#cddbcc);background:var(--card,#fff);color:var(--tx,#1b2924);font-size:1rem}
#atlasPlayersPage label,#atlasCleanEditor label{display:block;font-size:.78rem;font-weight:800;color:var(--tx,#24392e);margin-top:8px}
#atlasPlayersPage textarea{min-height:140px;resize:vertical}#atlasPlayersPage .ap-btn,#atlasCleanEditor .ae-btn{min-height:43px;border:0;border-radius:11px;background:#1d7050;color:#fff;padding:10px 13px;font-size:.85rem;font-weight:800;cursor:pointer}
#atlasPlayersPage .ap-btn.secondary,#atlasCleanEditor .ae-btn.secondary{background:var(--soft,#eff5ef);border:1px solid var(--bd,#dae4da);color:var(--tx,#173729)}
#atlasPlayersPage .ap-btn.danger{background:#9d3737;color:#fff}#atlasPlayersPage .ap-row,#atlasCleanEditor .ae-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:9px}
#atlasPlayersPage .ap-row>*{flex:1 1 135px}#atlasPlayersPage .ap-item{padding:11px 0;border-bottom:1px solid var(--bd,#eee)}#atlasPlayersPage .ap-item:last-child{border-bottom:0}
#atlasPlayersPage .ap-item strong{font-size:.9rem}#atlasPlayersPage .ap-muted{color:var(--mu,#697a71);font-size:.78rem;line-height:1.45}#atlasPlayersPage .ap-danger{font-size:.78rem;color:#b24242;font-weight:750}
#atlasPlayersPage .ap-pill{display:inline-block;background:var(--soft,#eaf3e9);border:1px solid var(--bd,#e0e6db);border-radius:8px;font-size:.72rem;padding:3px 7px;margin-top:5px}
#atlasPlayersPage .ap-check{display:flex;gap:7px;align-items:center;margin:7px 0}#atlasPlayersPage .ap-check input{width:20px;min-height:20px;margin:0;flex:0 0 20px}
#atlasPlayersPage [hidden],#atlasCleanEditor[hidden]{display:none!important}
#p0.atlas-editing-scene>.scene-workspace,#p0.atlas-editing-scene>#atlasSceneEntrance{display:none!important}
#p0:not(.atlas-editing-scene) #atlasCleanEditor{display:none!important}
#atlasCleanEditor{position:fixed!important;inset:0!important;z-index:2147483000!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;margin:0!important;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)!important;background:#000!important;color:#f2f2f2!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;box-sizing:border-box!important}
#atlasCleanEditor[hidden]{display:none!important}
#atlasCleanEditor #atlasEditText{display:block!important;flex:1 1 auto!important;width:min(100%,820px)!important;min-height:0!important;height:auto!important;margin:0 auto!important;padding:clamp(28px,7vh,76px) clamp(22px,7vw,64px)!important;border:0!important;border-radius:0!important;outline:none!important;box-shadow:none!important;background:#000!important;color:#ededed!important;font:400 clamp(17px,2.2vw,19px)/1.9 Georgia,'Times New Roman',serif!important;letter-spacing:.012em!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important;overflow-y:auto!important;overflow-x:hidden!important;caret-color:#f08a55!important;text-align:left!important}
#atlasCleanEditor #atlasEditText:empty:before{content:attr(data-placeholder);color:#555;pointer-events:none}
#atlasCleanEditor .ae-menu-wrap{position:fixed!important;right:18px!important;bottom:calc(18px + env(safe-area-inset-bottom,0px))!important;z-index:2!important}
#atlasCleanEditor #atlasEditMenu{width:48px!important;height:48px!important;border:1px solid #393939!important;border-radius:50%!important;background:#171717!important;color:#eee!important;font-size:21px!important;letter-spacing:2px!important;box-shadow:0 5px 24px #000!important}
#atlasCleanEditor #atlasEditPopup{position:absolute!important;right:0!important;bottom:58px!important;width:min(270px,calc(100vw - 36px))!important;padding:7px!important;border:1px solid #383838!important;border-radius:15px!important;background:#151515!important;box-shadow:0 12px 38px #000b!important}
#atlasCleanEditor #atlasEditPopup[hidden]{display:none!important}
#atlasCleanEditor #atlasEditPopup button{display:block!important;width:100%!important;min-height:46px!important;padding:11px 12px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:#eee!important;text-align:left!important;font:600 14px/1.35 system-ui,sans-serif!important}
#atlasCleanEditor #atlasEditPopup button:active{background:#292929!important}
#atlasCleanEditor #atlasEditTypos{color:#f0a078!important}
#atlasCleanEditor #atlasEditFinish{color:#8fdaa8!important}
#atlasCleanEditor #atlasEditCancel{color:#ffaaa3!important}
body.atlas-clean-editing{overflow:hidden!important}
#atlasEditOpen[hidden]{display:none!important}#atlasEditOpen{display:block!important;width:100%;margin:8px 0 11px;background:#c03939!important;color:white!important;border-radius:12px!important;font-weight:850!important;padding:13px!important}
#atlasNav{overflow-x:auto;flex-wrap:nowrap!important}#atlasNav button{min-width:55px}
@media(min-width:720px){#atlasPlayersPage .ap-summary{max-width:600px}}`;
document.head.appendChild(theme);
let tab='pending', selected=new Set(), query='', playerSearch='';
function goSocial(view){if(view)tab=view;social.classList.add('atlas-visible');document.querySelectorAll('.pg').forEach(p=>{if(p!==social)p.classList.remove('atlas-visible')});
 document.body.classList.remove('atlas-adm-mode');$('atlasHeroTitle').textContent='Players e cenas';$('atlasHeroDesc').textContent='Quem está em cena com você, mensagens que faltam responder e lista de jogadores.';
 const sub=$('atlasSubnav');if(sub){sub.hidden=true;sub.innerHTML=''}nav?.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.area==='scene'));
 try{sessionStorage.setItem('atlasPage','players:atlasPlayersPage')}catch(e){}renderSocial();window.scrollTo({top:0,behavior:'instant'})}
const oldShow=root.appShow;
root.appShow=function(area){if(area==='players'){goSocial();return}social.classList.remove('atlas-visible');return oldShow.apply(this,arguments)};
function appendButton(holder,text,cb,cls='secondary'){const b=document.createElement('button');b.type='button';b.className='ap-btn '+cls;b.textContent=text;b.onclick=cb;holder.appendChild(b);return b}
function renderSocial(){const open=sceneList().filter(c=>!isClosed(c));const pending=open.filter(owing);const online=[...new Set(open.flatMap(activeNames).filter(Boolean).map(normal))].length;
 social.innerHTML=`<button type="button" class="ap-btn secondary" id="apGoHome" style="margin:7px 0 10px">← Voltar ao início das cenas</button><div class="ap-summary"><div class="ap-number"><strong>${allPeople().length}</strong><small>Jogadores</small></div><div class="ap-number"><strong>${online}</strong><small>Em cena</small></div><div class="ap-number"><strong>${pending.reduce((a,c)=>a+arr(c.inbox).filter(m=>!m.done).length,0)}</strong><small>Mensagens pendentes</small></div></div>
 <div class="ap-tabs"><button type="button" data-t="pending" aria-current="${tab==='pending'}">📨 Devo resposta</button><button type="button" data-t="online" aria-current="${tab==='online'}">🎭 Em cena</button><button type="button" data-t="all" aria-current="${tab==='all'}">👥 Jogadores</button><button type="button" data-t="scenes" aria-current="${tab==='scenes'}">📋 Minhas cenas</button><button type="button" data-t="close" aria-current="${tab==='close'}">✓ Encerrar cenas</button></div>
 <div id="atlasSocialBody"></div>`;
 social.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;renderSocial()});$('apGoHome').onclick=()=>root.AtlasSceneEntry?.home?.();
 const body=$('atlasSocialBody');if(tab==='pending')renderPending(body,pending);else if(tab==='online')renderOnline(body,open);else if(tab==='all')renderAll(body);else if(tab==='scenes')renderMyScenes(body,open);else renderClose(body);
}
function renderMyScenes(host,open){
 const box=document.createElement('section');box.className='ap-card';box.innerHTML='<h2>📋 Cenas em que participo</h2><p class="ap-muted">Todas as cenas abertas, com participantes e pendências. Clique para continuar ou vincular alguém à cena.</p>';
 if(!open.length)box.innerHTML+='<p class="ap-muted">Nenhuma cena aberta. Inicie uma cena ou reabra uma antiga.</p>';
 if(root.AtlasBulkArchive){const row=document.createElement('div');row.className='ap-row';appendButton(row,'🧠 Remover tudo e salvar na memória',()=>root.AtlasBulkArchive.original(),'secondary');box.appendChild(row);}
 for(const c of open){const el=document.createElement('div');el.className='ap-item';const waiting=arr(c.inbox).filter(m=>!m.done).length;
 el.innerHTML=`<strong>${safe(c.name)}</strong><div class="ap-muted">${safe(activeNames(c).join(', ')||'Sem participantes vinculados')} · ${waiting?waiting+' pendência(s)':'Sem pendências'}</div>`;
 const row=document.createElement('div');row.className='ap-row';appendButton(row,'Abrir cena',()=>sceneToEditor(c),'');appendButton(row,'Guardar mensagem',()=>{tab='pending';renderSocial();$('apScene').value=c.id},'secondary');appendButton(row,'Participantes',()=>{tab='online';renderSocial()},'secondary');el.appendChild(row);box.appendChild(el)}host.appendChild(box);
}
function renderPending(host,pending){let section=document.createElement('section');section.className='ap-card';section.innerHTML='<h2>📨 Cenas que estou devendo</h2><p class="ap-muted">Cole aqui a mensagem que alguém enviou. Ela fica guardada nesta cena até você responder e copiar a sua cena para o WhatsApp. Tudo fica no backup do RPG.</p>';
 const row=document.createElement('div');row.innerHTML=`<label>Quem enviou?</label><input id="apFrom" list="apNames" placeholder="Ex.: Rafael, Rukasu, Vitor"><datalist id="apNames">${allPeople().map(p=>`<option value="${safe(p.name)}"></option>`).join('')}</datalist><label>Em qual cena?</label><select id="apScene">${sceneList().filter(s=>!isClosed(s)).map(s=>`<option value="${safe(s.id)}">${safe(s.name)}</option>`).join('')}<option value="__new">＋ Nova cena recebida</option></select><label id="apNewLabel" hidden>Nome da nova cena</label><input id="apNewName" hidden placeholder="Ex.: Treino com Rafael"><label>Texto que o player enviou</label><textarea id="apIncoming" placeholder="Cole a mensagem recebida do WhatsApp, sem precisar procurar depois…"></textarea><button type="button" class="ap-btn" id="apSaveMessage">💾 Guardar mensagem e marcar pendente</button><p class="ap-muted" id="apMsg" aria-live="polite"></p>`;
 section.appendChild(row);host.appendChild(section);
 const select=$('apScene'),label=$('apNewLabel'),inp=$('apNewName');if(!sceneList().some(s=>!isClosed(s)))select.value='__new';function switchField(){const x=select.value==='__new';label.hidden=inp.hidden=!x}select.onchange=switchField;switchField();
 $('apSaveMessage').onclick=()=>{const from=clean($('apFrom').value),text=clean($('apIncoming').value);if(!from||!text){$('apMsg').textContent='Preencha o nome e o texto recebido.';return}let s=select.value==='__new'?makeScene(inp.value):scene(select.value);if(!s){$('apMsg').textContent='Selecione uma cena válida.';return}if(!addInbox(s,from,text)){$('apMsg').textContent='Esta mesma mensagem já está guardada.';return}renderSocial()};
 const listing=document.createElement('section');listing.className='ap-card';listing.appendChild(Object.assign(document.createElement('h3'),{textContent:'Mensagens aguardando sua resposta'}));
 let n=0;for(const c of pending){for(const m of arr(c.inbox).filter(x=>!x.done)){n++;const item=document.createElement('div');item.className='ap-item';item.innerHTML=`<strong>${safe(m.fromName)} · ${safe(c.name)}</strong><div class="ap-muted">${safe(date(m.at))}</div><p style="white-space:pre-wrap;overflow-wrap:anywhere">${safe(m.text.slice(0,350))}${m.text.length>350?'…':''}</p>`;const actions=document.createElement('div');actions.className='ap-row';appendButton(actions,'↪ Responder agora',()=>pendingReply(c,m),'');appendButton(actions,'Ver mensagem inteira',()=>{const d=document.createElement('pre');d.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-size:.83rem';d.textContent=m.text;item.insertBefore(d,actions)},'secondary');appendButton(actions,'Marcar resolvida',()=>{if(!confirm('Marcar esta mensagem como respondida?'))return;m.done=true;m.answeredAt=now();save();renderSocial()},'secondary');item.appendChild(actions);listing.appendChild(item)}}if(!n)listing.appendChild(Object.assign(document.createElement('p'),{textContent:'Nenhuma mensagem pendente. Quando alguém mandar uma cena, salve pelo formulário acima.',className:'ap-muted'}));host.appendChild(listing);
}
function renderOnline(host,open){const box=document.createElement('section');box.className='ap-card';box.innerHTML='<h2>🎭 Pessoas em cena comigo</h2><p class="ap-muted">São os participantes vinculados às suas cenas abertas. Isso não consulta o WhatsApp nem mostra presença em tempo real.</p>';
 const list=open.filter(x=>activeNames(x).length);if(!list.length)box.appendChild(Object.assign(document.createElement('p'),{textContent:'Nenhum participante vinculado ainda. Adicione nomes às cenas abaixo ou guarde uma mensagem recebida.',className:'ap-muted'}));
 for(const c of list){const div=document.createElement('div');div.className='ap-item';div.innerHTML=`<strong>${safe(c.name)}</strong><div class="ap-muted">${safe(activeNames(c).join(', '))}</div>${owing(c)?'<span class="ap-danger">Há resposta pendente</span>':'<span class="ap-pill">Cena aberta</span>'}`;const r=document.createElement('div');r.className='ap-row';appendButton(r,'Abrir cena',()=>sceneToEditor(c),'');for(const who of activeNames(c)){if(root.AtlasUnified?.hasPlayer({name:who,nick:who}))appendButton(r,'Ficha de '+who,()=>root.AtlasUnified.openPlayer({name:who,nick:who}),'secondary')}appendButton(r,'Guardar mensagem',()=>{tab='pending';renderSocial();$('apScene').value=c.id},'secondary');div.appendChild(r);box.appendChild(div)}host.appendChild(box);
 const form=document.createElement('section');form.className='ap-card';form.innerHTML=`<h3>Vincular participante a uma cena</h3><label>Cena aberta</label><select id="apAttachScene">${open.map(x=>`<option value="${safe(x.id)}">${safe(x.name)}</option>`).join('')}</select><label>Nome do contato, player ou personagem</label><input id="apAttachName" placeholder="Ex.: Rafael / Rukasu"><button id="apAttach" type="button" class="ap-btn">Adicionar à cena</button><p class="ap-muted">Também reconheço os nomes informados em cenas recebidas e nos campos de vários participantes.</p>`;host.appendChild(form);
 $('apAttach').onclick=()=>{const c=scene($('apAttachScene').value),name=clean($('apAttachName').value);if(!c||!name)return;c.participants=arr(c.participants);if(!c.participants.some(x=>normal(x)===normal(name)))c.participants.push(name);save();renderSocial()};
}
function renderAll(host){const people=allPeople().filter(p=>normal(p.name+' '+p.nick).includes(normal(playerSearch)));const box=document.createElement('section');box.className='ap-card';box.innerHTML='<h2>👥 Jogadores do RPG</h2><p class="ap-muted">Importados das fichas separadas e do cadastro de poderes, com opção de adicionar amigos manualmente. Jogadores em cena aparecem identificados.</p><input id="apPlayerSearch" placeholder="Buscar jogador ou personagem…" value="'+safe(playerSearch)+'">';host.appendChild(box);
 $('apPlayerSearch').oninput=e=>{playerSearch=e.target.value;renderAllItems()};const list=document.createElement('div');list.id='apPeopleList';box.appendChild(list);function renderAllItems(){list.innerHTML='';const people=allPeople().filter(p=>normal(p.name+' '+p.nick).includes(normal(playerSearch)));if(!people.length)list.appendChild(Object.assign(document.createElement('p'),{textContent:'Nenhum jogador encontrado. Importe fichas na aba Fichas ou adicione um amigo abaixo.',className:'ap-muted'}));for(const p of people){let scenes=activeSceneNames(p.name).concat(p.nick&&normal(p.nick)!==normal(p.name)?activeSceneNames(p.nick):[]);scenes=[...new Map(scenes.map(s=>[s.id,s])).values()];const item=document.createElement('div');item.className='ap-item';item.innerHTML=`<strong>${safe(p.name)}</strong>${p.nick&&normal(p.nick)!==normal(p.name)?`<div class="ap-muted">Personagem: ${safe(p.nick)}</div>`:''}<div class="ap-muted">${scenes.length?scenes.length+' cena(s) aberta(s)':'Sem cena aberta'} · ${safe(p.source)}${p.phone4?' · final '+safe(p.phone4):''}</div>${p.note?`<p class="ap-muted">${safe(p.note)}</p>`:''}`;const actions=document.createElement('div');actions.className='ap-row';if(p.manualId)appendButton(actions,'Editar',()=>{const x=getDirectory().find(x=>x.id===p.manualId);if(!x)return;$('apPlayerName').value=x.name||'';$('apPlayerNick').value=x.nick||'';$('apPlayerNote').value=x.note||'';$('apEditId').value=x.id;form.scrollIntoView({behavior:'smooth'})},'secondary');if(root.AtlasUnified?.hasPlayer(p))appendButton(actions,'📋 Ver ficha atualizada',()=>root.AtlasUnified.openPlayer(p),'secondary');appendButton(actions,'Guardar cena recebida',()=>{tab='pending';renderSocial();$('apFrom').value=p.name},'secondary');item.appendChild(actions);list.appendChild(item)}}renderAllItems();
 const form=document.createElement('section');form.className='ap-card';form.innerHTML='<h3>Adicionar ou editar amigo</h3><input id="apEditId" type="hidden"><label>Nome do contato / player</label><input id="apPlayerName" placeholder="Ex.: Rafael"><label>Nick do personagem (opcional)</label><input id="apPlayerNick" placeholder="Ex.: Zhuo Fan"><label>Observação (opcional)</label><input id="apPlayerNote" placeholder="Ex.: Treina comigo em Sadala"><button type="button" id="apAddPlayer" class="ap-btn">Salvar jogador</button>';host.appendChild(form);
 $('apAddPlayer').onclick=()=>{const name=clean($('apPlayerName').value);if(!name)return alert('Escreva um nome.');const id=$('apEditId').value;let p=getDirectory().find(x=>x.id===id);if(!p){p={id:uid('friend')};getDirectory().push(p)}Object.assign(p,{name,nick:clean($('apPlayerNick').value),note:clean($('apPlayerNote').value)});save();renderSocial()};}
function renderClose(host){const open=sceneList().filter(s=>!isClosed(s));const box=document.createElement('section');box.className='ap-card';box.innerHTML='<h2>✓ Encerrar várias cenas</h2><p class="ap-muted">Selecione todas as cenas que já terminaram e encerre de uma vez. As cenas continuam guardadas com o histórico e podem ser reabertas.</p>';
 const top=document.createElement('div');top.className='ap-row';appendButton(top,'Selecionar abertas',()=>{selected=new Set(open.map(s=>s.id));renderSocial()},'secondary');appendButton(top,'Desmarcar',()=>{selected.clear();renderSocial()},'secondary');box.appendChild(top);
 if(!open.length)box.appendChild(Object.assign(document.createElement('p'),{textContent:'Nenhuma cena aberta.',className:'ap-muted'}));for(const s of open){const line=document.createElement('label');line.className='ap-check';const check=document.createElement('input');check.type='checkbox';check.checked=selected.has(s.id);check.onchange=()=>{if(check.checked)selected.add(s.id);else selected.delete(s.id)};const text=document.createElement('span');text.textContent=s.name+' · '+activeNames(s).join(', ')+(owing(s)?' ⚠ Tem resposta pendente':'');line.append(check,text);box.appendChild(line)}
 const btn=appendButton(box,'Encerrar cenas selecionadas',()=>{const toClose=open.filter(s=>selected.has(s.id));if(!toClose.length)return alert('Selecione pelo menos uma cena.');if(!confirm('Encerrar '+toClose.length+' cena(s)? O histórico será mantido e você poderá reabrir depois.'))return;for(const s of toClose)closedStatus(s,true);selected.clear();save();root.drawScenes?.();renderSocial()},'danger');btn.style.width='100%';host.appendChild(box);
 const closed=sceneList().filter(isClosed);if(closed.length){const sec=document.createElement('section');sec.className='ap-card';sec.innerHTML='<h3>Cenas encerradas (mantidas no histórico)</h3>';for(const s of closed){const row=document.createElement('div');row.className='ap-item';row.appendChild(Object.assign(document.createElement('strong'),{textContent:s.name}));const r=document.createElement('div');r.className='ap-row';appendButton(r,'Reabrir',()=>{closedStatus(s,false);save();renderSocial()},'secondary');row.appendChild(r);sec.appendChild(row)}host.appendChild(sec)}}
// ---- Editor isolado de cenas, sem alterar o molde ou o gerador IA. ----
const editor=document.createElement('section');editor.id='atlasCleanEditor';editor.hidden=true;
editor.innerHTML=`<div id="atlasEditText" role="textbox" aria-label="Texto completo da cena" aria-multiline="true" contenteditable="true" spellcheck="true" data-placeholder="Escreva sua cena…"></div><div class="ae-menu-wrap"><button id="atlasEditMenu" type="button" aria-label="Abrir opções de edição" aria-expanded="false">•••</button><div id="atlasEditPopup" hidden><button id="atlasEditTypos" type="button">Adicionar erros ortográficos</button><button id="atlasEditFinish" type="button">Salvar e sair</button><button id="atlasEditCancel" type="button">Sair sem salvar</button></div></div><span id="atlasEditSaveStatus" hidden></span><span id="atlasEditWhere" hidden></span><span id="atlasEditFeedback" hidden></span>`;
page.appendChild(editor);
let editing=null, debounce=null, generation=null, lastCursor=0;
const out=$('out'), go=$('go'), editText=$('atlasEditText'), status=$('atlasEditSaveStatus');
function draftList(s){return s.atlasDrafts=arr(s.atlasDrafts)}
function draftById(s,id){return draftList(s).find(x=>x.id===id)}
function saveDraft(s,d,text){if(!s||!d)return;d.text=String(text||'');d.updatedAt=now();s.atlasLatestDraftId=d.id;s.atlasLastDraft=d.text;save()}
function currentSource(s){const f=s?.atlasFlow;return f?.turns?.length?{turnIndex:f.turns.length-1,text:String(f.turns[f.turns.length-1].output||'')}:null}
function recordText(s,txt,nonce){if(!s||!txt||txt==='…'||txt==='...')return;let target=draftById(s,nonce);if(!target){target={id:nonce||uid('draft'),createdAt:now(),text:'',turnIndex:null,logIndex:null};draftList(s).push(target);while(s.atlasDrafts.length>12)s.atlasDrafts.shift()}saveDraft(s,target,txt)}
function draftForEdit(s,requestedTurn){if(requestedTurn!==undefined&&requestedTurn!==null&&s.atlasFlow?.turns?.[requestedTurn]){
 const t=s.atlasFlow.turns[requestedTurn];let d=draftList(s).find(x=>x.turnIndex===requestedTurn);if(!d){d={id:uid('turn'),turnIndex:requestedTurn,createdAt:now(),text:String(t.output||'')};draftList(s).push(d)}return d}
 const f=currentSource(s),draft=draftById(s,s.atlasLatestDraftId);if(f){let d=draftList(s).find(x=>x.turnIndex===f.turnIndex);if(!d){d={id:uid('turn'),turnIndex:f.turnIndex,createdAt:now(),text:f.text};draftList(s).push(d)}return d}
 if(draft)return draft;
 const visible=clean(out?.textContent);if(visible&&visible!=='…'){const d={id:uid('draft'),createdAt:now(),text:visible};draftList(s).push(d);return d}
 return null;
}
function editorValue(){return String(editText.innerText||'').replace(/\r/g,'')}\nfunction setEditorValue(v){editText.innerText=String(v||'')}\nfunction persistEditor(){if(!editing)return false;const value=editorValue();const s=scene(editing.sceneId),d=s&&draftById(s,editing.id);if(!s||!d){status.textContent='Cena não encontrada. Não foi possível salvar.';return false}
 saveDraft(s,d,value);if(d.turnIndex!==undefined&&d.turnIndex!==null&&s.atlasFlow?.turns?.[d.turnIndex]){s.atlasFlow.turns[d.turnIndex].output=value}
 if(s.id===S.act&&out&&(d.turnIndex===null||d.turnIndex===s.atlasFlow?.turns?.length-1)){out.textContent=value;root.cnt?.()}
 save();const confirmed=verifiedDraft(s,d);status.textContent=confirmed?'✓ Alterações salvas automaticamente · '+date(now()):'⚠ Não foi possível gravar no Chrome. Faça backup e libere espaço antes de sair.';status.style.color=confirmed?'#22724b':'#b13232';return confirmed}
function updateEditCount(){const count=$('atlasEditCount');if(!count||typeof root.sceneAmount!=='function')return;const limit=root.limV(),n=root.sceneAmount(editText.value);count.textContent=root.sceneCountLabel(editText.value);count.style.color=n>0&&!root.sceneTargetMet(n,limit,root.sceneUnit())?'#b13232':''}
function schedule(){updateEditCount();status.textContent='Salvando alterações…';if(debounce)clearTimeout(debounce);debounce=setTimeout(()=>{persistEditor();debounce=null},280)}
function openCleanEditor(turnIndex){const s=current();if(!s){alert('Selecione uma cena para editar.');return}const d=draftForEdit(s,turnIndex);if(!d){alert('Gere uma cena primeiro ou abra uma parte do histórico.');return}
 if(debounce){clearTimeout(debounce);debounce=null;persistEditor()}
 editing={sceneId:s.id,id:d.id,originalText:String(d.text||'')};root.AtlasSceneEntry?.openEditor();page.classList.add('atlas-editing-scene');document.body.classList.add('atlas-clean-editing');editor.hidden=false;
 setEditorValue(d.text||'');window.scrollTo({top:0,behavior:'instant'});editText.focus();save();}
function leaveCleanEditor(cancel=false){if(!editing)return;if(debounce){clearTimeout(debounce);debounce=null}if(cancel){const s=scene(editing.sceneId),d=s&&draftById(s,editing.id);if(s&&d){saveDraft(s,d,editing.originalText);if(d.turnIndex!==undefined&&d.turnIndex!==null&&s.atlasFlow?.turns?.[d.turnIndex])s.atlasFlow.turns[d.turnIndex].output=editing.originalText;if(s.id===S.act&&out)out.textContent=editing.originalText;save()}}else if(!persistEditor()){alert('Não foi possível salvar a cena. Ela continua aberta para você tentar novamente.');return}page.classList.remove('atlas-editing-scene');document.body.classList.remove('atlas-clean-editing');editor.hidden=true;editing=null;root.AtlasSceneEntry?.openEditor();root.AtlasSceneFlow?.render?.();}
const editMenu=$('atlasEditMenu'),editPopup=$('atlasEditPopup');
editMenu.onclick=()=>{const open=editPopup.hidden;editPopup.hidden=!open;editMenu.setAttribute('aria-expanded',String(open))};
document.addEventListener('click',e=>{if(editPopup&&!editPopup.hidden&&!e.target.closest('.ae-menu-wrap')){editPopup.hidden=true;editMenu.setAttribute('aria-expanded','false')}});
$('atlasEditFinish').onclick=()=>{editPopup.hidden=true;leaveCleanEditor(false)};
$('atlasEditCancel').onclick=()=>{editPopup.hidden=true;leaveCleanEditor(true)};
function addIntentionalTypos(){
 const parts=editorValue().split(/(\\n\\s*\\n)/),letters='abcdefghijklmnopqrstuvwxyz';
 let changed=0;
 for(let i=0;i<parts.length;i+=2){
  let p=parts[i];if(!p||!p.trim())continue;
  const words=[...p.matchAll(/[A-Za-zÀ-ÿ]{4,}/g)];
  if(words.length){const w=words[Math.floor(Math.random()*words.length)],word=w[0];const pos=1+Math.floor(Math.random()*Math.max(1,word.length-1));const letter=letters[Math.floor(Math.random()*letters.length)];const at=w.index+pos;p=p.slice(0,at)+letter+p.slice(at);changed++}
  const commas=[...p.matchAll(/,/g)];if(commas.length){const c=commas[Math.floor(Math.random()*commas.length)];p=p.slice(0,c.index)+p.slice(c.index+1)}
  parts[i]=p;
 }
 if(!changed){alert('Não encontrei parágrafos com palavras suficientes para aplicar os erros.');return}
 setEditorValue(parts.join(''));schedule();editPopup.hidden=true;editMenu.setAttribute('aria-expanded','false');
}
$('atlasEditTypos').onclick=()=>{if(confirm('Adicionar uma letra aleatória em cada parágrafo e remover uma vírgula de cada parágrafo que tiver vírgula?'))addIntentionalTypos()};
editText.addEventListener('input',()=>{if(debounce)clearTimeout(debounce);debounce=setTimeout(()=>{if(editing)persistEditor();debounce=null},320)});
async function clip(text){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true}}catch(e){}try{const tmp=document.createElement('textarea');tmp.value=text;tmp.style.cssText='position:fixed;left:-9999px;top:-9999px';document.body.appendChild(tmp);tmp.focus();tmp.select();const ok=document.execCommand('copy');tmp.remove();return !!ok}catch(e){return false}}
function confirmCopy(s,d){d.copiedAt=now();s.lastCopiedAt=d.copiedAt;
 if(d.logIndex===undefined||d.logIndex===null||!s.log?.[d.logIndex]){s.log=arr(s.log);d.logIndex=s.log.length;s.log.push('Minha cena ('+date(now())+'): '+d.text.replace(/\s+/g,' ').slice(0,210))}
 else s.log[d.logIndex]='Minha cena ('+date(now())+'): '+d.text.replace(/\s+/g,' ').slice(0,210);
 if(s.replyingMessageId){let msg=arr(s.inbox).find(m=>m.id===s.replyingMessageId);if(msg){msg.done=true;msg.answeredAt=now();msg.answerDraftId=d.id}delete s.replyingMessageId}
 save();root.drawScenes?.();}
// Capture generated text as a per-scene draft even when the user forgets to press Save.
if(go){go.addEventListener('click',()=>{const s=current();if(!s)return;generation={sceneId:s.id,id:uid('auto'),startedAt:now()};},true)}
if(out){const observer=new MutationObserver(()=>{const g=generation;if(!g)return;const s=scene(g.sceneId);if(!s||S.act!==g.sceneId)return;const txt=out.textContent||'';if(!txt.trim()||txt.trim()==='…')return;clearTimeout(g.timer);g.timer=setTimeout(()=>{if(s.id===S.act)recordText(s,txt,g.id)},220)});observer.observe(out,{childList:true,characterData:true,subtree:true});}
// Replace the old copy button behaviour: copying must save the full text.
const legacyCopy=$('cp');if(legacyCopy){legacyCopy.addEventListener('click',async e=>{e.preventDefault();e.stopImmediatePropagation();const s=current();if(!s)return;let d=draftForEdit(s),txt=clean(out.textContent);if(!txt||txt==='…')txt=d?.text||'';if(!txt)return;if(!d){d={id:uid('draft'),text:txt,createdAt:now()};draftList(s).push(d)}saveDraft(s,d,txt);if(await clip(txt)){confirmCopy(s,d);$('msg').textContent='Texto completo copiado e salvo.'}else $('msg').textContent='Cena salva. Copie manualmente do campo.'},true)}
// Hide the old Copy/Save pair in favor of a dedicated clean editing page.
const editOpen=document.createElement('button');editOpen.type='button';editOpen.id='atlasEditOpen';editOpen.textContent='✏️ Editar cena antes de enviar';editOpen.className='sec';out?.insertAdjacentElement('afterend',editOpen);editOpen.onclick=()=>openCleanEditor();
function updateEditButton(){const s=current();const has=s&&(draftForEdit(s)||out&&clean(out.textContent).length>2&&out.textContent!=='…');editOpen.hidden=!has}
// Prevent updateEditButton from creating drafts in every UI refresh: just inspect.
function showEditButton(){
 const s=current();const latest=s&&((s.atlasFlow?.turns||[]).length||arr(s.atlasDrafts).length||clean(out?.textContent).length>4);
 const flowSlot=$('afDescription');
 if(s?.atlasFlow&&flowSlot){if(editOpen.previousElementSibling!==flowSlot)flowSlot.insertAdjacentElement('afterend',editOpen)}
 else if(out&&editOpen.previousElementSibling!==out)out.insertAdjacentElement('afterend',editOpen);
 const hide=!latest||page.classList.contains('atlas-scene-home');if(editOpen.hidden!==hide)editOpen.hidden=hide;
}
const attr=new MutationObserver(()=>{showEditButton();applyHistoryEdits()});attr.observe(page,{attributes:true,attributeFilter:['class']});
if(out){const o2=new MutationObserver(showEditButton);o2.observe(out,{childList:true,characterData:true,subtree:true})}
const flowActive=$('afActive');if(flowActive){const fo=new MutationObserver(showEditButton);fo.observe(flowActive,{childList:true,attributes:true,subtree:true,attributeFilter:['hidden','style']})}
const history=$('afTurns');function applyHistoryEdits(){if(!history)return;history.querySelectorAll('.af-turn').forEach((item,i)=>{if(item.querySelector('[data-atlas-edit]'))return;const b=document.createElement('button');b.type='button';b.dataset.atlasEdit='1';b.textContent='✏️ Editar esta parte';b.onclick=()=>openCleanEditor(i);item.appendChild(b)})}
if(history){
 const ob=new MutationObserver(applyHistoryEdits);ob.observe(history,{childList:true,subtree:false});
 history.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||b.dataset.atlasEdit||!b.textContent.includes('Copiar esta parte'))return;
  e.preventDefault();e.stopImmediatePropagation();const item=b.closest('.af-turn');const i=[...history.querySelectorAll('.af-turn')].indexOf(item);const s=current();if(!s||i<0)return;
  const d=draftForEdit(s,i);if(!d)return;saveDraft(s,d,d.text);if(await clip(d.text)){confirmCopy(s,d);const m=$('msg');if(m)m.textContent='Parte completa copiada e salva.'}
 },true);
}
const previousDraw=root.drawScenes;if(typeof previousDraw==='function')root.drawScenes=function(){let r=previousDraw.apply(this,arguments);showEditButton();return r};
// Extra actions on the scene selector home: pending shortcut and bulk scene closing.
const entrance=$('atlasSceneEntrance');if(entrance){
 const panel=document.createElement('section');panel.id='atlasSocialLauncher';
 panel.innerHTML='<div class="ap-launch-title">👥 Social <span>Cenas e jogadores</span></div><div class="ap-launch-grid"><button data-open="online" type="button">🟢 Em cena</button><button data-open="pending" type="button">📨 Devo resposta</button><button data-open="scenes" type="button">📋 Minhas cenas</button><button data-open="all" type="button">👤 Jogadores</button></div>';
 entrance.insertAdjacentElement('afterend',panel);
 panel.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>goSocial(b.dataset.open));
 const css=document.createElement('style');css.textContent=`#atlasSocialLauncher{background:var(--card,#fff);border:1px solid var(--bd,#d2ded1);padding:13px;border-radius:17px;margin:14px 0 3px;box-shadow:0 2px 12px #152c2110}#atlasSocialLauncher .ap-launch-title{display:flex;justify-content:space-between;gap:7px;font-weight:850;font-size:.96rem;margin-bottom:10px;color:var(--tx,#1c4834)}#atlasSocialLauncher .ap-launch-title span{font-size:.71rem;color:var(--mu,#60796a);font-weight:600}#atlasSocialLauncher .ap-launch-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#atlasSocialLauncher .ap-launch-grid button{min-height:46px;border:1px solid var(--bd,#d5dfd2);background:var(--soft,#edf4ec);color:var(--tx,#173b2b);border-radius:12px;font-weight:800;font-size:.78rem;padding:9px 5px}#atlasSocialLauncher .ap-launch-grid button:active{opacity:.7}#p0:not(.atlas-scene-home) #atlasSocialLauncher,#atlasSceneEntrance:has(#asChoices[hidden]) + #atlasSocialLauncher{display:none!important}`;document.head.appendChild(css);
}

// Atalho no início da cena: nome do remetente da primeira mensagem, quando conhecido.
const receivedStart=$('asReceivedCreate'),receivedSource=$('asReceivedSource');
if(receivedStart&&receivedSource){
 const label=document.createElement('label');label.htmlFor='atlasReceivedWho';label.textContent='Nome de quem mandou (para a lista de pendentes)';
 const who=document.createElement('input');who.id='atlasReceivedWho';who.placeholder='Ex.: Rafael, Rukasu, Vitor';
 receivedSource.insertAdjacentElement('afterend',label);label.insertAdjacentElement('afterend',who);
 receivedStart.addEventListener('click',()=>{
  const from=clean(who.value),text=clean($('asReceivedText')?.value);if(!from||!text)return;
  const previous=new Set(sceneList().map(s=>s.id));
  setTimeout(()=>{const s=current();if(!s||previous.has(s.id)||!s.atlasFlow||s.atlasFlow.kind!=='recebida')return;
   if(addInbox(s,from,text)){s.replyingMessageId=s.inbox[s.inbox.length-1].id;save()}
   who.value='';
  },0);
 },true);
}

root.AtlasPlayers={refresh:renderSocial,getPeople:allPeople,open:(view)=>goSocial(view),addInbox,reply:pendingReply,openEdit:openCleanEditor,closeMany:ids=>{for(const id of ids){const c=scene(id);if(c)closedStatus(c,true)}save();renderSocial()}};
window.addEventListener('pagehide',()=>{if(editing)persistEditor()});
showEditButton();
})(window);
