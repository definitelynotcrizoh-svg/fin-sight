import { say } from './language.js';
// The donate page and the packages page. Edit these four values, then run node scripts/build.mjs.
// supportQR: the picture's file name, for example 'support-qr.png', saved beside index.html.
// supportName: the name people should see in their bank app before they pay.
export const supportQR='support-qr.png';
export const supportName='LAM HOANG LONG';
// The learning kit is on sale while this is true. Set it to false to show it as coming soon.
export const kitReady=true;
export const kitPrice=49000;

const instagram='https://ig.me/m/finsight_ai_fsa';
const dong=n=>say(n.toLocaleString('en-US')+' VND',n.toLocaleString('vi-VN')+' đồng');
const points=items=>`<ul class="offer-points">${items.map(text=>`<li>${text}</li>`).join('')}</ul>`;
const message=label=>`<a class="offer-button" href="${instagram}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;

const payment=()=>`<img src="./${supportQR}" alt="${say('Payment QR code for FinSight','Mã QR chuyển khoản cho FinSight')}" width="280" height="280">
        ${supportName?`<p>${say('Your bank app should show this name:','Ứng dụng ngân hàng phải hiện đúng tên:')} <b>${supportName}</b></p>`:''}
        <p class="qr-phone">${say('On your phone?','Đang dùng điện thoại?')} <a href="./${supportQR}" download>${say('Save the code','Lưu mã QR')}</a>${say(', then open it in your bank app.',', rồi mở ảnh trong ứng dụng ngân hàng.')}</p>`;

export function supportPage(){
  return `<div class="offers"><h2>${say('Support FinSight','Ủng hộ FinSight')}</h2>
    <p class="offer-lead">${say('Everything on FinSight is free to use. If it helped you learn, you can chip in for the work of reading filings, checking figures and making the videos.','Mọi thứ trên FinSight đều miễn phí. Nếu trang giúp bạn học được điều gì, bạn có thể góp một phần cho công đọc báo cáo, kiểm tra số liệu và làm video.')}</p>
    <div class="support-grid"><article class="support-pay"><h3>${say('Scan to give any amount','Quét mã, góp bao nhiêu cũng được')}</h3>
      ${supportQR?payment()
      :`<div class="qr-space">${say('The QR code will appear here soon','Mã QR sẽ sớm có ở đây')}</div>`}</article>
    <article><h3>${say('Before you give','Trước khi góp')}</h3>${points([
      say('It is a gift. Nothing on the site is locked, and giving does not unlock anything.','Đây là một món quà. Trang không khóa nội dung nào, và việc góp không mở thêm gì.'),
      say('It does not buy share tips or personal advice.','Khoản góp không đổi lấy mã cổ phiếu hay lời khuyên riêng.'),
      say('It supports this project and is not a charity donation.','Khoản góp dành cho dự án này, không phải quyên góp từ thiện.'),
      say('Give only what you can spare.','Chỉ góp khi bạn thấy thoải mái.')])}
      <h3>${say('Other ways to help','Cách giúp khác')}</h3>${points([
      say('Share FinSight with a friend who is learning finance.','Chia sẻ FinSight với một người bạn đang học tài chính.'),
      say('Tell Chris if you find a wrong number.','Báo cho Chris nếu bạn thấy số liệu sai.')])}${message(say('Message on Instagram','Nhắn trên Instagram'))}</article></div>
    <p><a href="#offers">${say('See the learning kit','Xem bộ học định giá')} →</a></p></div>`;
}

// Pictures of the real files, saved in kit-preview/. Remake them when the kit changes.
export const kitPictures=()=>[
  {file:'assumptions.jpg',wide:true,name:say('Excel: your assumptions','Excel: giả định của bạn'),text:say('Excel suggests a number and says why. Type your own in the yellow column.','Excel gợi ý từng con số và giải thích lý do. Bạn điền số của mình vào cột vàng.')},
  {file:'figures.jpg',wide:true,name:say('Excel: the company figures','Excel: số liệu doanh nghiệp'),text:say('Each row tells you where to find the number in the filing.','Mỗi dòng chỉ rõ chỗ tìm con số trong báo cáo tài chính.')},
  {file:'cover.jpg',name:say('Guide: cover','Hướng dẫn: trang bìa'),text:say('21 pages in Vietnamese.','21 trang, viết bằng tiếng Việt.')},
  {file:'step-1.jpg',name:say('Guide: step 1','Hướng dẫn: bước 1'),text:say('Which lines to copy, with their codes in the old and new report forms.','Cần lấy những dòng nào, kèm mã số trong mẫu báo cáo cũ và mới.')},
  {file:'step-5.jpg',name:say('Guide: step 5','Hướng dẫn: bước 5'),text:say('Every calculation is worked through with real numbers.','Mỗi phép tính đều được làm mẫu bằng số thật.')},
  {file:'review.jpg',name:say('Guide: the harder example','Hướng dẫn: ví dụ khó hơn'),text:say('Hòa Phát shows what to do when a result needs a second look.','Hòa Phát cho thấy cần làm gì khi kết quả phải xem lại.')}];
const pictureTag=(p,extra='')=>`<img src="./kit-preview/${p.file}" alt="${p.name}" width="${p.wide?1500:860}" height="${p.file==='assumptions.jpg'?1007:p.wide?956:1218}" ${extra}>`;
export function kitPeek(index){
  const all=kitPictures(),at=(index+all.length)%all.length,p=all[at];
  return `<div class="peek${p.wide?' wide':''}" data-at="${at}"><h2>${p.name}</h2><div class="peek-view" tabindex="0" role="group" aria-label="${p.name}">${pictureTag(p)}</div>${p.wide?`<p class="swipe">${say('Swipe sideways to see the whole sheet.','Vuốt ngang để xem hết bảng.')}</p>`:''}<p>${p.text}</p>
    <div class="peek-move"><button data-peek="${at-1}" aria-label="${say('Previous picture','Ảnh trước')}">←</button><span>${at+1} / ${all.length}</span><button data-peek="${at+1}" aria-label="${say('Next picture','Ảnh sau')}">→</button></div></div>`;
}

export function offersPage(){
  const selling=kitReady&&supportQR,all=kitPictures();
  return `<div class="offers kit"><section class="kit-top"><div><div class="offer-top"><p class="kit-name">${say('Valuation learning kit','Bộ học định giá')}</p>${selling?'':`<span class="offer-soon">${say('Coming soon','Sắp có')}</span>`}</div>
      <h2>${say('Learn to value a company yourself','Tự tay định giá một công ty')}</h2>
      <p class="offer-lead">${say('Seven steps, from the financial statements to an estimated value per share. Two companies are worked through, then you do your own.','Bảy bước, từ báo cáo tài chính đến giá trị ước tính mỗi cổ phiếu. Có hai công ty làm mẫu, rồi bạn tự làm công ty của mình.')}</p>
      <strong class="offer-price">${dong(kitPrice)}</strong><small>${selling?say('Paid once. Full refund within 7 days of getting the files if it does not help you.','Trả một lần. Hoàn đủ tiền trong 7 ngày kể từ khi nhận tệp, nếu bạn thấy không hữu ích.'):say('Planned price, paid once','Giá dự kiến, trả một lần')}</small>
      <div class="kit-go"><button class="offer-button main" data-jump="kit-buy">${selling?say('Get the kit','Mua bộ học'):say('I want one','Mình muốn một bộ')}</button><button class="offer-button" data-jump="kit-look">${say('Look inside','Xem trước')}</button></div></div>
      <button class="kit-stack" data-peek="0" aria-label="${say('Open the preview','Mở ảnh xem trước')}">${pictureTag(all[0])}${pictureTag(all[2])}</button></section>
    <section id="kit-look"><h3>${say('Look inside','Xem trước bên trong')}</h3><p class="kit-note">${say('Real pages from the kit. Select one to enlarge it.','Đây là trang thật trong bộ học. Chọn một trang để phóng to.')}</p>
      <div class="kit-shots">${all.map((p,i)=>`<button data-peek="${i}"${p.wide?' class="wide"':''}><span class="shot">${pictureTag(p,'loading="lazy"')}</span><b>${p.name}</b><span>${p.text}</span></button>`).join('')}</div></section>
    <section class="kit-facts"><div><h3>${say('You get','Bạn nhận được')}</h3>${points([
        say('Two finished Excel files: Vinamilk and Hòa Phát','2 tệp Excel làm mẫu: Vinamilk và Hòa Phát'),
        say('One blank Excel file for the company you choose','1 tệp Excel trống cho công ty bạn chọn'),
        say('A 21-page PDF guide in Vietnamese','Hướng dẫn PDF 21 trang bằng tiếng Việt'),
        say('Four exercises with answers','4 bài tập có đáp án')])}</div>
      <div><h3>${say('You need','Bạn cần có')}</h3>${points([
        say('A computer with Excel. Other apps are not tested.','Máy tính có Excel. Chưa thử trên ứng dụng khác.'),
        say('About one afternoon','Khoảng một buổi chiều'),
        say('No valuation experience','Không cần biết định giá từ trước')])}</div>
      <div><h3>${say('It does not include','Bộ học không có')}</h3>${points([
        say('Share tips or personal advice','Mã cổ phiếu hay lời khuyên riêng'),
        say('A promise of returns','Cam kết lợi nhuận'),
        say('A method for banks, insurers or brokers','Cách định giá ngân hàng, bảo hiểm, chứng khoán')])}</div></section>
    <section id="kit-buy" class="kit-buy${selling?'':' waiting'}">${selling?`<div class="support-pay">${payment()}</div><div><h3>${say('How to buy','Cách mua')}</h3><ol class="kit-steps"><li><b>${say('Transfer','Chuyển')} ${dong(kitPrice)}</b><span>${say('Use this code and check the name.','Dùng mã này và kiểm tra tên người nhận.')}</span></li>
          <li><b>${say('Send the receipt and your email on Instagram','Gửi ảnh giao dịch và email qua Instagram')}</b><span>${say('Hide your balance first.','Nhớ che số dư trước khi gửi.')}</span></li><li><b>${say('Get the files by email','Nhận tệp qua email')}</b><span>${say('Chris sends them after checking the payment.','Chris gửi sau khi kiểm tra tiền đã đến.')}</span></li></ol>${message(say('Send the receipt','Gửi ảnh giao dịch'))}</div>`
        :`<div><h3>${say('Not on sale yet','Chưa mở bán')}</h3><p>${say('Please do not pay for it yet. Send a message if you would like one.','Bạn đừng chuyển tiền vội. Hãy nhắn nếu bạn muốn có một bộ.')}</p>${message(say('I want one','Mình muốn một bộ'))}</div>`}</section>
    <section class="kit-free"><div><h3>${say('Only want to see the results?','Chỉ muốn xem kết quả?')}</h3><p>${say('The site stays free: estimates for all 30 companies, sliders, filings and CSV downloads.','Trang vẫn miễn phí: giá trị ước tính của cả 30 doanh nghiệp, thanh trượt, báo cáo và tệp CSV.')}</p></div><a class="offer-button" href="#values">${say('Open the valuations','Mở bảng định giá')} →</a></section>
    <p><a href="#support">${say('Or support FinSight with any amount','Hoặc ủng hộ FinSight với số tiền bất kỳ')} →</a></p></div>`;
}
export const offerLinks=()=>` <a href="#support">${say('Support','Ủng hộ')}</a> <a href="#offers">${say('Learning kit','Bộ học')}</a>`;
