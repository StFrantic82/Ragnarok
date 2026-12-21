<script>
// ===== Iðunn : deck annexe de 5 Pommes d'or =====
// Pouvoir : +2 Héros, puis piocher la Pomme du dessus et la croquer (effet, puis défausse des Pommes) ou la planter (Brunnakr).
// Score Brunnakr : chaque Pomme plantée rapporte son score en fin de partie.
DK.Idunn={h:4,s:'',c:`Idunn|G||0|||idunn
Ívaldi|C|Equipment|3|Artefact|2/Artefact|1/1/Equipment
Sons of Ívaldi|C|Equipment|4|Equipment&Artefact|4|1/1/Artefact
Elli|C|Destiny|2|Giant|4|elli
Golden Apples|I|Artefact|3|Character|3|apdraw
Eski|I|Artefact|2|Item|3|eski
The Nut|I||2|Unl|3|nut
Apple Tree of Asgard|I||4||2/Planted|tree
Healing Herbs|I||2|Undead|3|herbs
Seeds of Youth|I||1||2|1/1/Planted
The Abduction of Iðunn|E|Animal|3|Beast|3|Atk
The Gods Grow Old|E|Destiny|3|Undead|2/Destiny|1/1/Eaten
Return to Asgard|E||2|World|2/World|return`};
const APPLES=[{n:'Apple of Youth',k:'youth',ps:'2/Character',eat:'Take 1 card from your discard pile into your hand',plant:'2 VP per Character in your Valhalla'},
 {n:'Apple of Vigor',k:'vigor',ps:'2/Elite',eat:'+1 Attack and +1 Hero',plant:'2 VP per Elite Creature defeated'},
 {n:'Apple of Renewal',k:'renewal',ps:'1/Planted',eat:'+3 Heroes',plant:'1 VP per planted Apple (this one included)'},
 {n:'Apple of Wisdom',k:'wisdom',ps:'2/World',eat:'Draw 1 extra card at the end of the round',plant:'2 VP per protected World'},
 {n:'Apple of Grace',k:'grace',ps:'1/Item',eat:'Your card set aside costs 3 less to send to Valhalla',plant:'1 VP per Item in your Valhalla'}];
// réglages de l'IA d'Iðunn (validés au simulateur le 21 décembre)
var IDK={hero:2,eat:1.3,rate:{Character:.3,Elite:.35,World:.35,Item:.45,Planted:.35},ev:{youth:2.6,vigor:3.2,renewal:2.3,wisdom:3,grace:1.6},mill:2.2};
const IDN={};
(()=>{
 const isI=p=>!!p.apD;
 const CN=cnt;cnt=function(p,k){if(k=='Planted')return p.apP?p.apP.length:0;if(k=='Eaten')return p.apX?p.apX.length:0;return CN(p,k)};
 const NG=newGame;newGame=function(){const r=NG.apply(this,arguments);S.ps.forEach(p=>{if(p.n=='Idunn'){p.apD=shuf(APPLES.map(a=>a.k));p.apX=[];p.apP=[]}});return r};
 // les décisions anticipées de l'IA ne doivent pas connaître l'ordre des Pommes
 const FG=fog;fog=function(st,p){const r=FG(st,p);st.ps.forEach(q=>{if(q.apD)q.apD=shuf(q.apD)});return r};
 const A=k=>APPLES.find(a=>a.k==k);IDN.A=A;
 const refill=p=>{if(!p.apD.length&&p.apX.length){p.apD=shuf(p.apX);p.apX=[];log(p.n+' reshuffles the Golden Apples')}};
 const apDraw=p=>{refill(p);return p.apD.pop()||null};
 // valeur estimée d'une Pomme plantée (projection jusqu'à la fin de partie) et d'une Pomme croquée
 const plantV=(p,k)=>{const a=A(k),s=a.ps.split('/'),m=+s[0],key=s[1],R=Math.max(0,7-S.rd);let c=cnt(p,key)+(key=='Planted'?1:0);c+=R*(IDK.rate[key]||.3);return m*c};
 const eatV=(p,k)=>{const R=Math.max(0,7-S.rd);let v=IDK.ev[k];
  if(k=='grace'){const c=p.aside;v=c&&c.t!='God'?Math.min(3,cardCost(p,c))*.8:0}
  if(k=='youth'&&!(p._pool||[]).length)v=0;
  if(k=='renewal'||k=='wisdom'||k=='youth')v*=R>0?1:.2;
  return v*IDK.eat};
 const aVal=(p,k)=>Math.max(eatV(p,k),plantV(p,k));
 const cval=(p,c)=>c.t=='God'?6:cv(p,c)+c.cost*.4+Math.max(0,val(p,c.eff));
 const bestCard=(p,pool)=>pool.length?pool.reduce((a,b)=>cval(p,b)>cval(p,a)?b:a):null;
 // --- actions (communes à l'IA et au joueur) ---
 function take(p,c){if(!c)return;const b=p.ban.indexOf(c);if(b>=0)p.ban.splice(b,1);else{const d=p.disc.indexOf(c);if(d>=0)p.disc.splice(d,1)}const i=p._pool.indexOf(c);if(i>=0)p._pool.splice(i,1);p._back.push(c);log(p.n+' takes '+c.n+' back into hand')}
 function eat(p,k){
  if(k=='youth'){if(p._ui)p.idq.unshift({t:'youth'});else take(p,bestCard(p,p._pool))}
  if(k=='vigor'){p.atk++;p.h+=1}
  if(k=='renewal')p.h+=3;
  if(k=='wisdom')p.wis=(p.wis||0)+1;
  if(k=='grace')p.grace=(p.grace||0)+3}
 function use(p,k,mode){if(!k)return;
  if(mode=='both'){eat(p,k);p.apP.push(k);log(p.n+' eats and plants '+A(k).n);return}
  if(mode=='plant'){p.apP.push(k);log(p.n+' plants '+A(k).n)}else{eat(p,k);p.apX.push(k);log(p.n+' eats '+A(k).n)}}
 const aiMode=(p,k,nut)=>nut?'both':plantV(p,k)>eatV(p,k)?'plant':'eat';
 const RH=resolveHand;resolveHand=function(p){
  if(!isI(p)){p.grace=0;return RH(p)}
  p.grace=0;p.wis=0;p._back=[];p._pool=p.disc.slice();p.idq=[];
  const H=p.hand.map(c=>c.eff),has=e=>H.filter(x=>x==e).length,god=H.includes('idunn');
  RH(p);if(p.pend)return;
  if(god)p.h-=2-(IDK.hero||0);
  p.h+=has('eski')+has('nut')+has('herbs')+has('return')+has('apdraw');
  if(has('tree')){p.h+=1;p.apD=shuf([...p.apD,...p.apX]);p.apX=[];log(p.n+' (Apple Tree) reshuffles the Golden Apples')}
  if(has('elli'))p.h+=2;
  // étapes à résoudre dans l'ordre
  const q=[];if(has('elli'))q.push({t:'elli'});if(god)q.push({t:has('eski')?'eski':'draw'});
  for(let i=0;i<has('apdraw');i++)q.push({t:'draw'});if(has('return'))q.push({t:'return'});if(has('herbs'))q.push({t:'herbs'});
  p._nut=has('nut')>0;
  if(p.human&&!S.mp&&!S.spect&&typeof document!='undefined'){p.idq=q;p._ui=1;return}
  p._ui=0;
  q.forEach(s=>{
   if(s.t=='elli'){refill(p);const t=p.apD[p.apD.length-1];if(t&&aVal(p,t)<IDK.mill){p.apX.push(p.apD.pop());log(p.n+' (Elli) discards '+A(t).n)}}
   if(s.t=='draw'||s.t=='eski'){let k;if(s.t=='eski'){refill(p);const two=[p.apD.pop(),p.apD.pop()].filter(Boolean);if(two.length==2){const j=aVal(p,two[0])>=aVal(p,two[1])?0:1;p.apD.unshift(two[1-j]);k=two[j]}else k=two[0]||apDraw(p)}else k=apDraw(p);
    if(k){use(p,k,aiMode(p,k,p._nut));p._nut=false}}
   if(s.t=='return'&&p.apX.length){const k=p.apX.pop();use(p,k,aiMode(p,k,p._nut));p._nut=false}
   if(s.t=='herbs')take(p,bestCard(p,[...p.ban,...p._pool]))});
  p.hand.push(...p._back);p._back=[]};
 const CC=cc;cc=function(p,base,at,type){const r=CC(p,base,at,type);return type=='v'&&p.grace?Math.max(0,r-p.grace):r};
 // Sagesse : piocher 1 carte de plus en fin de manche
 const DR=draw;draw=function(p){DR(p);if(p.wis){p.wis=0;const c=drawOne(p);if(c)p.hand.push(c)}};
 const SC=score;score=function(p){const r=SC(p);if(p.apP&&p.apP.length){const x=p.apP.reduce((s,k)=>s+val(p,A(k).ps),0);r.d+=x;r.t+=x}return r};
 // --- joueur humain : une étape à la fois (phase 'idunn') ---
 const PR=pickResolve;pickResolve=function(){PR.apply(this,arguments);const me=S.ps[0];if(me&&me._ui){S.phase='idunn';idNext()}};
 function idNext(){const p=S.ps[0];S.idc=null;
  while(p.idq.length){const s=p.idq.shift();
   if(s.t=='elli'){refill(p);const t=p.apD[p.apD.length-1];if(t){S.idc={t:'elli',k:t};return}}
   if(s.t=='draw'){const k=apDraw(p);if(k){if(p._nut){use(p,k,'both');p._nut=false;continue}S.idc={t:'apple',k};return}}
   if(s.t=='eski'){refill(p);const two=[p.apD.pop(),p.apD.pop()].filter(Boolean);if(two.length==2){S.idc={t:'eski',two};return}const k=two[0]||apDraw(p);if(k){if(p._nut){use(p,k,'both');p._nut=false;continue}S.idc={t:'apple',k};return}}
   if(s.t=='return'&&p.apX.length){const k=p.apX.pop();if(p._nut){use(p,k,'both');p._nut=false;continue}S.idc={t:'apple',k,ret:1};return}
   if(s.t=='herbs'&&(p.ban.length||p._pool.length)){S.idc={t:'herbs'};return}
   if(s.t=='youth'&&p._pool.length){S.idc={t:'youth'};return}}
  p.hand.push(...p._back);p._back=[];p._ui=0;S.phase='place'}
 IDN.choose=function(mode){const p=S.ps[0],c=S.idc;if(S.phase!='idunn'||!c)return;
  if(c.t=='elli'){if(mode=='discard'){p.apX.push(p.apD.pop());log(p.n+' (Elli) discards '+A(c.k).n)}return idNext()}
  if(c.t=='apple'){use(p,c.k,mode);return idNext()}};
 IDN.eski=function(j){const p=S.ps[0],c=S.idc;if(S.phase!='idunn'||!c||c.t!='eski')return;p.apD.unshift(c.two[1-j]);const k=c.two[j];
  if(p._nut){use(p,k,'both');p._nut=false;return idNext()}S.idc={t:'apple',k}};
 IDN.pool=p=>S.idc&&S.idc.t=='herbs'?[...p.ban,...p._pool]:p._pool;
 IDN.pick=function(j){const p=S.ps[0],c=S.idc;if(S.phase!='idunn'||!c)return;const pool=IDN.pool(p);if(j>=0&&pool[j])take(p,pool[j]);idNext()};
})();
</script>
