// 小鸭慢慢走：小鸭去奶奶家，路上有石头、湿湿的地、楼梯、小木桥。
// 每到一处先停下来看一看、选怎么走，再一步一步走过去（点一下走一步，走三步）。
// 小鸭永远不会摔倒：选了不稳当的走法，或者点得太快，它张开翅膀晃一晃，站稳了再走。
// 点得快不算错，也不会走得更快：慢慢来，本来就是这个游戏要练的。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const COUNT=['一步！','两步！','三步！'];
// path：[站着看的地方, 第一步, 第二步, 第三步]，脚踩在哪儿
// good / bad：[卡片上的画, 卡片上的字, 选了以后说的话]
const ROAD=[
  {id:'stone',path:[[62,168],[134,180],[206,184],[280,180]],title:['有石头，','怎么走','？'],ask:'前面有一块石头。小鸭怎么走？',
   good:['around','绕过去','对，绕过去。'],bad:['run','跑过去','跑太快，会绊倒。'],past:'绕过石头啦！',
   cue:'大人先来：停一停，指着石头说：「看，有石头！」再点一点。'},
  {id:'puddle',path:[[62,168],[134,170],[206,170],[280,170]],title:['地上滑，','怎么走','？'],ask:'地上湿湿的，好滑呀。小鸭怎么走？',
   good:['slow','慢慢走','对，慢慢走。'],bad:['run','跑过去','地上滑，不能跑。'],past:'没有滑倒！',
   cue:'问乐心：「地上湿湿的，能跑吗？」等乐心指一指。'},
  {id:'stairs',path:[[62,168],[138,145],[193,117],[268,89]],title:['有楼梯，','怎么上','？'],ask:'前面有楼梯。小鸭怎么上去？',
   good:['rail','扶扶手','对，扶好扶手。'],bad:['jump','跳上去','楼梯上，不能跳。'],past:'走上来啦！',
   cue:'问乐心：「上楼梯的时候，小手扶哪里？」'},
  {id:'bridge',path:[[62,168],[142,170],[204,170],[266,170]],title:['过小桥，','看哪里','？'],ask:'前面有一座小木桥。小鸭看哪里？',
   good:['down','看脚下','对，看着脚下。'],bad:['bird','看小鸟','过桥的时候，要看脚下。'],past:'走过小桥啦！',
   cue:'小鸟真好看，过了桥再看。问乐心：「过桥要看哪里？」'}
];
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// state：idle 不在玩 · look 停下来选怎么走 · picked 选好了 · walk 一步一步走 · past 走过去了
// busy：这一步还没站稳
let state='idle',turn=0,pace=0,busy=false,slowed=false,plays=0,duckling=null,go=null,spot=null,opts=[],good=0;

const put=(el,[x,y,w,h])=>el.style.cssText=`left:${x/4}%;top:${y/3}%;width:${w/4}%;height:${h/3}%`;
const place=(el,[x,y])=>{el.style.setProperty('--x',x);el.style.setProperty('--y',y)};
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,100);else then()};
  later(tick,100);
}
function add(cls,html,label){
  const el=document.createElement(label?'button':'div');
  el.className=cls;if(label)el.setAttribute('aria-label',label);
  el.innerHTML=html;stage.append(el);return el;
}
function steps(){
  $('dots').innerHTML=ROAD.map((_,i)=>i===turn-1?footDot(true).replace('<svg','<svg class="bloom"'):footDot(i<turn)).join('');
  $('dots').setAttribute('aria-label',`走过了 ${turn} 处，一共 ${ROAD.length} 处`);
}
function clear(){stage.innerHTML='';opts=[];go=spot=duckling=null;busy=false}
function hatch(xy,w=68){
  duckling=add('duck',duckArt,'小鸭');duckling.style.setProperty('--w',w);place(duckling,xy);
  tap(duckling,()=>{
    if(state==='walk'){step();return}
    pop(duckling);sfx.tap();remark(at('bye')?'下次见！':'我是小鸭。');
  },'duck');
}
// 重新放一次动画：连着晃两次也看得见
function act(cls,ms){
  const el=duckling;
  el.classList.remove('waddle','sway');void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el._act);el._act=later(()=>el.classList.remove(cls),ms);
}
const wobble=()=>{act('sway',1100);[0,.18,.36].forEach((at,i)=>tone(520-i*50,430-i*40,.15,{at,v:.04}))};

/* ---------- 停一停，看一看：怎么走？ ---------- */
function look(){
  const r=ROAD[turn],[back,front]=SCENES[r.id];
  state='look';app.className='play';area.innerHTML='';clear();
  add('layer',wide(back));
  hatch([-30,r.path[0][1]]);
  if(front)add('layer front',wide(front));
  // 从左边走过来，停在前面
  void duckling.offsetWidth;place(duckling,r.path[0]);act('waddle',800);sfx.step();
  good=Math.random()<.5?0:1;
  const pair=good?[r.bad,r.good]:[r.good,r.bad];
  opts=pair.map(([art,text],i)=>{
    const b=add('opt',`<i>${HOW[art]}</i><span>${text}</span>`,text);
    put(b,[i?212:44,198,144,100]);b.dataset.key=i?'→':'←';
    // 同一个 key：两只手同时点两张，只算一张
    tap(b,()=>choose(i),'opt');
    return b;
  });
  const [a,b,c]=r.title;
  promptLine(a+b+c,r.cue,r.ask);
  $('task').innerHTML=`${a}<span>${b}</span>${c}`;
  steps();speak(words);
  hold(1000);
}
function choose(i){
  if(state!=='look')return;
  const r=ROAD[turn];
  if(i!==good){
    // 不算错：小鸭往前冲一点，晃一晃，站稳了退回来，稳当的那张亮起来
    const [x,y]=r.path[0],el=duckling;
    opts[i].disabled=true;opts[good].classList.add('hint');
    place(el,[x+22,y]);wobble();later(()=>place(el,[x,y]),1100);
    cueLine(`张开手，和小鸭一起晃一晃，再站稳。问乐心：「${r.good[1]}，好不好？」`);
    speak(`哎呀，晃一晃！${r.bad[2]}`);
    hold(1300);
    return;
  }
  state='picked';
  opts.forEach((o,n)=>{o.disabled=true;o.classList.remove('hint');o.classList.toggle('picked',n===i)});
  sfx.good();mood(duckling,'joy',1500);
  promptLine(r.good[1]+'！','一起说一遍：「慢慢走，不着急。」',`${r.good[2]}一步一步走。`);
  speak(words);
  hold(12000);
  whenQuiet(1500,()=>later(walk,300));
}

/* ---------- 一步一步走 ---------- */
function walk(){
  opts.forEach(o=>o.remove());opts=[];
  state='walk';pace=0;slowed=false;lockUntil=0;
  spot=add('spot',spotArt);
  go=add('opt go',`<i>${stepIcon}</i><span>走一步</span>`,'走一步');
  put(go,[122,198,156,100]);go.dataset.key='空格';
  tap(go,step,'go');
  promptLine('一步一步走','点一下，走一步。轮流点：大人一步，乐心一步。站稳了再走。','一步一步走。');
  $('task').innerHTML='<span>一步一步</span>走';
  ready();
}
function ready(){
  busy=false;go.classList.remove('busy');
  spot.hidden=false;place(spot,ROAD[turn].path[pace+1]);
}
function step(){
  if(state!=='walk')return;
  if(busy){
    // 太快了：晃一晃。每一处只说一次「慢一点」，说完、站稳了才走下一步
    wobble();
    if(!slowed){slowed=true;cueLine('太快啦，小鸭晃一晃。一起深吸一口气：「慢一点，站稳了。」');speak('慢一点，站稳再走。',{queue:true})}
    return;
  }
  const r=ROAD[turn],last=pace===2;
  busy=true;go.classList.add('busy');spot.hidden=true;
  pace++;place(duckling,r.path[pace]);act('waddle',800);
  if(r.id==='puddle')sfx.plop(pace);else sfx.step();
  if(last){past();return}
  speak(COUNT[pace-1]);
  whenQuiet(950,ready,5000);
}
function past(){
  const r=ROAD[turn];
  state='past';turn++;
  go.remove();
  promptLine(r.past,'拍拍手，夸夸乐心：「看好脚下，走得真稳！」',COUNT[2]+r.past);
  speak(words);
  hold(12000);
  later(()=>{
    mood(duckling,'joy',0);sfx.good();steps();
    const b=duckling.getBoundingClientRect();burst(b.x+b.width/2,b.y+b.height*.4,{n:7,spread:60,up:64});
  },850);
  whenQuiet(2400,()=>later(()=>turn===2?pause():turn<ROAD.length?look():finish(),900));
}

/* ---------- 一局的流程 ---------- */
function nanaHome(){
  clear();
  put(add('layer house',houseArt),[190,50,200,200]);
  put(add('nana',nanaArt),[172,122,108,140]);
}
function welcome(){
  clearLater();
  state='idle';turn=0;app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  clear();
  add('layer',wide(group('translate(0 60)',road()+rock(300,148,1.1))));
  hatch([150,244],150);
  promptLine('小鸭慢慢走','小鸭要去奶奶家。和乐心一起帮它看路，稳稳地走。','小鸭要去奶奶家。看好脚下，慢慢走！');
  $('task').innerHTML='小鸭<span>慢慢走</span>';
  $('sub').textContent='看脚下，扶一扶，一步一步走';
  area.innerHTML=`<button class="cta" id="start">${play}出发</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  turn=0;
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();look();
}
// 放下屏幕：拉着手慢慢走，说停就站稳
function pause(){
  state='idle';app.className='pause';clear();
  put(add('hands',handsArt),[60,30,280,230]);
  promptLine('轮到我们啦！','拉着乐心的手慢慢走，大人说：「停！」两个人一起站稳。','轮到我们啦！拉着手，慢慢走。听到停，就站稳。');
  speak(words);
  area.innerHTML='<div class="card"><p>拉着手，<b>慢慢走</b>，<br>大人说「停」，一起<b>站稳</b>。</p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();look()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  nanaHome();hatch([104,262],108);mood(duckling,'joy',0);
  if(bye)promptLine('小鸭要休息啦','和小鸭挥挥手：「下次见！」','小鸭要休息啦。下次见！');
  else promptLine('到奶奶家啦！','抱一抱乐心：「走路看脚下，走得真稳！」真的摔倒了也没关系，站起来再走。','到奶奶家啦！小鸭走得真稳！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'看好脚下，慢慢走，稳稳地到啦。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：← → 选左边、右边那张卡，空格走一步
keys.main=()=>state==='walk'?go:null;
keys.left=()=>state==='look'?opts[0]:null;
keys.right=()=>state==='look'?opts[1]:null;
$('scene').innerHTML=backdrop()+`<div class="sun">${sunshine()}</div><div class="cloud">${cloudy}</div><div class="cloud two">${cloudy}</div><div class="grove">${grove()}</div><div class="grove two">${grove()}</div>`;
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
