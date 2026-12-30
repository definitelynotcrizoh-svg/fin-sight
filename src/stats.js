// Visitor counts with GoatCounter. Put the site code here to switch counting on, for example 'mysite'
// for mysite.goatcounter.com. While it is empty nothing is sent and the privacy note stays hidden.
export const statsCode='';
// Only the public site counts, so local previews and copies never add to the numbers.
export const statsHost='definitelynotcrizoh-svg.github.io';

// Everything that can leave the browser is listed in this function. It takes no typed text.
// See https://www.goatcounter.com/help/pixel for the fields.
export function statsURL(code,{path,event=false,referrer='',search='',width,bot=false}){
  const fields=new URLSearchParams({p:path,t:path});
  if(event)fields.set('e','true');
  // Only the site someone came from, without the page. Links may carry ids, so just two campaign labels pass.
  try{const from=new URL(referrer);if(/^https?:$/.test(from.protocol))fields.set('r',from.origin);}catch{/* Opened directly. */}
  const given=new URLSearchParams(search), kept=new URLSearchParams();
  for(const key of ['utm_source','utm_campaign']){const value=given.get(key);if(/^[\w-]{1,30}$/.test(value??''))kept.set(key,value);}
  if(kept.size)fields.set('q','?'+kept);
  if(width)fields.set('s',width);
  if(bot)fields.set('b','153');
  fields.set('rnd',Math.random().toString(36).slice(2,7));
  return `https://${code}.goatcounter.com/count?${fields}`;
}
// A page is named by its section and company, such as /dcf/VNM. Home sections all count as /home.
export const statsPath=(view,ticker)=>'/'+view+(ticker?'/'+ticker:'');

let statsLast='', statsFirst=true;
const statsSeen=new Set();
export const statsRefused=()=>{try{return localStorage.getItem('fs:count')==='off';}catch{return false;}};
export function refuseStats(refuse){
  try{refuse?localStorage.setItem('fs:count','off'):localStorage.removeItem('fs:count');return true;}catch{return false;}
}
function statsAllowed(){
  return Boolean(statsCode)&&location.hostname===statsHost&&window===window.top
    &&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&!statsRefused();
}
function sendStats(hit){
  const url=statsURL(statsCode,{...hit,width:screen.width,bot:navigator.webdriver});
  try{if(!navigator.sendBeacon(url))new Image().src=url;}catch{/* Counting must never stop the page. */}
}
export function countPage(path){
  if(path===statsLast)return;
  statsLast=path;
  if(!statsAllowed())return;
  sendStats(statsFirst?{path,referrer:document.referrer,search:location.search}:{path});
  statsFirst=false;
}
// Each action counts once per visit to the site, however often it is repeated.
export function countAction(name){
  if(!statsAllowed()||statsSeen.has(name))return;
  statsSeen.add(name);sendStats({path:name,event:true});
}
