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
    const cx = w*.55, cy = h*.42;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'screen';
    for(let i=0;i<58;i++){
      const a=i*2.39996, phase=t*.18+i*.31, reach=Math.hypot(w,h)*.72;
      ctx.beginPath();
      for(let j=0;j<=32;j++){
        const u=j/32, r=12+u*reach, angle=a+Math.sin(u*5+phase)*.19+(1-u)*.6;
        const px=cx+Math.cos(angle)*r, py=cy+Math.sin(angle)*r*.68;
        const dx=px-x*w, dy=py-y*h, influence=active&&!motion.matches?Math.exp(-(dx*dx+dy*dy)/18000)*.85:0;
        const xx=x*w+dx*Math.cos(influence)-dy*Math.sin(influence), yy=y*h+dx*Math.sin(influence)+dy*Math.cos(influence);
        if(j===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
      }
      ctx.strokeStyle=colors[i%colors.length];ctx.globalAlpha=.13+(i%5)*.055;ctx.lineWidth=1+(i%4)*1.3;ctx.stroke();
    }
    if(active&&!motion.matches){
      for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(x*w,y*h,22+i*13,12+i*8,t*.8+i*.5,0,Math.PI*1.5);ctx.strokeStyle=colors[i];ctx.globalAlpha=.38-i*.05;ctx.lineWidth=1.5;ctx.stroke();}
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    const shade=ctx.createLinearGradient(0,h*.45,0,h);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#0e0e12');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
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
