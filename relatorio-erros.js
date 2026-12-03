(function reportModule(root){
'use strict';
const events=[], max=40;
function safe(v){
 let s=String(v??'');
 try{const k=localStorage.getItem('rpgGeminiKey');if(k)s=s.split(k).join('[CHAVE OCULTA]')}catch(_){}
 return s.replace(/AIza[0-9A-Za-z_-]{20,}/g,'[CHAVE OCULTA]').replace(/\b(?:sk-|ghp_|github_pat_)[A-Za-z0-9_-]{12,}/g,'[TOKEN OCULTO]').replace(/([?&](?:key|token|api_key|access_token)=)[^&#\s]+/gi,'$1[OCULTO]').replace(/(bearer\s+)[^\s]+/gi,'$1[OCULTO]').slice(0,1200);
}
function record(area,step,info={}){
 const e={time:new Date().toISOString(),area:safe(area),step:safe(step)};
 for(const k of ['model','transport','endpoint','status','attempt','elapsedMs','promptChars','maxTokens','errorName','message','finishReason','online','operation','mission','day','requestId','retry','selectedModel']){
  if(info[k]!=null)e[k]=typeof info[k]==='number'||typeof info[k]==='boolean'?info[k]:safe(info[k]);
 }
 events.push(e);if(events.length>max)events.shift();
}
function error(area,operation,err,extra={}){
 const message=err?.name==='SyntaxError'?'Resposta em formato inválido (SyntaxError).':safe(err?.message||err);
 record(area,'erro',{...extra,operation,errorName:err?.name||'Error',message});
}
function settings(){try{return {configured:!!localStorage.getItem('rpgGeminiKey')?.trim(),model:safe(localStorage.getItem('rpgGeminiModel')||'padrão'),maxTokens:safe(localStorage.getItem('rpgGeminiOutput')||'padrão')}}catch(_){return {storage:'indisponível'}}}
function report(area,visibleMessage){
 return ['ATLAS — RELATÓRIO DE ERRO','Gerado: '+new Date().toISOString(),'Área: '+safe(area),'Versão: '+safe(root.AtlasCore?.version||'desconhecida')+' / diagnóstico 1','Página: '+location.origin+location.pathname,'Navegador: '+safe(navigator.userAgent),'Online (indicador do navegador): '+navigator.onLine,'Contexto seguro HTTPS: '+root.isSecureContext,'Gemini: '+JSON.stringify(settings()),'Mensagem exibida: '+safe(visibleMessage||'nenhuma'),'Eventos técnicos recentes (sem chaves, prompts ou fichas):',...events.map(e=>JSON.stringify(e)),'Observação: Failed to fetch sem HTTP indica que o navegador não recebeu uma resposta acessível; não identifica sozinho a causa.'].join('\n');
}
function attach(parent,area,getMessage){
 const box=document.createElement('div');box.style.cssText='margin:9px 0';
 const button=document.createElement('button');button.type='button';button.textContent='📋 Reportar erro (copiar relatório)';button.className='ms-alt';
 const msg=document.createElement('small');msg.setAttribute('role','status');
 const field=document.createElement('textarea');field.hidden=true;field.readOnly=true;field.rows=8;field.style.cssText='width:100%;margin-top:8px;font-size:.8rem';field.setAttribute('aria-label','Relatório técnico para copiar');
 box.append(button,msg,field);parent.appendChild(box);
 button.onclick=async()=>{const text=report(area,getMessage?.());field.value=text;try{await navigator.clipboard.writeText(text);msg.textContent='✓ Relatório copiado. Cole aqui no ChatGPT.'}catch(_){field.hidden=false;field.focus();field.select();try{if(document.execCommand('copy')){msg.textContent='✓ Relatório copiado. Cole aqui no ChatGPT.';return}}catch(_){}msg.textContent='Cópia automática bloqueada. Copie o texto selecionado abaixo.'}};
 return box;
}
root.AtlasErrorReport={record,error,report,attach};
root.addEventListener('unhandledrejection',e=>record('Aplicativo','promessa rejeitada',{errorName:e.reason?.name||'Error',message:'Falha não tratada; consulte os eventos anteriores.'}));
root.addEventListener('error',e=>{if(e.error)record('Aplicativo','erro JavaScript',{errorName:e.error.name||'Error',message:'Falha JavaScript não tratada.'})});
})(window);
