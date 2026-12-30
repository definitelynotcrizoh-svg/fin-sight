import { inVietnamese, say } from './language.js';
// One plain sentence that says what has to happen for a value to hold. It is written from the numbers
// in the boxes, so it changes with every slider. Results are rounded because they are estimates.
const written=(v,digits)=>v.toLocaleString(inVietnamese()?'vi-VN':'en-US',digits);
const roughly=v=>written(v,{maximumSignificantDigits:3});
const rate=v=>written(v,{maximumFractionDigits:2});

export function plainDCF(name,{sales,growthRate,margin},{enterprise,equity,perShare}){
  if(equity<0)return say(
    `On these assumptions, ${name}’s business is worth about ${roughly(enterprise)} billion đồng. Debt and minority interests, less cash and investments, come to about ${roughly(enterprise-equity)} billion, so this model finds no value left for shareholders.`,
    `Với các giả định này, mảng kinh doanh của ${name} đáng giá khoảng ${roughly(enterprise)} tỷ đồng. Nợ vay và phần của cổ đông không kiểm soát, sau khi trừ tiền và đầu tư, là khoảng ${roughly(enterprise-equity)} tỷ, nên mô hình không còn giá trị nào cho cổ đông.`);
  const change=growthRate>0?say(`grow ${rate(growthRate)}% a year`,`tăng ${rate(growthRate)}% mỗi năm`)
    :growthRate<0?say(`fall ${rate(-growthRate)}% a year`,`giảm ${rate(-growthRate)}% mỗi năm`):say('stay flat','đi ngang');
  const result=perShare==null?say(`the whole business is worth about ${roughly(enterprise)} billion đồng`,`toàn bộ mảng kinh doanh đáng giá khoảng ${roughly(enterprise)} tỷ đồng`)
    :say(`each share is worth about ${roughly(perShare)} đồng`,`mỗi cổ phiếu đáng giá khoảng ${roughly(perShare)} đồng`);
  return say(
    `If ${name}’s sales reach about ${roughly(sales)} billion đồng next year and then ${change} until 2031, with ${rate(margin)} đồng of every 100 left in cash for lenders and owners, ${result}.`,
    `Nếu doanh thu của ${name} đạt khoảng ${roughly(sales)} tỷ đồng trong năm tới rồi ${change} đến 2031, và mỗi 100 đồng doanh thu để lại ${rate(margin)} đồng tiền mặt cho chủ nợ và chủ sở hữu, ${result}.`);
}

export function plainBank(name,{book,roe,laterRoe,cost,shares},{value,perShare}){
  if(value<0)return say(`On these assumptions, ${name}’s future results would use up all of its equity, so this model finds no value left for shareholders.`,
    `Với các giả định này, kết quả tương lai của ${name} sẽ dùng hết vốn chủ sở hữu, nên mô hình không còn giá trị nào cho cổ đông.`);
  const same=roe===laterRoe, r=rate(roe), l=rate(laterRoe);
  // Losses read better as a percentage than as earning a negative amount of đồng.
  const earns=roe<0||laterRoe<0
    ?say(`has a return on equity of ${r}% a year for five years and ${l}% after that, while shareholders require ${rate(cost)}%`,
      `có tỷ suất sinh lời trên vốn chủ sở hữu ${r}% mỗi năm trong năm năm tới và ${l}% về sau, trong khi cổ đông yêu cầu ${rate(cost)}%`)
    :say(`earns ${r} đồng a year on every 100 đồng of equity${same?'':` for five years and ${l} đồng after that`}, while shareholders require ${rate(cost)} đồng`,
      `lãi ${r} đồng mỗi năm trên 100 đồng vốn chủ sở hữu${same?'':` trong năm năm tới và ${l} đồng về sau`}, trong khi cổ đông yêu cầu ${rate(cost)} đồng`);
  const result=perShare==null?say(`its equity is worth about ${roughly(value)} billion đồng, compared with ${roughly(book)} billion on the balance sheet today`,`vốn chủ sở hữu đáng giá khoảng ${roughly(value)} tỷ đồng, so với ${roughly(book)} tỷ trên sổ sách hiện nay`)
    :say(`each share is worth about ${roughly(perShare)} đồng, compared with ${roughly(book*1000/shares)} đồng of equity behind it today`,`mỗi cổ phiếu đáng giá khoảng ${roughly(perShare)} đồng, so với ${roughly(book*1000/shares)} đồng vốn chủ sở hữu trên mỗi cổ phiếu hiện nay`);
  return say(`If ${name} ${earns}, ${result}.`,`Nếu ${name} ${earns}, ${result}.`);
}
