<script>
// ===== Simulateur de parties IA contre IA + statistiques et matchups =====
// Compteurs de fin de partie relevés pour les statistiques détaillées (mêmes clés que cnt())
const SIMK=['Character','Item','Event','Banished','Giant','Beast','Undead','Elite','World','Animal','Artefact','Destiny','Equipment','Glory','Warrior'];
const SIM={mode:'random',n:100,np:3,per:20,loki:false,run:false,done:0,total:0,t0:0,res:null,mx:null,last:null};
const simFr=()=>typeof LANG!='undefined'&&LANG=='fr';
const ST=(en,fr)=>simFr()?fr:(typeof LANG!='undefined'&&LANG=='it'&&typeof itT=='function')?itT(en):en;
function simOne(gods,np){ // gods: [g0,g1] pour un matchup, ou null pour des dieux au hasard
 const saveR=R,saveS=S,saveL=LOKI_ON;let out=null;R=function(){};LOKI_ON=SIM.loki;
 try{
  if(gods){const keep={};Object.keys(DK).forEach(k=>{if(!gods.includes(k)){keep[k]=DK[k];delete DK[k]}});try{newGame(gods[0],1)}finally{Object.assign(DK,keep)}}
  else{const ks=Object.keys(DK);newGame(ks[Math.random()*ks.length|0],np-1)}
  S.spect=true;S.simu=true;S.ps.forEach(p=>{p.human=false;autoFsetup(p)});
  let k=0;while(S.phase!='end'&&k++<30)pick(-1);
  const r=S.ps.map(p=>{const s=score(p),K={};SIMK.forEach(k=>{try{K[k]=cnt(p,k)}catch(e){K[k]=0}});
   return{n:p.n,t:s.t,sa:s.a,sb:s.b,sw:s.w,sd:s.d,sl:s.l||0,h:p.h,gain:p.h-(p.h0||0)+(p.spent||0),cr:p.cr.length,ws:p.ws.length,v:p.v.filter(c=>!(typeof isTmp=='function'&&isTmp(p,c))).length,lk:(p.lk||[]).length,mull:!!p.mull,mr:((S.ev||[]).find(e=>e.a=='mulligan'&&e.p==p.n)||{}).rd||0,K,
    V:p.v.filter(c=>!(typeof isTmp=='function'&&isTmp(p,c))).map(c=>c.n),B:(p.ban||[]).map(c=>c.n),CR:p.cr.map(c=>c.n+'|'+c.vp+'|'+(c.sub||'')),WS:p.ws.map(w=>w.n),LK:(p.lk||[]).map(c=>c.n)}});
  const ord=[...r].sort((a,b)=>b.t-a.t||b.h-a.h);out={r,win:S.lokiWin?null:ord[0].n,loki:!!S.lokiWin,lk:!!S.lk,top:ord[0].t,margin:ord[0].t-(ord[1]?ord[1].t:0),tie:!!(ord[1]&&ord[1].t==ord[0].t)};
 }catch(e){out={err:String(e)}}finally{S=saveS;R=saveR;LOKI_ON=saveL}
 return out}
function simStart(){if(SIM.run)return;SIM.run=true;SIM.done=0;SIM.t0=Date.now();SIM.err=0;SIM.D={games:0,lw:0,top:0,margin:0,ties:0,g:{},cr:{},wd:{},lk:{}};
 const gods=Object.keys(DK);let jobs=[];
 if(SIM.mode=='random'){for(let i=0;i<SIM.n;i++)jobs.push(null);SIM.res={};SIM.lokiWins=0;SIM.games=0}
 else{SIM.mx={};gods.forEach(a=>{SIM.mx[a]={};gods.forEach(b=>SIM.mx[a][b]={w:0,n:0,vp:0})});
  for(let i=0;i<gods.length;i++)for(let j=i+1;j<gods.length;j++)for(let k=0;k<SIM.per;k++)jobs.push(k%2?[gods[j],gods[i]]:[gods[i],gods[j]])}
 SIM.total=jobs.length;SIM.mode0=SIM.mode;SIM.np0=SIM.np;SIM.loki0=SIM.loki;R();
 const step=()=>{if(!SIM.run)return;const t=Date.now();
  while(jobs.length&&Date.now()-t<120){const j=jobs.shift(),o=simOne(j,SIM.np);SIM.done++;if(!o||o.err){SIM.err++;continue}simAdd(o,j)}
  simProgress();if(jobs.length)setTimeout(step,0);else{SIM.run=false;R()}};
 setTimeout(step,30)}
function simStop(){SIM.run=false;R()}
function simAdd(o,j){simDet(o);
 if(!j){SIM.games++;if(o.loki)SIM.lokiWins++;
  o.r.forEach(p=>{const x=SIM.res[p.n]=SIM.res[p.n]||{n:0,w:0,t:0,mn:1e9,mx:-1e9,gain:0,cr:0,ws:0,v:0,lk:0};x.n++;x.t+=p.t;x.mn=Math.min(x.mn,p.t);x.mx=Math.max(x.mx,p.t);x.gain+=p.gain;x.cr+=p.cr;x.ws+=p.ws;x.v+=p.v;x.lk+=p.lk;if(o.win==p.n)x.w++})}
 else{const [a,b]=[o.r[0],o.r[1]];const A=SIM.mx[a.n][b.n],B=SIM.mx[b.n][a.n];A.n++;B.n++;A.vp+=a.t;B.vp+=b.t;if(o.win==a.n)A.w++;else if(o.win==b.n)B.w++}}
function simProgress(){const e=document.getElementById('simprog');if(!e)return;const p=SIM.total?SIM.done/SIM.total:0,el=(Date.now()-SIM.t0)/1000,eta=p>0?el/p-el:0;
 e.innerHTML=`<div style="height:12px;background:var(--bd);border-radius:6px;overflow:hidden"><div style="height:100%;width:${(100*p).toFixed(1)}%;background:var(--ac)"></div></div><div class=m style="margin-top:4px">${SIM.done} / ${SIM.total} ${ST('games','parties')} · ${Math.round(el)} s${SIM.run?' · '+ST('about','environ')+' '+Math.round(eta)+' s '+ST('left','restantes'):''}</div>`}
const pc=(a,b)=>b?(100*a/b).toFixed(0)+' %':'–',av=(a,b)=>b?(a/b).toFixed(1):'–';
function simTableRandom(){const R0=SIM.res;if(!R0||!SIM.games)return'';const fair=100/SIM.np0;
 const rows=Object.entries(R0).sort((a,b)=>b[1].t/b[1].n-a[1].t/a[1].n);
 const col=w=>{const d=w-fair;return d>8?'#2e7d32':d<-8?'#c62828':''};
 let h=`<h3>${ST('Results by god','Résultats par dieu')} — ${SIM.games} ${ST('games','parties')}, ${SIM.np0} ${ST('players','joueurs')}${SIM.loki0?' · 🐍 Loki':''}</h3>
 <p class=m>${ST('A fair win rate is','Un taux de victoire équitable est de')} ${fair.toFixed(0)} %.${SIM.loki0?' '+ST('Loki won','Loki a gagné')+' '+pc(SIM.lokiWins,SIM.games)+' '+ST('of games.','des parties.'):''}</p>
 <div style="overflow-x:auto"><table class=simt><tr><th>${ST('God','Dieu')}</th><th>${ST('Games','Parties')}</th><th>${ST('Win %','% victoires')}</th><th>${ST('Avg VP','PV moyens')}</th><th>Min</th><th>Max</th><th>${ST('Heroes gained','Héros gagnés')}</th><th>${ST('Creatures','Créatures')}</th><th>${ST('Worlds','Mondes')}</th><th>Valhalla</th>${SIM.loki0?'<th>Loki</th>':''}</tr>`;
 rows.forEach(([g,x])=>{const w=100*x.w/x.n;h+=`<tr><td>${simGod(g)}</td><td>${x.n}</td><td style="color:${col(w)};font-weight:700">${w.toFixed(0)} %</td><td><b>${av(x.t,x.n)}</b></td><td>${x.mn}</td><td>${x.mx}</td><td>${av(x.gain,x.n)}</td><td>${av(x.cr,x.n)}</td><td>${av(x.ws,x.n)}</td><td>${av(x.v,x.n)}</td>${SIM.loki0?`<td>${av(x.lk,x.n)}</td>`:''}</tr>`});
 return h+'</table></div>'}
function simTableMatch(){const M=SIM.mx;if(!M)return'';const g=Object.keys(M);
 const tot=a=>{let w=0,n=0;g.forEach(b=>{if(b!=a){w+=M[a][b].w;n+=M[a][b].n}});return n?100*w/n:0};
 const gs=[...g].sort((a,b)=>tot(b)-tot(a));
 const bg=v=>{const d=Math.max(-1,Math.min(1,(v-50)/30));return d>=0?`rgba(46,125,50,${(.12+.55*d).toFixed(2)})`:`rgba(198,40,40,${(.12+.55*-d).toFixed(2)})`};
 let h=`<h3>${ST('Matchups (1 vs 1)','Matchups (1 contre 1)')}${SIM.loki0?' · 🐍 Loki':''}</h3><p class=m>${ST('Each cell: win % of the row god against the column god','Chaque case : % de victoires du dieu en ligne contre le dieu en colonne')} (${SIM.per} ${ST('games per pair, alternating who plays first','parties par paire, en alternant qui commence')}).</p>
 <div style="overflow-x:auto"><table class=simt><tr><th></th>${gs.map(b=>`<th>${b}</th>`).join('')}<th>${ST('Overall','Global')}</th></tr>`;
 gs.forEach(a=>{h+=`<tr><th style="text-align:left">${a}</th>`+gs.map(b=>{if(a==b)return'<td style="background:#0001">—</td>';const c=M[a][b];if(!c.n)return'<td>…</td>';const v=100*c.w/c.n;return`<td title="${a} vs ${b}: ${c.w}/${c.n} · ${av(c.vp,c.n)} ${ST('VP','PV')}" style="background:${bg(v)};font-weight:700">${v.toFixed(0)}</td>`}).join('')+`<td style="font-weight:800">${tot(a).toFixed(0)} %</td></tr>`});
 return h+'</table></div>'}

// ===== Statistiques détaillées (toutes les parties simulées, quel que soit le mode) =====
function simDet(o){const D=SIM.D;if(!D)return;D.games++;if(o.loki)D.lw++;else{D.top+=o.top;D.margin+=o.margin;if(o.tie)D.ties++}
 const inc=(m,k,won)=>{const x=m[k]=m[k]||{n:0,w:0,g:0};x.n++;if(won)x.w++;return x};
 o.r.forEach(p=>{const won=o.win==p.n,x=D.g[p.n]=D.g[p.n]||{n:0,w:0,sa:0,sb:0,sw:0,sd:0,sl:0,h:0,mull:0,mullW:0,mr:0,K:{},cards:{}};
  x.n++;if(won)x.w++;['sa','sb','sw','sd','sl','h'].forEach(k=>x[k]+=p[k]);if(p.mull){x.mull++;x.mr+=p.mr;if(won)x.mullW++}
  SIMK.forEach(k=>x.K[k]=(x.K[k]||0)+p.K[k]);
  const cd=n=>x.cards[n]=x.cards[n]||{v:0,vw:0,b:0};
  p.V.forEach(n=>{const c=cd(n);c.v++;if(won)c.vw++});p.B.forEach(n=>cd(n).b++);
  [[p.CR,D.cr],[p.WS,D.wd],[p.LK,D.lk]].forEach(([l,m])=>{const seen=new Set();l.forEach(n=>{const z=inc(m,n,won);if(!seen.has(n)){z.g++;seen.add(n)}})})})}
const simCards=g=>(DK[g]?DK[g].c.split('\n').map(l=>l.split('|')).filter(r=>r[0]&&r[1]!='G').map(r=>r[0]):[]);
// Visuels des éléments du jeu, avec zoom au survol
const simSrc=(k,x)=>{try{return k=='card'?IMG[x]:k=='god'?(IMG[x+'|'+x]||IMG[x+'|S']):k=='cr'?(typeof CIMG!='undefined'?CIMG[x]:null):k=='w'?IMG['W|'+x]:k=='lk'?IMG['Loki|'+x]:null}catch(e){return null}};
const simTh=(k,x,h)=>{const u=simSrc(k,x);return u?`<img class=simz data-k="${k}" src="${u}" alt="" style="height:${h}px;border-radius:4px;vertical-align:middle;cursor:zoom-in;box-shadow:0 1px 3px #0004">`:''};
const simNm=(k,x,label,h)=>`<div style="display:flex;align-items:center;gap:8px;text-align:left">${simTh(k,x,h)}<span>${label}</span></div>`;
const simGod=g=>simNm('god',g,`<b>${g}</b>`,30);
(()=>{let z=null;const pos=e=>{if(!z)return;const r=z.getBoundingClientRect(),m=14;let x=e.clientX+18,y=e.clientY-r.height/2;if(x+r.width>innerWidth-m)x=e.clientX-18-r.width;y=Math.max(m,Math.min(innerHeight-r.height-m,y));z.style.left=x+'px';z.style.top=y+'px'};
 document.addEventListener('mouseover',e=>{const t=e.target;if(!(t&&t.classList&&t.classList.contains('simz')))return;if(!z){z=document.createElement('div');z.style.cssText='position:fixed;z-index:9999;pointer-events:none;padding:4px;background:#1a1410;border-radius:10px;box-shadow:0 8px 28px #0008';document.body.appendChild(z)}
  const w=t.dataset.k=='w'?280:t.dataset.k=='god'?220:230;z.innerHTML=`<img src="${t.src}" style="display:block;width:${w}px;border-radius:7px">`;z.style.display='block';pos(e)});
 document.addEventListener('mousemove',e=>{if(z&&z.style.display=='block')pos(e)});
 document.addEventListener('mouseout',e=>{const t=e.target;if(z&&t&&t.classList&&t.classList.contains('simz'))z.style.display='none'});
 document.addEventListener('scroll',()=>{if(z)z.style.display='none'},true)})();
function simDetail(){const D=SIM.D;if(!D||!D.games)return'';const gs=Object.keys(D.g).sort((a,b)=>D.g[b].w/D.g[b].n-D.g[a].w/D.g[a].n);if(!gs.length)return'';
 const lk=Object.keys(D.lk).length>0||SIM.loki0,nz=D.games-D.lw;
 const col=d=>d>8?'#2e7d32':d<-8?'#c62828':'';
 let h=`<h3 style="margin-top:22px">${ST('Detailed statistics','Statistiques détaillées')} — ${D.games} ${ST('games','parties')}</h3>`;
 h+=`<p class=m>🔍 ${ST('Hover a picture to zoom in.','Passe la souris sur un visuel pour l’agrandir.')}</p><p class=m>${ST('Average winning score','Score moyen du vainqueur')} : <b>${av(D.top,nz)}</b> ${ST('VP','PV')} · ${ST('average lead over 2nd','avance moyenne sur le 2e')} : <b>${av(D.margin,nz)}</b> ${ST('VP','PV')} · ${ST('ties on VP (decided by Heroes)','égalités de PV (départagées aux Héros)')} : <b>${pc(D.ties,nz)}</b></p>`;
 // détail du score
 h+=`<h4>${ST('Where the points come from (average per game)','D’où viennent les points (moyenne par partie)')}</h4><div style="overflow-x:auto"><table class=simt><tr><th>${ST('God','Dieu')}</th><th>${ST('Win %','% victoires')}</th><th>${ST('Total VP','PV total')}</th><th>Valhalla</th><th>${ST('Creatures','Créatures')}</th><th>${ST('Worlds','Mondes')}</th><th>${ST('Scoring card','Carte de score')}</th>${lk?'<th>Loki</th>':''}<th>${ST('Heroes left','Héros restants')}</th><th>Mulligan</th><th>${ST('Average Mulligan round','Manche moyenne du Mulligan')}</th><th>${ST('Win % after a Mulligan','% victoires après un Mulligan')}</th></tr>`;
 gs.forEach(g=>{const x=D.g[g],tot=x.sa+x.sb+x.sw+x.sd+x.sl;h+=`<tr><td>${simGod(g)}</td><td>${pc(x.w,x.n)}</td><td><b>${av(tot,x.n)}</b></td><td>${av(x.sa,x.n)}</td><td>${av(x.sb,x.n)}</td><td>${av(x.sw,x.n)}</td><td>${av(x.sd,x.n)}</td>${lk?`<td>${av(x.sl,x.n)}</td>`:''}<td>${av(x.h,x.n)}</td><td>${pc(x.mull,x.n)}</td><td>${av(x.mr,x.mull)}</td><td>${pc(x.mullW,x.mull)}</td></tr>`});
 h+='</table></div>';
 // compteurs de fin de partie
 const KL={Character:'👤',Item:'💎',Event:'⚡',Banished:'⛔',Giant:'🗿',Beast:'🐺',Undead:'💀',Elite:'⭐',World:'🌍',Animal:'🐾',Artefact:'🏺',Destiny:'🔮',Equipment:'🪓',Glory:'🏆',Warrior:'⚔️'};
 const KN={Character:ST('Characters','Personnages'),Item:ST('Items','Objets'),Event:ST('Events','Événements'),Banished:ST('Banished','Bannies'),Giant:ST('Giants','Géants'),Beast:ST('Beasts','Bêtes'),Undead:ST('Undead','Morts-vivants'),Elite:'Élite',World:ST('Worlds','Mondes'),Animal:'Animal',Artefact:'Artefact',Destiny:'Destiny',Equipment:'Equipment',Glory:'Glory',Warrior:'Warrior'};
 h+=`<h4>${ST('End-of-game counters (average per game)','Compteurs en fin de partie (moyenne par partie)')}</h4><p class=m>${ST('Cards in Valhalla by type, banished cards, Creatures defeated, Worlds protected and tags, as counted for scoring.','Cartes au Valhalla par type, cartes bannies, Créatures vaincues, Mondes protégés et tags, comptés comme pour le score.')}</p><div style="overflow-x:auto"><table class=simt><tr><th>${ST('God','Dieu')}</th>${SIMK.map(k=>`<th title="${KN[k]}">${typeof SUBIMG!='undefined'&&SUBIMG[k]?`<img src="${SUBIMG[k]}" width=22 height=22 style="border-radius:4px">`:KL[k]}<div style="font-size:10px;font-weight:400">${KN[k]}</div></th>`).join('')}</tr>`;
 gs.forEach(g=>{const x=D.g[g];h+=`<tr><td>${simGod(g)}</td>${SIMK.map(k=>`<td>${av(x.K[k],x.n)}</td>`).join('')}</tr>`});
 h+='</table></div>';
 // cartes du deck
 const sel=D.g[SIM.sel]?SIM.sel:gs[0],x=D.g[sel],wr=100*x.w/x.n;
 h+=`<h4>${ST('Deck cards','Cartes des decks')}</h4><div class=hm-seg style="margin-bottom:6px">${gs.map(g=>`<button class="${g==sel?'on':''}" onclick="SIM.sel='${g}';R()" style="display:inline-flex;align-items:center;gap:6px">${simSrc('god',g)?`<img src="${simSrc('god',g)}" style="height:22px;border-radius:3px">`:''}${g}</button>`).join('')}</div>
 <p class=m>${sel} : ${x.n} ${ST('games','parties')}, ${wr.toFixed(0)} % ${ST('wins overall','de victoires au total')}. ${ST('Green / red: the card in Valhalla goes with a clearly higher / lower win rate.','Vert / rouge : la carte au Valhalla va avec un taux de victoire nettement plus haut / plus bas.')}</p>
 <div style="overflow-x:auto"><table class=simt><tr><th>${ST('Card','Carte')}</th><th>${ST('In Valhalla','Au Valhalla')}</th><th>${ST('Banished','Bannie')}</th><th>${ST('Win % when in Valhalla','% victoires si au Valhalla')}</th><th>${ST('Win % otherwise','% victoires sinon')}</th></tr>`;
 simCards(sel).map(n=>[n,x.cards[n]||{v:0,vw:0,b:0}]).sort((a,b)=>b[1].v-a[1].v).forEach(([n,c])=>{const wi=c.v?100*c.vw/c.v:null,no=x.n-c.v,wo=no?100*(x.w-c.vw)/no:null;
  h+=`<tr><td>${simNm('card',sel+'|'+n,n,46)}</td><td><div style="display:flex;align-items:center;gap:6px"><div style="width:90px;height:8px;background:var(--bd);border-radius:4px;overflow:hidden"><div style="width:${100*c.v/x.n}%;height:100%;background:var(--ac)"></div></div>${pc(c.v,x.n)}</div></td><td>${pc(c.b,x.n)}</td><td style="color:${wi==null?'':col(wi-wr)};font-weight:700">${wi==null?'–':wi.toFixed(0)+' %'}</td><td>${wo==null?'–':wo.toFixed(0)+' %'}</td></tr>`});
 h+='</table></div>';
 // créatures, mondes, Loki
 const list=(title,m,hd,k,h)=>{const e=Object.entries(m).sort((a,b)=>b[1].n-a[1].n);if(!e.length)return'';
  return`<div style="flex:1;min-width:260px"><h4>${title}</h4><table class=simt><tr><th>${hd}</th><th>${ST('Per game','Par partie')}</th><th>${ST('Win % of the player who took it','% victoires de celui qui l’a pris')}</th></tr>${e.map(([key,z])=>`<tr><td>${simNm(k,key,key.split('|')[0],h)}</td><td>${(z.n/D.games).toFixed(2)}</td><td>${pc(z.w,z.n)}</td></tr>`).join('')}</table></div>`};
 h+=`<div style="display:flex;flex-wrap:wrap;gap:0 22px">${list(ST('Creatures defeated','Créatures vaincues'),D.cr,ST('Creature','Créature'),'cr',46)}${list(ST('Worlds protected','Mondes protégés'),D.wd,ST('World','Monde'),'w',40)}${list(ST('Loki defeated','Loki vaincus'),D.lk,'Loki','lk',46)}</div>`;
 return h}
function simDetailText(){const D=SIM.D;if(!D||!D.games)return[];const L=[],gs=Object.keys(D.g),f=(a,b)=>b?(a/b).toFixed(2):'';
 L.push('',`DETAIL ${D.games} games`,'SCORE\tgames\twin%\tVP\tValhalla\tCreatures\tWorlds\tScoring\tLoki\tHeroesLeft\tMulligan%\tMulliganRound\tWin%AfterMulligan');
 gs.forEach(g=>{const x=D.g[g];L.push([g,x.n,(100*x.w/x.n).toFixed(1),f(x.sa+x.sb+x.sw+x.sd+x.sl,x.n),f(x.sa,x.n),f(x.sb,x.n),f(x.sw,x.n),f(x.sd,x.n),f(x.sl,x.n),f(x.h,x.n),(100*x.mull/x.n).toFixed(0),f(x.mr,x.mull),x.mull?(100*x.mullW/x.mull).toFixed(0):''].join('\t'))});
 L.push('','COUNTERS\t'+SIMK.join('\t'));gs.forEach(g=>{const x=D.g[g];L.push(g+'\t'+SIMK.map(k=>f(x.K[k],x.n)).join('\t'))});
 L.push('','CARDS\tgod\tcard\tValhalla%\tBanished%\tWin%InValhalla\tWin%Otherwise');
 gs.forEach(g=>{const x=D.g[g];simCards(g).forEach(n=>{const c=x.cards[n]||{v:0,vw:0,b:0},no=x.n-c.v;L.push(['',g,n,(100*c.v/x.n).toFixed(0),(100*c.b/x.n).toFixed(0),c.v?(100*c.vw/c.v).toFixed(0):'',no?(100*(x.w-c.vw)/no).toFixed(0):''].join('\t'))})});
 [['CREATURES',D.cr],['WORLDS',D.wd],['LOKI',D.lk]].forEach(([t,m])=>{const e=Object.entries(m);if(!e.length)return;L.push('',t+'\tname\tperGame\tWin%');e.sort((a,b)=>b[1].n-a[1].n).forEach(([k,z])=>L.push(['',k.replace(/\|+$/,'').replace(/\|/g,' · '),(z.n/D.games).toFixed(2),(100*z.w/z.n).toFixed(0)].join('\t')))});
 return L}
function simText(){const L=[];if(SIM.mode0=='random'&&SIM.res){L.push(`RAGNAROK SIM ${SIM.games} games ${SIM.np0}p${SIM.loki0?' Loki':''}`);Object.entries(SIM.res).forEach(([g,x])=>L.push(`${g}\t${x.n}\t${(100*x.w/x.n).toFixed(1)}%\t${(x.t/x.n).toFixed(1)} VP`))}
 if(SIM.mode0=='match'&&SIM.mx){const g=Object.keys(SIM.mx);L.push('MATCHUPS\t'+g.join('\t'));g.forEach(a=>L.push(a+'\t'+g.map(b=>a==b?'-':SIM.mx[a][b].n?(100*SIM.mx[a][b].w/SIM.mx[a][b].n).toFixed(0):'').join('\t')))}
 return L.concat(simDetailText()).join('\n')}
function simCopy(){const t=simText();try{navigator.clipboard.writeText(t).then(()=>{SIM.copied=1;R()},()=>{SIM.copied=2;R()})}catch(e){SIM.copied=2;R()}}
function renderSim(A){const seg=(cur,opts,fn)=>`<div class=hm-seg>${opts.map(([v,l])=>`<button class="${cur==v?'on':''}" ${SIM.run?'disabled':''} onclick="${fn}=${JSON.stringify(v).replace(/"/g,"'")};R()">${l}</button>`).join('')}</div>`;
 const ng=Object.keys(DK).length,pairs=ng*(ng-1)/2;
 A.innerHTML=`<style>.simt{border-collapse:collapse;font-size:14px;margin:6px 0}.simt td,.simt th{border:1px solid var(--bd);padding:5px 8px;text-align:center}.simt th{background:#0000000a}.notr h4{margin:16px 0 4px}.simc{display:flex;flex-wrap:wrap;gap:14px 22px;align-items:flex-end;margin:10px 0}.simc label{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.06em;opacity:.7;margin-bottom:4px}</style>
 <div class=notr style="max-width:1000px;margin:0 auto"><div class=row style="gap:6px"><button onclick="VIEW='';R();scrollTo(0,0)">← ${ST('Home','Accueil')}</button></div>
 <h2>🤖 ${ST('AI vs AI simulations','Simulations IA contre IA')}</h2>
 <p class=m>${ST('Runs complete games between AIs in your browser (nothing is saved in the game statistics). Use it to compare the gods and their matchups.','Lance des parties complètes entre IA dans ton navigateur (rien n’est enregistré dans les statistiques des parties). Pour comparer les dieux et leurs matchups.')}</p>
 <div class=simc>
 <div><label>Mode</label>${seg(SIM.mode,[['random',ST('Random games','Parties au hasard')],['match',ST('Matchups 1 vs 1','Matchups 1 contre 1')]],'SIM.mode')}</div>
 ${SIM.mode=='random'?`<div><label>${ST('Games','Parties')}</label>${seg(SIM.n,[[50,'50'],[100,'100'],[300,'300'],[1000,'1000']],'SIM.n')}</div><div><label>${ST('Players','Joueurs')}</label>${seg(SIM.np,[[2,'2'],[3,'3'],[4,'4']],'SIM.np')}</div>`
 :`<div><label>${ST('Games per pair','Parties par paire')}</label>${seg(SIM.per,[[10,'10'],[20,'20'],[50,'50'],[100,'100']],'SIM.per')}</div><div class=m style="align-self:center">${pairs} ${ST('pairs','paires')} × ${SIM.per} = ${pairs*SIM.per} ${ST('games','parties')}</div>`}
 <div><label>${ST('Loki expansion','Extension Loki')}</label>${seg(SIM.loki,[[false,ST('Off','Non')],[true,'🐍 '+ST('On','Oui')]],'SIM.loki')}</div>
 <div>${SIM.run?`<button onclick="simStop()" style="background:#c62828;color:#fff">■ ${ST('Stop','Arrêter')}</button>`:`<button onclick="simStart()" class=hm-play style="font-size:18px;padding:10px 26px">▶ ${ST('Run','Lancer')}</button>`}</div></div>
 <div id=simprog></div>
 ${SIM.mode0=='random'?simTableRandom():''}${SIM.mode0=='match'?simTableMatch():''}
 ${simDetail()}
 ${(SIM.res&&SIM.games)||SIM.mx?`<p><button onclick="simCopy()">📋 ${ST('Copy results','Copier les résultats')}</button> ${SIM.copied==1?'✅':SIM.copied==2?ST('Copy not allowed here.','Copie impossible ici.'):''}</p>`:''}
 ${SIM.err?`<p class=m>${SIM.err} ${ST('game(s) failed and were skipped.','partie(s) en erreur ignorée(s).')}</p>`:''}
 <p class=m>${ST('AI games are a guide: a good human player usually scores a few VP more than the AI.','Les parties IA sont un repère : un bon joueur humain marque en général quelques PV de plus que l’IA.')}</p></div>`;
 simProgress()}
(()=>{const RR=R;R=function(){if(!S&&VIEW=='sim'){renderSim(document.getElementById('app'));return}return RR.apply(this,arguments)}})();
</script>
