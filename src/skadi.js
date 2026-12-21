<script>
// ===== Skaði (en test, hors de l'app) : 4 Pièges posés sur les Créatures =====
// Pouvoir : poser 1 Piège sur une Créature du plateau (aucun Héros). Départ : 2 Héros.
// Créature piégée : force −1 pour Skaði seulement (−2 avec le Pit Trap). Si Skaði la bat, le Piège se déclenche (récompense) ;
// si elle quitte le jeu autrement (battue par un autre joueur…), Skaði gagne 1 Héros. Dans tous les cas, le Piège revient dans sa réserve.
// Score Thrymheim : 2 PV par Créature vaincue de force différente.
DK.Skadi={h:2,s:'2/Strengths',c:`Skadi|G||0|||skadi
Thjazi|C|Animal|4|Giant|2/Giant|1/1/Giant
Ullr|C|Warrior|3|Atk|2/Warrior|2
Mountain Hunters|C|Warrior|3|Beast|2/Beast|1/1/Trapped
Snow Skiers|C||2|Unl|3|1/1/Equipment
Sæmingr|C|Glory|2|Glory|2/Glory|2
Bow of Skaði|I|Equipment|3|Elite|2/Elite|Atk
Skis|I|Equipment|1|World|2/World|skis
Thjazi's Eyes|E||2|Character|4|eyes
Skaði's Revenge|E|Warrior|3|Atk|3/Elite|Atk
Loki's Goat Rope|E||2|Undead|3|2
Marriage with Njörd|E||2|World|2/Character|1/1/Character
Return to the Mountains|E||3|Giant|2/Giant|retm`};
const TRAPS={pit:{n:'Pit Trap',r:'+2 Heroes'},snare:{n:'Snare',r:'+1 Attack'},spike:{n:'Spiked Trap',r:'Can be attacked even with a Creature in front of it'},bait:{n:'Bait',r:'+1 Hero, then place another Trap'}};
var SKK={new:2.5,acc:1.5,spike:1,hero:0,cut:1,pit:0,pitcut:2};
var crAdj;
const SKD={};
(()=>{
 const isS=p=>!!p.trS;
 // repérage des Créatures par un numéro donné à la création (on ne modifie jamais une carte pendant la partie)
 const NG=newGame;newGame=function(){const r=NG.apply(this,arguments);let id=0;[...S.cd,...S.rows.flatMap(r=>[...r.L,...r.R])].forEach(c=>{if(c.id==null)c.id=++id});
  S.ps.forEach(p=>{if(p.n=='Skadi'){p.trS=['pit','snare','spike','bait'];p.trB=[]}});return r};
 const onBoard=()=>{const o=[];S.rows.forEach(r=>['L','R'].forEach(s=>r[s].forEach((c,i)=>o.push({c,r,s,i,out:i==r[s].length-1}))));return o};
 const trapsOn=(p,c)=>p.trB?p.trB.filter(t=>t.id==c.id):[];
 const tcut=k=>k=='pit'?SKK.pitcut:SKK.cut;
 crAdj=function(p,c){return isS(p)?trapsOn(p,c).reduce((a,t)=>Math.max(a,tcut(t.k)),0):0};
 const CN=cnt;cnt=function(p,k){if(k=='Strengths')return new Set(p.cr.map(c=>c.cost)).size;if(k=='Trapped')return p.trB?p.trB.length:0;return CN(p,k)};
 // Spiked Trap : la Créature piégée est attaquable même si une autre est devant elle
 const AC=acc;acc=function(p){const o=AC(p);if(isS(p)){p.trB.filter(t=>t.k=='spike').forEach(t=>{const b=onBoard().find(x=>x.c.id==t.id);if(b&&!o.some(x=>x.c===b.c))o.push({c:b.c,r:b.r,s:b.s})})}return o};
 // valeur d'une cible pour Skaði
 function tv(p,b,k){const c=b.c;let v=val(p,c.vp)+(c.e?2:0);if(!p.cr.some(x=>x.cost==c.cost))v+=SKK.new;const cost=Math.max(0,crCost(p,c)-(trapsOn(p,c).length?0:tcut(k)));v-=cost*.6;
  if(k=='spike')v+=b.out?-SKK.spike:SKK.spike;else v+=b.out?SKK.acc:(b.i==b.r[b.s].length-2?0:-2);return v}
 function place(p,pref){if(!p.trS.length)return;const cands=onBoard().filter(b=>!trapsOn(p,b.c).length);if(!cands.length)return;
  let best=null;(pref?[pref]:p.trS).forEach(k=>{if(!p.trS.includes(k))return;cands.forEach(b=>{const v=tv(p,b,k)+(k=='spike'?.3:k=='pit'?.2:0);if(!best||v>best.v)best={v,k,b}})});
  if(!best)return;p.trS=p.trS.filter((x,i)=>i!=p.trS.indexOf(best.k));p.trB=[...p.trB,{k:best.k,id:best.b.c.id}];log(p.n+' places '+TRAPS[best.k].n+' on '+best.b.c.n)}
 SKD.place=place;
 // à chaque Créature retirée du plateau : déclencher ou rendre les Pièges
 function sweep(p,by){if(!isS(p)||!p.trB.length)return;const ids=new Set(onBoard().map(b=>b.c.id));const gone=p.trB.filter(t=>!ids.has(t.id));if(!gone.length)return;
  p.trB=p.trB.filter(t=>ids.has(t.id));
  gone.forEach(t=>{p.trS=[...p.trS,t.k];if(by===p&&p._lastHit==t.id){
    if(t.k=='pit'&&SKK.pit)p.h+=SKK.pit;if(t.k=='snare'){if(p.human&&S.phase=='fight')S.fl++;else p._xa=(p._xa||0)+1}
    if(t.k=='bait'){p.h+=1;place(p)}log(p.n+' springs '+TRAPS[t.k].n)}
   else{p.h+=1;log(p.n+' gets 1 Hero back from '+TRAPS[t.k].n)}})}
 const HT=hit;hit=function(p,o){const id=o&&o.c?o.c.id:null;p._lastHit=id;const r=HT(p,o);S.ps.forEach(q=>sweep(q,p));p._lastHit=null;return r};
 // Snare pour l'IA : combats supplémentaires après son plan
 const AIC=aiCombat;aiCombat=function(p){AIC(p);let g=0;while(p._xa>0&&g++<4){p._xa--;let b=null,bs=0;acc(p).forEach(o=>{const k=crCost(p,o.c);if(k<=p.h){const s=val(p,o.c.vp)+(o.c.e?2:0)-k*.7+(p.trS&&!p.cr.some(x=>x.cost==o.c.cost)?2:0);if(s>bs){bs=s;b=o}}});if(b)hit(p,b)}p._xa=0};
 const RH=resolveHand;resolveHand=function(p){
  if(!isS(p))return RH(p);
  const H=p.hand.map(c=>c.eff),has=e=>H.filter(x=>x==e).length,god=H.includes('skadi');
  RH(p);if(p.pend)return;
  if(god)p.h-=2-SKK.hero;p.h+=has('skis')+has('eyes');
  if(has('retm')&&p.trB.length){const k=p.trB.map(t=>t.k);p.trB=[];p.trS=[...p.trS,...k];k.forEach(x=>place(p,x))}
  if(god)place(p);for(let i=0;i<has('eyes');i++)place(p);
  for(let i=0;i<has('skis');i++){if(!p.trB.length)break;// déplacer le Piège le moins utile vers une meilleure cible
   let w=null;p.trB.forEach(t=>{const b=onBoard().find(x=>x.c.id==t.id);const v=b?tv(p,b,t.k):-9;if(!w||v<w.v)w={t,v}});
   if(w){p.trB=p.trB.filter(t=>t!==w.t);p.trS=[...p.trS,w.t.k];place(p,w.t.k)}}};
})();
</script>
