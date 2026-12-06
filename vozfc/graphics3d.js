/* Voz FC WebGL renderer — independent from the game engine. */
(async()=>{
const stage=document.getElementById('stage'), legacy=document.getElementById('view'), status=document.getElementById('graphicsStatus');
let T;
try{T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js')}catch(e){status.textContent='Gráficos: leve (3D indisponível)';return}
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){status.textContent='Gráficos: leve (sem WebGL)';return}
const canvas=renderer.domElement;canvas.className='webgl-field';canvas.setAttribute('aria-label','Campo de futebol 3D');stage.insertBefore(canvas,legacy.nextSibling);
const overlay=document.createElement('canvas');overlay.className='webgl-labels';stage.insertBefore(overlay,canvas.nextSibling);const labelCtx=overlay.getContext('2d');
const scene=new T.Scene();scene.background=new T.Color(0x9dbbd5);scene.fog=new T.Fog(0x9dbbd5,150,280);
const cam=new T.PerspectiveCamera(49,1,.3,350);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const hemi=new T.HemisphereLight(0xdcecff,0x536b43,2.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff2d7,2.5);sun.position.set(-45,65,35);scene.add(sun,sun.target);sun.target.position.set(0,0,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-62,right:62,top:48,bottom:-48,near:1,far:160});sun.shadow.bias=-.00025;sun.shadow.normalBias=.04;
const fill=new T.DirectionalLight(0xcde5ff,.6);fill.position.set(45,30,-45);scene.add(fill);
const mat=(color,roughness=.8,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
const white=mat(0xf5f6ef), dark=mat(0x182939), concrete=mat(0x71818e), steel=mat(0x314356,.45), glass=mat(0x273e57,.35), runway=mat(0x354d4b), roof=mat(0x344959), seat=mat(0x243b56);
const boxGeo=new T.BoxGeometry(1,1,1), sphereGeo=new T.SphereGeometry(1,12,9), cylGeo=new T.CylinderGeometry(1,1,1,10);
function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
function box(m,x,y,z,sx,sy,sz,parent=scene){return mesh(boxGeo,m,x,y,z,sx,sy,sz,parent)}
function ell(m,x,y,z,sx,sy,sz,parent=scene){return mesh(sphereGeo,m,x,y,z,sx,sy,sz,parent)}
function bar(m,a,b,r=.06,parent=scene){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),mid=A.clone().add(B).multiplyScalar(.5),o=mesh(cylGeo,m,mid.x,mid.y,mid.z,r,d.length(),r,parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
let seed=934;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function texture(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const turf=texture((g,w,h)=>{g.fillStyle='#3c8950';g.fillRect(0,0,w,h);for(let i=0;i<18000;i++){let x=rand()*w,y=rand()*h;g.fillStyle=rand()>.5?'rgba(179,223,115,.11)':'rgba(15,65,29,.14)';g.fillRect(x,y,1+rand()*2,1+rand()*5)}},256,256);turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(20,13);
const stripe=texture((g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#39863b':'#4c9a41';g.fillRect(i*w/16,0,w/16,h)}for(let i=0;i<30000;i++){g.fillStyle=rand()>.5?'rgba(194,224,137,.11)':'rgba(6,53,28,.15)';g.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*3)}},1024,512);
const pitch=mesh(new T.PlaneGeometry(106,68),mat(0xffffff,.98,{map:stripe}),0,.015,0);pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;
box(runway,0,-.3,0,138,.5,100).receiveShadow=true;
const paint=mat(0xf1f4e6,.92);
function line(x1,z1,x2,z2,w=.12){let dx=x2-x1,dz=z2-z1;let o=box(paint,(x1+x2)/2,.038,(z1+z2)/2,Math.hypot(dx,dz),.025,w);o.rotation.y=-Math.atan2(dz,dx);return o}
function ring(x,z,r,start=0,end=Math.PI*2){let n=Math.ceil(64*(end-start)/(Math.PI*2));for(let i=0;i<n;i++){let a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;line(x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r)}}
function rect(x1,z1,x2,z2){line(x1,z1,x2,z1);line(x2,z1,x2,z2);line(x2,z2,x1,z2);line(x1,z2,x1,z1)}
rect(-52.5,-33.5,52.5,33.5);line(0,-33.5,0,33.5);ring(0,0,9.15);for(let x of [-41.5,0,41.5]){let spot=mesh(new T.CircleGeometry(.17,16),paint,x,.055,0);spot.rotation.x=-Math.PI/2}
for(let s of [-1,1]){rect(s*52.5,-20.16,s*36,20.16);rect(s*52.5,-9.16,s*47,9.16);let a=s===1?Math.PI-.91:-.91;ring(s*41.5,0,9.15,a,a+1.82);for(let z of [-33.5,33.5]){let cornerAngle=s===1?(z>0?Math.PI:Math.PI/2):(z>0?-Math.PI/2:0);if(s===1&&z>0)cornerAngle=Math.PI;if(s===1&&z<0)cornerAngle=Math.PI/2;ring(s*52.5,z,1,cornerAngle,cornerAngle+Math.PI/2);bar(white,[s*52.5,0,z],[s*52.5,1.6,z],.035);box(mat(0xffd43b),s*52.5,.0+1.37,z+.24,.035,.36,.48)}}
const netmat=new T.LineBasicMaterial({color:0xe7f1f6,transparent:true,opacity:.62});
for(let s of [-1,1]){const x=s*52.5,back=s*55.4,z=3.66,hh=2.44;for(let t of [-z,z]){bar(white,[x,0,t],[x,hh,t],.065);bar(white,[x,hh,t],[back,hh,t],.05);bar(white,[back,0,t],[back,hh,t],.035)}bar(white,[x,hh,-z],[x,hh,z],.065);let v=[];const seg=(a,b)=>v.push(...a,...b);for(let zz=-z;zz<=z+.1;zz+=.42){seg([x,hh,zz],[back,hh,zz]);seg([back,hh,zz],[back,0,zz])}for(let y=0;y<=hh+.01;y+=.32){seg([back,y,-z],[back,y,z]);for(let zz of [-z,z])seg([x,y,zz],[back,y,zz])}for(let xx=52.5;xx<=55.4;xx+=.4)for(let zz of [-z,z])seg([s*xx,0,zz],[s*xx,hh,zz]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));scene.add(new T.LineSegments(g,netmat))}
const adTex=texture((g,w,h)=>{g.fillStyle='#0d2032';g.fillRect(0,0,w,h);g.fillStyle='#baf264';g.font='900 42px Arial';g.textAlign='center';g.fillText('VOZ FC  •  LIVE',w/2,54);g.fillStyle='#e7f3f6';g.font='bold 13px Arial';g.fillText('ESTÚDIO DE FUTEBOL',w/2,79)},384,96);
const adMat=mat(0xffffff,.6,{map:adTex,emissive:0x202c35,emissiveIntensity:.35});
for(let s of [-1,1]){for(let x=-54;x<=54;x+=9){box(adMat,x,.65,s*37.8,8.8,1.2,.22)}for(let z=-27;z<=27;z+=9){let o=box(adMat,s*58,.65,z,8.8,1.2,.22);o.rotation.y=Math.PI/2}}
const crowdPositions=[];const roofParts=[];
for(let side of [-1,1]){for(let row=0;row<10;row++){const y=1.6+row*.86,z=side*(41+row*1.25);box(row%3?seat:concrete,0,y-.33,z,126,.65,1.27);for(let x=-60;x<=60;x+=.95){if(Math.abs(x%15)<.75||rand()<.15)continue;crowdPositions.push([x+rand()*.3,y+.34,z,rand()])}}
box(steel,0,11.0,side*53.8,128,2,.5);box(roof,0,12.6,side*51,132,.5,10);for(let x=-60;x<=60;x+=15){bar(steel,[x,0,side*54],[x,12.6,side*54],.19);bar(steel,[x,11.2,side*45],[x,12.6,side*54],.13)}
for(let row=0;row<8;row++){let x=side*(62+row*1.2),y=1.6+row*.86;box(row%3?seat:concrete,x,y-.33,0,1.27,.65,78);for(let z=-36;z<=36;z+=1.15){if(Math.abs(z%12)<.8||rand()<.18)continue;crowdPositions.push([x,y+.34,z+rand()*.25,rand()])}}
box(roof,side*69,10.8,0,10,.5,82);
for(let z of [-30,30]){let x=side*61;bar(steel,[x,0,z],[x,18,z],.25);box(steel,x,18,z,2.5,1.15,.5);for(let i=-1;i<=1;i++)box(new T.MeshBasicMaterial({color:0xfff5dc}),x+i*.75,18,z+.27,.6,.8,.08)}
}
const dummy=new T.Object3D(), crowdColors=[0xf1ede0,0x284e94,0xb74443,0xd3a74b,0x8794aa,0x52665a];const bodies=new T.InstancedMesh(boxGeo,mat(0xffffff),crowdPositions.length), heads=new T.InstancedMesh(sphereGeo,mat(0xc09a78),crowdPositions.length);
crowdPositions.forEach(([x,y,z,r],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(.39,.49,.32);dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix);bodies.setColorAt(i,new T.Color(crowdColors[Math.floor(r*crowdColors.length)]));dummy.position.y=y+.37;dummy.scale.set(.14,.15,.14);dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix)});scene.add(bodies,heads);
const shadowTex=texture((g,w,h)=>{let q=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)},64,64);
const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});function shadow(parent,r){const o=mesh(new T.PlaneGeometry(1,1),shadowMat,0,.05,0,r,r,1,parent);o.rotation.x=-Math.PI/2;return o}
const jerseys=[mat(0x2365d9,.75),mat(0xd33145,.75)], keeperMats=[mat(0x17b19e),mat(0xe5b42f)], shortsMats=[mat(0xf0f3ef),mat(0x202944)], skins=[mat(0xbc805d),mat(0xe2b08b),mat(0x88503b),mat(0xca946c)], hair=mat(0x292027), boots=mat(0x17202a,.45), socks=mat(0xf0f1e8), collar=mat(0xeef3f5);
const torsoGeo=new T.CylinderGeometry(.28,.19,.53,8), shortGeo=new T.CylinderGeometry(.17,.135,.28,8);
const models=[];
function buildPlayer(team,i){
const root=new T.Group();scene.add(root);const ground=shadow(root,1.65), rig=new T.Group();root.add(rig);const shirt=i===0?keeperMats[team]:jerseys[team], skin=skins[(i+team)%4], short=shortsMats[team];
const pelvis=new T.Group();pelvis.position.y=.95;rig.add(pelvis);box(short,0,0,0,.38,.23,.30,pelvis);
const torso=new T.Group();torso.position.y=.99;rig.add(torso);mesh(torsoGeo,shirt,0,.28,0,1,1,.76,torso);ell(shirt,0,.46,0,.30,.10,.22,torso);mesh(cylGeo,collar,0,.53,0,.095,.025,.095,torso);mesh(cylGeo,skin,0,.58,0,.075,.13,.075,torso);ell(skin,0,.73,0,.145,.19,.145,torso);ell(hair,0,.84,-.018,.148,.094,.142,torso);
let jerseyNumber=texture((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font='900 82px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),w/2,h/2)},128,128);let numMat=new T.MeshBasicMaterial({map:jerseyNumber,transparent:true,depthWrite:false,side:T.DoubleSide});let number=mesh(new T.PlaneGeometry(.31,.34),numMat,0,.30,-.225,1,1,1,torso);number.rotation.y=Math.PI;
const legs=[],arms=[];
for(let s of [-1,1]){const hip=new T.Group();hip.position.set(s*.13,.91,0);rig.add(hip);mesh(shortGeo,short,0,-.13,0,1,1,1,hip);ell(skin,0,-.29,0,.092,.20,.093,hip);const knee=new T.Group();knee.position.y=-.39;hip.add(knee);ell(socks,0,-.19,0,.084,.22,.084,knee);ell(boots,0,-.43,.065,.085,.07,.16,knee);legs.push({hip,knee});
const shoulder=new T.Group();shoulder.position.set(s*.27,.43,0);torso.add(shoulder);shoulder.rotation.z=s*.13;ell(shirt,0,-.08,0,.105,.15,.105,shoulder);ell(skin,0,-.22,0,.067,.12,.071,shoulder);const elbow=new T.Group();elbow.position.y=-.30;shoulder.add(elbow);ell(skin,0,-.12,0,.055,.135,.059,elbow);ell(skin,0,-.25,0,.065,.075,.065,elbow);arms.push({shoulder,elbow})}
rig.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});return {root,rig,torso,legs,arms,ground};
}
for(let t=0;t<2;t++)for(let i=0;i<11;i++)models.push(buildPlayer(t,i));
const ballTexture=texture((g,w,h)=>{g.fillStyle='#f7f7f1';g.fillRect(0,0,w,h);for(let row=0;row<4;row++)for(let col=0;col<8;col++){let x=col*w/8+(row%2)*w/16,y=(row+.5)*h/4,r=17;g.beginPath();for(let k=0;k<5;k++){let a=-Math.PI/2+k*2*Math.PI/5;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fillStyle='#253040';g.fill();g.strokeStyle='#6e7681';g.lineWidth=1.4;g.stroke()}},512,256);
const ballMesh=mesh(new T.SphereGeometry(.25,20,14),mat(0xffffff,.48,{map:ballTexture}),0,.35,0);ballMesh.castShadow=true;const ballShadow=new T.Group();scene.add(ballShadow);shadow(ballShadow,.85);
const marker=mesh(new T.RingGeometry(.73,.81,36),new T.MeshBasicMaterial({color:0xd6ff55,side:T.DoubleSide}),0,.065,0);marker.rotation.x=-Math.PI/2;
const markerArrow=mesh(new T.ConeGeometry(.16,.34,4),new T.MeshBasicMaterial({color:0xd6ff55}),0,2.35,0);markerArrow.rotation.z=Math.PI;
let quality='standard',lost=false,lastBall=new T.Vector3(),w=0,h=0,ratio=1,trail=[],trailAction=null;
function applyQuality(q){quality=q;renderer.shadowMap.enabled=q==='high';renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=q==='high';renderer.setPixelRatio(q==='high'?Math.min(devicePixelRatio,1.7):Math.min(devicePixelRatio,1.15));bodies.visible=q==='high'||q==='standard';heads.visible=q==='high';w=0;status.textContent=q==='high'?'Gráficos: 3D alto':'Gráficos: 3D equilibrado'}
function visible(on){canvas.style.display=on?'block':'none';overlay.style.display=on?'block':'none';legacy.style.opacity=on?'0':'1'}
function resize(){let a=stage.getBoundingClientRect(),nw=Math.round(a.width),nh=Math.round(a.height);if(nw<1||nh<1)return;if(w===nw&&h===nh)return;w=nw;h=nh;renderer.setSize(w,h,false);ratio=Math.min(devicePixelRatio||1,1.5);overlay.width=Math.round(w*ratio);overlay.height=Math.round(h*ratio);cam.aspect=w/h;cam.updateProjectionMatrix()}

function label(text,x,y,z,selected,number=null,team=0,rivals=false){const v=new T.Vector3(x,y,z).project(cam);if(v.z<-1||v.z>1||Math.abs(v.x)>1.06||Math.abs(v.y)>1.06)return;let X=(v.x*.5+.5)*w,Y=(-v.y*.5+.5)*h;labelCtx.font=(selected?'800':'600')+' 11px system-ui';let tw=labelCtx.measureText(text).width+14;
if(rivals&&selected){let total=tw+25,left=X-total/2;labelCtx.fillStyle='#0005';labelCtx.fillRect(left+2,Y-16,total,20);labelCtx.fillStyle=team===0?'#7854c7':'#db4a52';labelCtx.fillRect(left,Y-18,25,18);labelCtx.fillStyle='#f7f7fa';labelCtx.fillRect(left+25,Y-18,tw,18);labelCtx.fillStyle='#fff';labelCtx.textAlign='center';labelCtx.fillText(String(number).padStart(2,'0'),left+12.5,Y-5);labelCtx.fillStyle='#202338';labelCtx.fillText(text,left+25+tw/2,Y-5);return}
labelCtx.fillStyle=selected?'#152216e8':'#102033cc';labelCtx.fillRect(X-tw/2,Y-15,tw,17);labelCtx.fillStyle=selected?'#dfff8c':'#fff';labelCtx.textAlign='center';labelCtx.fillText(text,X,Y-3)}
function drawTrajectory(ball,active,mode,phase){if(mode!=='rivals'||phase!=='playing'){trail=[];trailAction=null;return}
if(active!==trailAction){trail=[];trailAction=active}
let moving=active&&['pass','shot','clear','intercept'].includes(active.kind)&&active.start&&active.end;if(!moving){trail=[];return}
let v=new T.Vector3(ball.x,ball.y,ball.z);if(!trail.length||v.distanceTo(trail[trail.length-1])>.22)trail.push(v);if(trail.length>24)trail.shift();
let points=trail.map(p=>p.clone().project(cam)).filter(p=>p.z>-1&&p.z<1);if(points.length<2)return;
labelCtx.save();labelCtx.lineCap='round';labelCtx.lineJoin='round';for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],f=i/(points.length-1);labelCtx.strokeStyle='rgba(240,255,255,'+(f*.65)+')';labelCtx.lineWidth=1+f*2.6;labelCtx.beginPath();labelCtx.moveTo((a.x*.5+.5)*w,(-a.y*.5+.5)*h);labelCtx.lineTo((b.x*.5+.5)*w,(-b.y*.5+.5)*h);labelCtx.stroke()}labelCtx.restore()}
function frame(state){if(lost||quality==='light')return false;try{
resize();if(!w||!h)return false;let {players,ball,owner,active,phase,labels,setupNames,camera,target,mode,celebrationActor,dt}=state;
cam.position.set(camera.x,camera.y,camera.z);cam.fov=mode==='celebration'?38:mode==='rivals'?46:mode==='top'?56:mode==='close'?51:53;if(cam.aspect<1.2&&mode!=='close'&&mode!=='celebration'&&mode!=='rivals')cam.fov=Math.min(102,cam.fov*(1.4/cam.aspect));cam.updateProjectionMatrix();cam.lookAt(target.x,target.y,target.z);
for(let p of players){const m=models[p.team*11+p.i];if(!m)continue;let on=!p.sentOff&&(phase==='playing'||(phase==='setup'&&setupNames[p.team]?.[p.i]));m.root.visible=on;if(!on)continue;m.root.position.set(p.x,0,p.z);m.root.rotation.y=Math.PI/2-p.angle;let r=p.run||0,cycle=p.phase||0,pose=p.pose||'',kick=pose==='kick'||pose==='volley',diving=['dive','slide','injured'].includes(pose),celebrate=pose==='celebrate',head=pose==='header',throwing=pose==='throw',reach=pose==='reach';
m.rig.position.y=head?.18+Math.abs(Math.sin(cycle))*.15:pose==='volley'?.22:diving?.12:.03+Math.abs(Math.sin(cycle))*r*.07;m.rig.rotation.x=diving?-1.05:pose==='volley'?-.4:r*.11;m.rig.rotation.z=diving?.2:0;m.torso.rotation.y=r*Math.sin(cycle)*.10;m.torso.rotation.x=head?-.22:0;
m.legs.forEach((l,i)=>{let swing=Math.sin(cycle+i*Math.PI)*r;l.hip.rotation.x=swing*.78+(kick&&i===1?-1.05:0);l.knee.rotation.x=Math.max(0,-swing)*.8+(kick&&i===1?.42:0);l.hip.rotation.z=diving?(i?-.25:.25):0});
m.arms.forEach((a,i)=>{let side=i?1:-1;a.shoulder.rotation.x=celebrate||throwing?-2.55:reach?-1.25:Math.sin(cycle+i*Math.PI)*r*-.7;a.shoulder.rotation.z=side*(celebrate?.44:diving?.95:.16);a.elbow.rotation.x=celebrate?-.45:-.25-r*.45});m.torso.rotation.z=0;if(p.bodyMotion){let {kind,t,progress}=p.bodyMotion,beat=Math.sin(t*9),b2=Math.cos(t*9),swing=Math.sin(t*12),L=m.arms[0],R=m.arms[1];const arm=(a,x,z,el)=>{a.shoulder.rotation.x=x;a.shoulder.rotation.z=z;a.elbow.rotation.x=el};
if(kind==='jamal'||kind==='dance'||kind==='arms'||kind==='shoulders'){let amp=kind==='shoulders'?.35:1;m.rig.rotation.z=beat*.15;m.rig.position.y=.04+Math.abs(b2)*.10;m.torso.rotation.y=beat*.35;m.torso.rotation.z=b2*.17;arm(L,-.8+beat*.95*amp,-.85-b2*.35,-1.3+b2*.5);arm(R,-.8-beat*.95*amp,.85+beat*.35,-1.3-b2*.5);if(kind!=='arms'&&kind!=='shoulders'){m.legs.forEach((l,i)=>{l.hip.rotation.x=Math.sin(t*10+i*Math.PI)*.38;l.hip.rotation.z=(i?1:-1)*(.12+Math.abs(swing)*.16);l.knee.rotation.x=.2+Math.max(0,Math.sin(t*10+i*Math.PI))*.35})}}
else if(kind==='spread'){arm(L,0,-1.48,-.08);arm(R,0,1.48,-.08)}
else if(kind==='raise'){arm(L,-2.65,-.34,-.22);arm(R,-2.65,.34,-.22)}
else if(kind==='heart'){arm(L,-2.35,-.45,-1.1);arm(R,-2.35,.45,-1.1);m.rig.position.y=.08}
else if(kind==='pointSky'){arm(R,-2.95,.12,-.04);arm(L,-.4,-.25,-.8)}
else if(kind==='point'){arm(R,-1.55,.08,-.04);arm(L,-.35,-.25,-.55)}
else if(kind==='wave'){arm(R,-2.2,.55+beat*.5,-.7);arm(L,-.25,-.2,-.3)}
else if(kind==='clap'||kind==='chest'){arm(L,-1.25,-.18+Math.abs(beat)*.32,-1.4);arm(R,-1.25,.18-Math.abs(beat)*.32,-1.4)}
else if(kind==='jump'){m.rig.position.y=.04+Math.abs(Math.sin(t*5))*.65;m.legs.forEach(l=>{l.hip.rotation.x=-.28;l.knee.rotation.x=.55});arm(L,-2.4,-.5,-.6);arm(R,-2.4,.5,-.6)}
else if(kind==='knees'){m.rig.position.y=-.42;m.rig.rotation.x=-.22;m.legs.forEach(l=>{l.hip.rotation.x=-.6;l.knee.rotation.x=1.7});arm(L,-.3,-1.1,-.1);arm(R,-.3,1.1,-.1)}
else if(kind==='spin'){arm(L,-.2,-1.3,-.2);arm(R,-.2,1.3,-.2)}
else if(kind==='pose'){arm(L,-.2,-.18,-.85);arm(R,-.2,.18,-.85)}
}else m.torso.rotation.z=0;}
ballMesh.visible=ballShadow.visible=phase==='playing';ballMesh.position.set(ball.x,Math.max(.25,ball.y),ball.z);const delta=new T.Vector3(ball.x-lastBall.x,0,ball.z-lastBall.z);ballMesh.rotation.x+=delta.z*2;ballMesh.rotation.z-=delta.x*2;lastBall.set(ball.x,ball.y,ball.z);ballShadow.position.set(ball.x,0,ball.z);let selectedPlayer=owner||active?.actor;marker.visible=!!selectedPlayer&&phase==='playing'&&!celebrationActor;markerArrow.visible=marker.visible&&mode!=='rivals';if(selectedPlayer){marker.position.set(selectedPlayer.x,.065,selectedPlayer.z);marker.material.color.setHex(mode==='rivals'?0xc18aff:0xd6ff55);markerArrow.position.set(selectedPlayer.x,2.38+Math.sin(performance.now()*.007)*.07,selectedPlayer.z)}
renderer.render(scene,cam);labelCtx.setTransform(ratio,0,0,ratio,0,0);labelCtx.clearRect(0,0,w,h);drawTrajectory(ball,active,mode,phase);for(let p of players){if(p.sentOff||phase==='idle'||(phase==='setup'&&!setupNames[p.team]?.[p.i]))continue;let selected=p===owner||p===active?.actor||p===celebrationActor;if(labels||selected)label(labels?p.role+' · '+p.name:p.name,p.x,2.45,p.z,selected,p.i+1,p.team,mode==='rivals')}return true;
}catch(e){lost=true;visible(false);status.textContent='Gráficos: leve (falha 3D)';console.warn('Voz FC 3D',e);return false}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;visible(false);status.textContent='Gráficos: leve (GPU indisponível)'});
window.Voz3D={frame,setQuality(q){if(q==='light'){quality=q;visible(false);status.textContent='Gráficos: leve';return}if(lost){status.textContent='Recarregue para reativar o 3D';return}applyQuality(q);visible(true)}};
applyQuality('standard');visible(true);
})().catch(e=>{const status=document.getElementById('graphicsStatus');if(status)status.textContent='Gráficos: leve (3D indisponível)';console.warn(e)});
