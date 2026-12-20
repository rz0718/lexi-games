// 小蝌蚪找妈妈：看一看 · 问一问 · 找妈妈
// 一局：遇到两个动物（各给一条线索，小蝌蚪各长大一步）→ 小手学青蛙跳 → 两张图里找妈妈 → 抱一抱。
// 一句话只说一件事：「我是谁」「你妈妈有什么」「咦，长出腿啦」分开说，跟着画面一样一样来。
const croak=()=>[0,.24].forEach(at=>{tone(170,250,.17,{at,v:.06,type:'triangle',a:.03});tone(340,500,.17,{at,v:.018,a:.03})});
const quack=()=>[0,.2].forEach(at=>tone(560,400,.13,{at,v:.05,type:'triangle',a:.01}));
const splash=()=>{noise(700,2200,.28,{v:.1,q:.9,a:.02});tone(500,880,.09,{at:.08,v:.035})};
// 一局从这三个里出两个。call 是第三步点到它时叫出的名字。
// hi 是点到它时它先说的「我是谁」。
const friends={
  鸭妈妈:{draw:duckMom,call:'嘎嘎，这是鸭妈妈。',hi:'嘎嘎！我是鸭妈妈。',sound:quack},
  小鱼:{draw:fishy,call:'这是小鱼。',hi:'咕嘟！我是小鱼。',sound:()=>sfx.bubble()},
  乌龟:{draw:turtleArt,call:'这是乌龟。',hi:'我是乌龟，慢慢爬。',sound:()=>sfx.step()}
};
// 第几个遇到的动物说第几条线索；说完小蝌蚪长大一步。
const clues=[
  {label:'大眼睛',art:clueEyes,said:'我不是你妈妈。你妈妈有大眼睛。',title:'妈妈有大眼睛',cue:'指指乐心的眼睛：「大大的眼睛在哪儿？」'},
  {label:'四条腿',art:clueLegs,said:'我不是你妈妈。你妈妈有四条腿。',title:'妈妈有四条腿',cue:'一起数数手和脚：「一、二、三、四！」'}
];
const GREW='咦，长出腿啦！';
const turns=[['这次爸爸妈妈点：','爸爸妈妈来点一点。'],['轮到乐心啦：','轮到乐心点啦。']];
const MOM='青蛙妈妈';
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),tad=$('tad'),friend=$('friend'),app=$('app');
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
const at=name=>app.classList.contains(name);
// stage: intro · meet（等着点动物）· told（线索说完）· pause · choose · found · finish
let stage='intro',pair=[],n=0,got=0,grown=0,wins=0,lastFirst='';

// 0 只有尾巴 · 1 长出后腿 · 2 长出前腿 · 3 变成小青蛙
function grow(g){
  grown=g;
  if(g===3||!tad.querySelector('.tail'))tad.innerHTML=g===3?frog({kid:true}):tadpole();
  tad.classList.toggle('frog',g===3);
  tad.dataset.grow=g;
  tad.setAttribute('aria-label',g===3?'小青蛙':'小蝌蚪');
}
function hints(fresh=-1){
  $('clues').innerHTML=clues.map((c,i)=>`<div class="clue${i<got?' on':''}${i===fresh?' new':''}"><i>${i<got?svg(c.art):''}</i><small>${c.label}</small></div>`).join('');
  $('clues').setAttribute('aria-label',`听到${got}条线索，共${clues.length}条`);
}
function show(el){
  if(!calm())el.animate([{scale:'.6',opacity:0},{scale:'1',opacity:1}],{duration:340,easing:'cubic-bezier(.34,1.56,.64,1)'});
}
function sparkle(el,opts){
  const r=el.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.45,{n:7,spread:r.width*.55,up:r.height*.6,...opts});
}
function welcome(){
  clearLater();
  stage='intro';app.className='intro';delete app.dataset.step;
  $('home').hidden=true;$('clues').hidden=true;friend.hidden=true;tad.hidden=false;
  grow(0);delete tad.dataset.mood;
  promptLine('小蝌蚪找妈妈','大人念，乐心点。爸爸妈妈都在？一个当小蝌蚪，一个当青蛙妈妈。','小蝌蚪找妈妈！');
  $('task').innerHTML='小蝌蚪<span>找妈妈</span>';
  $('sub').textContent='一起帮小蝌蚪找到妈妈吧！';
  area.innerHTML=`<button class="cta" id="start">${play}出发啦</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();n=0;got=0;
  // 每局换一换：先遇到的那个不和上一局相同。
  pair=mix(Object.keys(friends)).slice(0,2);
  if(pair[0]===lastFirst)pair.reverse();
  lastFirst=pair[0];
  app.className='play';$('sub').textContent='';
  $('home').hidden=false;$('clues').hidden=false;tad.hidden=false;
  grow(0);delete tad.dataset.mood;hints();
  meet(true);
  // The whole line goes out in this tap.
  sfx.tap();speak(words);
}
function meet(first){
  const name=pair[n];
  stage='meet';app.dataset.step='meet';
  friend.innerHTML=friends[name].draw();friend.className='';friend.hidden=false;
  friend.setAttribute('aria-label',name);delete friend.dataset.mood;
  if(!calm()){
    friend.animate([{translate:'45% 0',opacity:0},{translate:'0 0',opacity:1}],{duration:700,easing:'cubic-bezier(.24,.84,.45,1)'});
    tad.firstElementChild.animate([{translate:'-30% 0'},{translate:'0 0'}],{duration:800,easing:'cubic-bezier(.24,.84,.45,1)'});
  }
  later(splash,first?350:150);
  promptLine('问问'+name,`${turns[n][0]}点点${name}，问「你是我妈妈吗？」`,`游呀游！${name}，你是我妈妈吗？`);
  area.innerHTML=`<div class="bubble from-tad"><b>小蝌蚪</b>${name}，你是我妈妈吗？</div>`;
  hold(first?1400:1000);
}
// 点动物：它说出一条线索；再点只是再说一遍。
function tell(){
  const name=pair[n],c=clues[n];
  pop(friend.firstElementChild);friends[name].sound();
  if(stage==='told'){remark(c.said);return}
  if(stage!=='meet')return;
  stage='told';got=n+1;
  promptLine(c.title,c.cue,friends[name].hi+c.said);
  // 先说我是谁，再说线索；腿长出来的时候再说一句。
  speak(friends[name].hi);speak(c.said,{queue:true});mood(friend,'joy',1700);
  area.innerHTML=`<div class="bubble from-friend"><b>${name}</b>${c.said}</div><button class="cta" id="next">${play}${n?'跳一跳':'接着找'}</button>`;
  tap($('next'),()=>{
    sfx.tap();
    if(n)return rest();
    n=1;meet();speak(words);
  },'go');
  hold(2600,area);
  // The words first, then the picture of them, then the new legs: one thing at a time.
  later(()=>{hints(got-1);sfx.good()},700);
  later(()=>{grow(got);mood(tad,'wow',1300);sparkle(tad);sfx.plop(got);speak(GREW,{queue:true})},1500);
}
// 轮到我们一起玩：坐着也能玩，小手当青蛙跳。等大人点「做好啦」。
function rest(){
  stage='pause';app.className='pause';delete app.dataset.step;
  friend.hidden=true;
  promptLine('轮到我们学青蛙跳！','两只小手当青蛙，在腿上「呱呱」跳，跳进大人手心。想站起来也行：蹲下跳进怀里。','小手当青蛙，呱呱跳！');
  area.innerHTML=`<div class="todo"><span>小手当青蛙</span><span>呱呱跳</span><span>跳进手心</span></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),choose,'go');
  croak();speak(words);
  hold(2600,area);
}
function choose(){
  stage='choose';app.className='play';app.dataset.step='choose';
  grow(3);show(tad);mood(tad,'joy',1500);
  const names=mix([MOM,pair[Math.random()*2|0]]);
  promptLine('妈妈在哪儿？','问乐心：「大眼睛、四条腿的是谁？」等乐心指一指。','妈妈在哪儿呀？');
  area.innerHTML=`<div class="choices">${names.map(name=>
    `<button class="choice" aria-label="${name}">${name===MOM?frog():friends[name].draw()}<span>${name===MOM?'青蛙':name}</span></button>`).join('')}</div>`;
  const cards=[...area.querySelectorAll('.choice')];
  // One shared key: two hands slapping two cards count as a single answer.
  cards.forEach((btn,i)=>tap(btn,()=>names[i]===MOM?found(btn):wrong(btn,names[i],cards),'choice'));
  croak();speak(words);
  hold(1000,area);
}
function wrong(btn,name,cards){
  // Name it, set it aside. Only the frog is left, so it lights up and is named too.
  btn.disabled=true;friends[name].sound();mood(tad,'wow',800);
  cards.find(b=>!b.disabled).classList.add('highlight');
  cueLine('一起看看亮起来的那张。');
  speak(friends[name].call+'看，亮起来的是青蛙妈妈。');
  hold(900);
}
function found(btn){
  const bye=wins+1>=REST_AFTER;
  stage='found';app.dataset.step='found';
  btn.classList.add('yes');btn.parentNode.classList.add('done');
  promptLine('找到妈妈啦！','抱一抱乐心，说「妈妈在这儿」。',
    bye?'找到妈妈啦！小青蛙要睡觉啦，下次见！':'呱呱！找到妈妈啦！');
  sparkle(btn,{n:8});sfx.good();speak(words);
  hold(2600);
  // Card first, then mum in the pond: the tap and her arrival read as cause and effect.
  later(()=>{
    friend.innerHTML=frog();friend.className='mom';friend.hidden=false;
    friend.setAttribute('aria-label',MOM);
    mood(friend,'joy',0);mood(tad,'joy',0);show(friend);croak();
  },350);
  later(finish,1900);
}
function finish(){
  const bye=++wins>=REST_AFTER;
  if(bye)wins=0;
  stage='finish';app.className=bye?'finish bye':'finish';delete app.dataset.step;
  $('home').hidden=true;$('clues').hidden=true;tad.hidden=true;
  friend.innerHTML=hug(bye);friend.className='hug';friend.hidden=false;
  friend.setAttribute('aria-label','青蛙妈妈抱着小青蛙');
  if(bye){
    delete friend.dataset.mood;
    promptLine('小青蛙要睡觉啦','和它们挥挥手：「下次见！」','小青蛙要睡觉啦，下次见！');
  }else{
    mood(friend,'joy',0);
    promptLine('找到妈妈啦！','抱一抱乐心，说「妈妈在这儿」。','找到妈妈啦！妈妈在这儿！');
  }
  $('sub').textContent=bye?'今天找了三次，下次再来玩！':'妈妈抱住了小青蛙。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再找一次</button><button id="back">回到开始</button>`;
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();
    later(cuddle,1500);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
function cuddle(){
  if(!at('finish')||at('bye'))return;
  if(!calm())friend.firstElementChild.animate([{rotate:'0deg'},{rotate:'-4deg',offset:.3},{rotate:'4deg',offset:.7},{rotate:'0deg'}],{duration:700});
  const r=friend.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.3,{n:6,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.5,up:r.height*.5,size:26,dur:1100});
}
tap(tad,()=>{
  pop(tad.firstElementChild);mood(tad,'joy',900);
  if(grown===3||stage==='pause')croak();else sfx.bubble();
  // While a question is up, it follows the tadpole's line so it is not lost.
  remark(stage==='intro'?'我是小蝌蚪。我要找妈妈！':stage==='meet'?pair[n]+'，你是我妈妈吗？':stage==='told'?'谢谢你！我接着找。':
    stage==='pause'?'呱呱，跳一跳！':stage==='choose'?'呱呱！'+words:'妈妈！');
},'tad');
tap(friend,()=>{
  if(at('bye')){pop(friend.firstElementChild);remark('下次见！');return}
  if(at('finish')){cuddle();croak();remark('妈妈在这儿！');return}
  if(stage==='found'){pop(friend.firstElementChild);croak();return}
  tell();
},'friend');
$('scene').innerHTML=`<div class="shore">${shore()}</div><div class="ripples">${ripples()}</div>
  <div class="reeds l">${reeds}</div><div class="reeds r">${reeds}</div>
  <div class="pad a">${pad(true)}</div><div class="pad b">${pad()}</div><div class="pad c">${pad()}</div>
  <div class="fly">${dragonfly}</div>`;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
$('pond').insertAdjacentHTML('beforebegin','<div id="clues" role="img" hidden></div>');
// 键盘：空格 = 点遇到的动物；找妈妈的两张图用 ← →。
keys.main=()=>stage==='meet'?friend:null;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
