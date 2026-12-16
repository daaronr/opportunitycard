'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const V=require('../research-note/visits.js');
const {regimes,exampleOutputs,customers,sale}=require('../research-note/examples.js');
const read=file=>fs.readFileSync(path.join(__dirname,'../research-note',file),'utf8');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b);
let visits=0;
for(const [cost,time,venue,publicCost,weight,subsidy] of [
 [1.5,.5,20,30,1,0],[0,0,0,0,1,0],[6,4,150,150,3,4.5],[3,1,5,65,1.5,1.1]
]){
 for(let n=0;n<=100;++n) for(let m=0;m<=n;++m) {
  const r=V.calculate({additional:n,displaced:m,cost,time,venue,publicCost,weight,subsidy});
  const value=(6+time+10.5)/2;
  near(r.profit,100*(6+subsidy-cost)-(100-n+m)*(10.5-cost)-venue);
  near(r.total,n*(value-cost)-m*(13-cost)-100*time-venue-publicCost);
  near(r.total,r.others+r.users+r.profit+r.publicBalance);
  near(r.weighted,r.total+(weight-1)*r.users);
  near(r.total,(r.floor+r.ceiling)/2);
  assert.equal(r.profit>=-1e-8,r.net>=r.needed);
  ++visits;
 }
}
assert.throws(()=>V.calculate({additional:5,displaced:6}));
assert.throws(()=>V.calculate({additional:NaN}));
assert.equal(V.calculate({cost:11}).needed,Infinity);
assert.equal(V.calculate({additional:40,subsidy:1.1}).profit,0);
console.log('Visit cases checked against independent resource and cash accounting:',visits);
const figs=exampleOutputs(V);
for(const file of ['index.html','technical/index.html','model/index.html','listen/index.html']){
 const html=read(file),ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,file);
 for(const m of html.matchAll(/data-figure="([^"]+)">([^<]+)</g))assert.equal(m[2],String(figs[m[1]]),m[1]);
 assert.equal(html.split('https://hypothes.is/embed.js').length,2);
 assert.ok(html.includes('data-sidebar'));
 assert.ok(!html.includes('@@'));
 for (const m of html.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)){
   const [filePart,fragment]=m[1].split('#');
   const target=filePart.split('?')[0];
   const source=target?target.endsWith('/')?target+'index.html':target:file;
   assert.ok(fs.existsSync(path.join(__dirname,'../research-note',source)),m[1]);
   if(fragment)assert.ok(read(source).includes('id="'+fragment+'"'),m[1]);
 }
}
const tech=read('technical/index.html');
const cells=id=>Array.from(tech.split('<tbody id="'+id+'">')[1].split('</tbody>')[0].matchAll(/<td>([^<]+)<\/td>/g),m=>m[1]);
assert.deepEqual(cells('regimes'),['p','d','units','profit','eligible','other','cost','total'].flatMap(key=>regimes.map(row=>Number.isFinite(row[key])?String(row[key]):'None')));
assert.deepEqual(cells('people'),customers.flatMap((b,i)=>[String(b.v),Number.isFinite(b.k)?String(b.k):'N/A',...regimes.map(row=>String(row.cs[i]))]));
assert.deepEqual(regimes.map(r=>[r.profit,r.units,r.total]),[[30,5,49],[32,6,53],[38,5,42]]);
// Check between integer prices and include both tie limits.
for(let p=0;p<=15;p+=.125)for(let d=0;d<=p;d+=.125){
 const r=sale(p,d);
 assert.ok(r.profit<=38 && (p>6 || r.profit<=32));
 near(r.total,r.consumers+r.profit);
}
console.log('Price example, published numbers, local links, media and feedback checked.');
const M=vm.runInNewContext(read('model/index.html').split('<script id="model-engine">')[1].split('</script>')[0]+';OpportunityModel');
let scenarios=0;
for(const low of [.5,1,1.5])for(const accuracy of [.5,.85,1])for(const share of [.2,.5,.6,.9]){
 for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
  const r=M.calculate({share,accuracy,poorHigh:i/20,richHigh:j/20,low,cost:1.5,admin:.04});
  const g=h=>low*Math.max(0,low-(low+r.p.gap)*h)/r.p.cost;
  const J=r.segments.reduce((sum,a)=>sum+a.mass*g(a.h),0)-g(r.pooled.h);
  near(r.delta.cs,J-2*r.delta.profit);
  near(r.delta.total,J-r.delta.profit-r.p.admin);
  scenarios++;
 }
}
const examples=Array.from(tech.matchAll(/href="\/model\/\?v=1&amp;([^"]+)#results">[^<]+<\/a><\/th>(.*?)<\/tr>/g));
assert.equal(examples.length,3);
for(const [,q,c] of examples){
 const delta=M.calculate(Object.fromEntries(new URLSearchParams(q.replaceAll('&amp;','&')))).delta;
 assert.equal(c,['profit','cs','total'].map(k=>'<td>'+delta[k].toFixed(4)+'</td>').join(''));
}
console.log('Screening identity and published scenarios checked:',scenarios);
