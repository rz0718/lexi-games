// 看大熊猫：叫醒睡觉的大熊猫（大人叫一声，宝宝叫一声）→ 喂三根竹子（一起「咔嚓咔嚓」）
// → 放下屏幕，学大熊猫滚一滚 → 大熊猫藏到竹丛后面，只露出黑耳朵，宝宝来找。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),den=$('den'),panda=$('panda'),shoot=$('shoot'),bushes=[$('left'),$('right')];
const at=name=>app.classList.contains(name);
// 位置都是占 #den 的百分比：竹子在哪儿、大熊猫的手在哪儿、嘴在哪儿。
const SHOOT=[84,60],PAWS=[36,66],MOUTH=[36,30];
// 喂了第 n 根以后：[标题, 给大人的提示, 语音, 轮到谁, 牌子上的字]
const bites=[
  ['一根！','轮到宝宝啦！请宝宝点竹子，一起说「咔嚓、咔嚓！」','咔嚓咔嚓！一根！轮到宝宝喂。','baby','轮到宝宝啦'],
  ['两根！','最后一根，握着宝宝的手一起点：「咔嚓、咔嚓！」','咔嚓咔嚓！两根！一起喂。','both','一起喂'],
  ['三根！吃饱啦','数到三啦！摸摸宝宝的小肚子：「吃饱啦！」','咔嚓咔嚓！三根！吃饱啦！','both','吃饱啦']
];
// stage: intro · wake 大熊猫睡着 · woke 醒了 · feed 喂竹子 · full 吃饱了 · pause · find 藏起来了 · found 找到了 · finish
let stage='intro',calls=0,fed=0,plays=0,spot=0;

// 音效：比语音轻。大熊猫的叫声是软软的一声「咩」，不是吼。
sfx.coo=()=>{tone(520,680,.15,{v:.045,a:.03});tone(680,560,.2,{at:.15,v:.04,a:.02})};
sfx.munch=()=>[0,.13,.26,.39].forEach(at=>noise(2100,1300,.06,{at,v:.09,q:1.4,a:.004}));
sfx.rustle=()=>noise(2800,1000,.4,{v:.09,q:.7,a:.06,h:.1});

function setStage(name){stage=name;app.dataset.stage=name}
// sit 坐着 · eat 抱着竹子 · sleep 趴着睡
function pose(kind){
  clearTimeout(panda._mood);delete panda.dataset.mood;
  panda.dataset.pose=kind;panda.className='';panda.innerHTML=pandaArt(kind);
}
function hop(who,up=10,ms=480,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  who.firstElementChild.animate(frames,{duration:ms});
}
function sway(who,deg=6,ms=620){
  if(calm())return pop(who);
  who.firstElementChild.animate([{rotate:'0deg'},{rotate:`-${deg}deg`},{rotate:`${deg}deg`},{rotate:`-${deg*.6}deg`},{rotate:'0deg'}],{duration:ms,easing:'ease-in-out'});
}
const pct=([x,y])=>({left:x+'%',top:y+'%'});
// 舞台里的一个点在屏幕上的位置，给星星和爱心用。
function point([x,y]){const r=den.getBoundingClientRect();return [r.x+r.width*x/100,r.y+r.height*y/100]}
function clearDen(){
  den.querySelectorAll('.crunch,.snack').forEach(el=>el.remove());
  shoot.hidden=true;shoot.className='';
  bushes.forEach(b=>{b.hidden=true;b.disabled=false;b.className='bush';b.innerHTML='';clearTimeout(b._mood);delete b.dataset.mood});
  panda.hidden=false;
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
function dots(){
  $('dots').innerHTML=bites.map((_,i)=>stalkIcon(i<fed,i===fed-1)).join('');
  $('dots').setAttribute('aria-label',`喂了${fed}根，共3根`);
}
function welcome(){
  clearLater();clearDen();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  pose('eat');
  promptLine('看大熊猫','还记得河川动物园的大熊猫吗？问宝宝：「大熊猫是什么颜色的？」','我们去看大熊猫吧！');
  $('task').innerHTML='看<span>大熊猫</span>';
  $('sub').textContent='叫一叫 · 喂竹子 · 找一找';
  area.innerHTML=`<button class="cta" id="start">${play}去看看</button>`;
  tap($('start'),start,'go');
}
// 第一步：大熊猫在睡觉。大人先叫一声，宝宝再叫一声。
function start(){
  clearLater();clearDen();calls=0;fed=0;
  app.className='play';setStage('wake');
  $('sub').textContent='';$('home').hidden=false;
  pose('sleep');
  promptLine('嘘，大熊猫在睡觉','爸爸妈妈先点大熊猫，轻轻说「大熊猫，起床啦」。','嘘，大熊猫在睡觉。爸爸妈妈先叫一叫。');
  area.innerHTML=turn('grown','爸爸妈妈先叫');
  sfx.tap();speak(words);
  hold(1100,area);
}
function call(){
  if(stage!=='wake')return;
  if(++calls===1){
    // 第一声：翻个身，还没醒
    sway(panda);sfx.yawn();
    promptLine('动了一下！','轮到宝宝啦！请宝宝点大熊猫，一起说「起床啦！」','大熊猫，起床啦！动了一下。轮到宝宝叫。');
    $('turn').outerHTML=turn('baby','轮到宝宝啦');
    speak(words);
    hold(1500,area);
    return;
  }
  setStage('woke');
  pose('sit');mood(panda,'wow',0);hop(panda,5,460);
  promptLine('大熊猫醒啦！','和宝宝一起伸个懒腰：「早上好！」','大熊猫醒啦！早上好！');
  area.innerHTML='';
  sfx.good();speak(words);
  hold(2600);
  later(()=>{mood(panda,'joy',0);sfx.coo()},800);
  later(feed,2600);
}
// 第二步：喂三根竹子。第一根大人喂，第二根宝宝喂，第三根一起喂。
function feed(){
  setStage('feed');fed=0;
  clearTimeout(panda._mood);delete panda.dataset.mood;
  shoot.hidden=false;sprout();
  promptLine('大熊猫饿了','这根爸爸妈妈喂。点竹子，一起说「咔嚓、咔嚓！」','大熊猫饿了。点点竹子，喂给它。');
  area.innerHTML='<div id="dots" class="steps" role="img"></div>'+turn('grown','爸爸妈妈喂');
  dots();sfx.bubble();speak(words,{queue:true});
  hold(900,area);
}
function sprout(){
  shoot.className='';
  if(!calm())shoot.firstElementChild.animate([{scale:'.3',opacity:0},{scale:'1',opacity:1}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'});
}
function give(){
  if(stage!=='feed')return;
  const n=++fed,last=n===bites.length;
  const [title,cue,voice,kind,label]=bites[n-1];
  if(last)setStage('full');
  promptLine(title,cue,voice);
  sfx.tap();speak(words);
  hold(last?3300:1700);
  // 竹子画个弧线飞到大熊猫手里
  shoot.className='gone';
  if(!calm()){
    const f=document.createElement('i'),a=pct(SHOOT),b=pct(PAWS);
    f.className='snack';f.innerHTML=shootArt();den.append(f);
    f.animate({left:[a.left,b.left],rotate:['0deg','-50deg'],scale:['1','.8']},{duration:480,fill:'forwards'});
    f.animate([{top:a.top,easing:'ease-out'},{top:'24%',easing:'ease-in'},{top:b.top}],{duration:480,fill:'forwards'});
    later(()=>f.remove(),500);
  }
  later(()=>{
    pose('eat');mood(panda,'joy',0);panda.className='munch';
    sfx.munch();crunch();dots();
    $('turn').outerHTML=turn(kind,label);
    const [x,y]=point(MOUTH);
    burst(x,y,{n:6,colors:['#8ed868','#fffef4','#ffc93c'],spread:70,up:70,size:20});
  },500);
  if(!last){later(sprout,1300);return}
  later(()=>{shoot.hidden=true;sfx.good();hop(panda,4,520,2)},1600);
  later(pause,3300);
}
// 「咔嚓！」从大熊猫嘴边冒出来：大人和宝宝跟着一起说。
function crunch(){
  const b=document.createElement('b');
  b.className='crunch';b.textContent='咔嚓！';
  den.append(b);later(()=>b.remove(),1100);
}
// 轮到我们学大熊猫：大人抱着宝宝左右摇一摇。坐着就能玩，不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  shoot.hidden=true;pose('sit');mood(panda,'joy',0);
  promptLine('轮到我们学大熊猫！','大人抱着宝宝，左右摇一摇，像大熊猫打滚：「骨碌碌！」','轮到我们啦！学大熊猫，滚一滚。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${rolly}</i><p><span>抱着宝宝摇一摇，</span><span>学大熊猫滚一滚。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),hide,'go');
  hold(1200,area);
}
// 第三步：大熊猫藏到一丛竹子后面，只露出黑黑的耳朵。左边还是右边，每次不一定。
function hide(){
  app.className='play';setStage('find');
  spot=Math.random()<.5?0:1;
  panda.hidden=true;
  bushes.forEach((b,i)=>{b.hidden=false;b.disabled=false;b.className='bush';b.innerHTML=bushArt(i===spot)});
  promptLine('大熊猫藏在哪儿？','轮到宝宝啦！请宝宝找一找：「黑黑的耳朵在哪儿？」','大熊猫藏起来啦！在哪儿呢？');
  area.innerHTML=turn('baby','宝宝找一找');
  sfx.rustle();speak(words);
  hold(1100,area);
  // 竹丛先站好，耳朵再冒出来：动的那一下把眼睛引过去
  later(()=>bushes[spot].classList.add('has'),450);
}
function seek(i){
  if(stage!=='find')return;
  const b=bushes[i];
  if(i!==spot){
    // 没有「错」：叶子沙沙响，这丛退到一边，有耳朵的那丛亮起来
    b.disabled=true;b.classList.add('empty');bushes[spot].classList.add('has','hint');
    sway(b,4,520);sfx.rustle();
    cueLine('这边只有竹子。指一指另一边：「看，黑黑的耳朵！」');
    speak('这里只有竹子。看看那边！');
    return;
  }
  const bye=plays+1>=REST_AFTER;
  setStage('found');
  b.classList.remove('hint');b.classList.add('has','found');mood(b,'joy',0);
  promptLine('找到啦！','抱一抱宝宝：「找到你啦！」','找到啦！'+(bye?'大熊猫要睡觉啦。下次见！':'大熊猫，真可爱！'));
  area.innerHTML='';
  sfx.good();speak(words);
  hold(2800);
  later(()=>{
    const r=b.getBoundingClientRect();
    sfx.coo();burst(r.x+r.width/2,r.y+r.height*.3,{n:7,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.6,up:r.height*.6,size:26});
  },520);
  later(finish,2800);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  clearDen();
  if(bye){
    pose('sleep');
    promptLine('大熊猫要睡觉啦','和大熊猫挥挥手：「下次见！」','大熊猫要睡觉啦。下次见！');
  }else{
    pose('eat');mood(panda,'joy',0);
    promptLine('大熊猫，真可爱！','抱一抱宝宝，说「你是我的小熊猫」。','大熊猫，真可爱！');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'黑黑的耳朵，白白的肚子。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点大熊猫：不该点它的时候，它说一句自己的话，再把该做的事提一遍。
tap(panda,()=>{
  if(stage==='wake')return call();
  pop(panda.firstElementChild);
  if(at('bye'))return remark('下次见！');
  sfx.coo();
  if(stage==='feed'){mood(panda,'wow',900);return remark('我饿啦。点点竹子。')}
  mood(panda,'joy',stage==='intro'?900:0);
  remark(stage==='intro'?'我是大熊猫。黑黑的耳朵，白白的肚子。':stage==='woke'?'早上好！':stage==='full'?'吃饱啦！':stage==='pause'?'轮到你们啦，滚一滚。':'我爱吃竹子！');
},'panda');
tap(shoot,give,'shoot');
// 同一个 key：两只手一边拍一丛，只算找一次。
bushes.forEach((b,i)=>tap(b,()=>seek(i),'bush'));
// 键盘：空格 = 现在该点的那个（大熊猫 · 竹子），← → = 左边、右边的竹丛。
keys.main=()=>stage==='wake'?panda:stage==='feed'?shoot:null;
keys.left=()=>stage==='find'?bushes[0]:null;
keys.right=()=>stage==='find'?bushes[1]:null;
$('scene').innerHTML=backdrop()+`<div class="stand">${stand()}</div><div class="stand two">${stand()}</div>`;
$('deck').innerHTML=deck;shoot.innerHTML=shootArt();
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
