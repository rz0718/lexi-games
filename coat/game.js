// 谁的花衣服：小动物洗完澡，花衣服不见了。斑马、小豹子、小老虎一个一个来，
// 每次都从两件里选一件：条条，还是点点？（大人选 → 乐心选 → 一起选）
// → 放下屏幕，找找我们自己衣服上的条条和点点 → 反过来问乐心：「谁穿点点？」
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),den=$('den'),rope=$('line');
const pals=[...den.querySelectorAll('.pal')];
const at=name=>app.classList.contains(name);
const WORD={stripes:'条条',dots:'点点'};
// 三只小动物，按出场的顺序。ask / got：[标题, 给大人的提示, 语音]，问的时候和穿好以后各一组。
const ZOO=[
  {name:'斑马',kind:'zebra',wear:'stripes',who:'grown',label:'爸爸妈妈选',
   ask:['斑马穿哪一件？','这件爸爸妈妈选。指着两件衣服问：「条条，还是点点？」','先帮斑马穿。斑马穿条条，还是点点？'],
   got:['斑马穿条条！','用手指画一画斑马的条条：「一条，一条。」','斑马穿条条！轮到乐心选。']},
  {name:'小豹子',kind:'leopard',wear:'dots',who:'baby',label:'轮到乐心啦',
   ask:['小豹子穿哪一件？','轮到乐心啦！请乐心选一件：「条条，还是点点？」','小豹子穿条条，还是点点？'],
   got:['小豹子穿点点！','点一点小豹子的点点：「一个，一个。」','小豹子穿点点！下一件一起选。']},
  {name:'小老虎',kind:'tiger',wear:'stripes',who:'both',label:'一起选',
   ask:['小老虎穿哪一件？','最后一件，握着乐心的手一起选：「小老虎穿什么？」','小老虎穿条条，还是点点？'],
   got:['小老虎也穿条条！','小老虎和斑马一样，都穿条条。','小老虎也穿条条！都穿好啦！']}
];
const SPOTTY=1; // 最后一问「谁穿点点」的答案：小豹子
// stage: intro · dress 正在选 · worn 这只穿好了 · pause · ask 谁穿点点 · found 找到了 · finish
let stage='intro',n=0,plays=0,worn=[false,false,false];

// 音效：比语音轻。
sfx.swish=()=>noise(900,3200,.28,{v:.09,q:.8,a:.03});
sfx.boing=()=>{tone(520,250,.16,{v:.05,a:.01});tone(250,430,.2,{at:.15,v:.045,a:.02})};
sfx.ting=()=>[1568,2093].forEach((f,i)=>tone(f,f,.22,{at:i*.07,v:.02}));
sfx.chirp=()=>tone(700,980,.09,{v:.04});

function setStage(name){stage=name;app.dataset.stage=name}
function draw(i,pattern,opts){pals[i].dataset.wear=pattern||'none';pals[i].innerHTML=animal(ZOO[i].kind,pattern,opts)}
function still(pal){clearTimeout(pal._mood);delete pal.dataset.mood}
// 舞台上站谁：trio 三只排一排 · solo 只有第 i 只，站在中间 · none 一只也没有
function cast(show,i){
  den.dataset.show=show;
  pals.forEach((p,k)=>{p.hidden=show==='none'||(show==='solo'&&k!==i);still(p)});
}
function hop(who,up=10,ms=480,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  who.firstElementChild.animate(frames,{duration:ms});
}
function shake(who){
  if(calm())return;
  who.firstElementChild.animate([{rotate:'0deg'},{rotate:'-5deg'},{rotate:'5deg'},{rotate:'-4deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:700});
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
function dots(just=-1){
  const done=worn.filter(Boolean).length;
  $('dots').innerHTML=ZOO.map((z,i)=>shirtIcon(worn[i]&&z,i===just)).join('');
  $('dots').setAttribute('aria-label',`穿好了${done}只，共3只`);
}
function welcome(){
  clearLater();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  worn=[false,false,false];
  cast('trio');ZOO.forEach((_,i)=>draw(i));
  // 晾衣绳上挂着三件花衣服：还没开始，先看一眼条条和点点
  rope.hidden=false;rope.innerHTML=ropeArt(ZOO.map((z,i)=>[60+90*i,.62,z.kind,z.wear]));
  promptLine('谁的花衣服','问乐心：「斑马的衣服是什么样的？」再一起帮小动物穿衣服。','小动物洗完澡啦！花衣服呢？');
  $('task').innerHTML='谁的<span>花衣服</span>';
  $('sub').textContent='条条 · 点点 · 穿一穿';
  area.innerHTML=`<button class="cta" id="start">${play}去看看</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  worn=[false,false,false];
  $('sub').textContent='';$('home').hidden=false;
  rope.hidden=true;rope.innerHTML='';
  sfx.tap();
  dress(0);
}
// 第一步：一只一只来。没穿花衣服的小动物站在中间，下面两件衣服：条条、点点，左右每次不一定。
function dress(i){
  const z=ZOO[i];
  n=i;app.className='play';setStage('dress');
  cast('solo',i);draw(i);
  promptLine(...z.ask);
  const order=Math.random()<.5?['stripes','dots']:['dots','stripes'];
  area.innerHTML=`<div class="row">${turn(z.who,z.label)}<div id="dots" class="steps" role="img"></div></div>
<div class="choices">${order.map(p=>`<button class="choice" data-p="${p}" aria-label="${WORD[p]}的衣服">${coatArt(z.kind,p)}<b>${WORD[p]}</b></button>`).join('')}</div>`;
  // 同一个 key：两只手一边拍一件，只算选一件。
  area.querySelectorAll('.choice').forEach(b=>tap(b,()=>pick(b.dataset.p,b),'pick'));
  dots();
  if(!calm())pals[i].firstElementChild.animate([{translate:'45% 0',opacity:0},{translate:'0 0',opacity:1}],{duration:420,easing:'cubic-bezier(.3,.8,.4,1)'});
  sfx.hop();speak(words);
  holdVoice(1200,area); // 问题问完，两件衣服才能点
}
function pick(p,btn){
  if(stage!=='dress')return;
  const i=n,z=ZOO[i],pal=pals[i],other=[...area.querySelectorAll('.choice')].find(c=>c!==btn);
  if(p!==z.wear){
    // 没有「错」：这件也试穿一下，不像，脱下来；这件退到一边，另一件亮起来
    btn.disabled=true;btn.classList.add('aside');other.classList.add('hint');
    draw(i,p);mood(pal,'wow',1400);shake(pal);sfx.boing();
    cueLine(`不像不像！指一指另一件：「是${WORD[z.wear]}吧？」`);
    speak(`不像不像，不是${WORD[p]}。`);
    hold(1500);
    later(()=>{if(stage==='dress'&&n===i){draw(i);sfx.swish()}},1400);
    return;
  }
  setStage('worn');worn[i]=true;
  btn.classList.add('yes');other.classList.remove('hint');other.classList.add('aside');other.disabled=true;
  draw(i,p);mood(pal,'joy',0);hop(pal,8,460,2);
  promptLine(...z.got);
  sfx.swish();later(sfx.good,240);speak(words);
  dots(i);
  const r=pal.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.5,{n:8,spread:r.width*.5,up:r.height*.45});
  // 这一句说完，下一只才出来
  holdVoice(1900,area,()=>i<ZOO.length-1?dress(i+1):pause());
}
// 轮到我们：看看大人和乐心自己的衣服。坐着就能玩，不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  cast('trio');ZOO.forEach((z,i)=>{draw(i,z.wear);mood(pals[i],'joy',0)});
  promptLine('轮到我们找一找！','看看乐心和大人的衣服：「有没有条条？有没有点点？」','轮到我们啦！找一找，谁的衣服上有条条、点点？');
  speak(words);
  area.innerHTML=`<div class="card"><i class="pic">${looking}</i><p><span>看看我们的衣服，</span><span>找找条条和点点。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),quiz,'go');
  hold(1200,area);
}
// 第二步，反过来问：绳子上挂着一件点点的衣服，下面两只小动物。谁穿点点？
function quiz(){
  app.className='play';setStage('ask');
  cast('none');
  rope.hidden=false;rope.innerHTML=ropeArt([[150,1.9,'plain','dots']]);
  promptLine('谁穿点点？','轮到乐心啦！请乐心选一选：「谁穿点点的衣服？」','轮到乐心选。谁穿点点？');
  const order=Math.random()<.5?[SPOTTY,0]:[0,SPOTTY];
  area.innerHTML=`<div class="row">${turn('baby','轮到乐心啦')}</div>
<div class="choices">${order.map(i=>`<button class="choice pet" data-i="${i}" aria-label="${ZOO[i].name}">${animal(ZOO[i].kind,ZOO[i].wear)}</button>`).join('')}</div>`;
  area.querySelectorAll('.choice').forEach(b=>tap(b,()=>choose(+b.dataset.i,b),'pick'));
  if(!calm())rope.firstElementChild.animate([{translate:'0 -30%',opacity:0},{translate:'0 0',opacity:1}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'});
  sfx.tap();speak(words);
  holdVoice(1200,area);
}
function choose(i,btn){
  if(stage!=='ask')return;
  if(i!==SPOTTY){
    // 没有「错」：斑马说说自己穿什么，退到一边，小豹子亮起来
    btn.disabled=true;btn.classList.add('aside');
    [...area.querySelectorAll('.choice')].find(c=>c!==btn).classList.add('hint');
    sfx.chirp();
    cueLine('斑马穿的是条条。指一指另一边：「点点在这儿！」');
    speak('斑马穿条条！看看那边！');
    hold(900);
    return;
  }
  const bye=plays+1>=REST_AFTER,pal=pals[SPOTTY];
  setStage('found');
  rope.hidden=true;rope.innerHTML='';
  cast('solo',SPOTTY);draw(SPOTTY,'dots');mood(pal,'joy',0);
  promptLine('小豹子穿点点！','和乐心击个掌：「找到啦，是小豹子！」','小豹子穿点点！'+(bye?'小动物要睡觉啦。下次见！':'花衣服，真好看！'));
  area.innerHTML='';
  sfx.good();speak(words);
  hold(3000);
  hop(pal,12,560,2);
  later(()=>{
    const r=pal.getBoundingClientRect();
    sfx.ting();burst(r.x+r.width/2,r.y+r.height*.45,{n:9,spread:r.width*.55,up:r.height*.5});
  },420);
  later(()=>hop(pal,8,480),1500);
  later(finish,3000);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  rope.hidden=true;rope.innerHTML='';
  cast('trio');
  ZOO.forEach((z,i)=>{draw(i,z.wear,{sleep:bye});if(!bye)mood(pals[i],'joy',0)});
  if(bye)promptLine('小动物要睡觉啦','和小动物挥挥手：「下次见！」','小动物要睡觉啦。下次见！');
  else promptLine('花衣服，真好看！','指一指乐心的衣服：「乐心的衣服也好看！」','花衣服，真好看！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'条条和点点，都好看。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点小动物：它说一句自己的话。
pals.forEach((pal,i)=>tap(pal,()=>{
  const z=ZOO[i];
  pop(pal.firstElementChild);
  if(at('bye'))return remark('下次见！');
  sfx.chirp();
  if(stage==='pause')return remark('轮到你们找啦。');
  if(stage==='dress')return remark(`我是${z.name}。帮我选一件。`);
  if(stage==='intro'){mood(pal,'joy',900);return remark(`我是${z.name}。`)}
  remark(`我是${z.name}。我穿${WORD[z.wear]}。`);
},'pal'));
// 键盘：← → 选左边、右边那一件（.choice 卡片，play.js 自己会找），回车是大人的按钮。
// 这个游戏里没有「拍一下就行」的东西，空格不用。
keys.main=()=>null;keys.space=false;
$('scene').innerHTML=backdrop();
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
