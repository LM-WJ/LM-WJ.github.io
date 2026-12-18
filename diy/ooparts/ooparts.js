(() => {
  'use strict';
  const {$,set,on,pressed}=Lab;let artifact='mechanism',cycle=0;
  const records={
    mechanism:{title:'安提基特拉机械',badge:'希腊 · 约两千年前',surprise:'一套手动驱动的青铜机械，能够表示天文周期。它在 1901 年从沉船中被发现；存世残片留下了复杂齿轮与铭文。',evidence:'X 射线成像、铭文和齿轮残片帮助研究者理解其历法与天文功能。复杂之处属于古希腊工程与天文知识；完整结构仍存在重建与研究问题。',source:'https://www.ucl.ac.uk/news/2021/mar/experts-recreate-mechanical-cosmos-worlds-first-computer',sourceLabel:'UCL：阅读机械研究 →'},
    cup:{title:'莱克格斯杯',badge:'罗马 · 公元 4 世纪',surprise:'同一只玻璃杯，在反射光下显绿，在透射光下显红。它的双色效果不是电子显示，也不是颜料被开关替换。',evidence:'玻璃中微量金、银颗粒改变了光的吸收和散射。现代材料分析解释了现象，但不意味着古代工匠拥有现代纳米科学理论。',source:'https://www.britishmuseum.org/collection/object/H_1958-1202-1',sourceLabel:'大英博物馆：查看藏品记录 →'},
    oklo:{title:'奥克洛天然核反应区',badge:'加蓬 · 约 20 亿年前',surprise:'人类发现核裂变之前很久，自然界已经在合适的铀矿床中发生过自持链式裂变。这些痕迹在 1972 年被识别。',evidence:'异常铀同位素比例与裂变产物是关键证据。当年的铀-235 比例较高，加上矿床几何条件与水的慢化作用，使自然反应成为可能。',source:'https://www.iaea.org/sites/default/files/publications/magazines/bulletin/bull59-2/5922627.pdf',sourceLabel:'IAEA：阅读天然核反应区说明 →'}
  };
  const stages=[['地下水进入','水进入铀矿层，提供中子慢化条件。'],['链式裂变增强','慢化后的中子更容易触发铀-235 裂变，释放能量和新的中子。'],['水减少，反应减弱','反应加热矿层，水的减少会削弱慢化作用，构成负反馈。'],['冷却与补水','矿层冷却后，水重新进入；条件合适时，循环可以重新开始。']];
  function gear(cx,cy,r,teeth,angle,color){let points=[];for(let i=0;i<teeth*4;i++){const a=i/(teeth*4)*Math.PI*2,rr=i%4===1||i%4===2?r:r-6;points.push(`${cx+rr*Math.cos(a)},${cy+rr*Math.sin(a)}`);}return `<g transform="rotate(${angle} ${cx} ${cy})"><polygon points="${points.join(' ')}" fill="${color}" stroke="#b6955c" stroke-width="1.3"/><circle cx="${cx}" cy="${cy}" r="${r*.65}" fill="#10282b"/><path d="M${cx-r*.6} ${cy}H${cx+r*.6}M${cx} ${cy-r*.6}V${cy+r*.6}" stroke="#b6955c" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="7" fill="#d5b47c"/></g>`;}
  function mechanism(){const months=Number($('months').value),angle=months*360,years=months*19/235;let svg='<title>朔望月与 19 年天文周期的示意</title><text class="stage-label" x="25" y="29">MECHANICAL CYCLES · 原理示意</text>';
    svg+=gear(155,180,87,24,angle,'#705b37')+gear(287,180,53,16,-angle*1.5,'#8b6f44')+gear(407,180,72,20,years*360,'#695336');
    svg+='<circle cx="558" cy="137" r="47" fill="none" stroke="#62837d"/><circle cx="558" cy="246" r="47" fill="none" stroke="#62837d"/>';
    for(const [y,a] of [[137,angle],[246,years*360]]){const radians=(a-90)*Math.PI/180;svg+=`<line x1="558" y1="${y}" x2="${558+37*Math.cos(radians)}" y2="${y+37*Math.sin(radians)}" stroke="#d7b472" stroke-width="3"/><circle cx="558" cy="${y}" r="4" fill="#d7b472"/>`;}
    svg+='<text x="558" y="78" text-anchor="middle">朔望月周期</text><text x="558" y="310" text-anchor="middle">太阳年周期</text><text x="290" y="311" text-anchor="middle">235 朔望月 ≈ 19 年</text>';
    set('month-label',`${months.toFixed(1)} / 235`);set('artifact-caption',`已经转过 ${months.toFixed(1)} 个朔望月，对应约 ${years.toFixed(2)} 年。齿轮与双指针用于说明周期比，不代表原机械的实际传动链。`);return svg;
  }
  function cup(){const mix=Number($('light').value)/100,color=`rgb(${Math.round(69+mix*112)},${Math.round(142-mix*83)},${Math.round(103-mix*30)})`,side=mix>.5?'透射光为主':'反射光为主';let svg=`<title>双色杯的光照效果示意：${side}</title><defs><radialGradient id="cupglow"><stop stop-color="${color}" stop-opacity=".42"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><text class="stage-label" x="25" y="29">DICHROIC GLASS · 原理示意</text><ellipse cx="330" cy="176" rx="145" ry="140" fill="url(#cupglow)"/><path d="M237 85H423L401 231Q330 279 259 231Z" fill="${color}" stroke="#d8bd83" stroke-width="2"/><ellipse cx="330" cy="85" rx="93" ry="17" fill="#1b3638" stroke="#d8bd83" stroke-width="5"/><path d="M270 107Q305 145 275 173T296 235M319 103Q365 146 327 174T344 248M380 103Q351 148 391 187T373 234" fill="none" stroke="#d0c89b" stroke-opacity=".65" stroke-width="5"/><path d="M321 259V283H290V297H370V283H339V259" fill="#b6955d"/>`;
    const start=mix>.5?570:75,end=mix>.5?440:215;for(let i=0;i<5;i++)svg+=`<path d="M${start} ${119+i*24}H${end}" stroke="#e8c56a" stroke-width="2" opacity=".65"/><path d="M${end+(start>end?7:-7)} ${115+i*24}L${end} ${119+i*24}L${end+(start>end?7:-7)} ${123+i*24}" fill="none" stroke="#e8c56a"/>`;
    svg+=`<text x="${mix>.5?550:100}" y="99" text-anchor="middle">光源</text><text x="330" y="331" text-anchor="middle">观察者在杯身正面 · ${side}</text>`;set('light-label',`透射光 ${Math.round(mix*100)}%`);$('light-options').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.light)===mix*100)));set('artifact-caption',mix===0?'正面照明：观察反射光，杯身显绿。':mix===1?'背面照明：光穿过玻璃，杯身显红。':'混合光照：这里用颜色插值展示两种照明效果之间的变化，不是测量得到的光谱。');return svg;
  }
  function oklo(){const wet=cycle===0||cycle===1,active=cycle===1;let svg='<title>地下水与天然裂变反应的反馈示意</title><text class="stage-label" x="25" y="29">NATURAL FISSION · 原理示意</text><path d="M20 82Q140 58 220 88T420 80T640 84V330H20Z" fill="#293f3c"/><path d="M20 153Q140 170 255 144T640 150M20 265Q210 248 345 277T640 269" fill="none" stroke="#627064" stroke-width="3"/><path d="M200 137Q330 105 462 145L434 248Q328 275 217 245Z" fill="#997847" opacity=".8"/>';
    if(wet)svg+='<path d="M48 98Q150 105 210 174T390 209T615 176" fill="none" stroke="#62a9bf" stroke-width="13" opacity=".5"/>';
    for(let i=0;i<18;i++){const x=235+(i*41)%186,y=155+(i*29)%75;svg+=`<circle cx="${x}" cy="${y}" r="8" fill="${active?'#efbf61':'#bcaa72'}"/><circle cx="${x}" cy="${y}" r="3" fill="#3a4132"/>`;if(active&&i%3===0)svg+=`<path d="M${x-18} ${y}H${x+18}M${x} ${y-18}V${y+18}" stroke="#ffdc86" stroke-width="1.5"/>`;}
    if(cycle===2)svg+='<path d="M274 146Q251 125 275 107T273 63M333 135Q310 105 335 87T332 48M393 142Q373 117 394 98T396 61" stroke="#bdc9bc" stroke-width="3" fill="none"/>';
    svg+=`<text x="330" y="303" text-anchor="middle">铀矿层 · ${stages[cycle][0]}</text>`;set('cycle-title',`${cycle+1} / 4 · ${stages[cycle][0]}`);set('cycle-note',stages[cycle][1]);$('cycle-steps').innerHTML=stages.map((_,i)=>`<span class="${i===cycle?'active':''}"></span>`).join('');set('artifact-caption',`${stages[cycle][0]}：${stages[cycle][1]} 画面中的亮点表示反应活跃程度，不是矿石真实的发光颜色。`);return svg;
  }
  function render(){const record=records[artifact];set('artifact-title',record.title);set('artifact-badge',record.badge);set('surprise',record.surprise);set('evidence',record.evidence);$('artifact-source').href=record.source;set('artifact-source',record.sourceLabel);for(const key of Object.keys(records))$(key+'-controls').hidden=key!==artifact;$('artifact-scene').innerHTML=artifact==='mechanism'?mechanism():artifact==='cup'?cup():oklo();}
  $('artifacts').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{artifact=b.dataset.artifact;pressed('artifacts',b);render();}));
  let frame=0,goal=0;
  function stopCrank(){cancelAnimationFrame(frame);frame=0}
  on('months','input',()=>{stopCrank();render()});
  on('crank','click',()=>{
    const start=performance.now(),from=Number($('months').value);
    goal=Math.min(235,(frame?goal:from)+1);
    stopCrank();
    function tick(now){
      const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(0,Math.min(1,(now-start)/820));
      $('months').value=from+(goal-from)*t*t*(3-2*t);
      render();
      frame=t<1?requestAnimationFrame(tick):0;
    }
    tick(start);
  });
  $('artifacts').addEventListener('click',stopCrank);
  on('mechanism-reset','click',()=>{stopCrank();$('months').value=0;render()});
  on('light','input',render);$('light-options').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{$('light').value=b.dataset.light;render();}));on('cycle-next','click',()=>{cycle=(cycle+1)%stages.length;render();});on('cycle-reset','click',()=>{cycle=0;render();});render();
})();
