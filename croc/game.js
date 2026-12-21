// 鳄鱼刷牙：点小鳄鱼，它张大嘴 → 三颗脏牙齿轮流刷干净（一起「刷刷刷」）
// → 放下屏幕，手指当牙刷学一学 → 点水杯漱漱口，牙齿亮晶晶。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),den=$('den'),croc=$('croc'),lip=$('lip'),brush=$('brush'),cup=$('cup');
const teeth=[...den.querySelectorAll('.tooth')];
const at=name=>app.classList.contains(name);
// 位置都是占 #den 的百分比。三颗牙的 x；牙刷歇着的地方；刷牙时刷毛落在牙齿的哪个高度。
const X=[19,50,81],REST=[84,30],CROWN=53;
// 刷干净第 n 颗以后：[标题, 给大人的提示, 语音, 轮到谁, 牌子上的字]
const bites=[
  ['一颗！','轮到宝宝啦！请宝宝点一颗脏牙齿，一起说「刷刷刷！」','刷刷刷！一颗！轮到宝宝刷。','baby','轮到宝宝啦'],
  ['两颗！','最后一颗，握着宝宝的手一起点：「刷刷刷！」','刷刷刷！两颗！一起刷。','both','一起刷'],
  ['三颗！刷干净啦','数到三啦！看，牙齿白白的。','刷刷刷！三颗！刷干净啦！','both','刷干净啦']
];
// stage: intro · shut 还闭着嘴 · wide 张大嘴了 · brush 刷牙 · clean 三颗都干净了 · pause · rinse 该漱口了 · rinsed 漱好了 · finish
let stage='intro',done=0,plays=0;

// 音效：比语音轻。
sfx.scrub=()=>[0,.16,.32,.48].forEach((at,i)=>noise(i%2?2600:1900,i%2?1900:2600,.13,{at,v:.1,q:1.2,a:.02}));
sfx.ting=()=>[1568,2093].forEach((f,i)=>tone(f,f,.22,{at:i*.07,v:.02}));
sfx.gargle=()=>[0,.14,.28,.42,.56,.7].forEach((at,i)=>tone(250+(i%3)*40,430+(i%3)*50,.1,{at,v:.055,a:.02}));
sfx.spit=()=>noise(1200,3200,.26,{v:.1,q:.8,a:.02});
sfx.croak=()=>{tone(300,380,.12,{v:.05,a:.03});tone(380,330,.16,{at:.12,v:.045,a:.02})};

teeth.forEach((t,i)=>{
  t.style.setProperty('--x',X[i]+'%');t.style.setProperty('--i',i);
  // 同一个 key：两只手一边拍一颗，只算刷一颗。
  tap(t,()=>scrub(i),'tooth');
});
function setStage(name){stage=name;app.dataset.stage=name}
// shut 闭着嘴 · open 张大嘴的特写 · puff 鼓着腮帮 · grin 咧嘴笑 · sleep 睡着
function pose(kind,opts){
  clearTimeout(croc._mood);delete croc.dataset.mood;
  croc.dataset.pose=kind;croc.innerHTML=kind==='open'?openArt():sitArt(kind,opts);
}
function hop(who,up=10,ms=480,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  who.firstElementChild.animate(frames,{duration:ms});
}
// 舞台里的一个点在屏幕上的位置，给泡泡和星星用。
function point([x,y]){const r=den.getBoundingClientRect();return [r.x+r.width*x/100,r.y+r.height*y/100]}
function moveBrush([x,y]){brush.style.setProperty('--x',x+'%');brush.style.setProperty('--y',y+'%')}
// 嘴里的东西：三颗大牙、下颌前沿、牙刷。
function mouth(on){
  teeth.forEach(t=>{t.hidden=!on;t.disabled=false;t.className='tooth';t.innerHTML=toothArt(false)});
  lip.hidden=brush.hidden=!on;brush.className='';moveBrush(REST);
}
function clearDen(){
  den.querySelectorAll('.shout').forEach(el=>el.remove());
  mouth(false);cup.hidden=true;cup.className='';
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
function dots(){
  $('dots').innerHTML=bites.map((_,i)=>toothIcon(i<done,i===done-1)).join('');
  $('dots').setAttribute('aria-label',`刷干净了${done}颗，共3颗`);
}
function welcome(){
  clearLater();clearDen();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  pose('shut',{hold:true});
  promptLine('鳄鱼刷牙','问宝宝：「小鳄鱼的牙齿多不多？」再一起帮它刷牙。','小鳄鱼要刷牙啦！');
  $('task').innerHTML='鳄鱼<span>刷牙</span>';
  $('sub').textContent='张大嘴 · 刷一刷 · 漱漱口';
  area.innerHTML=`<button class="cta" id="start">${play}去刷牙</button>`;
  tap($('start'),start,'go');
}
// 第一步：小鳄鱼还闭着嘴。大人先点一下，做个「啊——」的样子。
function start(){
  clearLater();clearDen();done=0;
  app.className='play';setStage('shut');
  $('sub').textContent='';$('home').hidden=false;
  pose('shut',{dirty:true});
  promptLine('吃饱啦，该刷牙了','爸爸妈妈先点小鳄鱼，张大嘴说「啊——」。','小鳄鱼吃饱啦，该刷牙了。点点它，张大嘴。');
  area.innerHTML=turn('grown','爸爸妈妈先点');
  sfx.tap();speak(words);
  hold(1100,area);
}
function gape(){
  if(stage!=='shut')return;
  setStage('wide');
  pose('open');mouth(true);mood(croc,'wow',0);
  if(!calm())croc.firstElementChild.animate([{scale:'.8',opacity:.4},{scale:'1',opacity:1}],{duration:380,easing:'cubic-bezier(.34,1.56,.64,1)'});
  promptLine('啊——张大嘴！','和宝宝一起张大嘴：「啊——」','啊，张大嘴！');
  area.innerHTML='';
  sfx.croak();speak(words);
  hold(2000);
  later(scrubbing,2000);
}
// 第二步：三颗脏牙齿。第一颗大人刷，第二颗宝宝刷，第三颗一起刷。
function scrubbing(){
  setStage('brush');done=0;
  clearTimeout(croc._mood);delete croc.dataset.mood;
  promptLine('牙齿脏脏的','这颗爸爸妈妈刷。点一颗脏牙齿，一起说「刷刷刷！」','牙齿脏脏的。点一颗，刷一刷。');
  area.innerHTML='<div id="dots" class="steps" role="img"></div>'+turn('grown','爸爸妈妈刷');
  dots();sfx.bubble();speak(words,{queue:true});
  hold(900,area);
}
function scrub(i){
  if(stage!=='brush')return;
  const t=teeth[i],n=++done,last=n===bites.length;
  const [title,cue,voice,kind,label]=bites[n-1];
  t.disabled=true;
  if(last)setStage('clean');
  promptLine(title,cue,voice);
  sfx.tap();speak(words);
  hold(last?3300:1700);
  // 牙刷过去，来回刷几下，冒出泡泡
  moveBrush([X[i],CROWN]);
  later(()=>{
    brush.className='scrub';sfx.scrub();shout(i);
    const [x,y]=point([X[i],56]);
    burst(x,y,{n:6,art:bubble,spread:60,up:60,size:20,dur:800});
  },320);
  later(()=>{
    brush.className='';moveBrush(REST);
    t.classList.add('clean');t.innerHTML=toothArt(true);
    sfx.ting();dots();
    $('turn').outerHTML=turn(kind,label);
    const [x,y]=point([X[i],56]);
    burst(x,y,{n:6,spread:60,up:70});
  },1150);
  if(!last)return;
  later(()=>{mood(croc,'joy',0);sfx.good()},1700);
  later(pause,3300);
}
// 「刷刷刷！」从牙齿上面冒出来：大人和宝宝跟着一起说。
function shout(i){
  const b=document.createElement('b');
  b.className='shout';b.textContent='刷刷刷！';b.style.setProperty('--x',[27,50,73][i]+'%');
  den.append(b);later(()=>b.remove(),1100);
}
// 轮到我们刷牙：张大嘴，手指当牙刷。坐着就能玩，不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  clearDen();pose('grin',{hold:true});mood(croc,'joy',0);
  promptLine('轮到我们刷牙啦！','大人和宝宝都张大嘴，手指当牙刷：「上刷刷，下刷刷！」','轮到我们啦！张大嘴，刷一刷。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${brushing}</i><p><span>张大嘴说「啊——」，</span><span>手指当牙刷刷一刷。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),rinse,'go');
  hold(1200,area);
}
// 第三步：宝宝点水杯，小鳄鱼漱漱口。
function rinse(){
  app.className='play';setStage('rinse');
  pose('shut');cup.hidden=false;cup.className='';
  if(!calm())cup.firstElementChild.animate([{scale:'.3',opacity:0},{scale:'1',opacity:1}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'});
  promptLine('漱漱口','轮到宝宝啦！请宝宝点水杯，一起说「咕噜咕噜」。','刷好啦！点点水杯，漱漱口。');
  area.innerHTML=turn('baby','轮到宝宝啦');
  sfx.tap();speak(words);
  hold(900,area);
}
function gargle(){
  if(stage!=='rinse')return;
  const bye=plays+1>=REST_AFTER;
  setStage('rinsed');
  cup.className='tip';pose('puff');
  promptLine('咕噜咕噜，噗！','摸摸宝宝的小脸：「真干净！」','咕噜咕噜，噗！'+(bye?'小鳄鱼要睡觉啦。下次见！':'牙齿亮晶晶！'));
  area.innerHTML='';
  sfx.gargle();speak(words);
  hold(3000);
  if(!calm())croc.firstElementChild.animate([{translate:'0 0'},{translate:'-1.5% 0'},{translate:'1.5% 0'},{translate:'-1.5% 0'},{translate:'1.5% 0'},{translate:'0 0'}],{duration:900});
  const spot=()=>{const r=croc.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.5]};
  later(()=>{const [x,y]=spot();burst(x,y-croc.offsetHeight*.25,{n:6,art:bubble,spread:70,up:80,size:18,dur:900})},250);
  later(()=>{
    cup.hidden=true;pose('grin');mood(croc,'joy',0);hop(croc,4,460);
    sfx.spit();
    const [x,y]=spot();
    burst(x,y,{n:8,art:drop,colors:['#8fd3ee','#c5ecf9','#fffef4'],spread:110,up:50,size:16,dur:700});
  },1250);
  later(()=>{const [x,y]=spot();sfx.ting();burst(x,y,{n:7,spread:90,up:90})},1900);
  later(finish,3000);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  clearDen();
  if(bye){
    pose('sleep');
    promptLine('小鳄鱼要睡觉啦','和小鳄鱼挥挥手：「下次见！」','小鳄鱼要睡觉啦。下次见！');
  }else{
    pose('grin',{hold:true});mood(croc,'joy',0);
    promptLine('牙齿亮晶晶！','和宝宝一起龇牙笑一笑，再击个掌。','牙齿亮晶晶！');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'早上刷，晚上刷。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点小鳄鱼：不该点它的时候，它说一句自己的话，再把该做的事提一遍。
tap(croc,()=>{
  if(stage==='shut')return gape();
  pop(croc.firstElementChild);
  if(at('bye'))return remark('下次见！');
  sfx.croak();
  if(stage==='brush')return remark('点点脏牙齿。');
  if(stage==='rinse'){mood(croc,'joy',900);return remark('点点水杯。')}
  if(stage==='intro')mood(croc,'joy',900);
  remark(stage==='intro'?'我是小鳄鱼。我有好多牙齿。':stage==='pause'?'轮到你们刷牙啦。':stage==='finish'?'我的牙齿亮晶晶！':stage==='clean'?'刷干净啦！':stage==='wide'?'啊，张大嘴！':'');
},'croc');
tap(cup,gargle,'cup');
// 键盘：空格 = 现在该点的那个（小鳄鱼 · 下一颗脏牙齿 · 水杯）。
keys.main=()=>stage==='shut'?croc:stage==='brush'?teeth.find(t=>!t.disabled):stage==='rinse'?cup:null;
$('scene').innerHTML=backdrop()+`<div class="reeds">${reeds()}</div><div class="reeds two">${reeds()}</div>`;
lip.innerHTML=lipArt();brush.innerHTML=brushArt;cup.innerHTML=cupArt;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
