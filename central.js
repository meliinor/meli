/* ATLAS v45 · Central única de fichas, biblioteca de jogadores e PDL manual.
   Usa os dados legados do RPG e o texto decorado do Leitor Oficial; sem servidor extra. */
(function(root){
'use strict';
const F=root.AtlasFichas,$=id=>document.getElementById(id);
if(!F||!$('atlasNav')||!$('chr')||!$('pFichas')||!root.appShow)return;
const clean=x=>String(x??'').trim();
const norm=x=>clean(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const esc=x=>clean(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=x=>{const s=clean(x).match(/\d[\d.,]*/);if(!s)return 0;const t=s[0].replace(/\./g,'').replace(',','.');return Number(t)||0};
const fmt=x=>Math.round(x).toLocaleString('pt-BR');
const main=document.querySelector('main');const page=document.createElement('section');page.className='pg';page.id='atlasUnifiedPage';
main.appendChild(page);
page.innerHTML=`<div class="au-top"><small>ATLAS · FICHAS</small><h2>Central de Fichas</h2><p>Seu personagem, outros jogadores, importações e evolução. Tudo em um lugar só, com o molde oficial.</p></div>
<nav class="au-tabs" aria-label="Ferramentas da Central de Fichas">
<button data-tab="mine" type="button">♛ Minha ficha</button><button data-tab="players" type="button">👥 Fichas dos players</button><button data-tab="reader" type="button">✂ Leitor avançado</button><button data-tab="level" type="button">↗ Level & PDL</button><button data-tab="arsenal" type="button">⚔ Arsenal</button><button data-tab="race" type="button">⚡ Raça</button><button data-tab="new" type="button">＋ Personagem</button>
</nav><div class="au-pane" id="auMine"><div class="au-card" id="auMineQuick"></div><section id="auOwnCard" class="au-card"></section></div>
<div class="au-pane" id="auPlayers"><div id="auPlayersContents"></div></div>
<div class="au-pane" id="auReader"><div class="au-card"><h3>Atualizar fichas sem perder o histórico</h3><p>Cole uma ou várias fichas. O leitor identifica o personagem e atualiza o cadastro, preservando até seis versões anteriores. Nenhum poder é cadastrado na ADM automaticamente.</p></div><div class="au-embed" id="auReaderSlot"></div></div>
<div class="au-pane" id="auLevel"><div id="auPdlBox" class="au-card"></div><div class="au-card" id="auLevelCard"><h3>Calculadora de level e XP</h3><p>Ao aplicar o level, a ficha decorada completa também será atualizada.</p></div><div class="au-card" id="auLevelResult"></div></div>
<div class="au-pane" id="auArsenal"></div><div class="au-pane" id="auRace"></div><div class="au-pane" id="auNew"></div>`;
const panes={mine:$('auMine'),players:$('auPlayers'),reader:$('auReader'),level:$('auLevel'),arsenal:$('auArsenal'),race:$('auRace'),new:$('auNew')};
// Move the original, functional controls rather than duplicating their state or formulae.
const legacyEditor=document.createElement('details');legacyEditor.id='auLegacyEditor';
legacyEditor.innerHTML='<summary style="cursor:pointer;font-weight:850;padding:8px 0">⚙ Ajustes avançados e personalidade (editor antigo)</summary><p class="au-note">Para substituir ou editar a ficha inteira, use o editor principal acima. Este painel mantém opções específicas e registros antigos sem perder recursos.</p>';
legacyEditor.appendChild($('chr'));$('auOwnCard').appendChild(legacyEditor);
const calculator=$('p4')?.querySelector('section.card');if(calculator)$('auLevelCard').appendChild(calculator);
const reader=$('pFichas');reader.classList.remove('pg');$('auReaderSlot').appendChild(reader);
for(const [id,host] of [['p13',panes.arsenal],['p15',panes.race],['p7',panes.new]]){const node=$(id);if(node){node.classList.remove('pg','on');node.classList.add('au-embedded');host.appendChild(node)}}
// The original "Herói" entry is now the central Fichas entry, not a second copy.
const nav=$('atlasNav');const legacyHero=nav.querySelector('[data-area="hero"]');if(legacyHero)legacyHero.hidden=true;
const fileNav=nav.querySelector('[data-area="fichas"]');if(fileNav)fileNav.innerHTML='<span class="nav-icon">📋</span><span>Fichas</span>';
const style=document.createElement('style');style.id='atlasUnified45CSS';style.textContent=`
#atlasUnifiedPage{display:none;margin:0 auto 95px;max-width:940px}
#atlasUnifiedPage.atlas-visible{display:block!important}
body:has(#atlasUnifiedPage.atlas-visible) #atlasHero{display:none!important}
#atlasUnifiedPage *{box-sizing:border-box}
#atlasUnifiedPage .au-top{padding:14px 2px 3px}#atlasUnifiedPage .au-top small{font-weight:900;letter-spacing:.14em;color:#33845c;font-size:.65rem}
#atlasUnifiedPage .au-top h2{margin:5px 0;font-size:1.65rem}#atlasUnifiedPage .au-top p{margin:0;color:var(--mu,#708073);font-size:.84rem;line-height:1.5}
#atlasUnifiedPage .au-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin;padding:12px 1px 10px;position:relative}
#atlasUnifiedPage .au-tabs button{flex:0 0 auto;background:var(--soft,#edf3ed);color:var(--tx,#1c3c2c);border:1px solid var(--bd,#cdd9ce);border-radius:999px;padding:10px 12px;font-weight:800;font-size:.79rem;min-height:43px}
#atlasUnifiedPage .au-tabs button.active{background:#205f44;color:white;border-color:#205f44}
#atlasUnifiedPage .au-pane[hidden]{display:none!important}
#atlasUnifiedPage .au-card{padding:14px;margin:9px 0 14px;border:1px solid var(--bd,#d2dcd2);border-radius:17px;background:var(--card,#fff);box-shadow:0 4px 18px #2244330b}
#atlasUnifiedPage .au-card h3{font-size:1.03rem;margin:0 0 9px}#atlasUnifiedPage .au-card p{font-size:.82rem;color:var(--mu,#627466);line-height:1.5}
#atlasUnifiedPage .au-card label{display:block;font-weight:800;font-size:.78rem;margin:10px 0 5px;color:var(--tx,#263c2d)}
#atlasUnifiedPage .au-card input,#atlasUnifiedPage .au-card select,#atlasUnifiedPage .au-card textarea{width:100%;min-height:43px;padding:9px;font-size:1rem;border:1px solid var(--bd,#cbd8cc);border-radius:10px;background:var(--card,#fff);color:var(--tx,#1d3224)}
#atlasUnifiedPage .au-row{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0}#atlasUnifiedPage .au-row>*{flex:1 1 135px}
#atlasUnifiedPage button.au-btn{border:0;border-radius:11px;background:#1e6a4e;color:white;font-weight:800;padding:11px;min-height:44px;font-size:.85rem}
#atlasUnifiedPage button.au-btn.alt{background:var(--soft,#edf3ed);color:var(--tx,#274335);border:1px solid var(--bd,#cad5ce)}
#atlasUnifiedPage button.au-btn.warn{background:#934848}
#atlasUnifiedPage .au-status{font-size:.78rem;font-weight:750;color:#336e54;margin:7px 0}
#atlasUnifiedPage .au-statgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}
#atlasUnifiedPage .au-statgrid div{background:var(--soft,#eef3ee);border:1px solid var(--bd,#d1ddcf);border-radius:11px;padding:10px}#atlasUnifiedPage .au-statgrid strong{display:block;font-size:1.1rem}#atlasUnifiedPage .au-statgrid small{color:var(--mu,#697c6d);font-size:.7rem}
#atlasUnifiedPage .au-player{border-top:1px solid var(--bd,#ddd);padding:12px 0}#atlasUnifiedPage .au-player strong{font-size:.97rem}#atlasUnifiedPage .au-player small{display:block;color:var(--mu,#708273);margin:3px 0;font-size:.75rem}
#atlasUnifiedPage .au-sheet{white-space:pre-wrap;overflow-wrap:anywhere;max-height:390px;overflow:auto;line-height:1.32;border:1px dashed var(--bd,#ccc);border-radius:12px;padding:12px;background:var(--soft,#f6f8f5);font-size:.78rem}
#atlasUnifiedPage .au-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#atlasUnifiedPage #pFichas{display:block!important;max-width:none!important;margin:0!important;padding:0!important}
#atlasUnifiedPage .au-embedded{display:block!important;padding-bottom:10px!important}
#atlasUnifiedPage #chr{border:0!important;background:transparent!important;padding:0!important}
#atlasUnifiedPage #auLevelCard .card{border:0!important;box-shadow:none!important;padding:3px!important}
#atlasUnifiedPage .au-note{font-size:.76rem;color:var(--mu,#63786c);line-height:1.45}
#atlasUnifiedPage .au-card pre{overflow-x:auto;white-space:pre-wrap;overflow-wrap:anywhere}
#atlasNav [data-area="hero"][hidden]{display:none!important}
@media(max-width:420px){#atlasUnifiedPage .au-statgrid{grid-template-columns:repeat(2,1fr)}#atlasUnifiedPage .au-two{grid-template-columns:1fr}}
`;document.head.appendChild(style);
let tab='mine',search='',focusPlayer='';
function char(){return root.cc?.()||root.S?.chars?.[0]||null}
function save(){try{root.sv2?.();const raw=localStorage.getItem('rpgS');if(!raw)return false;const saved=JSON.parse(raw);const c=char(),found=(saved.chars||[]).find(x=>x.id===c?.id);return !!found&&JSON.stringify(found.atlasPdl||null)===JSON.stringify(c?.atlasPdl||null)}catch(e){console.error('PDL save:',e);return false}}
function getSheetEntries(){return F.getEntries?.()||[]}
function playerMatch(p){const targets=[p?.name,p?.nick,p?.contact,p?.phone4].map(norm).filter(Boolean);
 const data=getSheetEntries().filter(x=>{let f=x.parsed||F.parse(x.output||x.original);return [f.character,f.player,f.senderName,f.sender4,f.identifier].some(k=>targets.includes(norm(k)))});
 data.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));return data[0]||null;
}
function entriesForPlayers(){const entries=getSheetEntries(),uniq=new Map();for(const item of entries){const p=item.parsed||F.parse(item.output||item.original);const key=norm(p.character)||norm(p.identifier);if(!key)continue;
 const old=uniq.get(key);if(!old||(item.updatedAt||0)>(old.updatedAt||0))uniq.set(key,item)}return [...uniq.values()].sort((a,b)=>clean(a.parsed.character).localeCompare(clean(b.parsed.character),'pt-BR'))}
function getStatusLine(p){const level=p.fields.level||'?',rank=p.fields.rank||'?',hp=p.stats.hp||'?',ki=p.stats.ki||'?';return `Level ${level} · Rank ${rank} · HP ${hp} · Ki ${ki}`}
function createBtn(label,fn,alt=false){const b=document.createElement('button');b.type='button';b.className='au-btn'+(alt?' alt':'');b.textContent=label;b.onclick=fn;return b}
function changeTab(name){tab=panes[name]?name:'mine';for(const [k,el] of Object.entries(panes)){el.hidden=k!==tab}
 page.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',String(b.dataset.tab===tab))});
 if(tab==='mine')renderMine();if(tab==='players')renderPlayers();if(tab==='reader'){F.renderReader?.();const box=$('afRaw');if(box&&pendingInput){box.value=pendingInput;pendingInput=''}}if(tab==='level'){renderPdl();renderLevelPreview()}
 if(tab==='arsenal')root.drawItens?.();if(tab==='race')root.drawRc?.();if(tab==='new')root.drawNew?.();
}
let pendingInput='';
page.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
function open(tabName='mine'){root.appShow('scene','p0'); // reset body state and close any old editor
 document.querySelectorAll('.pg').forEach(p=>p.classList.remove('atlas-visible'));page.classList.add('atlas-visible');document.body.classList.remove('atlas-adm-mode');
 const title=$('atlasHeroTitle'),desc=$('atlasHeroDesc');if(title)title.textContent='Central de Fichas';if(desc)desc.textContent='Ficha oficial, jogadores, level, PDL e importações.';
 const sub=$('atlasSubnav');if(sub){sub.hidden=true;sub.innerHTML=''}nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.area==='fichas'));
 try{sessionStorage.setItem('atlasPage','fichas:atlasUnifiedPage')}catch(e){}
 changeTab(tabName);window.scrollTo({top:0,behavior:'instant'});
}
// Route old links to this hub, so there aren't three competing places for sheets.
const before=root.appShow;root.appShow=function(area,pg){
 if(area==='fichas')return open(tab==='reader'?'reader':'mine');
 if(area==='hero')return open(pg==='p13'?'arsenal':pg==='p15'?'race':pg==='p7'?'new':'mine');
 if(area==='growth'&&pg==='p4')return open('level');
 page.classList.remove('atlas-visible');return before.apply(this,arguments);
};
function fullOwn(){const c=char();return c?F.formatCharacter(c):F.template}
function renderMine(){const c=char(),box=$('auMineQuick');if(!c){box.innerHTML='<p>Crie um personagem para começar.</p>';return}
 root.drawChar?.();const content=(/Ficha do RPG/i.test(c.ficha||'')?c.ficha:fullOwn()),p=F.parse(content);box.innerHTML=`<h3>♛ ${esc(c.name)} · Ficha oficial</h3><p>Este é o texto decorado completo usado no WhatsApp. Alterações no level, XP ou PDL continuam neste mesmo molde.</p><div class="au-statgrid"><div><strong>${esc(p.fields.level||c.lv||0)}</strong><small>Level</small></div><div><strong>${fmt(Number(c.atlasPdl?.earned||0)-Number(c.atlasPdl?.spent||0))}</strong><small>PDL disponível registrado</small></div></div><div class="au-row" id="auMineActions"></div><details><summary>Prévia do molde completo, sem remover enfeites</summary><pre class="au-sheet" id="auMinePreview"></pre></details><p id="auMineMessage" class="au-status" aria-live="polite"></p>`;
 $('auMinePreview').textContent=content;const actions=$('auMineActions');actions.append(createBtn('📋 Copiar ficha completa',()=>copyText(c.ficha||fullOwn(),$('auMineMessage'))),createBtn('↗ Adicionar / distribuir PDL',()=>changeTab('level'),true),createBtn('✂ Atualizar ficha inteira',()=>root.AtlasSheetHub?.focus?root.AtlasSheetHub.focus():changeTab('reader'),true));
 if(c.atlasSheetHistory?.length)actions.append(createBtn('↩ Recuperar ficha anterior',()=>{if(!confirm('Restaurar sua ficha anterior? A versão atual ficará no histórico.'))return;const old=c.atlasSheetHistory.shift();c.atlasSheetHistory.unshift({text:c.ficha,at:Date.now()});c.ficha=old.text;const p=F.parse(c.ficha);c.lv=number(p.fields.level);c.xp=number(clean(p.fields.xp).split('/')[0]);root.S.lv=c.lv;root.S.xp=c.xp;save();renderMine()},true));
 // The legacy character pane is the actual editor; rendered before the decorated preview.
}
function renderPlayers(){const box=$('auPlayersContents'),list=entriesForPlayers(),c=char(),own=norm(c?.name||'');
 box.innerHTML=`<div class="au-card"><h3>👥 Fichas dos jogadores</h3><p>Estas são fichas salvas no Leitor Oficial. Você pode ver os atributos antes da luta e atualizar a ficha do mesmo personagem sempre que ele evoluir.</p><label>Buscar jogador, contato ou personagem</label><input id="auPlayerSearch" placeholder="Ex.: Rafael, Kai, Rynx…" value="${esc(search)}"><div class="au-row" id="auPlayerTools"></div><div id="auPlayerList"></div><p class="au-note">Informações de combate são a última ficha importada, não status em tempo real. As fichas anteriores ficam recuperáveis no Leitor Oficial.</p></div>`;
 $('auPlayerTools').append(createBtn('＋ Colar fichas completas',()=>root.AtlasSheetHub?.focus?root.AtlasSheetHub.focus():changeTab('reader'),false),createBtn('🟢 Players em cena',()=>root.AtlasPlayers?.open('online'),true));
 $('auPlayerSearch').oninput=e=>{search=e.target.value;renderPlayerList()};
 renderPlayerList();
 function renderPlayerList(){const host=$('auPlayerList');if(!host)return;host.innerHTML='';let items=entriesForPlayers().filter(x=>{const p=x.parsed||F.parse(x.output);return norm([p.character,p.player,p.senderName,p.identifier].join(' ')).includes(norm(search))});
 const missing=(root.AtlasPlayers?.getPeople?.()||[]).filter(p=>!playerMatch(p)&&norm([p.name,p.nick,p.contact].join(' ')).includes(norm(search)));
 if(!items.length&&!missing.length){host.innerHTML='<p>Nenhuma ficha encontrada. Importe fichas na opção “Importar / atualizar”.</p>';return}
 for(const sheet of items){const p=sheet.parsed||F.parse(sheet.output),item=document.createElement('article');item.className='au-player';
 const ownLabel=norm(p.character)===own?' · Meu personagem':'';
 item.innerHTML=`<strong>${esc(p.character||'Personagem sem nome')}${ownLabel}</strong><small>${esc(p.senderName||p.player||p.identifier||'Contato não informado')}</small><small>${esc(getStatusLine(p))} · ${sheet.versions?.length||0} versões anteriores</small>`;
 const actions=document.createElement('div');actions.className='au-row';actions.append(createBtn('📋 Ver ficha completa',()=>openEntry(sheet)),createBtn('↻ Atualizar ficha',()=>{if(root.AtlasSheetHub?.edit)return root.AtlasSheetHub.edit(sheet.output);pendingInput=sheet.output;changeTab('reader');$('afRaw').value=sheet.output;window.scrollTo(0,0)},true));item.append(actions);host.append(item)
 }
 for(const p of missing){const item=document.createElement('article');item.className='au-player';item.innerHTML=`<strong>${esc(p.nick||p.name)}</strong><small>${esc(p.name||'Sem nome')} · Ficha ainda não importada</small>`;
 const actions=document.createElement('div');actions.className='au-row';actions.append(createBtn('＋ Vincular ficha oficial',()=>{if(root.AtlasSheetHub?.focus)return root.AtlasSheetHub.focus();pendingInput='';changeTab('reader');window.scrollTo(0,0)},true));item.append(actions);host.append(item)}
 }
}
function openEntry(sheet){if(!sheet)return;const p=sheet.parsed||F.parse(sheet.output),host=$('auPlayersContents');
 changeTab('players');host.innerHTML=`<div class="au-card"><div class="au-row" id="auOneBack"></div><h3>📋 ${esc(p.character||'Ficha sem nome')}</h3><p>${esc(p.senderName||p.player||p.identifier||'Sem contato')} · ${esc(getStatusLine(p))}</p><div class="au-statgrid"><div><strong>${esc(p.stats.speed||'?')}</strong><small>Velocidade</small></div><div><strong>${esc(p.stats.physicalDamage||'?')}</strong><small>Dano físico</small></div><div><strong>${esc(p.stats.physicalDefense||'?')}</strong><small>Defesa física</small></div><div><strong>${esc(p.stats.kiDefense||'?')}</strong><small>Defesa de Ki</small></div></div><p class="au-note">Habilidade personalizada: ${esc(p.ability.name||'Não informada')}</p><pre class="au-sheet" id="auOneSheet"></pre><div class="au-row" id="auOneActions"></div><p class="au-status" id="auOneMessage" role="status"></p></div>`;
 $('auOneSheet').textContent=sheet.output;
 $('auOneBack').append(createBtn('← Voltar à lista',renderPlayers,true));
 if(norm(p.character)===norm(char()?.name||''))$('auOneActions').append(createBtn('✓ Usar como minha ficha',()=>replaceOwn(sheet),true));
 $('auOneActions').append(createBtn('📋 Copiar ficha',()=>copyText(sheet.output,$('auOneMessage'))),createBtn('↻ Substituir por ficha atualizada',()=>{if(root.AtlasSheetHub?.edit)return root.AtlasSheetHub.edit(sheet.output);pendingInput=sheet.output;changeTab('reader');$('afRaw').value=sheet.output},true),createBtn('🖨 PDF / Imprimir',()=>printSheet(sheet.output),true));
}
async function copyText(content,feedback){try{await navigator.clipboard.writeText(content);if(feedback)feedback.textContent='✓ Ficha completa copiada.'}catch(e){if(feedback)feedback.textContent='Não foi possível copiar automaticamente. Selecione o texto na ficha acima.'}}
function printSheet(raw){const paper=$('afPrint');if(!paper)return alert('Impressão indisponível.');paper.textContent=raw;window.print()}
function openPlayer(p){const found=playerMatch(p);open('players');if(found)openEntry(found);else{search=clean(p?.nick||p?.name||'');renderPlayers();alert('Ainda não há ficha completa vinculada a este player. Importe a ficha pelo Leitor Oficial.') }}
function replaceOwn(sheet){const c=char();if(!c||!sheet)return;const p=sheet.parsed||F.parse(sheet.output);if(norm(p.character)!==norm(c.name))return;
 if(!confirm('Aplicar esta ficha importada ao seu personagem? A ficha atual ficará guardada no histórico para recuperação.'))return;
 c.atlasSheetHistory=Array.isArray(c.atlasSheetHistory)?c.atlasSheetHistory:[];c.atlasSheetHistory.unshift({text:c.ficha,at:Date.now()});c.atlasSheetHistory=c.atlasSheetHistory.slice(0,5);
 c.ficha=sheet.output;c.lv=number(p.fields.level);c.xp=number(clean(p.fields.xp).split('/')[0]);
 c.fx=c.fx||{};const fields={hp:'hp',ki:'ki',vel:'speed',df:'physicalDamage',dk:'kiDamage',ef:'physicalDefense',ek:'kiDefense'};
 for(const [key,field] of Object.entries(fields)){const n=number(p.stats[field]);if(n||p.stats[field]==='0')c.fx[key]=String(n)}
 if(p.fields.race)c.fx.raca=p.fields.race;if(p.fields.title)c.fx.titulo=p.fields.title;
 root.S.lv=c.lv;root.S.xp=c.xp;
 if($('cl'))$('cl').value=c.lv;if($('cx'))$('cx').value=c.xp;
 if(!save()){alert('Falha ao salvar a ficha. Baixe um backup e confira o armazenamento.');return}
 root.drawChar?.();open('mine');
}
function pdlData(c){if(!c.atlasPdl||typeof c.atlasPdl!=='object')c.atlasPdl={earned:0,spent:0,history:[]};c.atlasPdl.history=Array.isArray(c.atlasPdl.history)?c.atlasPdl.history:[];return c.atlasPdl}
const ATTRS=[['vel','Velocidade','speed'],['ki','Ki','ki'],['df','Dano físico','physicalDamage'],['dk','Dano de Ki','kiDamage'],['ef','Defesa física','physicalDefense'],['ek','Defesa de Ki','kiDefense'],['hp','HP','hp']];
function attrValue(c,key,field){const direct=clean(c.fx?.[key]);if(direct)return number(direct);const p=F.parse(fullOwn());return number(p.stats[field])}
function renderPdl(){const box=$('auPdlBox'),c=char();if(!c)return;
 const d=pdlData(c),available=Math.max(0,Number(d.earned||0)-Number(d.spent||0));box.innerHTML=`<h3>💠 Distribuição manual de PDL · ${esc(c.name)}</h3><p>Registre os PDL que você realmente ganhou e depois distribua. Cada PDL aplicado soma 1 ponto ao atributo escolhido; a ficha oficial é atualizada.</p>
 <div class="au-statgrid"><div><strong>${fmt(available)}</strong><small>PDL disponível</small></div><div><strong>${fmt(d.spent)}</strong><small>PDL distribuído</small></div></div>
 <div class="au-two"><div><label>PDL que você recebeu</label><input id="auEarn" type="number" inputmode="numeric" min="1" step="1" placeholder="Ex.: 500"></div><div><label>Motivo (opcional)</label><input id="auReason" placeholder="Ex.: 4 levels, treino, evento"></div></div>
 <button id="auEarnBtn" class="au-btn" type="button">＋ Registrar PDL ganho</button>
 <div class="au-two"><div><label>Atributo para distribuir</label><select id="auStat">${ATTRS.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('')}</select></div><div><label>Quantos PDL adicionar?</label><input id="auSpend" type="number" inputmode="numeric" min="1" step="1" placeholder="Ex.: 500"></div></div>
 <button id="auSpendBtn" class="au-btn" type="button">✓ Somar no atributo e atualizar ficha</button>
 <p id="auPdlMsg" class="au-status" role="status"></p><details><summary>Histórico de PDL (${d.history.length})</summary><div id="auPdlHistory"></div></details><div class="au-row" id="auPdlMore"></div>`;
 $('auPdlHistory').textContent=d.history.slice(-15).reverse().map(x=>new Date(x.at).toLocaleDateString('pt-BR')+' · '+x.type+' · '+fmt(x.amount)+' PDL'+(x.target?' → '+x.target:'')+(x.reason?' · '+x.reason:'')).join('\n')||'Nenhuma operação.';
 $('auPdlMore').append(createBtn('📋 Ver minha ficha completa',()=>open('mine'),true));
 $('auEarnBtn').onclick=()=>{const n=Number($('auEarn').value);if(!Number.isSafeInteger(n)||n<=0||n>1e9){$('auPdlMsg').textContent='Informe uma quantidade inteira e positiva.';return}d.earned+=n;d.history.push({type:'Ganho',amount:n,reason:clean($('auReason').value),at:Date.now()});if(save())renderPdl();else $('auPdlMsg').textContent='Não foi possível salvar no Chrome.'};
 $('auSpendBtn').onclick=()=>{const n=Number($('auSpend').value),available=Number(d.earned||0)-Number(d.spent||0),k=$('auStat').value,a=ATTRS.find(x=>x[0]===k);
 if(!Number.isSafeInteger(n)||n<=0||n>available){$('auPdlMsg').textContent='Quantidade inválida ou maior que o PDL disponível.';return}
 if(!a)return;const old=attrValue(c,a[0],a[2]);if(!Number.isFinite(old)||old<0)return;const newer=old+n;
 c.fx=c.fx||{};c.fx[a[0]]=String(newer);
 const key=a[2],source=F.parse(c.ficha||'').template==='dragon-rpg-v1'?c.ficha:F.formatCharacter(c);
 c.ficha=F.apply(source,{[key]:String(newer)});
 d.spent+=n;d.history.push({type:'Distribuição',amount:n,target:a[1],before:old,after:newer,at:Date.now()});
 if(!save()){$('auPdlMsg').textContent='Falha ao salvar! Confira o backup antes de continuar.';return}
 root.drawChar?.();renderPdl();const msg=$('auPdlMsg');if(msg)msg.textContent='✓ +'+fmt(n)+' em '+a[1]+' ('+fmt(old)+' → '+fmt(newer)+'). Ficha oficial atualizada. Copie em Minha ficha.';
 };
}
function renderLevelPreview(){const box=$('auLevelResult');const c=char();if(!c)return;box.innerHTML='<h3>Ficha após evoluir</h3><p>Ao clicar em Aplicar na ficha, volte a Minha ficha para copiar a versão completa com os enfeites. O ganho de PDL só é registrado quando você o informar.</p><div class="au-row" id="auLevelActions"></div>'; 
 $('auLevelActions').append(createBtn('📋 Ver ficha completa',()=>open('mine')),createBtn('＋ Registrar PDL',()=>{$('auEarn')?.focus();$('auEarn')?.scrollIntoView({behavior:'smooth',block:'center'})},true));}
// The original level calculator remains functional and uses the single source c.ficha.
$('ca')?.addEventListener('click',()=>{setTimeout(()=>{renderPdl();renderLevelPreview();},0)});
// If someone imports/edits a ficha, refresh views when the tab is opened.
root.addEventListener('atlas-fichas-updated',()=>{if(page.classList.contains('atlas-visible')&&tab==='players')renderPlayers()});
root.AtlasUnified={open,openPlayer,hasPlayer:p=>!!playerMatch(p),getPlayers:entriesForPlayers,renderMine,renderPdl};
// Initialize once, without clearing or migrating stored files.
// The old reader is lazy; initialize it only on first opening.
})(window);
