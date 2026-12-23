// 小宝宝要来啦：给快要有弟弟妹妹的孩子。小兔的妈妈肚子一点一点变大 → 小宝宝出生 → 饿了喂奶、困了盖被子
// → 长大一点会坐了，一起滚球 → 两个玩具，一人一个 → 妈妈爱小宝宝，也爱小兔。
// 没有失败：选错了只说说小宝宝为什么还不行；分玩具时给哪个都对。
// 「小宝宝」只说故事里刚出生的那一个；玩游戏的孩子永远叫乐心。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// 摸一次肚子，大一圈：[标题, 说的话, 旁边那个水果的位置]
const GROW=[
  null,
  ['肚子变大啦','肚子变大啦，像一个苹果。再摸一摸。',[322,226,46,46]],
  ['又变大啦','肚子又变大啦，像一个柚子。再摸一摸。',[312,200,72,72]],
  ['好大好大','肚子好大好大，像一个大西瓜！咚咚，小宝宝动了一下！和小宝宝说，你好！',[296,170,102,102]]
];
// 照顾小宝宝。pair：[对的, 还不行的]，每一项是 [画, 字]；add 是摇篮里多了什么
const CARE=[
  {title:['小宝宝','饿','啦'],ask:'哇哇哇，小宝宝饿啦。喂什么呢？',pair:[['milk','喝奶'],['cookie','吃饼干']],
   cue:'问乐心：「小宝宝吃什么呀？」等乐心指一指。',
   no:'小宝宝还没有牙齿，吃不了饼干。',yes:'咕嘟咕嘟，小宝宝喝饱啦！谢谢乐心！',ok:'喝饱啦！',add:'milk',mood:'joy',
   after:'告诉乐心：「乐心小时候，也是这样喝奶的。」'},
  {title:['小宝宝','困','啦'],ask:'小宝宝困了，想睡觉。我们怎么做呢？',pair:[['quilt','盖被子'],['drum','敲敲鼓']],
   cue:'轻轻地问乐心：「小宝宝想睡觉，怎么办？」',
   no:'敲鼓太响啦，小宝宝睡不着。',yes:'盖上小被子，轻轻拍一拍。小宝宝睡着啦。',ok:'睡着啦',add:'quilt',mood:'sleep',
   after:'和乐心一起竖起手指，小声说：「嘘，轻轻的。」'}
];
const ROLLS=['骨碌碌，球滚过去啦！','小宝宝笑啦，再滚一次！','咯咯咯，一起玩，真开心！'];
const TOYS=[['duck','小鸭子'],['car','小汽车']];
const STEPS=5; // 肚子变大 · 喂奶 · 睡觉 · 滚球 · 分玩具
// state：idle 不在玩 · belly 等着摸肚子 · care 等着选怎么照顾 · roll 等着滚球 · share 等着分玩具
//   · love 等着点妈妈 · busy 正在演，点了也不往下走
let state='idle',turn=0,plays=0,size=0,rolls=0,good=0,care=0,opts=[],sib='妹妹';
let mum=null,bunny=null,baby=null,ball=null,like=null;

const put=(el,[x,y,w,h])=>{el.style.left=x/4+'%';el.style.top=y/3+'%';el.style.width=w/4+'%';el.style.height=h/3+'%'};
function whenQuiet(min,then,max=12000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function steps(){
  $('dots').innerHTML=Array.from({length:STEPS},(_,i)=>i===turn-1?heartDot(true).replace('<svg','<svg class="bloom"'):heartDot(i<turn)).join('');
  $('dots').setAttribute('aria-label',`做好了 ${turn} 件，一共 ${STEPS} 件`);
}
sfx.thump=()=>[0,.24].forEach(at=>tone(150,85,.16,{at,v:.13,a:.008}));
sfx.fuss=()=>[0,.42,.84].forEach(at=>tone(620,430,.34,{at,v:.032,type:'triangle',a:.05,h:.08}));
sfx.roll=()=>noise(320,520,.75,{v:.13,q:2,a:.1,h:.3});
sfx.giggle=()=>[0,.13,.26,.39].forEach((at,i)=>tone(780+i%2*130,980,.09,{at,v:.036}));

function add(cls,box,html,label){
  const el=document.createElement(label?'button':'div');
  el.className=cls;if(label)el.setAttribute('aria-label',label);
  el.innerHTML=html;put(el,box);stage.append(el);return el;
}
const clearStage=()=>{stage.innerHTML='';opts=[];mum=bunny=baby=ball=like=null};
// 每个角色都能点：轮到它的时候往下走，平时打个招呼
function addBunny(box){
  bunny=add('who',box,critterArt('rabbit'),'小兔');
  tap(bunny,()=>{pop(bunny);mood(bunny,'joy');sfx.tap();remark('我是小兔。')},'bunny');
}
function addMum(box,o){
  mum=add('who mama',box,mamaArt(o),'兔妈妈');
  tap(mum,()=>{
    if(state==='belly')return touch();
    if(state==='love')return cuddleAll();
    pop(mum);mood(mum,'joy');sfx.tap();remark('我是兔妈妈。');
  },'mum');
}
function addBaby(cls,box,html){
  baby=add('who '+cls,box,html,'小宝宝');
  tap(baby,()=>{pop(baby);sfx.tap();remark('小宝宝，你好！')},'baby');
}
function hearts(el,n=8){
  const r=el.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.5,{n,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.7,up:r.height*.45,size:24});
}
// 两张选项卡：[画, 字]
function cards(list,pick){
  opts.forEach(o=>o.remove());
  opts=list.map(([art,text],i)=>{
    const b=add('opt',[i?214:46,188,140,108],`<i>${ART[art]}</i><span>${text}</span>`,text);
    b.dataset.key=i?'→':'←';
    // 同一个 key：两只手同时点两张，只算一张
    tap(b,()=>pick(i),'opt');
    return b;
  });
}
const picked=i=>opts.forEach((o,n)=>{o.disabled=true;o.classList.remove('hint');o.classList.toggle('picked',n===i)});

/* ---------- 妈妈的肚子变大啦 ---------- */
function belly(){
  state='belly';size=0;app.className='play';area.innerHTML='';clearStage();
  addBunny([8,126,114,148]);
  addMum([97,0,212,276],{size:0});mum.classList.add('hint');
  promptLine('摸摸妈妈的肚子','请乐心轻轻点一点兔妈妈的肚子：「里面有一个小宝宝哦。」','兔妈妈的肚子里，有一个小宝宝。轻轻摸一摸。');
  $('task').innerHTML='摸摸妈妈的<span>肚子</span>';
  steps();speak(words);hold(900);
}
function touch(){
  if(size===3)return hello();
  const [title,line,box]=GROW[++size],last=size===3;
  setBelly(mum,size);
  mum.classList.remove('hint');mood(mum,'joy',1600);
  like?.remove();like=add('like',box,LIKE[size]);
  sfx.plop(3-size);
  promptLine(title,['','用手比一比：「有苹果这么大！」再请乐心摸一摸。','两只手比大一点：「有柚子这么大！」再请乐心摸一摸。',
    '小宝宝在肚子里动一动。请乐心对着肚子说：「小宝宝，你好！」'][size],line);
  speak(words);
  if(last){mum.classList.add('big');later(()=>{sfx.thump();mood(bunny,'wow',1800)},1500)}
  holdVoice(1300,null,()=>mum?.classList.add('hint'));
}
function hello(){
  state='busy';turn=1;
  mum.classList.remove('hint');mood(mum,'joy',0);mood(bunny,'joy',0);
  promptLine('小宝宝，你好！','再等一等，小宝宝就要出来啦。','小宝宝，你好！');
  speak(words);sfx.thump();steps();hearts(mum);
  hold(12000);
  whenQuiet(1800,()=>later(born,700));
}
function born(){
  state='busy';sib=Math.random()<.5?'弟弟':'妹妹';
  clearStage();
  addBunny([14,30,118,153]);addMum([134,4,138,179]);
  addBaby('cradle',[256,62,134,124],cradleArt());
  mood(mum,'joy',0);mood(bunny,'joy',0);
  promptLine(`小兔有${sib}啦！`,'小声和乐心说：「小宝宝好小呀，我们要轻轻的。」',`小宝宝出生啦！小兔有${sib}啦！`);
  $('task').innerHTML=`小兔有<span>${sib}</span>啦！`;
  speak(words);sfx.good();hearts(baby);
  hold(12000);
  whenQuiet(2600,()=>later(()=>nurse(0),1300));
}

/* ---------- 照顾小宝宝 ---------- */
function nurse(i){
  const c=CARE[care=i];
  state='care';
  baby.innerHTML=cradleArt();mood(baby,'sad',0);
  [mum,bunny].forEach(el=>mood(el,'wow',1500));
  good=Math.random()<.5?0:1;
  cards(good?[c.pair[1],c.pair[0]]:c.pair,tend);
  promptLine(c.title.join(''),c.cue,c.ask);
  $('task').innerHTML=`${c.title[0]}<span>${c.title[1]}</span>${c.title[2]}`;
  i?sfx.yawn():sfx.fuss();speak(words);hold(900);
}
function tend(i){
  if(state!=='care')return;
  const c=CARE[care];
  if(i!==good){
    opts[i].disabled=true;opts[good].classList.add('hint');sfx.tap();
    cueLine('不算错。告诉乐心：「小宝宝还小，等长大了就可以。」');
    speak(c.no);
    return;
  }
  state='busy';turn++;picked(i);
  baby.innerHTML=cradleArt(c.add);mood(baby,c.mood,0);
  [mum,bunny].forEach(el=>mood(el,'joy',0));
  steps();care?later(sfx.snore,900):sfx.gulp();
  if(!care)hearts(baby);
  promptLine(c.ok,c.after,c.yes);speak(words);
  hold(12000);
  whenQuiet(2800,()=>later(()=>care?grown():nurse(1),1400));
}

/* ---------- 长大一点，一起玩 ---------- */
const HERE=[118,184,78,78],THERE=[194,184,78,78];
function grown(){
  state='roll';rolls=0;clearStage();
  addBunny([4,48,158,205]);
  addBaby('sit',[258,114,136,147],sitArt());
  ball=add('ball hint',HERE,ART.ball,'球');
  tap(ball,roll,'ball');
  mood(baby,'joy',1800);
  promptLine('一起滚球','请乐心点点球，把它滚给小宝宝：「给你！」','小宝宝长大一点，会坐啦！点点球，一起玩吧。');
  $('task').innerHTML='一起<span>滚球</span>';
  speak(words);sfx.giggle();hold(900);
}
function moveBall(box,deg){
  put(ball,box);sfx.roll();
  if(!calm())ball.firstElementChild.animate([{transform:'none'},{transform:`rotate(${deg}deg)`}],{duration:620,easing:'ease-out'});
}
function roll(){
  if(state!=='roll')return;
  state='busy';
  const last=++rolls===ROLLS.length;
  ball.classList.remove('hint');moveBall(THERE,360);
  mood(bunny,'joy',0);later(()=>{mood(baby,'joy',0);sfx.giggle()},600);
  speak(words=ROLLS[rolls-1]);
  hold(12000);
  if(last){
    turn=4;steps();hearts(baby);
    cueLine('和乐心说：「小宝宝最喜欢和你一起玩。」');
    whenQuiet(2200,()=>later(share,1200));
    return;
  }
  whenQuiet(1500,()=>{
    moveBall(HERE,-360);speak(words='滚回来啦！');
    whenQuiet(1000,()=>{state='roll';hold(0);ball.classList.add('hint')});
  });
}

/* ---------- 两个玩具，一人一个 ---------- */
function share(){
  state='share';clearStage();
  addBunny([42,6,136,177]);addBaby('sit',[224,42,130,141],sitArt());
  cards(TOYS,give);
  promptLine('给小宝宝哪一个？','给哪个都好，听乐心的：「小鸭子，还是小汽车？」','小兔有两个玩具。给小宝宝哪一个呢？');
  $('task').innerHTML='<span>给</span>小宝宝哪一个？';
  speak(words);hold(900);
}
function give(i){
  if(state!=='share')return;
  state='busy';turn=5;
  const [mine,yours]=[TOYS[1-i],TOYS[i]];
  opts.forEach(o=>o.remove());opts=[];
  put(bunny,[8,54,156,203]);put(baby,[222,112,138,149]);
  add('toy',[326,194,70,70],ART[yours[0]]);add('toy',[132,194,70,70],ART[mine[0]]);
  [bunny,baby].forEach(el=>mood(el,'joy',0));
  steps();sfx.good();later(sfx.giggle,700);
  promptLine('一人一个','夸夸乐心：「你会分享啦！」',`小宝宝玩${yours[1]}，小兔玩${mine[1]}。一人一个，一起玩！`);
  $('task').innerHTML='<span>一人一个</span>';
  speak(words);
  hold(12000);
  whenQuiet(3000,()=>later(love,1400));
}

/* ---------- 妈妈的爱一样多 ---------- */
function love(){
  state='love';clearStage();
  addMum([106,0,188,244]);mum.classList.add('hint');
  addBunny([2,112,114,148]);addBaby('sit',[276,132,118,127],sitArt());
  promptLine('妈妈抱一抱','请乐心点点兔妈妈，让妈妈抱抱两个孩子。','兔妈妈来啦。点点妈妈，抱一抱。');
  $('task').innerHTML='妈妈<span>抱一抱</span>';
  speak(words);hold(900);
}
function cuddleAll(){
  state='busy';
  mum.classList.remove('hint');
  put(bunny,[50,112,114,148]);put(baby,[228,132,118,127]);
  [mum,bunny,baby].forEach(el=>mood(el,'joy',0));
  sfx.good();hearts(mum,12);
  promptLine('妈妈爱你们','抱紧乐心，说：「有了小宝宝，妈妈也一样爱你。」','妈妈爱小宝宝，也爱小兔，一样多！');
  speak(words);
  hold(12000);
  whenQuiet(3000,()=>later(pause,1700));
}

/* ---------- 一局的流程 ---------- */
function family(face,born){
  clearStage();
  addBunny([born?14:42,born?112:104,born?122:134,born?159:174]);
  addMum([born?106:160,0,born?188:214,born?244:278],{size:born?-1:3});
  if(born)addBaby('sit',[272,134,118,127],sitArt());else mum.classList.add('big');
  [bunny,mum,baby].forEach(el=>el&&mood(el,face,0));
}
function welcome(){
  clearLater();
  state='idle';turn=0;app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  family('idle',false);
  promptLine('小宝宝要来啦','陪小兔等小宝宝出生，再一起照顾它、和它玩、和它分享。','小宝宝要来啦！兔妈妈的肚子里，有一个小宝宝。');
  $('task').innerHTML='小宝宝<span>要来啦</span>';
  $('sub').textContent='肚子变大了，里面是谁呀？';
  area.innerHTML=`<button class="cta" id="start">${play}去看看</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  turn=0;
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();belly();
}
// 放下屏幕：摸摸妈妈的肚子，抱抱妈妈。要不要说自己家的事、什么时候说，留给大人。
function pause(){
  state='idle';app.className='pause';clearStage();
  add('duo',[60,0,280,243],cuddle());
  promptLine('轮到我们啦！','想告诉乐心的时候，可以说：「妈妈的肚子也会慢慢变大，里面是你的弟弟妹妹。」','轮到我们啦！轻轻摸一摸妈妈的肚子。再抱一抱妈妈！');
  speak(words);
  area.innerHTML='<div class="card"><p><b>轻轻</b>摸摸妈妈的肚子，<br>再<b>抱一抱</b>妈妈。</p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();finish()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  family('joy',true);
  if(bye)promptLine('小宝宝要睡觉啦','和小兔一家挥挥手：「下次见！」','小宝宝要睡觉啦。下次见！');
  else promptLine('一起玩，一起分享！','问问乐心：「你想和小宝宝玩什么呀？」','一起玩，一起分享！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'小兔有小宝宝做伴啦。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：空格摸肚子、滚球、抱一抱；← → 选左边、右边那张卡
keys.main=()=>state==='belly'||state==='love'?mum:state==='roll'?ball:null;
keys.left=()=>state==='care'||state==='share'?opts[0]:null;
keys.right=()=>state==='care'||state==='share'?opts[1]:null;
$('scene').innerHTML=room('#fff0d6','#ffe8c4','#e8c49a','#d3a270');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
