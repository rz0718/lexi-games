// 小熊上厕所：小熊扭来扭去 → 点点小肚子，它说「我要尿尿！」→ 找到小马桶 → 脱裤裤，坐下来
// → 轮流等三下 → 擦一擦 → 冲一冲 → 洗洗手 → 放下屏幕，乐心也去坐一坐。
// 第二局换成拉便便。没有失败：选错了只是说说那是什么，没尿出来也没关系。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),den=$('den'),bear=$('bear'),thing=$('thing');
const at=name=>app.classList.contains(name);
// 每局不一样的话。hum：等的时候大人和乐心一起出的声。
const KINDS={
  pee:{
    title:'小熊扭来扭去',feel:'小熊扭来扭去，想尿尿啦。点点它的小肚子。',want:'我要尿尿！',where:'去哪里尿尿呢？',
    hum:'嘘——',splash:'叮叮咚咚！',
    waits:['嘘嘘，等一等。轮到乐心。','嘘嘘，慢慢来。我们一起等。','尿出来啦！叮叮咚咚！'],
    out:'尿出来啦！',done:'尿好啦，点点纸巾，擦一擦。',bye:'哗啦啦！尿尿，再见！',wave:'尿尿，再见！'
  },
  poo:{
    title:'小肚子咕噜咕噜',feel:'小肚子咕噜咕噜，想拉便便啦。点点小熊。',want:'我要拉便便！',where:'去哪里拉便便呢？',
    hum:'嗯——',splash:'扑通！',
    waits:['嗯嗯，等一等。轮到乐心。','嗯嗯，慢慢来。我们一起等。','便便出来啦！扑通！'],
    out:'便便出来啦！',done:'拉好啦！点点纸巾，擦一擦。',bye:'哗啦啦！便便，再见！',wave:'便便，再见！'
  }
};
// 每局陪小马桶一起出来的另一样东西。
const OTHERS=[
  {art:'hat',name:'小帽子',use:'这是小帽子，戴在头上的。'},
  {art:'shoe',name:'小鞋子',use:'这是小鞋子，穿在脚上的。'},
  {art:'bowl',name:'小碗',use:'这是小碗，吃饭用的。'}
];
// 等一等：[给大人的提示, 轮到谁, 牌子上的字]，说的是点完这一下以后。
const turns=[['baby','轮到乐心啦'],['both','一起等'],['both','出来啦']];
// stage: intro · feel 想上厕所了 · said 说出来了 · where 选一选 · found 找到小马桶 · pants 该脱裤裤了 · seat 坐下来
//   · wait 等一等 · out 出来了 · wipe 该擦了 · wiped · flush 该冲了 · flushed · wash 该洗手了 · washed · pause · finish
let stage='intro',kind='pee',waited=0,plays=0;

// 音效：比语音轻。
sfx.rumble=()=>[0,.2,.42].forEach((at,i)=>tone(120+i*22,190-i*12,.2,{at,v:.075,a:.04}));
sfx.shh=()=>noise(3600,2900,1,{v:.055,q:.7,a:.2,h:.4});
sfx.hmm=()=>tone(210,250,.7,{v:.05,a:.12,h:.25});
sfx.tinkle=()=>Array.from({length:9},(_,i)=>tone(900+Math.random()*700,1300+Math.random()*500,.08,{at:i*.11,v:.026,a:.008}));
sfx.flush=()=>{noise(700,2100,.7,{v:.17,q:.9,a:.08,h:.25});noise(2000,320,1.2,{at:.55,v:.17,q:1.2,a:.15,h:.3});[1.3,1.48,1.62].forEach((at,i)=>tone(300-i*30,180,.12,{at,v:.05}))};
sfx.water=()=>noise(1700,2300,1.7,{v:.085,q:.6,a:.1,h:1.1});
sfx.rustle=()=>[0,.17,.34].forEach(at=>noise(3800,2400,.14,{at,v:.075,q:.8,a:.02}));
sfx.ting=()=>[1568,2093].forEach((f,i)=>tone(f,f,.22,{at:i*.07,v:.02}));

function setStage(name){stage=name;app.dataset.stage=name}
// 小熊的样子：'sit' 坐在小马桶上，别的是站着时手放哪儿。
function pose(name,m){
  clearTimeout(bear._mood);delete bear.dataset.mood;
  bear.dataset.pose=name;bear.innerHTML=name==='sit'?sitArt():standArt(name);
  if(m)mood(bear,m,0);
}
// 舞台右边的东西；glow 是它身后的一圈亮光：现在该点它。
const THINGS={potty:['小马桶',()=>pottyArt()],used:['小马桶',()=>pottyArt(kind)],paper:['纸巾',()=>paperArt],sink:['水龙头',()=>sinkArt]};
function show(name){
  thing.hidden=!name;thing.className='';den.classList.toggle('pair',!!name);
  if(!name)return;
  const [label,art]=THINGS[name];
  thing.dataset.kind=name;thing.setAttribute('aria-label',label);thing.innerHTML=art();
  delete thing.dataset.mood;
  if(!calm())thing.firstElementChild.animate([{scale:'.5',opacity:0},{scale:'1',opacity:1}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'});
}
function glow(el){[bear,thing].forEach(b=>b.classList.toggle('glow',b===el))}
function hop(up=8,ms=460){if(!calm())bear.firstElementChild.animate([{translate:'0 0'},{translate:`0 -${up}%`},{translate:'0 0'}],{duration:ms})}
// 某个东西里的一个点（占它宽高的比例）在屏幕上的位置，给水珠和星星用。
function point(el,x=.5,y=.5){const r=el.getBoundingClientRect();return [r.x+r.width*x,r.y+r.height*y]}
// 大字从小熊头上冒出来：大人和乐心跟着一起说。
function shout(text,ms=1500){
  den.querySelectorAll('.shout').forEach(el=>el.remove());
  const b=document.createElement('b');
  b.className='shout';b.textContent=text;den.append(b);later(()=>b.remove(),ms);
}
function clearDen(){den.querySelectorAll('.shout').forEach(el=>el.remove());show('');glow(null)}
const turn=(k,text)=>`<div class="turn" id="turn"><i>${who[k]}</i><span>${text}</span></div>`;

function welcome(){
  clearLater();clearDen();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  pose('wave');show('potty');mood(thing,'joy',0);
  promptLine('小熊上厕所','问乐心：「小熊要去哪里呀？」再一起陪它去。','小熊要上厕所啦！');
  $('task').innerHTML='小熊<span>上厕所</span>';
  $('sub').textContent='说出来 · 坐一坐 · 洗洗手';
  area.innerHTML=`<button class="cta" id="start">${play}陪小熊去</button>`;
  tap($('start'),start,'go');
}
// 第一步：身体有感觉了。大人先点，做个捂肚子的样子。
function start(){
  clearLater();clearDen();
  kind=plays%2?'poo':'pee';waited=0;
  const k=KINDS[kind];
  app.className='play';setStage('feel');
  $('sub').textContent='';$('home').hidden=false;
  pose('hold');glow(bear);
  promptLine(k.title,'爸爸妈妈先点小熊的肚子，再摸摸乐心的：「小肚子胀胀的吗？」',k.feel);
  area.innerHTML=turn('grown','爸爸妈妈先点');
  sfx.rumble();speak(words);
  hold(1300,area);
}
// 第二步：说出来。整个游戏最要紧的一句话。
function say(){
  if(stage!=='feel')return;
  const k=KINDS[kind];
  setStage('said');glow(null);
  pose('up','wow');hop(6);shout(k.want,2300);
  promptLine(k.want,`和乐心一起大声说：「${k.want}」`,k.want);
  area.innerHTML='';
  sfx.good();speak(words);
  hold(2500);
  later(choose,2500);
}
// 第三步：去哪里。小马桶和另一样东西，乐心来选。
function choose(){
  const k=KINDS[kind],o=OTHERS[plays%OTHERS.length];
  setStage('where');pose('hold');
  promptLine(k.where,'轮到乐心啦！问一问：「小马桶在哪里？」',k.where);
  const cards=[`<button class="choice" data-pick="potty" aria-label="小马桶">${pottyCard}<b>小马桶</b></button>`,
    `<button class="choice" data-pick="other" aria-label="${o.name}">${DECOY[o.art]}<b>${o.name}</b></button>`];
  if(Math.random()<.5)cards.reverse();
  area.innerHTML=`<div class="choices">${cards.join('')}</div>`;
  area.querySelectorAll('.choice').forEach(b=>tap(b,()=>pick(b),'pick'));
  speak(words,{queue:true});
  hold(900,area);
}
function pick(btn){
  if(stage!=='where')return;
  if(btn.dataset.pick==='other'){
    const o=OTHERS[plays%OTHERS.length];
    btn.classList.add('no');btn.disabled=true;
    area.querySelector('[data-pick=potty]').classList.add('hint');
    promptLine('小马桶在哪里？','指一指亮起来的：「小马桶在这里！」',o.use+'小马桶在哪里？');
    sfx.bubble();speak(words);
    hold(900);
    return;
  }
  setStage('found');
  btn.classList.add('hint');pop(btn);mood(bear,'joy',0);hop();
  promptLine('对啦，小马桶！','和乐心一起说：「小马桶，你好！」','对啦，小马桶！');
  sfx.good();speak(words);
  const [x,y]=point(btn);burst(x,y,{n:7});
  hold(1900);
  later(pants,1900);
}
// 第四步：先脱裤裤，再坐下来。
function pants(){
  setStage('pants');
  pose('hold');show('potty');glow(bear);
  promptLine('先脱裤裤','爸爸妈妈点小熊，说：「脱裤裤，坐下来！」','先脱裤裤。点点小熊。');
  area.innerHTML=turn('grown','爸爸妈妈点');
  speak(words,{queue:true});
  hold(900,area);
}
function sit(){
  if(stage!=='pants')return;
  setStage('seat');clearDen();pose('sit');hop(10,520);
  promptLine('坐好啦！','小脚踩稳：「坐好啦！」','脱裤裤，坐下来！');
  area.innerHTML='';
  sfx.hop();speak(words);
  hold(2200);
  later(waiting,2200);
}
// 第五步：等一等。大人、乐心、一起，各点一下。
function waiting(){
  const k=KINDS[kind];
  setStage('wait');waited=0;glow(bear);
  promptLine('坐一坐，等一等',`爸爸妈妈先点小熊，一起轻轻说：「${k.hum}」`,'坐一坐，等一等。点点小熊。');
  area.innerHTML='<div id="dots" class="steps" role="img"></div>'+turn('grown','爸爸妈妈先点');
  dots();speak(words,{queue:true});
  hold(900,area);
}
function dots(){
  $('dots').innerHTML=[0,1,2].map(i=>waitIcon(i<waited,i===waited-1)).join('');
  $('dots').setAttribute('aria-label',`等了${waited}下，共3下`);
}
function hum(){
  if(stage!=='wait')return;
  const k=KINDS[kind],n=++waited,last=n===3;
  if(last){setStage('out');glow(null)}
  promptLine(last?k.out:k.hum,
    last?`拍拍手：「${k.out}」`:n===1?`轮到乐心点小熊，一起说：「${k.hum}」`:`最后一下，握着乐心的手点：「${k.hum}」`,
    k.waits[n-1]);
  speak(words);dots();
  $('turn').outerHTML=turn(...turns[n-1]);
  if(!last){
    shout(k.hum,1500);mood(bear,'wow',1500);
    kind==='pee'?sfx.shh():sfx.hmm();
    hold(1700);
    return;
  }
  shout(k.splash,1900);mood(bear,'joy',0);
  kind==='pee'?sfx.tinkle():sfx.plop();
  const [x,y]=point(bear,.5,.72);
  if(kind==='pee')burst(x,y,{n:7,art:drop,colors:['#ffd84a','#ffe97a'],spread:70,up:40,size:18,dur:800});
  later(()=>{const [x,y]=point(bear,.5,.3);sfx.good();burst(x,y,{n:8,spread:110})},900);
  hold(3000);
  later(wipe,3000);
}
// 第六步：擦一擦。
function wipe(){
  const k=KINDS[kind];
  setStage('wipe');pose('sit','joy');show('paper');glow(thing);
  promptLine('擦一擦','爸爸妈妈点纸巾，说：「从前往后，擦一擦。」',k.done);
  area.innerHTML=turn('grown','爸爸妈妈点');
  speak(words,{queue:true});
  hold(900,area);
}
function wiped(){
  if(stage!=='wipe')return;
  setStage('wiped');glow(null);thing.classList.add('pull');
  promptLine('擦干净啦！','说一说：「擦干净，穿裤裤！」','擦干净，穿裤裤！');
  area.innerHTML='';
  sfx.rustle();speak(words);
  later(()=>{pose('up','joy');hop();sfx.ting();show('used')},1100);
  hold(2700);
  later(flushing,2700);
}
// 第七步：冲一冲。乐心最爱按的一下。
function flushing(){
  setStage('flush');glow(thing);pose('rest');
  promptLine('冲一冲','轮到乐心啦！请乐心点小马桶：「冲一冲！」','轮到乐心啦！点点小马桶，冲一冲。');
  area.innerHTML=turn('baby','轮到乐心啦');
  speak(words,{queue:true});
  hold(900,area);
}
function flushed(){
  if(stage!=='flush')return;
  const k=KINDS[kind];
  setStage('flushed');glow(null);pose('wave','joy');
  thing.classList.add('go');
  promptLine('哗啦啦！',`一起挥挥手：「${k.wave}」`,k.bye);
  area.innerHTML='';
  sfx.flush();speak(words);
  later(()=>{const [x,y]=point(thing,.5,.6);burst(x,y,{n:8,art:drop,colors:['#7cc8f2','#c5ecf9','#fff'],spread:90,up:60,size:17,dur:800})},250);
  later(()=>{thing.innerHTML=pottyArt();thing.classList.remove('go');mood(thing,'joy',0);sfx.ting()},1700);
  hold(3200);
  later(washing,3200);
}
// 第八步：洗洗手。
function washing(){
  setStage('wash');pose('rest');show('sink');glow(thing);
  promptLine('洗洗手','握着乐心的手，一起点水龙头：「洗洗手！」','最后洗洗手。点点水龙头。');
  area.innerHTML=turn('both','一起点');
  speak(words,{queue:true});
  hold(900,area);
}
function washed(){
  if(stage!=='wash')return;
  setStage('washed');glow(null);pose('clasp','joy');
  thing.classList.add('on');bear.classList.add('scrub');
  promptLine('搓一搓，冲一冲','和乐心一起搓搓手：「搓一搓，搓一搓！」','搓一搓，冲一冲，小手香香的！');
  area.innerHTML='';
  sfx.water();speak(words);
  [200,900,1600].forEach(ms=>later(()=>{const [x,y]=point(bear,.5,.62);burst(x,y,{n:6,art:bubble,spread:70,up:80,size:18,dur:900})},ms));
  later(()=>{thing.classList.remove('on');bear.classList.remove('scrub');sfx.ting()},2500);
  hold(3500);
  later(pause,3500);
}
// 轮到乐心：放下屏幕，真的去小马桶上坐一坐。等多久都行，回来了大人再点「坐过啦」。
function pause(){
  clearDen();app.className='pause';setStage('pause');
  pose('wave','joy');
  promptLine('轮到乐心啦！','拍拍小肚子，问乐心：「想不想上厕所？」没有也没关系。','轮到乐心啦！拍拍小肚子，去坐一坐。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${goSit}</i><p><span>放下屏幕，</span><span>去小马桶上坐一坐。</span><span>没出来也没关系。</span></p></div><button class="cta" id="done">坐过啦</button>`;
  tap($('done'),finish,'go');
  hold(1200,area);
}
function finish(){
  if(stage!=='pause')return;
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  clearDen();
  if(bye){
    pose('wave','joy');
    promptLine('小熊去玩啦','和小熊挥挥手：「下次见！」','小熊去玩啦。下次见！');
  }else{
    pose('up','joy');
    promptLine('坐一坐，真棒！','抱抱乐心：「想上厕所，就告诉爸爸妈妈。」','坐一坐，真棒！想上厕所，就告诉爸爸妈妈。');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'想上厕所，就说出来。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  sfx.tap();speak(words);
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 小熊和右边的东西随时都能点：该点的时候往下走，不该点的时候只说一句顺口的话。
const HINTS={where:'小马桶在哪里？',wipe:'点点纸巾。',flush:'点点小马桶。',wash:'点点水龙头。'};
tap(bear,()=>{
  if(stage==='feel')return say();
  if(stage==='pants')return sit();
  if(stage==='wait')return hum();
  pop(bear.firstElementChild);
  if(at('bye'))return remark('下次见！');
  remark(HINTS[stage]||(stage==='intro'?'我是小熊。我会自己上厕所。':stage==='pause'?'轮到乐心啦！':stage==='finish'?'坐一坐，真棒！':''));
},'bear');
tap(thing,()=>{
  if(stage==='wipe')return wiped();
  if(stage==='flush')return flushed();
  if(stage==='wash')return washed();
  pop(thing.firstElementChild);
  if(stage==='intro')return remark('我是小马桶。请坐！');
  if(stage==='pants')remark('先脱裤裤。');
},'thing');
// 键盘：空格 = 现在该点的那个（小熊 · 纸巾 · 小马桶 · 水龙头）；← → 选卡片，play.js 自己会找。
keys.main=()=>['feel','pants','wait'].includes(stage)?bear:['wipe','flush','wash'].includes(stage)?thing:null;
$('scene').innerHTML=backdrop()+`<div class="deco">${towel}</div><div class="deco two">${ducky}</div>`;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
