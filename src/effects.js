// Shared motion. GSAP, ScrollTrigger, SplitText and Lenis are loaded from vendor/.
// Hidden starting states are only ever set here, so the page stays readable if a
// library is missing or the visitor prefers reduced motion.
const calm=()=>!window.gsap||matchMedia('(prefers-reduced-motion: reduce)').matches;

function homeEffects(home,{on,reduced}){
  const root=document.documentElement;
  const top=y=>window.scrollTo({top:y,behavior:'instant'});
  if(calm())return {refresh(){},stop(){},glide:y=>window.scrollTo({top:y,behavior:reduced?'instant':'smooth'}),jump:top};
  gsap.registerPlugin(ScrollTrigger,SplitText);
  home.classList.add('animated');
  let lenis=null;
  // Touch screens already scroll smoothly. Lenis evens out mouse wheels.
  if(window.Lenis&&matchMedia('(pointer: fine)').matches)lenis=new Lenis({lerp:.11,anchors:false});
  const pulse=time=>lenis?.raf(time*1000);
  lenis?.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(pulse);
  const splits=[];
  const context=gsap.context(()=>{
    // The white line rises word by word, then the gold line is drawn and catches the light.
    function pairline(node,trigger,delay=0){
      const white=node.querySelector('span'), golden=node.querySelector('em');
      const split=SplitText.create(white,{type:'words',mask:'words',wordsClass:'word'});
      splits.push(split);
      return gsap.timeline({delay,scrollTrigger:trigger,onComplete(){split.revert();golden.classList.add('lit');}})
        .from(split.words,{yPercent:115,duration:.85,stagger:.06,ease:'power4.out'})
        .fromTo(golden,{clipPath:'inset(-12% 100% -24% -4%)',x:-18},
          {clipPath:'inset(-12% -6% -24% -4%)',x:0,duration:1,ease:'power3.inOut',clearProps:'clipPath,transform'},'<.16');
    }
    const lead=home.querySelector('.lead');
    pairline(lead.querySelector('h1'),null,.12);
    gsap.from(lead.querySelectorAll('p,.links'),{opacity:0,y:22,duration:.8,stagger:.12,delay:.75,ease:'power3.out',clearProps:'all'});
    gsap.from(home.querySelector('.stage-foot'),{opacity:0,duration:1,delay:1.2,clearProps:'all'});
    for(const h2 of home.querySelectorAll('section:not(.stage) .pairline'))
      pairline(h2,{trigger:h2,start:'top 84%',once:true});

    for(const label of home.querySelectorAll('section:not(.stage) .kicker'))
      ScrollTrigger.create({trigger:label,start:'top 88%',once:true,onEnter:()=>decode(label)});
    // Fields come into focus out of the frost.
    for(const block of home.querySelectorAll('.sim'))
      gsap.from(block,{opacity:0,filter:'blur(14px)',duration:1.1,ease:'power2.out',clearProps:'all',scrollTrigger:{trigger:block,start:'top 86%',once:true}});

    // The ticker leans with the speed of the scroll.
    const belt=home.querySelector('.tape-window');
    if(belt){
      const lean=gsap.quickTo(belt,'skewX',{duration:.5,ease:'power3'});
      ScrollTrigger.create({trigger:belt,start:'top bottom',end:'bottom top',
        onUpdate:self=>lean(gsap.utils.clamp(-9,9,self.getVelocity()/-260)),onLeave:()=>lean(0),onLeaveBack:()=>lean(0)});
      ScrollTrigger.addEventListener('scrollEnd',settle);
      function settle(){lean(0);}
      splits.push({revert(){ScrollTrigger.removeEventListener('scrollEnd',settle);}});
    }
    const mark=home.querySelector('footer .logo-full');
    if(mark)gsap.from(mark,{yPercent:35,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:mark,start:'top 96%',once:true}});
  },home);

  if(matchMedia('(hover: hover) and (pointer: fine)').matches){
    // Main buttons lean toward the pointer. Cards are lit where it hovers.
    for(const button of home.querySelectorAll('.primary,.terminal-button')){
      const x=gsap.quickTo(button,'x',{duration:.4,ease:'power3'}), y=gsap.quickTo(button,'y',{duration:.4,ease:'power3'});
      on(button,'pointermove',e=>{
        const r=button.getBoundingClientRect();
        x((e.clientX-r.left-r.width/2)*.16);y((e.clientY-r.top-r.height/2)*.24);
      });
      on(button,'pointerleave',()=>{x(0);y(0);});
    }
    for(const card of home.querySelectorAll('.bento article,.chapter,.sim'))on(card,'pointermove',e=>{
      const r=card.getBoundingClientRect();
      card.style.setProperty('--mx',e.clientX-r.left+'px');
      card.style.setProperty('--my',e.clientY-r.top+'px');
    });
  }
  return {
    refresh(){ScrollTrigger.refresh();},
    glide(y){if(lenis)lenis.scrollTo(y,{duration:1.25});else window.scrollTo({top:y,behavior:'smooth'});},
    jump(y){if(lenis)lenis.scrollTo(y,{immediate:true});else top(y);},
    stop(){gsap.ticker.remove(pulse);lenis?.destroy();splits.forEach(s=>s.revert());context.revert();root.classList.remove('lenis','lenis-smooth');}
  };
}

// Small labels settle letter by letter, like a readout finding its signal.
function decode(el,text=el.textContent){
  if(calm()||el.children.length){if(!el.children.length)el.textContent=text;return;}
  gsap.killTweensOf(el);
  const noise='/\\|_-+=:.0123456789', state={n:0};
  gsap.to(state,{n:text.length,duration:Math.min(.9,.25+text.length*.028),ease:'none',
    onUpdate(){const k=Math.floor(state.n);el.textContent=text.slice(0,k)+[...text.slice(k,k+5)].map(c=>c===' '?' ':noise[Math.floor(Math.random()*noise.length)]).join('');},
    onComplete(){el.textContent=text;}});
}

// Counts a printed figure up or down, then restores the exact text it started with.
function rollNumber(el,from=0,duration=.9){
  const finalText=el.textContent, match=finalText.match(inVietnamese()?/-?[\d.]+(,\d+)?/:/-?[\d,]+(\.\d+)?/);
  if(!match||calm())return;
  const target=Number(inVietnamese()?match[0].replaceAll('.','').replace(',','.'):match[0].replaceAll(',','')), places=(match[1]||'.').length-1, state={n:from};
  if(!Number.isFinite(target)||target===from)return;
  const parts=[finalText.slice(0,match.index),finalText.slice(match.index+match[0].length)];
  gsap.to(state,{n:target,duration,ease:'power3.out',
    onUpdate(){el.textContent=parts[0]+num(state.n,places)+parts[1];},
    onComplete(){el.textContent=finalText;}});
}

// The workspace is redrawn as HTML, so the highlight remembers where it was.
const navGroups=['.rail','.terminal main>.tabs','.subtabs','.desk-map .desk-switch','.desk-list .desk-switch'];
let navPlaces=new Map(), workspaceKey='';
function rememberNav(){
  navPlaces=new Map();
  for(const group of navGroups){
    const box=document.querySelector(group), active=box?.querySelector('.active');
    if(active)navPlaces.set(group,{x:active.offsetLeft,y:active.offsetTop,w:active.offsetWidth,h:active.offsetHeight});
  }
}
function slideNav(){
  if(calm())return;
  for(const [group,old] of navPlaces){
    const active=document.querySelector(group)?.querySelector('.active');
    if(!active||(old.x===active.offsetLeft&&old.y===active.offsetTop))continue;
    const slider=document.createElement('i');
    slider.className='nav-slider';active.prepend(slider);
    active.classList.add('arriving');
    gsap.fromTo(slider,{x:old.x-active.offsetLeft,y:old.y-active.offsetTop,width:old.w,height:old.h},
      {x:0,y:0,width:active.offsetWidth,height:active.offsetHeight,duration:.42,ease:'power3.inOut',
        onComplete(){active.classList.remove('arriving');slider.remove();}});
  }
}
function workspaceMotion(root,key){
  const place=key.split('|').slice(0,2).join('|'), previous=workspaceKey.split('|').slice(0,2).join('|');
  const moved=place!==previous, changed=key!==workspaceKey;
  workspaceKey=key;
  if(!changed||calm())return;
  slideNav();
  const some=(selector,limit=40)=>[...root.querySelectorAll(selector)].slice(0,limit);
  const enter=(items,vars)=>{if(items.length)gsap.from(items,{ease:'power3.out',clearProps:'transform,opacity',...vars});};
  enter(some('.panel tbody tr',26),{opacity:0,y:9,duration:.42,stagger:{amount:.3}});
  enter(some('.chart i,.amount-line'),{scaleX:0,transformOrigin:'left center',duration:.8,stagger:{amount:.35}});
  enter(some('.spark i',120),{scaleY:0,transformOrigin:'center bottom',duration:.5,stagger:{amount:.35}});
  if(!moved)return;
  enter(some('.issuer>*,.desk-title>*'),{opacity:0,y:10,duration:.45,stagger:.05});
  enter(some('.panel .cards>article,.panel .pair>article,.panel>article,.feed-card,.desk article'),{opacity:0,y:22,duration:.55,stagger:.06});
  enter(some('.earn-grid a'),{opacity:0,scale:.82,duration:.45,stagger:{amount:.45,from:'center',grid:'auto'}});
  for(const el of some('.headline strong,.cards article strong',8))rollNumber(el);
}
function dialogMotion(dialog){
  if(!calm())gsap.from(dialog,{opacity:0,y:18,scale:.975,duration:.28,ease:'power3.out',clearProps:'all'});
}
