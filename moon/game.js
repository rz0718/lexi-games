// 一局：挂一挂（点三只猴子）→ 捞一捞（点水里的月亮两次）→ 一起抬头找 → 抬头看（点天上的月亮）。
// step：1 挂 · 2 捞 · 3 找 · 4 找到了，等结局。
// 两岁玩的是三件简单的事：一只、两只、三只；不见了、又出来了；上面、下面。
// 「水里的是影子」顺带说一句就好，不当成要懂的道理。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const COUNT=['一只','两只','三只'];
const app=$('app'),stage=$('stage'),area=$('activity'),moon=$('moon'),wmoon=$('wmoon'),chain=$('chain');
const monkeys=[...stage.querySelectorAll('.monkey')];
const at=name=>app.classList.contains(name);
let step=0,hung=[],scoops=0,plays=0;

/* ---------- 这个游戏自己的音效：都不比共用的响 ---------- */
const chirp=()=>[0,.12].forEach((t,i)=>tone(900+i*120,1500+i*200,.09,{at:t,v:.04}));
const swing=()=>{noise(500,1500,.32,{v:.08,q:1.2,a:.09});tone(520,300,.26,{v:.04,a:.03})};
const splash=()=>{noise(700,2400,.38,{v:.12,q:.9,a:.01,h:.05});tone(300,150,.2,{v:.06});later(sfx.bubble,260)};
const shine=()=>[784,1047,1319,1568].forEach((f,i)=>tone(f,f,.5,{at:i*.11,v:.035,a:.02,h:.05}));

/* ---------- 小动作 ---------- */
// sleep=true 时换成闭眼的脸（告别结局）。
function dress(sleep){
  monkeys.forEach(m=>{m.innerHTML=monkeySit(sleep)+monkeyHang();delete m.dataset.mood;clearTimeout(m._mood)});
  moon.innerHTML=moonFace(sleep);delete moon.dataset.mood;clearTimeout(moon._mood);
}
// 先记下原来在哪儿，换好位置，再从原处滑过去。
function move(el,change){
  const a=el.getBoundingClientRect();
  change();
  if(calm())return;
  const b=el.getBoundingClientRect();
  el.animate([{transformOrigin:'0 0',transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(${a.width/b.width},${a.height/b.height})`},
    {transformOrigin:'0 0',transform:'none'}],{duration:650,easing:'cubic-bezier(.3,1.25,.5,1)'});
}
// 水波一圈一圈荡开；减少动态效果时，只亮一下。
function rings(){
  pop(wmoon);
  wmoon.classList.remove('rip');void wmoon.offsetWidth;wmoon.classList.add('rip');
}
function cheer(){
  monkeys.forEach((m,i)=>{
    mood(m,'joy',0);
    if(!calm())m.animate([{translate:'0 0'},{translate:'0 -9%'},{translate:'0 0'},{translate:'0 -9%'},{translate:'0 0'}],{duration:900,delay:i*90});
  });
  [0,.3,.6].forEach(t=>later(sfx.clap,t*1000));
}
function reset(){
  clearLater();
  monkeys.forEach(m=>{
    m.getAnimations().forEach(a=>a.cancel());
    m.classList.remove('hung');m.disabled=false;stage.insertBefore(m,chain);
  });
  hung=[];scoops=0;step=0;
  wmoon.className='';wmoon.disabled=false;moon.className='';
  delete stage.dataset.step;
  dress(false);
}

/* ---------- 流程 ---------- */
function welcome(){
  reset();
  app.className='intro';$('home').hidden=true;
  promptLine('猴子捞月','大人念，乐心点。慢慢来，点哪儿都没关系。','水里有个月亮！');
  $('task').innerHTML='猴子<span>捞月</span>';
  area.innerHTML=`<p class="sub">水里有个月亮，一起捞一捞！</p><button class="cta" id="start">${play}捞月亮</button>`;
  tap($('start'),start,'go');
}
function start(){
  reset();
  app.className='play';$('home').hidden=false;area.innerHTML='';
  step=1;stage.dataset.step=1;
  promptLine('请小猴子挂下来','这次爸爸妈妈点，下一只请乐心点。','点点小猴子，挂下来！');
  // The whole line goes out in this tap.
  sfx.tap();speak('水里有个月亮！'+words);
  hold(1200);
}
function hang(m){
  const n=hung.push(m);
  move(m,()=>{m.style.setProperty('--i',n-1);m.classList.add('hung');m.disabled=true;chain.append(m)});
  swing();later(chirp,300);mood(m,'joy',0); // 倒着的脸，笑开了才看得出是高兴
  if(n<3){
    promptLine(COUNT[n-1]+'！再点一只',n===1?'轮到乐心啦，请乐心点一只。':'最后一只，握着乐心的手一起点。',
      COUNT[n-1]+'！'+(n===1?'轮到乐心。':'一起点。'));
    speak(words);hold(950);
    return;
  }
  // 数到三以后停一停，再请大家去捞：下一步的话也在这一下点击里说出去。
  // 换场锁和「捞一捞」同时结束：题目一出来就能点。
  promptLine('三只！连成一串啦','一起数一数：「一只、两只、三只！」','三只！捞一捞月亮！');
  speak(words);later(sfx.good,350);hold(2300);
  later(reach,2300);
}
function reach(){
  step=2;stage.dataset.step=2;
  promptLine('捞一捞水里的月亮','这次爸爸妈妈捞，下一次请乐心捞。','点一点水里的月亮，捞一捞。');
}
// 捞两次：大人一次，乐心一次。每次月亮都碎掉，水面平了又回来。
function scoop(){
  const second=++scoops===2;
  const low=hung[2],d=low.offsetHeight*.13;
  if(!calm())chain.animate([{translate:'0 0'},{translate:`0 ${d}px`,offset:.35},{translate:'0 0'}],{duration:700});
  hung.forEach(m=>mood(m,'wow',0));later(()=>hung.forEach(m=>mood(m,'joy',0)),2400);
  rings();splash();wmoon.classList.add('broken');
  const r=wmoon.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.3,{n:6,colors:['#dfe8ff','#fff','#b9c9ff'],spread:r.width*.5,up:r.height*.8,size:14,dur:700});
  promptLine(second?'咦，又不见啦！':'咦，月亮不见啦！','和乐心一起说：「咦？月亮呢？」',
    second?'咦，又不见啦！月亮在哪里呀？':'咦，月亮不见啦！');
  speak(words);
  // 第一次：水面一平、月亮一出来，就轮到乐心，马上能点（换场锁同时结束）。
  hold(second?3300:2500);
  later(()=>{
    wmoon.classList.remove('broken');sfx.bubble();
    if(!second){
      promptLine('月亮又出来啦！','轮到乐心啦，请乐心捞一捞。','又出来啦！轮到乐心捞。');
      speak(words);
    }
  },2500);
  if(second)later(rest,3300);
}
// 轮到我们一起玩：抬头指一指，等大人点「做好啦」。
function rest(){
  app.className='pause';
  promptLine('一起抬头找一找','指一指上面：「月亮在上面！」再指一指下面。白天就找一找灯。','一起抬头找一找！');
  area.innerHTML=`<div class="card"><div class="pic">${lookUp}</div><div class="say"><h2>一起抬头找一找</h2>
    <p>月亮在上面！指一指。<br>白天就找一找灯。</p><button class="cta" id="done">做好啦</button></div></div>`;
  tap($('done'),find,'go');
  hold(2200,area);
}
function find(){
  app.className='play';area.innerHTML='';
  step=3;stage.dataset.step=3;
  promptLine('月亮在哪儿？','让乐心自己点。点哪个都可以。','月亮在哪里？');
  sfx.tap();speak(words);
  hold(900);
}
// 点到水里的：叫出它的名字，放到一边，天上的那个亮起来。
function shadow(){
  rings();sfx.bubble();
  wmoon.classList.add('aside');wmoon.disabled=true;moon.classList.add('highlight');
  promptLine('水里的，在下面','指一指下面，再指一指上面：「上面的亮啦！」','这是水里的，在下面。看，上面的亮啦！');
  speak(words);hold(900);
}
function found(){
  const bye=plays+1>=REST_AFTER;
  step=4;stage.dataset.step=4;
  moon.classList.remove('highlight');moon.classList.add('lit');mood(moon,'joy',0);
  const r=moon.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height/2,{n:10,colors:['#fff3a8','#ffd75a','#fff'],spread:r.width*.9,up:r.height*.7});
  promptLine('月亮在上面！','和乐心一起指一指上面：「月亮在上面！」',
    bye?'月亮在上面！小猴子要睡觉啦。下次见！':'月亮在上面！');
  shine();speak(words);
  hold(2700);
  // 猴子们爬回树枝，拍拍手，再出结局。
  later(()=>hung.forEach((m,i)=>later(()=>move(m,()=>{m.classList.remove('hung');m.disabled=false;stage.insertBefore(m,chain)}),i*130)),450);
  later(cheer,1250);
  later(finish,2300);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  hung=[];
  wmoon.classList.remove('aside');wmoon.disabled=false;
  app.className=bye?'finish bye':'finish';$('home').hidden=true;
  if(bye){
    dress(true);moon.classList.remove('lit');
    promptLine('小猴子要睡觉啦','和小猴子挥挥手：「晚安，下次见！」','小猴子要睡觉啦。下次见！');
  }else promptLine('月亮在上面！','指一指上面：「月亮在上面！」再指指下面：「水里也有一个。」','月亮在上面！');
  area.innerHTML=bye?'<p class="sub">今天捞了三次，下次再来玩！</p><button id="back">大人：再玩一次</button>'
    :`<p class="sub">小猴子们拍拍手！</p><button class="cta" id="again">${replay}再捞一次</button><button id="back">回到开始</button>`;
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti(14);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}

/* ---------- 画面上能点的三样东西 ---------- */
monkeys.forEach(m=>tap(m,()=>{
  if(at('play')&&step===1)return hang(m);
  // 别的时候点它：打个招呼，题目不丢。
  pop(m);chirp();
  if(at('bye'))return remark('晚安，下次见！');
  mood(m,'joy',900);
  if(at('finish')){sfx.clap();remark('耶！月亮在上面！')}
  else remark('吱吱，我是小猴子。'+(at('play')?words:''));
}));
tap(moon,()=>{
  if(at('play')&&step===3)return found();
  pop(moon);sfx.tap();
  if(at('bye'))return remark('晚安，下次见！');
  mood(moon,'joy',900);
  remark(at('finish')?'月亮在上面！':'我是月亮，在上面。'+(at('play')?words:''));
});
tap(wmoon,()=>{
  if(at('play')&&step===2)return scoop();
  if(at('play')&&step===3)return shadow();
  rings();sfx.bubble();
  remark(at('play')?'小猴子还够不着。'+words:'水里也有一个月亮，在下面。');
});
// 键盘：空格 = 这一步要点的那个（下一只猴子 · 水里的月亮 · 天上的月亮）。
keys.main=()=>!at('play')?null:step===1?monkeys.find(m=>!m.disabled):step===2?wmoon:step===3?moon:null;
$('scene').innerHTML=sky();
stage.insertAdjacentHTML('afterbegin',`<div class="hills">${hills()}</div><div class="tree">${tree()}</div>
  <div class="pond">${ripples()}</div><div class="bank">${bank()}</div><div class="reeds">${reeds()}</div>`);
wmoon.innerHTML=moonShadow();
setup('Lexi 的故事乐园',moonIcon,welcome);
welcome();
