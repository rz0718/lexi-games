// 坐小火车：点小火车，嘟嘟开到下一站 → 树篱后面有个影子，从两张图里猜是谁（一起说「你好」）
// → 三站都看完，放下屏幕，乐心坐在大人腿上学开火车 → 天黑了，点小火车回家，小动物挥手说「再见」。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),stop=$('stop'),tram=$('tram');
const pals=[...stop.querySelectorAll('.pal')];
const at=name=>app.classList.contains(name);
// 三站。other：另一张图是第几个动物 · who/drive/label：轮到谁，开车和猜的时候牌子上的字
// go：上车时的 [标题, 给大人的提示, 语音] · ask：猜的时候给大人的提示 · hint：点错了以后给大人的提示
// deg：打招呼时会动的那一段转多少度（大象抬鼻子，长颈鹿点点头，红毛猩猩松开一只手挥一挥）
const STOPS=[
  {kind:'elephant',name:'大象',other:1,who:'grown',drive:'爸爸妈妈先点',label:'爸爸妈妈猜',deg:56,
   go:['小火车要开啦','爸爸妈妈先点小火车，一起说「嘟嘟！」','小火车要开啦。点点小火车。'],
   ask:'这次爸爸妈妈猜。指着影子问：「这是谁呀？」',hint:'再看看影子：「看，长长的鼻子！」'},
  {kind:'giraffe',name:'长颈鹿',other:2,who:'baby',drive:'轮到乐心啦',label:'乐心猜一猜',deg:-11,
   go:['去下一站','轮到乐心啦！请乐心点小火车，一起说「嘟嘟！」','轮到乐心猜。点点小火车。'],
   ask:'轮到乐心啦！请乐心点一张图：「这是谁的影子？」',hint:'再看看影子：「看，长长的脖子！」'},
  {kind:'orangutan',name:'红毛猩猩',other:0,who:'both',drive:'一起点',label:'一起猜',deg:36,
   go:['最后一站','最后一站，握着乐心的手一起点：「嘟嘟！」','最后一站，一起猜。点点小火车。'],
   ask:'握着乐心的手一起点一张图：「这是谁的影子？」',hint:'再看看影子：「看，它挂在树上！」'}
];
// stage: intro · board 等着点小火车 · ride 车在开 · guess 到站了，猜影子 · hello 猜到了，打招呼
//        · pause · home 天黑了，等着点小火车 · wave 挥手再见 · finish
// done：猜到了几个，也就是下一站是第几站 · right：对的那张图在左(0)还是右(1)
let stage='intro',done=0,plays=0,right=0;

// 音效：比语音轻。
sfx.toot=()=>[0,.25].forEach(at=>{tone(440,440,.17,{at,v:.05,type:'triangle',a:.02,h:.08});tone(554,554,.17,{at,v:.038,type:'triangle',a:.02,h:.08})});
sfx.chug=()=>Array.from({length:8},(_,i)=>noise(520,880,.1,{at:.25+i*.2,v:.055,q:1.4,a:.02}));
sfx.hello=()=>{tone(520,780,.14,{v:.05,a:.02});tone(660,990,.16,{at:.17,v:.045,a:.02})};
sfx.rustle=()=>noise(2200,1300,.22,{v:.06,q:.9,a:.03});

function setStage(name){stage=name;app.dataset.stage=name}
function pose(sleep){
  clearTimeout(tram._mood);delete tram.dataset.mood;
  tram.innerHTML=tramArt(sleep);
}
// 舞台上的小动物。shadow：还是影子 · row：三个排成一排（回家、结局） · slide：跟着路边的风景滑进来
function show(i,{shadow=false,row=false,slide=false}={}){
  const p=pals[i];
  clearTimeout(p._mood);delete p.dataset.mood;
  p.hidden=false;p.className='pal'+(row?' row':'')+(shadow?' shadow':'')+(slide?' in':'');
  p.setAttribute('aria-label',shadow?'影子':STOPS[i].name);
  p.innerHTML=animalArt(STOPS[i].kind);
}
function greet(p){
  p.classList.remove('hello');void p.offsetWidth;p.classList.add('hello');
  mood(p,'joy',1700);
}
// 「嘟嘟！」「你好！」「再见！」冒出来：大人和乐心跟着一起说。x、y 是占舞台的百分比。
function shout(text,x,y){
  const b=document.createElement('b');
  b.className='shout';b.textContent=text;b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');
  stop.append(b);later(()=>b.remove(),1300);
}
function clearStop(){
  stop.querySelectorAll('.shout').forEach(el=>el.remove());
  stop.className='';tram.className='';
  pals.forEach(p=>{clearTimeout(p._mood);delete p.dataset.mood;p.hidden=true;p.className='pal';p.innerHTML=''});
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
const row=(kind,text)=>`<div class="row"><div id="dots" class="steps" role="img"></div>${turn(kind,text)}</div>`;
function dots(bloom){
  $('dots').innerHTML=STOPS.map((s,i)=>stamp(s.kind,i<done,bloom&&i===done-1)).join('');
  $('dots').setAttribute('aria-label',`猜到了${done}个，共3个`);
}
function welcome(){
  clearLater();clearStop();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  pose();
  promptLine('坐小火车','问乐心：「动物园里你最喜欢谁？」','坐上小火车，去看小动物！');
  $('task').innerHTML='坐<span>小火车</span>';
  $('sub').textContent='嘟嘟开 · 猜影子 · 说你好';
  area.innerHTML=`<button class="cta" id="start">${play}上车啦</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();clearStop();done=0;
  app.className='play';
  $('sub').textContent='';$('home').hidden=false;
  pose();
  sfx.tap();
  board(0);
}
// 每一站的第一拍：等着点小火车。上一站的小动物还站在那儿。
function board(n){
  const s=STOPS[n];
  setStage('board');
  promptLine(...s.go);
  area.innerHTML=row(s.who,s.drive);dots();
  speak(words,{queue:n>0});
  hold(n?700:1100,area);
}
// 嘟嘟！树篱和小路往后退，上一站的小动物留在后面，下一个影子跟着风景过来。
function ride(){
  if(stage!=='board')return;
  const n=done,old=pals[n-1];
  setStage('ride');
  promptLine('嘟嘟！开车啦！','和乐心一起说：「嘟嘟！开车啦！」','嘟嘟！开车啦！');
  sfx.toot();sfx.chug();speak(words);
  shout('嘟嘟！',27,40);
  stop.classList.add('go');mood(tram,'joy',2100);
  if(old)old.classList.add('out');
  later(()=>{if(old)old.hidden=true;show(n,{shadow:true,slide:true})},900);
  hold(2100);
  later(()=>{stop.classList.remove('go');arrive(n)},2100);
}
// 每一站的第二拍：这是谁的影子？两张图，对的那张在左在右每次不一定。
function arrive(n){
  const s=STOPS[n];
  setStage('guess');
  right=Math.random()<.5?0:1;
  const pair=right?[s.other,n]:[n,s.other];
  promptLine('这是谁的影子？',s.ask,'到站啦！这是谁的影子？');
  area.innerHTML=row(s.who,s.label)+`<div class="choices">${pair.map(i=>`<button class="choice" aria-label="${STOPS[i].name}">${animalArt(STOPS[i].kind)}</button>`).join('')}</div>`;
  dots();
  // 同一个 key：两只手一边拍一张，只算选一次。
  [...area.querySelectorAll('.choice')].forEach((c,i)=>tap(c,()=>pick(i),'choice'));
  sfx.bubble();speak(words);
  // 问题说完了才能选
  holdVoice(1200,area);
}
function pick(i){
  if(stage!=='guess')return;
  const n=done,s=STOPS[n],cards=[...area.querySelectorAll('.choice')];
  if(i===right)return reveal(n);
  // 没有「错」：这张图退到一边，另一张亮起来，影子晃一晃
  cards[i].disabled=true;cards[i].classList.add('no');cards[right].classList.add('hint');
  sfx.rustle();pop(pals[n].firstElementChild);
  cueLine(s.hint);
  speak('不是'+STOPS[s.other].name+'。再看看！');
}
// 猜到了：影子变成小动物，打个招呼。
function reveal(n){
  const s=STOPS[n],p=pals[n],last=n===STOPS.length-1,ms=last?3400:2900;
  setStage('hello');done=n+1;
  p.classList.remove('shadow','in');p.setAttribute('aria-label',s.name);
  promptLine('是'+s.name+'！','和乐心一起挥挥手：「'+s.name+'，你好！」','是'+s.name+'！'+s.name+'，你好！');
  area.querySelector('.choices').remove();
  dots(true);
  sfx.good();speak(words);
  hold(ms);
  later(()=>{
    greet(p);sfx.hello();shout('你好！',80,14);
    const r=p.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height*.35,{n:7,spread:r.width*.5,up:r.height*.4});
  },450);
  later(last?pause:()=>board(n+1),ms);
}
// 轮到我们开火车：乐心坐在大人腿上，颠一颠。坐着就能玩，不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  clearStop();pose();mood(tram,'joy',0);
  promptLine('轮到我们开火车啦！','乐心坐在大人腿上，颠一颠：「嘟嘟嘟，开车啦！」','轮到我们啦！开火车，颠一颠。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${lapArt}</i><p><span>乐心坐在大人腿上，</span><span>颠一颠，嘟嘟嘟。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),dusk,'go');
  hold(1200,area);
}
// 最后一步：天黑了，三个小动物站在路边。乐心点小火车，回家。
function dusk(){
  app.className='play';setStage('home');
  pose();
  STOPS.forEach((_,i)=>show(i,{row:true}));
  promptLine('天黑啦，回家啦','轮到乐心啦！请乐心点小火车，一起挥挥手：「再见！」','天黑啦，要回家啦。点点小火车。');
  area.innerHTML=turn('baby','轮到乐心啦');
  sfx.tap();speak(words);
  hold(1000,area);
}
function wave(){
  if(stage!=='home')return;
  const bye=plays+1>=REST_AFTER;
  setStage('wave');
  promptLine('再见！','和乐心一起挥挥手：「再见！」','嘟嘟！再见！'+(bye?'小火车要回家啦。下次见！':'动物园，真好玩！'));
  area.innerHTML='';
  sfx.toot();sfx.chug();speak(words);
  tram.classList.add('pass');mood(tram,'joy',0);
  hold(3200);
  pals.forEach((p,i)=>later(()=>greet(p),350+i*260));
  later(()=>shout('再见！',50,8),500);
  later(finish,3200);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  stop.querySelectorAll('.shout').forEach(el=>el.remove());
  tram.className='';
  if(bye){
    pals.forEach(p=>{p.hidden=true});
    pose(true);
    promptLine('小火车要回家啦','和小火车挥挥手：「下次见！」','小火车要回家啦。下次见！');
  }else{
    pose();mood(tram,'joy',0);
    pals.forEach(p=>mood(p,'joy',0));
    promptLine('动物园，真好玩！','问乐心：「我们看到了谁？」','动物园，真好玩！');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'大象 · 长颈鹿 · 红毛猩猩';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点小火车：不该点它的时候，它说一句自己的话，或者把该做的事提一遍。
tap(tram,()=>{
  if(stage==='board')return ride();
  if(stage==='home')return wave();
  pop(tram.firstElementChild);
  if(at('bye'))return remark('下次见！');
  if(stage==='ride'||stage==='hello'||stage==='wave')return;
  sfx.toot();
  if(stage==='guess')return remark('看看影子，猜猜是谁。');
  mood(tram,'joy',900);
  remark(stage==='intro'?'我是小火车。嘟嘟！':stage==='pause'?'轮到你们开火车啦。':stage==='finish'?'下次再来坐小火车。':'');
},'tram');
// 小动物：还是影子的时候让人猜；认出来以后，点它，它打个招呼，说自己是谁。
pals.forEach((p,i)=>{
  p.style.setProperty('--i',i);p.style.setProperty('--deg',STOPS[i].deg+'deg');
  tap(p,()=>{
    pop(p.firstElementChild);
    if(p.classList.contains('shadow'))return remark('猜猜我是谁？');
    if(stage==='hello'||stage==='wave')return;
    greet(p);sfx.hello();
    remark('我是'+STOPS[i].name+'。');
  },'pal');
});
// 键盘：空格 = 小火车（该开车的时候）。← → 是两张图，回车是大人的按钮，都由 play.js 管。
keys.main=()=>stage==='board'||stage==='home'?tram:null;
$('scene').innerHTML=backdrop()+`<i class="sun">${sunArt}</i>`;
stop.style.setProperty('--hedge',`url("data:image/svg+xml,${encodeURIComponent(hedgeTile)}")`);
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
