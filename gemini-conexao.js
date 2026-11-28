(function AtlasGeminiConnectModule(){
'use strict';
if(window.AtlasGeminiConnect)return;
const dashboard=document.getElementById('atlasV1Dashboard');
if(!dashboard)return;
const $=id=>document.getElementById(id);
const K='rpgGeminiKey',M='rpgGeminiModel',C='atlasGeminiCheckAt';
const css=document.createElement('style');css.textContent=`
#agQuick{padding:15px 17px;border-radius:15px;margin:0 0 12px;border:1px solid #bcd5c0;background:#ebf5ed;color:#284b37}
#agQuick strong{font-size:.99rem;display:block;margin-bottom:6px}#agQuick p{color:#446c51;font-size:.81rem;margin:0 0 10px;line-height:1.45}
#agQuick button,.agDialog button{border:0;background:#19694e;color:white;border-radius:11px;padding:11px 15px;min-height:42px;font-weight:800;cursor:pointer}
.agOverlay[hidden]{display:none!important}.agOverlay{position:fixed;z-index:999999;inset:0;background:#071e17bd;padding:12px;box-sizing:border-box;display:grid;place-items:center}
.agDialog{background:white;color:#193d30;border-radius:18px;padding:19px;width:min(100%,520px);max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;box-shadow:0 17px 50px #0007;font-family:system-ui,Arial,sans-serif}
.agDialog h2{margin:0 0 6px}.agDialog p,.agDialog small{font-size:.82rem;line-height:1.45;color:#567166}
.agDialog label{font-size:.82rem;font-weight:800;display:block;margin:12px 0 6px}
.agDialog input,.agDialog select{width:100%;box-sizing:border-box;background:white;color:#18382a;border-radius:9px;border:1px solid #bbd1c2;min-height:43px;padding:8px;font:inherit}
.agDialog .agRow{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}
.agDialog .agRow button{flex:1 1 170px}.agDialog button.agAlt{background:#e5f1e9;color:#1c513b;border:1px solid #bdd5c4}
.agDialog a.agLink{display:block;margin:10px 0;padding:12px;text-decoration:none;background:#e5f1e9;border-radius:9px;color:#165b43;font-weight:800;font-size:.84rem}
.agDialog #agStatus{font-size:.79rem;white-space:pre-wrap;margin-top:9px}
.agDialog .agNote{background:#f1f6f1;border-radius:9px;padding:9px;color:#506d5d;font-size:.72rem}
:root[data-theme="dark"] #agQuick{background:#1d3f2d;border-color:#356b4c;color:#e2f3e7}:root[data-theme="dark"] #agQuick p{color:#c5e2d2}
`;document.head.appendChild(css);
const overlay=document.createElement('div');overlay.className='agOverlay';overlay.hidden=true;overlay.id='agOverlay';
overlay.innerHTML=`<section class="agDialog" role="dialog" aria-modal="true" aria-labelledby="agTitle">
<button id="agClose" type="button" class="agAlt" style="float:right">✕ Fechar</button>
<h2 id="agTitle">🤖 Conectar Gemini</h2>
<p>O ATLAS já sabe chamar o Gemini. Falta apenas autorizar com uma chave da sua conta Google uma vez neste navegador.</p>
<a class="agLink" target="_blank" rel="noopener noreferrer" href="https://aistudio.google.com/apikey">1. Obter chave no Google AI Studio</a>
<label for="agKey">2. Cole sua chave aqui (não envie pelo chat)</label>
<input type="password" autocomplete="off" spellcheck="false" id="agKey" placeholder="Chave de API do Gemini"/>
<label for="agModel">Modelo</label>
<select id="agModel"><option value="gemini-3.6-flash">Gemini 3.6 Flash (recomendado)</option><option value="gemini-3.8-flash">Gemini 3.8 Flash</option><option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite</option><option value="gemini-3.1-flash-lite">Gemini 3.1 Flash-Lite</option></select>
<div class="agRow"><button id="agTest" type="button">3. Conectar e testar</button><button id="agSave" type="button" class="agAlt">Salvar sem testar</button></div>
<div role="status" aria-live="polite" id="agStatus"></div>
<p class="agNote">A chave fica somente no armazenamento do Chrome deste endereço e é enviada diretamente ao Google durante as chamadas. Não entra no GitHub nem no backup. O Google pode aplicar limites ou cobranças da sua conta.</p>
</section>`;document.body.appendChild(overlay);
let card,locked=false,lastFocus;
function currentKey(){try{return (localStorage.getItem(K)||'').trim()}catch(e){return ''}}
function refresh(){
 if(!card)return;
 const has=!!currentKey(),last=Number(localStorage.getItem(C)||0);
 card.querySelector('strong').textContent=!has?'🤖 Gemini não conectado':last?'✅ Gemini configurado e testado':'🔑 Gemini configurado (não testado)';
 card.querySelector('p').textContent=!has?'Conecte a IA uma única vez para gerar cenas sem Termux e sem instalar arquivos.':last?'Último teste com o Google: '+new Date(last).toLocaleString('pt-BR')+'.':'A chave está salva neste aparelho. Teste a conexão se quiser confirmar.';
 card.querySelector('button').textContent=has?'⚙️ Gerenciar Gemini':'🔗 Conectar Gemini';
}
function mount(){
 if(card&&dashboard.contains(card))return;
 card=document.createElement('section');card.id='agQuick';card.setAttribute('aria-label','Conexão com Gemini');
 card.innerHTML='<strong></strong><p></p><button type="button"></button>';
 card.querySelector('button').onclick=open;
 const welcome=dashboard.querySelector('.v1-welcome');
 if(welcome)welcome.insertAdjacentElement('afterend',card);else dashboard.prepend(card);
 refresh();
}
new MutationObserver(()=>{if(!dashboard.contains(card))mount()}).observe(dashboard,{childList:true});mount();
const input=$('agKey'),sel=$('agModel'),status=$('agStatus'),btn=$('agTest'),save=$('agSave');
function open(){
 lastFocus=document.activeElement;
 input.value=currentKey();
 const name=localStorage.getItem(M)||'gemini-3.6-flash';
 sel.value=[...sel.options].some(o=>o.value===name)?name:'gemini-3.6-flash';
 status.textContent='';overlay.hidden=false;input.focus();
}
function close(){if(locked)return;overlay.hidden=true;input.value='';lastFocus?.focus?.()}
$('agClose').onclick=close;
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(overlay.hidden)return;if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){const els=[...overlay.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled)')];if(!els.length)return;if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}}});
function persist(){
 const key=input.value.trim();
 if(!key){status.textContent='⚠ Cole sua chave Gemini primeiro.';input.focus();return false}
 try{
  localStorage.setItem(K,key);localStorage.setItem(M,sel.value);
  const original=$('gemKey'),originalModel=$('gemModel');if(original)original.value=key;if(originalModel)originalModel.value=sel.value;
  return true;
 }catch(e){status.textContent='⚠ Não foi possível salvar a chave no Chrome.';return false}
}
save.onclick=()=>{if(!persist())return;localStorage.removeItem(C);status.textContent='✓ Chave salva. Agora você pode gerar cenas. Para verificar, use Conectar e testar.';refresh()};
btn.onclick=async()=>{
 const key=input.value.trim();if(!key){status.textContent='⚠ Cole a chave primeiro.';input.focus();return}
 locked=true;btn.disabled=save.disabled=true;status.textContent='🔄 Testando diretamente com o Google...';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000);
 try{
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(sel.value)+':generateContent',{
   method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{role:'user',parts:[{text:'Responda apenas OK.'}]}],generationConfig:{maxOutputTokens:512,thinkingConfig:{thinkingLevel:sel.value==='gemini-3.8-flash'?'LOW':'MINIMAL'}}}),
   signal:controller.signal
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error('HTTP '+response.status+': '+String(data?.error?.message||'Erro do Google').replaceAll(key,'[oculto]').slice(0,250));
  if(!persist())return;
  localStorage.setItem(C,String(Date.now()));
  status.textContent='✅ Gemini conectado! Pode voltar a gerar suas cenas.';refresh();
 }catch(error){status.textContent=error.name==='AbortError'?'⚠ O Google demorou para responder.':'⚠ Não consegui verificar: '+String(error.message||error).replaceAll(key,'[oculto]')+'. Você pode salvar a chave e testar depois.'}
 finally{clearTimeout(timer);locked=false;btn.disabled=save.disabled=false}
};
document.addEventListener('click',e=>{
 if(currentKey())return;
 const button=e.target.closest?.('button');if(!button)return;
 const label=(button.textContent||'').trim();
 if(['go','tg','csRetryGo'].includes(button.id)||/^✨\s*Gerar (abertura|continuação)/i.test(label)){
  e.preventDefault();e.stopImmediatePropagation();open();status.textContent='Conecte sua IA primeiro para gerar ou refazer cenas.';
 }
},true);
['gemSave','gemForget','gemTest'].forEach(id=>$(id)?.addEventListener('click',()=>setTimeout(()=>{if(!currentKey())localStorage.removeItem(C);refresh()},150)));
// Atalho contextual no painel alternativo: evita confundir o modo manual com a conexão oficial.
const manualPanel=$('atlasManualPanel');
if(manualPanel&&!manualPanel.querySelector('#agManualShortcut')){
 const shortcut=document.createElement('div');
 shortcut.id='agManualShortcut';
 shortcut.style.cssText='margin:12px 0 17px;padding:14px;border-radius:13px;background:#eaf5ee;border:1px solid #a5cdb5;color:#1b5039';
 shortcut.innerHTML='<strong style="display:block;margin:0 0 6px">🤖 Prefere gerar automaticamente pelo Gemini?</strong><p style="margin:0 0 10px;font-size:.83rem;line-height:1.45">Esta tela é a alternativa manual pelo ChatGPT. Você pode voltar à geração automática depois de conectar a IA.</p><button type="button" id="agManualConnect" style="border:0;border-radius:10px;background:#176b50;color:#fff;font-weight:800;padding:12px;width:100%;min-height:44px">🔗 Conectar ou testar Gemini</button>';
 const heading=manualPanel.querySelector('h3');
 if(heading)heading.insertAdjacentElement('afterend',shortcut);
 else manualPanel.prepend(shortcut);
 const paragraph=shortcut.querySelector('p'),connectButton=shortcut.querySelector('button');
 function updateManualNotice(){
  const connected=!!currentKey();
  paragraph.textContent=connected?'Já existe uma chave salva neste navegador. Se a geração falhou, teste a conexão ou continue pelo ChatGPT abaixo.':'Esta é a alternativa manual pelo ChatGPT. Para gerar cenas automaticamente, conecte sua chave Gemini uma única vez.';
  connectButton.textContent=connected?'⚙️ Testar ou gerenciar Gemini':'🔗 Conectar Gemini para gerar cenas';
 }
 updateManualNotice();
 connectButton.addEventListener('click',()=>{updateManualNotice();$('atlasManualClose')?.click();open()});
 const observeManual=new MutationObserver(()=>{if(!manualPanel.hidden&&manualPanel.style.display!=='none')updateManualNotice()});
 observeManual.observe(manualPanel,{attributes:true,attributeFilter:['hidden','style']});
}
window.AtlasGeminiConnect={open,refresh};
})();
