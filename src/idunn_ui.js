<script>
// ===== Iðunn : interface (visuels provisoires, choix des Pommes, état des Pommes) =====
(()=>{
 const T=(en,fr,it)=>typeof LANG!='undefined'&&LANG=='fr'?fr:(typeof LANG!='undefined'&&LANG=='it')?(it||(typeof itT=='function'?itT(en):en)):en;
 const X=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 // découpe un texte en lignes d'environ n caractères
 const wrap=(t,n)=>{const w=t.split(' '),L=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>n&&l){L.push(l);l=x}else l=(l+' '+x).trim()});if(l)L.push(l);return L};
 const lines=(L,x,y,fs,lh,attr)=>L.map((l,i)=>`<text x="${x}" y="${y+i*lh}" font-size="${fs}" ${attr||''}>${X(l)}</text>`).join('');
 const uri=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 const apple=(cx,cy,r,col)=>`<g><path d="M${cx},${cy-r*.55} C${cx-r*1.15},${cy-r*1.25} ${cx-r*1.35},${cy+r*.55} ${cx-r*.35},${cy+r*.95} C${cx-r*.1},${cy+r*1.05} ${cx+r*.1},${cy+r*1.05} ${cx+r*.35},${cy+r*.95} C${cx+r*1.35},${cy+r*.55} ${cx+r*1.15},${cy-r*1.25} ${cx},${cy-r*.55}Z" fill="${col||'#e0a91c'}" stroke="#7a5a0c" stroke-width="${r*.06}"/><path d="M${cx},${cy-r*.5} q${r*.05},-${r*.45} ${r*.25},-${r*.55}" stroke="#5a3d12" stroke-width="${r*.09}" fill="none" stroke-linecap="round"/><path d="M${cx+r*.08},${cy-r*.75} q${r*.45},-${r*.35} ${r*.7},${r*.02} q-${r*.4},${r*.3} -${r*.7},-${r*.02}Z" fill="#4c8a2e"/><ellipse cx="${cx-r*.45}" cy="${cy-r*.05}" rx="${r*.14}" ry="${r*.28}" fill="#fff6c8" opacity=".55"/></g>`;
 const TCOL={C:'#2f6db5',I:'#c9a227',E:'#c0392b',G:'#6d3f8f'};
 const TN={C:'Character',I:'Item',E:'Event',G:'Goddess'};
 const TXT={'Idunn':['','+2 Heroes. Then draw the top Golden Apple: eat it (apply its effect) or plant it on Brunnakr.'],
  'Ívaldi':['2 VP per Artefact','+1 Hero, +1 per Equipment'],'Sons of Ívaldi':['4 VP','+1 Hero, +1 per Artefact'],
  'Elli':['4 VP','+2 Heroes. Look at the top Golden Apple: you may discard it.'],'Golden Apples':['3 VP','+1 Hero. Draw 1 more Golden Apple.'],
  'Eski':['3 VP','+1 Hero. When you draw your Golden Apple this turn, look at the top 2: use 1, put the other at the bottom.'],
  'The Nut':['3 VP','+1 Hero. This turn, your Golden Apple is eaten and planted.'],
  'Apple Tree of Asgard':['2 VP per planted Apple','+1 Hero. Shuffle the Golden Apple discard pile back into their deck.'],
  'Healing Herbs':['3 VP','+1 Hero. Take 1 banished card or 1 card from your discard pile into your hand.'],
  'Seeds of Youth':['2 VP','+1 Hero, +1 per planted Apple.'],'The Abduction of Iðunn':['3 VP','+1 Attack'],
  'The Gods Grow Old':['2 VP per Destiny','+1 Hero, +1 per Apple in the Golden Apple discard pile.'],
  'Return to Asgard':['2 VP per World','+1 Hero. Take back the last discarded Golden Apple: eat it or plant it.']};
 const BN={Equipment:'Equipment',Artefact:'Artefact',Giant:'Giant',Character:'Character',Item:'Item',Unl:'Unlock',Undead:'Undead',Beast:'Beast',World:'World'};
 function cardSvg(r){const [n,t,tag,cost,bon,vp,eff]=r,col=TCOL[t],tx=TXT[n]||['',''],god=t=='G';
  const bonT=bon?(bon=='Unl'?'Valhalla: Unlock':'Valhalla: −1 '+bon.split('&').map(b=>BN[b]||b).join(', −1 ')):'';
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="435" viewBox="0 0 280 435" font-family="Georgia,serif">
<rect width="280" height="435" rx="14" fill="#f6ecd2"/><rect x="5" y="5" width="270" height="425" rx="11" fill="none" stroke="${col}" stroke-width="6"/>
<rect x="5" y="5" width="270" height="46" rx="11" fill="${col}"/>
<text x="140" y="35" font-size="${n.length>18?15:21}" text-anchor="middle" fill="#fff" font-weight="700">${X(god?'Iðunn':n)}</text>
${god?'':`<circle cx="34" cy="78" r="21" fill="#fff" stroke="${col}" stroke-width="4"/><text x="34" y="86" font-size="23" font-weight="700" text-anchor="middle" fill="#222">${cost}</text>`}
<text x="${god?140:262}" y="78" font-size="13" text-anchor="${god?'middle':'end'}" fill="#5b4a2c" font-style="italic">${god?'Goddess of Youth':TN[t]+(tag?' · '+tag:'')}</text>
<rect x="30" y="98" width="220" height="${god?150:120}" rx="8" fill="#e9dcb8" stroke="#bfa877"/>
${apple(140,god?168:155,god?48:38)}
<text x="140" y="${god?240:210}" font-size="10" text-anchor="middle" fill="#8a7650">provisional art</text>
${bonT?`<text x="140" y="${god?268:240}" font-size="14" text-anchor="middle" fill="#3b2f19" font-weight="700">${X(bonT)}</text>`:''}
${tx[0]?`<rect x="${tx[0].length>10?36:70}" y="252" width="${tx[0].length>10?208:140}" height="28" rx="14" fill="#fff3c2" stroke="#c9a227"/><text x="140" y="271" font-size="15" font-weight="700" text-anchor="middle" fill="#5a4210">${X(tx[0])}</text>`:''}
<rect x="18" y="${god?285:292}" width="244" height="${god?128:122}" rx="8" fill="#fffaf0" stroke="${col}" stroke-opacity=".5"/>
${lines(wrap(tx[1],25),140,god?310:318,16,20,'text-anchor="middle" fill="#2a2118"')}
</svg>`)}
 function scoreSvg(){return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="231" viewBox="0 0 360 231" font-family="Georgia,serif">
<rect width="360" height="231" rx="12" fill="#f6ecd2"/><rect x="4" y="4" width="352" height="223" rx="10" fill="none" stroke="#6d3f8f" stroke-width="5"/>
<text x="20" y="36" font-size="22" font-weight="700" fill="#3b2a52">Iðunn</text><text x="340" y="36" font-size="15" text-anchor="end" font-style="italic" fill="#3b2a52">Goddess of Youth</text>
<rect x="20" y="50" width="120" height="120" rx="8" fill="#e9dcb8" stroke="#bfa877"/>${apple(80,110,40)}
<text x="250" y="72" font-size="17" font-weight="700" text-anchor="middle" fill="#2a2118">Brunnakr</text>
${lines(wrap('Score your planted Golden Apples',22),250,100,14,18,'text-anchor="middle" fill="#2a2118"')}
<text x="250" y="150" font-size="12" text-anchor="middle" fill="#5b4a2c">+ 5 Golden Apples deck</text>
<text x="20" y="205" font-size="15" fill="#2a2118"><tspan fill="#2f6db5" font-weight="700">3</tspan> · <tspan fill="#a98710" font-weight="700">6</tspan> · <tspan fill="#c0392b" font-weight="700">3</tspan>   Start: 4 Heroes</text>
</svg>`)}
 function appleSvg(a){return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="340" viewBox="0 0 240 340" font-family="Georgia,serif">
<rect width="240" height="340" rx="14" fill="#fbf2cf"/><rect x="5" y="5" width="230" height="330" rx="11" fill="none" stroke="#c9a227" stroke-width="5"/>
${lines(wrap(a.n,18),120,34,19,22,'text-anchor="middle" fill="#5a4210" font-weight="700"')}
${apple(120,92,34)}
<rect x="14" y="138" width="212" height="88" rx="8" fill="#fff" stroke="#c0392b"/><text x="24" y="158" font-size="13" font-weight="700" fill="#c0392b">EAT</text>
${lines(wrap(a.eat,25),120,180,13.5,17,'text-anchor="middle" fill="#2a2118"')}
<rect x="14" y="234" width="212" height="88" rx="8" fill="#eef6e6" stroke="#4c8a2e"/><text x="24" y="254" font-size="13" font-weight="700" fill="#4c8a2e">PLANT (end of game)</text>
${lines(wrap(a.plant,25),120,276,13.5,17,'text-anchor="middle" fill="#2a2118"')}
</svg>`)}
 const APBACK=uri(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="340" viewBox="0 0 240 340"><rect width="240" height="340" rx="14" fill="#6b4d0f"/><rect x="10" y="10" width="220" height="320" rx="10" fill="none" stroke="#e7c35a" stroke-width="4"/>${apple(120,170,60,'#e7b928')}</svg>`);
 const AFR={youth:['Reprends en main 1 carte de ta défausse','2 PV par Personnage au Valhalla'],vigor:['+1 Attaque et +1 Héros','2 PV par Élite vaincue'],renewal:['+3 Héros','1 PV par Pomme plantée (celle-ci comprise)'],wisdom:['Pioche 1 carte de plus en fin de manche','2 PV par Monde protégé'],grace:['Ta carte mise de côté coûte 3 de moins pour le Valhalla','1 PV par Objet au Valhalla']};
 const AIT={youth:['Riprendi in mano 1 carta dei tuoi scarti','2 PV per Personaggio nel Valhalla'],vigor:['+1 Attacco e +1 Eroe','2 PV per Élite sconfitta'],renewal:['+3 Eroi','1 PV per Mela piantata (questa compresa)'],wisdom:['Pesca 1 carta in più a fine round','2 PV per Mondo protetto'],grace:['La carta messa da parte costa 3 in meno per il Valhalla','1 PV per Oggetto nel Valhalla']};
 const AT=(k,j)=>T(IDN.A(k)[j?'plant':'eat'],AFR[k][j],AIT[k][j]);
 const APIMG={};APPLES.forEach(a=>APIMG[a.k]=appleSvg(a));
 try{DK.Idunn.c.split('\n').forEach(l=>{const r=l.split('|');IMG['Idunn|'+r[0]]=cardSvg(r)});IMG['Idunn|S']=scoreSvg()}catch(e){}
 const apI=(k,w)=>`<img class=simz src="${APIMG[k]}" width=${w||120} title="${X(IDN.A(k).n)}" style="border-radius:8px;vertical-align:middle;box-shadow:0 1px 4px #0005">`;
 IDN.img=apI;IDN.back=APBACK;
 // état des Pommes d'un joueur
 function status(p){if(!p.apD)return'';return`<div style="margin-top:4px;font-size:13px;display:flex;flex-wrap:wrap;align-items:center;gap:6px"><b>🍎 ${T('Golden Apples','Pommes d’or','Mele d’oro')}</b>
  <span title="${T('Apples left in the deck','Pommes restant dans le deck','Mele rimaste nel mazzo')}"><img src="${APBACK}" width=18 style="vertical-align:middle;border-radius:3px"> ${p.apD.length}</span>
  <span>· ${T('eaten (discard)','croquées (défausse)','mangiate (scarti)')} ${p.apX.length}</span>
  <span>· ${T('planted on Brunnakr','plantées sur Brunnakr','piantate su Brunnakr')} ${p.apP.length}${p.apP.length?' :':''}</span>${p.apP.map(k=>`<span title="${X(IDN.A(k).n)} — ${X(AT(k,1))} = ${val(p,IDN.A(k).ps)} ${T('VP','PV','PV')}" style="display:inline-flex;align-items:center;gap:3px">${apI(k,34)}<b>${val(p,IDN.A(k).ps)}</b></span>`).join('')}</div>`}
 // panneau de choix
 function panel(){const p=S.ps[0],c=S.idc;if(!c)return'';let h=`<div class="p odn notr" style="border:2px solid #c9a227;background:rgba(201,162,39,.10)"><p style="margin-top:0"><b>🍎 Iðunn</b> — `;
  const nut=p._nut?` <span class=m>(${T('The Nut: this Apple will be eaten and planted','The Nut : cette Pomme sera croquée et plantée','The Nut: questa Mela sarà mangiata e piantata')})</span>`:'';
  if(c.t=='elli')h+=T('Elli: here is the top Golden Apple. Discard it, or leave it on top of the deck?','Elli : voici la Pomme du dessus. La défausser, ou la laisser sur le deck ?','Elli: ecco la Mela in cima. Scartarla o lasciarla sul mazzo?')+`</p><div class=row style="align-items:center">${apI(c.k,150)}<button onclick="IDN.choose('discard');R()">${T('Discard it','La défausser','Scartarla')}</button><button onclick="IDN.choose('keep');R()">${T('Leave it on top','La laisser','Lasciarla')}</button></div>`;
  if(c.t=='eski')h+=T('Eski: choose the Golden Apple you use. The other goes to the bottom of the deck.','Eski : choisis la Pomme que tu utilises. L’autre va sous le deck.','Eski: scegli la Mela che usi. L’altra va in fondo al mazzo.')+nut+`</p><div class=row>${c.two.map((k,j)=>`<span class=clk onclick="IDN.eski(${j});R()">${apI(k,150)}</span>`).join('')}</div>`;
  if(c.t=='apple'){const a=IDN.A(c.k),pv=val(p,a.ps);h+=(c.ret?T('Return to Asgard: you take back this Golden Apple.','Return to Asgard : tu reprends cette Pomme.','Return to Asgard: riprendi questa Mela.'):T('You draw this Golden Apple. Eat it now, or plant it on Brunnakr for the end of the game?','Tu pioches cette Pomme d’or. La croquer maintenant, ou la planter sur Brunnakr pour la fin de partie ?','Peschi questa Mela d’oro. Mangiarla ora o piantarla su Brunnakr per la fine della partita?'))+`</p>
   <div class=row style="align-items:center;gap:12px">${apI(c.k,170)}<div style="display:flex;flex-direction:column;gap:8px;max-width:360px">
   <button onclick="IDN.choose('eat');R()" style="background:#c0392b;text-align:left">🍏 ${T('Eat','Croquer','Mangiare')} : ${X(AT(c.k,0))}</button>
   <button onclick="IDN.choose('plant');R()" style="background:#4c8a2e;text-align:left">🌱 ${T('Plant','Planter','Piantare')} : ${X(AT(c.k,1))} <span style="opacity:.85">(${T('now','maintenant','ora')} ${pv} ${T('VP','PV','PV')})</span></button></div></div>`}
  if(c.t=='herbs'||c.t=='youth'){const pool=IDN.pool(p);h+=(c.t=='herbs'?T('Healing Herbs: take 1 banished card or 1 card from your discard pile into your hand.','Healing Herbs : reprends en main 1 carte bannie ou 1 carte de ta défausse.','Healing Herbs: riprendi in mano 1 carta bandita o 1 carta dei tuoi scarti.'):T('Apple of Youth: take 1 card from your discard pile into your hand.','Apple of Youth : reprends en main 1 carte de ta défausse.','Apple of Youth: riprendi in mano 1 carta dei tuoi scarti.'))+` <span class=m>(${T('cards played this round are not available','les cartes jouées ce tour-ci ne sont pas disponibles','le carte giocate in questo round non sono disponibili')})</span></p><div class=row>`+pool.map((x,j)=>`<span class=clk onclick="IDN.pick(${j});R()" style="display:inline-block;position:relative">${ch(x)}${p.ban.includes(x)?`<span style="position:absolute;top:6px;left:6px;background:#333;color:#fff;font:700 11px system-ui;padding:2px 6px;border-radius:8px">${T('banished','bannie','bandita')}</span>`:''}</span>`).join('')+`</div><button onclick="IDN.pick(-1);R()" style="background:var(--mu)">${T('Take nothing','Ne rien reprendre','Non riprendere nulla')}</button>`}
  return h+`<p class=m style="margin-bottom:0">${status(p)}</p></div>`}
 const R0=R;R=function(){R0();const Ap=document.getElementById('app');if(!S||!Ap)return;
  if(S.phase=='idunn'&&!S.spect){const lg=Ap.querySelector('.log');if(lg)lg.insertAdjacentHTML('beforebegin',panel())}
  S.ps.forEach((p,i)=>{if(!p.apD)return;
   if(i==0&&!S.spect){const sd=Ap.querySelector('.side');if(sd){const box=document.createElement('div');box.innerHTML=status(p);sd.insertBefore(box,sd.children[3]||null);return}}
   const pn=[...Ap.querySelectorAll('.p:not(.fw):not(.odn):not(.lkp)')].find(e=>{const b=e.querySelector('b');return b&&b.textContent.trim().startsWith(p.n)});if(pn)pn.insertAdjacentHTML('beforeend',status(p))})};
 // fiche du dieu, surnom, règles
 try{GODNICK.Idunn='Goddess of Youth'}catch(e){}
 try{FR_EXACT['Goddess of Youth']='Déesse de la Jeunesse';if(typeof IT_EXACT!='undefined')IT_EXACT['Goddess of Youth']='Dea della Giovinezza'}catch(e){}
 try{GODINFO.Idunn={
  en:['Golden Apples','Played, she gives +2 Heroes, then you draw the top card of her Golden Apples deck (5 cards): eat it (apply its effect, then discard it) or plant it on Brunnakr. When the deck is empty, shuffle its discard pile.','Each planted Golden Apple scores its own condition at the end of the game (Characters, Elites, planted Apples, Worlds or Items).','Plant the Apples whose condition fits your game, and eat the others for their effects. Golden Apples, Eski and Return to Asgard let you draw or pick the Apple you need.'],
  fr:['Pommes d’or','Jouée, elle donne +2 Héros, puis tu pioches la carte du dessus de son deck de Pommes d’or (5 cartes) : la croquer (appliquer son effet, puis la défausser) ou la planter sur Brunnakr. Quand le deck est vide, mélange sa défausse.','Chaque Pomme d’or plantée rapporte selon sa condition en fin de partie (Personnages, Élites, Pommes plantées, Mondes ou Objets).','Plante les Pommes dont la condition colle à ta partie, et croque les autres pour leurs effets. Golden Apples, Eski et Return to Asgard te font piocher ou choisir la Pomme qu’il te faut.'],
  it:['Mele d’oro','Giocata, dà +2 Eroi, poi peschi la carta in cima al suo mazzo di Mele d’oro (5 carte): mangiarla (applicare il suo effetto, poi scartarla) o piantarla su Brunnakr. Quando il mazzo è vuoto, mescola i suoi scarti.','Ogni Mela d’oro piantata dà punti secondo la sua condizione a fine partita (Personaggi, Élite, Mele piantate, Mondi od Oggetti).','Pianta le Mele la cui condizione si adatta alla tua partita e mangia le altre per i loro effetti. Golden Apples, Eski e Return to Asgard ti fanno pescare o scegliere la Mela che ti serve.']}}catch(e){}
})();
</script>
