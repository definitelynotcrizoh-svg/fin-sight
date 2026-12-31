// Vietnamese and English. Sentences sit beside each other in the code as say('English','Tiếng Việt').
// Short labels that repeat, and text that comes from the data files, are looked up here with tell().
// Vietnamese is the first language. A visitor's choice is remembered in the browser.
export const languages={vi:'Tiếng Việt',en:'English'};
let language='vi';
export const inVietnamese=()=>language==='vi';
export const say=(english,vietnamese)=>inVietnamese()?vietnamese:english;
export function setLanguage(next){if(Object.hasOwn(languages,next))language=next;return language;}

export const words={
  // Statement lines and ratios
  'Net interest income':'Thu nhập lãi thuần','Net fee income':'Lãi thuần từ dịch vụ','Net customer loans':'Cho vay khách hàng','Customer deposits':'Tiền gửi của khách hàng',
  'Operating revenue':'Doanh thu hoạt động','Net cash flow before FX':'Dòng tiền thuần trước tỷ giá','Gross sales':'Doanh thu gộp','Revenue deductions':'Các khoản giảm trừ doanh thu',
  'Net revenue':'Doanh thu thuần','Cost of sales':'Giá vốn hàng bán','Gross profit':'Lợi nhuận gộp','Interest expense':'Chi phí lãi vay','Selling expenses':'Chi phí bán hàng',
  'Operating profit':'Lợi nhuận thuần từ kinh doanh','Profit before tax':'Lợi nhuận trước thuế','Net profit':'Lợi nhuận sau thuế','Cash & equivalents':'Tiền và tương đương tiền',
  'Inventories':'Hàng tồn kho','Current assets':'Tài sản ngắn hạn','Total assets':'Tổng tài sản','Current liabilities':'Nợ ngắn hạn','Total liabilities':'Nợ phải trả',
  'Total equity':'Vốn chủ sở hữu','Working capital':'Vốn lưu động','Operating cash flow':'Dòng tiền kinh doanh','Long-term asset purchases':'Chi mua tài sản dài hạn',
  'Investing cash flow':'Dòng tiền đầu tư','Cash distributions':'Tiền trả cổ tức','Financing cash flow':'Dòng tiền tài chính','Free cash flow':'Dòng tiền tự do',
  'Revenue growth':'Tăng trưởng doanh thu','Net profit growth':'Tăng trưởng lợi nhuận','Net margin':'Biên lợi nhuận ròng','Gross margin':'Biên lợi nhuận gộp','Operating margin':'Biên lợi nhuận kinh doanh',
  'Return on equity':'ROE','Return on assets':'ROA','Current ratio':'Hệ số thanh toán ngắn hạn','Cash conversion':'Tỷ lệ chuyển đổi tiền mặt','Liabilities / equity':'Nợ / vốn chủ sở hữu',
  'Asset purchases':'Mua tài sản','Net flow before FX':'Dòng tiền thuần',
  // Formulas
  'Net revenue ÷ prior-year revenue − 1':'Doanh thu thuần ÷ doanh thu năm trước − 1','Net profit ÷ prior-year profit − 1':'Lợi nhuận sau thuế ÷ lợi nhuận năm trước − 1',
  'Net profit ÷ net revenue':'Lợi nhuận sau thuế ÷ doanh thu thuần','Gross profit ÷ net revenue':'Lợi nhuận gộp ÷ doanh thu thuần','Operating profit ÷ net revenue':'Lợi nhuận kinh doanh ÷ doanh thu thuần',
  'Net profit ÷ average equity':'Lợi nhuận sau thuế ÷ vốn chủ sở hữu bình quân','Net profit ÷ average assets':'Lợi nhuận sau thuế ÷ tổng tài sản bình quân','Current assets ÷ current liabilities':'Tài sản ngắn hạn ÷ nợ ngắn hạn',
  'Operating cash flow ÷ net profit':'Dòng tiền kinh doanh ÷ lợi nhuận sau thuế','Total liabilities ÷ equity':'Nợ phải trả ÷ vốn chủ sở hữu','Current assets − current liabilities':'Tài sản ngắn hạn − nợ ngắn hạn',
  'Operating cash flow + signed purchases of fixed and other long-term assets':'Dòng tiền kinh doanh + chi mua tài sản cố định và dài hạn khác (số âm)',
  // Statements and pages
  'Income Statement':'Kết quả kinh doanh','Balance Sheet':'Cân đối kế toán','Cash Flow Statement':'Lưu chuyển tiền tệ','Ratios':'Chỉ số','Segments & KPIs':'Mảng kinh doanh','Custom Metrics':'Chỉ số tự chọn',
  'Overview':'Tổng quan','Financials':'Báo cáo tài chính','Price & quarters':'Giá & quý','DCF valuation':'Định giá DCF','Investor Relations':'Quan hệ cổ đông','Research':'Ghi chú','Estimates':'Kế hoạch',
  'News':'Tin tức','Ownership':'Cổ đông','Industry':'Cùng ngành','Dividends':'Cổ tức','Modeling':'Kịch bản','Filings':'Tài liệu',
  'Markets':'Thị trường','Dashboard':'Bảng chính','Analysis':'Phân tích','Charting':'Biểu đồ','Compare':'So sánh','Screener':'Bộ lọc','Watchlist':'Theo dõi','Calendar':'Lịch','Data':'Dữ liệu','Guide':'Hướng dẫn',
  // Headings and control labels
  'Company overview':'Tổng quan doanh nghiệp','FY2025 estimates vs. actuals':'Kế hoạch và thực tế 2025','Three-year scenario':'Kịch bản ba năm','Imported dataset':'Dữ liệu đã nhập','Net profit by company':'Lợi nhuận sau thuế theo doanh nghiệp',
  'Company results':'Kết quả kinh doanh','Events calendar · 2025 archive':'Lịch sự kiện · Lưu trữ 2025','Investor relations':'Quan hệ cổ đông','Dividends and distributions':'Cổ tức và lợi nhuận đã chia',
  'Vietnam · Macro data & funds':'Việt Nam · Số liệu vĩ mô & quỹ','Quotes & price history':'Giá & lịch sử giá','Data & sources':'Dữ liệu & nguồn','How it works':'Cách hoạt động','Discounted cash flow':'Chiết khấu dòng tiền',
  'Reporting period':'Kỳ báo cáo','First year':'Năm đầu','Last year':'Năm cuối','Numerator':'Tử số','Denominator':'Mẫu số','Sector':'Ngành','Screen metric':'Chỉ số lọc','Chart ticker':'Mã trên biểu đồ',
  'Company ticker':'Mã chứng khoán','Chart metric':'Chỉ số biểu đồ','Valuation company':'Doanh nghiệp định giá','All sectors':'Tất cả ngành',
  // Sectors, companies and research from the data files
  'Technology & telecom':'Công nghệ & viễn thông','Consumer staples':'Hàng tiêu dùng','Materials':'Nguyên vật liệu','Banking':'Ngân hàng','Energy':'Năng lượng','Retail':'Bán lẻ','Securities':'Chứng khoán',
  'Real estate':'Bất động sản','Conglomerates':'Tập đoàn đa ngành','Transportation':'Vận tải','Hospitality':'Du lịch & nghỉ dưỡng',
  'FPT Corporation':'Tập đoàn FPT','Hòa Phát Group':'Tập đoàn Hòa Phát','Asia Commercial Bank':'Ngân hàng Á Châu','Bình Sơn Refining and Petrochemical':'Lọc hóa dầu Bình Sơn',
  'Vietnam Rubber Group':'Tập đoàn Công nghiệp Cao su Việt Nam','Military Commercial Joint Stock Bank':'Ngân hàng Quân đội','Mobile World Investment Corporation':'Thế Giới Di Động',
  'Saigon – Hanoi Bank':'Ngân hàng Sài Gòn – Hà Nội','SSI Securities':'Chứng khoán SSI','Techcom Securities':'Chứng khoán Kỹ Thương','Vietnam International Bank':'Ngân hàng Quốc tế','SABECO':'Sabeco','Masan Group':'Tập đoàn Masan',
  '2024 annual report · PDF pp. 148–156 · FPTS mirror':'Báo cáo thường niên 2024 · PDF tr. 148–156 · Bản lưu FPTS','2025 consolidated financial statements · PDF pp. 8–14':'BCTC hợp nhất 2025 · PDF tr. 8–14',
  'FPT investor report library':'Thư viện báo cáo cổ đông FPT','2024 audited consolidated VAS report · PDF pp. 7–13 · 24HMoney mirror':'BCTC hợp nhất kiểm toán 2024 · PDF tr. 7–13 · Bản lưu 24HMoney',
  '2025 consolidated financial statements · PDF pp. 7–13':'BCTC hợp nhất 2025 · PDF tr. 7–13','Report listing · published March 2025':'Trang công bố báo cáo · Tháng 3/2025',
  '2024 annual report · consolidated statements · PDF pp. 99–107':'Báo cáo thường niên 2024 · BCTC hợp nhất · PDF tr. 99–107','2025 consolidated financial statements · PDF pp. 96–101':'BCTC hợp nhất 2025 · PDF tr. 96–101',
  'VN30 · July 2026 HOSE review. All 30 issuers have September 2026 filings. Full-year history covers FPT, VNM and HPG for FY2023–FY2025. Amounts are rounded to VND billions.':
    'VN30 · Kỳ cơ cấu tháng 7/2026 của HOSE. Cả 30 doanh nghiệp đều có báo cáo tháng 9/2026. Số liệu cả năm gồm FPT, VNM và HPG trong 2023–2025. Số tiền làm tròn đến tỷ đồng.',
  'Global IT':'CNTT nước ngoài','Domestic IT':'CNTT trong nước','Telecommunications':'Viễn thông','Digital content':'Nội dung số','Education, investment & other':'Giáo dục, đầu tư & khác','Eliminations':'Loại trừ nội bộ',
  'State':'Nhà nước','Internal shareholders':'Cổ đông nội bộ','External individuals':'Cá nhân bên ngoài','External institutions':'Tổ chức bên ngoài','Domestic':'Trong nước','Overseas':'Nước ngoài','Other':'Khác',
  'Steel':'Thép','Agriculture':'Nông nghiệp','Foreign':'Nước ngoài','FY2024 report':'Báo cáo 2024','27 Dec 2024':'27/12/2024','17 Mar 2025':'17/3/2025',
  'FPT sets 20% revenue growth target for 2025':'FPT đặt mục tiêu doanh thu 2025 tăng 20%','Vinamilk shareholders approve 2025 growth plan':'Cổ đông Vinamilk thông qua kế hoạch tăng trưởng 2025',
  'Hòa Phát announces first-quarter results and 2025 targets':'Hòa Phát công bố kết quả quý 1 và mục tiêu 2025','Pre-tax profit growth':'Tăng trưởng lợi nhuận trước thuế','Pre-tax profit':'Lợi nhuận trước thuế',
  'GDP growth · 2025 estimate':'Tăng trưởng GDP · Ước tính 2025','Average inflation · 2025':'Lạm phát bình quân · 2025','DCVFMVN30 ETF':'Quỹ ETF DCVFMVN30','VanEck Vietnam ETF':'Quỹ VanEck Vietnam ETF','Fund holdings':'Danh mục quỹ',
  // Notes and industries in data/valuation.json
  'FPT Telecom left the consolidated accounts in 2026, so the margin uses 2026 only. Growth is the like-for-like rate FPT reports.':'FPT Telecom không còn trong báo cáo hợp nhất từ 2026, nên biên lợi nhuận chỉ dùng số liệu 2026. Tăng trưởng là mức so sánh tương đương do FPT công bố.',
  'Includes 74.6 million preference shares that convert one for one.':'Gồm 74,6 triệu cổ phiếu ưu đãi chuyển đổi theo tỷ lệ 1:1.','Includes 84.2 million preference shares.':'Gồm 84,2 triệu cổ phiếu ưu đãi.',
  'Excludes 56.5 million treasury shares.':'Không gồm 56,5 triệu cổ phiếu quỹ.','Excludes 1.3 million treasury shares.':'Không gồm 1,3 triệu cổ phiếu quỹ.',
  'Computer Services':'dịch vụ máy tính','Food Processing':'chế biến thực phẩm','Oil/Gas Distribution':'phân phối dầu khí','Farming/Agriculture':'nông nghiệp','Retail (Special Lines)':'bán lẻ chuyên biệt',
  'Beverage (Alcoholic)':'đồ uống có cồn','Real Estate (Development)':'phát triển bất động sản','Air Transport':'hàng không','Hotel/Gaming':'khách sạn & giải trí','Real Estate (Operations & Services)':'vận hành bất động sản',
  'Total Market (without financials)':'toàn thị trường, trừ tài chính',
  // Bank valuation and data/banks.json
  'Valuation':'Định giá','Valuations':'Định giá','Support FinSight':'Ủng hộ FinSight','Learning kit':'Bộ học','Bank valuation':'Định giá ngân hàng','Securities firm valuation':'Định giá công ty chứng khoán',
  'Bank (Money Center)':'ngân hàng lớn',
  'Brokerage & Investment Banking':'môi giới & ngân hàng đầu tư',
  'Profit in 2025 included a large one-off gain from selling an investment.':'Lợi nhuận 2025 có một khoản lãi lớn không lặp lại từ bán khoản đầu tư.',
  'The filing covers the bank alone.':'Báo cáo chỉ gồm riêng ngân hàng.',
  'The filing covers the company alone.':'Báo cáo chỉ gồm riêng công ty.',
  'Includes the 18% bonus shares of December 2026.':'Đã gồm 18% cổ phiếu thưởng tháng 12/2026.',
  'Includes the 30% bonus shares of October 2026. Convertible bonds are not counted.':'Đã gồm 30% cổ phiếu cổ tức và thưởng tháng 10/2026. Chưa tính trái phiếu chuyển đổi.',
  'Includes the 50% bonus shares of October 2026.':'Đã gồm 50% cổ phiếu cổ tức tháng 10/2026.',
  'Includes the 26% bonus shares registered in October 2026.':'Đã gồm 26% cổ phiếu cổ tức ghi nhận tháng 10/2026.',
  'Includes the 9.5% bonus shares and staff shares registered after September 2026.':'Đã gồm 9,5% cổ phiếu thưởng và cổ phiếu cho nhân viên ghi nhận sau tháng 9/2026.',
  '459.3 million shares sold to shareholders at VND 12,500':'459,3 triệu cổ phiếu bán cho cổ đông giá 12.500 đồng',
  '200 million shares sold privately, after costs':'200 triệu cổ phiếu chào bán riêng lẻ, sau chi phí',
  '69.2 million shares sold to staff':'69,2 triệu cổ phiếu bán cho nhân viên',
  'Cash dividend of VND 600 a share, 29 December':'Cổ tức tiền mặt 600 đồng/cổ phiếu, 29/12',
  '199.9 million shares sold privately, after costs':'199,9 triệu cổ phiếu chào bán riêng lẻ, sau chi phí',
  '40 million shares sold to staff':'40 triệu cổ phiếu bán cho nhân viên',
  '29.6 million shares sold to staff':'29,6 triệu cổ phiếu bán cho nhân viên',
  // Messages raised by the calculation itself
  'Enter positive book equity in VND billion.':'Nhập vốn của cổ đông lớn hơn 0, theo tỷ đồng.','Use rates between −100% and 100%.':'Dùng tỷ lệ từ −100% đến 100%.','Use a positive cost of equity up to 100%, above the growth rate for later years.':'Mức sinh lời yêu cầu phải lớn hơn 0, không quá 100% và cao hơn tăng trưởng các năm sau.','Enter shares in millions (at least 0.001).':'Nhập số cổ phiếu theo triệu (ít nhất 0,001).',
  'Enter positive first-year sales up to 1 billion VND bn.':'Nhập doanh thu năm 1 lớn hơn 0, tối đa 1 tỷ tỷ đồng.','Fill in every rate.':'Điền đủ các tỷ lệ.',
  'Growth must exceed −100% and be at most 100%. The model requires a positive cash flow margin up to 100%.':'Tăng trưởng phải trên −100% và không quá 100%. Biên dòng tiền phải lớn hơn 0 và không quá 100%.',
  'Use a positive WACC up to 100% and a terminal growth rate above −100% and below WACC.':'WACC phải lớn hơn 0 và không quá 100%. Tăng trưởng dài hạn phải trên −100% và thấp hơn WACC.',
  'Enter net claims in VND billion.':'Nhập các khoản nợ và tiền theo tỷ đồng.','For per-share value, enter net claims and diluted shares in millions (at least 0.001).':'Để tính giá trị mỗi cổ phiếu, nhập đủ các khoản nợ, tiền và số cổ phiếu theo triệu (ít nhất 0,001).',
  'Check the scale of sales and the spread between WACC and growth.':'Kiểm tra quy mô doanh thu và khoảng cách giữa WACC và tăng trưởng.','Maximum file size is 5 MB.':'Tệp tối đa 5 MB.'
};
export const tell=text=>inVietnamese()&&Object.hasOwn(words,text)?words[text]:text;

// Period names are stored in English. 9M 2026 becomes 9T 2026, and Sep 2027 becomes 9/2027.
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function when(text){
  if(!inVietnamese())return String(text);
  const month=name=>MONTHS.indexOf(name)+1;
  return String(text).replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{2,4})\b/g,(_,d,m,y)=>`${d}/${month(m)}/${y}`)
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{2,4})\b/g,(_,m,y)=>`${month(m)}/${y}`)
    .replace(/\b9M(?= |$)/g,'9T').replace(/\bQ([1-4]) (\d{4})\b/g,'Quý $1/$2').replace(/\bFY ?(\d{4})\b/g,'Năm $1');
}
