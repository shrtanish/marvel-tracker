(() => {
  const menu = document.getElementById('backgroundMenu'), canvas = document.getElementById('multiverseCanvas');
  if (!menu || !canvas) return;
  const ctx = canvas.getContext('2d'), root = document.documentElement, motion = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = [...menu.querySelectorAll('[data-background]')];
  let mode = 'default', frame = 0, w = 0, h = 0, mx = .5, my = .45, active = false;
  let x = .5, y = .45, start = performance.now();
  const colors = ['#f9d38a','#77d8c7','#48a9b9','#e6a36e','#a4a5df'];
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    if(ctx) ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function draw(now) {
    frame = 0;
    if (!ctx || mode !== 'multiverse' || !w || !h) return;
    const t = motion.matches ? 0 : (now-start)/1000;
    x += ((active?mx:.55)-x)*.065; y += ((active?my:.42)-y)*.065;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='screen';
    if(!motion.matches){
      for(let i=0;i<65;i++){
        const u=(t*(.025+(i%7)*.004)+i*.618033)%1;
        const px=w*u, spread=Math.abs(u-.48);
        const py=h*(.46+Math.sin(u*9+i*2.4+t*.3)*spread*.48);
        const alpha=Math.sin(u*Math.PI)*(.12+(i%4)*.055);
        ctx.globalAlpha=alpha;ctx.fillStyle=colors[i%colors.length];
        ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=7;
        ctx.beginPath();ctx.arc(px,py,.6+(i%3)*.45,0,Math.PI*2);ctx.fill();
      }
      if(active){
        for(let i=0;i<8;i++){
          ctx.beginPath();
          for(let k=0;k<=48;k++){
            const u=k/48, angle=t*1.1+i*.785+u*2.8, radius=9+u*75;
            const px=x*w+Math.cos(angle)*radius,py=y*h+Math.sin(angle)*radius*.7;
            if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
          }
          ctx.strokeStyle=colors[i%colors.length];ctx.shadowColor=ctx.strokeStyle;
          ctx.shadowBlur=9;ctx.globalAlpha=.24;ctx.lineWidth=1.1;ctx.stroke();
        }
      }
    }
    ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(!motion.matches&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function refresh(){cancelAnimationFrame(frame);frame=0;if(mode==='multiverse'){resize();draw(performance.now());}}
  function apply(value){mode=value==='multiverse'?'multiverse':'default';root.dataset.mtBackground=mode;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.background===mode)));refresh();}
  let saved='default';try{saved=localStorage.getItem('mt-background')||'default';}catch(_){}
  apply(saved);
  buttons.forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.background);try{localStorage.setItem('mt-background',mode);}catch(_){}menu.open=false;menu.querySelector('summary').focus();}));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;});
  menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}});
  window.addEventListener('pointermove',e=>{if(mode!=='multiverse'||e.pointerType==='touch')return;const r=canvas.getBoundingClientRect();mx=(e.clientX-r.left)/Math.max(r.width,1);my=(e.clientY-r.top)/Math.max(r.height,1);active=my>=0&&my<=1;},{passive:true});
  document.addEventListener('pointerleave',()=>{active=false;});
  window.addEventListener('resize',refresh);document.addEventListener('visibilitychange',refresh);motion.addEventListener('change',refresh);
})();
