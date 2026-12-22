// 狮子和老鼠：点老鼠叫醒狮子 → 咬开三个绳结（一起「咔嚓咔嚓」）→ 乐心打开大人合拢的手 → 点狮子抱一抱。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),den=$('den'),lion=$('lion'),mouse=$('mouse'),net=$('net');
const at=name=>app.classList.contains(name);
// 位置都是占 #den 的百分比。老鼠站的地方：
const spots={home:[15,86],head:[44,25],cheek:[26,75],back:[80,45]};
// 三个绳结：[x, y, 颜色, 名字, 老鼠来咬时站的 x, y]（老鼠不能挡住狮子的正中间）
const ties=[[24,33,'#ffd23f','黄色的绳结',21,45],[67.5,28,'#ff6f61','红色的绳结',78,37],[82.5,74.5,'#4fb3e8','蓝色的绳结',84,86]];
// 咬开第 n 个以后：[标题, 给大人的提示, 语音, 轮到谁, 牌子上的字]
const bites=[
  ['一个！','轮到乐心啦！请乐心点一个绳结，一起说「咔嚓、咔嚓！」','咔嚓咔嚓！一个！轮到乐心。','baby','轮到乐心啦'],
  ['两个！','最后一个，握着乐心的手一起点：「咔嚓、咔嚓！」','咔嚓咔嚓！两个！一起点。','both','一起点'],
  ['三个！网掉啦','数到三啦！看，网掉下来了。','咔嚓咔嚓！三个！网掉啦！','both','解开啦']
];
// stage: intro · wake 狮子睡着 · woke 狮子醒了 · net 咬绳结 · freed 网掉了 · pause · hug · hugged · finish
let stage='intro',cut=0,plays=0,order=[];

// 音效：比语音轻，没有吓人的吼声。
sfx.squeak=()=>[0,.11].forEach((at,i)=>tone(1500+i*200,2100+i*200,.07,{at,v:.03,a:.008}));
sfx.nibble=()=>[0,.12,.24,.36].forEach(at=>noise(2400,1500,.05,{at,v:.09,q:1.5,a:.004}));
sfx.snap=()=>{tone(520,220,.12,{v:.06,a:.005});noise(1500,700,.08,{v:.1,q:.9,a:.004})};
sfx.flump=()=>noise(520,220,.35,{v:.16,q:1,a:.04,h:.05});
sfx.purr=()=>tone(160,125,.45,{v:.05,type:'triangle',a:.1,h:.12});

const knots=ties.map(([x,y,,name],i)=>{
  const b=document.createElement('button');
  b.className='knot';b.hidden=true;b.setAttribute('aria-label',name);
  b.style.cssText=`--x:${x}%;--y:${y}%;--i:${i}`;
  den.insertBefore(b,mouse);
  // One shared key: two hands slapping two knots count as a single bite.
  tap(b,()=>bite(i),'knot');
  return b;
});
function setStage(name){stage=name;app.dataset.stage=name}
function place([x,y],instant){
  if(instant)mouse.style.transition='none';
  mouse.style.setProperty('--x',x+'%');mouse.style.setProperty('--y',y+'%');
  if(instant){void mouse.offsetWidth;mouse.style.transition=''}
}
function hop(who,up=10,ms=480,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  who.firstElementChild.animate(frames,{duration:ms});
}
function rest(sleep){lion.classList.toggle('asleep',sleep);delete lion.dataset.mood;lion.innerHTML=lionArt(sleep)}
function tuck(sleep){delete mouse.dataset.mood;mouse.innerHTML=mouseArt(sleep)}
function netUp(on){
  net.className=on?'drop':'';net.hidden=!on;$('heap').hidden=true;
  knots.forEach((b,i)=>{b.hidden=!on;b.disabled=false;b.className='knot';b.innerHTML=knotArt(ties[i][2])});
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
function dots(){
  $('dots').innerHTML=ties.map((_,i)=>i<cut?svg(knotArt(ties[order[i]][2]).replace(/^<svg[^>]*>|<\/svg>$/g,''),'0 0 100 100',i===cut-1?'class="bloom"':''):svg(disc(50,50,24,'#fffef4b0',6))).join('');
  $('dots').setAttribute('aria-label',`咬开了${cut}个，共3个`);
}
function welcome(){
  clearLater();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  rest(true);tuck(false);netUp(false);place(spots.home,true);
  promptLine('狮子和老鼠','大人讲故事，乐心来点。看小老鼠怎么帮大忙。','大狮子和小老鼠，故事开始啦！');
  $('task').innerHTML='狮子和<span>老鼠</span>';
  $('sub').textContent='咬一咬 · 松一松 · 抱一抱';
  area.innerHTML=`<button class="cta" id="start">${play}开始啦</button>`;
  tap($('start'),start,'go');
}
// 第一步：狮子在睡觉，乐心点小老鼠。
function start(){
  clearLater();cut=0;order=[];
  app.className='play';setStage('wake');
  $('sub').textContent='';$('home').hidden=false;
  rest(true);tuck(false);netUp(false);place(spots.home,true);
  promptLine('嘘，狮子在睡觉','小声说「嘘——」请乐心点一点小老鼠。','嘘，狮子在睡觉。点点小老鼠。');
  area.innerHTML=turn('baby','乐心点小老鼠');
  sfx.tap();speak(words);
  hold(1100,area);
}
function runUp(){
  setStage('woke');
  place(spots.head);hop(mouse,30,560);mood(mouse,'joy',0);
  promptLine('狮子醒啦','学狮子说「小老鼠，你走吧」。再点「接着看」。','狮子醒啦！小老鼠，你走吧。');
  sfx.squeak();speak(words);
  area.innerHTML='';
  hold(2700);
  // The mouse lands first, then the lion opens its eyes: cause, then effect.
  later(()=>{rest(false);mood(lion,'wow',0);hop(lion,3,420);sfx.yawn()},700);
  later(()=>{mood(lion,'joy',0);sfx.purr()},1600);
  later(()=>{
    place(spots.home);hop(mouse,20,520);mood(mouse,'joy',900);
    area.innerHTML=`<button class="cta" id="next">${play}接着看</button>`;
    tap($('next'),trap,'go');
    hold(700,area);
  },2700);
}
// 第二步：网罩住狮子，轮流点三个绳结。
function trap(){
  setStage('net');cut=0;order=[];
  netUp(true);mood(lion,'wow',0);place(spots.home);
  promptLine('哎呀，网住啦','这个绳结爸爸妈妈点。小老鼠来咬：「咔嚓、咔嚓！」','哎呀，网住啦！点一个绳结。');
  area.innerHTML='<div id="dots" class="steps" role="img"></div>'+turn('grown','爸爸妈妈点');
  dots();sfx.flump();speak(words);
  hold(1400,area);
}
function bite(i){
  if(stage!=='net')return;
  const knot=knots[i],[,,color,,mx,my]=ties[i],n=++cut,last=n===ties.length;
  const [title,cue,voice,kind,label]=bites[n-1];
  order.push(i);knot.disabled=true;
  if(last)setStage('freed');
  place([mx,my]);hop(mouse,18,420);
  promptLine(title,cue,voice);
  sfx.tap();speak(words);
  hold(last?3300:1100);
  later(()=>{
    sfx.nibble();mood(mouse,'joy',700);crunch();
    if(!calm())mouse.firstElementChild.animate([{rotate:'0deg'},{rotate:'-9deg'},{rotate:'8deg'},{rotate:'-9deg'},{rotate:'8deg'},{rotate:'0deg'}],{duration:520});
  },480);
  later(()=>{
    knot.classList.add('cut');knot.innerHTML=snipped(color);
    net.className='cut'+n;sfx.snap();dots();
    $('turn').outerHTML=turn(kind,label);
    const r=knot.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height/2,{n:6,spread:r.width*.6,up:r.height*.6});
  },1050);
  if(!last)return;
  later(()=>{
    net.className='off';knots.forEach(b=>b.hidden=true);$('heap').hidden=false;
    mood(lion,'joy',0);hop(lion,4,520,2);sfx.good();
  },1650);
  later(pause,3300);
}
// 「咔嚓！」从小老鼠头上冒出来：大人和乐心跟着一起说。
function crunch(){
  const b=document.createElement('b');
  b.className='crunch';b.textContent='咔嚓！';
  b.style.cssText=`--x:${mouse.style.getPropertyValue('--x')};--y:${mouse.style.getPropertyValue('--y')}`;
  den.append(b);later(()=>b.remove(),1100);
}
// 轮到我们一起玩：大人两只手合拢当网，乐心来打开。随时都能玩，不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  net.hidden=true;place(spots.home);
  promptLine('轮到我们解一解！','大人两只手轻轻合拢，乐心来打开。打开了说「谢谢你，乐心！」','轮到我们啦！乐心来打开。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${cupped}</i><p><span>大人两只手合拢，</span><span>请乐心来打开。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),free,'go');
  hold(1200,area);
}
// 第三步：乐心点狮子，抱一抱。
function free(){
  app.className='play';setStage('hug');
  mood(lion,'joy',0);
  promptLine('点一点大狮子','轮到乐心啦！请乐心点狮子，一起说「谢谢你」。','谢谢你！点点大狮子。');
  area.innerHTML=turn('baby','轮到乐心啦');
  sfx.tap();speak(words);
  hold(900,area);
}
function hug(){
  const bye=plays+1>=REST_AFTER;
  setStage('hugged');
  place(spots.cheek);hop(mouse,22,520);mood(mouse,'joy',0);mood(lion,'joy',0);
  promptLine('谢谢你，小老鼠！','抱一抱乐心，对乐心说「谢谢」。',
    '谢谢你，小老鼠！'+(bye?'它们要睡觉啦。下次见！':'小小的，也能帮大忙！'));
  area.innerHTML='';
  sfx.good();speak(words);
  hold(2700);
  later(()=>{
    if(!calm())lion.firstElementChild.animate([{rotate:'0deg'},{rotate:'-4deg',translate:'-1.5% 0',offset:.45},{rotate:'0deg'}],{duration:700});
    const r=mouse.getBoundingClientRect();
    sfx.purr();burst(r.x+r.width*.6,r.y+r.height*.3,{n:7,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.7,up:r.height*.9,size:26});
  },620);
  later(finish,2700);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  if(bye){
    rest(true);tuck(true);place(spots.back,true);
    promptLine('狮子和老鼠要睡觉啦','和它们挥挥手：「下次见！」','它们要睡觉啦。下次见！');
  }else{
    place(spots.head);mood(lion,'joy',0);mood(mouse,'joy',0);
    promptLine('小小的，也能帮大忙！','抱一抱乐心，对乐心说「谢谢你，帮了大忙！」','小小的，也能帮大忙！');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'抱一抱，说一声「谢谢」。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点狮子和老鼠：不该点它的时候，它说一句自己的话，再把题目提一遍。
tap(mouse,()=>{
  if(stage==='wake')return runUp();
  pop(mouse.firstElementChild);
  if(at('bye'))return remark('下次见！');
  sfx.squeak();mood(mouse,'joy',900);
  remark(stage==='intro'?'吱吱，我是小老鼠。':stage==='net'?'吱吱！点一个绳结。':stage==='hug'?'吱吱！点点大狮子。':'吱吱！');
},'mouse');
tap(lion,()=>{
  if(stage==='hug')return hug();
  pop(lion.firstElementChild);
  if(at('bye'))return remark('下次见！');
  if(stage==='intro'||stage==='wake'){sfx.snore();return remark(stage==='intro'?'呼，呼，大狮子在睡觉。':'嘘，狮子在睡觉。点点小老鼠。')}
  if(stage==='net')return remark('哎呀，动不了。点一个绳结。');
  sfx.purr();mood(lion,'joy',0);
  remark(stage==='woke'?'小老鼠，你走吧。':'谢谢你，小老鼠！');
},'lion');
// 键盘：空格 = 现在该点的那个（小老鼠 · 下一个绳结 · 大狮子）。
keys.main=()=>stage==='wake'?mouse:stage==='net'?knots.find(b=>!b.disabled):stage==='hug'?lion:null;
net.innerHTML=netArt();$('heap').innerHTML=heap;
$('scene').innerHTML=savanna()+'<div class="sun">'+sunshine()+'</div>';
app.insertAdjacentHTML('beforeend',`<div class="flowers">${daisies()}</div><div class="flowers other">${daisies()}</div>`);
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
