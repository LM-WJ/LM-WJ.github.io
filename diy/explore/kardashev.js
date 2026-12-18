(() => {
  const svg=document.getElementById('cosmos'),stage=svg.parentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  stage.insertAdjacentHTML('beforeend',`<div class="sky-controls">
    <button type="button" id="journey">自动巡航</button>
    <button type="button" id="still">暂停</button>
  </div>`);
  const tour=document.getElementById('journey'),pause=document.getElementById('still');
  let frozen=false;
  function motion(){tour.hidden=pause.hidden=reduce.matches}
  reduce.addEventListener('change',motion);motion();
  tour.onclick=()=>{
    frozen=false;pause.textContent='暂停';tour.textContent='结束巡航';
    svg.dispatchEvent(new Event('tour'));
  };
  svg.addEventListener('tour-end',()=>{tour.textContent='自动巡航'});
  pause.onclick=()=>{
    frozen=!frozen;pause.textContent=frozen?'继续':'暂停';
    svg.dispatchEvent(new CustomEvent('freeze',{detail:frozen}));
  };

  const canvas=document.createElement('canvas'),overlay=document.createElement('canvas');
  const ctx=overlay.getContext('2d');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
  if(!gl)return;
  const base='/diy/kardashev/';
  const shader=(type,source)=>{
    const sh=gl.createShader(type);
    gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  // A circular orbit is projected into the tilted sky plane. The back arc
  // is hidden by the stellar disc; individual panels follow the same orbit.
  function swarm(x,y,r,k,t){
    const strength=smooth(1.42,2,k)*(1-smooth(2.05,2.52,k));
    if(!strength||r<3)return;
    ctx.save();ctx.translate(x,y);
    for(let j=0;j<4;j++){
      const radius=r*(1.46+j*.42);
      const tilt=[.21,-.45,.66,-.13][j],incline=[.34,.49,.27,.72][j];
      ctx.save();ctx.rotate(tilt);
      const count=26+j*9;
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+t*.39/(1+j*.47)+j;
        const s=Math.sin(a),c=Math.cos(a);
        const px=c*radius,py=s*incline*radius;
        if(s<0&&Math.hypot(px,py)<r)continue;
        const depth=(1+s)*.5;
        ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(incline*c,-s));
        const size=r*(.020+.034*depth);
        ctx.globalAlpha=strength*(.45+.51*depth);
        ctx.fillStyle='#090e1b';ctx.fillRect(-size,-size*.37,size*2,size*.74);
        ctx.fillStyle='#f9bd69';ctx.fillRect(-size,-size*.39,size*2,Math.max(.65,size*.14));
        ctx.fillStyle='#8f9ea3';ctx.fillRect(-.4,-size*.4,.8,size*.8);
        if(Math.sin(a*5.+t*.56)>.934){
          ctx.shadowColor='#ffaf49';ctx.shadowBlur=size*2;ctx.fillStyle='#fff6c2';
          ctx.beginPath();ctx.arc(0,0,Math.max(.7,size*.27),0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Illustrative orbital infrastructure fades in as the planet approaches Type I.
  function network(x,y,r,k,t){
    const strength=smooth(.76,1,k)*(1-smooth(1.1,1.52,k));
    if(strength===0||r<8)return;
    ctx.save();ctx.translate(x,y);
    for(let j=0;j<3;j++){
      ctx.save();ctx.rotate([-.38,.87,-1.15][j]);
      const a=r*(1.32+.12*j),b=a*(.31+j*.065);
      for(let i=0;i<24;i++){
        const u=i*Math.PI/12+t*(.21+j*.08);
        const px=Math.cos(u)*a,py=Math.sin(u)*b;
        if(py<0&&Math.hypot(px,py)<r)continue;
        ctx.globalAlpha=strength*.27;ctx.strokeStyle='#acdcff';ctx.lineWidth=.8;
        ctx.beginPath();ctx.ellipse(0,0,a,b,0,u-.042,u+.041);ctx.stroke();
        ctx.globalAlpha=strength*(.54+.42*Math.cos(i*23.+t*.9));
        ctx.fillStyle=i%4?'#a5ddff':'#ffe4ab';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=5;
        ctx.beginPath();ctx.arc(px,py,Math.max(1,r*.011),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      }
      ctx.restore();
    }
    ctx.restore();
  }
  async function load(){
    const [fragment,...images]=await Promise.all([
      fetch(base+'universe.glsl').then(r=>{if(!r.ok)throw Error(r.status);return r.text()}),
      ...['day','night','clouds'].map(async name=>{const img=new Image();img.src=base+name+'.webp';await img.decode();return img})
    ]);
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,`#version 300 es
      void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc=name=>gl.getUniformLocation(program,name);
    let seed=4913;
    const noise=Uint8Array.from({length:256*256*2},()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed>>>24});
    ['albedo','lights','clouds','grain'].forEach((key,i)=>{
      const target=gl.TEXTURE_2D;
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(target,gl.createTexture());
      if(i===3)gl.texImage2D(target,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,noise);
      else gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,i===3?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,i===3?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
      if(i!==3)gl.generateMipmap(target);
      gl.uniform1i(loc(key),i);
    });
    const res=loc('resolution'),time=loc('seconds'),level=loc('level'),planet=loc('globe'),star=loc('sun');
    let last=-1,lastK=-1,width=0,height=0;
    const draw=(k,t)=>{
      if(!width||!height||gl.isContextLost())return;
      if(k===lastK&&t-last<.032)return;
      last=t;lastK=k;
      const turn=smooth(1.05,1.94,k),far=smooth(2,2.91,k);
      const gx=.49*turn*(1-.37*far),gy=-.075*turn;
      const gr=(.395-.105*smooth(0,1.1,k))*Math.pow(1-turn,2.05);
      const sx=-.64*(1-turn)+.225*far,sy=.085*(1-turn)+.053*far;
      const sr=.198*smooth(1.13,1.84,k)*Math.pow(1-far,2.15);
      gl.uniform2f(res,width,height);gl.uniform1f(time,t);gl.uniform1f(level,k);
      gl.uniform3f(planet,gx,gy,gr);gl.uniform3f(star,sx,sy,sr);
      gl.drawArrays(gl.TRIANGLES,0,3);
      ctx.clearRect(0,0,width,height);
      network(width*.5+gx*height,(.5-gy)*height,gr*height,k,t);
      swarm(width*.5+sx*height,(.5-sy)*height,sr*height,k,t);
    };
    const resize=()=>{
      const ratio=Math.min(2,Math.max(1.15,devicePixelRatio),1190/Math.max(1,stage.clientWidth));
      width=canvas.width=overlay.width=Math.round(stage.clientWidth*ratio);
      height=canvas.height=overlay.height=Math.round(stage.clientHeight*ratio);
      gl.viewport(0,0,width,height);lastK=-1;
      svg.dispatchEvent(new CustomEvent('space-renderer',{detail:draw}));
    };
    canvas.className='universe';overlay.className='collectors';
    for(const c of [canvas,overlay])c.setAttribute('aria-hidden','true');
    stage.append(canvas,overlay);stage.classList.add('sky-ready');
    const observer=new ResizeObserver(resize);observer.observe(stage);resize();
    canvas.addEventListener('webglcontextlost',()=>{
      observer.disconnect();canvas.remove();overlay.remove();stage.classList.remove('sky-ready');
      svg.dispatchEvent(new CustomEvent('space-renderer',{detail:null}));
    });
    document.querySelector('.work-notes').insertAdjacentHTML('beforebegin',`<p class="source-note">地表和云层 · <a href="https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets">Three.js</a>　夜灯 · <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">NASA Earth Observatory · Black Marble 2016</a></p>`);
  }
  load().catch(error=>console.warn('Using SVG sky:',error));
})();
