(() => {
  const form = document.getElementById('visits');
  const fields = form.elements;
  const results = document.getElementById('impact');
  const keys = Array.from(results.querySelectorAll('[data-item]'),row => row.dataset.item);
  const money = new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP',trailingZeroDisplay:'stripIfInteger'});
  const show = x => money.format(Math.abs(x)<1e-8 ? 0 : x);
  const signed = x => (x>1e-8 ? '+' : '')+show(x);

  function render() {
    const max = fields.additional.valueAsNumber;
    fields.displaced.max = max;
    fields.displaced.disabled = max===0;
    const data = {};
    for (const key of Object.keys(Visits.defaults)) {
      const value = fields[key].valueAsNumber;
      data[key] = value;
      document.getElementById('read-'+key).value = key==='weight' ? value.toFixed(1)+'×' :
        ['additional','displaced'].includes(key) ? value : show(value);
    }
    const r = Visits.calculate(data);
    const limit = Math.max(1,...keys.map(k=>Math.abs(r[k])));
    for (const key of keys) {
      const delta = r[key];
      const row = results.querySelector('[data-item="'+key+'"]');
      row.querySelector('td:last-child').textContent=signed(delta);
      const bar = row.querySelector('span');
      bar.style.width=(50*Math.abs(delta)/limit)+'%';
      bar.style.left=(50+50*Math.min(0,delta)/limit)+'%';
      bar.className=delta<0?'loss':'';
    }
    // An actual payment must cover the gap in whole pennies per ticket.
    const gap = data.venue + Visits.count*(Visits.tariff.ordinary-Visits.tariff.concession) - r.net*r.margin;
    const payment = Math.ceil(100*Math.max(0,gap)/Visits.count)/100;
    document.getElementById('reading').textContent =
      (r.net===1 ? 'There is one net extra visit. ' : 'There are '+r.net+' net extra visits. ')+
      (r.needed>Visits.count ? 'At this payment the cinema cannot break even. ' :
       'At this payment the cinema needs '+r.needed+' net extra '+(r.needed===1?'visit':'visits')+' to break even. ')+
      (payment===0 ? 'No reimbursement is needed at the current attendance.' :
       'At the current attendance it needs at least '+show(payment)+' per ticket'+
       (payment>Visits.tariff.ordinary-Visits.tariff.concession ? ', more than the entire discount.' : '.'));
    document.getElementById('range').textContent =
      'If the value of each new visit ranges from '+show(Visits.tariff.concession+data.time)+' to '+show(Visits.tariff.ordinary)+
      ', total surplus changes by '+signed(r.floor)+' to '+signed(r.ceiling)+'. The table uses the midpoint ('+show(r.value)+').';
  }
  function preset(state) {
    fields.displaced.max = state.additional;
    for (const [key,value] of Object.entries(state)) fields[key].value=value;
    render();
  }
  form.addEventListener('input',render);
  for(const button of form.querySelectorAll('[data-case]')) {
    button.addEventListener('click',()=>{
      const examples = { initial:{}, crowd:{displaced:30}, council:{subsidy:1.1}, growth:{additional:65} };
      preset({...Visits.defaults,...examples[button.dataset.case]});
    });
  }
  const keysToShare = Object.keys(Visits.defaults);
  const query = new URL(location.href).searchParams;
  const start = {...Visits.defaults};
  for (const key of keysToShare) {
    if (query.has(key) && /^\d{1,3}(\.\d)?$/.test(query.get(key))) {
      start[key] = Number(query.get(key));
    }
  }
  // Range controls constrain incoming values. Set the crowding limit after
  // the browser has applied the min, max and step to the attendance value.
  fields.additional.value = start.additional;
  start.additional = fields.additional.valueAsNumber;
  preset(start);
  form.hidden = false;
  form.scenarioLink = () => {
    const url = new URL('/#visits', location.origin);
    for (const key of keysToShare) url.searchParams.set(key, fields[key].value);
    return url.href;
  };
})();
