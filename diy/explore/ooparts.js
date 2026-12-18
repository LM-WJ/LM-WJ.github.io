(()=>{
  const {$}=Lab,stage=$('artifact-scene').parentNode;
  const cases={
    mechanism:['fragment','reconstruction','demo'],
    cup:['cup','demo'],oklo:['oklo','demo']
  };
  const labels={fragment:'残片实拍',reconstruction:'复原想象图',demo:'动手演示',oklo:'矿区示意',cup:'藏品插画'};
  const history={
    mechanism:'1901 年，希腊安提基特拉岛外的沉船打捞出一批青铜残片。图中可辨认出轮齿，完整外壳的形状仍属推测。',
    cup:'罗马时代，确切出土地点不详。1958 年入藏大英博物馆。试试把光源移到杯子背后。',
    oklo:'1972 年，加蓬奥克洛。矿石中异常的铀同位素比例，留下了远古天然裂变的线索。'};
  stage.insertAdjacentHTML('beforebegin','<div class="tools" id="views"></div><figure id="plate"><img alt=""><figcaption class="source-note"></figcaption></figure><p class="source-note" id="history-note"></p>');
  const controls=$('artifacts').parentNode;
  document.querySelector('.panel-head').before(controls);
  controls.classList.add('gallery-nav');
  const credit='<a href="https://commons.wikimedia.org/wiki/File:NAMA_Machine_d%27Anticyth%C3%A8re_1.jpg">Marsyas · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.5/">CC BY 2.5</a> · WebP';
  function select(key){
    $('views').replaceChildren();$('history-note').textContent=history[key];
    for(const id of cases[key]){
      const button=document.createElement('button');button.textContent=labels[id];$('views').append(button);
      button.onclick=()=>{
        const live=id==='demo';stage.hidden=!live;$('plate').hidden=live;$('artifact-caption').hidden=!live;
        for(const b of $('views').children)b.setAttribute('aria-pressed',String(b===button));
        if(!live){
          const img=$('plate').firstChild;img.src='/diy/explore/'+id+'.webp';img.alt=$('artifact-title').textContent;
          $('plate').lastChild.innerHTML=id==='fragment'?credit:'展览插画 · 形态与细节仅作示意';
        }
      };
    }
    $('views').firstChild.click();
  }
  for(const b of $('artifacts').children)b.addEventListener('click',()=>select(b.dataset.artifact));
  for(const id of Object.keys(cases)){
    for(const event of ['input','click'])$(id+'-controls').addEventListener(event,()=>{if(!stage.hidden)return;$('views').lastChild.click()});
  }
  select('mechanism');
})();
