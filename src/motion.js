import {say,tell,when,inVietnamese} from './language.js';
// FinSight editorial page. The statement preview uses filings. Portfolio projections are illustrative.
const logoImage='<img class="logo-full" alt="FinSight" width="36" height="45" src="./logo.svg?v=1">';
const homeAnchors=['#home','#statements','#signal','#process','#letter','#access','#briefing'];
const bounded=x=>Math.min(1,Math.max(0,x));
const dollars=value=>'$'+Math.round(value).toLocaleString(inVietnamese()?'vi-VN':'en-US');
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

// The opening story uses the DCF tab's own function and example assumptions.
function heroModel(wacc){
  const issuer=packagedData.companies.find(c=>c.ticker==='VNM');
  return discountedCashFlow({...dcfStart(issuer),wacc});
}
const heroStart=()=>dcfStart(packagedData.companies.find(c=>c.ticker==='VNM'));

export function scenarioY(i,t){
  const price=(1+[.06,.10,.06][i])**(t*10);
  const loss=i===2 ? .3*bounded((t-.44)*16.667):0;
  return 82-76*(price*(1-loss)-.8)/1.85;
}
// The ring, bar and legend share the same illustrative holdings.
const positions=[
  ['Equities','VND',130000,'#ffd42a'],['Bonds','USD',70000,'#f3eddf'],
  ['Cash','EUR',30000,'#7d7664'],['Gold','USD',20000,'#e08a1e']
];
const assetName=name=>say(name,{Equities:'Cổ phiếu',Bonds:'Trái phiếu',Cash:'Tiền mặt',Gold:'Vàng'}[name]);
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
      <circle r="117" stroke="#f3eddf" stroke-opacity=".12" fill="none"/>
      ${sequence(100,i=>`<path d="M0 -127v${i%5?4:8}" transform="rotate(${3.6*i})" stroke="#f3eddf" opacity="${i%5?.16:.5}"/>`)}
      ${join(segments,({tone,share})=>{
        const start=offset;
        offset+=share;
        return `<g class="arc" transform="rotate(${-90+3.6*start})" fill="none" stroke="${tone}" stroke-dasharray="${share-.65} 100">
          <circle pathLength="100" r="95" stroke-width="26"/>
        </g>`;
      })}
    </svg>
    <div><small>${tell('Total assets')}</small><b>${dollars(total)}</b><small>${say('USD equivalent','quy đổi USD')}</small></div>
    </div>
    <div class="alloc-bar">${join(segments,({share,tone})=>`<i style="flex:${share};--tone:${tone}"></i>`)}</div>
    ${join(segments,({name,ccy,value,tone,share},i)=>`<button class="asset" data-asset="${i}" aria-pressed="false" style="--tone:${tone}"><span>${assetName(name)}</span><span>${ccy}</span><span>${dollars(value)}</span><span>${share}%</span></button>`)}`;
}
function deck(){
  return `<section id="signal" class="ledger-block frame">
    <div class="kicker">${say('The Signal','Tín hiệu')}</div>
    <h2 class="pairline">${say(`<span>Your portfolio,</span> <em>in focus.</em>`,`<span>Danh mục của bạn,</span> <em>rõ từng phần.</em>`)}</h2>
    <div class="bento">
      <article class="allocation"><h3>${say(`Unified Balance Sheet`,`Bảng tài sản hợp nhất`)}</h3><p>${say(`See assets in different currencies side by side, converted to one reporting currency.`,`Xem tài sản bằng nhiều loại tiền cạnh nhau, quy về một đồng tiền chung.`)}</p>
        ${portfolioRing()}
      </article>
      <article class="drag"><h3>${say(`Fee & Tax Drag X-Ray`,`Phí và thuế lấy đi bao nhiêu`)}</h3>
        <p>${say(`Compare a decade of 6% annual growth with and without fees and taxes.`,`So sánh mười năm tăng trưởng 6% mỗi năm, có và không có phí, thuế.`)}</p>
        <div class="cost-display"><b id="cost-amount"></b><span id="cost-label"></span></div>
        <div class="cost-bar" aria-hidden="true"><i></i></div>
        <button class="gross-toggle" aria-pressed="false">${say('Compare before costs','So với trước chi phí')}</button>
        <label class="cost-slider">${say('Annual drag','Chi phí mỗi năm')} <output id="cost-rate"></output>
        <input aria-label="${say('Annual fee and tax drag','Phí và thuế mỗi năm')}" id="drag-rate" type="range" min="0" max="300" step="5" value="125"></label>
      </article>
      <article class="stress"><h3>${say(`Scenario Stress-Testing`,`Thử kịch bản`)}</h3>
        <div class="paths">${join([say('Base','Cơ sở'),say('Bull','Tích cực'),say('Drawdown','Sụt giảm')],(s,i)=>`<button data-mode="${i}" aria-pressed="${i===0}">${s}</button>`)}</div>
        <svg viewBox="0 0 400 90" aria-hidden="true">
          <path d="M0 18H400M0 42H400M0 66H400" stroke="#ffffff10"/>
          ${join([0,1,2],i=>`<path class="scenario-path" d="${plotPath(400,100,t=>scenarioY(i,t))}" fill="none" stroke="${['#f3eddf','#ffd42a','#ff8a5c'][i]}" stroke-width="2.5"/>`)}
          <g class="scenario-live" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
            ${sequence(80,()=>'<path d="M0 0H5" vector-effect="non-scaling-stroke"/>')}
          </g>
        </svg>
        <small id="path-note" aria-live="polite"></small>
      </article>
    </div>
    <p class="fine">${say(`Illustrative portfolios in USD. The cost and risk examples start at $100,000 and exclude deposits and withdrawals.`,`Danh mục minh họa bằng USD. Ví dụ về chi phí và rủi ro bắt đầu từ $100.000, không tính nộp thêm hay rút ra.`)}</p>
  </section>`;
}

function chapters(){
  const items=[
    [say('Ingest','Thu thập'),say('Start with the source.','Bắt đầu từ nguồn.'),say('Open an issuer’s filing and follow each figure back to the page it came from.','Mở báo cáo của doanh nghiệp và lần theo từng con số về đúng trang gốc.'),'M4 4h16v16H4zM8 9h8m-8 4h8m-8 4h4','#sources',say('Browse filings','Xem tài liệu')],
    [say('Normalize','Chuẩn hóa'),say('Put figures on equal terms.','Đặt số liệu lên cùng mặt bằng.'),say('Compare the same reporting periods in one currency and unit. Separate nine-month results from a single quarter.','So sánh cùng kỳ báo cáo, cùng loại tiền và đơn vị. Tách kết quả chín tháng khỏi kết quả một quý.'),'M3 6h18M3 12h18M3 18h18M7 4v4m10 2v4M9 16v4','#compare',say('Compare companies','So sánh doanh nghiệp')],
    [say('Diagnose','Chẩn đoán'),say('Find what changed.','Tìm điều đã thay đổi.'),say('Check profit growth against cash flow and balance sheet movements before drawing a conclusion.','Đối chiếu tăng trưởng lợi nhuận với dòng tiền và bảng cân đối trước khi kết luận.'),'M15 15l6 6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M6 10h2l1-2 2 4 1-2h2','#screener',say('Screen the VN30','Lọc VN30')],
    [say('Act','Hành động'),say('Test your assumptions.','Thử lại giả định.'),say('Change the discount rate or growth estimate. Record what would change your mind before taking action.','Đổi tỷ lệ chiết khấu hoặc mức tăng trưởng. Ghi lại điều gì sẽ khiến bạn đổi ý trước khi hành động.'),'M4 19V5m0 14h16M7 14l4-5 3 3 6-8m-5 0h5v5','#dcf/VNM',say('Try the DCF model','Thử mô hình DCF')]
  ];
  return `<section id="process" class="process"><div class="pin frame">
    <div class="kicker">${say('Methodology','Phương pháp')}</div><h2 class="pairline">${say(`<span>How FinSight</span> <em>thinks.</em>`,`<span>Cách FinSight</span> <em>tư duy.</em>`)}</h2>
    <div class="track">
      <svg class="thread" viewBox="0 0 1000 2" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1H1000" stroke="#ffd42a" stroke-width="2"/></svg>
      ${join(items,([title,lead,copy,d,href,link],i)=>`<article class="chapter">
        <span class="step-name"><b>${i+1}</b>${title}</span>${lineIcon(d,38)}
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
    <div class="steps">${join(items,([title],i)=>`<button data-step="${i}"><span>${i+1}</span>${title}</button>`)}</div>
  </div></section>`;
}

function letter(){
  return `<section id="letter" class="paper"><div class="frame">
    <div class="kicker">${say("Founder's Note","Lời người sáng lập")}</div>
    <div><h2 class="pairline">${say(`<span>Wealth should give you</span> <em>room to think.</em>`,`<span>Tài chính nên cho bạn</span> <em>khoảng lặng để nghĩ.</em>`)}</h2>
    <p>${say(`I want to open a financial app, answer a question and get on with my day. I’m building FinSight for anyone who wants the same.`,`Tôi muốn mở một ứng dụng tài chính, tìm được câu trả lời rồi tiếp tục ngày của mình. Tôi làm FinSight cho những ai cũng muốn như vậy.`)}</p>
    <p>${say(`A flash of red can make a day feel urgent. A small fee can quietly compound for decades. I want the second number to be as easy to see as the first.`,`Một mảng đỏ trên bảng giá có thể khiến cả ngày trở nên vội vã. Một khoản phí nhỏ lại âm thầm cộng dồn hàng chục năm. Tôi muốn con số thứ hai dễ thấy như con số thứ nhất.`)}</p>
    <p>${say(`I want you to be able to check the source, question an assumption and take your time. If you close FinSight feeling less anxious and more certain of what matters to you, I’ve done my job.`,`Tôi muốn bạn kiểm tra được nguồn, đặt câu hỏi với giả định và không phải vội. Nếu bạn đóng FinSight với tâm trạng nhẹ hơn và rõ hơn về điều quan trọng với mình, tôi đã làm tốt việc của mình.`)}</p>
    <svg class="signature" viewBox="0 0 260 86" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M51 23C75-7 22 18 9 48S32 65 52 43C86 5 83-5 69 16L42 62Q68 30 61 47T77 44L72 56Q82 33 89 42Q81 47 96 43L89 55Q91 59 108 44C130 29 103 37 109 47Q118 57 101 56L127 45M98 32l2-2M119 66C152 46 192-12 167 12Q151 29 139 59Q163 51 188 56M196 40Q189 34 179 48T195 45Q208 30 194 53Q196 62 215 41L207 56Q230 30 221 54Q242 32 234 49Q231 60 255 44M39 74Q166 54 228 66"/></svg>
    <strong>Chris Lam</strong><small>${say(`Founder of FinSight`,`Người sáng lập FinSight`)}</small></div>
  </div></section>`;
}
function simulator(){
  return `<section id="access" class="frame ledger-block">
    <div class="kicker">${say(`Interactive simulator`,`Mô phỏng tương tác`)}</div><h2 class="pairline">${say(`<span>What could you</span> <em>keep?</em>`,`<span>Bạn có thể</span> <em>giữ lại bao nhiêu?</em>`)}</h2>
    <article class="sim">
      <div>
        <label>${say('Starting capital','Vốn ban đầu')} <output for="capital"></output><input id="capital" type="range" min="10000" max="1000000" step="5000" value="100000" aria-label="${say('Starting capital','Vốn ban đầu')}"></label>
        <label>${say('Time horizon','Thời gian')} <output for="years"></output><input id="years" type="range" min="1" max="40" value="20" aria-label="${say('Time horizon','Thời gian')}"></label>
      </div>
      <div><small>${say(`Projected net clarity savings`,`Số tiền giữ lại thêm (dự phóng)`)}</small><b id="saving" aria-live="polite"></b>
        <svg class="projection-lines" viewBox="0 0 400 92" aria-hidden="true" preserveAspectRatio="none">
          <path d="M0 15H400M0 45H400M0 75H400" stroke="#ffffff18"/>
          <path class="band" fill="#ffd42a1f"/>
          <path class="lower" stroke="#ffd42a" stroke-width="2.6" fill="none"/>
          <path class="higher" stroke="#f3eddf" stroke-width="1.8" fill="none" stroke-dasharray="5 4"/>
        </svg>
        <div class="split-row">${say('Lower costs','Chi phí thấp')} <span id="lower"></span></div>
        <div class="split-row">${say('Baseline','Mức so sánh')} <span id="higher"></span></div>
      </div>
    </article>
    <p class="fine">${say(`Hypothetical difference in ending wealth with annual costs of 0.40% versus 1.25%. Both assume a 6% annual return before costs, annual compounding and no additional deposits or withdrawals. Actual returns and taxes vary.`,`Chênh lệch giả định về tài sản cuối kỳ khi chi phí mỗi năm là 0,40% so với 1,25%. Cả hai giả định lợi nhuận 6% mỗi năm trước chi phí, lãi kép hằng năm và không nộp thêm hay rút ra. Lợi nhuận và thuế thực tế sẽ khác.`)}</p>
  </section>
  <section id="briefing" class="call"><div class="frame">
    <div><h2 class="pairline">${say(`<span>Request</span> <em>access.</em>`,`<span>Đăng ký</span> <em>dùng thử.</em>`)}</h2>
      <p>${say('Prepare a private message for Chris at','Soạn tin nhắn riêng cho Chris tại')} <a href="https://www.instagram.com/finsight_ai_fsa/" target="_blank" rel="noopener">@finsight_ai_fsa</a>.</p></div>
      <div><form id="request">
        <input aria-label="${say('First name (optional)','Tên (không bắt buộc)')}" placeholder="${say('First name (optional)','Tên (không bắt buộc)')}" maxlength="40" name="first" autocomplete="given-name">
        <select aria-label="${say('Request type','Loại yêu cầu')}" name="interest"><option>${say('Early access','Dùng thử sớm')}</option><option>${say('Private briefing','Trao đổi riêng')}</option></select>
        <button class="primary">${say('Prepare message','Soạn tin nhắn')} ${forward}</button>
      </form>
      <div id="preview" hidden><textarea aria-label="${say('Request message','Nội dung tin nhắn')}" rows="3" id="message" maxlength="500"></textarea>
        <div class="links"><button id="copy-msg">${say('Copy message','Sao chép tin nhắn')}</button><a class="primary" target="_blank" rel="noopener" href="https://ig.me/m/finsight_ai_fsa">${say('Open Instagram','Mở Instagram')} ${upRight}</a></div>
        <p id="copy-status" role="status"></p>
      </div>
      <small>${say(`Send the message in Instagram to complete your request. FinSight does not save this form.`,`Gửi tin nhắn trên Instagram để hoàn tất yêu cầu. FinSight không lưu biểu mẫu này.`)}</small></div>
  </div></section>`;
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
    <div class="folio-top"><span><img src="./favicon.svg?v=7" alt=""> FinSight</span><span>HOSE &nbsp;/&nbsp; VNM</span><span>0${i+1} — 03</span></div>
    <div class="folio-title">${tell(title)}</div>
    <div class="folio-stat"><span>${tell(titles[metric])}</span><b>${num(value)}</b><span>${change>0?'↑ ':'↓ '}${pct(Math.abs(change))}</span></div>
    <div class="folio-row folio-head"><span>${say('VND billion','Tỷ đồng')}</span><span></span><span>${when(balance?'31 Dec 25':'9M 2025')}</span><span>${when(balance?'30 Sep 26':'9M 2026')}</span></div>
    ${join(keys,(key,rowIndex)=>{
      const line=lines[key];
      const label=key==='capex'?'Asset purchases':key==='cashChange'?'Net flow before FX':titles[key];
      return `<div style="--row:${rowIndex}" class="folio-row ${key===metric?'highlight':''}"><span>${tell(label)}</span>
        <span class="folio-bars" aria-hidden="true"><i style="width:${100*Math.abs(line.prior)/max}%"></i><i style="width:${100*Math.abs(line.value)/max}%" class="${line.value<0?'outflow':''}"></i></span>
        <span>${num(line.prior)}</span><span>${num(line.value)}</span></div>`;
    })}
    <div class="folio-foot"><span>Vinamilk · ${say('Consolidated VAS','VAS hợp nhất')}</span><span>${say('SEP 2026','THÁNG 9/2026')}</span></div>
  </div>`;
}
function statementReel(){
  const issuer=packagedData.companies.find(c=>c.ticker==='VNM');
  if(!isBuiltIn()||!issuer?.interim)return '';
  return `<section id="statements" class="showcase" aria-label="${say('Vinamilk statement preview','Xem trước báo cáo của Vinamilk')}">
    <div class="reel-pin frame">
      <div class="reel-heading">
        <div class="kicker">${say(`Inside the terminal`,`Bên trong ứng dụng`)}</div>
        <h2 class="pairline">${say(`<span>One company.</span> <em>Three statements.</em>`,`<span>Một doanh nghiệp.</span> <em>Ba báo cáo.</em>`)}</h2>
        <p>${say(`Follow Vinamilk’s earnings, assets and cash flows through its September 2026 filing.`,`Theo dõi lợi nhuận, tài sản và dòng tiền của Vinamilk qua báo cáo tháng 9/2026.`)}</p>
      </div>
      <div class="reel-scene">
        <div class="orbit" aria-hidden="true">
          <svg viewBox="0 0 600 600" fill="none">
            <circle cx="300" cy="300" r="280" stroke="#ffd42a" stroke-opacity=".22"/>
            ${sequence(120,i=>`<path d="M300 -290v${i%10?5:13}" transform="translate(0 300) rotate(${i*3} 300 0)" stroke="#f3eddf" opacity="${i%10 ? .16 : .6}"/>`)}
            <path d="M20 300A280 280 0 0 1 300 20" stroke="#ffd42a" stroke-width="2"/>
            <circle cx="300" cy="20" r="5" fill="#ffd42a"/>
          </svg>
        </div>
        <div class="reel-camera"><div class="reel-axis"><div class="reel-wheel">
          ${join(reports,(report,i)=>reportFace(report,i,issuer.interim.lines))}
        </div></div></div>
      </div>
      <div class="reel-controls">
        <div class="reel-tabs" role="group" aria-label="${say('Choose a statement','Chọn báo cáo')}">
          ${join(reports,(r,i)=>`<button data-face="${i}" aria-label="${tell(r.title)}" aria-pressed="${i===0}"><span>0${i+1}</span> ${say(r.label,['Kết quả','Cân đối','Dòng tiền'][i])}</button>`)}
        </div>
        <a class="reel-open" data-launch href="#financials/VNM/income">${say('View in terminal','Mở trong ứng dụng')} ${forward}</a>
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


// Real figures from the bundled filings: Q3 2026 net profit against Q3 2025.
function quarterGrowth(){
  return packagedData.companies.map(c=>({c,v:interimRows(c,true)[0].profitGrowth}))
    .filter(({v})=>Number.isFinite(v)).sort((a,b)=>a.c.ticker.localeCompare(b.c.ticker));
}
const signedPercent=v=>(v>0?'+':'−')+num(Math.abs(v)*100,1)+'%';
function resultTags(){return quarterGrowth().map(({c,v})=>c.ticker+' '+signedPercent(v));}
function earningsTape(){
  if(!isBuiltIn())return '';
  const items=quarterGrowth();
  const run=spare=>`<div class="tape-run" ${spare?'aria-hidden="true"':''}>${join(items,({c,v})=>
    `<a data-launch ${spare?'tabindex="-1"':''} href="#financials/${c.ticker}/income/q3" title="${escapeHTML(tell(c.name))}"><b>${c.ticker}</b> ${signedPercent(v)}</a>`)}</div>`;
  return `<section class="tape" aria-label="${say('VN30 net profit, third quarter of 2026 compared with 2025','Lợi nhuận sau thuế VN30, quý 3/2026 so với quý 3/2025')}">
    <p>${say('Q3 2026 net profit,<br>year on year','LNST quý 3/2026,<br>so với cùng kỳ')}</p><div class="tape-window"><div class="tape-belt">${run(false)}${run(true)}</div></div></section>`;
}

function beats(){
  const start=heroStart(), model=heroModel(start.wacc), first=model.forecast[0], fifth=model.forecast[4];
  return `<div class="beats">
    <div class="beat" data-beat="0"><h2 class="pairline">${say(`<span>Forecast</span> <em>the cash.</em>`,`<span>Dự báo</span> <em>dòng tiền.</em>`)}</h2>
      <p>${say(`Five years of free cash flow for Vinamilk, starting at ${num(first.fcff)} and growing ${num(start.growthRate,1)}% a year. Every tower is drawn to scale.`,`Năm năm dòng tiền tự do của Vinamilk, bắt đầu từ ${num(first.fcff)} và tăng ${num(start.growthRate,1)}% mỗi năm. Mọi tòa tháp đều vẽ đúng tỷ lệ.`)}</p></div>
    <div class="beat" data-beat="1"><h2 class="pairline">${say(`<span>Discount</span> <em>the wait.</em>`,`<span>Chiết khấu</span> <em>thời gian chờ.</em>`)}</h2>
      <p>${say(`Money that arrives later is worth less now. At a cost of capital of ${num(start.wacc,1)}%, ${num(fifth.fcff)} in year five is worth ${num(fifth.pv)} today.`,`Tiền đến muộn thì hôm nay có giá trị thấp hơn. Với chi phí vốn ${num(start.wacc,1)}%, ${num(fifth.fcff)} ở năm thứ năm chỉ bằng ${num(fifth.pv)} hôm nay.`)}</p></div>
    <div class="beat" data-beat="2"><h2 class="pairline">${say(`<span>Add what</span> <em>comes after.</em>`,`<span>Cộng thêm</span> <em>phần về sau.</em>`)}</h2>
      <p>${say(`The tall tower holds every year beyond the fifth. It makes up <b id="hero-share"></b> of the estimate.`,`Tòa tháp cao chứa mọi năm sau năm thứ năm. Nó chiếm <b id="hero-share"></b> giá trị ước tính.`)}</p>
      <div class="hero-value"><small>${say(`Enterprise value, VND billion`,`Giá trị doanh nghiệp, tỷ đồng`)}</small><strong id="hero-ev"></strong></div>
      <label class="hero-rate">${say('Cost of capital','Chi phí vốn')} <output id="hero-rate"></output>
        <input id="hero-wacc" type="range" min="8" max="16" step="0.25" value="${start.wacc}" aria-label="${say('Cost of capital in the Vinamilk example','Chi phí vốn trong ví dụ Vinamilk')}"></label>
      <a class="text-link" data-launch href="#dcf/VNM">${say('Open the full model','Mở mô hình đầy đủ')} ${forward}</a>
      <a class="text-link" data-launch href="#values">${say('See all 30 valuations','Xem định giá 30 doanh nghiệp')} ${forward}</a></div>
  </div>`;
}

function landing(){
  return `<div class="home" id="home">
    <div class="progress" aria-hidden="true"></div>
    <header class="mast"><div class="frame"><a href="#home" class="brand">${logoImage}</a>
      <nav id="anchor-menu"><a href="#signal">${say('The Signal','Tín hiệu')}</a><a href="#process">${say('Methodology','Phương pháp')}</a><a href="#letter">${say("Founder's Note","Lời ngỏ")}</a><a href="#access">${say('Simulator','Mô phỏng')}</a><a href="#briefing">${say('Sign up','Đăng ký')}</a><a data-launch href="#offers">${say('Learning kit','Bộ học')}</a></nav>
      ${languageSwitch()}
      <a class="primary" data-launch href="#values">${say('Valuations','Định giá')} ${upRight}</a>
      <button class="menu-button" aria-controls="anchor-menu" aria-label="${say('Navigation','Trình đơn')}" aria-expanded="false">${lineIcon('M3 8h18M3 16h18')}</button>
    </div></header>
    <section class="stage"><div class="pin">
      <div class="sky"><canvas aria-hidden="true"></canvas>
        <div class="marks" aria-hidden="true"><svg><polyline pathLength="1" fill="none"/></svg>
          ${sequence(4,()=>'<div class="mark"><span></span></div>')}</div>
        <div class="tower-labels" aria-hidden="true">
          ${sequence(5,i=>`<div class="tower-label" data-year="${i}"><b></b><small>${when('Sep '+(2027+i))}</small></div>`)}
          <div class="tower-label" data-early><b></b><small>${say('Years 1–5','Năm 1–5')}</small></div>
          <div class="tower-label" data-terminal><b></b><small>${say(`All later years`,`Các năm sau`)}</small></div>
        </div></div>
      <div class="scene frame">
        <div class="hud hud-open" aria-hidden="true"><b>VN30</b> ${say('Net profit, Q3 2026 <br>against Q3 2025','LNST quý 3/2026 <br>so với quý 3/2025')}</div>
        <div class="hud hud-scale">${say(`<b>Scale</b> 1 block = <br>VND ${num(blockValue)} billion`,`<b>Tỷ lệ</b> 1 khối = <br>${num(blockValue)} tỷ đồng`)}</div>
        <div class="lead">
          <h1 class="pairline">${say(`<span>See the signal</span> <em>beneath the noise.</em>`,`<span>Thấy tín hiệu</span> <em>giữa những ồn ào.</em>`)}</h1>
          <p>${say(`See what Vietnam’s largest listed companies could be worth, and read the filings behind each estimate.`,`Xem các doanh nghiệp lớn nhất sàn chứng khoán Việt Nam đáng giá bao nhiêu và đọc báo cáo gốc phía sau.`)}</p>
          <div class="links"><a class="primary" data-launch href="#values">${say('See valuations','Xem định giá')} ${upRight}</a>
          <a class="terminal-button" data-launch href="#market/FPT">${lineIcon('M4 6l6 6-6 6M12 18h8',17)} ${say('Open terminal','Mở ứng dụng')}</a>
          <a class="terminal-button" data-launch href="#offers">${lineIcon('M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zM12 6v14',17)} ${say('Learning kit','Bộ học định giá')}</a></div>
        </div>
        ${beats()}
      </div>
      <div class="stage-foot"><div class="frame">
        <a href="${isBuiltIn()?'#statements':'#signal'}">${lineIcon('M12 3v18m-7-7 7 7 7-7',16)} <span>${say(`Scroll to explore`,`Cuộn để khám phá`)}</span></a>
        <small class="stage-note">${say(`Vinamilk example. Rates based on its filings, VND billion.`,`Ví dụ Vinamilk. Tỷ lệ tính từ báo cáo, đơn vị tỷ đồng.`)}</small>
        <div class="phases">${join([say('Forecast','Dự báo'),say('Discount','Chiết khấu'),say('Value','Giá trị')],(label,i)=>`<button data-phase="${i}"><span>${i+1}</span>${label}</button>`)}</div>
        <button class="orbit-toggle" aria-label="${say('Pause scene animation','Tạm dừng chuyển động')}"></button>
      </div></div>
    </div></section>
    ${earningsTape()}${statementReel()}${deck()}${chapters()}${letter()}${simulator()}
    <footer class="finale"><div class="dust"><canvas aria-hidden="true"></canvas></div><div class="frame">
      <nav aria-label="${say('Explore FinSight','Khám phá FinSight')}"><a data-launch data-dust="candles" href="#market/FPT">${say('Terminal','Ứng dụng')}</a><a data-launch data-dust="towers" href="#dcf/VNM">${say('DCF model','Mô hình DCF')}</a><a data-dust="code" href="${repo}">GitHub</a><a data-dust="up" href="#home">${say('Back to top','Về đầu trang')}</a></nav>
      <a href="#home" class="brand">${logoImage}</a>
      <small>${say(`© 2026 FinSight. Founded by Chris Lam.`,`© 2026 FinSight. Sáng lập bởi Chris Lam.`)}${privacyLink()}${offerLinks()}</small></div></footer>
  </div>`;
}


// Non-pinned screens finish the reveal before the chart leaves the viewport.
export function heroProgress(y,reduced,pinned,top,length,chartY){
  if(reduced)return 1;
  return pinned?bounded((y-top)/length):bounded(y/Math.max(125,chartY-90));
}

// Three steps with a rest between them. The same timeline works in reverse.
export function storyFrame(p){
  return {forecast:motionRamp(p,.05,.24),discount:motionRamp(p,.37,.50),value:motionRamp(p,.63,.86)};
}

// When each block of text is on screen: fade in, hold, fade out.
export function beatOpacity(index,p){
  const [inA,inB,outA,outB]=[[.15,.23,.34,.40],[.42,.49,.60,.66],[.78,.88,2,3]][index];
  return motionRamp(p,inA,inB)*(1-motionRamp(p,outA,outB));
}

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

// Each visit owns its listeners, observers and animation frame.
function startMotion(home){
  const get=s=>home.querySelector(s), all=s=>[...home.querySelectorAll(s)];
  const controller=new AbortController();
  const on=(target,event,callback)=>target.addEventListener(event,callback,{signal:controller.signal});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width:767px), (max-height:560px)');
  const stage=get('.stage'), process=get('.process'), track=get('.track');
  const reel=reelController(get('#statements'),on,glide);
  const reading=readingMotion(home);
  const phases=all('[data-phase]'), steps=all('[data-step]'), chapterCards=all('.chapter');
  const lead=get('.lead'), beatNodes=all('.beat');
  const nav=get('.menu-button'), menu=get('#anchor-menu');
  const wacc=get('#hero-wacc'), rate={now:Number(get('#hero-wacc').value)};
  let model=heroModel(11);
  const scene=blockStage(stage,on,{model:()=>model,still:()=>reduce.matches,tags:resultTags()});
  const finale=dustStage(get('.finale'),on,{still:()=>reduce.matches});
  const effects=homeEffects(home,{on,reduced:reduce.matches});
  glideTo=y=>effects.glide(y);
  let pinned=false,tall=false,frame,topY,stageLength,processY,processLength,distance;
  function menuOpen(open){
    nav.setAttribute('aria-expanded',String(open));
    menu.classList.toggle('open',open);
  }
  on(nav,'click',()=>menuOpen(!menu.classList.contains('open')));
  on(home,'click',e=>{if(!nav.contains(e.target))menuOpen(false);});
  on(home,'keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){menuOpen(false);nav.focus();}});

  const yearLabels=all('.tower-label[data-year] b'), terminalLabel=get('.tower-label[data-terminal] b');
  let discounted=null;
  function showYears(discount){
    if(discount===discounted)return;
    discounted=discount;
    model.forecast.forEach((r,i)=>{
      yearLabels[i].innerHTML=discount?`<s>${num(r.fcff)}</s>${num(r.pv)}`:num(r.fcff);
    });
  }
  function showModel(value){
    model=heroModel(value);
    get('#hero-ev').textContent=num(model.enterprise);
    get('#hero-share').textContent=num(100*model.terminalPV/model.enterprise,1)+'%';
    get('#hero-rate').textContent=num(value,2)+'%';
    terminalLabel.textContent=num(model.terminalPV);
    get('.tower-label[data-early] b').textContent=num(model.explicitPV);
    discounted=null;
    scene.refresh();
  }
  on(wacc,'input',()=>{
    fillTrack(wacc);
    wacc.setAttribute('aria-valuetext',wacc.value+'%');
    if(reduce.matches||!window.gsap)return showModel(wacc.valueAsNumber);
    gsap.to(rate,{now:wacc.valueAsNumber,duration:.5,ease:'power2.out',overwrite:true,onUpdate(){showModel(rate.now);schedule();}});
  });

  function paint(){
    frame=0;
    const y=scrollY;
    reel?.paint(y);
    const progress=bounded(y/Math.max(1,document.documentElement.scrollHeight-innerHeight));
    get('.progress').style.transform='scaleX('+progress+')';
    home.classList.toggle('at-stage',y<topY+stage.offsetHeight-innerHeight*.9);
    const p=heroProgress(y,reduce.matches||!tall,tall,topY,stageLength,0);
    const state=storyFrame(p);
    scene.update(state);
    showYears(state.discount>.5);
    const away=tall?motionRamp(p,.03,.13):0;
    home.style.setProperty('--away',away.toFixed(3));
    home.style.setProperty('--told',tall?(motionRamp(p,.2,.27)*(innerWidth<768?1-motionRamp(p,.6,.66):1)).toFixed(3):'0');
    lead.style.opacity=1-away;
    lead.style.transform=`translate3d(0,${-46*away}px,0)`;
    lead.style.visibility=away>.98?'hidden':'visible';
    beatNodes.forEach((node,i)=>{
      const shown=tall?beatOpacity(i,p):Number(i===2);
      node.style.opacity=shown;
      node.style.transform=`translate3d(0,${(1-shown)*30}px,0)`;
      node.style.visibility=shown<.02?'hidden':'visible';
    });
    const index=p<.05?-1:p<.38?0:p<.64?1:2;
    phases.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    reading.paint(y,reduce.matches);
    const q=pinned?bounded((y-processY)/processLength):0;
    chapterCards.forEach((card,i)=>{
      const depth=pinned?Math.min(1,Math.abs(q*3-i)):0;
      card.style.transform=`translateY(${depth*15}px) scale(${1-.045*depth})`;
      card.style.opacity=1-depth*.35;
    });
    if(!pinned)track.style.removeProperty('transform');
    else track.style.transform=`translate3d(${-q*distance}px,0,0)`;
    get('.thread').style.transform=`scaleX(${.1+.9*q})`;
    steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Math.round(q*3))));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  let measuredWidth=0;
  function measure(){
    tall=!reduce.matches&&innerHeight>=560;
    pinned=!reduce.matches&&!compact.matches;
    home.classList.toggle('telling',tall);
    home.classList.toggle('moving',pinned);
    reel?.measure(reduce.matches);
    topY=stage.getBoundingClientRect().top+scrollY;
    processY=process.getBoundingClientRect().top+scrollY;
    stageLength=Math.max(1,stage.offsetHeight-stage.firstElementChild.offsetHeight);
    processLength=Math.max(1,process.offsetHeight-process.firstElementChild.offsetHeight);
    distance=chapterCards[3].offsetLeft+chapterCards[3].offsetWidth-track.offsetWidth;
    reading.measure();
    scene.resize();finale.resize();
    if(measuredWidth!==innerWidth){measuredWidth=innerWidth;effects.refresh();}
    schedule();
  }
  function glide(y){effects.glide(y);}
  phases.forEach((b,i)=>on(b,'click',()=>glide(topY+stageLength*[.29,.55,.95][i])));
  steps.forEach((b,i)=>on(b,'click',()=>glide(processY+processLength*i/3)));
  chapterCards.forEach((card,i)=>on(card,'focusin',e=>{
    if(pinned&&e.target.matches(':focus-visible'))effects.jump(processY+processLength*i/3);
  }));
  on(window,'resize',measure);
  document.fonts.ready.then(()=>{if(!controller.signal.aborted)measure();});
  on(window,'scroll',()=>{if(!reduce.matches)schedule();});
  on(reduce,'change',measure);on(compact,'change',measure);
  const resize=new ResizeObserver(measure);
  resize.observe(home);
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('seen');reveal.unobserve(entry.target);
    }
  },{threshold:.08});
  for(const el of [...all('.bento article, .reel-scene, .chapter'),get('.signature'),get('.paper h2')])reveal.observe(el);
  const assets=all('[data-asset]'),arcs=all('.arc'),holding=get('.holdings div');
  const {total,segments}=allocationBreakdown();
  let selected=-1;
  function highlight(i){
    arcs.forEach((arc,j)=>arc.classList.toggle('muted',i!==-1&&i!==j));
    const segment=segments[i];
    holding.firstElementChild.textContent=segment?assetName(segment.name):tell('Total assets');
    holding.querySelector('b').textContent=dollars(segment?.value??total);
    holding.lastElementChild.textContent=segment?segment.share+say('% of total','% tổng tài sản'):say('USD equivalent','quy đổi USD');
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
  fillTrack(wacc);showModel(rate.now);
  const cost=get('#drag-rate');
  const toggle=get('.gross-toggle');
  let compare=false;
  function showCost(){
    const drag=cost.valueAsNumber/10000, gross=100000*1.06**10, net=100000*(1.06-drag)**10;
    get('#cost-amount').textContent=dollars(compare?gross:net);
    get('.cost-bar i').style.transform='scaleX('+(compare?1:net/gross)+')';
    get('#cost-label').textContent=compare?say('before costs','trước chi phí'):say('retained · '+dollars(gross-net)+' lost to costs','giữ lại · mất '+dollars(gross-net)+' vì chi phí');
    get('#cost-rate').textContent=pct(drag);
    fillTrack(cost);
    cost.setAttribute('aria-valuetext',pct(drag));
  }
  function compareGross(active){
    compare=active;
    toggle.setAttribute('aria-pressed',String(active));
    toggle.textContent=active?say('Show net wealth','Xem số tiền giữ lại'):say('Compare before costs','So với trước chi phí');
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
    get('.scenario-live').style.color=['#f3eddf','#ffd42a','#ff8a5c'][i];
    strokes.forEach((el,j)=>{
      const y=scenarioY(i,j/80),dy=scenarioY(i,(j+1)/80)-y;
      el.style.transform=`translate(${5*j}px,${y}px) skewY(${Math.atan(dy/5)}rad)`;
    });
    get('#path-note').textContent=[say('6% annual growth','Tăng 6% mỗi năm'),say('10% annual growth','Tăng 10% mỗi năm'),say('6% growth with a 30% loss in year 5','Tăng 6% mỗi năm, lỗ 30% ở năm 5')][i]+' · '+dollars(100000*(i===1?1.10:1.06)**10*(i===2 ? .7:1))+say(' at year 10',' ở năm 10');
  }
  modes.forEach((b,i)=>on(b,'click',()=>mode(i)));mode(0);
  const capital=get('#capital'), years=get('#years');
  function simulate(){
    fillTrack(capital);fillTrack(years);
    const c=capital.valueAsNumber,t=years.valueAsNumber;
    const {retained,baseline,savings}=savingsProjection(c,t);
    get('[for=capital]').textContent=dollars(c);
    get('[for=years]').textContent=t+say(t===1?' year':' years',' năm');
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
    const briefing=form.elements.interest.selectedIndex;
    msg.value=say('Hi Chris! '+(name?'I’m '+name+'. ':'')+'I’d like '+(briefing?'a private briefing on FinSight.':'to join the FinSight early access list.')+' Thanks!',
      'Chào Chris! '+(name?'Mình là '+name+'. ':'')+'Mình muốn '+(briefing?'trao đổi riêng về FinSight.':'đăng ký dùng thử sớm FinSight.')+' Cảm ơn bạn!');
    get('#preview').hidden=false;
    status.textContent=say('Copy this message, then paste and send it on Instagram.','Sao chép tin nhắn này, rồi dán và gửi trên Instagram.');
    msg.focus();
  });
  on(get('#copy-msg'),'click',async()=>{
    try{await navigator.clipboard.writeText(msg.value);status.textContent=say('Copied. Open Instagram, paste and send your message.','Đã sao chép. Mở Instagram, dán và gửi tin nhắn.');}
    catch{msg.select();status.textContent=say('Copy the selected text, then paste and send it on Instagram.','Sao chép phần đã chọn, rồi dán và gửi trên Instagram.');}
  });
  measure();
  return ()=>{scene.stop();finale.stop();effects.stop();controller.abort();reveal.disconnect();resize.disconnect();cancelAnimationFrame(frame);};
}
