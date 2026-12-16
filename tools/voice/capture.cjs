// Preload (node -r): every line a game says is appended to $SAID_LOG as {g,t}.
// Run any game test with it:  SAID_LOG=said.jsonl node -r ./tools/voice/capture.cjs <test>.cjs
// play.js's speak() logs each line into window.said; this keeps window.said an array and reports
// every push, even when a test replaces the array. Older builds spoke through SpeechSynthesisUtterance,
// which is hooked too. Duplicates are fine: lines.py keeps each sentence once.
const Module=require('module'),fs=require('fs');
const LOG=process.env.SAID_LOG;
const orig=Module._load;
const done=new WeakSet();
async function hook(ctx){
  await ctx.exposeBinding('__lexiSaid',(src,t)=>{
    const m=src.page.url().match(/\/([a-z]+)\/(?:\.sites-checkout\/dist\/)?index\.html/);
    fs.appendFileSync(LOG,JSON.stringify({g:m?m[1]:src.page.url(),t})+'\n');
  });
  await ctx.addInitScript(()=>{
    const wrap=a=>{const p=a.push;a.push=function(...x){x.forEach(t=>{try{window.__lexiSaid(String(t))}catch{}});return p.apply(this,x)};return a};
    let said=wrap([]);
    Object.defineProperty(window,'said',{configurable:true,get:()=>said,set:v=>{said=Array.isArray(v)?wrap(v):v}});
    const U=window.SpeechSynthesisUtterance;if(!U)return;
    window.SpeechSynthesisUtterance=function(t){try{window.__lexiSaid(String(t))}catch{}return new U(t)};
    window.SpeechSynthesisUtterance.prototype=U.prototype;
  });
}
function patchBrowser(b){
  const NC=b.newContext.bind(b);
  b.newContext=async(...a)=>{const c=await NC(...a);await hook(c);return c};
  b.newPage=async(...a)=>{const c=await b.newContext(...a);const p=await c.newPage();const close=p.close.bind(p);p.close=async(...x)=>{await close(...x);await c.close().catch(()=>{})};return p};
  return b;
}
Module._load=function(req,...rest){
  const m=orig.call(this,req,...rest);
  if((req==='playwright'||req==='playwright-core')&&!done.has(m)){
    done.add(m);
    for(const k of ['chromium','webkit','firefox']){const bt=m[k];if(!bt)continue;const L=bt.launch.bind(bt);bt.launch=async(...a)=>patchBrowser(await L(...a))}
  }
  return m;
};
