/* Celebration choreography, runs independently from match actions. */
const celebrationRules=[
['jamal','passinho (?:do |de )?(?:jamal|yamal|lamine)|danca do jamal'],
['heart','faz (?:um )?coracao|coracao com (?:as )?maos|coracao'],
['knees','desliza (?:de |com os )?joelhos|escorrega de joelhos|ajoelha|fica de joelhos'],
['chest','bate (?:no |o )?peito|batendo no peito'],
['pointSky','aponta (?:para |pro |pra |ao )?(?:o )?ceu'],
['point','aponta|apontando|manda beijo'],
['spread','abre (?:os )?bracos|bracos abertos|aviao'],
['raise','levanta (?:os )?bracos|ergue (?:os )?bracos|bracos para cima'],
['wave','acena|chama (?:a )?torcida|da tchau'],
['clap','bate palmas|aplaude|palmas'],
['spin','gira|rodopia|da (?:uma )?volta|pirueta'],
['jump','pula|salta|pulando|saltita'],
['arms','mexe (?:os )?bracos|balanca (?:os )?bracos|dancinha com (?:os )?bracos|danca com (?:os )?bracos|movimenta (?:os )?bracos'],
['shoulders','balanca (?:os )?ombros|mexe (?:os )?ombros'],
['run','corre (?:para |pro |pra )?(?:o )?escanteio|corre para (?:a )?torcida|corre'],
['dance','dancinha|danca|dancando|passinho|rebola|comemora'],
['pose','faz (?:uma )?pose|posa|pose|fica parado']
];
const danceScan=new RegExp('\\b(?:'+celebrationRules.map(r=>r[1]).join('|')+')\\b','g');
const danceRules=celebrationRules.map(([kind,p])=>({kind,rx:new RegExp('^(?:'+p+')$')}));
function celebrationCommands(n){let speed=/devagar|lento|lentamente/.test(n)?.65:/rapido|acelerado|louco|louca|maluc/.test(n)?1.55:1;let count=/tres vezes|3 vezes/.test(n)?3:/duas vezes|2 vezes/.test(n)?2:1;let commands=[...n.matchAll(danceScan)].map(m=>danceRules.find(x=>x.rx.test(m[0]))?.kind).filter(Boolean);return Array.from({length:count},()=>commands).flat().map(kind=>({kind,speed}))}
function isResumeCelebration(n){return /\b(?:volta(?:r)? (?:pro|para o|ao) jogo|continua(?:r)? (?:o )?jogo|segue o jogo|reinicia (?:o )?jogo|bola rolando|fim da comemoracao|encerra (?:a )?comemoracao|apita (?:o )?reinicio)\b/.test(n)}
let celebration=null;
function beginCelebration(p){if(celebration)finishCelebration(false);let now=performance.now();celebration={actor:p,start:now,until:now+12000,actions:[{kind:'spread',speed:1}],current:null,baseAngle:p.angle,last:null};p.run=0;p.pose='celebrate';p.poseEnd=gameTime+60;setTarget(p,p.x,p.z);$('celebrationBar').hidden=false;$('celebrationName').textContent=p.name+' · COMEMORAÇÃO';$('celebrationHint').textContent='Narre a dança ou diga “volta pro jogo”';}
function finishCelebration(resume=true){if(!celebration)return;let c=celebration;c.actor.pose='';c.actor.bodyMotion=null;c.actor.run=0;c.actor.poseEnd=0;c.actor.angle=c.baseAngle;celebration=null;$('celebrationBar').hidden=true;if(resume)event('Comemoração encerrada. Bola vai voltar a rolar.','REINÍCIO')}
function routeCelebration(n,final){if(!celebration)return false;if(varDecision(n)){if(final){finishCelebration(false);showVAR(varDecision(n))}return true}if(isResumeCelebration(n)){if(final)finishCelebration();return true}if(/\b(?:home|tela inicial|menu principal)\b/.test(n)){if(final)goHome();return true}
if(/\b(?:para de dancar|pare de dancar|parar a danca|pare a comemoracao)\b/.test(n)){if(final){celebration.actions=[];celebration.current=null;celebration.actor.bodyMotion=null;celebration.actor.pose='';celebration.until=performance.now()+10000}return true}
let cmds=celebrationCommands(n);if(!cmds.length&&/\b(?:repete|repetir|de novo|mais uma vez|continua)\b/.test(n)&&celebration.last)cmds=[{...celebration.last}];if(cmds.length&&final){if(celebration.current?.kind==='spread'&&!celebration.lastUser){celebration.current=null;celebration.actions=[]}celebration.lastUser=true;celebration.actions.push(...cmds);celebration.until=performance.now()+12000;$('celebrationHint').textContent=n;event(celebration.actor.name+': '+n,'COMEMORAÇÃO')}return true}
function tickCelebration(dt,now){let c=celebration;if(!c)return;let p=c.actor;if(!c.current&&c.actions.length){c.current=c.actions.shift();c.current.started=now;c.current.duration=({jamal:3.2,dance:3,arms:2.8,run:1.8,knees:1.6,pose:2}[c.current.kind]||1.45)*1000/c.current.speed;c.last={kind:c.current.kind,speed:c.current.speed}}
if(c.current){let a=c.current,t=(now-a.started)/1000*a.speed;p.bodyMotion={kind:a.kind,t,speed:a.speed,progress:clamp((now-a.started)/a.duration,0,1)};p.pose='';p.angle=c.baseAngle;if(a.kind==='spin')p.angle=c.baseAngle+t*Math.PI*2;if(a.kind==='run'){let s=p.team?-1:1;p.x=clamp(p.x+dt*s*3,-49,49);p.z=clamp(p.z+dt*(p.z>0?1:-1)*5,-31,31);p.run=.9;p.phase+=dt*13}else p.run=0;if(now-a.started>=a.duration){c.current=null;p.bodyMotion=null;p.run=0;c.until=Math.max(c.until,now+7000)}}else{p.bodyMotion={kind:'pose',t:(now-c.start)/1000,speed:1,progress:0};if(now>c.until)finishCelebration()}}
function goHome(){if(celebration)finishCelebration(false);if(wantsMic)$('mic').click();matchPhase='idle';reset();$('lineupPanel').hidden=true;$('setupStage').hidden=false;$('setupStage').textContent='APERTE INICIAR JOGO';$('startMatch').textContent='▶ Iniciar jogo';$('homePanel').hidden=false;document.body.classList.remove('broadcast','field-expanded');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});try{screen.orientation?.unlock?.()}catch(e){}window.scrollTo({top:0,behavior:'smooth'});event('Estúdio pronto. Inicie uma partida.')}
