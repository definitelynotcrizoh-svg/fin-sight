import { say } from './language.js';
// Two short guided tours: one for the terminal, one for the sliders on a company's valuation page.
// src/app.js decides when they open. Each stop names a part of the page to light up. A stop without
// one, or whose part is missing, is described in the middle of the screen.
export const tourSteps=()=>[
  {title:say('Welcome to FinSight','Chào mừng bạn đến với FinSight'),
    text:say('Here you can read the financial statements of 30 large Vietnamese companies and see what each share might be worth. The tour has four short stops.','Tại đây bạn có thể đọc báo cáo tài chính của 30 doanh nghiệp lớn ở Việt Nam và xem mỗi cổ phiếu có thể đáng giá bao nhiêu. Phần hướng dẫn có bốn điểm dừng ngắn.')},
  {at:'.rail a[href^="#values"]',title:say('Start with Valuations','Bắt đầu từ Định giá'),
    text:say('All 30 estimates beside their share prices. Select a company to see the assumptions and try your own. An estimate is not advice to buy or sell.','Cả 30 giá trị ước tính nằm cạnh giá cổ phiếu. Chọn một doanh nghiệp để xem các giả định và thử số của bạn. Ước tính không phải lời khuyên mua hay bán.')},
  {at:'.rail a[href^="#financials"]',title:say('Check the numbers in Analysis','Xem số liệu trong Phân tích'),
    text:say('Income, balance sheet and cash flow for each company. Most figures link to the filing they came from, so you can check them yourself.','Kết quả kinh doanh, cân đối kế toán và dòng tiền của từng doanh nghiệp. Phần lớn số liệu có liên kết đến báo cáo gốc để bạn tự kiểm tra.')},
  {at:'#search',title:say('Find any company','Tìm doanh nghiệp bất kỳ'),
    text:say('Search by name or ticker, such as FPT or Vinamilk. On a computer, press / to open it.','Tìm theo tên hoặc mã, ví dụ FPT hay Vinamilk. Trên máy tính, nhấn / để mở nhanh.')},
  {at:'.rail a[href^="#methodology"]',title:say('Need help later?','Cần xem lại?'),
    text:say('Guide explains how the numbers are worked out. You can also replay this tour there.','Mục Hướng dẫn giải thích cách tính các con số. Bạn cũng có thể xem lại phần giới thiệu này ở đó.')}
];
export const modelStops=()=>[
  {at:'.dcf-field:has([data-dcf-range=wacc],[data-dcf-range=cost])',title:say('Drag a slider','Kéo thử một thanh trượt'),
    text:say('The sliders open with starting values worked out for this company. This one matters a lot: a higher rate means a lower value. You can also type a number.','Các thanh trượt mở sẵn với giá trị ban đầu tính cho doanh nghiệp này. Thanh này ảnh hưởng rất lớn: tỷ lệ càng cao, giá trị càng thấp. Bạn cũng có thể nhập số.')},
  {at:'.dcf-heads>div:last-child',title:say('Watch the value change','Xem giá trị thay đổi'),
    text:say('The estimate updates as you drag. Value per share is the number to compare with the share price.','Ước tính cập nhật ngay khi bạn kéo. Giá trị mỗi cổ phiếu là con số để so với giá thị trường.')},
  {at:'.heat td.center',title:say('Test two rates at once','Thử hai tỷ lệ cùng lúc'),
    text:say('Each cell in this grid uses a different pair of rates. The outlined one is yours. Select any cell to try its rates.','Mỗi ô trong bảng dùng một cặp tỷ lệ khác nhau. Ô có viền là của bạn. Chọn một ô bất kỳ để thử tỷ lệ của ô đó.')},
  {at:'[data-dcf-reset]',title:say('Start again any time','Làm lại bất cứ lúc nào'),
    text:say('This brings back the starting values. How to use, beside it, replays these four stops.','Nút này đưa các số về giá trị ban đầu. Nút Cách dùng bên cạnh sẽ mở lại bốn điểm dừng này.')}
];
let tourBox=null, tourStops=tourSteps, tourAt=0, tourLeaving=null, tourMoved=false, tourPlace=null;
export const tourOpen=()=>Boolean(tourBox?.open);
export function startTour({stops,languages,onLeave}){
  if(tourOpen())return;
  if(!tourBox){
    tourBox=document.createElement('dialog');
    tourBox.className='tour';
    tourBox.setAttribute('aria-labelledby','tour-title');tourBox.setAttribute('aria-describedby','tour-text');
    document.body.append(tourBox);
    tourBox.addEventListener('click',e=>{
      const move=e.target.closest('[data-tour-go]')?.dataset.tourGo;
      if(move==='end')leaveTour(tourAt===tourStops().length-1);
      else if(move)drawTour(tourAt+Number(move),languages);
    });
    tourBox.addEventListener('keydown',e=>{
      const step={ArrowRight:1,ArrowLeft:-1}[e.key];
      if(step&&tourAt+step>=0&&tourAt+step<tourStops().length){e.preventDefault();drawTour(tourAt+step,languages);}
    });
    // Escape and the phone's back gesture arrive as cancel. Close is the fallback for anything else.
    tourBox.addEventListener('cancel',e=>{e.preventDefault();leaveTour();});
    tourBox.addEventListener('close',()=>{if(!tourOpen())leaveTour();});
  }
  tourStops=stops;tourLeaving=onLeave;tourPlace=null;
  document.documentElement.classList.add('touring');
  tourBox.showModal();
  drawTour(0,languages);
  // The page may still be sliding into place, so the light follows its target.
  const follow=()=>{
    if(!tourOpen())return;
    tourPlace??=scrollY;
    if(tourMoved){tourMoved=false;showTarget();}
    placeTour();requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}
// Used when the page behind has changed, so the reader's old place on it no longer applies.
export function endTour(){if(tourOpen()){tourPlace=null;leaveTour();}}
// The browser announces a closed dialog a moment late. Recording it here keeps the tour from opening
// again when someone skips it and changes page at once.
function leaveTour(finished=false){
  const leaving=tourLeaving;tourLeaving=null;
  if(tourOpen())tourBox.close();
  if(!leaving)return;
  document.documentElement.classList.remove('touring');
  if(tourPlace!=null)scrollTo({top:tourPlace,behavior:'instant'});
  leaving(finished);
}
// Redraws the current stop after the page behind it changes, for example to the other language.
export function refreshTour(languages){if(tourOpen())drawTour(tourAt,languages);}
function drawTour(index,languages){
  tourAt=index;
  const steps=tourStops(), {title,text}=steps[index], last=index===steps.length-1;
  const welcome=steps[0].at?0:1, stop=index+1-welcome;
  tourBox.innerHTML=`<i class="tour-light" aria-hidden="true"></i><div class="tour-card">
    <div class="tour-top"><small>${stop?say(`Stop ${stop} of ${steps.length-welcome}`,`Điểm ${stop}/${steps.length-welcome}`):say('Quick tour','Hướng dẫn nhanh')}</small>${stop?'':languages()}</div>
    <h2 id="tour-title">${title}</h2><p id="tour-text">${text}</p>
    <div class="tour-actions">${last?'':`<button class="plain" data-tour-go="end">${say('Skip','Bỏ qua')}</button>`}<span></span>
      ${stop>1?`<button data-tour-go="-1">${say('Back','Quay lại')}</button>`:''}
      <button class="gold" data-tour-go="${last?'end':1}">${last?welcome?say('Start exploring','Bắt đầu khám phá'):say('Try it yourself','Tự thử ngay'):stop?say('Next','Tiếp theo'):say('Show me around','Xem hướng dẫn')}</button></div></div>`;
  tourMoved=true;
  placeTour();
  tourBox.querySelector('.gold').focus({preventScroll:true});
}
function tourTarget(){
  const {at}=tourStops()[tourAt], el=at&&document.querySelector(at);
  return el?.getClientRects().length?el:null;
}
// Brings the target into view, leaving room for the card above or below it.
function showTarget(){
  const target=tourTarget();
  if(!target)return;
  target.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  if(!target.closest('.panel'))return;
  const {height}=target.getBoundingClientRect(), menu=document.querySelector('.rail');
  const floor=innerHeight-(menu.offsetHeight<innerHeight/2?menu.offsetHeight:0), middle=(floor-height)/2;
  const room=tourBox.querySelector('.tour-card').offsetHeight+28;
  const goal=middle<room?floor-height-14:middle;
  // The result box sticks to the top of small screens, so one scroll may not be enough to move it.
  for(let tries=0;tries<5;tries++){
    const left=target.getBoundingClientRect().top-goal;
    if(Math.abs(left)<2)break;
    scrollBy({top:left,behavior:'instant'});
  }
}
function placeTour(){
  const card=tourBox.querySelector('.tour-card'), light=tourBox.querySelector('.tour-light'), gap=16, edge=12;
  const target=tourTarget(), at=target?.getBoundingClientRect(), {offsetWidth:w,offsetHeight:h}=card;
  light.hidden=!at;tourBox.classList.toggle('dim',!at);
  let left=(innerWidth-w)/2, top=(innerHeight-h)/2;
  if(at){
    Object.assign(light.style,{left:at.left-6+'px',top:at.top-6+'px',width:at.width+12+'px',height:at.height+12+'px'});
    // Below the target if it fits, then above. The side menu, or a low screen, puts the card beside it.
    left=at.left+at.width/2-w/2;
    const under=at.bottom+gap, over=at.top-gap-h;
    if(target.closest('.rail')?.offsetHeight>innerHeight/2||(under+h>innerHeight-edge&&over<edge)){
      top=at.top;left=at.right+gap+w<innerWidth-edge?at.right+gap:at.left-gap-w;
    }else top=under+h<=innerHeight-edge?under:over;
  }
  const inside=(value,size,room)=>Math.max(edge,Math.min(value,room-size-edge));
  card.style.left=inside(left,w,innerWidth)+'px';card.style.top=inside(top,h,innerHeight)+'px';
}
