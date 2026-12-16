// Source inputs are printed observations or illustrative assumptions. See the linked tables in the appendix.
const customers = [
  {name:"A",v:4,k:0}, {name:"B",v:6,k:0}, {name:"C",v:7,k:Infinity},
  {name:"D",v:9,k:4}, {name:"E",v:13,k:Infinity}, {name:"F",v:14,k:10}
];
function sale(p,d=Infinity) {
  let eligible=0, other=0, profit=0, units=0, cost=0;
  const cs=customers.map(({v,k})=>{
    const claim=d+k<p, full=claim?d+k:p;
    if (v<full) return 0;
    units++;
    profit+=claim?d:p;
    if(claim) cost+=k;
    if(Number.isFinite(k))eligible+=v-full;
    else other+=v-full;
    return v-full;
  });
  return {p,d,profit,units,cost,eligible,other,cs,consumers:eligible+other,total:profit+eligible+other};
}
const prices=Array.from({length:Math.max(...customers.map(b=>b.v))+1},(_,i)=>i);
const best=list=>list.reduce((a,b)=>a.profit>=b.profit?a:b);
const uniform=best(prices.map(p=>sale(p)));
const held=best(prices.filter(d=>d<=uniform.p).map(d=>sale(uniform.p,d)));
const repriced=best(prices.flatMap(p=>prices.filter(d=>d<=p).map(d=>sale(p,d))));
const regimes=[uniform,held,repriced];

function exampleOutputs(Visits) {
  const {ordinary,concession} = Visits.tariff;
  const x = Visits.defaults;
  const r = Visits.calculate();
  const gbp = (a) => '£'+a.toFixed(Number.isInteger(a)?0:2);
  const percent = (a) => (a*100).toFixed(1)+'%';
  const boston = {regular:8.51,reduced:10.78,priceRatio:.5};
  const internet = {extra:292493, increase:432380, cumulative:500000, effect:.069, low:.0064, high:.13};
  const pass = {ticket:10,person:.2,town:.4};
  const better = Array.from({length:Visits.count+1},(_,additional)=>Visits.calculate({additional}));
  const changed = {shared:gbp(r.value-x.time-x.cost), ordinary:gbp(ordinary),concession:gbp(concession),cost:gbp(x.cost),
    margin:gbp(concession-x.cost),discount:gbp(ordinary-concession),
    value:gbp(r.value),newGain:gbp(r.value-concession-x.time), oldGain:gbp(ordinary-concession-x.time),
    time:gbp(x.time),N:Visits.count,n:x.additional,venue:gbp(x.venue),publicCost:gbp(x.publicCost),
    lost:gbp(r.lostRent),loss:gbp(-r.profit),gain:gbp(r.total),needed:r.needed,
    perHead:gbp(-r.profit/Visits.count), otherValue:gbp(ordinary+r.lostRent),
    positive:better.find(it=>it.total>0).net, gross:gbp(r.margin),
    checkCost:gbp(x.time*Visits.count+x.venue+x.publicCost), nGain:gbp(r.value-x.cost),
    mLoss:gbp(ordinary+r.lostRent-x.cost),
    old:gbp(uniform.p),now:gbp(repriced.p),card:gbp(repriced.d),hassle:gbp(customers[3].k),
    effective:gbp(repriced.d+customers[3].k),userLoss:gbp(uniform.cs[3]-repriced.cs[3]),
    trail:percent(boston.reduced/boston.regular-1), trips0:boston.regular,trips1:boston.reduced,
    receipts:percent(1-boston.priceRatio*boston.reduced/boston.regular),
    ieAll:percent(internet.extra/internet.cumulative),ieIncrease:percent(internet.extra/internet.increase),
    ieCount:internet.extra.toLocaleString('en-US'),ieGrowth:internet.increase.toLocaleString('en-US'),
    cumulative:internet.cumulative.toLocaleString('en-US'),points:(internet.effect*100).toFixed(1),
    lower:(internet.low*100).toFixed(2),upper:(internet.high*100).toFixed(0),
    ticket:'€'+pass.ticket,visitor:'€'+pass.ticket*pass.person,town:'€'+pass.ticket*pass.town,
    organizer:'€'+pass.ticket*(1-pass.person-pass.town),received:'€'+Math.round(pass.ticket*(pass.person+pass.town))};
  return changed;
}

if (typeof module!=='undefined') module.exports={sale,customers,regimes,exampleOutputs};
