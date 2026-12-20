// One controller per landing page. It never takes over native scrolling.
function startMotion(home) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = home.querySelector('.hero');
  const toggle = home.querySelector('#motion');
  const preview = home.querySelector('.preview');
  const canvas = hero.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const clamp = n => Math.max(0, Math.min(1, n));
  const sections = [...home.querySelectorAll('.intro')];
  const targets = [...home.querySelectorAll('.intro > small, .intro > h2, .intro > p, .intro > .actions, .companies a, .tiles a')];
  const controller = new AbortController();
  const signal = controller.signal;
  let frame = 0, dustFrame = 0, enabled, width, height, lastPaint = 0, travel = 0;
  let elapsed = 0;
  const dust = Array.from({length:70}, () => ({
    x: Math.random() * 2 - 1, y: Math.random(), z: .55 + Math.random()*1.3,
    phase: Math.random() * Math.PI * 2
  }));

  // Slow rising specks. Nearer lights move faster and fall out of focus.
  function paint(now) {
    dustFrame = 0;
    if (!enabled || !ctx || document.hidden || travel >= 1) return;
    dustFrame = requestAnimationFrame(paint);
    if (now - lastPaint < 33) return;
    elapsed += Math.min(50, now - lastPaint) / 1000;
    lastPaint = now;
    ctx.clearRect(0,0,width,height);
    for (const point of dust) {
      const {x,y,z,phase} = point;
      const drift = Math.sin(elapsed*.45 + phase);
      const u = (y + elapsed*.019/z) % 1;
      const px = width*(.62+x*.54/z) + (drift*14 + Math.sin(elapsed*.15)*22)/z;
      const py = height*(1-u + travel*.29/z);
      if (px < 0 || px > width || py < 0 || py > height) continue;
      const alpha = Math.sin(u*Math.PI) * (.24 + drift*.14);
      const radius = 1.15/z;
      const glow = ctx.createRadialGradient(px,py,0,px,py,radius*4);
      glow.addColorStop(0,'rgba(255,222,174,'+alpha+')');
      glow.addColorStop(.32,'rgba(255,177,101,'+alpha*.32+')');
      glow.addColorStop(1,'rgba(255,151,75,0)');
      ctx.fillStyle=glow;
      ctx.fillRect(px-radius*4,py-radius*4,radius*8,radius*8);
    }
  }

  // Read geometry together, then update CSS. Values follow the scroll position
  // in both directions and remain stable if the reader stops halfway.
  function update() {
    frame = 0;
    if (!enabled) return;
    const vh = window.innerHeight;
    const top = hero.getBoundingClientRect().top;
    const card = preview.getBoundingClientRect();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const positions = targets.map(node => {
      const previous = Number(node.style.getPropertyValue('--reveal') || 1);
      return node.getBoundingClientRect().top - (1-previous)*36;
    });
    const distances = sections.map(section => section.getBoundingClientRect().top);
    travel = clamp(-top / height);
    home.style.setProperty('--progress',clamp(window.scrollY/maxScroll));
    hero.style.setProperty('--depth',Math.round(travel*height*.37)+'px');
    hero.style.setProperty('--lift',Math.round(travel*height*.12)+'px');
    hero.style.setProperty('--fade',1-clamp((travel-.08)/.53));
    hero.style.setProperty('--shade',clamp((travel-.22)/.78));
    const t = clamp((vh-card.top) / Math.min(vh*.48,card.height*.94));
    preview.style.setProperty('--entry',1-t);
    preview.style.setProperty('--sweep',t*180-40+'%');
    sections.forEach((section,i)=>{
      section.style.setProperty('--glow',1-clamp(Math.abs(distances[i]-vh*.12)/vh));
    });
    targets.forEach((node,i)=>{
      const start=clamp((vh-positions[i])/(vh*.25));
      const amount = node.matches(':focus-within')?1:1-(1-start)**3;
      node.style.setProperty('--reveal',amount);
    });
    if (!dustFrame && travel < 1 && !document.hidden && ctx) dustFrame=requestAnimationFrame(paint);
  }
  function queue() {
    if (enabled && !frame) frame=requestAnimationFrame(update);
  }
  function resize() {
    width = hero.offsetWidth;
    height = hero.offsetHeight;
    if(ctx && enabled) {
      const scale=Math.min(1.5,window.devicePixelRatio||1);
      canvas.width=Math.round(width*scale);
      canvas.height=Math.round(height*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
    }
    queue();
  }
  function cancel() {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(dustFrame);
    frame=dustFrame=0;
  }
  let paused = read('motion')==='off';
  function setMode() {
    cancel();
    enabled=!reduce.matches && !paused;
    toggle.hidden=reduce.matches;
    toggle.title=enabled?'Pause animations':'Play animations';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.innerHTML=enabled?'<svg viewBox="0 0 20 20"><path d="M6 4v12M14 4v12"/></svg>':'<svg viewBox="0 0 20 20"><path d="M6 4l10 6-10 6Z"/></svg>';
    home.classList.toggle('moving',enabled);
    if(!enabled) targets.forEach(node=>node.style.removeProperty('--reveal'));
    resize();
  }
  toggle.addEventListener('click',()=>{
    paused=!paused;
    save('motion',paused?'off':'on');
    setMode();
  },{signal});
  window.addEventListener('scroll',queue,{passive:true,signal});
  window.addEventListener('resize',resize,{signal});
  document.addEventListener('visibilitychange',queue,{signal});
  home.addEventListener('focusin',queue,{signal});
  reduce.addEventListener('change',setMode,{signal});
  setMode();
  return () => {controller.abort();cancel();};
}
