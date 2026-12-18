(() => {
  const page = location.pathname.split('/')[2];
  const topics = {
    theseus: ['一艘船航行了许多年。今天换掉一块朽木，明天又换一块。换到第几块，它才不再是原来的船？','math-atlas','数学家关系图谱','https://classics.mit.edu/Plutarch/theseus.html','Plutarch · Theseus, 23'],
    mandelbulb: ['试着把幂次从 3 调到 8。伸出来的枝杈，有多少又像一颗小小的曼德尔球？','particle-swarm','粒子群优化','https://www.skytopia.com/project/fractal/mandelbulb.html','Daniel White · Mandelbulb'],
    benford: ['把城市按人口的首位数字分成九组。你猜，哪一组最长？','quantum-eraser','延迟选择量子擦除','https://doi.org/10.2307/984802','Benford · The Law of Anomalous Numbers'],
    kardashev: ['把地球当作起点，向右拖动滑尺。要用上整颗恒星的能量，我们还得走多远？','ooparts','时代错误遗物','https://ui.adsabs.harvard.edu/abs/1964SvA.....8..217K/abstract','Kardashev · 1964'],
    'quantum-eraser': ['先记录光子的落点，再把记录分组。屏幕上没有移动过的点，怎么排出了条纹？','benford','班福德定律','https://arxiv.org/abs/quant-ph/9903047','Kim et al. · A Delayed Choice Quantum Eraser'],
    ooparts: ['一堆锈蚀的齿轮、一只会变色的杯子、一片古老矿床。把它们放回各自的年代，看看证据能告诉我们什么。','theseus','忒修斯之船','https://www.nature.com/articles/s41598-021-84310-w','Freeth et al. · 2021'],
    'particle-swarm': ['一粒微尘只记得自己去过的最好位置。如果它还能听到同伴的消息，会走出怎样的路线？','ant-colony','蚁群算法','https://doi.org/10.1109/ICNN.1995.488968','Kennedy & Eberhart · 1995'],
    'ant-colony': ['两条路都能到达食物。没有谁在指挥，为什么越来越多的蚂蚁会走同一条路？','particle-swarm','粒子群优化','https://doi.org/10.1109/3477.484436','Dorigo et al. · Ant System'],
    'math-atlas': ['从牛顿走到莱布尼茨，沿途有通信、争论，也有后来者接过的问题。可以从一条关系读起。','mandelbulb','曼德尔球','https://mathshistory.st-andrews.ac.uk/','MacTutor · History of Mathematics']
  };
  if (!topics[page]) return;
  const [intro, next, title, url, source] = topics[page];
  const heading = document.querySelector('h1');
  heading.insertAdjacentHTML('afterend','<p class="opening">'+intro+'</p>');
  const main = document.querySelector('main');
  main.insertAdjacentHTML('beforeend','<nav class="further"><span>延伸阅读</span><a href="'+url+'" target="_blank" rel="noopener">'+source+' ↗</a><a href="/diy/'+next+'/"><span>接着玩</span> · <b>'+title+'</b> →</a></nav>');
  if (page === 'kardashev' || page === 'ooparts') {
    document.querySelector('.further').insertAdjacentHTML('beforeend','<a href="/2025/09/26/《人类简史》当下关于世界的一些思考/">《人类简史》当下关于世界的一些思考</a>');
  }
  if (page === 'theseus') {
    document.querySelector('.judgment').insertAdjacentHTML('afterend','<blockquote class="afterthought">如果身体、记忆和想法都在变，今天的你，还是十年前的你吗？</blockquote>');
    document.querySelector('.further').insertAdjacentHTML('beforeend','<a href="/2025/10/06/我为何而活/">我为何而活</a>');
  }
  if (page === 'ant-colony') document.querySelector('.further').insertAdjacentHTML('beforeend','<a href="https://github.com/plotly/datasets/blob/master/2014_us_cities.csv">Plotly · 2014 US cities</a> · <a href="https://github.com/johan/world.geo.json">GeoJSON</a>');
  if (document.querySelector('.playbar')) {
    const stage = document.querySelector('#stage');
    stage.before(document.querySelector('.playbar'));
    window.dispatchEvent(new Event('site-theme-change'));
  }
})();
