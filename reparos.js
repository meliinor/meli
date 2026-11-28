(function AtlasRepairModule(){
(function(root){
'use strict';
if(root.AtlasRepairCenter||!document.body)return;
const $=id=>document.getElementById(id);
const VERSION='1.0.4';
const SAFE=/AIza[0-9A-Za-z_-]{15,}|(?:x-goog-api-key|api[_ -]?key|chave(?:\s+api)?|token)\s*[:=]\s*\S+/gi;
const clean=value=>String(value==null?'':value).replace(SAFE,'[credencial oculta]').replace(/\s+/g,' ').trim().slice(0,700);
const html=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[x]));
const styles=document.createElement('style');
styles.textContent=`
#atlasRepairOverlay[hidden],#atlasRepairToast[hidden]{display:none!important}
#atlasRepairOverlay{position:fixed;inset:0;z-index:999997;background:#f5f6f2;color:#20352c;overflow:auto;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);box-sizing:border-box;font-family:system-ui,-apple-system,Arial,sans-serif}
#atlasRepairOverlay *{box-sizing:border-box}
#atlasRepairOverlay .ar-wrap{width:min(100%,650px);margin:0 auto;padding:24px 18px 90px}
#atlasRepairOverlay .ar-top{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:19px}
#atlasRepairOverlay .ar-eyebrow{font-size:.73rem;text-transform:uppercase;letter-spacing:.14em;color:#785e60;font-weight:850}
#atlasRepairOverlay .ar-close{background:#fff;border:1px solid #d9d6d2;color:#263a30;padding:10px 13px;border-radius:11px;font-weight:800;min-height:42px}
#atlasRepairOverlay .ar-error{background:#fff1f0;border:1px solid #e89a93;border-left:5px solid #d3302b;border-radius:17px;padding:19px 17px;margin-bottom:15px}
#atlasRepairOverlay .ar-error h2{color:#ae241f;font-size:1.35rem;margin:0 0 9px;line-height:1.2}
#atlasRepairOverlay .ar-error p{color:#78312b;font-size:.9rem;line-height:1.5;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
#atlasRepairOverlay .ar-card{background:#fff;border:1px solid #dde4dc;border-radius:17px;margin:13px 0;padding:18px}
#atlasRepairOverlay .ar-card h3{margin:0 0 10px;color:#234633;font-size:1.02rem}
#atlasRepairOverlay .ar-card p,#atlasRepairOverlay .ar-card li{font-size:.88rem;line-height:1.55;color:#4d6256}
#atlasRepairOverlay .ar-card ol{padding-left:22px;margin:8px 0 0}
#atlasRepairOverlay button.ar-primary{background:#136c50;color:#fff;border:0;border-radius:12px;width:100%;font-weight:850;font-size:.94rem;padding:14px;min-height:49px;margin:7px 0}
#atlasRepairOverlay button.ar-secondary{background:#edf4ee;color:#18523c;border:1px solid #bcd3c1;border-radius:12px;width:100%;font-weight:800;padding:13px;min-height:45px;margin:5px 0}
#atlasRepairOverlay .ar-meta{color:#6c796f;font-size:.74rem}
#atlasRepairToast{position:fixed;z-index:999998;top:max(9px,env(safe-area-inset-top,0px));left:10px;right:10px;max-width:660px;margin:auto;background:#ba2924;border:1px solid #8d1e1b;color:#fff;box-shadow:0 8px 25px #5a110f70;padding:13px 15px;border-radius:13px;font:800 .88rem/1.45 system-ui,-apple-system,Arial,sans-serif;overflow-wrap:anywhere}
#atlasRepairOverlay button:focus-visible{outline:3px solid #ce812b;outline-offset:2px}
:root[data-theme="dark"] #atlasRepairOverlay{background:#101e1a;color:#e8eee8}
:root[data-theme="dark"] #atlasRepairOverlay .ar-card{background:#1b3027;border-color:#395146}
:root[data-theme="dark"] #atlasRepairOverlay .ar-card h3{color:#dbf3e2}
:root[data-theme="dark"] #atlasRepairOverlay .ar-card p,:root[data-theme="dark"] #atlasRepairOverlay .ar-card li{color:#bdd0c3}
:root[data-theme="dark"] #atlasRepairOverlay .ar-error{background:#422321;border-color:#a74c45}
:root[data-theme="dark"] #atlasRepairOverlay .ar-error h2{color:#ffb4ae}
:root[data-theme="dark"] #atlasRepairOverlay .ar-error p{color:#f6d7d4}
@media(min-width:800px){#atlasRepairOverlay .ar-wrap{padding-top:54px}}
`;
document.head.appendChild(styles);
const overlay=document.createElement('section');overlay.id='atlasRepairOverlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Central de correção');
overlay.innerHTML='<div class="ar-wrap"><div class="ar-top"><div class="ar-eyebrow">ATLAS · Central de Correção</div><button type="button" class="ar-close" id="arClose">✕ Voltar</button></div><div class="ar-error" role="alert"><h2>🔴 Ocorreu um erro</h2><p id="arMessage"></p></div><section class="ar-card"><h3 id="arCauseTitle">O que aconteceu?</h3><p id="arCause"></p></section><section class="ar-card"><h3>Como corrigir</h3><ol id="arSteps"></ol></section><button class="ar-primary" id="arFix" type="button">Corrigir agora</button><button class="ar-secondary" id="arBack" type="button">Voltar sem perder meu texto</button><button class="ar-secondary" id="arCopy" type="button">Copiar detalhes do erro</button><p class="ar-meta" id="arMeta"></p></div>';
const toast=document.createElement('div');toast.id='atlasRepairToast';toast.hidden=true;toast.setAttribute('role','alert');
document.body.append(overlay,toast);
let last=null,priorFocus=null,timer=null,guard='',guardAt=0;
const history=[];
function analyze(message,source){
 const m=clean(message).toLowerCase();
 if(/429|limite gratuito|rate.limit|excedeu o limite de requisi|(?:quota|cota)(?![^.]*armazenamento)/.test(m)&&!/armazenamento|storage|quotaexceeded/.test(m))return {title:'Limite do Gemini atingido',cause:'O Google limitou novas requisições à API. O aplicativo não pode aumentar sua cota automaticamente.',steps:['Sua cena e seu rascunho continuam guardados.','Confira o limite da sua conta no Google AI Studio.','Tente novamente depois ou utilize a alternativa do ChatGPT.'],action:'Alternativa pelo ChatGPT',doAction:'manual'};
 if(/gemini|google|api|modelo|401|403|404|503|504|chave|conex[aã]o|rede|fetch|ia conectada|tempo de gera|timeout|failed to fetch/.test(m))return {title:'Falha na conexão com a IA',cause:'A chave, o modelo, a conexão com a internet ou o serviço do Google pode estar indisponível. A mensagem acima informa o erro recebido.',steps:['Abra a configuração Gemini e toque em “Conectar e testar”.','Se a chave foi recusada, confira a chave no Google AI Studio.','Se for sobrecarga (503), tente novamente ou use o modo manual.'],action:'Conectar ou testar Gemini',doAction:'gemini'};
 if(/armazenamento|storage|save|salvar|gravar|backup|quotaexceeded|sem espa[cç]o|restaura/.test(m))return {title:'Não foi possível guardar os dados',cause:'O armazenamento deste navegador pode estar cheio, indisponível ou não ter aceitado o salvamento.',steps:['Não feche esta aba antes de conferir o texto original.','Tente liberar espaço no dispositivo sem apagar os dados do site.','Abra Segurança e backup para conferir e exportar os dados.'],action:'Abrir segurança e backup',doAction:'backup'};
 if(/narra[cç][aã]o|cena|modo|limite|tamanho|rascunho|personagem|preencha|configure|configura|cole |on\/off|texto vazio/.test(m))return {title:'A cena precisa de um ajuste',cause:'Algum campo obrigatório, limite ou etapa da cena não foi aceito. Seu rascunho não foi apagado.',steps:['Verifique personagem, tipo de cena e a narração recebida.','Confira modo ON/OFF, tamanho e limite em Configurações.','Corrija os campos indicados acima e gere novamente.'],action:'Corrigir configurações da cena',doAction:'scene'};
 return {title:'Uma ação do aplicativo falhou',cause:'O ATLAS detectou um problema ao executar a operação. O motivo técnico conhecido aparece no aviso vermelho.',steps:['Retorne à tela sem perder seu texto.','Confira se os campos obrigatórios estão preenchidos.','Se o erro persistir, copie os detalhes para informar o problema.'],action:'Voltar para corrigir',doAction:'back'};
}
function close(){overlay.hidden=true;toast.hidden=true;if(timer)clearTimeout(timer);priorFocus?.focus?.()}
function report(raw,opts={}){
 const message=clean(raw?.message||raw||'Falha desconhecida.');if(!message)return false;
 const fingerprint=message.slice(0,240),now=Date.now();
 if(fingerprint===guard&&now-guardAt<2500)return false;
 guard=fingerprint;guardAt=now;
 const source=clean(opts.source||'Aplicativo');
 const info=analyze(message,source);last={message,source,info,at:new Date().toLocaleString('pt-BR'),version:VERSION};
 history.unshift(last);if(history.length>15)history.length=15;
 priorFocus=overlay.hidden?document.activeElement:priorFocus;
 $('arMessage').textContent=message;$('arCauseTitle').textContent=info.title;
 $('arCause').textContent=info.cause;
 const steps=$('arSteps');steps.replaceChildren();for(const s of info.steps){const li=document.createElement('li');li.textContent=s;steps.appendChild(li)}
 $('arFix').textContent=info.action;$('arMeta').textContent='Origem: '+source+' · '+last.at+' · ATLAS '+VERSION;
 overlay.hidden=false;overlay.scrollTop=0;
 toast.textContent='❌ '+(message.length>160?message.slice(0,157)+'…':message);toast.hidden=false;
 if(timer)clearTimeout(timer);timer=setTimeout(()=>{toast.hidden=true},7500);
 return true;
}
function fix(){
 if(!last)return close();
 const action=last.info.doAction;close();
 if(action==='gemini'&&root.AtlasGeminiConnect?.open){root.AtlasGeminiConnect.open();return}
 if(action==='scene'){
  root.AtlasCore?.open?.('scene');
  root.AtlasSceneStudio?.showTab?.('settings');
  if($('sceneOptions')?.tagName==='DETAILS')$('sceneOptions').open=true;
  return;
 }
 if(action==='backup'){root.AtlasCore?.open?.('diagnostic');return}
 if(action==='manual'){root.AtlasCore?.open?.('scene');const b=$('atlasManualTrigger');if(b){b.click()}return}
}
$('arClose').onclick=close;$('arBack').onclick=close;$('arFix').onclick=fix;
$('arCopy').onclick=async()=>{if(!last)return;const details=['ATLAS '+VERSION,'Origem: '+last.source,'Hora: '+last.at,'Mensagem: '+last.message,'Categoria: '+last.info.title].join('\n');try{await navigator.clipboard.writeText(details);$('arCopy').textContent='✓ Detalhes copiados'}catch(e){$('arCopy').textContent='Não foi possível copiar. Selecione o texto do erro.'}};
document.addEventListener('keydown',e=>{if(!overlay.hidden&&e.key==='Escape'){e.preventDefault();close()}});
const watched=['msg','csRetryStatus','csStyleStatus','gemMsg','agStatus','atlasManualMsg','v1RestoreStatus','v1ExportStatus','fm','bm','atlasStatusAutoNotice'];
const previous=new Map();
function looksBad(message,id){
 const m=clean(message);if(!m||m.length<5)return false;
 if(id==='atlasStatusAutoNotice'&&m.includes('✓'))return false;
 return /^(?:⚠|❌|erro\b|falha\b|n[aã]o foi poss[ií]vel|n[aã]o consegui|n[aã]o deu certo|n[aã]o est[aá] conectado|cole a narra[cç][aã]o primeiro|configure sua chave|sem conex[aã]o)/i.test(m);
}
function scan(){
 for(const id of watched){
  const el=$(id);if(!el)continue;
  const message=clean(el.textContent||'');
  if(!previous.has(id)){previous.set(id,message);continue}
  if(message===previous.get(id))continue;
  previous.set(id,message);
  if(looksBad(message,id))report(message,{source:id});
 }
}
scan();
const observer=new MutationObserver(scan);observer.observe(document.body,{subtree:true,childList:true,characterData:true});
root.addEventListener('atlas-save-failed',e=>report('Falha ao salvar: '+clean(e.detail?.message||'Verifique o armazenamento.'),{source:'Salvamento da ficha'}));
root.addEventListener('error',e=>{
 const target=e.target;
 if(target&&target!==root&&target.tagName==='SCRIPT')report('Não foi possível carregar o módulo '+(target.src||'desconhecido').split('/').pop().split('?')[0],{source:'Carregamento'});
 else if(e.message)report(e.message,{source:'JavaScript'});
},true);
root.addEventListener('unhandledrejection',e=>{const reason=e.reason;report(reason?.message||reason||'Falha assíncrona.',{source:'Operação assíncrona'})});
document.addEventListener('click',e=>{
 const b=e.target?.closest?.('button');if(!b)return;
 if(b.id==='go'){
  const validity=root.ScenePrefs?.validate?.();
  if(validity&&!validity.ok){
   queueMicrotask(()=>report(validity.error||'Confira as configurações da cena.',{source:'Gerar cena'}));
  }
 }
},true);
root.AtlasRepairCenter={report,close,fix,history,analyze,version:VERSION};
})(window);
})();
