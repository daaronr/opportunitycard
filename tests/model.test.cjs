'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../research-note/model/index.html'),'utf8');
const script=html.match(/<script id="model-engine">([\s\S]*?)<\/script>/)[1];
const context={};vm.runInNewContext(script+';this.M=OpportunityModel;',context);const M=context.M;
const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b} (tolerance ${tol})`);
let checks=0;function test(name,fn){fn();checks++;console.log('PASS',name);}
test('Static controls and section targets have unique IDs',()=>{
 const staticHTML=html.split('<script id="model-engine">')[0];
 const ids=Array.from(staticHTML.matchAll(/\bid="([^"]+)"/g),m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const match of staticHTML.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(match[1]));
});
test('Known screening example, including corner exclusion and accounting',()=>{
 const r=M.calculate();near(r.pooled.h,.41);near(r.pooled.low.q,1-.41/.59);near(r.pooled.high.q,2);near(r.segments[0].low.q,2/3);near(r.segments[1].low.q,0);
 near(r.base.cs,.41*(1-.41/.59));near(r.segmented.cs,.6*.25*2/3);assert.ok(r.delta.poorCS>0&&r.delta.richCS<0&&r.delta.cs<0);assert.ok(r.delta.profit>0);
 near(r.segmented.total,r.segmented.cs+r.segmented.profit);near(r.segmented.weighted,2*.6*r.segmented.poorCS+.4*r.segmented.richCS+r.segmented.profit);
});
test('Identical preference distributions make income information irrelevant in both views',()=>{
 for(const mode of ['screening','fixed'])for(const accuracy of [.5,.71,1]){
  const r=M.calculate({mode,poorHigh:.37,richHigh:.37,accuracy});
  for(const k of ['poorCS','richCS','cs','profit','trade','quality','total','weighted'])near(r.delta[k],0);
 }
});
test('An uninformative label reproduces pooled offers; social cost is charged only once',()=>{
 for(const mode of ['screening','fixed']){
  const r=M.calculate({mode,accuracy:.5,admin:.13});near(r.delta.cs,0);near(r.delta.profit,0);near(r.delta.total,-.13);near(r.delta.weighted,-.13);near(r.segmented.admin,.13);
 }
});
test('Fixed product independently selects price or shutdown; market access can expand',()=>{
 const r=M.calculate({mode:'fixed',share:.5,poorHigh:.2,richHigh:.8});near(r.base.trade,.5);near(r.segmented.trade,.9);near(r.base.cs,0);near(r.segmented.cs,.1);near(r.base.profit,.75);near(r.segmented.profit,.85);near(r.delta.total,.2);
 const t=M.menu(.4,M.normalize({mode:'fixed',low:1,gap:1,cost:.25}));assert.equal(t.low.q,1); // all-price profit exceeds high-only here
 const dead=M.calculate({mode:'fixed',low:.25,gap:.1,cost:4});near(dead.base.trade,0);near(dead.segmented.profit,0);
 // Exact price tie: h=(thetaL-c)/(thetaH-c).
 const p=M.normalize({mode:'fixed'}),h=(p.low-p.cost/2)/(p.low+p.gap-p.cost/2);assert.equal(M.menu(h,p).low.q,1);
});
test('Welfare weights change the criterion, not offers, and weight one gives total surplus',()=>{
 const r=M.calculate({poorWeight:1,profitWeight:1,admin:.04}),w=M.calculate({poorWeight:4,profitWeight:.2,admin:.04});
 near(r.delta.weighted,r.delta.total);near(r.segmented.profit,w.segmented.profit);near(r.segmented.cs,w.segmented.cs);assert.notEqual(r.segmented.weighted,w.segmented.weighted);
});
test('Noisy labels use Bayes composition and expected cost, not cost of expected quality',()=>{
 const r=M.calculate({accuracy:.8});near(r.segments[0].mass,.56);near(r.segments[0].h,(.6*.25*.8+.4*.65*.2)/.56);
 near(r.segmented.profit,r.segments.reduce((a,s)=>a+s.mass*s.profit,0));near(r.segmented.total,r.segmented.rows.reduce((a,t)=>a+t.mass*((t.taste==='high'?2:1)*t.q-t.c),0));
});
// Independent price LP: enumerate intersections of IR/IC constraints for each quality pair.
function maxTransfers(qL,qH,h,L,H){
 const cs=[[1,0,L*qL],[0,1,H*qH],[1,-1,L*(qL-qH)],[-1,1,H*(qH-qL)]];let best=-Infinity;
 for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){
  const [a,b,c]=cs[i],[d,e,f]=cs[j],det=a*e-b*d;if(Math.abs(det)<1e-12)continue;
  const tL=(c*e-b*f)/det,tH=(a*f-c*d)/det;
  if(cs.every(([a,b,c])=>a*tL+b*tH<=c+1e-9))best=Math.max(best,(1-h)*tL+h*tH);
 }
 return best;
}
test('Analytic screening optimum agrees with a direct quality-grid and IR/IC price LP',()=>{
 for(const h of [.05,.2,.4,.7,.95]){
  const p=M.normalize(),m=M.menu(h,p),top=2.4;let best=-Infinity;
  for(let i=0;i<=100;i++)for(let j=i;j<=100;j++){
   const qL=top*i/100,qH=top*j/100;
   const v=maxTransfers(qL,qH,h,1,2)-((1-h)*qL*qL+h*qH*qH)/2;best=Math.max(best,v);
  }
  assert.ok(m.profit>=best-1e-9);near(m.profit,best,.0005);
 }
});
test('Deterministic randomized scenarios satisfy incentive, participation and population constraints',()=>{
 let seed=16012026;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<1400;i++){
  const p={mode:i%2?'fixed':'screening'};for(const [k,[lo,hi]] of Object.entries(M.bounds))p[k]=lo+random()*(hi-lo);
  const r=M.calculate(p);near(r.segments.reduce((a,s)=>a+s.mass,0),1);near(r.base.rows.reduce((a,t)=>a+t.mass,0),1);
  assert.ok(r.delta.profit>=-1e-8);near(r.segmented.profit,r.segments.reduce((a,s)=>a+s.mass*s.profit,0),1e-8);
  for(const m of [r.pooled,...r.segments]){
   const {low,high}=m;assert.ok(low.u>=-1e-8&&high.u>=-1e-8);
   assert.ok(low.u>=p.low*high.q-high.t-1e-8);assert.ok(high.u>=(p.low+p.gap)*low.q-low.t-1e-8);
   assert.ok(high.q>=low.q-1e-8);
  }
  near(r.segmented.total,r.segmented.cs+r.segmented.profit-p.admin,1e-8);
  assert.ok(r.segmented.trade>=0&&r.segmented.trade<=1+1e-9);
 }
});
test('All-low/all-high corner segments, invalid URL values and sensitivity curves stay finite',()=>{
 for(const mode of ['screening','fixed'])for(const poorHigh of [0,1])for(const richHigh of [0,1])for(const accuracy of [.5,1]){
  const r=M.calculate({mode,poorHigh,richHigh,accuracy});for(const v of Object.values(r.delta))assert.ok(Number.isFinite(v));
 }
 const p=M.normalize({cost:0,low:'garbage',accuracy:Infinity,poorHigh:'',mode:'<script>'});near(p.cost,.25);near(p.low,1);near(p.accuracy,1);near(p.poorHigh,.25);assert.equal(p.mode,'screening');
 for(const key of ['richHigh','accuracy','cost'])for(const d of M.sensitivity({},key))for(const v of Object.values(d))assert.ok(Number.isFinite(v));
});
test('Graph mapping has a common linear scale and contains every sampled curve value',()=>{
 const data=M.sensitivity({},'richHigh'),v=data.flatMap(d=>[d.cs,d.total,d.weighted]),scale=M.yScale(v,235,18);
 for(const x of v)assert.ok(scale.y(x)>=18-1e-9&&scale.y(x)<=217+1e-9);
 near((scale.y(.4)-scale.y(0))/(scale.y(.2)-scale.y(0)),2,1e-9);
});
console.log(`${checks} checks passed, including 1,400 randomized scenarios and independent constrained optimization.`);
