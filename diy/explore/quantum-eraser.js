(()=>{
  const {$}=Lab;
  const stage=$('histogram').closest('.workbench-stage');
  stage.insertAdjacentHTML('beforebegin',`<section class="study" id="beam">
  <div class="tools"><button data-mode="all">① 记录落点</button><button data-mode="D1">② 对照伙伴</button><button data-mode="D12">③ 合并条纹</button></div>
  <svg viewBox="0 0 620 196" role="img" aria-label="光子配对与分组示意">
    <g stroke="currentColor" stroke-width="2" fill="none"><path d="M18 96H92M99 55V80M99 112V137M99 88V104"/><path d="M112 84Q200 -8 310 29H550M112 108Q210 17 310 29" stroke="#b87635"/></g>
    <g stroke-width="2.5" fill="none" stroke="#108578">
    <path data-ray="D3" d="M112 84L205 86L320 63H550"/><path data-ray="D4" d="M112 108L205 155L320 180H550"/>
    <path data-ray="D1 D2" d="M112 84L205 86L346 120L205 155L112 108"/>
    <path data-ray="D1" d="M346 120L470 100H550"/><path data-ray="D2" d="M346 120L470 140H550"/></g>
    <g fill="currentColor" font-size="19"><text x="20" y="80">S</text><text x="77" y="64">A</text><text x="77" y="134">B</text>
    ${[0,3,1,2,4].map((n,i)=>'<text x="563" y="'+([29,63,100,140,180][i]+6)+'">D'+n+'</text>').join('')}</g>
    <g stroke="#af8549" stroke-width="6"><path d="M196 77l18 18M196 164l18-18M335 131l22-22"/></g>
  </svg>
  <p>示意图中，D0 记录落点。点击 D1 或 D2 对照互补条纹，D3、D4 则保留路径信息。</p></section>`);
  const modes=[...$('beam').querySelectorAll('button')];
  function highlight(mode){
    for(const p of $('beam').querySelectorAll('[data-ray]')){
      const lit=mode==='all'||p.dataset.ray.includes(mode)||mode==='D12'&&/D[12]/.test(p.dataset.ray);
      p.style.opacity=lit?1:.13;p.classList.toggle('live',lit&&mode!=='all');
    }
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===(mode==='all'||mode==='D12'?mode:'D1'))));
  }
  $('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b)highlight(b.dataset.filter)});
  modes.forEach(b=>b.onclick=()=>{
    const mode=b.dataset.mode;
    if(mode==='all'&&$('add').disabled)$('reset').click();
    if(mode==='all'||Number($('total-count').textContent.replace(/\D/g,''))<1000)for(let i=0;i<4;i++)$('add').click();
    if($('play').getAttribute('aria-pressed')==='true')$('play').click();
    $('filters').querySelector('[data-filter="'+mode+'"]').click();
  });
  highlight('all');
  document.querySelector('.work-notes').insertAdjacentHTML('beforebegin','<blockquote class="afterthought">后来改变的是筛选记录的方式。单看 D0 的全部落点，读不出伙伴的测量结果，也不能把消息传回过去。</blockquote>');
})();
