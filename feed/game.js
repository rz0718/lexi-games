// 谁吃什么：长颈鹿、小企鹅、红毛猩猩一个一个出来，面前两样吃的，轮流选一选（大人 → 乐心 → 一起）
// → 放下屏幕，学长颈鹿伸长脖子吃一口 → 反过来问：「香蕉是谁的？」乐心在两只小动物里找一找。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),pen=$('pen'),eater=$('eater'),treat=$('treat'),opts=[$('left'),$('right')];
const at=name=>app.classList.contains(name);
const NAMES={giraffe:'长颈鹿',penguin:'小企鹅',orang:'红毛猩猩'},FOODS={leaf:'树叶',fish:'鱼',banana:'香蕉'};
// 嘴在画里的哪儿（占那张画的百分比）：吃的飞到这里。
const MOUTH={giraffe:[50,37],penguin:[50,55],orang:[50,48]};
// 三顿饭：谁、吃什么、另一样是什么、轮到谁、牌子上的字、给大人的提示、喂到以后的提示、喂到以后接着说的话、喂到以后牌子换成什么
const meals=[
  {who:'giraffe',food:'leaf',other:'fish',kind:'grown',label:'爸爸妈妈选',cue:'这次爸爸妈妈选。问乐心：「长颈鹿吃树叶，还是吃鱼？」',
   after:'长颈鹿吃到树叶啦！和乐心一起说：「啊呜、啊呜！」',next:'轮到乐心喂。',then:['baby','轮到乐心啦']},
  {who:'penguin',food:'fish',other:'banana',kind:'baby',label:'轮到乐心啦',cue:'轮到乐心啦！请乐心点一点：「小企鹅吃什么？」',
   after:'小企鹅吃到鱼啦！和乐心一起说：「啊呜、啊呜！」',next:'一起喂。',then:['both','一起喂']},
  {who:'orang',food:'banana',other:'leaf',kind:'both',label:'一起喂',cue:'最后一个，握着乐心的手一起点：「红毛猩猩吃什么？」',
   after:'都喂到啦！摸摸乐心的小肚子：「吃饱啦！」',next:'',then:['both','都喂到啦']}
];
// stage: intro · ask 两样吃的摆好了，等着选 · fed 喂到了 · pause · whose 香蕉是谁的 · given 给对了 · finish
// n 是第几顿 · done 喂到了几个 · good 是对的那一边（0 左 1 右）
let stage='intro',n=0,done=0,good=0,plays=0;

// 音效：比语音轻。
sfx.munch=()=>[0,.17,.34].forEach((at,i)=>{noise(720,380,.09,{at,v:.13,q:1.4,a:.008});tone(215+i*18,150,.09,{at,v:.05,a:.008})});
sfx.whoosh=()=>noise(500,1900,.3,{v:.07,q:.9,a:.05});
sfx.nope=()=>{tone(330,290,.14,{v:.05,a:.02});tone(290,250,.18,{at:.16,v:.045,a:.02})};
sfx.chirp=()=>{tone(520,700,.09,{v:.045,a:.02});tone(700,600,.1,{at:.1,v:.04,a:.02})};

function setStage(name){stage=name;app.dataset.stage=name}
// 台上站着谁：trio 三个都在 · giraffe · penguin · orang。look='sleep' 是睡着的样子。
function show(kind,look){
  clearTimeout(eater._mood);delete eater.dataset.mood;
  eater.hidden=false;eater.dataset.who=kind;
  eater.innerHTML=kind==='trio'?trioArt(look):animalArt(kind,look);
  eater.setAttribute('aria-label',kind==='trio'?'小动物们':NAMES[kind]);
}
const grow=el=>{if(!calm())el.firstElementChild?.animate([{scale:'.55',opacity:0},{scale:'1',opacity:1}],{duration:380,easing:'cubic-bezier(.34,1.56,.64,1)'})};
function hop(el,up=4,ms=420,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  el.firstElementChild.animate(frames,{duration:ms*times});
}
// 摇摇头：不是这个。
function shake(el){
  if(calm())return pop(el.firstElementChild);
  el.firstElementChild.animate([0,-6,6,-5,5,0].map(d=>({rotate:d+'deg'})),{duration:640});
}
// 把左右两个按钮摆上东西：两样吃的，或者两只小动物。
function lay(pair,art,names,beast){
  opts.forEach((o,i)=>{
    clearTimeout(o._mood);delete o.dataset.mood;
    o.hidden=false;o.disabled=false;o.className=beast?'opt beast':'opt';
    o.innerHTML=art(pair[i]);o.setAttribute('aria-label',names[pair[i]]);
  });
}
function clearPen(){
  document.querySelectorAll('.shout,.fly').forEach(el=>el.remove());
  opts.forEach(o=>{o.hidden=true;o.disabled=false;o.className='opt';o.innerHTML='';clearTimeout(o._mood);delete o.dataset.mood});
  treat.hidden=true;treat.className='';treat.innerHTML='';
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
function dots(fresh){
  $('dots').innerHTML=meals.map((m,i)=>mealIcon(m.food,i<done,fresh&&i===done-1)).join('');
  $('dots').setAttribute('aria-label',`喂了${done}个，共3个`);
}
function welcome(){
  clearLater();clearPen();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  show('trio');
  promptLine('谁吃什么','问乐心：「动物园里的长颈鹿吃什么？」','小动物们饿啦！');
  $('task').innerHTML='谁吃<span>什么</span>';
  $('sub').textContent='看一看 · 选一选 · 喂一喂';
  area.innerHTML=`<button class="cta" id="start">${play}去喂食</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();clearPen();n=0;done=0;
  $('sub').textContent='';$('home').hidden=false;
  sfx.tap();ask();
}
// 第一步：一只小动物走出来，面前两样吃的。对的那样在左在右，每次不一定。
function ask(){
  const m=meals[n],name=NAMES[m.who];
  app.className='play';setStage('ask');
  good=Math.random()<.5?0:1;
  show(m.who);grow(eater);
  lay(good?[m.other,m.food]:[m.food,m.other],k=>foods[k],FOODS);
  promptLine(name+'吃什么？',m.cue,(n?'':name+'饿啦。')+name+'吃什么？');
  area.innerHTML='<div id="dots" class="steps" role="img"></div>'+turn(m.kind,m.label);
  dots();
  // 第一顿是新的一场，马上问；后面两顿等「轮到乐心喂」说完再问
  speak(words,{queue:n>0});
  // 问题要听完才好选
  holdVoice(1000,area,null,6000);
}
function pick(i){
  if(stage==='ask')return i===good?feed(i):refuse(i);
  if(stage==='whose')return i===good?give(i):notMine(i);
}
// 没有「错」：小动物摇摇头，这样吃的退到一边，对的那样亮起来。
function refuse(i){
  const m=meals[n],name=NAMES[m.who];
  opts[i].disabled=true;opts[i].classList.add('no');opts[good].classList.add('hint');
  shake(eater);mood(eater,'wow',900);sfx.nope();
  cueLine(`${name}摇摇头。指一指另一个：「吃${FOODS[m.food]}吗？」`);
  speak(`${name}不吃${FOODS[m.other]}。`);
}
function feed(i){
  const m=meals[n],name=NAMES[m.who],o=opts[i],last=n===meals.length-1,ms=last?3400:2900;
  setStage('fed');done=n+1;
  opts.forEach(x=>x.disabled=true);opts[1-i].classList.add('no');o.classList.remove('hint');
  promptLine(`${name}吃${FOODS[m.food]}！`,m.after,`${name}吃${FOODS[m.food]}！`+m.next);
  sfx.tap();speak(words);
  hold(ms);
  toss(o.firstElementChild,foods[m.food],eater,MOUTH[m.who],()=>{
    munch(eater,MOUTH[m.who]);dots(true);
    $('turn').outerHTML=turn(...m.then);
  });
  o.classList.add('gone');
  later(()=>{if(last)return pause();n++;ask()},ms);
}
// 吃的从盘子飞到嘴边。
function toss(from,art,to,[mx,my],then){
  if(calm())return then();
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
  const dx=b.x+b.width*mx/100-(a.x+a.width/2),dy=b.y+b.height*my/100-(a.y+a.height/2);
  const f=document.createElement('i');
  f.className='bit fly';f.innerHTML=art;
  f.style.cssText=`left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px`;
  document.body.append(f);
  sfx.whoosh();
  f.animate([{transform:'none'},
    {transform:`translate(${dx*.5}px,${dy*.5-b.height*.14}px) scale(.8) rotate(-18deg)`,offset:.5},
    {transform:`translate(${dx}px,${dy}px) scale(.34) rotate(-36deg)`}],{duration:520,easing:'ease-in',fill:'forwards'});
  later(()=>{f.remove();then()},520);
}
// 啊呜、啊呜：吃到了。side 是「啊呜！」冒在脸的哪一边。
function munch(el,[mx,my],side=1){
  const r=el.getBoundingClientRect(),p=pen.getBoundingClientRect(),x=r.x+r.width*mx/100,y=r.y+r.height*my/100;
  mood(el,'joy',0);sfx.munch();hop(el,4,300,2);
  const b=document.createElement('b');
  b.className='shout';b.textContent='啊呜！';
  b.style.left=(x-p.x+side*r.width*.5)+'px';b.style.top=(y-p.y)+'px';
  pen.append(b);later(()=>b.remove(),1100);
  burst(x,y,{n:6,art:crumb,colors:['#ffd94d','#8ed06a','#fffef4'],spread:r.width*.3,up:r.height*.14,size:11,dur:700});
  later(()=>burst(x,y-r.height*.1,{n:5,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.45,up:r.height*.25,size:22}),620);
}
// 轮到我们学长颈鹿：伸长脖子，啊呜吃一口。坐着就能玩，不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  clearPen();show('giraffe');mood(eater,'joy',0);
  promptLine('轮到我们学长颈鹿！','大人和乐心一起伸长脖子，学长颈鹿：「啊呜，吃一口！」','轮到我们啦！学长颈鹿，伸长脖子。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${stretch}</i><p><span>学长颈鹿伸长脖子，</span><span>啊呜，吃一口树叶。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),whose,'go');
  hold(1200,area);
}
// 第二步，反过来问：这里有一根香蕉，是谁的？乐心在红毛猩猩和小企鹅里找一找。
function whose(){
  app.className='play';setStage('whose');
  clearPen();eater.hidden=true;
  good=Math.random()<.5?0:1;
  treat.hidden=false;treat.innerHTML=foods.banana;grow(treat);
  lay(good?['penguin','orang']:['orang','penguin'],k=>animalArt(k),NAMES,true);
  promptLine('香蕉是谁的？','轮到乐心啦！请乐心指一指：「谁爱吃香蕉？」','这里有一根香蕉。香蕉是谁的？');
  area.innerHTML=turn('baby','乐心找一找');
  sfx.tap();speak(words);
  holdVoice(1000,area,null,6000);
}
function notMine(i){
  opts[i].disabled=true;opts[i].classList.add('no');opts[good].classList.add('hint');
  shake(opts[i]);sfx.nope();
  cueLine('小企鹅摇摇头。指一指另一边：「是红毛猩猩的吗？」');
  speak('小企鹅不吃香蕉。');
}
function give(i){
  const bye=plays+1>=REST_AFTER,o=opts[i];
  setStage('given');
  opts.forEach(x=>x.disabled=true);opts[1-i].classList.add('no');o.classList.remove('hint');
  promptLine('是红毛猩猩的！','抱一抱乐心：「乐心也爱吃香蕉吗？」','是红毛猩猩的！'+(bye?'小动物要睡觉啦。下次见！':'都吃饱啦！'));
  area.innerHTML='';
  sfx.good();speak(words);
  hold(3200);
  toss(treat.firstElementChild,foods.banana,o,MOUTH.orang,()=>munch(o,MOUTH.orang,i?-1:1));
  treat.classList.add('gone');
  later(finish,3200);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  clearPen();
  if(bye){
    show('trio','sleep');
    promptLine('小动物要睡觉啦','和小动物挥挥手：「下次见！」','小动物要睡觉啦。下次见！');
  }else{
    show('trio');mood(eater,'joy',0);
    promptLine('都吃饱啦！','问乐心：「乐心爱吃什么？」再拍拍小肚子。','都吃饱啦！');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'吃饱了，真开心。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点台上的小动物：它说一句自己的话，不打断正在说的题目。
tap(eater,()=>{
  pop(eater.firstElementChild);
  if(at('bye'))return remark('下次见！');
  sfx.chirp();
  if(stage==='ask')return remark(`我是${NAMES[meals[n].who]}。我饿啦。`);
  if(stage==='intro'){mood(eater,'joy',900);return remark('我们饿啦。')}
  remark(stage==='fed'?'真好吃！':stage==='pause'?'轮到你们啦。':stage==='finish'?'吃饱啦，谢谢你！':'');
},'eater');
// 同一个 key：两只手一边拍一个，只算选一个。
opts.forEach((o,i)=>tap(o,()=>pick(i),'opt'));
// 键盘：← → 选左边、右边那一个；这个游戏里没有只拍一下的东西，空格不用。
keys.main=()=>null;keys.space=false;
keys.left=()=>stage==='ask'||stage==='whose'?opts[0]:null;
keys.right=()=>stage==='ask'||stage==='whose'?opts[1]:null;
$('scene').innerHTML=backdrop()+`<div class="shrub">${shrub()}</div><div class="shrub two">${shrub()}</div>`;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
