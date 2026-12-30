(()=>{
'use strict';
const sites={'hasecli-diet.com':'01','hasegawa-diabetes.com':'02','haseclichf.com':'03','hasegawa-zaitaku.com':'04','hasecli.net':'05','haseclichest.com':'06'};
const site=sites[location.hostname];
if(!site||window.top!==window||window.clinicMeter)return;
const key='clinic-analytics-v1', origin=location.origin;
const blocked=()=>/admin|institution-|\/memo|\/search|\/preparing|404|\/api\/|\/coronary-models\/|\/privacy/i.test(location.pathname)||/[?&](?:key|token|email|code)=/i.test(location.search);
const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
let decision=read(),frame,previous='',ready=false,queue=[];
function group(){
 const p=location.pathname;
 return site==='06'&&(p==='/'||p.startsWith('/chest-pain'))?'07':site;
}
function source(){
 try{
 const h=new URL(document.referrer).hostname;
 const allow=['chatgpt.com','chat.openai.com','gemini.google.com','perplexity.ai','claude.ai','copilot.microsoft.com','google.com','google.co.jp','bing.com','yahoo.co.jp'];
 return allow.find(d=>h===d||h.endsWith('.'+d))||'';
 }catch{return ''}
}
function stop(){
 if(frame)frame.remove();
 frame=null;ready=false;queue=[];previous='';
}
function send(type){
 if(!frame||decision!=='yes'||blocked())return;
 const item={event:type,section:group(),ref:source()};
 if(ready)frame.contentWindow.postMessage(item,origin);else queue.push(item);
}
window.addEventListener('message',e=>{
 if(frame&&e.source===frame.contentWindow&&e.origin===origin&&e.data==='clinic-ready'){
 ready=true;queue.forEach(x=>frame.contentWindow.postMessage(x,origin));queue=[];
 }
});
function visit(){
 if(decision!=='yes'||blocked()){stop();return}
 if(previous===location.pathname)return;
 previous=location.pathname;
 if(!frame){
 frame=document.createElement('iframe');frame.hidden=true;frame.title='アクセス集計';frame.style.cssText='display:none!important';frame.referrerPolicy='no-referrer';frame.src='/clinic-metrics.html';document.body.append(frame);
 }
 send('page_view');
}
window.clinicMeter=visit;
const el=document.createElement('div');
const root=el.attachShadow({mode:'open'});
root.innerHTML=`<style>
:host{display:block;clear:both;position:relative;font:14px/1.6 system-ui,sans-serif;text-align:center;color:#163a40;background:white;padding:10px 0 calc(90px + env(safe-area-inset-bottom))}
*{box-sizing:border-box}section{position:fixed;z-index:2147483000;bottom:calc(88px + env(safe-area-inset-bottom));right:12px;width:min(410px,calc(100vw - 24px));max-height:52dvh;overflow:auto;background:white;color:#163a40;text-align:left;padding:15px 17px;border-radius:16px;border:1px solid #a9c9c8;box-shadow:0 5px 28px #122e3940}
p{margin:4px 0 8px}summary,a{cursor:pointer;color:#145f64;text-decoration:underline}summary{padding:4px 0}div{display:flex;gap:8px;margin-top:8px}
button{cursor:pointer;min-height:44px;font:inherit;border-radius:10px;color:#145f64;background:white;border:1px solid #145f64;padding:6px 10px}
div button{flex:1;font-weight:bold}#settings{border:0;text-decoration:underline}button:focus-visible,button:hover{background:#e2f5f3}
@media print{:host{display:none}}
</style>
<button id="settings" type="button">アクセス解析の設定</button>
<section aria-label="アクセス解析の選択" hidden>
<strong>アクセス解析へのご協力</strong>
<p>同意した場合のみ、Google アナリティクスでCookieを使い、閲覧や電話・メール・予約ボタンのクリックを集計します。拒否してもご利用いただけます。</p>
<details><summary>送信内容と設定の変更</summary><p>サイト改善のため、診療サイトの区分、参照元の分類、端末情報や操作の種類をGoogleに送ります。個別の記事名や入力内容、連絡先は送りません。広告には使いません。選択はこのブラウザで保存され、ページ末尾の「アクセス解析の設定」で変更できます。</p><a href="https://policies.google.com/privacy?hl=ja" rel="noreferrer" target="_blank">Googleのプライバシーポリシー</a></details>
<div><button id="no" type="button">同意しない</button><button id="yes" type="button">同意する</button></div>
</section>`;
document.body.append(el);
const panel=root.querySelector('section');
root.querySelector('#settings').onclick=()=>{panel.hidden=false;root.querySelector('#no').focus()};
function apply(v){
 decision=v;panel.hidden=true;
 if(v!=='yes'){
 stop();
 for(const c of document.cookie.split(';')){
 const n=c.trim().split('=')[0];
 if(n==='_ga'||n==='_ga_FSCVCRQ4JV')for(const domain of ['', ';Domain='+location.hostname])document.cookie=n+'=;Max-Age=0;Path=/'+domain;
 }
 }else visit();
}
for(const v of ['yes','no'])root.getElementById(v).onclick=()=>{
 try{localStorage.setItem(key,v)}catch{}
 apply(v);
};
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(read())});
window.addEventListener('pageshow',()=>{if(read()!==decision)apply(read())});
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');if(!a||!frame)return;
 if(a.protocol==='tel:'&&a.href.replace(/-/g,'')==='tel:0429683721')send('phone_click');
 else if(a.protocol==='mailto:'&&a.pathname.toLowerCase()==='hasecli01@gmail.com')send('email_click');
 else if(a.hostname==='patient.digikar-smart.jp'&&a.pathname.endsWith('/reserve'))send('booking_click');
},true);
if(!decision&&!blocked())panel.hidden=false;
visit();
})();
