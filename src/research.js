// Supplemental historical research is only shown with the reviewed dataset.
// Page groups are current assets, total assets, liabilities, equity, income,
// operating cash, investments, investing total, financing and distributions.
const profiles = {
  FPT: {
    pages: [[148,150,151,152,153,155,155,156,156], [8,9,10,11,12,13,13,13,14]],
    segments: {'Global IT':30953, 'Domestic IT':8157, Telecommunications:16906, 'Digital content':705, 'Education, investment & other':7444, Eliminations:-1316},
    segmentPage:197, ownershipPage:29, asOf:'FY2024 report',
    owners:{State:5.71, 'Internal shareholders':10.41, 'External individuals':26.89, 'External institutions':56.99},
    date:'2025-04-15', event:'FPT sets 20% revenue growth target for 2025',
    guidance:'Pre-tax profit growth', target:21, measure:'pretax', growth:true,
    article:'https://fpt.com/en/news/fpt-targets-20-revenue-growth-and-21-profit-before-tax-increase-in-2025', market:'https://vn.tradingview.com/symbols/HOSE-FPT/'
  },
  VNM: {
    pages: [[7,8,9,9,10,12,13,13,13], [7,8,9,9,10,12,13,13,13]],
    annual:'https://www.vinamilk.com.vn/bao-cao-thuong-nien/bao-cao/2024/doc/en/vinamilk-ar-eng-full-layout-interactive.pdf',
    segments:{Domestic:50799, Overseas:10983}, segmentPage:6, ownershipPage:18, asOf:'27 Dec 2024',
    owners:{SCIC:36, 'F&N Dairy Investments':17.69, 'Platinum Victory':10.62, 'F&NBev Manufacturing':2.70, Other:32.99},
    date:'2025-04-25', event:'Vinamilk shareholders approve 2025 growth plan',
    guidance:'Pre-tax profit', target:12102, measure:'pretax',
    article:'https://www.vinamilk.com.vn/static/uploads/documents/bctc/1746782305_2025059_-_VNM_-_IR_Newsletter_Q1.2025_.pdf', market:'https://www.tradingview.com/symbols/HOSE-VNM/'
  },
  HPG: {
    pages: [[99,101,101,102,103,105,106,106,107], [96,97,98,98,99,100,100,100,101]],
    segments:{Steel:129866, Agriculture:6906, 'Real estate':2083}, segmentPage:124, ownershipPage:64, asOf:'17 Mar 2025',
    owners:{Domestic:79, Foreign:21},
    date:'2025-04-17', event:'Hòa Phát announces first-quarter results and 2025 targets',
    guidance:'Net profit', target:15000, measure:'netProfit',
    article:'https://www.hoaphat.com.vn/news/hoa-phat-records-over-vnd-3-3-trillion-in-q1-2025-net-profit-up-16-yoy.html', market:'https://www.tradingview.com/symbols/HOSE-HPG/'
  }
};
const resources = [
  ['GDP growth · 2025 estimate', '8.02%', 'https://www.nso.gov.vn/en/data-and-statistics/2026/01/socio-economic-situation-in-the-fourth-quarter-and-2025/'],
  ['Average inflation · 2025', '3.31%', 'https://www.nso.gov.vn/en/data-and-statistics/2026/01/consumer-price-index-gold-price-index-and-usd-price-index-for-december-the-fourth-quarter-and-2025/'],
  ['DCVFMVN30 ETF', 'Dragon Capital', 'https://dautu.dragoncapital.com.vn/product/etf/e1vfvn30'],
  ['VanEck Vietnam ETF', 'Fund holdings', 'https://www.vaneck.com/us/en/investments/vietnam-etf-vnm/holdings/']
];
