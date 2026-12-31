import { say } from './language.js';
// The donate page and the packages page. Edit these four values, then run node scripts/build.mjs.
// supportQR: the picture's file name, for example 'support-qr.png', saved beside index.html.
// supportName: the name people should see in their bank app before they pay.
export const supportQR='support-qr.png';
export const supportName='LAM HOANG LONG';
// The learning kit is on sale while this is true. Set it to false to show it as coming soon.
export const kitReady=true;
export const kitPrice=99000;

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
    <p><a href="#offers">${say('See the packages','Xem các gói')} →</a></p></div>`;
}

export function offersPage(){
  const selling=kitReady&&supportQR;
  return `<div class="offers"><h2>${say('FinSight packages','Gói FinSight')}</h2>
    <p class="offer-lead">${say('The site stays free. The learning kit is for people who want to build a valuation themselves.','Trang vẫn miễn phí. Bộ học định giá dành cho người muốn tự tay làm một bản định giá.')}</p>
    <div class="offer-grid"><article><h3>${say('Free','Miễn phí')}</h3><strong class="offer-price">${dong(0)}</strong>${points([
        say('Estimates for all 30 companies','Giá trị ước tính của cả 30 doanh nghiệp'),
        say('Sliders to try your own assumptions','Thanh trượt để thử giả định của bạn'),
        say('Financial statements with links to the filings','Báo cáo tài chính kèm liên kết đến bản gốc'),
        say('CSV downloads and backtest results','Tải CSV và xem kết quả thử trên quá khứ')])}
        <a class="offer-button" href="#values">${say('Open the valuations','Mở bảng định giá')} →</a></article>
      <article class="offer-main"><div class="offer-top"><h3>${say('Valuation learning kit','Bộ học định giá')}</h3>${selling?'':`<span class="offer-soon">${say('Coming soon','Sắp có')}</span>`}</div>
        <strong class="offer-price">${dong(kitPrice)}</strong><small>${selling?say('Paid once','Trả một lần'):say('Planned price, paid once','Giá dự kiến, trả một lần')}</small>${points([
        say('Excel valuation template you can edit','Mẫu định giá Excel, chỉnh sửa được'),
        say('Step-by-step PDF guide in Vietnamese','Hướng dẫn PDF từng bước bằng tiếng Việt'),
        say('Two worked examples: Vinamilk and Hòa Phát','Hai ví dụ làm sẵn: Vinamilk và Hòa Phát'),
        say('Full refund within 7 days of getting the files if it does not help you','Hoàn đủ tiền trong 7 ngày kể từ khi nhận tệp, nếu bạn thấy không hữu ích')])}
        ${selling?`<div class="support-pay">${payment()}</div><ol class="offer-points"><li>${say('Transfer','Chuyển')} ${dong(kitPrice)} ${say('with this code.','bằng mã này.')}</li>
          <li>${say('Send the receipt and your email on Instagram. Hide your balance first.','Gửi ảnh giao dịch và email của bạn qua Instagram. Nhớ che số dư.')}</li><li>${say('Chris checks the payment and emails you the files.','Chris kiểm tra tiền đã đến rồi gửi tệp qua email.')}</li></ol>${message(say('Send the receipt','Gửi ảnh giao dịch'))}`
        :`<p>${say('Not on sale yet, so please do not pay for it. Send a message if you would like one.','Chưa mở bán nên bạn đừng chuyển tiền. Hãy nhắn nếu bạn muốn có một bộ.')}</p>${message(say('I want one','Mình muốn một bộ'))}`}</article></div>
    <p class="scope-note"><b>${say('For learning only.','Chỉ để học.')}</b> ${say('No package includes share tips, personal advice or a promise of returns.','Không gói nào gồm mã cổ phiếu, lời khuyên riêng hay cam kết lợi nhuận.')}</p>
    <p><a href="#support">${say('Or support FinSight with any amount','Hoặc ủng hộ FinSight với số tiền bất kỳ')} →</a></p></div>`;
}
export const offerLinks=()=>` <a href="#support">${say('Support','Ủng hộ')}</a> <a href="#offers">${say('Packages','Các gói')}</a>`;
