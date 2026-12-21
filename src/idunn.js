<script>
// ===== Iðunn (en test, hors de l'app) : deck annexe de 5 Pommes d'or =====
// Pouvoir : quand Iðunn est jouée, piocher la Pomme du dessus, puis la croquer (effet, puis défausse des Pommes) ou la planter (Brunnakr).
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
const APPLES=[{n:'Apple of Youth',k:'youth',ps:'2/Character'},{n:'Apple of Vigor',k:'vigor',ps:'2/Elite'},{n:'Apple of Renewal',k:'renewal',ps:'1/Planted'},
 {n:'Apple of Wisdom',k:'wisdom',ps:'2/World'},{n:'Apple of Grace',k:'grace',ps:'1/Item'}];
// réglages de l'IA d'Iðunn (modifiables pour les tests)
var IDK={hero:2,eat:1.3,rate:{Character:.3,Elite:.35,World:.35,Item:.45,Planted:.35},ev:{youth:2.6,vigor:3.2,renewal:2.3,wisdom:3,grace:1.6},mill:2.2};
(()=>{
 const isI=p=>!!p.apD;
 const CN=cnt;cnt=function(p,k){if(k=='Planted')return p.apP?p.apP.length:0;if(k=='Eaten')return p.apX?p.apX.length:0;return CN(p,k)};
 const NG=newGame;newGame=function(){const r=NG.apply(this,arguments);S.ps.forEach(p=>{if(p.n=='Idunn'){p.apD=shuf(APPLES.slice());p.apX=[];p.apP=[]}});return r};
 // les décisions anticipées de l'IA ne doivent pas connaître l'ordre des Pommes
 const FG=fog;fog=function(st,p){const r=FG(st,p);st.ps.forEach(q=>{if(q.apD)q.apD=shuf(q.apD)});return r};
 const apDraw=p=>{if(!p.apD.length){p.apD=shuf(p.apX);p.apX=[]}return p.apD.pop()||null};
 // valeur estimée d'une Pomme plantée (projection jusqu'à la fin de partie)
 const plantV=(p,a)=>{const s=a.ps.split('/'),m=+s[0],k=s[1],R=Math.max(0,7-S.rd);let c=cnt(p,k)+(k=='Planted'?1:0);c+=R*(IDK.rate[k]||.3);return m*c};
 const eatV=(p,a)=>{const R=Math.max(0,7-S.rd);let v=IDK.ev[a.k];
  if(a.k=='grace'){const c=p.aside;v=c&&c.t!='God'?Math.min(3,cardCost(p,c))*.8:0}
  if(a.k=='youth'&&!p._pool.length)v=0;
  if(a.k=='renewal'||a.k=='wisdom'||a.k=='youth')v*=R>0?1:.2;
  return v*IDK.eat};
 const best=(p,arr,f)=>arr.reduce((a,b)=>f(b)>f(a)?b:a);
 const cval=(p,c)=>c.t=='God'?6:cv(p,c)+c.cost*.4+Math.max(0,val(p,c.eff));
 const retrieve=(p,pool)=>{if(!pool.length)return null;const c=best(p,pool,c=>cval(p,c));return c};
 function eat(p,a){p._ate=(p._ate||0)+1;
  if(a.k=='youth'){const c=retrieve(p,p._pool);if(c){p.disc.splice(p.disc.indexOf(c),1);p._pool.splice(p._pool.indexOf(c),1);p._back.push(c)}}
  if(a.k=='vigor'){p.atk++;p.h+=1}
  if(a.k=='renewal')p.h+=3;
  if(a.k=='wisdom')p.wis=(p.wis||0)+1;
  if(a.k=='grace')p.grace=(p.grace||0)+3}
 function use(p,a,both){if(!a)return;
  const ev=eatV(p,a),pv=plantV(p,a);
  if(both){eat(p,a);p.apP.push(a);log(p.n+' eats and plants '+a.n);return}
  if(pv>ev){p.apP.push(a);log(p.n+' plants '+a.n)}else{eat(p,a);p.apX.push(a);log(p.n+' eats '+a.n)}}
 const aVal=(p,a)=>Math.max(eatV(p,a),plantV(p,a));
 const RH=resolveHand;resolveHand=function(p){
  if(!isI(p)){p.grace=0;return RH(p)}
  p.grace=0;p.wis=0;p._back=[];p._pool=p.disc.slice();
  const H=p.hand.map(c=>c.eff),has=e=>H.filter(x=>x==e).length,god=H.includes('idunn');
  RH(p);if(p.pend)return;
  if(god)p.h-=2-(IDK.hero||0);
  if(has('tree')){p.h+=1;p.apD=shuf([...p.apD,...p.apX]);p.apX=[]}
  if(has('elli')){p.h+=2;if(!p.apD.length&&p.apX.length){p.apD=shuf(p.apX);p.apX=[]}const t=p.apD[p.apD.length-1];if(t&&aVal(p,t)<IDK.mill){p.apX.push(p.apD.pop());log(p.n+' (Elli) discards '+t.n)}}
  p.h+=has('eski')+has('nut')+has('herbs')+has('return')+has('apdraw');
  let nut=has('nut')>0;
  if(god){if(has('eski')){if(!p.apD.length){p.apD=shuf(p.apX);p.apX=[]}const two=[p.apD.pop(),p.apD.pop()].filter(Boolean);
    if(two.length==2){const k=aVal(p,two[0])>=aVal(p,two[1])?0:1;p.apD.unshift(two[1-k]);use(p,two[k],nut)}else use(p,two[0],nut)}
   else use(p,apDraw(p),nut);nut=false}
  for(let i=0;i<has('apdraw');i++){use(p,apDraw(p),nut);nut=false}
  if(has('return')&&p.apX.length){const a=p.apX.pop();use(p,a,nut);nut=false}
  if(has('herbs')){const pool=[...p.ban,...p._pool];const c=retrieve(p,pool);if(c){if(p.ban.includes(c))p.ban.splice(p.ban.indexOf(c),1);else{p.disc.splice(p.disc.indexOf(c),1);p._pool.splice(p._pool.indexOf(c),1)}p._back.push(c)}}
  p.hand.push(...p._back);p._back=[]};
 const CC=cc;cc=function(p,base,at,type){const r=CC(p,base,at,type);return type=='v'&&p.grace?Math.max(0,r-p.grace):r};
 // Sagesse : piocher 1 carte de plus, puis défausser la moins utile
 const DR=draw;draw=function(p){DR(p);if(p.wis){p.wis=0;const c=drawOne(p);if(c)p.hand.push(c)}};
 const SC=score;score=function(p){const r=SC(p);if(p.apP&&p.apP.length){const x=p.apP.reduce((s,a)=>s+val(p,a.ps),0);r.d+=x;r.t+=x}return r};
})();
</script>
