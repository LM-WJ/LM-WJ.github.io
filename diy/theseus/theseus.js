(() => {
  'use strict';
  const {$,set,on,pressed}=Lab,total=24,replaced=Array(total).fill(false);let vote=null;
  function boat(isA,rebuild) {
    const id=isA?'a':'b';
    const grain=(name,wood,ink)=>`<pattern id="${id+name}" width="61" height="17" patternUnits="userSpaceOnUse">
      <path fill="${wood}" d="M0 0h61v17H0z"/><g fill="none" stroke="${ink}" stroke-width=".8">
      <path d="M0 3Q8 1 20 3T45 3L61 3M0 8Q15 9 22 7T40 9L61 8M0 13Q13 14 20 12T44 13H61"/>
      <ellipse cx="32" cy="8" rx="5" ry="2"/></g></pattern>`;
    let svg=`<defs>${grain('old','#99623a','#67391f')}${grain('fresh','#f3d69c','#d2a361')}
      <linearGradient id="${id}sail" x2="0" y2="1"><stop stop-color="#fffdf3"/><stop offset="1" stop-color="#dfc598"/></linearGradient></defs>
      <path d="M5 210q50-11 100 0t100 0t145 0v23H5Z" fill="#a1c9c1" opacity=".58"/>
      <g class="tide" fill="none" stroke="#4f9495" opacity=".72">${Array.from({length:14},(_,j)=>`<path d="M${(j*67)%301} ${216+j%4*6}q12 4 23 0t23 0"/>`).join('')}</g>`;
    if (!rebuild) svg+='<text x="180" y="110" text-anchor="middle" class="axis-text">旧木板暂存中</text>';
    svg+='<g class="rig">';
    if(rebuild) svg+=`<g opacity="${isA?1:.28+.72*replaced.filter(Boolean).length/total}" stroke="#664a32" stroke-linejoin="round">
      <path d="M176 152V9h5v143M178 12l58 8-58 7" fill="#ac5136"/>
      <path d="M40 153L178 20 316 151M53 149L97 43 74 151M277 149L262 32 293 150" fill="none"/>
      <path d="M98 42L260 31Q233 79 271 130Q181 112 88 139Q116 96 98 42Z" fill="url(#${id}sail)"/>
      <path d="M117 42Q135 86 111 133L127 130Q148 88 134 40M225 34Q205 80 231 124L245 126Q217 80 241 33" fill="#b75f43" stroke="none"/>
      <path d="M86 43L272 30M30 147H329" stroke-width="4"/>
      <path d="M147 43Q159 80 139 127M169 41Q175 90 163 124M197 38Q186 87 200 122" stroke="#9d835f" fill="none" opacity=".52"/>
      <path d="M29 150Q10 143 18 103Q28 124 43 127L41 146M317 150L343 117Q332 156 309 171" fill="#985633"/>
      <path d="M20 146H333L316 152H40Z" fill="#ce9656"/>
      ${Array.from({length:14},(_,i)=>`<circle cx="${54+i*19}" cy="144" r="4" fill="${i%2?'#b55935':'#e0bc76'}"/>`).join('')}</g>`;
    svg+='</g><g>';
    for(let row=0;row<4;row++)for(let col=0;col<6;col++){
      const i=row*6+col,filled=isA||replaced[i],fresh=isA&&replaced[i];
      const x=(r,c)=>24+r*17+c*(312-r*34)/6,y=151+row*17;
      const d=`M${x(row,col)} ${y}L${x(row,col+1)} ${y} ${x(row+1,col+1)} ${y+16} ${x(row+1,col)} ${y+16}Z`;
      svg+=`<path d="${d}" fill="${filled?'url(#'+id+(fresh?'fresh':'old')+')':'none'}" stroke="${filled?'#69462c':'#877860'}" stroke-dasharray="${filled?'none':'3 3'}" opacity="${filled?1:.6}" ${isA?`role="button" tabindex="0" aria-pressed="${fresh}" data-board="${i}" aria-label="第 ${i+1} 块船板，${fresh?'新木板，点击恢复原板':'原始木板，点击替换'}"`:''}><title>第 ${i+1} 块 · ${filled?(fresh?'新板':'原板'):'尚未收集'}</title></path>`;
    }
    return svg+'</g>';
  }
  function render(message){const n=replaced.filter(Boolean).length,rebuild=$('rebuild').checked;
    // Remember the focused plank across SVG updates so keyboard users can continue.
    const focused=document.activeElement&&document.activeElement.dataset.board;
    $('boat-a').innerHTML=boat(true,true);$('boat-b').innerHTML=boat(false,rebuild);
    if(focused!==undefined)$('boat-a').querySelector(`[data-board="${focused}"]`).focus();
    $('replacement').value=n;set('replacement-label',`${n} / ${total}`);set('a-material',`原始木板 ${total-n} / ${total} · ${((total-n)/total*100).toFixed(0)}%`);set('b-material',`${rebuild?'已收集':'暂存'}原始木板 ${n} / ${total}`);$('a-meter').style.width=(total-n)/total*100+'%';$('b-meter').style.width=n/total*100+'%';set('b-title',rebuild?'B · 旧板重建的船':'B · 拆下来的原始材料');set('b-note',!rebuild?'还没有开始重建':n===total?'原始材料齐全，但重建历史不同':'仍在重建，尚未形成完整船只');$('replace-next').disabled=n===total;set('boat-status',message||`已经替换 ${n} 块。${n===total?'A 的所有木板都变了，航行的历史却延续下来。':'点击 A 船中的木板，可以替换或撤回。'}`);
    const notes={history:'重视历史连续性：A 的航行和修理一直延续；B 的组装开启了另一段历史。',material:`重视原始材料：A 保留 ${total-n} 块，${rebuild?'B 收集':'仓库暂存'} ${n} 块。你会在哪里划定“还是原物”的界线？`,form:n===total&&rebuild?'重视形状与功能：A 与 B 都完整了。形状相同就代表同一个物体吗？':'重视形状与功能：A 仍是一艘完整船；旧板还在收集。等重建完成，再比较两艘船。'};set('criterion-note',notes[$('criterion').value]);
    set('vote-result',vote?`你的选择：${{A:'A · 一直航行的船',B:'B · 旧板重建的船',both:'两艘都是',neither:'两艘都不是'}[vote]}。继续换板，看看自己的判断会不会改变。`:'这是你的个人选择，没有排行榜或多数人的正确答案。');
  }
  function toggleBoard(target){const board=target.closest('[data-board]');if(!board)return;const i=Number(board.dataset.board);replaced[i]=!replaced[i];render(`第 ${i+1} 块木板${replaced[i]?'已替换，旧板转入收集区':'已恢复，撤回了这一步替换'}。`);}
  on('boat-a','click',e=>toggleBoard(e.target));on('boat-a','keydown',e=>{if(e.target.hasAttribute('data-board')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleBoard(e.target);}});on('replacement','input',()=>{const n=Number($('replacement').value);replaced.forEach((_,i)=>replaced[i]=i<n);render();});on('replace-next','click',()=>{const i=replaced.indexOf(false);if(i>=0){replaced[i]=true;render();}});on('reset','click',()=>{replaced.fill(false);vote=null;$('votes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));render();});on('rebuild','change',()=>render());on('criterion','change',()=>render());$('votes').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{vote=b.dataset.vote;pressed('votes',b);render();}));render();
})();
