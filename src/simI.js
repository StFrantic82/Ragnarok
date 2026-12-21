// Mesure d'Iðunn : node src/simI.js N joueurs [dieu] [code de réglage]
const {ctx,play}=require('./bench.js');const vm=require('vm');
const N=+process.argv[2]||200,np=+process.argv[3]||4,god=process.argv[4]||'Idunn';if(process.argv[5])vm.runInContext(process.argv[5],ctx);
vm.runInContext('delete DK.Bragi',ctx);
const pool=Object.keys(ctx.DK).filter(g=>g!=god);
let x={n:0,vp:0,w:0,sc:0,pl:0,ea:0,h:0,a:0,b:0,wd:0},opp={n:0,vp:0},by={};
for(let k=0;k<N;k++){const others=pool.slice().sort(()=>Math.random()-.5).slice(0,np-1);
 vm.runInContext('newGame0=newGame',ctx);
 const o=play(Array.from({length:np},()=>({})),god);const S=ctx.g();const p=S.ps[0];const s=ctx.score(p);
 x.n++;x.vp+=s.t;x.sc+=s.d||0;x.a+=s.a;x.b+=s.b;x.wd+=s.w;x.pl+=(p.apP||[]).length;x.ea+=(p.apX||[]).length;x.h+=p.h;if(o.win==0)x.w++;
 (p.apP||[]).forEach(a=>{by[a.n]=by[a.n]||{pl:0,vp:0};by[a.n].pl++;by[a.n].vp+=ctx.val(p,a.ps)});
 S.ps.slice(1).forEach(q=>{opp.n++;opp.vp+=ctx.score(q).t})}
const f=v=>(v/x.n).toFixed(2);
console.log(JSON.stringify({god,np,n:x.n,win:(100*x.w/x.n).toFixed(1)+'%',fair:(100/np).toFixed(1)+'%',vp:f(x.vp),oppVP:(opp.vp/opp.n).toFixed(1),valhalla:f(x.a),creatures:f(x.b),worlds:f(x.wd),brunnakr:f(x.sc),planted:f(x.pl),heroesLeft:f(x.h),plantedBy:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,(v.pl/x.n).toFixed(2)+' / '+(v.vp/Math.max(1,v.pl)).toFixed(1)+'PV']))}));
