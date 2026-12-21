// Mesure d'un dieu : node src/simN.js N joueurs dieu [code de réglage] — adversaires tirés parmi les autres dieux (sans Bragi)
const {ctx,play}=require('./bench.js');const vm=require('vm');
const N=+process.argv[2]||100,np=+process.argv[3]||4,god=process.argv[4]||'Skadi';if(process.argv[5])vm.runInContext(process.argv[5],ctx);
vm.runInContext('delete DK.Bragi',ctx);
let x={n:0,vp:0,w:0,sc:0,a:0,b:0,wd:0,cr:0,el:0,ws:0,st:0,h:0},opp={n:0,vp:0};
for(let k=0;k<N;k++){const o=play(Array.from({length:np},()=>({})),god);const S=ctx.g();const p=S.ps[0];const s=ctx.score(p);
 x.n++;x.vp+=s.t;x.sc+=s.d||0;x.a+=s.a;x.b+=s.b;x.wd+=s.w;x.cr+=p.cr.length;x.el+=p.cr.filter(c=>c.e).length;x.ws+=p.ws.length;x.st+=new Set(p.cr.map(c=>c.cost)).size;x.h+=p.h;if(o.win==0)x.w++;
 S.ps.slice(1).forEach(q=>{opp.n++;opp.vp+=ctx.score(q).t})}
const f=v=>(v/x.n).toFixed(1);
console.log(JSON.stringify({god,np,n:x.n,win:(100*x.w/x.n).toFixed(1)+'%',fair:(100/np).toFixed(0)+'%',vp:f(x.vp),oppVP:(opp.vp/opp.n).toFixed(1),valhalla:f(x.a),creaturesVP:f(x.b),worldsVP:f(x.wd),scoring:f(x.sc),creatures:f(x.cr),elites:f(x.el),worlds:f(x.ws),strengths:f(x.st),heroesLeft:f(x.h)}));
