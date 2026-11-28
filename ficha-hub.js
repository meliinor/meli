(function AtlasSheetHub105(){
(function(root){
'use strict';
if(root.AtlasSheetHub||!root.AtlasFichas||!root.AtlasUnified)return;
const F=root.AtlasFichas,$=id=>document.getElementById(id),page=$('atlasUnifiedPage');if(!page)return;
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const num=x=>{const m=String(x||'').match(/\d[\d.,]*/);return m?Number(m[0].replace(/\./g,'').replace(',','.'))||0:0};
const escapeHtml=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=root.S?.chars||[];
const style=document.createElement('style');style.textContent=`
#atlasSheetOne{background:var(--card,#fff);color:var(--tx,#183c2d);border:1px solid var(--bd,#d0dfd2);border-radius:20px;padding:17px;margin:14px 0;box-shadow:0 7px 22px #183a2110}
#atlasSheetOne h3{font-size:1.22rem;line-height:1.3;margin:0 0 7px}
#atlasSheetOne p{color:var(--mu,#587164);font-size:.85rem;line-height:1.5;margin:6px 0 12px}
#atlasSheetOne label{display:block;font-size:.8rem;font-weight:800;margin:13px 0 6px}
#atlasSheetOne textarea,#atlasSheetOne select{display:block;width:100%;background:var(--card,#fff);color:var(--tx,#1b3a2c);border:1px solid var(--bd,#bfcfbe);border-radius:12px;padding:11px;box-sizing:border-box;font:inherit}
#atlasSheetOne textarea{font-size:.83rem;line-height:1.45;min-height:280px;resize:vertical;white-space:pre-wrap}
#atlasSheetOne .aso-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
#atlasSheetOne .aso-actions button,#atlasSheetOne .aso-tools button{border:1px solid var(--bd,#bdd7bf);border-radius:11px;min-height:44px;padding:11px;background:var(--soft,#edf5ef);color:var(--tx,#1c5238);font-weight:800;font-size:.81rem}
#atlasSheetOne button.aso-main{background:#166b4d;color:white;border-color:#166b4d;font-size:.92rem;grid-column:1/-1;min-height:50px}
#atlasSheetOne #asoMsg{margin:8px 0;font-weight:750;font-size:.84rem;white-space:pre-wrap}
#atlasSheetOne .aso-tools{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px}
#atlasSheetOne .aso-tools button{flex:1 1 120px}
#atlasSheetOne .aso-mono{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.78rem;background:var(--soft,#edf4ee);padding:10px;border-radius:9px;max-height:170px;overflow:auto}
#atlasSheetOne .aso-hint{background:var(--soft,#f1f6f1);border-radius:11px;padding:10px;font-size:.78rem;color:var(--mu,#54715f);line-height:1.4}
@media(max-width:370px){#atlasSheetOne .aso-actions{grid-template-columns:1fr}}
`;
document.head.appendChild(style);
const panel=document.createElement('section');panel.id='atlasSheetOne';panel.innerHTML=`
<h3>📋 Toda a ficha num só lugar</h3>
<p><strong>Não precisa mudar campo por campo.</strong> Cole uma ficha oficial inteira para cadastrar ou atualizar automaticamente pelo Nome do PP. Pode colar várias fichas de uma vez.</p>
<label for="asoPick">Ficha salva para abrir e editar</label>
<select id="asoPick" aria-label="Escolher ficha salva"></select>
<div class="aso-actions"><button type="button" id="asoLoad">↻ Carregar ficha escolhida</button><button type="button" id="asoModel">＋ Molde oficial vazio</button></div>
<label for="asoRaw">Ficha completa (edite qualquer linha, item, técnica ou atributo)</label>
<textarea id="asoRaw" spellcheck="false" placeholder="Cole aqui a ficha do RPG completa, com Nome do PP, Level, XP, Status, itens, técnicas e habilidades…"></textarea>
<div class="aso-actions">
<button type="button" id="asoApply" class="aso-main">✓ Atualizar todas as fichas coladas</button>
<button type="button" id="asoCopy">📋 Copiar texto completo</button>
<button type="button" id="asoUndo">↩ Desfazer última alteração da ficha ativa</button>
</div>
<p class="aso-hint">O ATLAS preserva o molde e os enfeites. Personagens do RPG com o mesmo nome recebem a atualização de status, level e XP; outros players são atualizados na biblioteca. PDL conquistados, cenas e inventário de combate não são zerados.</p>
<p id="asoMsg" role="status" aria-live="polite"></p>
<details><summary>Ver o que será reconhecido antes de salvar</summary><pre class="aso-mono" id="asoDetails"></pre></details>
<div class="aso-tools" id="asoShortcuts">
<button type="button" data-aso-tab="mine">Minha ficha</button>
<button type="button" data-aso-tab="players">Fichas dos players</button>
<button type="button" data-aso-tab="level">Level e PDL</button>
<button type="button" data-aso-tab="arsenal">Itens e poderes</button>
<button type="button" data-aso-tab="race">Raça e transformações</button>
<button type="button" data-aso-tab="new">Personagens</button>
</div>`;
const header=page.querySelector('.au-top');if(header)header.insertAdjacentElement('afterend',panel);else page.prepend(panel);
const pick=$('asoPick'),raw=$('asoRaw'),msg=$('asoMsg'),details=$('asoDetails');
function err(e){const text=String(e?.message||e||'Falha desconhecida');msg.textContent='⚠ '+text;msg.style.color='#a7302a';root.AtlasRepairCenter?.report?.(text,{source:'Central de Fichas'})}
function success(text){msg.textContent='✓ '+text;msg.style.color='var(--tx,#1f6f4d)'}
function getOwn(){return (root.S?.chars||[]).find(c=>c.id===root.S?.ch)||root.cc?.()||root.S?.chars?.[0]||null}
function options(){
 const prior=pick.value,chars=root.S?.chars||[],entries=F.getEntries?.()||[];
 pick.replaceChildren();
 const label=document.createElement('option');label.value='';label.textContent='Escolha uma ficha salva…';pick.appendChild(label);
 for(const c of chars){const op=document.createElement('option');op.value='char:'+c.id;op.textContent=(c.id===getOwn()?.id?'★ ':'')+c.name+' · meu personagem';pick.appendChild(op)}
 for(let i=0;i<entries.length;i++){const entry=entries[i],p=entry.parsed||F.parse(entry.output||entry.original);if(!p.character)continue;const op=document.createElement('option');op.value='lib:'+i;op.textContent=p.character+' · biblioteca'+(p.player?' · '+p.player:'');pick.appendChild(op)}
 if([...pick.options].some(o=>o.value===prior))pick.value=prior;
 else if(getOwn())pick.value='char:'+getOwn().id;
}
function getChosen(){
 const v=pick.value||'';
 if(v.startsWith('char:')){const c=(root.S?.chars||[]).find(x=>x.id===v.slice(5));return c?{text:/Ficha do RPG/i.test(c.ficha||'')?c.ficha:F.formatCharacter(c),name:c.name}:null}
 if(v.startsWith('lib:')){const e=F.getEntries?.()[Number(v.slice(4))];return e?{text:e.output||e.original,name:e.parsed?.character}:null}
 return null;
}
function load(){const c=getChosen();if(!c)return err('Escolha uma ficha da lista.');raw.value=c.text;details.textContent='Ficha carregada: '+c.name+'. Você pode editar todas as seções e salvar de uma vez.';success('Ficha de '+c.name+' carregada para edição.')}
function reflect(){
 const text=raw.value.trim();
 if(!text){details.textContent='Cole uma ficha completa para ver os nomes reconhecidos.';return}
 try{const parts=F.split(text);details.textContent=parts.map((x,i)=>{const p=F.parse(x);return (i+1)+'. '+(p.character||'SEM NOME')+' · '+(p.template==='dragon-rpg-v1'?'molde oficial reconhecido':'molde diferente')+' · Lv '+(p.fields.level||'?')+' · XP '+(p.fields.xp||'?')+' · Ki '+(p.stats.ki||'?')}).join('\n')||'Nenhuma ficha completa reconhecida.'}
 catch(e){details.textContent='Não consegui interpretar a prévia: '+String(e?.message||e)}
}
function updateCharacter(c,p,source){
 if(c.ficha!==source){
  c.atlasSheetHistory=Array.isArray(c.atlasSheetHistory)?c.atlasSheetHistory:[];
  c.atlasSheetHistory.unshift({text:c.ficha||'',at:Date.now(),snapshot:{lv:c.lv,xp:c.xp,fx:structuredCopy(c.fx||{}),player:c.player,zenis:c.zenis,cust:structuredCopy(c.cust||{})}});
  c.atlasSheetHistory=c.atlasSheetHistory.slice(0,6);
 }
 c.ficha=source;c.fx=c.fx||{};
 const l=p.fields.level,x=p.fields.xp;if(String(l||'').trim())c.lv=num(l);if(String(x||'').trim())c.xp=num(String(x).split('/')[0]);
 const map={hp:'hp',ki:'ki',speed:'vel',physicalDamage:'df',kiDamage:'dk',physicalDefense:'ef',kiDefense:'ek'};
 for(const [sheetKey,field] of Object.entries(map)){
  const original=String(p.stats[sheetKey]||'').trim();if(!original)continue;const n=num(original);if(!Number.isFinite(n))continue;c.fx[field]=String(n);
  if(sheetKey==='ki'||sheetKey==='hp'){const cap=original.split('/');const ceiling=cap.length>1?num(cap[1]):n;c.fx[sheetKey==='ki'?'kim':'hpm']=String(ceiling||n)}
 }
 const meta={race:'raca',age:'idade',height:'altura',appearance:'aparencia',sex:'sexo',title:'titulo'};
 for(const [src,dst] of Object.entries(meta))if(p.fields[src])c.fx[dst]=p.fields[src];
 if(p.player)c.player=p.player;
 if(p.fields.zenis)c.zenis=p.fields.zenis;
 if(p.ability?.name||p.ability?.description){c.cust=c.cust||{name:'',text:'',ups:[]};if(p.ability.name)c.cust.name=p.ability.name;if(p.ability.description)c.cust.text=p.ability.description}
 c.atlasSheetSections=structuredCopy(p.sections||{});
 // Não destruir sk/PDL/itens de combate: o texto integral c.ficha passa a ser a fonte canônica.
}
function structuredCopy(v){return JSON.parse(JSON.stringify(v))}
function apply(){
 const input=raw.value.trim();if(!input)return err('Cole pelo menos uma ficha completa.');
 try{
  const parsed=F.split(input).map(s=>({raw:s,p:F.parse(s)}));
  if(!parsed.length)return err('Não encontrei uma ficha completa no texto.');
  const result=F.importText(input);
  let updatedChars=0,ambiguities=0,unchanged=0;
  const backups=new Map();
  const active=getOwn(),all=root.S?.chars||[];
  for(const {raw:sheet,p:sheetInfo} of parsed){
   if(sheetInfo.template!=='dragon-rpg-v1'||!sheetInfo.character)continue;
   const matches=all.filter(c=>norm(c.name)===norm(sheetInfo.character));
   const match=matches.length===1?matches[0]:(matches.length>1?matches.find(c=>c.id===active?.id):null);
   if(matches.length>1&&!match){ambiguities++;continue}
   if(!match)continue;
   if(!backups.has(match.id))backups.set(match.id,structuredCopy(match));
   if(match.ficha===sheet&&match.fx&&Object.keys(match.fx).length){unchanged++;continue}
   updateCharacter(match,sheetInfo,sheet);
   updatedChars++;
   if(match.id===active?.id){
    root.S.lv=match.lv;root.S.xp=match.xp;
    if($('cl'))$('cl').value=match.lv;
    if($('cx'))$('cx').value=match.xp;
   }
  }
  if(updatedChars){
   const saved=root.sv2?.();
   if(saved===false)throw new Error('A biblioteca foi atualizada, mas não consegui salvar os atributos no RPG. Confira o armazenamento.');
   root.drawChar?.();
   root.dispatchEvent(new Event('atlas-state-changed'));
  }
  options();reflect();
  success(result.added+' ficha(s) nova(s), '+result.updated+' substituída(s), '+result.identical+' já igual(is). '+updatedChars+' personagem(ns) do RPG sincronizado(s).'+(unchanged?' '+unchanged+' já atualizado(s).':'')+(ambiguities?' '+ambiguities+' nome(s) repetido(s) exigem identificação.':'')+(result.rejected.length?' Não importadas: '+result.rejected.join(' · '):''));
 }catch(e){err(e)}
}
$('asoLoad').onclick=load;
$('asoModel').onclick=()=>{raw.value=F.template;reflect();success('Molde oficial aberto. Preencha o Nome do PP e cole a ficha completa quando quiser atualizar.')};
$('asoApply').onclick=apply;
$('asoCopy').onclick=async()=>{try{if(!raw.value.trim())throw new Error('Não há ficha para copiar.');await navigator.clipboard.writeText(raw.value);success('Texto completo copiado.')}catch(e){err(e)}};
$('asoUndo').onclick=()=>{
 const c=getOwn();if(!c?.atlasSheetHistory?.length)return err('Não existe versão anterior da ficha ativa.');
 if(!confirm('Restaurar a ficha anterior de '+c.name+'? A versão atual também ficará no histórico.'))return;
 try{
  const last=c.atlasSheetHistory.shift(),current={text:c.ficha,at:Date.now(),snapshot:{lv:c.lv,xp:c.xp,fx:structuredCopy(c.fx||{}),player:c.player,zenis:c.zenis,cust:structuredCopy(c.cust||{})}};
  const h=c.atlasSheetHistory.slice(0,5);c.atlasSheetHistory=[current,...h];
  const p=F.parse(last.text);
  if(last.snapshot){
   c.ficha=last.text;c.lv=last.snapshot.lv;c.xp=last.snapshot.xp;c.fx=last.snapshot.fx;c.player=last.snapshot.player;c.zenis=last.snapshot.zenis;c.cust=last.snapshot.cust;
  }else updateCharacter(c,p,last.text);
  root.S.lv=c.lv;root.S.xp=c.xp;
  if($('cl'))$('cl').value=c.lv;
  if($('cx'))$('cx').value=c.xp;
  if(root.sv2?.()===false)throw new Error('Falha ao salvar versão restaurada.');
  F.importText(last.text);raw.value=last.text;reflect();options();root.drawChar?.();success('Versão anterior restaurada para '+c.name+'.');
 }catch(e){err(e)}
};
raw.addEventListener('input',()=>reflect());
panel.querySelectorAll('[data-aso-tab]').forEach(b=>b.onclick=()=>root.AtlasUnified?.open?.(b.dataset.asoTab));
pick.addEventListener('change',()=>{msg.textContent='';});
root.addEventListener('atlas-fichas-updated',()=>options());
options();
raw.value=getChosen()?.text||F.template;reflect();
function focus(){panel.scrollIntoView({behavior:'smooth',block:'start'});raw.focus()}
function edit(text){if(text!==undefined){raw.value=String(text);reflect()}focus()}
root.AtlasSheetHub={load,apply,refresh:options,preview:reflect,focus,edit,panel};
})(window);
})();
