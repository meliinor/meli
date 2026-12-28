/* Dragon RPG ATLAS 1.0.0 — Estúdio de Cenas. Interface independente; não altera os salvamentos das versões anteriores. */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const page=$('p0'), workspace=page&&page.querySelector('.scene-workspace');
if(!page||!workspace||!root.AtlasSceneEntry||!root.AtlasSceneFlow||!root.S)return;
if($('atlasStudio49'))return;
const main=document.createElement('section');main.id='atlasStudio49';main.setAttribute('aria-label','Estúdio de cenas');
main.innerHTML=`
 <header class="cs-head"><div><div class="cs-kicker">✦ ATLAS · ESTÚDIO</div><h2 id="csSceneName">Sua cena</h2><p id="csStage">Escolha uma cena para continuar.</p></div><button id="csChoose" class="cs-quiet" type="button">▤ Trocar cena</button></header>
 <nav class="cs-tabs" aria-label="Ferramentas da cena">
  <button class="cs-selected" type="button" data-cs-tab="write" aria-selected="true">✍️ Escrever</button>
  <button type="button" data-cs-tab="history" aria-selected="false">📖 Histórico <span id="csHistoryCount"></span></button>
  <button type="button" data-cs-tab="settings" aria-selected="false">⚙️ Configurações</button>
 </nav>
 <div id="csWrite" class="cs-view">
  <p id="csHint" class="cs-hint"></p><div class="cs-quicksteps" aria-label="Fluxo de escrita"><span>1 · Contexto</span><span>2 · Sua cena</span><span>3 · Revisar e copiar</span></div><div id="csConfigCallout" class="cs-config-callout"><span id="csConfigMessage"></span><div class="cs-config-buttons"><button id="csConfigPreset" class="cs-quiet" type="button">Usar padrão</button><button id="csConfigOpen" class="cs-quiet" type="button">⚙️ Ajustar</button></div></div>
  <section id="csReceivedCard" class="cs-card"><h3>1. O que aconteceu?</h3><p class="cs-sub">Cole a narração ou a mensagem recebida. Na próxima etapa, você escreve o que o seu personagem faz.</p><div id="csReceivedFields"></div></section>
  <section id="csExampleCard" class="cs-card"><h3 id="csExampleHeading">2. Sua cena de exemplo</h3><p class="cs-sub">Escreva uma versão curta da ação ou da fala do seu personagem. A IA vai desenvolver o <strong>seu texto</strong>, mantendo as decisões e o estilo.</p><div id="csExampleFields"></div></section>
  <section id="csMakeCard" class="cs-actions"><div id="csMakeFields"></div><p class="cs-sub">O texto gerado vira um rascunho. Revise no editor antes de copiar para o WhatsApp.</p></section>
  <section id="csResult" class="cs-card cs-result"><h3 id="csResultTitle">Minha resposta</h3><div id="csResultFields"></div><p id="csResultCount" class="cs-sub cs-body-count" aria-live="polite"></p>
   <section id="csRetryCard" class="cs-retry" aria-label="Refazer cena com feedback">
    <div class="cs-retry-head"><strong>🔄 Não gostei da cena?</strong><span>Refaça sem perder o que já escreveu</span></div>
    <div id="csRetryConfig" class="cs-retry-config">
     <h4>Configurações da nova versão</h4>
     <div id="csRetryQuick"></div>
     <p id="csRetryLimitHint" class="cs-sub"></p>
     <div id="csRetryMore"></div>
    </div>
    <label for="csRetryFeedback">O que não gostei? O que você quer mudar? (opcional)</label>
    <textarea id="csRetryFeedback" rows="4" placeholder="Ex.: Ficou muito formal; mudou uma fala minha; inventou uma ação; quero mais parecido com meu jeito de escrever."></textarea>
    <p class="cs-sub">A IA mantém seu rascunho, o personagem, a narração recebida e o histórico. Sua crítica vale só para esta resposta.</p>
    <button id="csRetryGo" type="button" class="cs-retry-main">🔄 Refazer esta cena com IA</button>
    <button id="csRetryManual" type="button" class="cs-quiet cs-retry-manual">↗ Refazer pelo ChatGPT (alternativo)</button>
    <p id="csRetryStatus" class="cs-sub" role="status" aria-live="polite"></p>
    <details id="csRetryRevisions" class="cs-revisions" hidden><summary>Versões anteriores — recuperar cena</summary><div id="csRetryVersionList"></div></details>
   </section>
  </section>
  <section id="csLegacy" class="cs-card" hidden><h3>Resultado da cena antiga</h3><div id="csLegacyFields"></div></section>
 </div>
 <div id="csHistory" class="cs-view" hidden><section class="cs-card"><h3>Histórico desta cena</h3><p class="cs-sub">Ordem das mensagens recebidas e das suas respostas. Abra uma parte para revisar, editar ou copiar.</p><div id="csHistoryFields"></div><div id="csHistoryExtras"></div></section></div>
 <div id="csSettings" class="cs-view" hidden><section class="cs-card"><h3>Parâmetros desta cena</h3><p class="cs-sub">Modo ON/OFF, tamanho, limite, status, buffs e participantes. Cada cena mantém suas próprias escolhas.</p><div id="csSettingsFields"></div></section><section class="cs-card"><h3>Seu padrão de escrita</h3><p class="cs-sub">Cole uma cena <strong>que você mesmo escreveu</strong>. Ela define o tom e a linguagem deste personagem, mas não será copiada para o enredo.</p><textarea id="csStyleSample" rows="6" placeholder="Cole uma cena sua para o Gemini manter seu jeito de escrever..."></textarea><div class="cs-actions-inline"><button type="button" id="csStyleSave">Salvar estilo deste personagem</button><button type="button" class="cs-quiet" id="csStyleClear">Limpar exemplo</button></div><p id="csStyleStatus" class="cs-sub" aria-live="polite"></p><details id="csAdvancedFormat"><summary>Formato detalhado (narração, falas e separadores)</summary><div id="csStructureFields"></div></details></section></div>
 `;
workspace.insertBefore(main,workspace.firstChild);
const style=document.createElement('style');style.id='atlasStudio49Css';style.textContent=`
#atlasStudio49{display:block;max-width:960px;margin:0 auto 20px;color:var(--tx,#26392e)}
#atlasStudio49 *,#atlasStudio49 *::before,#atlasStudio49 *::after{box-sizing:border-box}
#p0.atlas-scene-home #atlasStudio49,#p0.atlas-editing-scene #atlasStudio49{display:none!important}
#p0:not(.atlas-scene-home)>.scene-workspace>#atlasFlow{display:none!important}
#p0:not(.atlas-scene-home)>.scene-workspace>.scene-top,#p0:not(.atlas-scene-home)>.scene-workspace>.scene-manager-toggle{display:none!important}
#p0:not(.atlas-scene-home)>.scene-workspace>#p1{display:none!important}
#atlasStudio49 .cs-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:9px 0 15px}
#atlasStudio49 .cs-kicker{text-transform:uppercase;letter-spacing:.12em;color:#53826a;font-size:.69rem;font-weight:850}
#atlasStudio49 .cs-head h2{margin:5px 0 3px;font-size:1.45rem;line-height:1.2;overflow-wrap:anywhere}
#atlasStudio49 .cs-head p{margin:0;color:var(--mu,#668071);font-size:.8rem;line-height:1.4}
#atlasStudio49 .cs-quiet{color:var(--tx,#2c5540);border:1px solid var(--bd,#cee0d0);background:var(--soft,#ecf5ef);font-weight:700;border-radius:12px;padding:10px 12px;white-space:normal;min-width:75px}
#atlasStudio49 .cs-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:5px;border-radius:16px;background:var(--soft,#e8f0e9);margin-bottom:14px}
#atlasStudio49 .cs-tabs button{background:transparent!important;color:var(--tx,#264732)!important;font-size:.78rem;line-height:1.2;border:0;border-radius:12px;background:transparent;color:var(--tx,#264732);padding:12px 5px;min-height:48px;font-weight:750;min-width:0}
#atlasStudio49 .cs-tabs button.cs-selected{background:#226d4c!important;color:#fff!important;box-shadow:0 2px 7px #172b201a}
#atlasStudio49 .cs-view[hidden],#atlasStudio49 [hidden]{display:none!important}
#atlasStudio49 .cs-quicksteps{display:flex;gap:5px;margin:0 0 12px;flex-wrap:wrap;color:var(--mu,#6c7b6e);font-size:.72rem;font-weight:750}
#atlasStudio49 .cs-quicksteps span{border:1px solid var(--bd,#dbe7db);background:var(--soft,#f2f7f2);padding:7px 8px;border-radius:9px;flex:1 1 83px;text-align:center}
#atlasStudio49 .cs-config-buttons{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
#atlasStudio49 .cs-config-buttons button{min-width:0;white-space:nowrap}
#atlasStudio49 .cs-config-callout{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid #a4c5af;border-radius:12px;padding:11px 12px;margin:0 0 12px;background:var(--soft,#eff6ed);font-size:.8rem;font-weight:650}
#atlasStudio49 .cs-config-callout.cs-missing{border-color:#d59b69;background:#fff2e8;color:#84451d}
#atlasStudio49 .cs-config-callout button{flex:0 0 auto;font-size:.76rem}
#atlasStudio49 .cs-card{background:var(--card,#fff);border:1px solid var(--bd,#cfded0);border-radius:17px;margin:0 0 13px;padding:15px 14px;box-shadow:0 2px 9px #102b1610}
#atlasStudio49 .cs-card h3{font-size:1.05rem;margin:0 0 7px}
#atlasStudio49 .cs-sub{font-size:.81rem;color:var(--mu,#6a7e70);line-height:1.45;margin:0 0 12px}
#atlasStudio49 .cs-hint{background:var(--soft,#eaf2eb);border:1px solid var(--bd,#d2e1d4);padding:10px 12px;border-radius:12px;color:var(--tx,#24442e);font-size:.83rem;margin:0 0 13px}
#atlasStudio49 textarea,#atlasStudio49 input,#atlasStudio49 select{max-width:100%;width:100%;border:1px solid var(--bd,#cbdacf);border-radius:11px;color:var(--tx,#1b3326);background:var(--card,#fff);padding:12px;font-size:1rem}
#atlasStudio49 textarea{resize:vertical;min-height:148px;line-height:1.55;white-space:pre-wrap}
#atlasStudio49 label{display:block;font-size:.83rem;font-weight:800;margin:0 0 6px}
#atlasStudio49 #ideia{min-height:205px!important}
#atlasStudio49 #nar{min-height:165px!important}
#atlasStudio49 #csReceivedFields>label,#atlasStudio49 #csExampleFields>label{margin-top:7px}
#atlasStudio49 .cs-actions{margin:12px 0 14px;padding:0 1px}
#atlasStudio49 .cs-actions #go{width:100%;font-weight:850;padding:13px;border-radius:13px;font-size:1rem}
#atlasStudio49 .cs-actions .cs-sub{margin:6px 5px 10px}
#atlasStudio49 .cs-actions-inline{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}
#atlasStudio49 .cs-actions-inline button{flex:1 1 155px;border:0;border-radius:11px;background:#226d4c;color:white;padding:10px 12px;font-weight:800}
#atlasStudio49 #csStyleSample{min-height:165px}
#atlasStudio49 #csAdvancedFormat{margin-top:14px}
#atlasStudio49 #csAdvancedFormat summary{font-weight:800;cursor:pointer;padding:10px 0}
#atlasStudio49 #sceneOptions{margin:0 0 12px}
#atlasStudio49 #sceneOptions>summary{font-weight:800}
#atlasStudio49 #atlasFlow{display:none!important}
#atlasStudio49 #afActive{display:flex;flex-direction:column;gap:9px}
#atlasStudio49 #afActive #afIndicator,#atlasStudio49 #afActive #afDescription{display:none!important}
#atlasStudio49 #afActive #out{order:1;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.57;border:1px solid var(--bd,#d1dbd1);padding:12px;border-radius:12px;background:var(--soft,#f4f8f3);max-height:65vh;overflow:auto}
#atlasStudio49 #afActive #atlasEditOpen{order:2;display:block;width:100%;background:#226d4c!important;color:#fff!important;padding:13px;border:0;border-radius:12px;font-weight:850}
#atlasStudio49 #afActive #msg{order:3;font-size:.82rem}
#atlasStudio49 #afActive #afDecision,#atlasStudio49 #afActive #afDone{order:4;border-top:1px solid var(--bd,#ddd);padding-top:11px}
#atlasStudio49 #afActive #cp,#atlasStudio49 #afActive #sv,#atlasStudio49 #csLegacy #cp,#atlasStudio49 #csLegacy #sv{display:none!important}
#atlasStudio49 #afActive .af-actions{display:flex;gap:10px;flex-wrap:wrap}
#atlasStudio49 #afActive .af-actions button{flex:1 1 145px}
#atlasStudio49 #csLegacy #chat{margin:0;padding:0;box-shadow:none;border:0;background:transparent}
#atlasStudio49 #csLegacy #out{white-space:pre-wrap;max-height:65vh;overflow:auto;border:1px solid var(--bd,#ddd);padding:13px;border-radius:12px}
#atlasStudio49 #csLegacy #atlasEditOpen{display:block;width:100%;margin-top:11px}
#atlasStudio49 #csHistory #afHistory{display:block;margin:0;border:0!important;padding:0!important;background:none!important}
#atlasStudio49 #csHistory #afHistory>summary{display:none!important}
#atlasStudio49 #csHistory .af-turn{border:1px solid var(--bd,#d9e0d8);border-radius:13px;padding:13px;margin:0 0 12px;background:var(--card,#fff)}
#atlasStudio49 #csHistory .af-turn strong{display:block;margin:0 0 7px}
#atlasStudio49 #csHistory .af-turn pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.55;margin:9px 0}
#atlasStudio49 #csHistory .af-turn details{border:1px solid var(--bd,#e1e8e0);padding:9px 10px;border-radius:10px;margin:7px 0}
#atlasStudio49 #csHistory .af-turn summary{cursor:pointer;font-size:.82rem;font-weight:800}
#atlasStudio49 #csHistory .af-turn button{width:100%;margin:5px 0;padding:10px;border-radius:10px}
#atlasStudio49 .cs-pending{white-space:pre-wrap;background:var(--soft,#edf3ed);border-radius:12px;padding:12px;border:1px solid var(--bd,#dbe4db);margin-bottom:10px}
#atlasStudio49 .cs-body-count{font-weight:800;margin:10px 0 0;color:var(--tx,#264732)}
#atlasStudio49 .cs-retry{margin-top:15px;padding:14px;border:1px solid var(--bd,#c9dbc9);border-radius:14px;background:var(--soft,#f3f7f1)}
#atlasStudio49 .cs-retry-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px;margin:0 0 12px}
#atlasStudio49 .cs-retry-head strong{font-size:.95rem}
#atlasStudio49 .cs-retry-head span{font-size:.72rem;color:var(--mu,#6e8274)}
#atlasStudio49 .cs-retry-config{padding:12px;margin:0 0 14px;border:1px solid var(--bd,#c9dbc9);border-radius:12px;background:var(--card,#fff)}
#atlasStudio49 .cs-retry-config h4{font-size:.91rem;margin:0 0 12px}
#atlasStudio49 #csRetryQuick{display:grid;gap:12px;min-width:0}
#atlasStudio49 #csRetryQuick>.row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0}
#atlasStudio49 #csRetryQuick select,#atlasStudio49 #csRetryQuick input{min-width:0}
#atlasStudio49 #csRetryLimitHint{margin:8px 0}
#atlasStudio49 #csRetryMore #sceneOptions{margin:0}
#atlasStudio49 #csRetryMore #sceneOptions>summary{font-size:.82rem;padding:10px 0}
#atlasStudio49 #csRetryFeedback{min-height:104px;background:var(--card,#fff)}
#atlasStudio49 .cs-retry-main{width:100%;min-height:48px;background:#266849!important;color:#fff!important;border:0;border-radius:12px;font-weight:850;padding:12px;margin:5px 0 9px}
#atlasStudio49 .cs-retry-main:disabled,#atlasStudio49 .cs-retry-manual:disabled{opacity:.6;cursor:wait}
#atlasStudio49 .cs-retry-manual{width:100%;font-size:.8rem}
#atlasStudio49 #csRetryStatus{margin:10px 0 0;white-space:pre-wrap}
#atlasStudio49 .cs-revisions{margin:10px 0 0;padding:0 10px;background:var(--card,#fff);border:1px solid var(--bd,#dbe5da);border-radius:12px}
#atlasStudio49 .cs-revisions summary{padding:12px 0;cursor:pointer}
#atlasStudio49 .cs-version{border-top:1px solid var(--bd,#ddd);padding:10px 0}
#atlasStudio49 .cs-version pre{font:inherit;font-size:.81rem;white-space:pre-wrap;overflow-wrap:anywhere;max-height:180px;overflow:auto;margin:8px 0}
#atlasStudio49 .cs-version button{width:100%;border-radius:10px;padding:10px;background:var(--soft,#eff4ef);color:var(--tx,#163729);border:1px solid var(--bd,#d5e0d6);font-weight:750}

:root[data-theme='dark'] #atlasStudio49 .cs-tabs button.cs-selected{background:#358967!important}
@media(max-width:375px){#atlasStudio49 .cs-tabs button{font-size:.71rem;padding:9px 4px}#atlasStudio49 .cs-head h2{font-size:1.28rem}}
`;
style.textContent += `
/* VERSUS · Estúdio de cenas simplificado */
#atlasStudio49{max-width:820px;margin:0 auto 28px;color:var(--tx,#1c1b19)}
#atlasStudio49 .cs-head{padding:8px 2px 13px;align-items:center}
#atlasStudio49 .cs-kicker{color:#d9531e;letter-spacing:.1em}
#atlasStudio49 .cs-head h2{font-size:1.35rem;font-weight:850}
#atlasStudio49 .cs-head p{color:var(--mu,#777)}
#atlasStudio49 .cs-quicksteps{display:none!important}
#atlasStudio49 .cs-tabs{background:#ece9e3;border:1px solid #e2ddd4;border-radius:13px;padding:4px;gap:3px;margin-bottom:12px}
#atlasStudio49 .cs-tabs button{min-height:42px;padding:9px 4px;border-radius:10px;color:#5b574f!important;font-size:.76rem}
#atlasStudio49 .cs-tabs button.cs-selected{background:#d9531e!important;color:#fff!important;box-shadow:none}
#atlasStudio49 .cs-hint{background:#fff;border:0;border-left:3px solid #d9531e;border-radius:0 10px 10px 0;padding:10px 12px;color:#4c4943;margin-bottom:12px}
#atlasStudio49 .cs-config-callout{background:transparent;border:1px solid var(--bd,#ded9d0);border-radius:12px;padding:9px 11px;font-size:.77rem;margin-bottom:12px}
#atlasStudio49 .cs-config-callout button{background:#f1eee8!important;color:#4b463e!important;border:1px solid #ded8ce!important;padding:8px 10px}
#atlasStudio49 .cs-card{background:transparent;border:0;border-radius:0;box-shadow:none;padding:10px 1px;margin:0 0 12px;border-bottom:1px solid var(--bd,#e5e0d7)}
#atlasStudio49 .cs-card h3{font-size:1rem;margin:0 0 5px;color:var(--tx,#24211d)}
#atlasStudio49 .cs-sub{font-size:.78rem;color:var(--mu,#777168);margin-bottom:9px}
#atlasStudio49 textarea,#atlasStudio49 input,#atlasStudio49 select{background:var(--card,#fff);border:1px solid var(--bd,#ded9d0);border-radius:11px;padding:12px;color:var(--tx,#211f1b);font-size:16px}
#atlasStudio49 textarea:focus,#atlasStudio49 input:focus,#atlasStudio49 select:focus{outline:2px solid #d9531e55;border-color:#d9531e}
#atlasStudio49 #nar{min-height:125px!important}
#atlasStudio49 #ideia{min-height:155px!important}
#atlasStudio49 .cs-actions{padding:8px 0;margin:0 0 16px}
#atlasStudio49 .cs-actions #go{background:#d9531e!important;color:#fff!important;min-height:50px;border-radius:13px;font-size:.95rem;box-shadow:none}
#atlasStudio49 .cs-actions .cs-sub{margin:8px 2px;color:var(--mu,#777)}
#atlasStudio49 #csResult .cs-retry{background:var(--card,#fff);border:1px solid var(--bd,#ded9d0);border-radius:14px}
#atlasStudio49 #csResult #out{border:1px solid var(--bd,#ded9d0);background:var(--card,#fff);border-radius:12px;padding:14px}
#atlasStudio49 .cs-quiet{background:#f0ede7;color:#4c463e;border-color:#ded8ce}
`;
document.head.appendChild(style);

/* Cards mais largos e baixos, com encaixe central e texto integral */
const retrySkillCarousel=document.createElement('style');
retrySkillCarousel.id='atlasRetrySkillCarouselFix';
retrySkillCarousel.textContent=`
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-active-skill-track,
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-carousel-track,
#atlasStudio49 #csRetryMore #sceneActivePowers .atlas-active-skill-track,
#atlasStudio49 #csRetryMore #sceneActivePowers .atlas-carousel-track{
 display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
 align-items:stretch!important;justify-content:flex-start!important;gap:0!important;
 width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;
 overflow-x:auto!important;overflow-y:hidden!important;
 padding:8px 0 15px!important;
 box-sizing:border-box!important;-webkit-overflow-scrolling:touch!important;
 overscroll-behavior-x:contain!important;scroll-snap-type:x mandatory!important;
 scroll-snap-stop:always!important;scroll-padding-inline:50%!important;scroll-behavior:smooth!important;
}
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-active-skill-track>.card,
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-carousel-track>.card,
#atlasStudio49 #csRetryMore #sceneActivePowers .atlas-active-skill-track>.card,
#atlasStudio49 #csRetryMore #sceneActivePowers .atlas-carousel-track>.card{
 display:block!important;flex:0 0 min(92%,520px)!important;
 width:min(92%,520px)!important;min-width:0!important;max-width:520px!important;
 height:auto!important;min-height:0!important;max-height:none!important;
 margin:0!important;padding:12px!important;box-sizing:border-box!important;
 scroll-snap-align:center!important;scroll-snap-stop:always!important;box-shadow:var(--shadow)!important;border:1px solid var(--bd)!important;border-radius:19px!important;background:var(--card)!important;
 white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere!important;
}
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-active-skill-track>.card .ent,
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-carousel-track>.card .ent{
 display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
 align-items:center!important;justify-content:space-between!important;gap:0!important;
 min-width:0!important;white-space:normal!important;
}
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-active-skill-track>.card .ent strong,
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-carousel-track>.card .ent strong{
 flex:1 1 auto!important;min-width:0!important;white-space:normal!important;
 overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere!important;line-height:1.25!important;
}
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-active-skill-track>.card .ent button,
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-carousel-track>.card .ent button{
 flex:0 0 auto!important;white-space:nowrap!important;
}
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-active-skill-track>.card .hint,
#atlasStudio49 #csRetryMore #sceneOptions #sceneActivePowers .atlas-carousel-track>.card .hint{
 line-height:1.4!important;white-space:normal!important;overflow:visible!important;
 overflow-wrap:anywhere!important;margin:8px 0 0!important;
}
`;
document.head.appendChild(retrySkillCarousel);

const hold=(id, target)=>{const e=$(id),t=$(target);if(e&&t)t.appendChild(e);return e};
const moveInput=(inputId,to)=>{const e=$(inputId);if(!e)return;const label=document.querySelector('label[for="'+inputId+'"]');const t=$(to);if(label&&t)t.appendChild(label);if(t)t.appendChild(e)};
// Reutiliza os controles ORIGINAIS e seus handlers; não cria campos independentes que possam perder dados.
hold('afSourceGroup','csReceivedFields');
moveInput('nar','csReceivedFields');
hold('atlasMulti','csReceivedFields');
moveInput('ideia','csExampleFields');
hold('go','csMakeFields');
hold('atlasManualTrigger','csMakeFields');
hold('atlasManualPanel','csMakeFields');
hold('afActive','csResultFields');
hold('chat','csLegacyFields');
hold('afHistory','csHistoryFields');
hold('sceneOptions','csSettingsFields');
hold('atlasStructure','csStructureFields');
const tabs=[...main.querySelectorAll('[data-cs-tab]')];
let tab='write',lastSceneId=null,lastCharId=null;
function onTab(v){tab=v;for(const name of ['write','history','settings'])$('cs'+name.charAt(0).toUpperCase()+name.slice(1)).hidden=name!==tab;
 for(const b of tabs){const yes=b.dataset.csTab===v;b.classList.toggle('cs-selected',yes);b.setAttribute('aria-selected',String(yes));b.style.setProperty('background-color',yes?'#226d4c':'transparent','important');b.style.setProperty('color',yes?'#fff':'var(--tx,#264732)','important')}
 syncRetrySettings();
 if(v==='history')drawExtras();if(v==='settings')loadStyle();if(v==='write')setTimeout(()=>refresh(),0);
}
tabs.forEach(b=>b.onclick=()=>onTab(b.dataset.csTab));
$('csChoose').onclick=()=>{$('atlasSceneReturn')?.click();$('asSelect')?.click()};
function openSettings(){onTab('settings');if($('sceneOptions'))$('sceneOptions').open=true;window.scrollTo({top:0,behavior:'instant'})}
$('csConfigOpen').onclick=openSettings;
$('csConfigPreset').onclick=()=>{
 const mode=$('modo'),size=$('tam'),limit=$('lim');
 if(!mode?.value)mode.value='OFF';if(!size?.value)size.value='média';if(limit&&limit.value.trim()==='')limit.value='0';
 for(const el of [mode,size,limit])el?.dispatchEvent(new Event('change',{bubbles:true}));
 refresh();$('csConfigPreset').textContent='✓ Padrão aplicado';
};
function cur(){return (root.S.scenes||[]).find(s=>s.id===root.S.act)||null}
function char(){return typeof root.cc==='function'?root.cc():null}
function save(){try{return root.sv2()!==false}catch(err){console.error('ATLAS: falha ao salvar',err);return false}}
function loadStyle(){const c=char();if(!c)return;const value=c.atlasSceneStyle||'';if($('csStyleSample').value!==value)$('csStyleSample').value=value;
 $('csStyleStatus').textContent=value?'✓ Padrão de escrita salvo para '+c.name+'.':'Nenhum padrão salvo para '+c.name+'. Use um exemplo seu para fixar a escrita.'}
$('csStyleSave').onclick=()=>{const c=char();if(!c)return;c.atlasSceneStyle=$('csStyleSample').value.trim();$('csStyleStatus').textContent=save()?'✓ Estilo salvo para '+c.name+'. O Gemini receberá este exemplo nas próximas cenas.':'⚠ Não foi possível salvar.'};
$('csStyleClear').onclick=()=>{const c=char();if(!c)return;delete c.atlasSceneStyle;$('csStyleSample').value='';$('csStyleStatus').textContent=save()?'Exemplo de escrita limpo.':'Não foi possível salvar.'};
const fmt=$('csAdvancedFormat');fmt.open=false;
function esc(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function drawExtras(){const s=cur(),host=$('csHistoryExtras');if(!host)return;host.innerHTML='';if(!s)return;
 const pending=(s.inbox||[]).filter(m=>!m.done),logs=s.log||[],f=s.atlasFlow;
 if(pending.length){const h=document.createElement('h4');h.textContent='Mensagens ainda pendentes ('+pending.length+')';host.appendChild(h);
  pending.forEach(m=>{const d=document.createElement('details');d.className='cs-pending';const hd=document.createElement('summary');hd.textContent=(m.fromName||'Player')+' · mensagem recebida';const p=document.createElement('p');p.style.whiteSpace='pre-wrap';p.textContent=m.text||'';d.append(hd,p);host.appendChild(d)})}
 if(f?.turns?.length){$('csHistoryCount').textContent='('+f.turns.length+')';$('afHistory').open=true;return}
 const title=document.createElement('h4');title.textContent='Registros da cena antiga';host.appendChild(title);
 if(!logs.length&&!s.atlasDrafts?.length){const p=document.createElement('p');p.textContent='Ainda não há partes salvas nesta história.';p.className='cs-sub';host.appendChild(p)}
 logs.forEach((item,i)=>{const d=document.createElement('div');d.className='cs-pending';d.textContent=(i+1)+' · '+item;host.appendChild(d)});
 (s.atlasDrafts||[]).slice(-6).forEach((d,i)=>{const box=document.createElement('details');box.className='cs-pending';const h=document.createElement('summary');h.textContent='Resposta salva · '+(i+1);const p=document.createElement('p');p.textContent=d.text;p.style.whiteSpace='pre-wrap';box.append(h,p);host.appendChild(box)});
 $('csHistoryCount').textContent='('+logs.length+')';
}
function refresh(){const s=cur(),c=char(),f=s?.atlasFlow;
 if(s?.id!==lastSceneId){lastSceneId=s?.id||null;onTab('write')}
 if(c?.id!==lastCharId){lastCharId=c?.id||null;loadStyle()}
 $('csSceneName').textContent=s?.name||'Escolha uma cena';
 if(!s){$('csStage').textContent='Escolha uma cena na tela inicial.';return}
 const names={abertura:'Começando a cena',continuacao:'Respondendo',decidir:'Resposta gerada',finalizada:'Cena encerrada'};
 const stage=f?names[f.stage]||'Em andamento':'Cena antiga';
 $('csStage').textContent=(c?.name||'Personagem')+' · '+stage+' · '+(f?.turns?.length||0)+' parte(s)';
 const editNow=f?(f.stage==='abertura'||f.stage==='continuacao'):true;
 const cont=f?.stage==='continuacao';
 $('csReceivedCard').hidden=!!f&&!cont;
 $('csExampleCard').hidden=!editNow;
 $('csMakeCard').hidden=!editNow;
 $('csResult').hidden=!f||!['decidir','finalizada'].includes(f.stage);
 if(editNow&&$('atlasManualPanel')?.parentElement===retryBox)$('csMakeFields').appendChild($('atlasManualPanel'));
 retryRefresh();
 $('csLegacy').hidden=!!f;
 $('csHint').textContent=f?.stage==='abertura'?'Você começa a cena. Escreva uma versão breve da ação; o Gemini a desenvolve.':f?.stage==='continuacao'?'Leia a cena recebida e escreva sua resposta em poucas linhas. O Gemini amplia suas ações.':f?.stage==='decidir'?'Sua resposta foi gerada. Edite antes de copiar; depois escolha continuar ou encerrar.':f?.stage==='finalizada'?'Cena encerrada. Você pode revisar o histórico ou reabri-la.':'Cena antiga: use seus textos como rascunho e confira o histórico.';
 $('csExampleHeading').textContent=cont?'2. Sua resposta de exemplo':'1. Sua cena de exemplo';
 $('csResultTitle').textContent=f?.stage==='finalizada'?'Última resposta':'Resposta gerada · editar antes de enviar';
 // O HTML antigo escondia o chat na etapa "decidir". Os controles movidos permanecem acessíveis.
 const m=$('modo')?.value,t=$('tam')?.value,l=$('lim')?.value;
 const missing=[];if(!m)missing.push('ON/OFF');if(!t)missing.push('tamanho');if(l===undefined||l==='')missing.push('limite');
 $('csConfigCallout').classList.toggle('cs-missing',missing.length>0);
 $('csConfigMessage').textContent=missing.length?'Antes de gerar, configure: '+missing.join(', ')+'.':'Modo '+m+' · '+t+' · meta '+(String(l)==='0'?'livre':l+' '+($('sceneUnit')?.value||'caracteres'));
 $('csConfigCallout').hidden=!editNow; $('csConfigPreset').hidden=missing.length===0;
 $('csHistoryCount').textContent='('+(f?.turns?.length||s.log?.length||0)+')';
 if(tab==='history')drawExtras();
}

// ATLAS 1.0.4: refazer a MESMA parte usando os parâmetros atuais, sem duplicar controles ou perder versões.
const retryBox=$('csRetryCard'),retryInput=$('csRetryFeedback'),retryButton=$('csRetryGo'),retryManual=$('csRetryManual'),retryStatus=$('csRetryStatus');
let retryBusy=false,retryActiveKey='',retryNoteTimer=null;
function retryTurn(){const s=cur(),f=s?.atlasFlow,t=f?.turns?.[f.turns.length-1];return f&&t&&['decidir','finalizada'].includes(f.stage)?{s,f,t,index:f.turns.length-1}:null}
function retryKey(){const q=retryTurn();return q?q.s.id+':'+q.index:''}
// Os campos são os mesmos do formulário original, por isso os handlers, o salvamento e
// as preferências de cada cena continuam válidos. Não use cópias independentes.
const retryOptions=$('sceneOptions'),retryQuick=$('csRetryQuick'),retryMore=$('csRetryMore');
const retryModeRow=$('modo')?.closest('.row'),retryLimitGroup=$('lim')?.parentElement;
const retrySummary=retryOptions?.querySelector('summary'),normalSummary=retrySummary?.textContent;
function syncRetrySettings(){
 if(!retryOptions||!retryModeRow||!retryLimitGroup)return;
 const inline=tab==='write'&&!!retryTurn();
 if(inline){
  if(retryModeRow.parentElement!==retryQuick)retryQuick.append(retryModeRow,retryLimitGroup);
  if(retryOptions.parentElement!==retryMore){retryMore.appendChild(retryOptions);retryOptions.open=false}
  if(retrySummary)retrySummary.textContent='⚙ Mais configurações: status, buffs e poderes';
 }else{
  if(retryModeRow.parentElement!==retryOptions){
   const anchor=retryOptions.querySelector('summary');
   if(anchor)anchor.after(retryModeRow,retryLimitGroup);else retryOptions.prepend(retryModeRow,retryLimitGroup);
  }
  if(retryOptions.parentElement!==$('csSettingsFields'))$('csSettingsFields').appendChild(retryOptions);
  if(retrySummary)retrySummary.textContent=normalSummary;
 }
 $('csRetryLimitHint').textContent='Meta de texto: só narração e falas. Nome, título, status e marcadores não contam. A IA tenta atingir o valor solicitado e ajusta a cena se ficar distante. 0 = livre.';
}
function retryConfig(){
 return {mode:$('modo')?.value||'',size:$('tam')?.value||'',limit:$('lim')?.value??'',unit:$('sceneUnit')?.value||'caracteres',statusOn:char()?.stOn!==false};
}
function retryCount(text,config){return root.sceneAmount(text,config.unit)}
function retryNotice(message,isError=false){retryStatus.textContent=message;retryStatus.style.color=isError?'#a13434':'var(--mu,#486c55)'}
function retryRestoreVersions(){
 const q=retryTurn(),items=q&&Array.isArray(q.t.atlasRevisions)?q.t.atlasRevisions:[],panel=$('csRetryRevisions'),host=$('csRetryVersionList');
 panel.hidden=!items.length;host.replaceChildren();if(!items.length)return;
 items.slice().reverse().forEach((rev,reverseIdx)=>{
  const pos=items.length-1-reverseIdx,v=document.createElement('section');v.className='cs-version';
  const title=document.createElement('strong');title.textContent='Versão '+(pos+1)+' · '+new Date(rev.at||Date.now()).toLocaleString('pt-BR');
  const why=document.createElement('p');why.className='cs-sub';why.textContent=rev.feedback?'Alterada porque: '+rev.feedback:'Versão anterior preservada.';
  const sample=document.createElement('pre');sample.textContent=rev.text||'';
  const btn=document.createElement('button');btn.type='button';btn.textContent='↶ Restaurar esta versão';btn.disabled=retryBusy;
  btn.onclick=()=>{const curTurn=retryTurn();if(!curTurn||curTurn.s.id!==q.s.id||curTurn.index!==q.index)return retryNotice('Abra a cena correta antes de restaurar.',true);
   if(!window.confirm('Restaurar esta versão? A atual também será guardada no histórico de versões.'))return;
   const response=retryReplace(curTurn,rev.text,'Restauração manual da versão '+(pos+1));retryNotice(response?'✓ Versão restaurada. Confira e copie quando estiver pronto.':'Não foi possível salvar a restauração.',!response)};
  v.append(title,why,sample,btn);host.appendChild(v)
 });
}
function retryRefresh(){
 const q=retryTurn(),key=retryKey();retryBox.hidden=!q;
 syncRetrySettings();
 if(!q)return;
 const counter=$('csResultCount'),config=retryConfig(),count=retryCount(q.t.output,config);
 counter.textContent=root.sceneCountLabel(q.t.output,config.unit,Number(config.limit));
 counter.style.color=count>0&&!root.sceneTargetMet(count,config.limit,config.unit)?'#a13434':'';
 if(key!==retryActiveKey){retryActiveKey=key;retryInput.value=q.t.atlasRetryDraft||'';retryNotice('')}
 retryButton.disabled=retryBusy;retryManual.disabled=retryBusy;
 retryRestoreVersions();
}
function retryReplace(q,raw,feedback){
 const text=String(raw||'').trim();if(!text||text==='…')return false;
 const {s,f,t,index}=q,prev=t.output,prevVersions=Array.isArray(t.atlasRevisions)?t.atlasRevisions.slice():[];
 const drafts=Array.isArray(s.atlasDrafts)?s.atlasDrafts:(s.atlasDrafts=[]);
 const existing=drafts.find(d=>d.turnIndex===index);
 const oldDraft=existing?{...existing}:null,oldLatest=s.atlasLatestDraftId,oldLast=s.atlasLastDraft;
 let d=existing,created=false;
 if(!d){d={id:'retry'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),turnIndex:index,createdAt:Date.now()};drafts.push(d);created=true}
 if(prev!==text){
  t.atlasRevisions=prevVersions.concat([{text:prev,feedback:String(feedback||'').trim(),at:Date.now()}]).slice(-15);
 }
 t.output=text;t.atlasRetryDraft=retryInput.value;
 d.text=text;d.updatedAt=Date.now();delete d.copiedAt;
 s.atlasLatestDraftId=d.id;s.atlasLastDraft=text;
 if(!save()){
  t.output=prev;t.atlasRevisions=prevVersions;
  if(created)drafts.splice(drafts.indexOf(d),1);else if(oldDraft)Object.assign(d,oldDraft);
  s.atlasLatestDraftId=oldLatest;s.atlasLastDraft=oldLast;
  return false;
 }
 $('out').textContent=text;root.AtlasSceneFlow?.render?.();root.cnt?.();retryRestoreVersions();return true;
}
function retryBuildPrompt(q,feedback,config){
 const {s,f,t,index}=q;
 const snap={sceneId:s.id,kind:f.kind,phase:t.phase,source:t.source,input:t.input||'',idea:t.idea||'',turns:f.turns.slice(0,index)};
 const original=root.AtlasSceneFlow.prompt(snap);
 const guide=String(feedback||'').trim()||'Refaça com outras palavras, de forma mais natural, sem alterar os fatos nem minhas ações.';
 const request=original+'\n\n'+[
 'TAREFA DE REVISÃO DA ÚLTIMA CENA — NÃO ESCREVA UMA NOVA PARTE DA HISTÓRIA.',
 'Você já havia gerado a cena abaixo, mas o jogador NÃO gostou. Reescreva SOMENTE esta mesma resposta.',
 'O QUE O JOGADOR NÃO GOSTOU / QUER CORRIGIR:\n'+guide,
 'VERSÃO ANTERIOR PARA CORRIGIR (NÃO REPITA SE O JOGADOR PEDIU MUDANÇAS):\n'+String(root.AtlasStructureEngine?.stripStats?.(t.output)||t.output||''),
 'Mantenha a mesma cena recebida, a cronologia, o personagem ativo, o rascunho original e as ações autorizadas.',
 'Mantenha a primeira pessoa, o estilo próprio e a formatação já aprendida. Não mude diálogos nem crie decisões, poderes, efeitos, gasto de Ki ou resultados de outros.',
 'CONFIGURAÇÕES ATUAIS DA NOVA VERSÃO (substituem os parâmetros usados na versão anterior): modo '+config.mode+', tamanho '+config.size+'. '+(Number(config.limit)===0?'Sem limite numérico.':root.sceneLimitInstruction(config.limit,config.unit))+' O status não conta no limite, mesmo quando ligado. '+(config.statusOn?'O aplicativo adiciona o status automaticamente, não o gere.':'Status desligado.')+' Respeite o limite, mesmo se a resposta anterior era mais extensa.',
 'Responda SOMENTE com a NOVA versão da cena atual, sem status adicional nem comentários de explicação.'
 ].join('\n\n');
 return typeof root.pers==='function'?root.pers(request):request;
}
function retryGuard(q,original){const now=retryTurn();return !!(now&&now.s.id===q.s.id&&now.index===q.index&&now.t===q.t&&now.t.output===original&&char()?.id===q.characterId)}
function retrySaveFeedback(){const q=retryTurn();if(!q)return;q.t.atlasRetryDraft=retryInput.value;save()}
retryInput.addEventListener('input',()=>{if(retryNoteTimer)clearTimeout(retryNoteTimer);retryNoteTimer=setTimeout(retrySaveFeedback,260)});
async function retryGenerate(manual=false){
 if(retryBusy)return;
 const q=retryTurn();if(!q)return retryNotice('Gere uma cena antes de usar Refazer.',true);
 if(retryNoteTimer){clearTimeout(retryNoteTimer);retryNoteTimer=null}
 const config=retryConfig(),check=root.ScenePrefs?.validate?.();
 if(check&&!check.ok){syncRetrySettings();return retryNotice('⚠ '+check.error,true)}
 if(!config.mode||!config.size||config.limit.trim()===''||!Number.isSafeInteger(Number(config.limit))||Number(config.limit)<0){
  syncRetrySettings();return retryNotice('⚠ Escolha o modo, o tamanho e um limite inteiro maior ou igual a 0.',true)
 }
 const feedback=retryInput.value.trim(),original=q.t.output;
 q.characterId=char()?.id;
 q.t.atlasRetryDraft=retryInput.value;
 if(!save())return retryNotice('Não foi possível guardar sua crítica. Confira o armazenamento.',true);
 const prompt=retryBuildPrompt(q,feedback,config);
 const target={limit:Number(config.limit),unit:config.unit,character:char(),sceneName:q.s.name};
 const guard=()=>retryGuard(q,original)&&JSON.stringify(retryConfig())===JSON.stringify(config);
 const finalize=text=>typeof root.addSt==='function'?root.addSt(String(text||'').trim()):String(text||'').trim();
 const apply=result=>{if(!guard())throw new Error('A cena ou as configurações mudaram durante a geração. A resposta anterior foi preservada.');
  const candidate=result.final,count=result.count;
  if(!candidate||!count)throw new Error('A IA devolveu um texto sem narração ou falas. A versão anterior foi mantida.');
  if(!retryReplace(q,candidate,feedback))throw new Error('Não foi possível gravar a nova cena. A versão anterior foi preservada.');
  retryNotice(root.sceneTargetResultMessage(result,target)+' A versão anterior está em “Versões anteriores”.',!root.sceneTargetMet(count,target.limit,target.unit));
  retryRefresh();
 };
 const acceptManual=text=>{if(!guard())throw new Error('A cena ou as configurações mudaram. Prepare o pedido novamente.');const final=finalize(text);apply({final,count:root.sceneAmount(final,target.unit,target.character,target.sceneName),attempts:1})};
 const openManual=()=>{
  if(!root.AtlasManualAI?.show)return retryNotice('Alternativa manual indisponível nesta instalação.',true);
  const manualPanel=$('atlasManualPanel');if(manualPanel?.parentElement!==retryBox)retryBox.appendChild(manualPanel);
  root.AtlasManualAI.show(root.sceneTargetPrompt(prompt,target),acceptManual,target);
  retryNotice('Copie o pedido para o ChatGPT, depois cole a resposta no campo que abriu. A cena atual continua salva.');
 };
 if(manual){openManual();return}
 retryBusy=true;retryButton.textContent='⏳ Refazendo cena…';retryButton.disabled=retryManual.disabled=true;
 retryNotice('Gerando uma nova versão. O texto atual continua salvo até a nova resposta ficar pronta.');
 try{const generator=await root.claude?.use?.('sample');if(!generator)throw new Error('Gemini não está conectado.');
  const result=await root.sceneGenerateSized(generator,prompt,target,{guard,finalize,onProgress:(n,L,u,i)=>retryNotice('Ajustando tamanho ('+n+' / '+L+' '+u+' de narração e falas) · tentativa '+(i+1)+' de 3…')});apply(result);
 }catch(error){retryNotice('⚠ Não consegui refazer: '+(error?.message||error)+'. Sua versão anterior permanece intacta. Você pode tentar novamente ou usar a alternativa ChatGPT.',true)}
 finally{retryBusy=false;retryButton.textContent='🔄 Refazer esta cena com IA';retryRefresh()}
}
retryButton.onclick=()=>retryGenerate(false);retryManual.onclick=()=>retryGenerate(true);
// O mesmo atalho aparece no editor limpo, sem duplicar telas de configuração.
const editorCopy=$('atlasEditCopy');if(editorCopy){
 const editorRetry=document.createElement('button');editorRetry.type='button';editorRetry.id='atlasEditRetry';editorRetry.className='ae-btn secondary';editorRetry.textContent='🔄 Refazer com IA · ajustar configurações';
 editorRetry.style.cssText='display:block;width:100%;margin:10px 0;border:1px solid var(--bd,#d4e0d4)';
 editorCopy.insertAdjacentElement('afterend',editorRetry);
 editorRetry.onclick=()=>{const editWhere=$('atlasEditWhere')?.textContent||'';
  const oldPart=editWhere.match(/Parte\s+(\d+)/i),q=retryTurn();
  if(q&&oldPart&&Number(oldPart[1])!==q.index+1){return ($('atlasEditFeedback').textContent='Para refazer uma parte antiga, selecione-a como última resposta da história. Esta opção refaz a resposta mais recente.');}
  $('atlasEditBack')?.click();onTab('write');refresh();retryBox.scrollIntoView({behavior:'smooth',block:'start'});
 };
}
root.AtlasSceneRetry={open:()=>{onTab('write');refresh();retryBox.scrollIntoView({block:'center'})},retry:retryGenerate,refresh:retryRefresh};

const go=$('go');
if(go){go.addEventListener('click',event=>{const chk=root.ScenePrefs?.validate?.();if(chk&&!chk.ok){event.preventDefault();event.stopImmediatePropagation();openSettings();const p=$('csStyleStatus');if(p)p.textContent='⚠ '+chk.error;}},true)}
const oldGenerated=root.AtlasSceneFlow.generated;
if(typeof oldGenerated==='function')root.AtlasSceneFlow.generated=function(){const result=oldGenerated.apply(this,arguments);refresh();return result};
const oldRender=root.AtlasSceneFlow.render;
if(typeof oldRender==='function')root.AtlasSceneFlow.render=function(){const result=oldRender.apply(this,arguments);refresh();return result};
const oldDraw=root.drawScenes;
if(typeof oldDraw==='function')root.drawScenes=function(){const result=oldDraw.apply(this,arguments);refresh();return result};
$('scenePicker')?.addEventListener('change',()=>setTimeout(refresh,0));
for(const id of ['modo','tam','lim','sceneUnit'])$(id)?.addEventListener('change',()=>setTimeout(refresh,0));
$('lim')?.addEventListener('input',()=>setTimeout(refresh,0));
$('csStyleSample').addEventListener('input',()=>{$('csStyleStatus').textContent='Exemplo alterado. Toque em Salvar estilo para aplicar.'});
// Não assume atualizações em tempo real do WhatsApp: somente cenas já armazenadas pelo aplicativo.
page.addEventListener('click',e=>{const el=e.target?.closest?.('#afContinue,#afFinish,#afReopen');if(el){onTab('write');refresh()}});
document.title='Dragon RPG ATLAS · 1.0.4';
const versionTag=document.querySelector('.atlas-tag');if(versionTag)versionTag.textContent='ATLAS · 1.0.4';
root.AtlasSceneStudio={refresh,showTab:onTab};
refresh();
})(window);
