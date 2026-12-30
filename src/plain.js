import { inVietnamese, say } from './language.js';
// One short sentence that says what has to happen for a value to hold. It names only the numbers that
// are easiest to picture, is written from the boxes and changes with every slider. Results are rounded.
const written=(v,digits)=>v.toLocaleString(inVietnamese()?'vi-VN':'en-US',digits);
const roughly=v=>written(v,{maximumSignificantDigits:3});
const rate=v=>written(v,{maximumFractionDigits:2});

export function plainDCF(name,{growthRate,margin},{enterprise,equity,perShare}){
  if(equity<0)return say(
    `Debt and minority interests are about ${roughly(-equity)} billion đồng more than ${name}’s estimated business, cash and investments, so this model finds no value left for shareholders.`,
    `Nợ vay và phần của cổ đông không kiểm soát lớn hơn giá trị kinh doanh ước tính, tiền và đầu tư của ${name} khoảng ${roughly(-equity)} tỷ đồng, nên mô hình không còn giá trị nào cho cổ đông.`);
  const change=growthRate>0?say(`grow ${rate(growthRate)}% a year`,`tăng ${rate(growthRate)}% mỗi năm`)
    :growthRate<0?say(`fall ${rate(-growthRate)}% a year`,`giảm ${rate(-growthRate)}% mỗi năm`):say('stay flat','đi ngang');
  const result=perShare==null?say(`${name}’s whole business is worth about ${roughly(enterprise)} billion đồng`,`toàn bộ mảng kinh doanh của ${name} đáng giá khoảng ${roughly(enterprise)} tỷ đồng`)
    :say(`each ${name} share is worth about ${roughly(perShare)} đồng`,`mỗi cổ phiếu ${name} đáng giá khoảng ${roughly(perShare)} đồng`);
  return say(`If sales ${change} and every 100 đồng of sales leaves ${rate(margin)} đồng in cash, ${result}.`,
    `Nếu doanh thu ${change} và cứ 100 đồng bán hàng giữ lại được ${rate(margin)} đồng tiền mặt, ${result}.`);
}

export function plainBank(name,{roe},{value,perShare}){
  if(value<0)return say(`On these assumptions, ${name}’s future results would use up all of its equity, so this model finds no value left for shareholders.`,
    `Với các giả định này, kết quả tương lai của ${name} sẽ dùng hết vốn chủ sở hữu, nên mô hình không còn giá trị nào cho cổ đông.`);
  const earns=roe<0?say(`loses ${rate(-roe)} đồng`,`lỗ ${rate(-roe)} đồng`):say(`earns ${rate(roe)} đồng`,`làm ra ${rate(roe)} đồng lãi`);
  const result=perShare==null?say(`${name}’s equity is worth about ${roughly(value)} billion đồng`,`vốn chủ sở hữu của ${name} đáng giá khoảng ${roughly(value)} tỷ đồng`)
    :say(`each ${name} share is worth about ${roughly(perShare)} đồng`,`mỗi cổ phiếu ${name} đáng giá khoảng ${roughly(perShare)} đồng`);
  return say(`If every 100 đồng of equity ${earns} a year for the next five years, ${result}.`,
    `Nếu cứ 100 đồng vốn ${earns} mỗi năm trong năm năm tới, ${result}.`);
}
