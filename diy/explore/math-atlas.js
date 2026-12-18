(()=>{
  const data=window.MathAtlasData;
  if(!data)return;
  const persons=data.people.filter(p=>p.id!=='p-jiuzhang');
  const byId=new Map(data.people.map(p=>[p.id,p]));

  const categories={mentor:'师承与提携',collaboration:'合作与通信',debate:'争论与竞争',influence:'影响与发展',history:'译注与历史'};
  const $=id=>document.getElementById(id);
  document.querySelector('.toolbar').insertAdjacentHTML('beforebegin',`<section id="routes" class="study">
    <div class="tools"><button id="timeline-open" aria-expanded="false">沿年代浏览</button><button id="trace-open" aria-expanded="false">查找两人的联系</button><a href="#p-newton">从牛顿读起 →</a></div>
    <div id="timeline" hidden><p>按生年或最早活动年代粗排，古代人物年代可能有争议。</p><div id="eras" class="tools"></div><div id="born"></div></div>
    <div id="trace" hidden><div class="tools"><select id="from" aria-label="起点"></select> ↔ <select id="to" aria-label="终点"></select><select id="kind" aria-label="关系类别"><option value="all">全部关系</option></select><button id="find-link">查找路径</button></div>
    <p>双向查找图谱中经过关系最少的路径。连线只表示有记录的联系，不代表影响方向。</p><div id="connections" aria-live="polite"></div></div></section>`);
  for(const [button,panel]of [['timeline-open','timeline'],['trace-open','trace']]){
    $(button).onclick=()=>{
      const show=$(panel).hidden;
      for(const id of ['timeline','trace'])$(id).hidden=true;
      $(panel).hidden=!show;
      for(const id of ['timeline-open','trace-open'])$(id).setAttribute('aria-expanded',String(show&&id===button));
      if(panel==='trace')search();
    };
  }
  const year=p=>{
    const m=p.dates.match(/(前)?(\d+)/);
    if(!m)return Infinity;
    const value=Number(m[2]);
    const century=p.dates.includes('世纪') && value<30;
    return (m[1]?-1:1)*(century?(value-1)*100+50:value);
  };
  const personLink=p=>{const a=document.createElement('a');a.href='#'+p.id;a.textContent=p.name;return a};
  const eras=[-Infinity,1000,1600,1700,1800,1900,Infinity];
  for(let i=0;i<eras.length-1;i++){
    const button=document.createElement('button');button.textContent=i===0?'< 1000':i===5?'1900 +':eras[i]+' – '+(eras[i+1]-1);
    button.onclick=()=>{
      for(const b of $('eras').children)b.setAttribute('aria-pressed',String(b===button));
      $('born').replaceChildren();
      for(const p of persons.filter(p=>year(p)>=eras[i]&&year(p)<eras[i+1]).sort((a,b)=>year(a)-year(b))){
        const a=personLink(p),time=document.createElement('small');time.textContent=p.dates;a.append(time);$('born').append(a);
      }
    };
    $('eras').append(button);
  }
  $('eras').children[2].click();
  for(const p of persons.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN')))for(const key of ['from','to'])$(key).add(new Option(p.name,p.id));
  $('from').value='p-newton';$('to').value='p-leibniz';
  for(const [k,v] of Object.entries(categories))$('kind').add(new Option(v,k));
  function search(){
    const source=$('from').value,target=$('to').value,kind=$('kind').value;
    const prev=new Map([[source,null]]),queue=[source];
    for(const id of queue){
      if(prev.has(target))break;
      for(const e of data.relations){
        if(kind!=='all'&&kind!==e.category)continue;
        const other=e.from===id?e.to:e.to===id?e.from:null;
        if(other&&!prev.has(other)){prev.set(other,{id,e});queue.push(other)}
      }
    }
    const result=$('connections');result.replaceChildren();
    if(!prev.has(target)){result.textContent='在当前资料和筛选范围内没有找到路径。';return}
    let current=target;result.append(personLink(byId.get(target)));
    while(current!==source){
      const {id,e}=prev.get(current),note=document.createElement('span');note.textContent=e.label;
      result.prepend(personLink(byId.get(id)),note);current=id;
    }
  }
  for(const k of ['from','to','kind'])$(k).onchange=search;
  $('find-link').onclick=search;
})();
