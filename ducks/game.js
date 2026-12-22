// 小鸭数一数：点一只岸上的小鸭子，它跳下水，数一个数；都下水了，说「一共几只」。
// 一局三轮，小鸭子一轮比一轮多。再数一次，每轮再多一只：1·2·3 → 2·3·4 → 3·4·5。
const LEVELS=[[1,2,3],[2,3,4],[3,4,5]];
const NUM=['一','二','三','四','五'],QTY=['一只','两只','三只','四只','五只'];
// 数完以后放下屏幕，用身体再数一遍这个数：[卡片上的话（也是语音）, 给大人的话]
const ACTS=[
  ['和乐心一起伸出一根手指。','伸出一根手指，碰一碰乐心的手指：「一！」'],
  ['和乐心一起拍两下手：一、二。','握着乐心的手，拍一下数一个：「一、二」。'],
  ['和乐心一起跺三下脚：一、二、三。','跺一下数一个，数慢一点：「一、二、三」。'],
  ['和乐心一起拍四下手：一、二、三、四。','拍一下数一个，数慢一点：「一、二、三、四」。'],
  ['伸出五根手指，和乐心击个掌。','一根一根数乐心的手指：「一、二、三、四、五」，再击个掌。']
];
const REST_AFTER=LEVELS.length; // 三局都数过了，结局换成「下次见」
const area=$('activity'),app=$('app'),pond=$('pond'),mum=$('mum');
const at=name=>app.classList.contains(name);
// round 这一局的第几轮 · total 这一轮有几只 · counted 数到几了 · plays 连着数了几局
let round=0,total=0,counted=0,plays=0,ducks=[],nudgeTimer=0;

// 舞台坐标换成屏幕上的点，给水花用。
function spot([x,y]){const r=pond.getBoundingClientRect();return [r.x+x/400*r.width,r.y+y/300*r.height]}
const place=(el,[x,y])=>{el.style.setProperty('--x',x);el.style.setProperty('--y',y)};
function quack(){[0,.15].forEach(at=>tone(540,350,.11,{at,type:'sawtooth',v:.028,a:.008}))}
function steps(n){
  $('dots').innerHTML=[0,1,2].map(i=>duckHead(i<n).replace('<svg',i===n-1?'<svg class="bloom"':'<svg')).join('');
  $('dots').setAttribute('aria-label',`数完了 ${n} 轮，一共 3 轮`);
}
// 一会儿没人点：下一只还在岸上的小鸭子自己跳一跳，「点我呀」。每数一只，重新等。
function nudge(){
  clearTimeout(nudgeTimer);timers.delete(nudgeTimer);
  nudgeTimer=later(()=>{
    if(!at('play'))return;
    const next=keys.main();
    if(next&&!held()&&!document.hidden)pop(next);
    nudge();
  },4500);
}
// 换一群小鸭子。swim：开始页上已经在水里游的那三只，头上没有数。
function flock(n,swim){
  ducks.forEach(d=>d.remove());
  counted=0;
  ducks=Array.from({length:n},(_,i)=>{
    const b=document.createElement('button');
    b.className=swim?'duck swim':'duck';
    b.style.setProperty('--i',i);
    b.setAttribute('aria-label','小鸭子');
    b.innerHTML=`<span class="hop">${duckArt()}</span><span class="num" hidden></span>`;
    place(b,swim?SLOT[i]:BANK[n][i]);
    pond.append(b);
    // 同一个 key：两只手同时点两只，只数一只。
    tap(b,()=>poke(b),'duck');
    return b;
  });
}
function poke(b){
  // 已经在水里的：数过的再报一次它的数，开始页上的只打个招呼。都不打断正在说的话。
  if(b.classList.contains('swim')){
    pop(b);quack();
    const n=Number(b.dataset.n);
    remark(at('bye')?'下次见！':n?NUM[n-1]+'！':'我是小鸭子，嘎嘎！');
    return;
  }
  if(!at('play'))return;
  const n=++counted,last=n===total;
  b.dataset.n=n;b.classList.add('swim');
  b.setAttribute('aria-label',`第 ${n} 只小鸭子`);
  place(b,SLOT[n-1]);
  // 点下去的这一下就报数：一只小鸭子，一个数。
  sfx.hop();speak(NUM[n-1]+'！');
  if(!calm())b.firstElementChild.animate([{translate:'0 0'},{translate:'0 -58%',offset:.42,easing:'ease-in'},{translate:'0 0'}],{duration:620,easing:'ease-out'});
  later(()=>{
    b.querySelector('.num').innerHTML=badge(n);b.querySelector('.num').hidden=false;
    mood(b,'joy',last?0:1000);sfx.plop(n);
    const [x,y]=spot([SLOT[n-1][0],SLOT[n-1][1]+20]);
    burst(x,y,{n:6,art:drop,colors:['#fffef4','#c5ecf9','#8fd6ee'],spread:38,up:50,size:15,dur:650});
  },calm()?0:540);
  // 报的数要听得清：这一下说完再点下一只。最后一只多留一会儿，再说「一共几只」。
  hold(last?1500:720);
  if(last)later(tally,1500);else nudge();
}
// 都下水了：一共几只。再放下屏幕，用手、用脚把这个数再数一遍。
function tally(){
  const n=total,[act,cue]=ACTS[n-1];
  app.className='pause';
  promptLine(`一共${n}只小鸭子！`,cue,`一共${QTY[n-1]}小鸭子！`+act);
  $('task').innerHTML=`一共<span>${n}</span>只小鸭子！`;
  speak(words,{queue:true});
  steps(round+1);sfx.good();
  [mum,...ducks].forEach(d=>mood(d,'joy',0));
  // 从头到尾再点一遍名：一、二、三。
  ducks.slice().sort((a,b)=>a.dataset.n-b.dataset.n).forEach((d,i)=>later(()=>pop(d),300+i*190));
  area.innerHTML=`<div class="card"><div class="row" role="img" aria-label="${QTY[n-1]}小鸭子">${duckHead().repeat(n)}</div><p>${act}</p></div>
    <button class="cta" id="done">做好啦</button>`;
  tap($('done'),()=>{sfx.tap();if(++round===LEVELS[plays].length)finish();else wade()},'go');
  hold(1800,area);
}
// 新的一轮：小鸭子在岸上排好，等着被点。
function wade(){
  total=LEVELS[plays][round];
  app.className='play';area.innerHTML='';
  flock(total,false);delete mum.dataset.mood;
  steps(round);
  promptLine('有几只小鸭子？','乐心点一只，你大声数一个：「一、二、三……」',
    (round?'又有小鸭子要下水啦。':'鸭妈妈叫小鸭子下水啦。')+'岸上有几只小鸭子？乐心点一点，数一数。');
  $('task').innerHTML='有<span>几只</span>小鸭子？';
  sfx.bubble();speak(words);
  hold(900);nudge();
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();
  round=0;
  app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  flock(3,true);delete mum.dataset.mood;
  promptLine('小鸭数一数','乐心点一只小鸭子，你就大声数一个数。','和乐心一起，数数小鸭子吧！');
  $('task').innerHTML='小鸭<span>数一数</span>';
  $('sub').textContent='几只小鸭子下水啦？';
  area.innerHTML=`<button class="cta" id="start">${play}开始数</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  round=0;
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();wade();
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  if(bye)promptLine('小鸭子要回家啦','和小鸭子挥挥手：「下次见！」','小鸭子要回家啦。下次见！');
  else promptLine('小鸭子都下水啦！','和乐心击个掌，再数一数乐心的小手指。','小鸭子都下水啦！一起击个掌吧！');
  $('sub').textContent=bye?'今天数了三次，下次再来玩！':'再数一次，小鸭子会多一只哦！';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再数一次</button><button id="back">回到开始</button>`;
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

$('scene').innerHTML=backdrop()+`<div class="sun">${sunshine()}</div><div class="cloud">${cloudy}</div><div class="cloud two">${cloudy}</div><div class="grove">${grove()}</div><div class="grove two">${grove()}</div>`;
$('water').innerHTML=pondArt();
mum.innerHTML=`<span class="hop">${duckArt(true)}</span>`;
tap(mum,()=>{
  pop(mum);quack();
  // 数完了、结局里，鸭妈妈一直笑着；别的时候笑一下就好。
  mood(mum,'joy',at('pause')||at('finish')?0:900);
  remark(at('bye')?'下次见！':at('play')?'嘎嘎嘎，快下水呀！':at('intro')?'嘎嘎嘎，我是鸭妈妈！':'嘎嘎嘎，数得真棒！');
},'mum');
// 键盘：空格 = 点下一只还在岸上的小鸭子，回车 = 大人的按钮。
keys.main=()=>at('play')?ducks.find(d=>!d.classList.contains('swim')):null;
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
