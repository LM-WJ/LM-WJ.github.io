(() => {
  const {$}=Lab, canvas=$('c');
  if (canvas.hidden) return;
  $('reset-view').insertAdjacentHTML('afterend',`<select id="stone" aria-label="材质"><option>矿石</option><option>白瓷</option><option>青铜</option><option>虹彩</option></select><button id="expand">全屏</button><button id="save-frame">保存图片</button>`);
  $('stone').onchange=()=>canvas.dispatchEvent(new CustomEvent('material',{detail:$('stone').selectedIndex}));
  $('save-frame').onclick=()=>canvas.dispatchEvent(new Event('save-frame'));
  const panel=canvas.parentElement;
  $('expand').onclick=async()=>{try{await panel.requestFullscreen()}catch{panel.classList.toggle('expanded')}};
  const exit=document.createElement('button');exit.textContent='退出全屏';exit.className='close-view';panel.append(exit);
  exit.onclick=()=>document.fullscreenElement?document.exitFullscreen():panel.classList.remove('expanded');
  document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.classList.remove('expanded')});
  document.querySelector('.work-notes').insertAdjacentHTML('beforebegin',`<section class="study plane-study"><canvas width="400" height="290" id="flat-set"></canvas><div><h2>从平面到立体</h2><p>平面上，给每个点一个复数 c，从零开始反复计算 z² + c。始终不逃向无穷远的点组成曼德布罗集。图中深色区域是有限次迭代的近似。</p><p>曼德尔球把类似的迭代搬进球坐标。换个幂次，看看棱脊怎样分叉。</p></div></section>`);
  const ctx=$('flat-set').getContext('2d'),im=ctx.createImageData(400,290);
  for(let j=0;j<290;j++)for(let i=0;i<400;i++){
    let x=0,y=0,k=0;
    while(k<90&&x*x+y*y<4){[x,y]=[x*x-y*y+(i-274)/123,2*x*y+(j-145)/123];k++}
    const t=k===90?0:Math.exp(-k*.047);im.data.set([18+230*t,61+188*t,66+180*t,255],4*(j*400+i));
  }
  ctx.putImageData(im,0,0);
})();
