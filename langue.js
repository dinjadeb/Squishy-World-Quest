/* Squishy World Quest : langue de l'interface.
   - Langue choisie : réglage du joueur (localStorage « squishy-lang »), sinon celle de l'appareil.
     Français si l'appareil est en français, anglais pour toutes les autres langues.
   - trad('Texte') ou trad`Texte ${x}` : le texte français sert de clé ; EN donne la traduction.
     Dans EN, {} reprend les valeurs dans l'ordre, {0} {1}… dans un ordre au choix.
   - Les noms des squishies ne se traduisent pas : ce sont des noms propres, les mêmes dans toutes les langues.
   - Pour ajouter une langue : un dictionnaire de plus, et la détection ci-dessous. */
(()=>{
const LS='squishy-lang';
let choix=null;try{choix=localStorage.getItem(LS)}catch(e){}
const app=(navigator.languages&&navigator.languages[0])||navigator.language||'fr';
const LANG=choix=='fr'||choix=='en'?choix:/^fr\b/i.test(app)?'fr':'en';
const vus=new Set,manque=new Set;
const EN=window.SQUISHY_EN||{};
const rend=(s,v)=>{let i=0;return s.replace(/\{(\d*)\}/g,(_,n)=>String(v[n===''?i++:+n]??''))};
const trad=(s,...v)=>{
 if(Array.isArray(s)&&s.raw){const k=s.join('{}');vus.add(k);if(LANG=='fr')return rend(k,v);if(!(k in EN))manque.add(k);return rend(EN[k]??k,v)}
 s=String(s);if(LANG=='fr')return s;vus.add(s);if(s in EN)return EN[s];if(/[a-zà-ÿ]{2}/i.test(s))manque.add(s);return s};
/* textes écrits directement dans la page : traduits une fois au chargement */
const dom=root=>{if(LANG=='fr')return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode.closest('script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;
 while(n=w.nextNode()){const s=n.nodeValue.trim();if(s&&s in EN)n.nodeValue=n.nodeValue.replace(s,EN[s]);else if(s&&/[a-zà-ÿ]{2}/i.test(s))manque.add(s)}
 root.querySelectorAll('[aria-label],[placeholder],[alt],[title]').forEach(e=>['aria-label','placeholder','alt','title'].forEach(a=>{const s=e.getAttribute(a);if(s&&s in EN)e.setAttribute(a,EN[s]);else if(s&&/[a-zà-ÿ]{2}/i.test(s))manque.add(s)}))};
/* recherche discrète : pour les textes dessinés dans les mini-jeux (noms propres compris) */
const si=s=>{s=String(s);if(LANG=='fr')return s;if(s in EN)return EN[s];return s};
const choisir=l=>{try{localStorage.setItem(LS,l)}catch(e){}location.reload()};
document.documentElement.lang=LANG;
window.LANGUE={lang:LANG,trad,si,dom,choisir,vus,manque};window.trad=trad;
})();
