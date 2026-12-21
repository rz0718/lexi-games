// 咕咚：听一听 · 找一找 · 原来是你
// 一局：点木瓜（咕咚！小兔躲起来）→ 点小兔，两张图里找是谁咕咚 → 一起拍腿咕咚 → 再点两个木瓜 → 点小兔，结局。
// 三个木瓜一大、一中、一小：大的咕咚低，小的咕咚高。结局时点水里漂着的木瓜，再听一次。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const LEAD=1150,FALL=460; // 木瓜先晃一晃（这时说一句短话），再掉下去
const SPOT=[41,61,81]; // 三个木瓜落水的位置（舞台宽度的百分比）
// 三个木瓜一大、一中、一小，大的咕咚低，小的咕咚高。按钮一样大（小的也好点），只是画得有大有小。
const SIZE=[1.12,1,.82],PITCH=[.84,1,1.2];
const app=$('app'),area=$('activity'),stage=$('stage'),bunny=$('bunny');
const fruits=[...stage.querySelectorAll('.papaya')];
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
const at=name=>app.classList.contains(name);
// phase: intro · listen · hide · choose · pause · count · meet · end
let phase='intro',plays=0,fallen=0,other=mix(['小鸟','石头'])[0],flying=[];

/* ---------- 这个游戏自己的音效 ---------- */
// 咕咚：圆圆的「咕」，紧跟一个更低、往下沉的「咚」，最后冒两个小泡泡。
// 各带一个轻轻的高八度，手机的小喇叭也听得见；说话声停了才响，所以不会被压低。
function gudong(at=0,k=1){
  tone(330*k,150*k,.13,{at,v:.07,a:.008});
  tone(660*k,300*k,.09,{at,v:.018,a:.006});
  noise(500*k,1400*k,.1,{at:at+.01,v:.07,q:.9,a:.008});
  tone(215*k,84*k,.34,{at:at+.15,v:.075,a:.012,h:.03});
  tone(430*k,168*k,.24,{at:at+.15,v:.022,type:'triangle',a:.012});
  tone(300*k,640*k,.07,{at:at+.47,v:.03});
  tone(390*k,780*k,.06,{at:at+.58,v:.022});
}
const sounds={
  小鸟(){[[2100,2900,0],[2500,3300,.1],[2100,2700,.24],[2500,3300,.33]].forEach(([a,b,at])=>tone(a,b,.07,{at,v:.03,a:.008}))},
  石头(){[0,.17].forEach(at=>{tone(980,520,.045,{at,v:.05,type:'triangle',a:.003});noise(2400,1500,.035,{at,v:.07,a:.003})})}
};
const says={小鸟:'叽叽，是小鸟。',石头:'嗒嗒，是石头。'};
function snap(){tone(520,780,.05,{v:.035,a:.004})}
function rustle(){noise(2600,1500,.22,{v:.06,q:.7,a:.02})}

/* ---------- 舞台 ---------- */
// 小兔的姿势：'hide' 蹲在草丛后只露耳朵 · 'peek' 探出半个头 · 不写就是站着。
function pose(p){if(p)bunny.dataset.pose=p;else delete bunny.dataset.pose}
function hint(who){if(who)stage.dataset.go=who;else delete stage.dataset.go}
function reset(){
  fallen=0;
  flying.forEach(a=>a.cancel());flying=[];
  stage.querySelectorAll('.splash,.word').forEach(el=>el.remove());
  $('floats').innerHTML='';
  fruits.forEach(btn=>{btn.hidden=btn.disabled=false;btn.classList.remove('ripe');delete btn.dataset.mood});
  pose();hint();delete bunny.dataset.mood;bunny.classList.remove('clap');
}
function clap(){
  mood(bunny,'joy',1600);
  bunny.classList.remove('clap');void bunny.offsetWidth;bunny.classList.add('clap');
  later(sfx.clap,calm()?0:140);later(sfx.clap,calm()?300:420);
}
// 木瓜掉进湖里。lead 是点下去那一刻说的短话；真正的「咕咚」等它说完才响。
function drop(btn,lead,then){
  const i=fruits.indexOf(btn);
  btn.disabled=true;btn.classList.add('ripe');hint();
  mood(btn,'wow',0);pop(btn);snap();speak(lead);
  hold(LEAD+FALL+1500);
  later(()=>{
    if(calm())return;
    flying.push(
      btn.animate([{translate:'0 0'},{translate:(SPOT[i]-20-i*30)/.3+'% 0'}],{duration:FALL,easing:'linear',fill:'forwards'}),
      btn.firstElementChild.animate([{translate:'0 0',rotate:'0deg',scale:'1'},{translate:'0 104%',rotate:(i?24:60)+'deg',scale:'.72'}],
        {duration:FALL,easing:'cubic-bezier(.55,0,1,.7)',fill:'forwards'}));
  },LEAD);
  later(()=>{btn.hidden=true;fallen++;splash(SPOT[i],PITCH[i]);then()},LEAD+FALL);
}
function splash(x,k=1){
  gudong(0,k);
  const made=[`<i class="splash" style="--x:${x}%">${splashArt}</i>`,`<b class="word" style="--x:${x}%">咕咚！</b>`].map(html=>{
    stage.insertAdjacentHTML('beforeend',html);return stage.lastElementChild;
  });
  later(()=>made.forEach(el=>el.remove()),1300);
  $('floats').insertAdjacentHTML('beforeend',`<i class="float" style="--x:${x}%;--k:${k}">${floater}</i>`);
  // 结局时点水里的木瓜：再听一次它的咕咚。
  const f=$('floats').lastElementChild;
  tap(f,()=>{if(phase!=='end')return;pop(f);gudong(0,k);mood(bunny,'joy',900);remark('咕咚！')},'float');
  const r=stage.getBoundingClientRect();
  burst(r.x+r.width*x/100,r.y+r.height*.74,{n:9,art:drip,colors:['#e3f7ff','#fff','#9bdcf7'],spread:r.width*.17,up:r.height*.3,size:r.width*.045,dur:700});
}

/* ---------- 流程 ---------- */
function welcome(){
  clearLater();reset();
  phase='intro';app.className='intro';
  $('home').hidden=true;
  promptLine('咕咚','大人读提示，乐心来点。一起学一声「咕咚」。','咕咚！咕咚！是什么声音呀？');
  $('task').innerHTML='咕<span>咚</span>';
  $('sub').textContent='听一听，是谁在咕咚？';
  area.innerHTML=`<button class="cta" id="start">${play}开始玩</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();reset();
  other=other==='小鸟'?'石头':'小鸟';
  phase='listen';app.className='play';
  $('home').hidden=false;$('sub').textContent='';area.innerHTML='';
  promptLine('点一点木瓜','这次爸爸妈妈点。和乐心一起听：「什么声音？」','三个木瓜！爸爸妈妈点一个。');
  hint('papaya');sfx.tap();speak(words);
  hold(1200);
}
// 第一步的结尾：小兔吓一跳，蹦一下，钻进草丛。
// 乐心还不认字：咕咚响完，紧接着把「点点小兔」说出来；小兔一蹲下就能点。
function startle(){
  phase='hide';
  mood(bunny,'wow',0);
  promptLine('咕咚！','小兔躲起来啦。轮到乐心：点点小兔的耳朵。','咕咚！小兔躲起来啦！点点小兔。');
  later(()=>{
    if(!calm())bunny.firstElementChild.animate([{translate:'0 0'},{translate:'0 -9%',offset:.5},{translate:'0 0'}],{duration:300});
    sfx.hop();
  },450);
  later(()=>{pose('hide');rustle();hint('bunny');speak(words)},760);
  hold(760);
}
// 第二步：小兔探出头，出两张图。
function peek(){
  phase='choose';pose('peek');hint();mood(bunny,'wow',1400);
  const names=mix(['木瓜',other]);
  promptLine('是谁咕咚？','问乐心：「是谁咕咚呀？」点一张，听听它的声音。','是谁咕咚呀？');
  area.innerHTML=`<div class="choices">${names.map(name=>
    `<button class="choice" aria-label="${name}">${picture(name)}<span>${name}</span></button>`).join('')}</div>`;
  const cards=[...area.querySelectorAll('.choice')];
  // One shared key: two hands slapping two cards count as a single answer.
  cards.forEach((btn,i)=>tap(btn,()=>names[i]==='木瓜'?found(btn):notIt(btn,names[i],cards),'choice'));
  sfx.hop();speak(words);
  hold(1300,area);
}
// 点到另一张：它发出自己的声音，叫出名字，放到一边；剩下的木瓜亮起来。
function notIt(btn,name,cards){
  btn.disabled=true;sounds[name]();
  cards.find(b=>!b.disabled).classList.add('highlight');
  cueLine('不是它。一起看看亮起来的那张。');
  speak(says[name]+'看，亮起来的是木瓜。');
  hold(900);
}
function found(btn){
  phase='pause';
  btn.classList.add('yes');btn.parentNode.classList.add('done');
  pose();mood(bunny,'joy',0);
  promptLine('原来是木瓜！','木瓜掉进水里，就会「咕咚」。','原来是木瓜！');
  const r=btn.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.42,{n:8,spread:r.width*.6,up:r.height*.55});
  gudong();speak(words);
  hold(2100);
  later(rest,2100);
}
// 轮到我们咕咚：坐着拍拍腿就行，不用准备东西。
function rest(){
  app.className='pause';
  promptLine('轮到我们咕咚！','一起拍拍腿，喊「咕咚！」再拍一下：「咕咚！」','拍拍腿，咕咚！');
  speak(words,{queue:true});
  area.innerHTML=`<div class="act">${patting}<p>一起拍拍腿<br>喊一声「咕咚！」</p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),count,'go');
  hold(1500,area);
}
// 第三步：剩下的两个木瓜，大人一个，乐心一个。
function count(){
  phase='count';app.className='play';area.innerHTML='';
  pose();mood(bunny,'joy',1400);hint('papaya');
  promptLine('还有两个木瓜','这次爸爸妈妈点一个，一起喊「咕咚」。','还有两个木瓜！爸爸妈妈先点。');
  sfx.tap();speak(words);
  hold(1200);
}
// 咕咚响完再说话（说话时音效会变轻）；话一出来就能点。
function counted(){
  clap();
  if(fallen<3){
    // 数的是水里漂着的木瓜（第一个早就在那儿了），和画面对得上。
    promptLine('咕咚！两个','一起数水里的木瓜：「一个、两个！」轮到乐心点最后一个。','两个！轮到乐心啦。');
    hint('papaya');
  }else{
    phase='meet';
    promptLine('咕咚！三个','一起数：「一个、两个、三个！」小兔不怕啦，点点小兔。','三个！点点小兔。');
    hint('bunny');
  }
  later(()=>speak(words),650);
  hold(650);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  phase='end';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;hint();
  if(bye)promptLine('小兔要回家啦','和小兔挥挥手：「下次见！」','去看一看，就不怕啦！小兔要回家啦，下次见！');
  else promptLine('原来是你呀！','击个掌说「咕咚」！点点水里的木瓜，再听一次。','原来是你呀，木瓜！去看一看，就不怕啦！');
  $('sub').textContent=bye?'今天玩了三次，下次再来！':'去看一看，就不怕啦！';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  speak(words);mood(bunny,'joy',0);
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();later(clap,900);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}

/* ---------- 舞台上能点的东西 ---------- */
tap(bunny,()=>{
  if(phase==='hide')return peek();
  if(phase==='meet')return finish();
  pop(bunny.firstElementChild);
  if(at('bye')){remark('下次见！');return}
  if(at('finish')){clap();remark(mix(['耶！','咕咚！'])[0]);return}
  sfx.hop();mood(bunny,'joy',900);
  remark('我是小兔。'+(phase==='pause'?'':words));
},'bunny');
// One shared key for the three papayas: two hands on two of them drop only one.
fruits.forEach(btn=>tap(btn,()=>{
  if(phase==='listen')return drop(btn,'听，什么声音？',startle);
  if(phase==='count')return drop(btn,fallen<2?'听，咕咚来啦！':'最后一个，听！',counted);
  // 还没轮到木瓜：它晃一晃，说自己是谁，题目照旧。
  pop(btn);sfx.tap();mood(btn,'joy',900);
  remark(phase==='hide'?'先点点小兔。':'我是木瓜。'+(phase==='pause'?'':words));
},'papaya'));
// 键盘：空格 = 现在该点的那个（下一个木瓜 · 小兔）；两张图用 ← →。
keys.main=()=>(phase==='listen'||phase==='count')?fruits.find(b=>!b.hidden&&!b.disabled):(phase==='hide'||phase==='meet')?bunny:null;

$('scene').innerHTML=lakeside()+'<div class="sun">'+sunshine()+'</div>';
$('land').innerHTML=land();
fruits.forEach((btn,i)=>btn.innerHTML=svg(group(`translate(50 8) scale(${SIZE[i]}) translate(-50 -8)`,papaya())));
bunny.innerHTML=rabbit();
$('grass').innerHTML=clump;
app.insertAdjacentHTML('beforeend',`<div class="flowers">${daisies()}</div><div class="flowers other">${daisies()}</div>`);
setup('Lexi 的故事乐园',svg(papaya(false)),welcome);
welcome();
