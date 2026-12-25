// 慢慢说：小猪一着急就喊「不要，不要！」，妈妈听不懂。乐心陪它吹三口气，挑出它想说的话，
// 大声帮它说一遍，妈妈就懂了。练的是一套动作：停一停 → 吹口气 → 说出来。
// 着急不算错，「不要」也不算错：不批评小猪，只告诉乐心，说清楚了妈妈才帮得上。
// 最后一件事（还想玩）妈妈没有全答应：说出来，不等于每次都如愿。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const BREATHS=3;
// say / other：[卡片上的画, 卡片上的字]；no 是选错时说的话；helped 是妈妈听懂以后说的话
const TALES=[
  {id:'soup',face:'mad',fuss:'喝汤啦。小猪说，不要，不要！妈妈听不懂。',say:['hot','太烫了'],other:['hug','抱抱我'],
   no:'看看碗，冒着热气呢。',helped:'妈妈听懂啦！吹一吹，不烫了。',ok:'不烫啦！',
   cue:'大人先来：深深吸一口气，再慢慢吹出来。请乐心学一学，再点小猪。'},
  {id:'box',face:'sad',fuss:'盒子打不开，小猪急得要哭啦。',say:['help','帮帮我'],other:['sleepy','我困了'],
   no:'看看盒子，关得紧紧的。',helped:'妈妈听懂啦！一起用力，打开啦！',ok:'打开啦！',
   cue:'告诉乐心：「着急没关系，先吹一口气。」一起吹，再点小猪。'},
  {id:'shoes',face:'mad',fuss:'妈妈来帮忙穿鞋。小猪说，不要，不要！',say:['self','我自己来'],other:['hungry','我饿了'],
   no:'看看鞋子，小猪想自己穿。',helped:'妈妈听懂啦！小猪自己穿，慢慢来。',ok:'自己穿好啦！',
   cue:'把手放在肚子上，和乐心一起吹气：「肚子瘪下去啦！」再点小猪。'},
  {id:'ball',face:'sad',fuss:'要回家啦。小猪说，不要，不要！',say:['more','还想玩'],other:['hot','太烫了'],
   no:'看看球，小猪还没玩够。',helped:'妈妈听懂啦！再玩一次，就回家。',ok:'再玩一次！',
   cue:'这一次请乐心来教小猪：「先吹一口气，慢慢说。」再点小猪。'}
];
const PUFFS=['慢慢吹一口气，呼。','再吹一口气，呼。','再来一次，呼。'];
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// state：idle 不在玩 · breathe 等着吹气 · choose 选小猪想说什么 · tell 乐心说一遍，再点妈妈 · busy 正在演
let state='idle',turn=0,plays=0,breaths=0,good=0,opts=[],pig=null,mum=null,scene=null,talk=null,wonder=null;

const put=(el,[x,y,w,h])=>{el.style.left=x/4+'%';el.style.top=y/3+'%';el.style.width=w/4+'%';el.style.height=h/3+'%'};
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function steps(){
  $('dots').innerHTML=TALES.map((_,i)=>i===turn-1?heartDot(true).replace('<svg','<svg class="bloom"'):heartDot(i<turn)).join('');
  $('dots').setAttribute('aria-label',`说出来 ${turn} 次，一共 ${TALES.length} 次`);
}
sfx.fuss=()=>[0,.2,.4].forEach(at=>tone(330,240,.16,{at,v:.045,type:'triangle',a:.02}));
sfx.breath=()=>{noise(500,900,.7,{v:.04,q:.8,a:.4});noise(1500,600,1.2,{at:.75,v:.09,q:.7,a:.15,h:.4})};

function add(cls,box,html,label){
  const el=document.createElement(label?'button':'div');
  el.className=cls;if(label)el.setAttribute('aria-label',label);
  el.innerHTML=html;put(el,box);stage.append(el);return el;
}
const clearStage=()=>{stage.innerHTML='';opts=[];pig=mum=scene=talk=wonder=null};
function addPig(box){
  pig=add('who pig',box,pigArt(),'小猪');
  tap(pig,()=>{
    if(state==='breathe')return breathe();
    pop(pig);sfx.tap();remark(at('bye')?'下次见！':'我是小猪。');
  },'pig');
}
function addMum(box){
  mum=add('who mum',box,mamaArt(),'猪妈妈');
  tap(mum,()=>{
    if(state==='tell')return heard();
    pop(mum);sfx.tap();remark(at('bye')?'下次见！':'我是猪妈妈。');
  },'mum');
}
// 两种站法：wide 人大一点，中间留给那件事；high 往上让一让，下面放两张卡
const WIDE={pig:[24,84,162,211],mum:[228,62,172,224],scene:[152,196,96,93],talk:[92,0,138,101],wonder:[322,6,76,56]};
const HIGH={pig:[26,44,108,140],mum:[264,34,116,151],scene:[150,92,96,93],talk:[78,0,94,69],wonder:[330,-4,66,49]};
const stand=how=>[[pig,'pig'],[mum,'mum'],[scene,'scene'],[talk,'talk'],[wonder,'wonder']].forEach(([el,k])=>el&&put(el,how[k]));
function bubble(html){talk.innerHTML=html}

/* ---------- 小猪着急了：先吹三口气 ---------- */
function upset(){
  const f=TALES[turn];
  state='breathe';breaths=0;app.className='play';area.innerHTML='';clearStage();
  addPig(WIDE.pig);addMum(WIDE.mum);
  scene=add('event',WIDE.scene,eventArt(f.id,'before'));
  talk=add('bubble',WIDE.talk,fussBubble(BREATHS));
  wonder=add('bubble',WIDE.wonder,askBubble());
  mood(pig,f.face,0);mood(mum,'wow',0);
  pig.classList.add('hint');
  promptLine('先吹一口气',f.cue,f.fuss+'点点小猪，先吹一口气。');
  $('task').innerHTML='先<span>吹一口气</span>';
  steps();sfx.fuss();speak(words);hold(1200);
}
function breathe(){
  const n=++breaths,last=n===BREATHS;
  pig.classList.remove('hint','breath');void pig.offsetWidth;pig.classList.add('breath');
  const puff=add('puff',[138,150,104,76],puffArt);later(()=>puff.remove(),2400);
  sfx.breath();
  speak(words=PUFFS[n-1]);
  // 气吹出来了，乱线才少一根
  later(()=>{bubble(fussBubble(BREATHS-n));mood(pig,last?'idle':'sad',0);if(last)mood(mum,'idle',0)},1300);
  if(last)state='busy';
  // 一口气要慢慢吹完，才能吹下一口
  holdVoice(2400,null,()=>{
    pig?.classList.remove('breath');
    if(last)choose();else pig?.classList.add('hint');
  });
}
/* ---------- 小猪想说什么？ ---------- */
function choose(){
  const f=TALES[turn];
  state='choose';
  wonder?.remove();wonder=null;stand(HIGH);
  good=Math.random()<.5?0:1;
  (good?[f.other,f.say]:[f.say,f.other]).forEach(([art,text],i)=>{
    const b=add('opt',[i?214:46,188,140,108],`<i>${SAY_ART[art]}</i><span>${text}</span>`,text);
    b.dataset.key=i?'→':'←';
    // 同一个 key：两只手同时点两张，只算一张
    tap(b,()=>pick(i),'opt');
    opts.push(b);
  });
  promptLine('小猪想说什么？',`指着中间的画，问乐心：「${f.say[1]}，还是${f.other[1]}？」`,'小猪不着急啦。它想说什么呢？');
  $('task').innerHTML='小猪<span>想说</span>什么？';
  speak(words);hold(900);
}
function pick(i){
  if(state!=='choose')return;
  const f=TALES[turn];
  if(i!==good){
    opts[i].disabled=true;opts[good].classList.add('hint');sfx.tap();
    cueLine('不算错。指着中间的画，和乐心再看一看。');
    speak(f.no);
    return;
  }
  state='busy';
  opts.forEach((o,n)=>{o.disabled=true;o.classList.remove('hint');o.classList.toggle('picked',n===i)});
  sfx.good();
  hold(12000);
  later(tell,900);
}
/* ---------- 乐心说一遍，妈妈听见了 ---------- */
function tell(){
  const f=TALES[turn],text=f.say[1];
  state='tell';
  opts.forEach(o=>o.remove());opts=[];
  stand(WIDE);bubble(sayBubble(text));
  promptLine(`说：${text}`,`等乐心说一说：「${text}。」说完点猪妈妈。不想说，大人说也可以。`,`乐心帮小猪说一说，${text}！`);
  $('task').innerHTML=`说：<span>${text}</span>`;
  speak(words);
  // 听完这句话，留一点工夫给乐心开口，再让妈妈亮起来
  holdVoice(1800,null,()=>mum?.classList.add('hint'));
}
function heard(){
  const f=TALES[turn];
  state='busy';turn++;
  mum.classList.remove('hint');mood(mum,'joy',0);
  wonder=add('bubble',WIDE.wonder,loveBubble());
  steps();sfx.tap();
  later(()=>{
    scene.innerHTML=eventArt(f.id,'after');scene.classList.add('fresh');
    if(f.id==='shoes')pig.innerHTML=pigArt(true);
    if(f.id==='soup')sfx.blow();else sfx.good();
    mood(pig,'joy',0);
    const r=pig.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height*.45,{n:8,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.7,up:r.height*.45,size:24});
  },1300);
  promptLine(f.ok,turn===TALES.length?'告诉乐心：「有时候要等一等，有时候不可以。说出来，我们一起想办法。」':'夸夸乐心：「你慢慢说，我就听懂啦！」',f.helped);
  speak(words);
  hold(12000);
  whenQuiet(3400,()=>later(()=>turn<TALES.length?upset():pause(),1700));
}

/* ---------- 一局的流程 ---------- */
function pair(face){
  clearStage();
  addPig([60,86,150,195]);addMum([186,24,196,255]);
  mood(pig,face,0);mood(mum,face,0);
}
function welcome(){
  clearLater();
  state='idle';turn=0;app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  pair('idle');
  promptLine('慢慢说','乐心平静的时候玩最好。先一起学会，着急的时候才用得上。','着急的时候，吹一口气，慢慢说。');
  $('task').innerHTML='慢慢<span>说</span>';
  $('sub').textContent='停一停，吹口气，说出来';
  area.innerHTML=`<button class="cta" id="start">${play}去看看</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  turn=0;
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();upset();
}
// 放下屏幕：真的吹一口气，真的说一句「我想……」，大人马上答应，让乐心尝到说出来有用。
function pause(){
  state='idle';app.className='pause';clearStage();
  add('duo',[60,20,280,256],together());
  promptLine('轮到我们啦！','乐心一说「我想要抱抱」，就马上抱一抱：「你说出来，我就懂啦！」','轮到我们啦！一起吹一口气，呼。再慢慢说，我想要抱抱！');
  speak(words);
  area.innerHTML='<div class="card"><p>一起<b>吹一口气</b>，<br>再说：<b>我想要抱抱！</b></p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();finish()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  pair('joy');
  if(bye)promptLine('小猪要回家啦','和小猪挥挥手：「下次见！」','小猪要回家啦。下次见！');
  else promptLine('说出来，就懂啦！','下次乐心着急，蹲下来轻轻说：「像小猪一样，先吹一口气。」','不用哭，慢慢说。说出来，妈妈就懂啦！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'停一停，吹口气，说出来。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：空格吹气、点妈妈；← → 选左边、右边那张卡
keys.main=()=>state==='breathe'?pig:state==='tell'?mum:null;
keys.left=()=>state==='choose'?opts[0]:null;
keys.right=()=>state==='choose'?opts[1]:null;
$('scene').innerHTML=room('#e2f3ec','#d3ebe1','#e8c49a','#d3a270');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
