import { say } from './language.js';
// A short guided tour, shown once when someone first opens the terminal. The Guide page can replay it.
// Each step may name a part of the page to light up. A part that is missing or hidden is described
// in the middle of the screen instead.
export const tourSteps=()=>[
  {title:say('Welcome to FinSight','Chào mừng bạn đến với FinSight'),
    text:say('Here you can read the financial statements of 30 large Vietnamese companies and see what each share might be worth. The tour has four short stops.','Tại đây bạn có thể đọc báo cáo tài chính của 30 doanh nghiệp lớn ở Việt Nam và xem mỗi cổ phiếu có thể đáng giá bao nhiêu. Phần hướng dẫn có bốn điểm dừng ngắn.')},
  {at:['.rail a[href^="#values"]'],title:say('Start with Valuations','Bắt đầu từ Định giá'),
    text:say('All 30 estimates beside their share prices. Select a company to see the assumptions and try your own. An estimate is not advice to buy or sell.','Cả 30 giá trị ước tính nằm cạnh giá cổ phiếu. Chọn một doanh nghiệp để xem các giả định và thử số của bạn. Ước tính không phải lời khuyên mua hay bán.')},
  {at:['.rail a[href^="#financials"]'],title:say('Check the numbers in Analysis','Xem số liệu trong Phân tích'),
    text:say('Income, balance sheet and cash flow for each company. Most figures link to the filing they came from, so you can check them yourself.','Kết quả kinh doanh, cân đối kế toán và dòng tiền của từng doanh nghiệp. Phần lớn số liệu có liên kết đến báo cáo gốc để bạn tự kiểm tra.')},
  {at:['#search'],title:say('Find any company','Tìm doanh nghiệp bất kỳ'),
    text:say('Search by name or ticker, such as FPT or Vinamilk. On a computer, press / to open it.','Tìm theo tên hoặc mã, ví dụ FPT hay Vinamilk. Trên máy tính, nhấn / để mở nhanh.')},
  {at:['.rail a[href^="#methodology"]'],title:say('Need help later?','Cần xem lại?'),
    text:say('Guide explains how the numbers are worked out. You can also replay this tour there.','Mục Hướng dẫn giải thích cách tính các con số. Bạn cũng có thể xem lại phần giới thiệu này ở đó.')}
];
let tourBox=null, tourAt=0, tourLeaving=()=>{};
export const tourOpen=()=>Boolean(tourBox?.open);
export function startTour({languages,onLeave}){
  if(tourOpen())return;
  if(!tourBox){
    tourBox=document.createElement('dialog');
    tourBox.className='tour';
    tourBox.setAttribute('aria-labelledby','tour-title');tourBox.setAttribute('aria-describedby','tour-text');
    document.body.append(tourBox);
    tourBox.addEventListener('click',e=>{
      const move=e.target.closest('[data-tour-go]')?.dataset.tourGo;
      if(move==='end')endTour();
      else if(move)drawTour(tourAt+Number(move),languages);
    });
    tourBox.addEventListener('keydown',e=>{
      const step={ArrowRight:1,ArrowLeft:-1}[e.key];
      if(step&&tourAt+step>=0&&tourAt+step<tourSteps().length){e.preventDefault();drawTour(tourAt+step,languages);}
    });
    // Escape closes a dialog by itself, so leaving is recorded here for every way out.
    tourBox.addEventListener('close',()=>{document.documentElement.classList.remove('touring');tourLeaving();});
    addEventListener('resize',()=>{if(tourOpen())placeTour();});
  }
  tourLeaving=onLeave;
  document.documentElement.classList.add('touring');
  tourBox.showModal();
  drawTour(0,languages);
}
export function endTour(){if(tourOpen())tourBox.close();}
// Redraws the current stop after the page behind it changes, for example to the other language.
export function refreshTour(languages){if(tourOpen())drawTour(tourAt,languages);}
function drawTour(index,languages){
  tourAt=index;
  const steps=tourSteps(), {title,text}=steps[index], last=index===steps.length-1;
  tourBox.innerHTML=`<i class="tour-light" aria-hidden="true"></i><div class="tour-card">
    <div class="tour-top"><small>${index?say(`Stop ${index} of ${steps.length-1}`,`Điểm ${index}/${steps.length-1}`):say('Quick tour','Hướng dẫn nhanh')}</small>${index?'':languages()}</div>
    <h2 id="tour-title">${title}</h2><p id="tour-text">${text}</p>
    <div class="tour-actions">${last?'':`<button class="plain" data-tour-go="end">${say('Skip','Bỏ qua')}</button>`}<span></span>
      ${index>1?`<button data-tour-go="-1">${say('Back','Quay lại')}</button>`:''}
      <button class="gold" data-tour-go="${last?'end':1}">${last?say('Start exploring','Bắt đầu khám phá'):index?say('Next','Tiếp theo'):say('Show me around','Xem hướng dẫn')}</button></div></div>`;
  placeTour(true);
  tourBox.querySelector('.gold').focus({preventScroll:true});
}
function placeTour(scroll=false){
  const card=tourBox.querySelector('.tour-card'), light=tourBox.querySelector('.tour-light'), gap=16, edge=12;
  const target=(tourSteps()[tourAt].at??[]).map(s=>document.querySelector(s)).find(el=>el?.getClientRects().length);
  if(target&&scroll)target.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  const at=target?.getBoundingClientRect(), {offsetWidth:w,offsetHeight:h}=card;
  light.hidden=!at;tourBox.classList.toggle('dim',!at);
  let left=(innerWidth-w)/2, top=(innerHeight-h)/2;
  if(at){
    Object.assign(light.style,{left:at.left-6+'px',top:at.top-6+'px',width:at.width+12+'px',height:at.height+12+'px'});
    // The side menu leaves room to its right. Elsewhere the card goes below, or above near the bottom.
    if(target.closest('.rail')?.offsetHeight>innerHeight/2){left=at.right+gap;top=at.top;}
    else{left=at.left+at.width/2-w/2;top=at.bottom+gap+h<innerHeight?at.bottom+gap:at.top-gap-h;}
  }
  const inside=(value,size,room)=>Math.max(edge,Math.min(value,room-size-edge));
  card.style.left=inside(left,w,innerWidth)+'px';card.style.top=inside(top,h,innerHeight)+'px';
}
