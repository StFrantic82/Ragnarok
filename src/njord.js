<script>
// ===== Njörd (en test, hors de l'app) : les Marées =====
// Pouvoir : +2 Héros (comme les autres dieux), puis déplacer 1 Créature d'un côté à l'autre du Monde, dans la même rangée.
// Un côté vidé libère le Monde (comme après un combat). Score Nóatún : 4 PV par paire Monde protégé + Créature Élite vaincue.
DK.Njord={h:3,s:'4/WorldElite',c:`Njord|G||0|||njord
Nerthus|C||3|World|2/World|1/1/World
Hœnir|C|Glory|2|Glory|3|2
The Sailors|C|Warrior|3|Atk|2/Warrior|1/1/Warrior
The Fishermen|C|Animal|2|Beast|2/Animal|1/1/Beast
Fisherman's Net|I|Equipment|2|Beast|3|tide
Wind Sail|I||1|Unl|2|tide
Amber Treasure|I|Artefact|4||2/Artefact|2
Seagull Feather|I|Animal|1|World|2|1/1/Animal
Longship|I|Warrior|3|Elite|2/Elite|Atk
The Vanir Hostages|E||2|Character|2/Character|1/1/Character
Chosen by the Feet|E||2|Undead|4|2
Calming the Waves|E||3|World|2/World|calm`};
var NJK={free:1,deny:.4,reveal:.5};
const NJD={};
(()=>{
 const isN=p=>p.n=='Njord';
 const CN=cnt;cnt=function(p,k){if(k=='WorldElite')return Math.min(p.ws.length,CN(p,'Elite'));return CN(p,k)};
 // Calming the Waves : protéger un Monde coûte 2 de moins ce tour-ci
 const CC=cc;cc=function(p,base,at,type){const r=CC(p,base,at,type);return type=='w'&&p.calm?Math.max(0,r-p.calm):r};
 function move(p,r,s){const o=s=='L'?'R':'L',c=r[s].pop();r[o].push(c);log(p.n+' moves '+c.n+' to the other side of '+(r.w?r.w.n:'the row'));
  if(r.w&&!r[s].length){S.free.push(r.w);log(r.w.n+' is freed');r.w=S.ws.pop()||null;refill(r)}}
 NJD.move=move;
 const cval=(p,c)=>val(p,c.vp)+(c.e?2:0)-crCost(p,c)*.7;
 // choix de la Marée : libérer un Monde que Njörd peut protéger, ou découvrir une Créature intéressante
 function bestTide(p){let best={v:0};const later=S.ps.length>1;
  S.rows.forEach(r=>['L','R'].forEach(s=>{if(!r.w||!r[s].length)return;let v=0;
   if(r[s].length==1){const w=r.w,k=wCost(p,w),pairs=CN(p,'Elite')>p.ws.length?4:0;v=k<=p.h?(w.vp+pairs)*NJK.free:-w.vp*NJK.deny}
   else{const out=r[s][r[s].length-1],inn=r[s][r[s].length-2];v=(cval(p,inn)-cval(p,out))*NJK.reveal}
   if(v>best.v)best={v,r,s}}));return best.r?best:null}
 function tide(p){const b=bestTide(p);if(b)move(p,b.r,b.s)}
 NJD.tide=tide;
 const RH=resolveHand;resolveHand=function(p){
  if(!isN(p)){p.calm=0;return RH(p)}
  p.calm=0;const H=p.hand.map(c=>c.eff),has=e=>H.filter(x=>x==e).length,god=H.includes('njord');
  RH(p);if(p.pend)return;
  p.h+=has('tide');if(has('calm'))p.calm=2;
  const n=(god?1:0)+has('tide');for(let i=0;i<n;i++)tide(p)};
})();
</script>
