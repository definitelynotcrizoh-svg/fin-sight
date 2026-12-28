// FinSight editorial page. The statement preview uses filings. Portfolio projections are illustrative.
const homeAnchors=['#home','#statements','#signal','#process','#letter','#access','#briefing'];
const bounded=x=>Math.min(1,Math.max(0,x));
const dollars=value=>'$'+Math.round(value).toLocaleString('en-US');
const sequence=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const lineIcon=(d,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const upRight=lineIcon('M5 19 19 5M6 5h13v13',16);
const forward=lineIcon('M4 12h16m-6-6 6 6-6 6',18);
const point=(x,y)=>x.toFixed(1)+' '+y.toFixed(1);
function plotPath(width,steps,fn){
  return sequence(steps+1,i=>(i?'L':'M')+point(width*i/steps,fn(i/steps)));
}
export function savingsProjection(capital,years){
  const retained=capital*1.056**years;
  const baseline=capital*1.0475**years;
  return {retained,baseline,savings:retained-baseline};
}
const horizonY=t=>400-308*(1.09**(t*10)-1)/(1.09**10-1);
// Orthographic projection. Each ring is split at the equator so lights
// on the far side of the glass pass behind the globe and the wordmark.
function marketGlobe(canvas,on){
  const ctx=canvas.getContext('2d');
  const {PI,sin,cos}=Math, tau=2*PI;
  let progress=1,raf=0,time=0,last=0,hoverX=0,hoverY=0,x=0,y=0,paused=false;
  const toggle=canvas.parentElement.querySelector('.orbit-toggle');
  const layer=document.createElement('canvas');
  layer.width=canvas.width;layer.height=canvas.height;
  const glass=layer.getContext('2d');
  const disc=(c,x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  };
  const glow=(c,x,y,r,colors)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach(([pos,hue])=>g.addColorStop(pos,hue));
    disc(c,x,y,r,g);
  };
  glass.setTransform(2,0,0,2,760,500);
  glow(glass,0,0,246,[[0,'#00363f'],[.65,'#16e3b659'],[1,'#14efba00']]);
  const g=glass.createRadialGradient(-22,-30,0,0,0,166);
  for(const [p,color] of [[0,'#07222dfc'],[.53,'#083b46f7'],[.83,'#0a6169ee'],[.94,'#19b999bd'],[.99,'#65ffd4cf'],[1,'#baffee']])g.addColorStop(p,color);
  disc(glass,0,0,166,g);
  glass.save();glass.beginPath();glass.arc(0,0,166,0,tau);glass.clip();
  glow(glass,-107,-129,147,[[0,'#f4ffdfcc'],[.28,'#94ffe95a'],[1,'#36dfee00']]);
  glow(glass,125,104,114,[[0,'#92e9ffbf'],[1,'#218ffc00']]);
  glass.restore();
  const mark=new Path2D('M-48 -21 L52 -56 V-32 L-48 3Z M-48 13 L28 -13 V10 L-48 36Z M-48 46 L-13 34 V51 L-48 63Z');
  const stroke=(color,width=1)=>{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();};
  function draw(){
    const q=bounded(progress/.37),turn=q*q*(3-2*q);
    const tilt=-.35+.08*sin(time*.45)+y*.13+turn*.6;
    const pitch=Math.max(.055,.43+.05*cos(time*.55)+x*.065-turn*.36);
    const angle=time*.46+turn*2.6;
    ctx.setTransform(2,0,0,2,760,500);
    ctx.clearRect(-380,-250,760,500);
    ctx.translate(10*x,6*y+5*sin(time*.84));
    ctx.rotate(tilt);
    const radius=278+turn*26;
    const ringPoint=(a)=>[cos(a)*radius,sin(a)*radius*pitch];
    function ring(front){
      const start=front?0:PI;
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*pitch,0,start,start+PI);
      stroke(front?'#9affe4c2':'#9affe479',1.45);
      ctx.setLineDash([1,6]);
      ctx.beginPath();ctx.ellipse(0,0,radius+11,(radius+11)*pitch,0,start,start+PI);
      stroke('#bbefe585',1.6);ctx.setLineDash([]);
      for(let i=0;i<3;i++){
        const a=angle+.38+i*tau/3;
        const color=['#4cffbc','#ffcf79','#84ddff'][i];
        for(let n=1;n<=40;n++){
          const b=a-n*.018;
          if((sin(b)>0)!==front)continue;
          const [u,v]=ringPoint(b);
          ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(...ringPoint(b+.02));
          ctx.globalAlpha=(1-n/41)**1.6;stroke(color,3.5);ctx.globalAlpha=1;
        }
        if((sin(a)>0)!==front)continue;
        const [u,v]=ringPoint(a);
        glow(ctx,u,v,32,[[0,color],[1,color+'00']]);disc(ctx,u,v,5,'#fffff1');
      }
    }
    ring(false);
    ctx.save();ctx.rotate(-tilt);ctx.scale(1+.17*turn,1+.17*turn);
    ctx.rotate(turn*1.2);
    ctx.drawImage(layer,-380,-250,760,500);
    ctx.rotate(.27+turn*1.6+x*.18);
    // Rotating longitude lines and rows of lights on the near hemisphere.
    const spin=time*.27+turn*3;
    for(let i=0;i<16;i++){
      const a=(spin+PI*i/16)%PI;
      ctx.beginPath();
      for(let k=0;k<=48;k++){
        const t=PI*k/48;
        ctx.lineTo(164*sin(t)*cos(a),164*cos(t));
      }
      stroke('#98ffe452',.85);
    }
    for(let i=1;i<40;i++){
      const t=PI*i/40, r=164*sin(t), h=164*cos(t);
      if(i%4===0){ctx.beginPath();ctx.moveTo(-r,h);ctx.lineTo(r,h);stroke('#adffed44',.9);}
      ctx.fillStyle=i%6===0?'#c0fff4ab':'#63ffe86b';
      for(let j=0;j<40;j++){
        const a=(spin+PI*j/40)%PI;
        ctx.fillRect(r*cos(a),h,1.65,1.65);
      }
    }
    ctx.restore();
    ctx.save();ctx.rotate(-tilt);ctx.scale(1+.32*turn,1+.32*turn);
    glow(ctx,0,0,133,[[0,'#011b29fa'],[.5,'#032a38dd'],[1,'#01273600']]);
    ctx.transform(1,0,-.04+x*.06,1,0,-4);
    const metal=ctx.createLinearGradient(-40,-45,38,45);
    metal.addColorStop(0,'#ffffff');metal.addColorStop(.5,'#96ffe6');metal.addColorStop(1,'#00d9a7');
    ctx.fillStyle=metal;ctx.shadowColor='#28fec7';ctx.shadowBlur=24;ctx.fill(mark);ctx.restore();
    ring(true);
    ctx.globalAlpha=1-motionRamp(progress,.055,.135);
    for(let i=0;i<3;i++){
      const a=angle+.38+i*tau/3;
      const [u,v]=ringPoint(a);
      ctx.save();ctx.translate(u,v);ctx.rotate(-tilt);
      // Follow the outside of the orbit continuously through both ends.
      const dx=cos(a)*cos(tilt)-sin(a)*pitch*sin(tilt);
      const dy=cos(a)*sin(tilt)+sin(a)*pitch*cos(tilt);
      const len=Math.hypot(dx,dy);
      ctx.translate(dx/len*37,dy/len*29);
      ctx.beginPath();ctx.roundRect(-35,-15,70,30,7);ctx.fillStyle='#042532ed';ctx.fill();
      stroke(['#65edc7','#eac276','#83c9f3'][i]);
      ctx.font='500 17px monospace';ctx.textAlign='center';ctx.fillStyle='#edffff';
      ctx.fillText(['FPT','HPG','VNM'][i],0,6);ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function tick(now){
    raf=0;
    if(last&&!paused)time+=Math.min(50,now-last)/1000;
    last=now;
    x+=(hoverX-x)*.08;y+=(hoverY-y)*.08;
    draw();
    if(!paused)request();
  }
  function request(){
    if(!raf&&progress<.39&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  on(toggle,'click',()=>{
    paused=!paused;
    toggle.setAttribute('aria-label',paused?'Play globe animation':'Pause globe animation');
    toggle.classList.toggle('paused',paused);
    last=0;request();
  });
  on(document,'visibilitychange',request);
  on(canvas.parentElement,'pointermove',e=>{
    if(progress>.24||paused||e.pointerType!=='mouse')return;
    const r=canvas.getBoundingClientRect();
    hoverX=2*(e.clientX-r.left)/r.width-1;hoverY=2*(e.clientY-r.top)/r.height-1;
  });
  on(canvas.parentElement,'pointerleave',()=>{hoverX=hoverY=0;});
  return {
    update(p){
      progress=p;
      toggle.hidden=p>=.28;
      if(p>=.39){cancelAnimationFrame(raf);raf=last=0;}
      else request();
    },
    stop(){cancelAnimationFrame(raf);}
  };
}
function horizonArt(){
  const path=plotPath(700,100,horizonY);
  return `<svg class="horizon" viewBox="0 0 760 500" aria-hidden="true">
    <defs>
      <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".19" stop-color="white"/><stop offset=".86" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <mask id="edges"><rect width="800" height="431" fill="url(#fade)"/></mask>
      <linearGradient id="field" x2="0" y2="1"><stop stop-color="#10b981" stop-opacity=".35"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#9cffe1"/><stop offset=".16" stop-color="#1efbb1" stop-opacity=".6"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></radialGradient>
      <pattern id="mesh" width="70" height="60" patternUnits="userSpaceOnUse"><path d="M0 60V0H70" stroke="#678d86" stroke-opacity=".22" fill="none"/><path d="M0 3V0H3" stroke="#A3CBC3" stroke-opacity=".45" fill="none"/></pattern>
    </defs>
    <g class="chart-grid" mask="url(#edges)"><rect y="60" width="800" height="362" fill="url(#mesh)"/>
    </g>

    <g class="resolved" transform="translate(28 0)">
      <path d="${path}V435H0Z" fill="url(#field)"/>
      <path d="${path}" stroke="#10b981" stroke-width="12" opacity=".13" fill="none"/>
      <path d="${path}" stroke="#4afac0" stroke-width="3" fill="none"/>
      ${join([1,5,10],yr=>`<path d="M${yr*70} 436V${horizonY(yr/10)}" stroke="#d4af37" opacity=".5" stroke-dasharray="3 6"/><circle cx="${yr*70}" cy="${horizonY(yr/10)}" r="5" fill="#d4af37"/>`)}
    </g>
    <g class="locator"><circle r="32" fill="url(#halo)"/><circle r="6" fill="#fff"/></g>
    <g class="chart-grid"><path d="M28 438H728" stroke="#92c9bc" stroke-opacity=".25"/>
    ${sequence(51,i=>`<path d="M${28+i*14} 438v${i%5?4:9}" stroke="#85a59a" opacity=".5"/>`)}
    ${sequence(6,i=>`<text x="${28+i*140}" y="473" fill="#88999e" font-size="14" text-anchor="middle">${i===0?'NOW':i*2+'Y'}</text>`)}
  </g></svg>`;
}

export function scenarioY(i,t){
  const price=(1+[.06,.10,.06][i])**(t*10);
  const loss=i===2 ? .3*bounded((t-.44)*16.667):0;
  return 82-76*(price*(1-loss)-.8)/1.85;
}
// The ring, bar and legend share the same illustrative holdings.
const positions=[
  ['Equities','VND',130000,'#40e7b4'],['Bonds','USD',70000,'#72a3dc'],
  ['Cash','EUR',30000,'#c4d9d7'],['Gold','USD',20000,'#e8c568']
];
export function allocationBreakdown(){
  const total=positions.reduce((sum,p)=>sum+p[2],0);
  const segments=positions.map(([name,ccy,value,tone])=>({name,ccy,value,tone,share:100*value/total}));
  return {total,segments};
}
function portfolioRing(){
  const {total,segments}=allocationBreakdown();
  let offset=0;
  return `<div class="holdings">
    <svg aria-hidden="true" viewBox="-140 -140 280 280">
      <circle r="117" stroke="#63958d" stroke-opacity=".32" fill="none"/>
      ${sequence(100,i=>`<path d="M0 -127v${i%5?4:8}" transform="rotate(${3.6*i})" stroke="#bfe4e3" opacity="${i%5?.24:.65}"/>`)}
      ${join(segments,({tone,share})=>{
        const start=offset;
        offset+=share;
        return `<g class="arc" transform="rotate(${-90+3.6*start})" fill="none" stroke="${tone}" stroke-dasharray="${share-.65} 100">
          <circle pathLength="100" r="93" stroke-width="32" opacity=".23"/>
          <circle pathLength="100" r="97" stroke-width="24"/>
          <circle pathLength="100" r="81" stroke-width="2"/>
        </g>`;
      })}
    </svg>
    <div><small class="micro">Total assets</small><b>${dollars(total)}</b><small class="micro">USD equivalent</small></div>
    </div>
    <div class="alloc-bar">${join(segments,({share,tone})=>`<i style="flex:${share};--tone:${tone}"></i>`)}</div>
    ${join(segments,({name,ccy,value,tone,share},i)=>`<button class="asset" data-asset="${i}" aria-pressed="false" style="--tone:${tone}"><span>${name}</span><span>${ccy}</span><span>${dollars(value)}</span><span>${share}%</span></button>`)}`;
}
function deck(){
  return `<section id="signal" class="ledger-block frame">
    <div class="kicker">The Signal</div>
    <h2>Your portfolio, <em>in focus.</em></h2>
    <div class="bento">
      <article class="allocation"><div class="micro">01 / Holdings</div>
        <h3>Unified Balance Sheet</h3><p>See assets in different currencies side by side, converted to one reporting currency.</p>
        ${portfolioRing()}
      </article>
      <article class="drag"><div class="micro">02 / Costs</div><h3>Fee & Tax Drag X-Ray</h3>
        <p>Compare a decade of 6% annual growth with and without fees and taxes.</p>
        <div class="cost-display"><b id="cost-amount"></b><span id="cost-label"></span></div>
        <div class="cost-bar" aria-hidden="true"><i></i></div>
        <button class="gross-toggle" aria-pressed="false">Compare before costs</button>
        <label class="cost-slider">Annual drag <output id="cost-rate"></output>
        <input aria-label="Annual fee and tax drag" id="drag-rate" type="range" min="0" max="300" step="5" value="125"></label>
      </article>
      <article class="stress"><div class="micro">03 / Risk</div><h3>Scenario Stress-Testing</h3>
        <div class="paths">${join(['Base','Bull','Drawdown'],(s,i)=>`<button data-mode="${i}" aria-pressed="${i===0}">${s}</button>`)}</div>
        <svg viewBox="0 0 400 90" aria-hidden="true">
          <path d="M0 18H400M0 42H400M0 66H400" stroke="#ffffff10"/>
          ${join([0,1,2],i=>`<path class="scenario-path" d="${plotPath(400,100,t=>scenarioY(i,t))}" fill="none" stroke="${['#43e4b1','#dfbf60','#efa995'][i]}" stroke-width="2.5"/>`)}
          <g class="scenario-live" fill="none" stroke="#6af5c6" stroke-width="2.3" stroke-linecap="round">
            ${sequence(80,()=>'<path d="M0 0H5" vector-effect="non-scaling-stroke"/>')}
          </g>
        </svg>
        <small id="path-note" aria-live="polite"></small>
      </article>
    </div>
    <p class="fine">Illustrative portfolios in USD. The horizon chart models 9% annual growth from $100,000. The Clarity Score is a design example. The cost and risk examples start at $100,000 and exclude deposits and withdrawals.</p>
  </section>`;
}

function chapters(){
  const items=[
    ['Ingest','Start with the source.','Open an issuer’s filing and follow each figure back to the page it came from.','M4 4h16v16H4zM8 9h8m-8 4h8m-8 4h4','#sources','Browse filings'],
    ['Normalize','Put figures on equal terms.','Compare the same reporting periods in one currency and unit. Separate nine-month results from a single quarter.','M3 6h18M3 12h18M3 18h18M7 4v4m10 2v4M9 16v4','#compare','Compare companies'],
    ['Diagnose','Find what changed.','Check profit growth against cash flow and balance sheet movements before drawing a conclusion.','M15 15l6 6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M6 10h2l1-2 2 4 1-2h2','#screener','Screen the VN30'],
    ['Act','Test your assumptions.','Change the discount rate or growth estimate. Record what would change your mind before taking action.','M4 19V5m0 14h16M7 14l4-5 3 3 6-8m-5 0h5v5','#dcf/VNM','Try the DCF model']
  ];
  return `<section id="process" class="process"><div class="pin frame">
    <div class="kicker">Methodology</div><h2>How FinSight <em>thinks.</em></h2>
    <div class="track">
      <svg class="thread" viewBox="0 0 1000 2" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1H1000" stroke="#10B981" stroke-width="2"/></svg>
      ${join(items,([title,lead,copy,d,href,link],i)=>`<article class="chapter">
        <span class="micro">0${i+1} / ${title}</span>${lineIcon(d,38)}
        <svg class="engraving" aria-hidden="true" viewBox="-120 -120 240 240" fill="none" stroke="currentColor" stroke-width=".75">
          ${sequence(31,n=>[
            `<rect x="-70" y="${-100+3.7*n}" width="140" height="80" rx="10" transform="rotate(-32) skewX(20)"/>`,
            `<ellipse rx="${28+n*2.2}" ry="94" transform="rotate(${n*4})"/>`,
            `<rect x="-75" y="-75" width="150" height="150" rx="16" transform="rotate(${n*3}) scale(${1-n*.026})"/>`,
            `<path d="M-100 60Q0 ${80-n*5} 100 -78" transform="rotate(${n*2-28})"/>`
          ][i])}
        </svg>
        <h3>${lead}</h3><p>${copy}</p><a href="${href}">${link} ${forward}</a></article>`)}
    </div>
    <div class="steps">${join(items,([title],i)=>`<button data-step="${i}">0${i+1} &nbsp; ${title}</button>`)}</div>
  </div></section>`;
}

function letter(){
  return `<section id="letter" class="paper"><div class="frame">
    <div class="kicker">Founder's Note</div>
    <div><h2>Wealth should give you <em>room to think.</em></h2>
    <p>I want to open a financial app, answer a question and get on with my day. I’m building FinSight for anyone who wants the same.</p>
    <p>A flash of red can make a day feel urgent. A small fee can quietly compound for decades. I want the second number to be as easy to see as the first.</p>
    <p>I want you to be able to check the source, question an assumption and take your time. If you close FinSight feeling less anxious and more certain of what matters to you, I’ve done my job.</p>
    <svg class="signature" viewBox="0 0 260 86" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M51 23C75-7 22 18 9 48S32 65 52 43C86 5 83-5 69 16L42 62Q68 30 61 47T77 44L72 56Q82 33 89 42Q81 47 96 43L89 55Q91 59 108 44C130 29 103 37 109 47Q118 57 101 56L127 45M98 32l2-2M119 66C152 46 192-12 167 12Q151 29 139 59Q163 51 188 56M196 40Q189 34 179 48T195 45Q208 30 194 53Q196 62 215 41L207 56Q230 30 221 54Q242 32 234 49Q231 60 255 44M39 74Q166 54 228 66"/></svg>
    <strong>Chris Lam</strong><small>Founder of FinSight</small></div>
  </div></section>`;
}
function simulator(){
  return `<section id="access" class="frame ledger-block">
    <div class="kicker">Interactive simulator</div><h2>What could you <em>keep?</em></h2>
    <article class="sim">
      <div>
        <label>Starting capital <output for="capital"></output><input id="capital" type="range" min="10000" max="1000000" step="5000" value="100000" aria-label="Starting capital"></label>
        <label>Time horizon <output for="years"></output><input id="years" type="range" min="1" max="40" value="20" aria-label="Time horizon"></label>
      </div>
      <div><small>Projected net clarity savings</small><b id="saving" aria-live="polite"></b>
        <svg class="projection-lines" viewBox="0 0 400 92" aria-hidden="true" preserveAspectRatio="none">
          <path d="M0 15H400M0 45H400M0 75H400" stroke="#ffffff18"/>
          <path class="band" fill="#27df9f22"/>
          <path class="lower" stroke="#44e6b4" stroke-width="2.2" fill="none"/>
          <path class="higher" stroke="#edc974" stroke-width="1.8" fill="none" stroke-dasharray="5 4"/>
        </svg>
        <div class="split-row">Lower costs <span id="lower"></span></div>
        <div class="split-row">Baseline <span id="higher"></span></div>
      </div>
    </article>
    <p class="fine">Hypothetical difference in ending wealth with annual costs of 0.40% versus 1.25%. Both assume a 6% annual return before costs, annual compounding and no additional deposits or withdrawals. Actual returns and taxes vary.</p>
    <div id="briefing"><div class="kicker">Early access / Private briefing</div><h2>Request <em>access.</em></h2>
      <p>Prepare a private message for Chris at <a href="https://www.instagram.com/finsight_ai_fsa/" target="_blank" rel="noopener">@finsight_ai_fsa</a>.</p>
      <form id="request">
        <input aria-label="First name (optional)" placeholder="First name (optional)" maxlength="40" name="first" autocomplete="given-name">
        <select aria-label="Request type" name="interest"><option>Early access</option><option>Private briefing</option></select>
        <button class="primary">Prepare message ${forward}</button>
      </form>
      <div id="preview" hidden><textarea aria-label="Request message" rows="3" id="message" maxlength="500"></textarea>
        <div class="links"><button id="copy-msg">Copy message</button><a class="primary" target="_blank" rel="noopener" href="https://ig.me/m/finsight_ai_fsa">Open Instagram ${upRight}</a></div>
        <p id="copy-status" role="status"></p>
      </div>
      <small>Send the message in Instagram to complete your request. FinSight does not save this form.</small>
    </div>
  </section>`;
}
// Statement showcase. The same identifiers are used in the terminal deep links.
export const reports=[
  {slug:'income',title:'Income Statement',label:'Income',metric:'netProfit',keys:['revenue','cost','grossProfit','operatingProfit','pretax','netProfit']},
  {slug:'balance',title:'Balance Sheet',label:'Balance',metric:'assets',keys:['cash','inventory','currentAssets','liabilities','equity','assets']},
  {slug:'cash-flow',title:'Cash Flow Statement',label:'Cash flow',metric:'operatingCashFlow',keys:['operatingCashFlow','investing','financing','cashChange','capex','dividends']}
];

// The pauses give each of the three faces time to settle before the next turn.
export function reportPose(progress){
  const ease=x=>{const u=bounded(x);return u*u*(3-2*u);};
  const p=bounded(progress);
  const turn=ease((p-.14)/.26)+ease((p-.60)/.26);
  const tilt=Math.sin(turn*Math.PI);
  const yaw=15*(1-2*p)-120*turn;
  return {index:Math.max(0,Math.round(-yaw/120)),yaw,pitch:5+tilt*9,
    roll:-2+tilt*6,scale:1-.12*Math.abs(tilt)};
}

function reportFace(report,i,lines){
  const {title,metric,keys,slug}=report;
  const balance=slug==='balance';
  const {value,prior}=lines[metric];
  const max=Math.max(...keys.flatMap(k=>[Math.abs(lines[k].value),Math.abs(lines[k].prior)]));
  const change=growth(value,prior);
  return `<div class="folio" style="--bearing:${i*120}deg" aria-hidden="${i!==0}">
    <div class="folio-top"><span><img src="./favicon.svg?v=6" alt=""> FinSight</span><span>HOSE &nbsp;/&nbsp; VNM</span><span>0${i+1} — 03</span></div>
    <div class="folio-title">${title}</div>
    <div class="folio-stat"><span>${titles[metric]}</span><b>${num(value)}</b><span>${change>0?'↑ ':'↓ '}${pct(Math.abs(change))}</span></div>
    <div class="folio-row folio-head"><span>VND billion</span><span></span><span>${balance?'31 Dec 25':'9M 2025'}</span><span>${balance?'30 Sep 26':'9M 2026'}</span></div>
    ${join(keys,(key,rowIndex)=>{
      const line=lines[key];
      const label=key==='capex'?'Asset purchases':key==='cashChange'?'Net flow before FX':titles[key];
      return `<div style="--row:${rowIndex}" class="folio-row ${key===metric?'highlight':''}"><span>${label}</span>
        <span class="folio-bars" aria-hidden="true"><i style="width:${100*Math.abs(line.prior)/max}%"></i><i style="width:${100*Math.abs(line.value)/max}%" class="${line.value<0?'outflow':''}"></i></span>
        <span>${num(line.prior)}</span><span>${num(line.value)}</span></div>`;
    })}
    <div class="folio-foot"><span>Vinamilk · Consolidated VAS</span><span>SEP 2026</span></div>
  </div>`;
}
function statementReel(){
  const issuer=packagedData.companies.find(c=>c.ticker==='VNM');
  if(!isBuiltIn()||!issuer?.interim)return '';
  return `<section id="statements" class="showcase" aria-label="Vinamilk statement preview">
    <div class="reel-pin frame">
      <div class="reel-heading">
        <div class="kicker">Inside the terminal</div>
        <h2>One company.<br><em>Three statements.</em></h2>
        <p>Follow Vinamilk’s earnings, assets and cash flows through its September 2026 filing.</p>
      </div>
      <div class="reel-scene">
        <div class="orbit" aria-hidden="true">
          <svg viewBox="0 0 600 600" fill="none">
            <circle cx="300" cy="300" r="280" stroke="#72dcbd" stroke-opacity=".27"/>
            <circle cx="300" cy="300" r="255" stroke="#afd2c8" stroke-dasharray="1 6" stroke-opacity=".28"/>
            ${sequence(120,i=>`<path d="M300 -290v${i%10?5:13}" transform="translate(0 300) rotate(${i*3} 300 0)" stroke="#8ad6c0" opacity="${i%10 ? .3 : .8}"/>`)}
            <path d="M20 300A280 280 0 0 1 300 20" stroke="#56ebbc" stroke-width="1.6"/>
            <circle cx="300" cy="20" r="4" fill="#f9d86c"/><circle cx="20" cy="300" r="3" fill="#72ffcc"/>
          </svg>
        </div>
        <div class="reel-camera"><div class="reel-axis"><div class="reel-wheel">
          ${join(reports,(report,i)=>reportFace(report,i,issuer.interim.lines))}
        </div></div></div>
      </div>
      <div class="reel-controls">
        <div class="reel-tabs" role="group" aria-label="Choose a statement">
          ${join(reports,(r,i)=>`<button data-face="${i}" aria-label="${r.title}" aria-pressed="${i===0}"><span>0${i+1}</span> ${r.label}</button>`)}
        </div>
        <a class="reel-open" data-launch href="#financials/VNM/income">View in terminal ${forward}</a>
      </div>
    </div>
  </section>`;
}

function reelController(section,on,glide){
  if(!section)return null;
  const pin=section.querySelector('.reel-pin'), link=section.querySelector('.reel-open');
  const buttons=[...section.querySelectorAll('[data-face]')],faces=[...section.querySelectorAll('.folio')];
  let start=0,travel=0,active=-1,previous;
  function show(progress){
    if(previous===progress)return;
    previous=progress;
    const {index,yaw,pitch,roll,scale}=reportPose(progress);
    for(const [name,value] of Object.entries({yaw,pitch,roll})){
      section.style.setProperty('--'+name,value+'deg');
    }
    section.style.setProperty('--zoom',scale);
    section.style.setProperty('--shine',(progress-.5)*90+'%');
    if(index===active)return;
    active=index;
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      faces[i].setAttribute('aria-hidden',String(i!==index));
    });
    link.href='#financials/VNM/'+reports[index].slug;
  }
  buttons.forEach((button,i)=>on(button,'click',()=>{
    if(travel)glide(start+travel*[.06,.50,.94][i]);
    else show(i/2);
  }));
  return {
    measure(reduced){
      section.classList.toggle('rotating',!reduced&&innerHeight>=580);
      start=section.getBoundingClientRect().top+scrollY;
      travel=section.classList.contains('rotating')?Math.max(0,section.offsetHeight-pin.offsetHeight):0;
      // Align the control group as a whole when a browser centers a focused link.
      // Centering the bottom link alone can scroll the pinned scene to the next face.
      link.style.scrollMarginTop=travel?Math.max(0,2*link.offsetTop+link.offsetHeight-pin.offsetHeight)+'px':'';
      if(!travel)show(Math.max(0,active)/2);
    },
    paint(y){if(travel)show(bounded((y-start)/travel));}
  };
}


function landing(){
  return `<div class="home" id="home">
    <div class="progress" aria-hidden="true"></div>
    <header class="mast"><div class="frame">${brand}
      <nav id="anchor-menu"><a href="#signal">The Signal</a><a href="#process">Methodology</a><a href="#letter">Founder's Note</a><a href="#access">Access</a></nav>
      <a class="primary" href="#briefing">Request Access ${upRight}</a>
      <button class="menu-button" aria-controls="anchor-menu" aria-label="Navigation" aria-expanded="false">${lineIcon('M3 8h18M3 16h18')}</button>
    </div></header>
    <section class="stage"><div class="pin frame">
      <div class="scene">
        <div class="lead"><div class="kicker">Financial intelligence</div>
          <h1><span>See the</span> <em>signal</em><br><span>beneath</span> <span>the noise.</span></h1>
          <p>Explore Vietnam’s largest listed companies, read their financial statements and test portfolio scenarios.</p>
          <div class="links"><a class="primary" href="#briefing">Request Access ${upRight}</a>
          <a class="terminal-button" data-launch href="#market/FPT">${lineIcon('M4 6l6 6-6 6M12 18h8',17)} Open terminal</a></div>
        </div>
        <div class="visual">
          <div class="visual-head micro"><span><i></i>Live Wealth Horizon</span><span>Simulation · USD</span></div>
          <canvas class="market-globe" width="1520" height="1000" aria-hidden="true"></canvas>
          <button hidden class="orbit-toggle" aria-label="Pause globe animation"></button>
          ${horizonArt()}
          <div class="milestone" aria-hidden="true"><small></small><b></b></div>
          <div class="score"><small>${lineIcon('M3 12h4l3-9 4 18 3-9h4',18)} Clarity Score</small><b>98.4</b><small>Illustrative</small></div>
          <input id="horizon-year" type="range" aria-label="Simulated year at 9% annual growth on $100,000" min="0" max="10" value="10">
        </div>
      </div>
      <div class="stage-foot">
        <a href="${isBuiltIn()?'#statements':'#signal'}">${lineIcon('M12 3v18m-7-7 7 7 7-7',16)} Scroll to explore</a>
        <div class="phases">${join(['Orbit','Signal','Clarity'],(label,i)=>`<button data-phase="${i}"><span>0${i+1}</span>${label}</button>`)}</div>
      </div>
    </div></section>
    ${statementReel()}${deck()}${chapters()}${letter()}${simulator()}
    <footer class="frame">${brand}<span>© 2026 FinSight. Founded by Chris Lam.</span><a data-launch href="#market/FPT">Terminal</a><a href="${repo}">GitHub ${upRight}</a><a href="#home">Back to top ↑</a></footer>
  </div>`;
}


// Non-pinned screens finish the reveal before the chart leaves the viewport.
export function heroProgress(y,reduced,pinned,top,length,chartY){
  if(reduced)return 1;
  return pinned?bounded((y-top)/length):bounded(y/Math.max(125,chartY-90));
}

// Pause at the three milestones. The same timeline works in reverse.
export function horizonFrame(p){
  const ease=(start,end)=>{
    const t=bounded((p-start)/(end-start));
    return t*t*(3-2*t);
  };
  const year=1+4*ease(.38,.51)+5*ease(.56,.70);
  return {year,noise:1-ease(.24,.39),pins:1-ease(.19,.30),
    readout:ease(.30,.38),clarity:ease(.71,.85)};
}

// Each visit owns its listeners, observers and animation frame.
export function motionRamp(value,start,end){
  const t=bounded((value-start)/(end-start));
  return t*t*(3-2*t);
}

// Measure once per layout change. Words keep their original line breaks.
function readingMotion(home){
  const paragraphs=[...home.querySelectorAll('.paper p')].map(p=>{
    const words=p.textContent.split(' ');
    p.replaceChildren();
    const spans=words.map((word,i)=>{
      const span=document.createElement('span');
      span.textContent=word;
      if(i)p.append(' ');
      p.append(span);
      return span;
    });
    return {p,spans};
  });
  return {
    measure(){
      for(const item of paragraphs){
        const box=item.p.getBoundingClientRect();
        item.start=scrollY+box.top-innerHeight*.87;
        item.end=item.start+box.height+innerHeight*.19;
        item.previous=null;
      }
    },
    paint(y,reduced){
      for(const item of paragraphs){
        const progress=reduced?1:bounded((y-item.start)/(item.end-item.start));
        if(progress===item.previous)continue;
        item.previous=progress;
        const head=progress*(item.spans.length+4);
        item.spans.forEach((word,i)=>{
          word.style.opacity=.68+.32*motionRamp(head-i,0,5);
        });
      }
    }
  };
}

function startMotion(home){
  const get=s=>home.querySelector(s), all=s=>[...home.querySelectorAll(s)];
  const controller=new AbortController();
  const on=(target,event,callback)=>target.addEventListener(event,callback,{signal:controller.signal});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width:767px), (max-height:560px)');
  const stage=get('.stage'), process=get('.process'), track=get('.track'), visual=get('.visual');
  const reel=reelController(get('#statements'),on,glide);
  const range=get('#horizon-year'), tip=get('.milestone'), locator=get('.locator');
  const globe=marketGlobe(get('.market-globe'),on);
  const reading=readingMotion(home);
  const skyline=get('.stage .pin'),canvas=get('.market-globe');
  const phases=all('[data-phase]'), steps=all('[data-step]'), chapterCards=all('.chapter');
  const nav=get('.menu-button'), menu=get('#anchor-menu');
  let pinned=false, frame, topY,stageLength,processY,processLength,distance,manual=null,previousY;
  function menuOpen(open){
    nav.setAttribute('aria-expanded',String(open));
    menu.classList.toggle('open',open);
  }
  on(nav,'click',()=>menuOpen(!menu.classList.contains('open')));
  on(home,'click',e=>{if(!nav.contains(e.target))menuOpen(false);});
  on(home,'keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){menuOpen(false);nav.focus();}});
  let lastYearShown,chartY,scale,tipWidth,tipHeight;
  function applyYear(yr){
    if(lastYearShown===yr)return;
    lastYearShown=yr;
    const t=yr/10, val=dollars(100000*1.09**yr);
    const label='Year '+Number(yr.toFixed(1));
    range.value=Math.round(yr);
    range.setAttribute('aria-valuetext',label+', '+val);
    tip.querySelector('small').textContent=label;
    tip.querySelector('b').textContent=val;
    const x=28+t*700,y=horizonY(t);
    locator.style.transform=`translate(${x}px,${y}px)`;
    // Move the tooltip left gradually so it never flips across the point.
    const dx=Math.max(0,x*scale-tipWidth/2-bounded((t-.60)/.40)*(tipWidth/2+14));
    const dy=Math.max(6,y*scale-tipHeight-14);
    tip.style.transform=`translate3d(${dx}px,${dy}px,0)`;
  }
  function paint(){
    frame=0;
    const y=scrollY;
    reel?.paint(y);
    if(previousY!==y&&!range.matches(':focus-visible'))manual=null;
    previousY=y;
    const progress=bounded(y/Math.max(1,document.documentElement.scrollHeight-innerHeight));
    get('.progress').style.transform='scaleX('+progress+')';
    const p=heroProgress(y,reduce.matches,pinned,topY,stageLength,chartY);
    const clock=manual===null?p:1;
    globe.update(clock);
    const zoom=reduce.matches?0:motionRamp(p,0,.69);
    skyline.style.setProperty('--city-zoom',1+zoom*(pinned?.19:.08));
    canvas.style.transform='scale('+(1+motionRamp(clock,.12,.39)**2*1.85)+')';
    reading.paint(y,reduce.matches);
    const state=horizonFrame(clock);
    const yr=manual??state.year;
    const lock=yr===10?state.clarity:0;
    const index=p<.30?0:p<.7?1:2;
    phases.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    visual.style.setProperty('--noise',state.noise);

    visual.style.setProperty('--clarity',lock);
    visual.style.setProperty('--cut',manual===null?(1-yr/10)*700+'px':'0px');
    visual.style.setProperty('--readout',state.readout);
    visual.style.setProperty('--lift',(1-lock)*16+'px');
    applyYear(yr);
    const q=pinned?bounded((y-processY)/processLength):0;
    chapterCards.forEach((card,i)=>{
      const depth=pinned?Math.min(1,Math.abs(q*3-i)):0;
      card.style.transform=`translateY(${depth*15}px) scale(${1-.045*depth})`;
      card.style.opacity=1-depth*.25;
    });
    if(!pinned)track.style.removeProperty('transform');
    else track.style.transform=`translate3d(${-q*distance}px,0,0)`;
    get('.thread').style.transform=`scaleX(${.1+.9*q})`;
    steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(q*3))));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  function measure(){
    pinned=!reduce.matches&&!compact.matches;
    home.classList.toggle('moving',pinned);
    reel?.measure(reduce.matches);
    topY=stage.getBoundingClientRect().top+scrollY;
    processY=process.getBoundingClientRect().top+scrollY;
    stageLength=Math.max(1,stage.offsetHeight-stage.firstElementChild.offsetHeight);
    processLength=Math.max(1,process.offsetHeight-process.firstElementChild.offsetHeight);
    distance=chapterCards[3].offsetLeft+chapterCards[3].offsetWidth-track.offsetWidth;
    reading.measure();
    chartY=visual.getBoundingClientRect().top+scrollY;
    scale=visual.clientWidth/760;
    tipWidth=tip.offsetWidth;
    tipHeight=tip.offsetHeight;
    lastYearShown=null;
    manual=null;
    schedule();
  }
  function glide(y){window.scrollTo({top:y,behavior:reduce.matches?'instant':'smooth'});}
  phases.forEach((b,i)=>on(b,'click',()=>{manual=null;glide(topY+stageLength*[0,.535,.9][i]);}));
  steps.forEach((b,i)=>on(b,'click',()=>glide(processY+processLength*i/3)));
  chapterCards.forEach((card,i)=>on(card,'focusin',e=>{
    if(pinned&&e.target.matches(':focus-visible'))window.scrollTo(0,processY+processLength*i/3);
  }));
  on(range,'focus',()=>{if(range.matches(':focus-visible')){manual=range.valueAsNumber;schedule();}});
  on(range,'input',()=>{manual=range.valueAsNumber;schedule();});
  on(range,'blur',()=>{manual=null;schedule();});
  on(range,'pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse'||e.buttons||(manual===null&&heroProgress(scrollY,false,pinned,topY,stageLength,chartY)<.70))return;
    const rect=range.getBoundingClientRect();
    manual=Math.round(10*bounded((e.clientX-rect.left)/rect.width));
    schedule();
  });
  on(range,'pointerleave',()=>{if(!range.matches(':focus-visible')){manual=null;schedule();}});
  on(window,'resize',measure);
  document.fonts.ready.then(()=>{if(!controller.signal.aborted)measure();});
  on(window,'scroll',()=>{if(!reduce.matches)schedule();});
  on(reduce,'change',measure);on(compact,'change',measure);
  const resize=new ResizeObserver(measure);
  resize.observe(home);resize.observe(visual);
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('seen');reveal.unobserve(entry.target);
    }
  },{threshold:.08});
  for(const el of [...all('.bento article, .reel-scene, .chapter'),get('.signature')])reveal.observe(el);
  const assets=all('[data-asset]'),arcs=all('.arc'),holding=get('.holdings div');
  const {total,segments}=allocationBreakdown();
  let selected=-1;
  function highlight(i){
    arcs.forEach((arc,j)=>arc.classList.toggle('muted',i!==-1&&i!==j));
    const segment=segments[i];
    holding.firstElementChild.textContent=segment?.name??'Total assets';
    holding.querySelector('b').textContent=dollars(segment?.value??total);
    holding.lastElementChild.textContent=segment?segment.share+'% of total':'USD equivalent';
  }
  assets.forEach((button,i)=>{
    on(button,'pointerenter',e=>{if(e.pointerType==='mouse')highlight(i);});
    on(button,'pointerleave',()=>highlight(selected));
    on(button,'click',()=>{
      selected=selected===i?-1:i;
      assets.forEach((b,j)=>b.setAttribute('aria-pressed',String(selected===j)));
      highlight(selected);
    });
  });
  function fillTrack(input){
    input.style.setProperty('--fill',100*(input.valueAsNumber-input.min)/(input.max-input.min)+'%');
  }
  const cost=get('#drag-rate');
  const toggle=get('.gross-toggle');
  let compare=false;
  function showCost(){
    const drag=cost.valueAsNumber/10000, gross=100000*1.06**10, net=100000*(1.06-drag)**10;
    get('#cost-amount').textContent=dollars(compare?gross:net);
    get('.cost-bar i').style.transform='scaleX('+(compare?1:net/gross)+')';
    get('#cost-label').textContent=compare?'before costs':'retained · '+dollars(gross-net)+' lost to costs';
    get('#cost-rate').textContent=pct(drag);
    fillTrack(cost);
    cost.setAttribute('aria-valuetext',pct(drag));
  }
  function compareGross(active){
    compare=active;
    toggle.setAttribute('aria-pressed',String(active));
    toggle.textContent=active?'Show net wealth':'Compare before costs';
    showCost();
  }
  on(toggle,'click',()=>compareGross(!compare));
  on(get('.cost-display'),'pointerenter',e=>{if(e.pointerType==='mouse')compareGross(true);});
  on(get('.cost-display'),'pointerleave',()=>compareGross(false));
  on(cost,'input',()=>compareGross(false));showCost();
  const modes=all('[data-mode]');
  // Adjacent segments share their two end points as CSS interpolates the transforms.
  const strokes=all('.scenario-live path');
  function mode(i){
    modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    strokes.forEach((el,j)=>{
      const y=scenarioY(i,j/80),dy=scenarioY(i,(j+1)/80)-y;
      el.style.transform=`translate(${5*j}px,${y}px) skewY(${Math.atan(dy/5)}rad)`;
    });
    get('#path-note').textContent=['6% annual growth','10% annual growth','6% growth with a 30% loss in year 5'][i]+' · '+dollars(100000*(i===1?1.10:1.06)**10*(i===2 ? .7:1))+' at year 10';
  }
  modes.forEach((b,i)=>on(b,'click',()=>mode(i)));mode(0);
  const capital=get('#capital'), years=get('#years');
  function simulate(){
    fillTrack(capital);fillTrack(years);
    const c=capital.valueAsNumber,t=years.valueAsNumber;
    const {retained,baseline,savings}=savingsProjection(c,t);
    get('[for=capital]').textContent=dollars(c);
    get('[for=years]').textContent=t+(t===1?' year':' years');
    capital.setAttribute('aria-valuetext',dollars(c));years.setAttribute('aria-valuetext',get('[for=years]').textContent);
    get('#saving').textContent=dollars(savings);
    const y=value=>85-77*(value-c)/(retained-c);
    const lower=plotPath(400,t,u=>y(savingsProjection(c,t*u).retained));
    const higher=plotPath(400,t,u=>y(savingsProjection(c,t*u).baseline));
    get('.projection-lines .lower').setAttribute('d',lower);
    get('.projection-lines .higher').setAttribute('d',higher);
    get('.projection-lines .band').setAttribute('d',lower+'L'+higher.slice(1).split('L').reverse().join('L')+'Z');
    get('#lower').textContent=dollars(retained);get('#higher').textContent=dollars(baseline);
  }
  on(capital,'input',simulate);on(years,'input',simulate);simulate();
  const form=get('#request'), msg=get('#message'), status=get('#copy-status');
  on(form,'input',()=>get('#preview').hidden=true);
  on(form,'submit',e=>{
    e.preventDefault();
    const name=form.elements.first.value.trim();
    msg.value='Hi Chris! '+(name?'I’m '+name+'. ':'')+'I’d like '+(form.elements.interest.selectedIndex?'a private briefing on FinSight.':'to join the FinSight early access list.')+' Thanks!';
    get('#preview').hidden=false;
    status.textContent='Copy this message, then paste and send it on Instagram.';
    msg.focus();
  });
  on(get('#copy-msg'),'click',async()=>{
    try{await navigator.clipboard.writeText(msg.value);status.textContent='Copied. Open Instagram, paste and send your message.';}
    catch{msg.select();status.textContent='Copy the selected text, then paste and send it on Instagram.';}
  });
  measure();
  return ()=>{globe.stop();controller.abort();reveal.disconnect();resize.disconnect();cancelAnimationFrame(frame);};
}
