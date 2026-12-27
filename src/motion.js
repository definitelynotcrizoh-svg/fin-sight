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
function horizonArt(){
  // Generate ribbon contours once. Only the containing layers move during the scroll.
  const {sin,cos,exp}=Math;
  const wave=(t,u,band)=>{
    const bell=(m,w)=>exp(-(((t-m)/w)**2));
    const slope=335-90*t;
    if(band===1)return slope+68*sin(t*10+1.4+u*1.55)+32*cos(t*18-2+u*2.4)-66*bell(.86,.135)+u*38;
    if(band===2)return slope+55*sin(t*14+3+u*.9)+54*cos(t*11-u*.9)+u*23;
    return slope-94*bell(.285+u*.065,.10)+77*bell(.47+u*.05,.119)
      -146*bell(.72+u*.048,.098)+55*bell(.915+u*.06,.09)+u*(42+24*sin(t*16))+12*sin(t*20+u*2);
  };
  const contours=(band,n,color)=>sequence(n,i=>{
    const u=i/(n-1)*2-1;
    return `<path fill="none" stroke="${color}" opacity="${.12+.42*(1-Math.abs(u))}" stroke-width="${i%6===0?1.15:.62}" d="${plotPath(800,185,t=>wave(t,u,band))}"/>`;
  });
  let seed=87;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const dots=sequence(420,i=>{
    const t=rand(), y=wave(t,rand()*2-1,i%3)+(rand()-.5)*145;
    return `<circle cx="${(800*t).toFixed(1)}" cy="${y.toFixed(1)}" r="${i%13===0?1.8:.8}" fill="${i%7?'#62efc4':'#f4cb67'}" opacity="${(.14+rand()*.68).toFixed(2)}"/>`;
  });
  const path=plotPath(700,100,horizonY);
  const labels=[['FPT',140,132],['USD',290,220],['VNM',375,115],['VND',505,383],['HPG',216,399],['GOLD',655,177]];
  return `<svg class="horizon" viewBox="0 0 760 500" aria-hidden="true">
    <defs>
      <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".19" stop-color="white"/><stop offset=".86" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <mask id="edges"><rect width="800" height="500" fill="url(#fade)"/></mask>
      <linearGradient id="field" x2="0" y2="1"><stop stop-color="#10b981" stop-opacity=".35"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#9cffe1"/><stop offset=".16" stop-color="#1efbb1" stop-opacity=".6"/><stop offset="1" stop-color="#10b981" stop-opacity="0"/></radialGradient>
      <pattern id="mesh" width="70" height="60" patternUnits="userSpaceOnUse"><path d="M0 60V0H70" stroke="#678d86" stroke-opacity=".22" fill="none"/><path d="M0 3V0H3" stroke="#A3CBC3" stroke-opacity=".45" fill="none"/></pattern>
    </defs>
    <g mask="url(#edges)"><rect y="60" width="800" height="362" fill="url(#mesh)"/>
    <g class="noise">
      <g class="trail-back">${contours(2,19,'#237967')}${contours(1,24,'#47b79f')}</g>
      <g class="trail-front">${contours(0,44,'#29f4b6')}
      <path d="${plotPath(800,185,t=>wave(t,0,0))}" fill="none" stroke="#abffe9" stroke-width="2"/>
      <path d="${plotPath(800,185,t=>wave(t,.2,1)+13*sin(t*33))}" fill="none" stroke="#d4af37" opacity=".74" stroke-width="1.2"/>
      ${sequence(3,i=>{
        const t=[.285,.468,.72][i],x=t*800,y=wave(t,0,0);
        return `<g transform="translate(${point(x,y)})"><circle r="32" fill="url(#halo)"/><circle r="5" fill="#e5fff6"/><circle r="10" fill="none" stroke="#54ffce" opacity=".55"/></g>`;
      })}</g>
      <g class="specks">${dots}</g>
      ${join(labels,([name,x,y])=>`<text x="${x}" y="${y}" fill="#9dd0c1" font-size="14" opacity=".69">${name}</text>`)}
    </g></g>
    <g class="resolved" transform="translate(28 0)">
      <path d="${path}V435H0Z" fill="url(#field)"/>
      <path d="${path}" stroke="#10b981" stroke-width="12" opacity=".13" fill="none"/>
      <path d="${path}" stroke="#4afac0" stroke-width="3" fill="none"/>
      ${join([1,5,10],yr=>`<path d="M${yr*70} 436V${horizonY(yr/10)}" stroke="#d4af37" opacity=".5" stroke-dasharray="3 6"/><circle cx="${yr*70}" cy="${horizonY(yr/10)}" r="5" fill="#d4af37"/>`)}
      <g class="locator"><circle r="32" fill="url(#halo)"/><circle r="6" fill="#fff"/></g>
    </g>
    <path d="M28 438H728" stroke="#92c9bc" stroke-opacity=".25"/>
    ${sequence(51,i=>`<path d="M${28+i*14} 438v${i%5?4:9}" stroke="#85a59a" opacity=".5"/>`)}
    ${sequence(6,i=>`<text x="${28+i*140}" y="473" fill="#88999e" font-size="14" text-anchor="middle">${i===0?'NOW':i*2+'Y'}</text>`)}
  </svg>`;
}

export function scenarioY(i,t){
  const price=(1+[.06,.10,.06][i])**(t*10);
  const loss=i===2 ? .3*bounded((t-.44)*16.667):0;
  return 82-76*(price*(1-loss)-.8)/1.85;
}
function deck(){
  return `<section id="signal" class="ledger-block frame">
    <div class="kicker">The Signal</div>
    <h2>Your portfolio, <em>in focus.</em></h2>
    <div class="bento">
      <article class="allocation"><div class="micro">01 / Holdings</div>
        <h3>Unified Balance Sheet</h3><p>See assets in different currencies side by side, converted to one reporting currency.</p>
        <div class="split-row"><b>$250,000</b><span class="micro">USD equivalent</span></div>
        <div class="alloc-bar">${join([52,28,12,8],n=>`<i style="flex:${n}"></i>`)}</div>
        ${join([['Equities','VND','130,000',52],['Bonds','USD','70,000',28],['Cash','EUR','30,000',12],['Gold','USD','20,000',8]],([name,ccy,value,n])=>`<div class="asset"><span>${name}</span><span>${ccy}</span><span>$${value}</span><span>${n}%</span></div>`)}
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
    ${join(keys,key=>{
      const line=lines[key];
      const label=key==='capex'?'Asset purchases':key==='cashChange'?'Net flow before FX':titles[key];
      return `<div class="folio-row ${key===metric?'highlight':''}"><span>${label}</span>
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
          <h1>See the <em>signal</em><br>beneath the noise.</h1>
          <p>Bring your assets, costs and long-term scenarios into one clear view of your wealth.</p>
          <div class="links"><a class="primary" href="#briefing">Request Access ${upRight}</a>
          <a class="terminal-button" data-launch href="#financials">Open terminal ${forward}</a></div>
        </div>
        <div class="visual">
          <div class="visual-head micro"><span><i></i>Live Wealth Horizon</span><span>USD / Simulation</span></div>
          ${horizonArt()}
          <div class="milestone" aria-hidden="true"><small></small><b></b></div>
          <div class="score"><small>${lineIcon('M3 12h4l3-9 4 18 3-9h4',18)} Clarity Score</small><b>98.4</b><small>Illustrative</small></div>
          <input id="horizon-year" type="range" aria-label="Simulated year at 9% annual growth on $100,000" min="0" max="10" value="10">
        </div>
      </div>
      <div class="stage-foot">
        <a href="${isBuiltIn()?'#statements':'#signal'}">${lineIcon('M12 3v18m-7-7 7 7 7-7',16)} Scroll to explore</a>
        <div class="phases">${join(['Noise','Signal','Clarity'],(label,i)=>`<button data-phase="${i}"><span>0${i+1}</span>${label}</button>`)}</div>
      </div>
    </div></section>
    ${statementReel()}${deck()}${chapters()}${letter()}${simulator()}
    <footer class="frame">${brand}<span>© 2026 FinSight. Founded by Chris Lam.</span><a data-launch href="#financials">Terminal</a><a href="${repo}">GitHub ${upRight}</a><a href="#home">Back to top ↑</a></footer>
  </div>`;
}


// Non-pinned screens finish the reveal before the chart leaves the viewport.
export function heroProgress(y,reduced,pinned,top,length,chartY){
  if(reduced)return 1;
  return pinned?bounded((y-top)/length):bounded(y/Math.max(125,chartY-90));
}

// Each visit owns its listeners, observers and animation frame.
function startMotion(home){
  const get=s=>home.querySelector(s), all=s=>[...home.querySelectorAll(s)];
  const controller=new AbortController();
  const on=(target,event,callback)=>target.addEventListener(event,callback,{signal:controller.signal});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width:767px), (max-height:560px)');
  const stage=get('.stage'), process=get('.process'), track=get('.track'), visual=get('.visual');
  const reel=reelController(get('#statements'),on,glide);
  const range=get('#horizon-year'), tip=get('.milestone'), locator=get('.locator');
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
  let lastYearShown,chartY;
  function applyYear(yr){
    if(lastYearShown===yr)return;
    lastYearShown=yr;
    const t=yr/10, val=dollars(100000*1.09**yr);
    range.value=yr;
    range.setAttribute('aria-valuetext','Year '+yr+', '+val);
    tip.querySelector('small').textContent='Year '+yr;
    tip.querySelector('b').textContent=val;
    const x=28+t*700,y=horizonY(t);
    locator.style.transform=`translate(${x-28}px,${y}px)`;
    const scale=visual.clientWidth/760;
    const dx=yr>=8?x*scale-tip.offsetWidth-16:Math.max(1,x*scale-tip.offsetWidth/2);
    const dy=y*scale-(yr>=8?Math.min(tip.offsetHeight*.85,y*scale-24):tip.offsetHeight+15);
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
    const resolve=manual!==null?1:bounded((p-.35)/.35);
    const lock=manual===null||manual===10?bounded((p-.69)/.17):0;
    const index=p<.35?0:p<.7?1:2;
    phases.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    visual.style.setProperty('--noise',1-resolve);
    visual.style.setProperty('--clarity',lock);
    visual.style.setProperty('--squeeze',1-resolve*.72);
    visual.style.setProperty('--cut',(1-bounded(resolve*1.43))*100+'%');
    visual.style.setProperty('--readout',manual!==null?1:bounded(resolve*12));
    visual.style.setProperty('--lift',(1-lock)*22+'px');
    visual.style.setProperty('--drift',(-22*p)+'px');
    applyYear(manual??(resolve<.33?1:resolve<.72?5:10));
    const q=pinned?bounded((y-processY)/processLength):0;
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
    chartY=visual.getBoundingClientRect().top+scrollY;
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
    if(reduce.matches||e.pointerType!=='mouse'||e.buttons||(manual===null&&pinned&&scrollY<topY+stageLength*.35))return;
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
  for(const el of [...all('.bento article'),get('.signature')])reveal.observe(el);
  const cost=get('#drag-rate');
  const toggle=get('.gross-toggle');
  let compare=false;
  function showCost(){
    const drag=cost.valueAsNumber/10000, gross=100000*1.06**10, net=100000*(1.06-drag)**10;
    get('#cost-amount').textContent=dollars(compare?gross:net);
    get('.cost-bar i').style.transform='scaleX('+(compare?1:net/gross)+')';
    get('#cost-label').textContent=compare?'before costs':'retained · '+dollars(gross-net)+' lost to costs';
    get('#cost-rate').textContent=pct(drag);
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
    const c=capital.valueAsNumber,t=years.valueAsNumber;
    const {retained,baseline,savings}=savingsProjection(c,t);
    get('[for=capital]').textContent=dollars(c);
    get('[for=years]').textContent=t+(t===1?' year':' years');
    capital.setAttribute('aria-valuetext',dollars(c));years.setAttribute('aria-valuetext',get('[for=years]').textContent);
    get('#saving').textContent=dollars(savings);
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
  return ()=>{controller.abort();reveal.disconnect();resize.disconnect();cancelAnimationFrame(frame);};
}
