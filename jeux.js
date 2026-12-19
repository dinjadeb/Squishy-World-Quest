/* Squishy World Quest : les 10 mini-jeux.
   Canvas 2D et Web Audio seulement, sans dépendance.
   Chaque jeu reçoit une difficulté t (0 à 9) et finit avec un score de 0 à 1 (K.end). */
window.MINI=(()=>{
'use strict';
const W=360,H=480,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rr=(g,x,y,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)};

/* ---------- sons (Web Audio) ---------- */
/* Un seul contexte audio pour tout le jeu (iPhone : nombre de contextes limité).
   iPhone/iPad : le son ne démarre qu'après un geste (touchend, clic, touche), le contexte
   peut être « interrupted » (appel, retour d'arrière-plan) et le bouton silencieux coupe Web Audio :
   on passe la session audio en « playback » (iOS 17+) ou on joue un son muet en boucle (iOS plus anciens). */
let ac=null,NZ=null,muted=()=>false,opened=false,quiet=null;
const CTX=window.AudioContext||window.webkitAudioContext;
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
const ctx=()=>{if(!CTX)return null;if(!ac){try{ac=new CTX()}catch(e){return null}}if(ac.state!='running'){try{const r=ac.resume();if(r&&r.catch)r.catch(()=>{})}catch(e){}}return ac};
const A=()=>muted()?null:ctx();
const muet=()=>{if(quiet)return quiet;const n=4000,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);for(let i=0;i<n;i++)v.setUint8(44+i,128);
 quiet=document.createElement('audio');quiet.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));quiet.loop=true;quiet.setAttribute('playsinline','');quiet.setAttribute('x-webkit-airplay','deny');quiet.preload='auto';quiet.disableRemotePlayback=true;return quiet};
const session=on=>{try{if(navigator.audioSession){navigator.audioSession.type=on?'playback':'auto';return true}}catch(e){}return false};
const unlock=()=>{if(muted()){session(false);if(quiet)quiet.pause();return}const c=ctx();if(!c)return;
 if(IOS&&!session(true)){const q=muet();if(q.paused&&!document.hidden){const r=q.play();if(r&&r.catch)r.catch(()=>{})}}
 if(!opened){try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0);opened=true}catch(e){}}};
['touchend','pointerup','click','keydown'].forEach(e=>document.addEventListener(e,unlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(quiet)quiet.pause();if(ac&&ac.state=='running')ac.suspend().catch(()=>{})}else if(ac&&!muted())ctx()});
window.addEventListener('pageshow',()=>{if(ac&&!muted())ctx()});
const tone=(f0,f1,dur,type='sine',vol=.2,dl=0)=>{const c=A();if(!c)return;const t=c.currentTime+dl,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.03)};
const noise=(dur,f,vol=.2,dl=0,type='lowpass',q=1,f1)=>{const c=A();if(!c)return;if(!NZ){NZ=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const t=c.currentTime+dl,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=NZ;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b).connect(g).connect(c.destination);s.start(t,Math.random()*.5);s.stop(t+dur+.03)};
const NOTES=[261.6,329.6,392,523.3];
const sfx={
 good:()=>{tone(660,990,.12,'sine',.18);tone(990,1320,.14,'sine',.14,.08)},
 bad:()=>tone(230,140,.25,'triangle',.22),
 pop:()=>tone(500+Math.random()*300,1200,.07,'sine',.12),
 tick:()=>tone(1400,1300,.03,'square',.04),
 bubble:()=>tone(700+Math.random()*500,1500+Math.random()*600,.05,'sine',.06),
 splat:()=>{noise(.25,900,.35,0,'lowpass',1,150);tone(140,60,.2,'sine',.2)},
 whoosh:()=>noise(.3,400,.16,0,'bandpass',.8,2000),
 crack:()=>{noise(.06,3000,.3,0,'highpass');tone(320,120,.08,'triangle',.15)},
 note:(i,d=.35)=>{tone(NOTES[i],NOTES[i]*1.001,d,'triangle',.24);tone(NOTES[i]*2,NOTES[i]*2,d*.6,'sine',.06)},
 merge:lv=>{tone(300+lv*70,620+lv*120,.18,'sine',.2);noise(.12,1200,.12,0,'lowpass',4,300)},
 win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,f*1.01,.18,'sine',.16,i*.09)),
 charge:p=>tone(220+p*520,230+p*520,.04,'sine',.035),
 land:()=>{noise(.12,600,.2);tone(180,320,.12,'sine',.15)},
 bump:()=>tone(160,110,.1,'square',.06),
 pinch:()=>{noise(.05,4200,.28,0,'highpass');tone(950,520,.06,'square',.07);tone(820,420,.06,'square',.06,.08)}};
/* images des mini-jeux (rendus 3D pré-calculés), avec un dessin de secours tant qu'elles chargent */
const IMG={},img=n=>IMG[n]||(IMG[n]=Object.assign(new Image(),{src:'img/jeux/'+n+'.webp'})),okI=i=>i&&i.complete&&i.naturalWidth>0;
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- petits dessins partagés ---------- */
const star=(g,x,y,r,c)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=c;g.fill()};
const coin=(g,x,y,r)=>{g.fillStyle='#c98a00';g.beginPath();g.arc(x,y+2,r,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='#fff3a0';g.lineWidth=2;g.beginPath();g.arc(x,y,r*.7,0,TAU);g.stroke();star(g,x,y,r*.45,'#fff6c8')};
const cloud=(g,x,y,w,c='#fff',sh='#d6e4ff')=>{const h=w*.34;g.fillStyle=sh;[[0,.12,.5],[-.3,.16,.34],[.3,.16,.36]].forEach(([dx,dy,r])=>{g.beginPath();g.arc(x+dx*w,y+dy*h+4,r*w*.5,0,TAU);g.fill()});g.fillStyle=c;[[0,0,.5],[-.3,.14,.34],[.3,.12,.36],[-.12,-.2,.3],[.17,-.14,.28]].forEach(([dx,dy,r])=>{g.beginPath();g.arc(x+dx*w,y+dy*h,r*w*.5,0,TAU);g.fill()})};
const face=(g,x,y,r)=>{g.fillStyle='#2b1640';[-1,1].forEach(s=>{g.beginPath();g.arc(x+s*r*.32,y-r*.08,Math.max(1.5,r*.09),0,TAU);g.fill()});g.strokeStyle='#2b1640';g.lineWidth=Math.max(1.4,r*.07);g.lineCap='round';g.beginPath();g.arc(x,y+r*.08,r*.16,.15*Math.PI,.85*Math.PI);g.stroke();g.fillStyle='rgba(255,120,150,.45)';[-1,1].forEach(s=>{g.beginPath();g.ellipse(x+s*r*.52,y+r*.12,r*.13,r*.08,0,0,TAU);g.fill()})};

/* ingrédients du distributeur : nom, dessin */
const LX=s=>window.LANGUE?LANGUE.si(s):s;
const ING=[
 ['Fraise',(g,x,y,s)=>{g.fillStyle='#ff4060';g.beginPath();g.moveTo(x,y+s*.42);g.bezierCurveTo(x-s*.5,y+s*.05,x-s*.4,y-s*.32,x,y-s*.22);g.bezierCurveTo(x+s*.4,y-s*.32,x+s*.5,y+s*.05,x,y+s*.42);g.fill();g.fillStyle='#ffe066';[[-.15,0],[.12,-.05],[0,.15],[-.1,.25],[.17,.15]].forEach(([a,b])=>{g.beginPath();g.ellipse(x+a*s,y+b*s,s*.03,s*.045,0,0,TAU);g.fill()});g.fillStyle='#3fb950';star(g,x,y-s*.27,s*.17,'#3fb950')}],
 ['Glaçage',(g,x,y,s)=>{['#ff9ccc','#ffb8dc','#ffd3ea'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y+s*.25-i*s*.2,s*(.42-i*.11),s*.13,0,0,TAU);g.fill()});g.beginPath();g.fillStyle='#ffd3ea';g.arc(x,y-s*.3,s*.08,0,TAU);g.fill()}],
 ['Étoile',(g,x,y,s)=>{star(g,x,y+s*.03,s*.46,'#e8a400');star(g,x,y,s*.44,'#ffd23a')}],
 ['Cerise',(g,x,y,s)=>{g.strokeStyle='#4f8a2b';g.lineWidth=s*.05;g.beginPath();g.moveTo(x-s*.18,y+s*.1);g.quadraticCurveTo(x-s*.05,y-s*.3,x+s*.08,y-s*.38);g.moveTo(x+s*.2,y+s*.12);g.quadraticCurveTo(x+s*.15,y-s*.2,x+s*.08,y-s*.38);g.stroke();g.fillStyle='#d4143a';[[-.18,.22],[.2,.24]].forEach(([a,b])=>{g.beginPath();g.arc(x+a*s,y+b*s,s*.19,0,TAU);g.fill()});g.fillStyle='#ffffff90';g.beginPath();g.arc(x-s*.24,y+s*.16,s*.05,0,TAU);g.fill()}],
 ['Chocolat',(g,x,y,s)=>{g.fillStyle='#5a2f17';rr(g,x-s*.38,y-s*.3,s*.76,s*.6,s*.08);g.fill();g.fillStyle='#7a4424';for(let i=0;i<3;i++)for(let j=0;j<2;j++){rr(g,x-s*.33+i*s*.23,y-s*.25+j*s*.27,s*.19,s*.22,s*.04);g.fill()}}],
 ['Myrtille',(g,x,y,s)=>{g.fillStyle='#4a5fd0';g.beginPath();g.arc(x,y+s*.04,s*.36,0,TAU);g.fill();g.fillStyle='#7f8fe8';g.beginPath();g.arc(x-s*.12,y-s*.08,s*.09,0,TAU);g.fill();star(g,x,y-s*.26,s*.12,'#2c3a8a')}],
 ['Menthe',(g,x,y,s)=>{g.fillStyle='#46c76a';g.beginPath();g.ellipse(x,y,s*.22,s*.42,.6,0,TAU);g.fill();g.strokeStyle='#2c8a48';g.lineWidth=s*.04;g.beginPath();g.moveTo(x-s*.22,y+s*.3);g.lineTo(x+s*.2,y-s*.28);g.stroke()}],
 ['Bonbon',(g,x,y,s)=>{g.fillStyle='#b05cff';[-1,1].forEach(d=>{g.beginPath();g.moveTo(x+d*s*.2,y);g.lineTo(x+d*s*.46,y-s*.2);g.lineTo(x+d*s*.46,y+s*.2);g.closePath();g.fill()});g.beginPath();g.arc(x,y,s*.24,0,TAU);g.fill();g.strokeStyle='#e8c4ff';g.lineWidth=s*.05;g.beginPath();g.arc(x,y,s*.13,0,Math.PI*1.4);g.stroke()}]];

/* ===================== 1. Le Bain moussant ===================== */
function bain(K){const{t,g}=K,B=K.mode=='boss',MY=K.mode=='mys',N=B?14:10,M=2+Math.round(t*.8)+(B?3:0),C=Math.round(M*.4),need=110+t*10,grav=560+t*35,RIM=424,Y0=446;/* RIM : surface de la mousse ; Y0 : départ, caché derrière le bord avant */
 /* 0 = squishy sale, 1 = boule de boue, 2 = crabe pinceur */
 const q=shuf([...Array(N-1).fill(0),...Array(M-C).fill(1),...Array(C).fill(2)]);q.unshift(0);
 const I={fond:K.fond('bain-fond'),bord:img('bain-bord'),boue:img('boue-1'),tache:[img('boue-2'),img('boue-3')],crabe:[img('crabe-1'),img('crabe-2')]};
 const bulles=Array.from({length:9},(_,i)=>({x:rnd(10,W-10),y:rnd(20,RIM),r:rnd(3,10),v:rnd(7,16),p:rnd(0,TAU),h:i*40}));
 let it=[],next=.4,clean=0,lost=0,hits=0,space=false,bt=0;
 /* mystère : certains squishies sortent à peine de la mousse */
 const add=k=>{const x=rnd(85,W-85),vy=-Math.sqrt(2*grav*(MY&&!k&&Math.random()<.4?rnd(150,190):rnd(285,320))),air=-2*vy/grav,to=rnd(70,W-70),r=k==1?rnd(22,27):k==2?27:40;
  K.burst(x,RIM,'#ffffff',6,'bubble',60);it.push({k,x,y:Y0,vx:(to-x)/air,vy,r,d:1,i:pick(K.pool),v:ri(0,3),p:rnd(0,TAU),rot:k==1?rnd(0,TAU):0,vr:k==1?rnd(-2,2):rnd(-1.5,1.5),
   sp:Array.from({length:5},()=>[rnd(-.5,.5)*r,rnd(-.5,.45)*r,rnd(.36,.58)*r,ri(0,1),rnd(0,TAU)])})};
 const rub=(o,a,x,y)=>{o.d-=a/need;if(Math.random()<.45)K.burst(x,y,'#fff',1,'bubble',70);if(K.time-bt>.07){bt=K.time;K.sfx.bubble()}
  if(o.d<=0){o.ok=1;clean++;o.vy=-760;o.vx*=.3;K.sfx.good();K.burst(o.x,o.y,'#c8f6ff',14,'star');K.pop(o.x,o.y-46,'Tout propre !')}};
 const seen=o=>o.y-o.r*.3<RIM;
 const pic=(im,x,y,s,rot,a=1,sx=1,sy=1)=>{if(!okI(im))return false;const k=s/Math.max(im.naturalWidth,im.naturalHeight);g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(sx,sy);g.globalAlpha*=a;g.drawImage(im,-im.naturalWidth*k/2,-im.naturalHeight*k/2,im.naturalWidth*k,im.naturalHeight*k);g.restore();return true};
 return{
  update(dt){next-=dt;if(next<=0&&q.length){add(q.shift());next=rnd(.75,1.25)*(1.35-t*.06)}
   if(!CALM)for(const b of bulles){b.y-=b.v*dt;b.p+=dt;if(b.y<-15){b.y=RIM+rnd(0,20);b.x=rnd(10,W-10)}}
   for(const o of it){const py=o.y;o.x+=o.vx*dt;o.vy+=grav*dt;o.y+=o.vy*dt;o.rot+=o.vr*dt;if(o.x<o.r&&o.vx<0||o.x>W-o.r&&o.vx>0)o.vx*=-1;
    if((py-RIM)*(o.y-RIM)<0&&!o.hit)K.burst(o.x,RIM+4,'#ffffff',4,'bubble',55);
    if(space&&!o.k&&!o.ok&&seen(o)&&o===it.filter(a=>!a.k&&!a.ok&&seen(a)).sort((a,b)=>a.y-b.y)[0])rub(o,need*1.1*dt,o.x+rnd(-20,20),o.y+rnd(-20,20));
    if(o.y>Y0+10&&o.vy>0&&!o.hit){o.gone=1;if(!o.k&&!o.ok){lost++;K.sfx.bad();K.pop(o.x,RIM+30,'Raté !','#ffb3c7')}}if((o.ok||o.hit)&&o.y<-90||o.hit&&o.y>H+60)o.gone=1}
   it=it.filter(o=>!o.gone);K.hud(trad`Propres : ${clean} / ${N}`,hits?trad`Oups : ${hits}`:'');K.prog((clean+lost)/N);K.boss(clean/N);
   if(!q.length&&!it.length)K.end(clean/N-hits*.08)},
  move(x,y,down,mouse,dx,dy){if(!down&&!mouse)return;const d=Math.min(40,Math.hypot(dx,dy));if(!d)return;
   for(const o of it){if(o.ok||o.gone||o.hit||!seen(o)||Math.hypot(x-o.x,y-o.y)>o.r+(o.k?2:12))continue;
    if(o.k==1){o.gone=1;hits++;K.sfx.splat();K.burst(o.x,o.y,'#6b4022',16,'dot',230);K.pop(o.x,o.y-20,'Beurk !','#f0c49a')}
    else if(o.k==2){o.hit=1;hits++;o.vy=-520;o.vx=(o.x<W/2?-1:1)*170;o.vr=9;K.sfx.pinch();K.burst(o.x,o.y,'#ff6b5a',10,'star',200);K.pop(o.x,o.y-30,'Ouille !','#ffb0a8')}
    else rub(o,d,x,y)}},
  down(x,y){this.move(x,y,true,false,6,6)},
  key(k,d){if(k==' '||k=='Enter'){space=d;return true}},
  one(o){if(o.k==1){const w=1+Math.sin(K.time*7+o.p)*.06;if(!pic(I.boue,o.x,o.y,o.r*2.5,o.rot*.4,1,w,2-w)){g.fillStyle='#5e3a1e';g.beginPath();g.arc(o.x,o.y,o.r,0,TAU);g.fill()}return}
    if(o.k==2){const open=o.hit||Math.sin(K.time*9+o.p)>0;if(!pic(I.crabe[open?0:1],o.x,o.y,o.r*2.7,o.hit?o.rot:Math.sin(K.time*6+o.p)*.15)){g.fillStyle='#e8553f';g.beginPath();g.arc(o.x,o.y,o.r,0,TAU);g.fill()}return}
    K.sq(o.i,o.x,o.y,o.r*2.4,{rot:o.rot*.3});
    if(o.d>0){g.save();g.translate(o.x,o.y);g.rotate(o.rot*.3);o.sp.forEach(([a,b,r,v,ro])=>{if(!pic(I.tache[v],a,b,r,ro,.95*Math.min(1,o.d*1.25))){g.fillStyle=`rgba(112,72,36,${.88*o.d})`;g.beginPath();g.arc(a,b,r*.45,0,TAU);g.fill()}});g.restore()}},
  draw(){if(!okI(I.fond))K.bg('#7fd3f5','#e3f7ff');else g.drawImage(I.fond,0,0,W,H);
   /* bulles de fond, discrètes */
   for(const b of bulles){const x=b.x+Math.sin(b.p*1.3)*6;g.globalAlpha=.55;g.strokeStyle=`hsl(${(b.h+K.time*30)%360},80%,88%)`;g.lineWidth=1.2;g.beginPath();g.arc(x,b.y,b.r,0,TAU);g.stroke();
    g.fillStyle='rgba(255,255,255,.14)';g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(x-b.r*.38,b.y-b.r*.38,b.r*.22,0,TAU);g.fill();g.globalAlpha=1}
   /* fondu : l'objet apparaît et disparaît dans la mousse */
   for(const o of it){const fa=o.hit?1:cl((RIM+8-o.y)/34+.15,0,1);if(fa<=0)continue;g.save();g.globalAlpha=fa;this.one(o);g.restore()}
   /* bord de la baignoire et mousse, devant tout le reste */
   if(okI(I.bord))g.drawImage(I.bord,0,H-I.bord.naturalHeight/2,W,I.bord.naturalHeight/2);
   else{g.fillStyle='#fff';rr(g,-10,H-74,W+20,100,40);g.fill();g.fillStyle='#ffffff';for(let i=0;i<9;i++){g.beginPath();g.arc(i*45+10,H-74+Math.sin(K.time*2+i)*3,22,0,TAU);g.fill()}}}}}

/* ===================== 2. Le Distributeur de friandises ===================== */
function friand(K){const{t,g}=K,B=K.mode=='boss',MY=K.mode=='mys',R=B?10:8,n=t<3?6:8,bw=78,bh=80,x0=(W-4*bw-24)/2,y0=H-Math.ceil(n/4)*(bh+8)-10;
 /* décor de la forêt moelleuse et friandises en images (dessins de secours tant qu'elles chargent) */
 const FOND=K.fond('friand-fond'),IC=['fraise','glacage','etoile','cerise','chocolat','myrtille','menthe','bonbon'].map(x=>img('fri-'+x));
 const ing=(k,x,y,s,sq=1)=>{const im=IC[k];if(!okI(im))return ING[k][1](g,x,y,s);const d=s*1.18;g.save();g.translate(x,y);g.scale(1/sq,sq);g.drawImage(im,-d/2,-d/2,d,d);g.restore()};
 let r=0,ok=0,ord=[],got=0,ph='show',tm=0,tmax=1,who=pick(K.pool),fl=null,msg='';
 const len=()=>Math.min(B?6:5,2+Math.floor(t/3)+(r>=5?1:0)+(B?1:0)),inT=()=>2.6+ord.length*(1.45-t*.07);
 /* mystère : chaque commande a une friandise en double, à la suite */
 const nr=()=>{ord=Array.from({length:len()},()=>ri(0,n-1));if(MY&&ord.length>1){const i=ri(1,ord.length-1);ord[i]=ord[i-1]}got=0;ph='show';tm=tmax=1.3+ord.length*(.8-t*.04);who=pick(K.pool);msg=''};
 const bx=k=>({x:x0+(k%4)*(bw+8),y:y0+Math.floor(k/4)*(bh+8)});
 const tap=k=>{if(ph=='res'||K.over)return;if(ph=='show'){ph='in';tm=tmax=inT()}
  if(k===ord[got]){got++;K.sfx.pop();fl=[k,.25,1];if(got==ord.length){ok++;K.sfx.good();msg='Miam, parfait !';K.burst(250,110,'#ffd84a',14,'star');ph='res';tm=.9}}
  else{K.sfx.bad();fl=[k,.3,0];msg='Oups, pas ça !';ph='res';tm=1.2}};
 nr();
 return{
  update(dt){tm-=dt;if(fl&&(fl[1]-=dt)<=0)fl=null;
   if(ph=='show'&&tm<=0){ph='in';tm=tmax=inT()}else if(ph=='in'&&tm<=0){K.sfx.bad();msg='Trop tard !';ph='res';tm=1.2}else if(ph=='res'&&tm<=0){r++;if(r>=R)K.end(ok/R);else nr()}
   K.hud(trad`Commande ${Math.min(r+1,R)} / ${R}`,trad`Réussies : ${ok}`);K.prog(r/R);K.boss(ok/R)},
  down(x,y){for(let k=0;k<n;k++){const b=bx(k);if(x>b.x&&x<b.x+bw&&y>b.y&&y<b.y+bh)return tap(k)}},
  key(k,d){if(d&&/^[1-8]$/.test(k)&&+k<=n){tap(+k-1);return true}},
  draw(){if(okI(FOND))g.drawImage(FOND,0,0,W,H);else K.bg('#ffc3e1','#ffe9d6');K.sq(who,62,128,118,{sy:1+Math.sin(K.time*5)*.03});
   g.save();g.shadowColor='rgba(60,30,60,.25)';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle='rgba(255,255,255,.94)';rr(g,122,48,226,122,24);g.fill();g.restore();g.fillStyle='rgba(255,255,255,.94)';rr(g,122,48,226,122,24);g.fill();g.beginPath();g.moveTo(128,120);g.lineTo(104,142);g.lineTo(140,132);g.fill();
   const sl=Math.min(46,200/ord.length),sx=235-ord.length*sl/2;
   ord.forEach((k,i)=>{const x=sx+i*sl+sl/2,y=100,see=ph=='show'||ph=='res'||i<got;g.fillStyle=i<got?'#d8ffe6':'#f3ecff';rr(g,x-sl/2+3,y-sl/2+3,sl-6,sl-6,12);g.fill();
    if(see)ing(k,x,y,sl*.8);else K.txt('?',x,y,24,'#b9a6e8')});
   K.txt(ph=='show'?'Retiens la commande !':ph=='in'?'À toi, dans l’ordre !':msg,235,148,15,'#5a2a6a','center','800');
   if(ph=='show'||ph=='in'){g.fillStyle='#ffffff90';rr(g,132,58,206,7,4);g.fill();g.fillStyle=ph=='in'?'#ff5fa2':'#9d8bff';rr(g,132,58,206*cl(tm/tmax,0,1),7,4);g.fill()}
   {const s=trad`Commande de ${K.name(who)}`;g.font='800 16px system-ui';const w=g.measureText(s).width+28;g.fillStyle='rgba(255,255,255,.82)';rr(g,W/2-w/2,182,w,28,14);g.fill();K.txt(s,W/2,196,16,'#7a2a5a','center','800')}
   /* boutons en verre posés sur le comptoir ; la friandise rebondit quand on la touche */
   for(let k=0;k<n;k++){const b=bx(k),f=fl&&fl[0]==k,bo=f?1+Math.sin(fl[1]*25)*.08:1;
    g.save();g.shadowColor='rgba(70,35,20,.3)';g.shadowBlur=10;g.shadowOffsetY=4;g.fillStyle=f?(fl[2]?'rgba(200,255,216,.9)':'rgba(255,200,208,.9)'):'rgba(255,252,246,.78)';rr(g,b.x,b.y,bw,bh,18);g.fill();g.restore();
    const gr=g.createLinearGradient(0,b.y,0,b.y+bh);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gr;rr(g,b.x,b.y,bw,bh,18);g.fill();
    g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;rr(g,b.x,b.y,bw,bh,18);g.stroke();
    ing(k,b.x+bw/2,b.y+bh/2-11,40,bo);K.txt(ING[k][0],b.x+bw/2,b.y+bh-12,13,'#6a3a5a','center','800');K.txt(String(k+1),b.x+12,b.y+12,12,'#8a5a8a','center','800')}}}}

/* ===================== 3. L'Attrape-squishy ===================== */
function pince(K){const{t,g}=K,B=K.mode=='boss',MY=K.mode=='mys',TR=B?10:8,sp=(1.4+t*.22)*(MY?1.25:1),cache=t>=2,pR=.16+t*.035+(B?.08:0),GY=372;
 let ph=0,x=W/2,st='move',cy=92,tries=0,pts=0,held=null,show=0;
 const mk=()=>{const r=Math.random();return r<pR?'rock':r<pR+.24?'egg':'coin'};
 /* 6 places fixes dans la paille. Dès le niveau moyen, les objets s'enfoncent dans la paille et ressortent au hasard (h : 0 caché, 1 sorti) :
    on ne peut attraper qu'un objet bien sorti. Avant : les objets glissaient de gauche à droite, par-dessus le panier. */
 const vis=()=>Math.max(1.3,3.4-t*.18)+Math.random()*1.4,cach=()=>.5+Math.random()*.9;
 const sl=Array.from({length:6},(_,k)=>({x:k*58+35,k:mk(),re:0,v:k%2,h:1,up:true,tm:cache?.6+Math.random()*3:0}));
 /* décor du verger géant et objets en images (dessins de secours tant qu'elles chargent) */
 const RIM0=393,RIMC=-5;/* haut du bord avant du panier dans l'image de fond */
 const I={fond:K.fond('pince-fond'),po:img('pince-ouverte'),pf:img('pince-fermee'),coin:img('jeton'),egg:img('oeuf'),rock:[img('rocher-1'),img('rocher-2')],};
 const pic=(im,x,y,s,rot=0)=>{if(!okI(im))return false;const k=s/Math.max(im.naturalWidth,im.naturalHeight);g.save();g.translate(x,y);if(rot)g.rotate(rot);g.drawImage(im,-im.naturalWidth*k/2,-im.naturalHeight*k/2,im.naturalWidth*k,im.naturalHeight*k);g.restore();return true};
 const drop=()=>{if(st=='move'&&!K.over){st='down';K.sfx.whoosh()}};
 return{
  update(dt){if(st=='move'){ph+=dt*sp;x=W/2+(W/2-42)*Math.sin(ph)}
   for(const s of sl){if(cache){if((s.tm-=dt)<=0){s.up=!s.up;s.tm=s.up?vis():cach();if(s.up&&(!s.k||Math.random()<.5)){s.k=mk();s.v=Math.random()<.5?0:1}}}
    else if(!s.k&&(s.re-=dt)<=0){s.k=mk();s.h=0}
    s.h+=((s.up?1:0)-s.h)*Math.min(1,dt*7)}
   if(st=='down'){cy+=430*dt;if(cy>=GY-40){cy=GY-40;let b=null;for(const s of sl)if(s.k&&s.h>.6&&Math.abs(s.x-x)<26&&(!b||Math.abs(s.x-x)<Math.abs(b.x-x)))b=s;if(b){held=b.k;b.k=null;b.re=1.2;b.h=0;K.sfx.tick()}st='up'}}
   else if(st=='up'){cy-=360*dt;if(cy<=92){cy=92;st='move';tries++;
    if(held=='coin'){pts+=1;K.sfx.good();K.pop(x,140,'+1 jeton','#ffe680')}else if(held=='egg'){pts+=1.5;K.sfx.win();K.pop(x,140,'Un œuf !','#fff')}else if(held=='rock'){pts-=1;K.sfx.bad();K.pop(x,140,'Un rocher…','#ffb3c7')}else{K.sfx.bump();K.pop(x,140,'Raté','#ddd')}
    if(held&&held!='rock')K.burst(x,110,'#ffd23a',10,'star');held=null;if(tries>=TR)K.end(pts/TR)}}
   K.hud(trad`Essais : ${tries} / ${TR}`,trad`Points : ${pts}`);K.prog(tries/TR);K.boss(Math.max(0,pts)/TR)},
  down:drop,key(k,d){if(d&&(k==' '||k=='Enter')){drop();return true}},
  draw(){const deco=okI(I.fond);
   if(deco)g.drawImage(I.fond,0,0,W,H);else{K.bg('#6a4cc9','#f6a6d8');g.fillStyle='#ffffff22';rr(g,14,40,W-28,H-56,26);g.fill();g.strokeStyle='#ffffff70';g.lineWidth=4;g.stroke();
   g.fillStyle='#3a2a7a';rr(g,20,52,W-40,14,7);g.fill();
   g.fillStyle='#6b4423';g.beginPath();g.ellipse(W/2,GY+34,W/2-10,46,0,0,TAU);g.fill();g.fillStyle='#8a5a30';g.beginPath();g.ellipse(W/2,GY+22,W/2-24,30,0,0,TAU);g.fill();
   g.strokeStyle='#b07a44';g.lineWidth=3;for(let i=0;i<14;i++){g.beginPath();const a=i*.45;g.moveTo(30+i*22,GY+10+Math.sin(a)*8);g.lineTo(60+i*22,GY+30+Math.cos(a)*8);g.stroke()}}
   const item=(k,ix,iy,v=0)=>{if(pic(k=='rock'?I.rock[v]:I[k],ix,iy,k=='coin'?36:k=='egg'?42:46))return;if(k=='coin')coin(g,ix,iy,16);else if(k=='egg'){g.fillStyle='#fff6e8';g.beginPath();g.ellipse(ix,iy-2,15,20,0,0,TAU);g.fill();g.fillStyle='#ffb3d1';[[-5,-6],[6,2],[-2,8]].forEach(([a,b])=>{g.beginPath();g.arc(ix+a,iy+b,3.2,0,TAU);g.fill()})}
    else{g.fillStyle='#7c7f8f';g.beginPath();g.moveTo(ix-18,iy+10);g.lineTo(ix-14,iy-8);g.lineTo(ix,iy-16);g.lineTo(ix+16,iy-6);g.lineTo(ix+18,iy+10);g.closePath();g.fill();g.fillStyle='#9ea2b4';g.beginPath();g.arc(ix-3,iy-6,5,0,TAU);g.fill()}};
   /* objets dans la paille ; le bord avant du panier est redessiné par-dessus : ils ont l'air dedans, et s'y enfoncent */
   for(const s of sl)if(s.k&&s.h>.02)item(s.k,s.x,GY+8+(s.k=='egg'?-3:0)+(1-s.h)*56,s.v);
   /* mystère : lucioles dans le verger de nuit */
   if(MY)for(let i=0;i<14;i++){const fx=(i*97+Math.sin(K.time*.6+i)*30+400)%W,fy=90+(i*53)%250+Math.sin(K.time*.9+i*2)*14,a=.45+.45*Math.sin(K.time*3+i);g.fillStyle=`rgba(255,240,120,${a*.35})`;g.beginPath();g.arc(fx,fy,6,0,TAU);g.fill();g.fillStyle=`rgba(255,250,190,${a})`;g.beginPath();g.arc(fx,fy,2.2,0,TAU);g.fill()}
   if(deco){g.save();g.beginPath();g.moveTo(0,H);for(let i=0;i<=24;i++){const px=i/24*W,u=px/W*2-1;g.lineTo(px,RIM0+RIMC*u*u)}g.lineTo(W,H);g.closePath();g.clip();g.drawImage(I.fond,0,0,W,H);g.restore()}
   g.strokeStyle=deco?'#6a5a7a':'#d8d8e8';g.lineWidth=3;g.beginPath();g.moveTo(x,deco?72:60);g.lineTo(x,cy-12);g.stroke();
   const open=st=='down'?1:st=='up'?.15:.7;
   /* pince en image : ouverte en descendant et au repos, fermée en remontant ; l'objet attrapé est entre ses bras */
   if(okI(I.po)&&okI(I.pf)){if(held)item(held,x,cy+44);const im=st=='up'?I.pf:I.po,h=64,w=im.naturalWidth*h/im.naturalHeight;g.drawImage(im,x-w/2,cy-14,w,h)}else{g.fillStyle='#c4c8dc';rr(g,x-16,cy-10,32,16,6);g.fill();g.strokeStyle='#9aa0bc';g.lineWidth=5;g.lineCap='round';
   [-1,1].forEach(d=>{g.beginPath();g.moveTo(x+d*10,cy+4);g.quadraticCurveTo(x+d*(14+open*14),cy+20,x+d*(6+open*8),cy+36);g.stroke()});
   if(held)item(held,x,cy+30)}if(!deco)K.sq(K.fav,W-40,H-34,60,{sy:1+Math.sin(K.time*4)*.04});
   g.setLineDash([4,6]);g.strokeStyle='#ffffff50';g.lineWidth=2;g.beginPath();g.moveTo(x,cy+40);g.lineTo(x,GY-20);g.stroke();g.setLineDash([])}}}

/* ===================== 4. Le Memory express ===================== */
function memo(K){const{t,g}=K,B=K.mode=='boss',MY=K.mode=='mys',P=Math.min(8,3+Math.round(t*5/9)+(B?1:0)),cols=P<=3?3:4,N=P*2,rows=Math.ceil(N/cols),T=P*(6.5-t*.3);
 const faces=shuf([...new Set(K.pool)]).slice(0,P);while(faces.length<P)faces.push(faces[faces.length%Math.max(1,faces.length)]);
 const cs=Math.min((W-24)/cols-8,(H-40)/rows-8),gx=(W-cols*(cs+8)+8)/2,gy=(H-rows*(cs+8)+8)/2;
 const C=shuf([...faces.keys(),...faces.keys()]).map((f,k)=>({f,k,up:1,ok:0,fl:1,x:gx+(k%cols)*(cs+8),y:gy+Math.floor(k/cols)*(cs+8)}));C.forEach(c=>{c.tx=c.x;c.ty=c.y});
 let ph='peek',tm=B?1.6:2,mix=MY?0:1,open=[],wait=0,found=0,err=0,foc=0,kb=false;
 /* décor des montagnes (terrasse du chalet), cartes et flocons en images ; dessins de secours tant qu'elles chargent */
 const I={fond:K.fond('memo-fond'),dos:img('carte-dos'),face:img('carte-face'),or:img('carte-or'),flo:img('flocon')};
 const flo=Array.from({length:7},()=>({x:Math.random()*W,y:Math.random()*H,v:10+Math.random()*14,s:10+Math.random()*12,p:Math.random()*6}));
 const at=i=>{const x=gx+(i%cols)*(cs+8),y=gy+Math.floor(i/cols)*(cs+8);return C.find(c=>Math.abs(c.tx-x)<1&&Math.abs(c.ty-y)<1)};
 const score=()=>found/P-Math.max(0,err-P)*.04;
 const flip=c=>{if(ph!='play'||wait>0||!c||c.up||c.ok)return;c.up=1;K.sfx.tick();open.push(c);
  if(open.length==2){if(open[0].f==open[1].f){open.forEach(o=>{o.ok=1;K.burst(o.x+cs/2,o.y+cs/2,'#ffd84a',8,'star')});found++;K.sfx.good();open=[];if(found==P){K.sfx.win();K.end(score())}}else{err++;wait=.75}}};
 return{
  update(dt){tm-=dt;if(ph=='peek'&&tm<=0){ph='play';tm=T;C.forEach(c=>c.up=0);K.sfx.whoosh()}else if(ph=='play'&&tm<=0){ph='end';K.pop(W/2,H/2,'Temps écoulé !','#fff');K.end(score())}
   if(wait>0&&(wait-=dt)<=0){open.forEach(c=>c.up=0);open=[]}
   /* mystère : à mi-temps, les cartes encore cachées échangent leurs places (on les voit bouger) */
   if(!mix&&ph=='play'&&tm<T*.55&&!open.length&&wait<=0){const h=C.filter(c=>!c.ok);if(h.length>2){const pos=shuf(h.map(c=>[c.tx,c.ty]));h.forEach((c,i)=>{[c.tx,c.ty]=pos[i]});K.sfx.whoosh();K.pop(W/2,H/2,'Les cartes se mélangent !','#f4dcff')}mix=1}
   for(const c of C){c.x+=(c.tx-c.x)*Math.min(1,dt*5);c.y+=(c.ty-c.y)*Math.min(1,dt*5)}
   for(const c of C){const to=c.up||c.ok?1:0;c.fl+=cl(to-c.fl,-dt*6,dt*6)}
   for(const f of flo){f.y+=f.v*dt;f.p+=dt;if(f.y>H+20){f.y=-20;f.x=Math.random()*W}}
   K.hud(ph=='peek'?trad('Regarde bien !'):trad`Paires : ${found} / ${P}`,ph=='play'?trad`${Math.ceil(tm)} s`:'');K.prog(found/P);K.boss(found/P)},
  down(x,y){kb=false;flip(C.find(c=>x>c.x&&x<c.x+cs&&y>c.y&&y<c.y+cs))},
  key(k,d){if(!d)return;const m={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[k];if(m){kb=true;foc=cl(foc+m,0,N-1);return true}if(k==' '||k=='Enter'){kb=true;flip(at(foc));return true}},
  draw(){if(okI(I.fond))g.drawImage(I.fond,0,0,W,H);else K.bg('#2fb4c9','#b9f0e4');
   if(okI(I.flo))for(const f of flo){g.save();g.globalAlpha=.75;g.translate(f.x+Math.sin(f.p)*8,f.y);g.rotate(f.p*.4);g.drawImage(I.flo,-f.s/2,-f.s/2,f.s,f.s);g.restore()}
   const img3=okI(I.dos)&&okI(I.face)&&okI(I.or);
   for(const c of C){const s=Math.abs(c.fl*2-1),w=cs*s,x=c.x+(cs-w)/2;g.fillStyle='#0003';rr(g,x+2,c.y+4,w,cs,14);g.fill();
    if(c.fl>.5){if(img3)g.drawImage(c.ok?I.or:I.face,x,c.y,w,cs);else{g.fillStyle=c.ok?'#fff6c8':'#fffdf6';rr(g,x,c.y,w,cs,14);g.fill();if(c.ok){g.strokeStyle='#ffc23a';g.lineWidth=4;g.stroke()}}g.save();g.beginPath();g.rect(x,c.y,w,cs);g.clip();K.sq(faces[c.f],c.x+cs/2,c.y+cs/2,cs*.74,{sx:s});g.restore()}
    else if(img3)g.drawImage(I.dos,x,c.y,w,cs);else{const gr=g.createLinearGradient(x,c.y,x+w,c.y+cs);gr.addColorStop(0,'#7c5cff');gr.addColorStop(1,'#c05cff');g.fillStyle=gr;rr(g,x,c.y,w,cs,14);g.fill();if(s>.3)K.txt('?',c.x+cs/2,c.y+cs/2,cs*.42,'#ffffffd0')}
    if(kb&&at(foc)===c){g.strokeStyle='#fff';g.lineWidth=4;rr(g,c.x-4,c.y-4,cs+8,cs+8,17);g.stroke()}}
   if(ph=='peek')K.txt('Mémorise les paires…',W/2,B?Math.max(60,gy-14):22,18,'#fff')}}}

/* ===================== 5. Le Tri de la nurserie ===================== */
function tri(K){const{t,g}=K,BO=K.mode=='boss',MY=K.mode=='mys',N=BO?16:12,lim=(3.4-t*.17)*(BO?.85:1),hue=h=>{const n=parseInt(h.slice(1),16),r=(n>>16)/255,gg=(n>>8&255)/255,b=(n&255)/255,M=Math.max(r,gg,b),m=Math.min(r,gg,b),d=M-m;if(!d)return -1;let x=M==r?((gg-b)/d)%6:M==gg?(b-r)/d+2:(r-gg)/d+4;return(x*60+360)%360};
 let A=[],B=[],la,lb,sa,sb;const fams=[...new Set(K.pool.map(i=>K.info(i).w))];
 if(t>=4&&fams.length>=2){const[f1,f2]=shuf(fams);A=K.pool.filter(i=>K.info(i).w==f1);B=K.pool.filter(i=>K.info(i).w==f2);la=K.fam[f1];lb=K.fam[f2];sa=A[0];sb=B[0]}
 else{const warm=i=>{const h=hue(K.info(i).a);return h>=0&&(h<50||h>=320)},cool=i=>{const h=hue(K.info(i).a);return h>=140&&h<=280};
  A=K.pool.filter(warm);B=K.pool.filter(cool);if(A.length<3||B.length<3){A=K.all.filter(warm);B=K.all.filter(cool)}la='Rouge, rose, orange';lb='Bleu, vert';sa=null}
 /* changements de côté des paniers : une fois en difficile ; mystère : tous les 4 bébés ; boss : deux fois */
 let n=0,ok=0,cur=null,sw=false,ban=0,sx=0,sy=0;const SWP=new Set(MY?[4,8]:BO?[5,11]:t>=7?[6]:[]);
 const nb=()=>{if(n>=N){K.end(ok/N);return}if(SWP.has(n)){SWP.delete(n);sw=!sw;ban=1.6;K.sfx.whoosh();return}const s=Math.random()<.5?0:1;cur={i:pick(s?B:A),g:s,x:W/2,y:deco()?198:220,sc:0,tm:lim,fly:0,tx:0,ty:0};n++};
 const side=gr=>sw?1-gr:gr;
 /* décor de la nurserie des bonbons : les deux paniers en gaufrette font partie de l'image de fond (centres BX, ouverture vers BY) */
 const I={fond:K.fond('tri-fond'),pl:img('tri-plaque'),cou:img('tri-coussin')},deco=()=>okI(I.fond),BX=()=>deco()?[60,302]:[75,W-75],BY=()=>deco()?392:H-70;
 const sort=d=>{if(!cur||cur.fly)return;const good=d==side(cur.g);cur.fly=1;cur.tx=BX()[d];cur.ty=BY();const py=deco()?280:H-150,px=cl(cur.tx,80,W-80);if(good){ok++;K.sfx.good();K.pop(px,py,'Bravo !')}else{K.sfx.bad();K.pop(px,py,'Pas ce panier !','#ffb3c7')}};
 nb();
 return{
  update(dt){if(ban>0){if((ban-=dt)<=0)nb()}
   else if(cur){if(cur.fly){cur.x+=(cur.tx-cur.x)*Math.min(1,dt*9);cur.y+=(cur.ty-cur.y)*Math.min(1,dt*9);cur.sc-=dt*2.4;if(cur.sc<=.15){cur=null;nb()}}
    else{cur.sc=Math.min(1,cur.sc+dt*4);if((cur.tm-=dt)<=0){K.sfx.bad();K.pop(W/2,150,'Trop lent !','#ffb3c7');cur.fly=1;cur.tx=W/2;cur.ty=H+60}}}
   K.hud(trad`Bébés : ${n} / ${N}`,trad`Bien triés : ${ok}`);K.prog(Math.max(0,n-1)/N);K.boss(ok/N)},
  down(x,y){sx=x;sy=y},
  up(x,y){const dx=x-sx;if(Math.abs(dx)>30)sort(dx>0?1:0);else if(Math.hypot(x-sx,y-sy)<20)sort(x<W/2?0:1)},
  key(k,d){if(!d)return;if(k=='ArrowLeft'){sort(0);return true}if(k=='ArrowRight'){sort(1);return true}},
  draw(){const D=deco();if(D)g.drawImage(I.fond,0,0,W,H);else K.bg('#b8f0d2','#fff3c8');
   {const m=ban>0?'Attention, on change de côté !':'Glisse chaque bébé vers son panier',ty=K.mode=='boss'?64:26;if(D){g.font='800 16px Fredoka,Nunito,sans-serif';const w=g.measureText(LX(m)).width+28;g.fillStyle=ban>0?'rgba(255,90,140,.88)':'rgba(255,255,255,.82)';rr(g,W/2-w/2,ty-15,w,30,15);g.fill()}K.txt(m,W/2,ty,16,ban>0&&D?'#fff':'#2f6a4a')}
   const L=[la,lb],S=[sa,sb],bx=BX();
   [0,1].forEach(d=>{const gr=sw?1-d:d,x=bx[d],y=H-62,lab=L[gr];
    if(!D){g.fillStyle='#c98a4a';rr(g,x-64,y-24,128,62,18);g.fill();g.strokeStyle='#a86a30';g.lineWidth=3;for(let i=1;i<4;i++){g.beginPath();g.moveTo(x-64,y-24+i*15);g.lineTo(x+64,y-24+i*15);g.stroke()}}
    /* étiquette sur une plaque de verre au-dessus du panier */
    const cx=cl(x,68,W-68),cy=D?318:y-54,bw=128,bh=50,sh=ban>0&&!CALM?Math.sin(K.time*30)*3:0;
    if(okI(I.pl))g.drawImage(I.pl,cx-bw/2+sh,cy-bh/2,bw,bh);else{g.fillStyle='#fffdf6';rr(g,cx-bw/2,cy-bh/2,bw,bh,14);g.fill()}
    if(S[gr]!=null){K.sq(S[gr],cx-44+sh,cy,36);K.txt(lab,cx+14+sh,cy,lab.length>9?12:15,'#3a2a4a','center','800')}
    else{const cs=gr?['#4a8cff','#3fc86a']:['#ff4060','#ff8fc0','#ff9a2e'];cs.forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(cx-(cs.length-1)*7+i*14+sh,cy-10,6,0,TAU);g.fill()});K.txt(lab,cx+sh,cy+9,12,'#3a2a4a','center','800')}
    K.txt(d?'→':'←',D?x:x,D?446:y+8,26,'#fff')});
   /* coussin nuage sous le bébé qui attend */
   if(cur&&!cur.fly&&okI(I.cou)){const w=108*cur.sc;g.drawImage(I.cou,W/2-w/2,cur.y+28,w,w*.66)}
   if(cur){const a=cur.fly?1:cur.tm/lim;if(!cur.fly){g.strokeStyle='#ffffffa0';g.lineWidth=8;g.beginPath();g.arc(cur.x,cur.y,64,0,TAU);g.stroke();g.strokeStyle=a>.35?'#3fc86a':'#ff5f7a';g.beginPath();g.arc(cur.x,cur.y,64,-Math.PI/2,-Math.PI/2+TAU*a);g.stroke()}
    K.sq(cur.i,cur.x,cur.y,108*Math.max(0,cur.sc),{rot:Math.sin(K.time*6)*.06})}}}}

/* ===================== 6. L'Éclosion rythmée ===================== */
function eclo(K){const{t,g}=K,BO=K.mode=='boss',MY=K.mode=='mys',N=BO?16:12,cx=W/2,cy=250,R=48,D=(1.75-t*.09)*(BO?.9:1);
 /* décor du lagon ; œuf, nid et étoiles de mer en images (dessins de secours tant qu'elles chargent) */
 const I={fond:K.fond('eclo-fond'),oeuf:img('eclo-oeuf'),nid:img('eclo-nid'),eto:img('eclo-etoile')};let etos=[];
 let rings=[],made=0,judged=0,sum=0,wait=.9,egg=pick(K.pool),cr=0,hatch=0,born=null;
 const judge=(v,lab,c)=>{judged++;sum+=v;K.pop(cx,cy-110,lab,c);if(v){cr++;K.sfx.crack();K.burst(cx,cy-20,'#fff6e0',8,'dot',150);if(cr>=3){hatch++;born={i:egg,t:1.1};K.sfx.win();K.burst(cx,cy,'#ffd23a',18,'star',240);cr=0;egg=pick(K.pool)}}else K.sfx.bad()};
 const tap=()=>{if(!rings.length||K.over)return;const r=rings.reduce((a,b)=>Math.abs(a.r-R)<Math.abs(b.r-R)?a:b),e=Math.abs(r.r-R);rings.splice(rings.indexOf(r),1);
  e<7?(judge(1,'Parfait !','#fff6a0'),etos.push({x:cx+rnd(-60,60),y:cy+10,vx:rnd(-90,90),vy:-260,r:rnd(0,TAU),l:1})):e<16?judge(.65,'Bien !','#c8ffd8'):judge(0,r.r>R?'Trop tôt !':'Trop tard !','#ffb3c7')};
 return{
  update(dt){wait-=dt;if(wait<=0&&made<N){rings.push({r:R+170,v:170/D,f:MY&&made>1&&Math.random()<.34});made++;wait=BO&&Math.random()<.3?D*.22:D*.55+rnd(.35,.8)*(t>=5&&Math.random()<.3?.4:1)}
   for(const e of etos){e.x+=e.vx*dt;e.vy+=520*dt;e.y+=e.vy*dt;e.r+=dt*5;e.l-=dt*.9}etos=etos.filter(e=>e.l>0);
   for(const r of rings){r.r-=r.v*dt;if(r.r<R-20){rings.splice(rings.indexOf(r),1);judge(0,'Trop tard !','#ffb3c7');break}}
   if(born&&(born.t-=dt)<=0)born=null;if(made>=N&&!rings.length&&judged>=N)K.end(sum/N);
   K.hud(trad`Œufs éclos : ${hatch}`,trad`Cercles : ${judged} / ${N}`);K.prog(judged/N);K.boss(sum/N)},
  down:tap,key(k,d){if(d&&(k==' '||k=='Enter')){tap();return true}},
  draw(){const D=okI(I.fond);if(D)g.drawImage(I.fond,0,0,W,H);else K.bg('#ffcf8a','#ff8fb8');
   if(okI(I.nid)){const w=230,h=w*I.nid.naturalHeight/I.nid.naturalWidth;g.drawImage(I.nid,cx-w/2,cy+52-h/2,w,h)}else{g.fillStyle='#9a6234';g.beginPath();g.ellipse(cx,cy+58,104,34,0,0,TAU);g.fill();g.fillStyle='#c48a4e';g.beginPath();g.ellipse(cx,cy+50,88,24,0,0,TAU);g.fill()}
   g.setLineDash([6,8]);g.strokeStyle='#ffffffa0';g.lineWidth=3;g.beginPath();g.arc(cx,cy,R,0,TAU);g.stroke();g.setLineDash([]);
   if(born){const k=1-born.t/1.1;K.sq(born.i,cx,cy-10-k*60,110*(0.6+k*.5),{a:Math.min(1,born.t*2)})}
   const ec=K.info(egg).a,wob=cr&&!CALM?Math.sin(K.time*18)*.04*cr:0;if(okI(I.oeuf)){const h=R*2.25,w=h*I.oeuf.naturalWidth/I.oeuf.naturalHeight;g.save();g.translate(cx,cy+R*1.05);g.rotate(wob);g.drawImage(I.oeuf,-w/2,-h,w,h);g.restore()}else{g.fillStyle='#fffaf0';g.beginPath();g.ellipse(cx,cy,R*.82,R*1.04,0,0,TAU);g.fill();g.fillStyle=ec;[[-14,-18,9],[16,-4,7],[-6,16,8],[12,24,5]].forEach(([a,b,r])=>{g.beginPath();g.arc(cx+a,cy+b,r,0,TAU);g.fill()})}
   g.strokeStyle='#6a3a2a';g.lineWidth=3;g.lineJoin='round';for(let k=0;k<cr;k++){g.beginPath();const y=cy-24+k*18;g.moveTo(cx-30,y);g.lineTo(cx-14,y+8);g.lineTo(cx-2,y-4);g.lineTo(cx+12,y+8);g.lineTo(cx+30,y-2);g.stroke()}
   /* mystère : certains cercles s'estompent à mi-chemin (on garde le rythme en tête) */
   for(const r of rings){const e=Math.abs(r.r-R);g.globalAlpha=r.f?cl((r.r-R-60)/40,.1,1):1;g.strokeStyle=e<7?'#3fe07a':e<16?'#ffe14a':'#ffffff';g.lineWidth=6;g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=4;g.beginPath();g.arc(cx,cy,Math.max(1,r.r),0,TAU);g.stroke();g.shadowBlur=0;g.globalAlpha=1}
   for(const e of etos){if(!okI(I.eto))break;g.save();g.globalAlpha=Math.min(1,e.l*2);g.translate(e.x,e.y);g.rotate(e.r);g.drawImage(I.eto,-14,-14,28,28);g.restore()}
   {const m='Touche quand le cercle touche l’œuf';if(D){g.font='700 15px Fredoka,Nunito,sans-serif';const w=g.measureText(LX(m)).width+28;g.fillStyle='rgba(20,60,90,.55)';rr(g,W/2-w/2,H-45,w,30,15);g.fill()}K.txt(m,W/2,H-30,15,'#fff')}}}}

/* ===================== 7. La Chorégraphie des squishies ===================== */
function simon(K){const{t,g}=K,BO=K.mode=='boss',MY=K.mode=='mys',L=4+Math.round(t*6/9)+(BO?2:0),gap=(.62-t*.03)*(BO?.85:1),ids=shuf([...new Set(K.pool)]).slice(0,4),CO=['#ff6fa8','#4fb8ff','#ffcf3a','#5fd86a'];
 while(ids.length<4)ids.push(pick(K.pool));
 const POS=[0,1,2,3].map(k=>({x:W/2+(k%2?1:-1)*84,y:236+(k>1?1:-1)*86})),P=POS.map((q,k)=>({x:q.x,y:q.y,s:k}));
 /* mystère : à mi-parcours, les danseurs échangent leurs places ; chacun garde sa note et sa couleur */
 let mixed=!MY;const mix=()=>{const o=shuf([0,1,2,3]);if(o.every((v,i)=>v==i))o.reverse();P.forEach((p,k)=>p.s=o[k]);mixed=true;tm=Math.max(tm,1.5);K.sfx.whoosh();K.pop(W/2,H-40,'Les champignons changent de place !','#f4dcff')};
 /* décor du jardin des champignons ; chapeaux de champignon en images (dessins de secours tant qu'elles chargent) */
 const I={fond:K.fond('simon-fond'),c:[1,2,3,4].map(i=>img('simon-c'+i))};
 let seq=[ri(0,3),ri(0,3)],pos=0,ph='wait',tm=1,lit=-1,lt=0,si=0,best=0,lives=t<5?2:1,msg='Écoute bien…';
 const light=k=>{lit=k;lt=Math.min(.3,gap*.7);K.sfx.note(k,lt+.1)};
 const press=k=>{if(ph!='in'||K.over)return;light(k);
  if(k==seq[pos]){pos++;if(pos==seq.length){best=seq.length;ph='wait';tm=.8;if(best>=L){msg='Bravo, chorégraphie parfaite !';K.sfx.win();K.end(1)}else{msg='Super ! Une note de plus…';seq.push(ri(0,3))}}}
  else{K.sfx.bad();lives--;pos=0;ph='wait';tm=1.1;msg=lives>0?'Oups ! Écoute encore.':'C’est fini !';if(lives<=0)K.end(best/L)}};
 return{
  update(dt){if(lt>0&&(lt-=dt)<=0)lit=-1;tm-=dt;
   if(!mixed&&ph=='wait'&&best>=Math.floor(L/2))mix();
   for(const p of P){const q=POS[p.s];p.x+=(q.x-p.x)*Math.min(1,dt*5);p.y+=(q.y-p.y)*Math.min(1,dt*5)}
   if(ph=='wait'&&tm<=0&&!K.over){ph='show';si=0;tm=.2;msg='Écoute bien…'}
   else if(ph=='show'&&tm<=0){if(si<seq.length){light(seq[si]);si++;tm=gap}else{ph='in';pos=0;msg='À toi de danser !'}}
   K.hud(trad`Suite : ${seq.length} / ${L}`,trad`Vies : ${'♥'.repeat(Math.max(0,lives))}`);K.prog(best/L);K.boss(best/L)},
  down(x,y){P.forEach((p,k)=>{if(Math.hypot(x-p.x,y-p.y)<74)press(k)})},
  key(k,d){if(!d)return;const n={1:0,2:1,3:2,4:3}[k],a={ArrowUp:0,ArrowRight:1,ArrowLeft:2,ArrowDown:3}[k];if(n!=null){press(n);return true}if(a!=null){press(P.findIndex(p=>p.s==a));return true}},
  draw(){const D=okI(I.fond);if(D)g.drawImage(I.fond,0,0,W,H);else{K.bg('#2a1d6a','#5a2a8a');for(let i=0;i<4;i++){g.fillStyle=`rgba(255,255,255,${.04+.02*Math.sin(K.time*2+i)})`;g.beginPath();g.moveTo(40+i*95,0);g.lineTo(i*95-10,H);g.lineTo(i*95+90,H);g.fill()}}
   {const ty=K.mode=='boss'?66:34;if(D){g.font='800 18px Fredoka,Nunito,sans-serif';const w=g.measureText(LX(msg)).width+30;g.fillStyle='rgba(40,20,70,.55)';rr(g,W/2-w/2,ty-17,w,34,17);g.fill()}K.txt(msg,W/2,ty,18,'#fff')}
   P.forEach((p,k)=>{const on=lit==k,cap=I.c[k];if(on){const gl=g.createRadialGradient(p.x,p.y,20,p.x,p.y,92);gl.addColorStop(0,CO[k]+'c0');gl.addColorStop(1,CO[k]+'00');g.fillStyle=gl;g.beginPath();g.arc(p.x,p.y,92,0,TAU);g.fill()}
    /* chapeau seul (sans squishy, plus lisible) : il s'écrase et brille quand sa note joue */
    if(okI(cap)){const w=150*(on?1.1:1),h=w*cap.naturalHeight/cap.naturalWidth*(on?.86:1);g.drawImage(cap,p.x-w/2,p.y-h/2,w,h)}
    else{g.fillStyle=CO[k];g.beginPath();g.arc(p.x,p.y,on?74:68,0,TAU);g.fill();g.strokeStyle='#ffffff90';g.lineWidth=on?6:3;g.stroke()}})}}}

/* ===================== 8. Le Saut de nuage en nuage ===================== */
function saut(K){const{t,g}=K,BO=K.mode=='boss',MY=K.mode=='mys',TR=BO?12:10,G=900,ang=1;
 /* décor des îles de nuages ; nuages en images (dessins de secours tant qu'elles chargent) */
 const I={fond:K.fond('saut-fond'),nu:img('saut-nuage'),pt:img('saut-petit'),vent:img('saut-vent')};
 /* boss : un vent annoncé avant chaque saut pousse le squishy en l'air ; mystère : nuages timides qui pâlissent */
 let wind=0;const newWind=()=>{if(BO)wind=(Math.random()<.5?-1:1)*rnd(50,90+t*6)};newWind();
 const alpha=c=>c.bl?cl(.5+.62*Math.sin(K.time*c.bl.s+c.bl.p),.08,1):1;
 const C=[{x:80,y:340,w:130}],add=()=>{const l=C[C.length-1],w=Math.max(56,118-t*6),gap=rnd(70,120+t*12);C.push({x:l.x+l.w/2+gap+w/2,y:cl(l.y+rnd(-1,1)*(t>=3?50:15),220,380),w,mv:t>=5?{a:rnd(14,20+t*2),s:rnd(1.2,1.8),p:rnd(0,6),ax:t>=7&&Math.random()<.5?'x':'y'}:null,bl:MY&&C.length>1&&Math.random()<.45?{p:rnd(0,6),s:rnd(.9,1.3)}:null})};
 add();add();
 const pos=c=>{const m=c.mv;if(!m)return[c.x,c.y];const o=Math.sin(K.time*m.s+m.p)*m.a;return m.ax=='x'?[c.x+o,c.y]:[c.x,c.y+o]};
 let on=0,off=-C[0].w*.22,st='idle',p=0,pd=1,px=0,py=0,vx=0,vy=0,cam=0,tries=0,ok=0,rs=0;
 const go=()=>{if(st=='idle'&&!K.over){st='charge';p=0;pd=1}},rel=()=>{if(st!='charge')return;const v=250+p*330;vx=v*Math.cos(ang);vy=-v*Math.sin(ang);st='air';tries++;K.sfx.whoosh()};
 return{
  update(dt){const[cx,cy]=pos(C[on]);
   if(st=='idle'||st=='charge'){px=cx+off;py=cy-18;if(st=='charge'){p+=pd*dt/(1-t*.04);if(p>=1){p=1;pd=-1}if(p<=0){p=0;pd=1}K.sfx.charge(p)}if(st=='idle'&&tries>=TR)K.end(ok/TR)}
   else if(st=='air'){const oy=py;vy+=G*dt;vx+=wind*dt;px+=vx*dt;py+=vy*dt;
    if(vy>0)for(let i=on;i<C.length;i++){const[x,y]=pos(C[i]),top=y-18;if(oy<=top+2&&py>=top&&Math.abs(px-x)<=C[i].w/2+6&&alpha(C[i])>=.42){py=top;st='idle';newWind();off=cl(px-x,-C[i].w/2+10,C[i].w/2-10);if(i>on){on=i;ok++;K.sfx.land();K.burst(px-cam,py+10,'#fff',10,'dot',120);K.pop(px-cam,py-50,pick(['Hop !','Bravo !','Super saut !']))}else{K.sfx.bump();K.pop(px-cam,py-50,'Trop court','#ffe')}if(on>=C.length-2)add();break}}
    if(py>H+40){st='fall';rs=.7;K.sfx.bad();K.pop(W/2,H-80,'Plouf !','#ffb3c7')}}
   else if(st=='fall'&&(rs-=dt)<=0){st='idle';newWind()}
   cam+=(px-100-cam)*Math.min(1,dt*3);K.hud(trad`Sauts : ${tries} / ${TR}`,trad`Réussis : ${ok}`);K.prog(tries/TR);K.boss(ok/TR)},
  down:go,up:rel,key(k,d){if(k==' '||k=='Enter'){d?go():rel();return true}},
  draw(){const D=okI(I.fond);if(D)g.drawImage(I.fond,0,0,W,H);else K.bg('#7ab8ff','#ffd6ec');
   for(let i=0;i<8;i++){const x=((i*140-cam*.3)%1120+1120)%1120-100,y=60+(i*53)%160,w=60+i%3*20;if(okI(I.pt)){g.globalAlpha=.55;g.drawImage(I.pt,x-w/2,y-w*.3,w,w*.6);g.globalAlpha=1}else cloud(g,x,y,w,'#ffffff70','#ffffff30')}
   C.forEach((c,i)=>{const[x,y]=pos(c),a=alpha(c);g.globalAlpha=a;if(okI(I.nu)){const w=c.w*1.18,h=w*I.nu.naturalHeight/I.nu.naturalWidth;g.drawImage(I.nu,x-cam-w/2,y-18-h*.42,w,h)}else cloud(g,x-cam,y+4,c.w,i<=on?'#ffffff':'#fffdf2');g.globalAlpha=1});
   /* flèche de vent du boss, sous la barre de vie */
   if(BO&&!K.over){const f=Math.abs(wind)/(90+t*6),w=60+40*f;g.save();g.translate(W/2,86);if(wind<0)g.scale(-1,1);if(okI(I.vent))g.drawImage(I.vent,-w/2,-w*.32,w,w*.64);else{g.strokeStyle='#bfe3ff';g.lineWidth=5;g.beginPath();g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(w/2-12,-10);g.moveTo(w/2,0);g.lineTo(w/2-12,10);g.stroke()}g.restore();K.txt(wind<0?'← Vent':'Vent →',W/2,114,13,'#fff')}
   if(st=='charge'&&t<3){g.fillStyle='#ffffffb0';const v=250+p*330;let x=px,y=py,a=v*Math.cos(ang),b=-v*Math.sin(ang);for(let i=0;i<14;i++){for(let j=0;j<5;j++){b+=G*.012;x+=a*.012;y+=b*.012}g.beginPath();g.arc(x-cam,y,3,0,TAU);g.fill()}}
   if(st!='fall'){const sq=st=='charge'?p:0;K.sq(K.fav,px-cam,py-22+sq*8,58,{sx:1+sq*.22,sy:1-sq*.28,rot:st=='air'?vx*.0006*Math.sign(vy):0})}
   if(st=='charge'){g.fillStyle='#ffffffa0';rr(g,px-cam-46,py-70,12,60,6);g.fill();g.fillStyle=p>.8?'#ff5f7a':'#ffb020';rr(g,px-cam-46,py-10-60*p,12,60*p,6);g.fill()}
   {const m='Maintiens, puis relâche pour sauter';if(D){g.font='700 15px Fredoka,Nunito,sans-serif';const w=g.measureText(LX(m)).width+28;g.fillStyle='rgba(60,50,120,.5)';rr(g,W/2-w/2,H-39,w,30,15);g.fill()}K.txt(m,W/2,H-24,15,'#fff')}}}}

/* ===================== 9. Le Labyrinthe glissant ===================== */
function glisse(K){const{t,g}=K,BO=K.mode=='boss',MY=K.mode=='mys',n=6+Math.floor(t/4)+(BO?1:0),NP=BO?4:3,lo=2+Math.floor(t/3),slack=Math.max(1,(t<4?3:t<7?2:1)-(BO?1:0)),D=[[0,-1],[1,0],[0,1],[-1,0]];
 const slide=(G,x,y,d,cx,cy)=>{for(;;){const a=x+D[d][0],b=y+D[d][1];if(a<0||b<0||a>=n||b>=n||G[b][a]==1)return[x,y];x=a;y=b;if(x==cx&&y==cy||G[b][a]==2)return[x,y]}};
 const gen=()=>{let fb=null;for(let k=0;k<900;k++){const G=Array.from({length:n},()=>Array.from({length:n},()=>Math.random()<.17+t*.008?1:0)),fr=[];G.forEach((r,y)=>r.forEach((v,x)=>{if(!v)fr.push([x,y])}));if(fr.length<4)continue;
  const[S,C]=shuf(fr);/* mystère : pierres chaudes (2) où le squishy s'arrête net */if(MY)shuf(fr.slice(2)).slice(0,3+Math.floor(n/3)).forEach(([a,b])=>G[b][a]=2);const dist={[S]:0},Q=[S];let opt=0;while(Q.length){const[x,y]=Q.shift();if(x==C[0]&&y==C[1]){opt=dist[[x,y]];break}for(let d=0;d<4;d++){const nx=slide(G,x,y,d,C[0],C[1]);if(dist[nx]==null){dist[nx]=dist[[x,y]]+1;Q.push(nx)}}}
  if(!opt)continue;const pz={G,S,C,opt};if(opt>=lo&&opt<=lo+2)return pz;if(!fb||Math.abs(opt-lo)<Math.abs(fb.opt-lo))fb=pz}return fb};
 const cs=Math.min((W-40)/n,(H-150)/n),ox=(W-cs*n)/2,oy=Math.max(78,262-cs*n/2),I={fond:K.fond('glisse-fond'),dalle:img('glisse-dalle'),roc:img('glisse-rocher'),cof:img('glisse-coffre')};
 let pz=0,P=gen(),x=P.S[0],y=P.S[1],ax=x,ay=y,mv=0,fails=0,sc=0,busy=0,lim=P.opt+slack,sx=0,sy=0;
 const reset=()=>{x=ax=P.S[0];y=ay=P.S[1];mv=0};
 const next=()=>{pz++;if(pz>=NP){K.end(sc/NP);return}P=gen();lim=P.opt+slack;fails=0;reset();busy=0};
 const move=d=>{if(busy||K.over||ax!=x||ay!=y||mv>=lim)return;const[a,b]=slide(P.G,x,y,d,P.C[0],P.C[1]);if(a==x&&b==y){K.sfx.bump();return}x=a;y=b;mv++;K.sfx.whoosh()};
 const arrived=()=>{if(x==P.C[0]&&y==P.C[1]){busy=1;sc+=fails?.7:1;K.sfx.win();K.burst(ox+(x+.5)*cs,oy+(y+.5)*cs,'#ffd23a',18,'star');K.pop(W/2,oy+cs*n/2,mv<=P.opt?'Coffre trouvé, parfait !':'Coffre trouvé !');setTimeout(next,1000)}
  else if(mv>=lim){busy=1;fails++;K.sfx.bad();if(fails>=3){K.pop(W/2,oy+cs*n/2,'Puzzle suivant…','#ffb3c7');setTimeout(next,1000)}else{K.pop(W/2,oy+cs*n/2,'Plus de coups ! On recommence.','#ffb3c7');setTimeout(()=>{reset();busy=0},900)}}};
 const resetBtn={x:W-118,y:H-40,w:108,h:32};
 return{
  update(dt){const s=dt*14;let moving=false;if(ax!=x){ax+=cl(x-ax,-s,s);moving=true}if(ay!=y){ay+=cl(y-ay,-s,s);moving=true}if(this.was&&!moving)arrived();this.was=moving;
   K.hud(trad`Puzzle ${Math.min(pz+1,NP)} / ${NP}`,trad`Coups : ${mv} / ${lim}`);K.prog(pz/NP);K.boss(sc/NP)},
  down(a,b){sx=a;sy=b},
  up(a,b){const dx=a-sx,dy=b-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>24)return move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
   const r=resetBtn;if(a>r.x&&a<r.x+r.w&&b>r.y&&b<r.y+r.h){if(!busy&&mv){fails++;reset();K.sfx.tick()}return}
   const px=ox+(x+.5)*cs,py=oy+(y+.5)*cs,ex=a-px,ey=b-py;if(Math.hypot(ex,ey)>cs*.4)move(Math.abs(ex)>Math.abs(ey)?(ex>0?1:3):(ey>0?2:0))},
  key(k,d){if(!d)return;const m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[k];if(m!=null){move(m);return true}},
  draw(){const D=okI(I.fond),T=K.time||performance.now()/1000;if(D)g.drawImage(I.fond,0,0,W,H);else K.bg('#5a3a6a','#ffb08a');
   g.fillStyle='rgba(40,20,50,.45)';rr(g,ox-6,oy-6,cs*n+12,cs*n+12,14);g.fill();
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=ox+i*cs,Y=oy+j*cs,v=P.G[j][i];
    if(okI(I.dalle))g.drawImage(I.dalle,X,Y,cs+.5,cs+.5);else{g.fillStyle='#4a4058';g.fillRect(X,Y,cs+.5,cs+.5)}
    if((i+j)%2){g.fillStyle='rgba(120,80,110,.12)';g.fillRect(X,Y,cs+.5,cs+.5)}
    if(v==2){const pu=CALM?.75:.65+.25*Math.sin(T*3+i+j),gr=g.createRadialGradient(X+cs/2,Y+cs/2,cs*.05,X+cs/2,Y+cs/2,cs*.6);gr.addColorStop(0,`rgba(255,200,90,${pu})`);gr.addColorStop(.6,`rgba(255,110,40,${pu*.7})`);gr.addColorStop(1,'rgba(255,80,30,0)');g.fillStyle=gr;g.fillRect(X,Y,cs,cs);g.strokeStyle=`rgba(255,170,70,${pu})`;g.lineWidth=2;rr(g,X+3,Y+3,cs-6,cs-6,6);g.stroke()}}
   for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(P.G[j][i]==1){const X=ox+i*cs,Y=oy+j*cs;if(okI(I.roc))g.drawImage(I.roc,X+cs*.04,Y-cs*.06,cs*.92,cs*.88);else{g.fillStyle='#3a3440';rr(g,X+3,Y+3,cs-6,cs-6,10);g.fill()}}
   const[cx,cy]=P.C,X=ox+cx*cs,Y=oy+cy*cs;if(okI(I.cof))g.drawImage(I.cof,X+cs*.06,Y+cs*.02,cs*.88,cs*.8);else{g.fillStyle='#d89236';rr(g,X+cs*.14,Y+cs*.22,cs*.72,cs*.6,6);g.fill()}
   K.sq(K.fav,ox+(ax+.5)*cs,oy+(ay+.5)*cs,cs*1.05);
   g.fillStyle='rgba(255,255,255,.88)';rr(g,resetBtn.x,resetBtn.y,resetBtn.w,resetBtn.h,14);g.fill();K.txt('↺ Recommencer',resetBtn.x+resetBtn.w/2,resetBtn.y+16,13,'#6a3a6a','center','800');
   {const m=trad`Meilleur chemin : ${P.opt} coups`;g.font='700 13px Fredoka,Nunito,sans-serif';const w=g.measureText(m).width+22;g.fillStyle='rgba(40,20,50,.6)';rr(g,8,H-40,w,32,14);g.fill();K.txt(m,8+w/2,H-24,13,'#fff','center')}}}}

/* ===================== 10. La Fusion de gelées ===================== */
function fusion(K){const{t,g}=K,L=30,RW=W-30,B=H-20,TOP=132,RS=[13,18,24,31,39,48,58,69],CO=['#ff8fb8','#ffb05c','#ffe45c','#8ee86a','#5fd0ff','#9d8bff','#ff6fd8','#ffd23a'],PT=[0,2,5,10,20,35,55,80],BO=K.mode=='boss',MY=K.mode=='mys',target=Math.round((70+t*16)*(BO?1.3:1)),TL=BO?100:90,QD=Math.max(7,11-t*.4),I={fond:K.fond('fusion-fond'),cour:img('fusion-couronne'),eto:img('fusion-etoile'),gel:[0,1,2,3,4,5,6,7].map(k=>img('fusion-g'+k))};
 const rl=()=>{const m=t<4?2:3,r=Math.random();return Math.min(m,Math.floor(r*r*(m+1)))};
 let bs=[],aim=W/2,nx=rl(),cool=0,score=0,time=TL,danger=0,id=0,qt=QD,sp=[];
 const drop=()=>{if(cool>0||K.over)return;const r=RS[nx];bs.push({x:cl(aim,L+r,RW-r),y:TOP-46,vx:rnd(-5,5),vy:0,lv:nx,r,age:0,id:++id});nx=rl();cool=.45;K.sfx.pop()};
 const step=h=>{for(const b of bs){b.vy+=1100*h;b.x+=b.vx*h;b.y+=b.vy*h;b.age+=h;b.vx*=.996;if(b.x<L+b.r){b.x=L+b.r;b.vx=Math.abs(b.vx)*.3}if(b.x>RW-b.r){b.x=RW-b.r;b.vx=-Math.abs(b.vx)*.3}if(b.y>B-b.r){b.y=B-b.r;b.vy*=-.15;b.vx*=.94}}
  const add=[];for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j];if(a.m||b.m)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,mn=a.r+b.r;if(d>=mn)continue;
   if(a.lv==b.lv&&a.lv<7){a.m=b.m=1;const lv=a.lv+1;add.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:0,vy:-60,lv,r:RS[lv],age:1,id:++id});score+=PT[lv];K.sfx.merge(lv);if(lv>=4)sp.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,a:0});K.burst((a.x+b.x)/2,(a.y+b.y)/2,CO[lv],10,'dot',140);K.pop((a.x+b.x)/2,(a.y+b.y)/2-20,'+'+PT[lv]);continue}
   const nx2=dx/d,ny=dy/d,s=(mn-d)/2,wa=b.r*b.r/(a.r*a.r+b.r*b.r),wb=1-wa;a.x-=nx2*s*2*wa;a.y-=ny*s*2*wa;b.x+=nx2*s*2*wb;b.y+=ny*s*2*wb;
   const rv=(b.vx-a.vx)*nx2+(b.vy-a.vy)*ny;if(rv<0){const j2=-1.15*rv;a.vx-=j2*nx2*wa;a.vy-=j2*ny*wa;b.vx+=j2*nx2*wb;b.vy+=j2*ny*wb}}
  if(add.length||bs.some(b=>b.m))bs=bs.filter(b=>!b.m).concat(add)};
 return{
  update(dt){cool-=dt;if(!K.over){time-=dt;for(let k=0;k<5;k++)step(dt/5);/* boss : la Reine Gelée lance ses propres gelées */if(BO&&(qt-=dt)<=0){qt=QD;const lv=ri(0,2),r=RS[lv];bs.push({x:rnd(L+r,RW-r),y:TOP-46,vx:rnd(-30,30),vy:0,lv,r,age:0,id:++id});K.sfx.pop();K.pop(W/2,TOP+40,'La Reine lance une gelée !','#ffd6f0')}}
   for(const o of sp)o.a+=dt;sp=sp.filter(o=>o.a<.9);
   const hi=bs.some(b=>b.age>1.2&&b.y-b.r<TOP&&Math.abs(b.vy)<120);danger=hi?danger+dt:Math.max(0,danger-dt*2);
   if(!K.over){if(score>=target){K.sfx.win();K.pop(W/2,90,'Objectif atteint !');K.end(1)}else if(danger>1.6){K.sfx.bad();K.pop(W/2,90,'Ça déborde !','#ffb3c7');K.end(score/target)}else if(time<=0){K.pop(W/2,90,'Temps écoulé !');K.end(score/target)}}
   K.hud(trad`Score : ${score} / ${target}`,trad`${Math.max(0,Math.ceil(time))} s`);K.prog(score/target);K.boss(score/target)},
  move(x,y,down,mouse){if(down||mouse)aim=x},down(x){aim=x},up(x){aim=x;drop()},
  key(k,d){if(!d)return;if(k=='ArrowLeft'){aim=Math.max(L,aim-14);return true}if(k=='ArrowRight'){aim=Math.min(RW,aim+14);return true}if(k==' '||k=='Enter'){drop();return true}},
  draw(){if(okI(I.fond))g.drawImage(I.fond,0,0,W,H);else K.bg('#3b2a7a','#ff9fc8');g.fillStyle='rgba(255,240,250,.36)';rr(g,L-8,TOP-60,RW-L+16,B-TOP+70,28);g.fill();{const gd=g.createLinearGradient(0,TOP-60,0,B+10);gd.addColorStop(0,'#fff4c0');gd.addColorStop(.5,'#e8b04a');gd.addColorStop(1,'#b87a20');g.strokeStyle=gd}g.lineWidth=5;g.stroke();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.moveTo(L+4,TOP-40);g.lineTo(L+4,B-20);g.stroke();
   g.setLineDash([8,8]);g.strokeStyle=danger>0&&Math.sin(K.time*20)>0?'#ff3060':'#ff5c8a';g.lineWidth=3;g.beginPath();g.moveTo(L,TOP);g.lineTo(RW,TOP);g.stroke();
   g.strokeStyle='#ffffff50';g.lineWidth=2;g.beginPath();g.moveTo(aim,TOP-30);g.lineTo(aim,B);g.stroke();g.setLineDash([]);
   const jelly=(x,y,r,lv,a=1)=>{g.globalAlpha=a;const im=I.gel[lv];if(okI(im)){const w=r*2.2,h=w*im.height/im.width;g.drawImage(im,x-w/2,y+r*1.02-h,w,h);if(lv==7&&okI(I.cour))g.drawImage(I.cour,x-r*.5,y-r*1.45,r,r*.67);g.globalAlpha=1;return}const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,CO[lv]);gr.addColorStop(1,CO[lv]+'c0');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();face(g,x,y+r*.1,r);if(lv==7&&okI(I.cour))g.drawImage(I.cour,x-r*.5,y-r*1.25,r,r*.67);g.globalAlpha=1};
   for(const b of bs)jelly(b.x,b.y,b.r,b.lv);
   if(cool<=0)jelly(cl(aim,L+RS[nx],RW-RS[nx]),TOP-46,RS[nx],nx,.9);
   for(const o of sp){const k=o.a/.9,z=14+k*26;if(okI(I.eto)){g.globalAlpha=1-k;g.drawImage(I.eto,o.x-z/2,o.y-z/2-k*40,z,z);g.globalAlpha=1}}
   {const px=BO?W-30:W-40,py=BO?54:22;g.fillStyle='rgba(60,30,90,.5)';rr(g,px-28,py-12,56,52,14);g.fill();K.txt('Suivante',px,py,12,'#fff');if(MY)K.txt('?',px,py+25,22,'#fff','center','900');else jelly(px,py+25,12,nx)}}}}

const GAMES=[
 {nom:'Le Bain moussant',ico:'🛁',genre:'Adresse',how:'Des squishies tout sales sautent hors du bain. Frotte-les vite (doigt ou souris) pour les laver avant qu’ils retombent. Ne touche pas la boue ni le petit crabe pinceur !',keys:'Clavier : maintiens Espace pour frotter.',fa:[85,5,50,10,60],bn:'Le Roi Gadoue',mys:'Bain de minuit : certains squishies sortent à peine de la mousse. Sois rapide !',boss:'Le Roi Gadoue envahit le bain : plus de squishies à laver et plus de boue. Chaque squishy propre lui enlève de la vie !',make:bain},
 {nom:'L’Attrape-squishy',ico:'🧸',genre:'Timing',how:'La pince se balance au-dessus du panier. Touche l’écran au bon moment pour attraper les jetons et les œufs. Évite les rochers ! En moyen et difficile, ils se cachent dans la paille.',keys:'Clavier : Espace pour lâcher la pince.',fa:[30,5,90,20,60],bn:'Fripon',mys:'Forêt de nuit : la pince se balance plus vite, à la lumière des lucioles.',boss:'Fripon a semé des rochers partout. Attrape jetons et œufs pour lui enlever de la vie !',make:pince},
 {nom:'Le Distributeur de friandises',ico:'🍓',genre:'Mémoire',how:'Un squishy passe sa commande. Retiens les ingrédients, puis touche-les dans le même ordre avant la fin du chrono.',keys:'Clavier : touches 1 à 8.',fa:[50,95,20,15,50],bn:'Gourmandin',mys:'Machine dorée : chaque commande contient une friandise en double, l’une après l’autre.',boss:'Gourmandin a très faim : des commandes plus longues, et plus nombreuses. Chaque commande réussie lui enlève de la vie !',make:friand},
 {nom:'Le Memory express',ico:'🃏',genre:'Observation',how:'Les cartes se montrent 2 secondes, puis se cachent. Retrouve toutes les paires de squishies avant la fin du temps.',keys:'Clavier : flèches pour choisir, Espace pour retourner.',fa:[40,95,10,20,85],bn:'Frimas',mys:'Grotte de glace : à mi-temps, les cartes encore cachées se mélangent. Suis-les des yeux !',boss:'Frimas cache plus de paires et les montre moins longtemps. Chaque paire trouvée lui enlève de la vie !',make:memo},
 {nom:'Le Tri de la nurserie',ico:'🧺',genre:'Logique',how:'Des bébés squishies arrivent. Glisse chacun vers le bon panier (à gauche ou à droite) selon ce qui est écrit sur les paniers.',keys:'Clavier : flèches gauche et droite.',fa:[75,15,20,85,55],bn:'Nounou Guimauve',mys:'Nurserie de nuit : les paniers changent de côté tous les 4 bébés. Relis bien les étiquettes !',boss:'Nounou Guimauve amène 16 bébés et échange les paniers deux fois. Chaque bébé bien trié lui enlève de la vie !',make:tri},
 {nom:'L’Éclosion rythmée',ico:'🥚',genre:'Précision',how:'Des cercles se referment sur l’œuf. Touche l’écran pile quand un cercle touche l’œuf : trois bons coups et il éclot !',keys:'Clavier : Espace.',fa:[40,5,95,5,50],bn:'Capitaine Pieuvrette',mys:'Marée de nuit : certains cercles s’effacent en chemin. Garde le rythme dans ta tête !',boss:'Capitaine Pieuvrette envoie 16 cercles, plus rapides, parfois deux de suite. Chaque bon coup lui enlève de la vie !',make:eclo},
 {nom:'La Chorégraphie des squishies',ico:'🎵',genre:'Mémoire musicale',how:'Quatre têtes de champignons colorées chantent chacune une note. Écoute leur chorégraphie musicale, puis répète-la en touchant les champignons dans le même ordre. Elle s’allonge à chaque manche.',keys:'Clavier : touches 1 à 4 ou flèches.',fa:[20,95,45,15,40],bn:'Maestro Champi',mys:'Danse des lucioles : à mi-parcours, les champignons changent de place. Suis les couleurs, pas les places !',boss:'Maestro Champi joue une suite plus longue, un peu plus vite. Chaque note réussie lui enlève de la vie !',make:simon},
 {nom:'Le Saut de nuage',ico:'☁️',genre:'Arcade',how:'Maintiens le doigt (ou le clic) pour charger le saut, puis relâche pour atterrir sur le nuage suivant.',keys:'Clavier : maintiens puis relâche Espace.',fa:[30,5,90,15,60],bn:'Souffli',mys:'Nuages timides : certains nuages pâlissent puis reviennent. Saute quand ils sont bien visibles !',boss:'Souffli souffle à chaque saut : regarde la flèche de vent et charge plus ou moins fort. Chaque saut réussi lui enlève de la vie !',make:saut},
 {nom:'Le Labyrinthe glissant',ico:'🌋',genre:'Puzzle',how:'Sur la pierre lisse du volcan, ton squishy glisse jusqu’au prochain obstacle. Fais-le arriver au coffre avant d’avoir épuisé tes coups.',keys:'Clavier : flèches.',fa:[10,35,10,95,70],bn:'Gloupi',mys:'Pierres chaudes : sur les cases orange qui luisent, ton squishy s’arrête net. Utilise-les pour trouver le chemin !',boss:'Gloupi cache 4 coffres sur un plateau plus grand, avec un coup de marge en moins. Chaque coffre trouvé lui enlève de la vie !',make:glisse},
 {nom:'La Fusion de gelées',ico:'🍮',genre:'Puzzle',how:'Lâche des gelées dans le bocal. Deux gelées pareilles qui se touchent fusionnent. Atteins le score sans faire déborder le bocal !',keys:'Clavier : flèches pour viser, Espace pour lâcher.',fa:[30,20,65,80,60],bn:'Reine Gelée',mys:'Gelées surprises : tu ne vois pas quelle gelée viendra ensuite. Adapte-toi !',boss:'La Reine Gelée vise un score plus haut et lance parfois ses propres gelées dans le bocal. Chaque fusion lui enlève de la vie !',make:fusion}];
GAMES.forEach(x=>{x.mys=trad(x.mys||'Défi mystère : tout va un peu plus vite. Tiens bon !');x.boss=trad(x.boss||'Le boss de la contrée arrive ! Chaque réussite lui enlève de la vie.');x.nom=trad(x.nom);x.how=trad(x.how);x.keys=trad(x.keys);x.genre=trad(x.genre)});

/* ---------- moteur commun ---------- */
let cur=null;
const stop=()=>{if(!cur)return;cancelAnimationFrame(cur.st.raf);cur.off();cur=null};
const run=(cv,gi,t,api)=>{stop();const g=cv.getContext('2d');if(api.mute)muted=api.mute;
 const st={over:0,raf:0,last:performance.now(),down:false,px:null,py:null};
 const md=api.mode||'',G0=GAMES[gi];let bv=0,pv=0,hitT=0;
 const K={W,H,t,g,mode:md,rnd,ri,pick,cl,sfx,pool:api.pool,all:api.all,fav:api.fav,info:api.info,fam:api.fam,name:api.name,time:0,parts:[],pops:[],get over(){return st.over},
  sq(i,x,y,s,o={}){if(s<=0)return;const im=api.img(i);g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);g.scale(o.sx||1,o.sy||1);g.globalAlpha*=o.a??1;
   if(im&&im.complete&&im.naturalWidth)g.drawImage(im,-s/2,-s/2,s,s);else{g.fillStyle=api.info(i).a;g.beginPath();g.arc(0,s*.1,s*.36,0,TAU);g.fill();face(g,0,s*.1,s*.36)}g.restore()},
  txt(s,x,y,size=20,c='#fff',al='center',w='700'){g.font=`${w} ${size}px Fredoka,Nunito,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';s=LX(s);
   /* contour qui contraste avec la couleur du texte : texte foncé = halo blanc net, texte clair = contour sombre (avant : contour sombre partout, flou sur le texte foncé) */
   const h=/^#([0-9a-f]{6})/i.exec(c),n=h?parseInt(h[1],16):0xffffff,lum=h?(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255:1;
   if(lum<.55){g.lineWidth=Math.max(3,size/4);g.strokeStyle='rgba(255,255,255,.92)'}else{g.lineWidth=Math.max(3,size/5);g.strokeStyle='rgba(30,20,80,.5)'}
   g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)},
  burst(x,y,c,n=10,kind='dot',sp=160){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.3,1)*sp;K.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(kind=='bubble'?40:0),l:1,d:rnd(.6,1.1),r:kind=='bubble'?rnd(4,9):rnd(2.5,5),c,kind})}},
  pop(x,y,s,c='#fff'){K.pops.push({x,y,s,c,l:1})},
  hud:api.hud,prog:api.prog,
  /* défi mystère (niveau 5) et boss (niveau 10) : décor de variante s'il existe, sinon le décor normal */
  fond(n){if(!md)return img(n);const k=n+'-'+md;return IMG[k]||(IMG[k]=Object.assign(new Image(),{onerror(){this.onerror=null;this.src='img/jeux/'+n+'.webp'},src:'img/jeux/'+k+'.webp'}))},
  boss(v){bv=cl(+v||0,0,1)},
  end(f){if(st.over)return;st.over=1;st.f=+f||0;setTimeout(()=>{if(cur&&cur.K===K){stop();api.done(cl(+f||0,0,1))}},900)},
  bg(a,b){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H)}};
 const game=GAMES[gi].make(K);
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(w&&(cv.width!=w||cv.height!=h)){cv.width=w;cv.height=h}};
 const frame=now=>{st.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-st.last)/1000);st.last=now;if(document.hidden)return;size();K.time+=dt;
  game.update(dt);
  K.parts=K.parts.filter(p=>(p.l-=dt/p.d)>0);for(const p of K.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.kind!='bubble')p.vy+=300*dt;else p.vx*=.96}
  K.pops=K.pops.filter(p=>(p.l-=dt/1.1)>0);for(const p of K.pops)p.y-=40*dt;
  g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.globalAlpha=1;game.draw(g);if(md)over(dt);
  for(const p of K.parts){g.globalAlpha=Math.min(1,p.l*1.5);if(p.kind=='star')star(g,p.x,p.y,p.r*1.6,p.c);else if(p.kind=='bubble'){g.strokeStyle=p.c;g.lineWidth=1.5;g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.stroke();g.fillStyle='#ffffff40';g.fill()}else{g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill()}}
  for(const p of K.pops){g.globalAlpha=Math.min(1,p.l*2);K.txt(p.s,p.x,p.y,22,p.c)}g.globalAlpha=1};
/* boss : portrait en haut à gauche et barre de vie qui baisse à chaque réussite ; bannière d'annonce au début */
 const BI=md=='boss'?img('boss-'+(gi+1)):null,bn=G0.bn||LX('Le boss');
 let BW=null;const white=()=>{if(BW||!okI(BI))return BW;const c=document.createElement('canvas');c.width=BI.naturalWidth;c.height=BI.naturalHeight;const x=c.getContext('2d');x.drawImage(BI,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return BW=c};
 const over=dt=>{if(md=='boss'){if(bv>pv+.001){hitT=.4;pv=bv;sfx.pop()}hitT=Math.max(0,hitT-dt);const won=st.over&&st.f>=.5;if(won){bv=Math.min(1,bv+dt*1.6);pv=bv}const hp=1-bv,sh=hitT>0&&!CALM?Math.sin(hitT*60)*4:0;
   g.save();g.fillStyle='rgba(20,16,60,.55)';rr(g,74,10,W-84,22,11);g.fill();const gr=g.createLinearGradient(78,0,W-14,0);gr.addColorStop(0,'#ff3d7f');gr.addColorStop(1,'#ffb03a');g.fillStyle=gr;if(hp>0){rr(g,78,14,(W-92)*hp,14,7);g.fill()}
   g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;rr(g,74,10,W-84,22,11);g.stroke();g.restore();K.txt(bn,80+(W-92)/2,42,12,'#fff','center','800');
   const s=66*(won?Math.max(0,1-(K.time-(st.wt??=K.time))*1.2):1)*(1+(CALM?0:Math.sin(K.time*3)*.03));
   if(s>0){g.save();g.translate(40+sh,38);if(won)g.rotate((K.time-st.wt)*6);if(okI(BI))g.drawImage(BI,-s/2,-s/2,s,s);else{g.font=s*.7+'px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('👑',0,0)}
    const wb=white();if(hitT>0&&wb){g.globalAlpha=Math.min(1,hitT*1.8);g.drawImage(wb,-s/2,-s/2,s,s)}g.restore()}
   if(won){g.fillStyle='rgba(20,16,60,.6)';rr(g,30,H/2-36,W-60,72,20);g.fill();K.txt(LX('Boss battu !'),W/2,H/2,30,'#ffe27a','center','800')}}
  const a=K.time<2.4?Math.min(1,(2.4-K.time)*2.5):0;if(a>0){g.save();g.globalAlpha=a;g.fillStyle=md=='boss'?'rgba(120,20,60,.72)':'rgba(70,30,140,.72)';rr(g,24,H*.36-30,W-48,60,18);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.stroke();
   K.txt(md=='boss'?(G0.bn?trad`${bn} arrive !`:LX('Le boss arrive !')):LX('Défi mystère !'),W/2,H*.36,24,md=='boss'?'#ffe27a':'#f4dcff','center','800');g.restore()}};
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
 const pd=e=>{e.preventDefault();A();cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId)}catch(x){}st.down=true;const[x,y]=pt(e);st.px=x;st.py=y;if(!st.over)game.down?.(x,y)};
 const pm=e=>{const[x,y]=pt(e);if(!st.over)game.move?.(x,y,st.down,e.pointerType=='mouse',x-(st.px??x),y-(st.py??y));st.px=x;st.py=y};
 const pu=e=>{if(!st.down)return;st.down=false;const[x,y]=pt(e);if(!st.over)game.up?.(x,y)};
 const ok=e=>!(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)&&(e.target===cv||e.target===document.body);
 const kd=e=>{if(!ok(e)||st.over)return;if(e.repeat&&(e.key==' '||e.key=='Enter')){e.preventDefault();return}A();if(game.key?.(e.key,true))e.preventDefault()};
 const ku=e=>{if(!ok(e))return;if(game.key?.(e.key,false))e.preventDefault()};
 cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);addEventListener('keydown',kd);addEventListener('keyup',ku);
 st.raf=requestAnimationFrame(frame);cur={K,st,end:f=>K.end(f),off(){cv.removeEventListener('pointerdown',pd);cv.removeEventListener('pointermove',pm);cv.removeEventListener('pointerup',pu);cv.removeEventListener('pointercancel',pu);removeEventListener('keydown',kd);removeEventListener('keyup',ku)}};
 cv.focus({preventScroll:true});return cur};

return{games:GAMES,run,stop,unlock,ctx,setMute:f=>{muted=f},get cur(){return cur}};
})();
