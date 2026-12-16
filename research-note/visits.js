// One batch of discounted visits. Money is in GBP per visit or per batch, as labeled.
const Visits = (() => {
  const tariff = { ordinary: 10.5, concession: 6 };
  const defaults = {
    additional: 40, displaced: 0, subsidy: 0, weight: 1,
    cost: 1.5, time: .5, venue: 20, publicCost: 30
  };
  const count = 100;
  function calculate(inputs = {}) {
    const { ordinary: p, concession: d } = tariff;
    const {additional:n, displaced:m, subsidy:s, weight:w, cost:c, time:k, venue:f, publicCost:a} = {...defaults,...inputs};
    if (![n,m,s,w,c,k,f,a].every(Number.isFinite) || n < 0 || n > count || m < 0 || m > n ||
        !Number.isInteger(n) || !Number.isInteger(m) || s < 0 || s > p-d || w < 1 ||
        c < 0 || k < 0 || k > p-d || f < 0 || a < 0) throw RangeError('Invalid visit assumptions');
    // Midpoint between the all-in concession and ordinary prices.
    const value = (p+d+k)/2;
    const lostRent = 2.5;
    const margin = p-c;
    const shortfall = count*(p-d-s)+f;
    const net = n-m;
    const profit = net*margin-shortfall;
    const regulars = (count-n)*(p-d-k);
    const newcomers = n*(value-d-k);
    const users = regulars+newcomers;
    const others = -m*lostRent;
    const publicBalance = -count*s-a;
    const total = profit + users + others + publicBalance;
    const weighted = total+(w-1)*users;
    const floor = n*(d+k-c)-count*k-m*(p+lostRent-c)-f-a;
    const ceiling = floor+n*(p-d-k);
    const needed = shortfall === 0 ? 0 : margin <= 0 ? Infinity : Math.ceil(shortfall/margin-1e-10);
    return {profit, regulars, newcomers, users, others, publicBalance, total, weighted,
      floor, ceiling, needed, net, value, lostRent, margin, shortfall};
  }
  return {calculate, defaults, tariff, count};
})();
if (typeof module !== 'undefined') module.exports = Visits;
