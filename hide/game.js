// 小猫藏哪儿：先找小猫（窗帘后面、桌子下面、箱子里面），每找到一次就把地方说一遍；
// 放下屏幕，用小手学「上面、下面」；再反过来，小猫说想去哪儿，乐心听懂了点给它看（上面 / 下面，里面 / 外面）。
// 第一步是大人说、乐心听熟；第二步要靠听懂那个词才点得对，两步都不算对错。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const HIDES={curtain:['窗帘','后面'],table:['桌子','下面'],box:['箱子','里面']};
// 第二步的两个地方：圈在哪儿（圆心 x、y），小猫去了以后脚踩在哪儿
const SETS={
  table:{name:'桌子',spots:[{word:'上面',ring:[235,92],feet:[235,140]},{word:'下面',ring:[235,212],feet:[235,264]}]},
  box:{name:'箱子',spots:[{word:'里面',ring:[200,148],feet:[200,214]},{word:'外面',ring:[336,218],feet:[336,266]}]}
};
const TOTAL=6;
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// state：idle 不在玩 · seek 等着找 · found 找到了，正在说 · go 等着点地方 · there 到了，正在说
let state='idle',order=[],tasks=[],turn=0,goal=0,plays=0,spots={},rings=[],cat=null;

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const put=(el,[x,y,w,h])=>el.style.cssText=`left:${x/4}%;top:${y/3}%;width:${w/4}%;height:${h/3}%`;
const place=(el,[x,y])=>{el.style.setProperty('--x',x);el.style.setProperty('--y',y)};
const center=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]};
function meow(){tone(560,820,.13,{v:.04,a:.03});tone(820,470,.24,{at:.13,v:.045,a:.02})}
const rustle=()=>noise(900,2100,.22,{v:.1,q:.8,a:.03});
// 等这句话说完（至少 min 毫秒）再往下走。
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function sparkle(el,n=8){const [x,y,w]=center(el);burst(x,y,{n,spread:w*.6,up:w*.6})}
function steps(){
  $('dots').innerHTML=Array.from({length:TOTAL},(_,i)=>i===turn-1?pawDot(true).replace('<svg','<svg class="bloom"'):pawDot(i<turn)).join('');
  $('dots').setAttribute('aria-label',`玩了 ${turn} 次，一共 ${TOTAL} 次`);
}

/* ---------- 第一步：小猫在哪儿？ ---------- */
function hideouts(){
  stage.innerHTML='';spots={};rings=[];cat=null;
  Object.keys(HIDES).forEach((k,i)=>{
    const b=document.createElement('button');
    b.className='spot';b.dataset.key=['←','空格','→'][i];b.setAttribute('aria-label',HIDES[k][0]);
    b.innerHTML=boxed(HIDE_BOX[k],PLACE_ART[k]());
    put(b,HIDE_BOX[k]);stage.append(b);spots[k]=b;
    // 同一个 key：两只手同时点两个地方，只算一个
    tap(b,()=>peep(k),'spot');
  });
}
function cover(){
  Object.values(spots).forEach(b=>{b.classList.remove('opened','here','hint','found');b.disabled=false;delete b.dataset.mood});
}
function seek(){
  cover();
  state='seek';app.className='play';area.innerHTML='';
  spots[order[turn]].classList.add('here');
  promptLine('小猫在哪儿？',[
    '大人先来：指着露出来的地方问：「咦，这是谁呀？」再点一点。',
    '轮到乐心找。问乐心：「小猫在哪儿？」',
    '再找一次。请乐心先说一说，再点一点。'][turn],(turn?'':'小猫藏起来啦。')+'小猫在哪儿？');
  $('task').innerHTML='小猫在<span>哪儿</span>？';
  steps();rustle();speak(words);
  hold(900);
}
function peep(k){
  const b=spots[k],[thing,word]=HIDES[k];
  if(at('intro')){pop(b);meow();b.classList.toggle('opened');return}
  if(state!=='seek'){pop(b);return}
  b.classList.add('opened');rustle();
  if(k!==order[turn]){
    // 这里没有也不算错：打开看过了，把地方说一遍，小猫藏的那儿亮起来
    b.disabled=true;
    spots[order[turn]].classList.add('hint');
    cueLine(`${thing}${word}没有。指一指亮起来的地方：「小猫在那儿吗？」`);
    speak(`${thing}${word}没有。`);
    return;
  }
  state='found';turn++;
  cover();b.classList.add('opened','found');mood(b,'joy',0);
  meow();sparkle(b);steps();
  promptLine(`在${thing}${word}！`,`和乐心一起说：「在${thing}${word}！」`,`找到啦！小猫在${thing}${word}。`);
  $('task').innerHTML=`在${thing}<span>${word}</span>！`;
  speak(words);
  // 说完再留一会儿给乐心跟着说
  hold(12000);
  whenQuiet(2600,()=>later(()=>turn<order.length?seek():pause(),1600));
}

/* ---------- 第二步：小猫想去哪儿？ ---------- */
function visit(){
  const [kind,i]=tasks[turn-order.length],set=SETS[kind],to=set.spots[i];
  state='go';goal=i;app.className='play';area.innerHTML='';
  stage.innerHTML='';spots={};
  const layer=(id,art)=>{const d=document.createElement('div');d.id=id;d.className='layer';d.innerHTML=art;stage.append(d)};
  layer('thing',kind==='table'?bigTable():bigBox());
  cat=document.createElement('button');
  cat.id='cat';cat.setAttribute('aria-label','小猫');cat.innerHTML=catArt();
  place(cat,[52,266]);stage.append(cat);
  tap(cat,()=>{pop(cat);meow();remark('我是小猫，喵！')},'cat');
  if(kind==='box')layer('front',bigBoxFront());
  rings=set.spots.map((s,n)=>{
    const b=document.createElement('button');
    b.className='ring';b.dataset.key=n?'→':'←';b.setAttribute('aria-label',set.name+s.word);
    b.innerHTML=ringMark;place(b,s.ring);stage.append(b);
    tap(b,()=>send(n),'ring');
    return b;
  });
  const first=turn===order.length;
  promptLine(`小猫要去${set.name}${to.word}`,first?`大人先来：指一指，说「${to.word}」，再点一点。`:`问乐心：「${set.name}${to.word}在哪儿？」等乐心指一指。`,
    `小猫要去${set.name}${to.word}。`+(first?'帮帮小猫！':''));
  $('task').innerHTML=`小猫要去${set.name}<span>${to.word}</span>`;
  steps();meow();speak(words);
  hold(900);
}
function send(n){
  if(state!=='go')return;
  const [kind]=tasks[turn-order.length],set=SETS[kind],to=set.spots[n],b=rings[n];
  if(n!==goal){
    b.disabled=true;rings[goal].classList.add('hint');sfx.tap();
    cueLine(`这是${to.word}。小猫要去${set.spots[goal].word}，一起看看亮起来的圈。`);
    speak(`这是${set.name}${to.word}。`);
    return;
  }
  state='there';turn++;
  rings.forEach(r=>r.hidden=true);
  cat.classList.add('hopping');place(cat,to.feet);
  sfx.hop();mood(cat,'joy',0);steps();
  later(()=>{cat.classList.remove('hopping');sfx.plop(2);sparkle(cat)},calm()?0:620);
  promptLine(`小猫在${set.name}${to.word}！`,`问乐心：「小猫在哪儿？」等乐心说：「在${to.word}！」`,`到啦！小猫在${set.name}${to.word}。`);
  $('task').innerHTML=`小猫在${set.name}<span>${to.word}</span>！`;
  speak(words);
  hold(12000);
  whenQuiet(2600,()=>later(()=>turn<TOTAL?visit():finish(),1600));
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();
  state='idle';turn=0;app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  hideouts();spots.box.classList.add('opened','found');mood(spots.box,'joy',0);
  promptLine('小猫藏哪儿','和乐心一起找小猫，学说「里面、外面、上面、下面」。','小猫要和乐心捉迷藏！');
  $('task').innerHTML='小猫藏<span>哪儿</span>';
  $('sub').textContent='找一找，说一说：里面、上面、下面';
  area.innerHTML=`<button class="cta" id="start">${play}开始找</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  turn=0;order=shuffle(Object.keys(HIDES));
  const t=Math.round(Math.random()),b=Math.round(Math.random());
  tasks=[['table',t],['box',b],['table',1-t]];
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();hideouts();seek();
}
// 放下屏幕：小手放在头上面，再放到桌子下面。坐着就能玩。
function pause(){
  state='idle';app.className='pause';
  hideouts();spots.table.classList.add('opened','found');mood(spots.table,'joy',0);
  promptLine('轮到我们啦！','大人和乐心一起做，慢一点：小手举到头「上面」，再藏到桌子「下面」。','轮到我们啦！小手放在头上面。小手藏到桌子下面。');
  speak(words);
  area.innerHTML='<div class="card"><p>小手放在头<b>上面</b>，<br>小手藏到桌子<b>下面</b>。</p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();visit()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  hideouts();spots.box.classList.add('opened','found');mood(spots.box,'joy',0);
  if(bye)promptLine('小猫要睡觉啦','和小猫挥挥手：「下次见！」','小猫要回箱子里面睡觉啦。下次见！');
  else promptLine('都找到啦！','让乐心也藏一次，大人边找边说：「在门后面吗？在桌子下面吗？」','都找到啦！乐心真会找！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'小猫在箱子里面，跟你打招呼呢。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：← 空格 → 是左、中、右三个能藏的地方；第二步 ← → 是两个圈
keys.main=()=>state==='seek'?spots.table:null;
keys.left=()=>state==='seek'?spots.curtain:state==='go'?rings[0]:null;
keys.right=()=>state==='seek'?spots.box:state==='go'?rings[1]:null;
$('scene').innerHTML=room('#ffefcf','#ffe9c0','#e9c08a','#d9a868');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
