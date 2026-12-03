(function archiveModule(){
'use strict';
const RPG='rpgS',BETA='atlas3dBeta1',array=x=>Array.isArray(x)?x:[],parse=(s,f)=>s==null?f:JSON.parse(s),clone=x=>JSON.parse(JSON.stringify(x)),clean=x=>typeof x==='string'?x.trim():'';
function read(k,f){return parse(localStorage.getItem(k),f)}
function char(s,id){return array(s.chars).find(c=>c.id===id)}
function idOf(x){return String(x?.id??'')}
function archived(c){return new Set(array(c?.atlasSceneArchive).map(x=>String(x.id)))}
function snapshot(id){
 let state=read(RPG,{}),c=char(state,id),beta=read(BETA,{created:[],scenes:{}}),original=c?(state.iso?array(c.dt?.scenes):state.ch===id?array(state.scenes):[]):[];
 if(!c)throw Error('O personagem não existe no ATLAS original. Crie ou selecione uma ficha real antes de arquivar.');
 const past=archived(c),map=new Map();for(let s of [...original,...array(beta.created).filter(s=>s.hero===id)]){if(idOf(s)&&!past.has(idOf(s)))map.set(idOf(s),{scene:clone(s),beta:clone(beta.scenes?.[id+'::'+idOf(s)]||{})})}
 return{state,c,beta,rows:[...map.values()]};
}
function textRows(s,b){
 let rows=[];const add=(label,v)=>{v=clean(v);if(v&&!rows.some(x=>x.text===v))rows.push({label,text:v})};
 for(let x of array(s.log))add('Registro',typeof x==='string'?x:x?.text);
 for(let x of array(s.inbox))add(x.done?'Recebida respondida':'Recebida / pendente',x.text);
 for(let x of array(s.atlasFlow?.turns)){add('Narração recebida',x.input);add('Resposta gerada (não confirma resultado)',x.output)}
 for(let x of array(s.atlasDrafts))add(x.copiedAt?'Resposta copiada':'Rascunho não confirmado',x.text);
 add('Narração no editor',s.scenePrefs?.nar);for(let x of array(s.scenePrefs?.mp?.rows))add('Narração no editor',x.t);
 add('Narração pendente',s.atlasFlow?.draft?.input);add('Intenção não confirmada',s.atlasFlow?.draft?.idea);add('Intenção não confirmada',s.scenePrefs?.idea);
 add('Recebida na beta',b.received);add('Intenção beta não confirmada',b.idea);for(let x of array(b.history))add('Rascunho beta não confirmado',x.text);add('Rascunho beta não confirmado',b.output);
 return rows;
}
function summary(s,b){let rows=textRows(s,b),confirmed=rows.filter(x=>['Registro','Recebida respondida','Resposta copiada'].includes(x.label)),received=rows.filter(x=>x.label.includes('Recebida')||x.label.includes('Narração'));let list=confirmed.length?confirmed:received;let text=list.slice(-2).map(x=>x.label+': '+x.text.replace(/\s+/g,' ').slice(0,145)).join(' | ');return (text||'Sem registro confirmado; consulte o arquivo completo.')+(rows.some(x=>/não confirm|pendente/i.test(x.label))?' [Há material não confirmado.]':'')}
function archive(id){
 const before=localStorage.getItem(RPG),bb=localStorage.getItem(BETA),{state,c,beta,rows}=snapshot(id);if(!rows.length)return {count:0,name:c.name};
 const now=Date.now(),ids=new Set(rows.map(x=>idOf(x.scene)));c.mem=array(c.mem);c.atlasSceneArchive=array(c.atlasSceneArchive);
 for(let row of rows){let s=row.scene,b=row.beta;let f=summary(s,b),n=clean(s.name)||'Cena sem nome',id=idOf(s);c.atlasSceneArchive.push({id,n,t:s.type||'Cena',at:now,scene:s,beta:b});c.mem.push({n,t:s.type||'Cena',f,archiveId:id,at:now})}
 if(state.iso){c.dt=c.dt||{};c.dt.scenes=array(c.dt.scenes).filter(s=>!ids.has(idOf(s)));if(ids.has(String(c.dt.act)))c.dt.act=null}
 else if(state.ch===id){state.scenes=array(state.scenes).filter(s=>!ids.has(idOf(s)));if(ids.has(String(state.act)))state.act=null}
 state.atlasArchiveRevision=String(now)+'-'+id;
 // Archive and removal share a single atomic localStorage write. No mutation of any other character.
 if(localStorage.getItem(RPG)!==before||localStorage.getItem(BETA)!==bb)throw Error('Os dados mudaram durante a operação. Atualize e tente novamente.');
 localStorage.setItem(RPG,JSON.stringify(state));
 // A beta cleanup failure is safe: archived IDs are permanently hidden in both interfaces.
 let betaWarning=false;try{beta.created=array(beta.created).filter(s=>s.hero!==id||!ids.has(idOf(s)));if(beta.scenes)for(let sid of ids)delete beta.scenes[id+'::'+sid];localStorage.setItem(BETA,JSON.stringify(beta))}catch{betaWarning=true}
 return{count:rows.length,name:c.name,betaWarning};
}
function confirmArchive(id){try{let {c,rows}=snapshot(id);if(!rows.length){alert('Nenhuma cena para arquivar de '+c.name+'.');return null}if(!confirm('Arquivar e remover TODAS as '+rows.length+' cenas de '+c.name+'?\\n\\nInclui abertas, encerradas, pendentes e criadas na beta. O histórico completo e os resumos serão guardados na memória deste personagem. Fichas, atributos, missões e outros personagens não serão apagados.'))return null;return archive(id)}catch(e){alert('Não foi possível arquivar. Nenhuma cena foi removida pelo procedimento: '+e.message);return null}}
function original(){try{const c=window.cc?.();if(!c?.id)return alert('Selecione um personagem.');if(window.sv2?.()===false)return alert('Não foi possível salvar os dados atuais. Nenhuma cena removida.');const r=confirmArchive(c.id);if(r?.count){alert(r.count+' cena(s) arquivada(s) na memória de '+r.name+'.'+(r.betaWarning?' A limpeza dos rascunhos da beta não terminou, mas o arquivo está seguro.':''));location.reload()}}catch(e){alert('Não foi possível arquivar: '+e.message)}}
function memory(host,c){let list=array(c?.atlasSceneArchive);let det=document.createElement('details');det.style.cssText='margin:12px 0;padding:10px;border:1px solid var(--bd,#34515b);border-radius:10px';let sum=document.createElement('summary');sum.textContent='📚 Arquivo completo de cenas ('+list.length+')';det.append(sum);
 let hint=document.createElement('p');hint.textContent='Histórico integral preservado. Rascunhos não são fatos confirmados. Compactar os resumos não apaga este arquivo.';hint.style.fontSize='.8rem';det.append(hint);
 let exportBtn=document.createElement('button');exportBtn.type='button';exportBtn.textContent='Baixar arquivo de cenas (JSON)';exportBtn.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({character:c.name,scenes:list},null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=u;a.download='atlas-memorias-'+String(c.name||'personagem').replace(/[^a-zA-Z0-9_-]/g,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};det.append(exportBtn);
 for(let item of list.slice().reverse()){let d=document.createElement('details'),s=document.createElement('summary');s.textContent=item.n+' · '+new Date(item.at).toLocaleDateString('pt-BR');d.append(s);d.addEventListener('toggle',()=>{if(!d.open||d.dataset.loaded)return;d.dataset.loaded='1';let p=document.createElement('pre');p.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.85rem';p.textContent=textRows(item.scene||{},item.beta||{}).map(x=>x.label+':\\n'+x.text).join('\\n\\n')||'Sem texto registrado.';d.append(p)});det.append(d)}host.append(det);
}
window.AtlasBulkArchive={original,confirmArchive,memory,archived,summary};
window.addEventListener('storage',e=>{if(e.key!==RPG||!e.newValue)return;try{let a=parse(e.oldValue,{}),b=parse(e.newValue,{});if(b.atlasArchiveRevision&&a.atlasArchiveRevision!==b.atlasArchiveRevision){location.reload()}}catch{}});
})();