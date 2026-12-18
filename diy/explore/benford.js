(async()=>{
  const {$}=Lab;
  const samples=await fetch('/diy/explore/samples.json').then(r=>r.json());
  const datasets={
    cities:['美国城市人口 · 3,228 条','https://github.com/plotly/datasets/blob/master/2014_us_cities.csv','Plotly · 2014 US cities'],
    area:['国家和地区面积 · 平方千米','https://data.worldbank.org/indicator/AG.SRF.TOTL.K2','World Bank · 2021 · CC BY 4.0'],
    rivers:['北美河流长度 · 英里','https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/rivers.html','R datasets · rivers']
  };
  const box=document.querySelector('.workspace');
  document.querySelector('.panel-head').insertAdjacentHTML('beforebegin',`<section id="guess" class="study"><div class="tools"></div><p aria-live="polite"></p><a id="data-link"></a></section>`);
  const guess=$('guess'),row=guess.firstChild;
  row.insertAdjacentHTML('beforebegin',`<div class="studio-cities">
    <span>纽约<b><i>8</i>,287,238</b></span>
    <span>芝加哥<b><i>2</i>,705,627</b></span>
    <span>费城<b><i>1</i>,539,313</b></span>
  </div>`);
  const result=guess.querySelector('p');
  for(const [key,[label]]of Object.entries(datasets))$('dataset').add(new Option(label,key),$('dataset').querySelector('[value=custom]'));
  $('dataset').value='cities';
  const run=()=>{
    const kind=$('dataset').value,real=samples[kind],link=$('data-link');
    link.hidden=!real;$('generate').hidden=!!real;
    if(!real)return;
    $('sample-control').hidden=true;
    const [label,url,credit]=datasets[kind];
    link.href=url;link.textContent=credit+' ↗';
    window.dispatchEvent(new CustomEvent('benford-sample',{detail:{values:real,label}}));
  };
  $('dataset').addEventListener('change',()=>{run();result.textContent='';row.hidden=true});
  $('dataset').dispatchEvent(new Event('change'));
  row.hidden=false;
  const heading=document.querySelector('.panel-head');
  box.hidden=heading.hidden=true;
  for(let i=1;i<=10;i++){
    const b=document.createElement('button');b.textContent=i===10?'直接看看':i;row.append(b);
    b.onclick=()=>{
      heading.hidden=box.hidden=false;row.hidden=true;
      result.replaceChildren();
      for(const text of [(i===1?'猜对了！':i===10?'':'再看一眼最高的那根柱子。'),'这份人口样本里，首位是 1 的城市最多。换成均匀随机数再试一次，看看差别。']){const part=document.createElement('span');part.textContent=text;result.append(part,' ')}
    };
  }
})().catch(()=>{/* Synthetic data and manual input remain available. */});
