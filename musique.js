/* Squishy World Quest : musique d'ambiance, composée dans le code (Web Audio, aucun fichier).
   Un thème par contrée (pour l'instant : le village). Le thème tourne en boucle avec des variations :
   1er passage au xylophone, 2e à la flûte, 3e accompagnement seul avec des chants d'oiseaux.
   MUSIQUE.maj() démarre ou arrête selon le réglage ; MUSIQUE.doux(true) baisse le volume (mini-jeux). */
window.MUSIQUE=(()=>{
'use strict';
let ok=()=>false,ac=null,out=null,timer=0,pas=0,t0=0,doux=false,NZ=null;
const VOL=.55,DOUX=.3;
const hz=m=>440*Math.pow(2,(m-69)/12);

/* ---------- le village : folk joyeux, sol majeur, 96 à la noire ----------
   8 mesures de 8 croches ; null = silence. Accords : sol, ré, mi mineur, do… */
const VILLAGE={
 croche:60/96/2,
 mel:[[67,71,74,71,79,null,74,null],[78,null,76,74,69,null,null,null],[71,74,79,74,76,null,74,71],[72,null,71,69,67,null,null,null],
      [67,71,74,71,79,null,81,79],[76,null,79,76,72,null,74,76],[78,76,74,72,71,null,69,null],[67,null,71,null,67,null,null,null]],
 acc:[[55,59,62],[54,57,62],[55,59,64],[55,60,64],[55,59,62],[55,60,64],[54,57,62],[55,59,62]],
 bas:[43,50,52,48,43,48,50,43]
};
const THEMES={village:VILLAGE};let th=VILLAGE;

/* ---------- instruments ---------- */
const env=(g,t,a,att,dur)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(a,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur)};
const osc=(type,f,t,dur,a,att=.006,dest=out)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);env(g,t,a,att,dur);o.connect(g).connect(dest);o.start(t);o.stop(t+dur+.05);return o};
/* xylophone : fondamentale + harmonique 4 qui s'éteint vite */
const xylo=(m,t)=>{osc('sine',hz(m),t,.5,.16);osc('sine',hz(m)*4,t,.08,.035)};
/* flûte : attaque douce et léger vibrato */
const flute=(m,t,dur)=>{const o=osc('triangle',hz(m),t,dur,.1,.06),l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.value=hz(m)*.008;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+dur+.05);osc('sine',hz(m)*2,t,dur*.8,.02,.08)};
/* guitare grattée sur les contretemps (« oum-pa ») */
const gratte=(ns,t)=>ns.forEach((m,i)=>osc('triangle',hz(m),t+i*.012,.22,.045));
const basse=(m,t)=>{osc('sine',hz(m),t,.55,.2,.01);osc('triangle',hz(m),t,.25,.05,.01)};
const souffle=(t,a,f=7000,dur=.05)=>{if(!NZ){NZ=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=NZ;b.type='highpass';b.frequency.value=f;env(g,t,a,.004,dur);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.8);s.stop(t+dur+.02)};
/* petit oiseau : deux ou trois gazouillis qui montent */
const oiseau=t=>{const n=2+(Math.random()*2|0),f=2600+Math.random()*900;for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),s=t+i*.11;o.type='sine';o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f*1.45,s+.07);env(g,s,.035,.01,.08);o.connect(g).connect(out);o.start(s);o.stop(s+.1)}};

/* ---------- séquenceur : programme les notes un peu en avance ---------- */
const joue=(p,t)=>{const T=th,n=T.mel.length*8,tour=(p/n|0)%3,i=p%n,mes=i>>3,c=i&7;
 if(c%2==0){if(c%4==0)basse(T.bas[mes]+(c==4?7:0),t);else gratte(T.acc[mes],t)}else if(c==3||c==7)gratte(T.acc[mes].map(x=>x+12),t);
 souffle(t,c%2?.012:.02);
 const m=T.mel[mes][c];
 if(m!=null){if(tour==0)xylo(m,t);else if(tour==1){let k=1;while(c+k<8&&T.mel[mes][c+k]==null&&k<3)k++;flute(m,t,T.croche*k*.95)}}
 if(tour==2&&c==0&&Math.random()<.6)oiseau(t+T.croche*(1+Math.random()*4));
 if(tour!=2&&c==6&&mes==7&&Math.random()<.5)oiseau(t+T.croche)};
const tic=()=>{if(!ac||ac.state!='running')return;const fin=ac.currentTime+.3;while(t0<fin){joue(pas,t0);pas++;t0+=th.croche}};

const vol=()=>{if(out)out.gain.setTargetAtTime(doux?VOL*DOUX:VOL,ac.currentTime,.4)};
const start=()=>{if(timer)return;ac=window.MINI&&MINI.ctx();if(!ac)return;out=ac.createGain();out.gain.value=.0001;out.connect(ac.destination);vol();t0=ac.currentTime+.15;pas=0;timer=setInterval(tic,60);tic()};
const stop=()=>{if(!timer)return;clearInterval(timer);timer=0;const o=out;out=null;try{o.gain.setTargetAtTime(.0001,ac.currentTime,.15);setTimeout(()=>o.disconnect(),800)}catch(e){}};
return{
 regle:f=>{ok=f},
 maj:()=>{if(ok())start();else stop()},
 theme:n=>{if(THEMES[n])th=THEMES[n]},
 doux:d=>{doux=!!d;vol()},
 get joue(){return!!timer}
};
})();
