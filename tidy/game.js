// 送玩具回家：一个玩具来到跟前，乐心看一看它是哪一类，点它的家，它就回去。
// 先是车子和积木，放下屏幕真的收一个玩具，再是书和娃娃。
// 颜色故意混着来（红汽车、红积木），要看「它是什么」，不能只看颜色。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const TOYS={car:'小汽车',fire:'消防车',bus:'公交车',red:'红积木',yellow:'黄积木',blue:'蓝积木',story:'故事书',picture:'图画书',bear:'布小熊',rabbit:'布小兔',cat:'布小猫'};
const HOMES={
  garage:{name:'车库',kind:'车子',toys:['car','fire','bus'],done:'车子停在车库里。',slots:[[52,112],[118,112],[85,122]]},
  crate:{name:'积木箱',kind:'积木',toys:['red','yellow','blue'],done:'积木放在箱子里。',slots:[[50,86],[120,86],[85,82]]},
  shelf:{name:'书架',kind:'书',toys:['story','picture'],done:'书放在书架上。',slots:[[56,104],[114,104]]},
  bed:{name:'小床',kind:'娃娃',toys:['bear','rabbit','cat'],done:'娃娃睡在小床上。',slots:[[52,88],[118,88]]}
};
const PARTS=[['garage','crate'],['shelf','bed']];
const SPOT=[[12,2,170,150],[218,2,170,150]]; // 左右两个家在舞台上的格子
const NOW=[200,238],LATER=[[70,246],[330,246]];
const EACH=3,TOTAL=EACH*PARTS.length;
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// state：idle 不在玩 · ask 等着点家 · going 玩具正在回家
let state='idle',part=0,queue=[],turn=0,plays=0,homes=[],toys=[],stored={},icons=[];

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const put=(el,[x,y,w,h])=>el.style.cssText=`left:${x/4}%;top:${y/3}%;width:${w/4}%;height:${h/3}%`;
const place=(el,[x,y])=>{el.style.setProperty('--x',x);el.style.setProperty('--y',y)};
const homeOf=toy=>homes.findIndex(h=>HOMES[h.dataset.home].toys.includes(toy));
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function steps(){
  $('dots').innerHTML=Array.from({length:TOTAL},(_,i)=>i<icons.length?toyArt(icons[i]).replace('<svg',i===icons.length-1?'<svg class="bloom"':'<svg'):waiting).join('');
  $('dots').setAttribute('aria-label',`送回家 ${icons.length} 个，一共 ${TOTAL} 个`);
}
// 摆好两个家和地板。list 是还在地上的玩具。
function build(n,list){
  part=n;turn=0;queue=list;stored={};stage.innerHTML='';
  const r=document.createElement('div');r.className='layer';r.innerHTML=rug;stage.append(r);
  homes=shuffle([...PARTS[n]]).map((k,i)=>{
    const b=document.createElement('button');
    b.className='home';b.dataset.home=k;b.dataset.key=i?'→':'←';b.setAttribute('aria-label',HOMES[k].name);
    b.innerHTML=homeArt(k);put(b,SPOT[i]);stage.append(b);
    const f=document.createElement('div');
    f.className='front';f.innerHTML=homeFront(k);put(f,SPOT[i]);stage.append(f);
    // 同一个 key：两只手同时点两个家，只算一个
    tap(b,()=>choose(i),'home-pick');
    return b;
  });
  toys=list.map((k,i)=>{
    const b=document.createElement('button');
    b.className='toy';b.setAttribute('aria-label',TOYS[k]);b.innerHTML=toyArt(k);
    place(b,LATER[(i+1)%2]);stage.append(b);
    tap(b,()=>{pop(b);sfx.tap();remark(TOYS[k]+'。')},'toy');
    return b;
  });
}
// 每一关三个玩具：一类两个、一类一个，顺序打乱；两类都会出现。
function pack(n){
  const [a,b]=shuffle([...PARTS[n]]).map(k=>shuffle([...HOMES[k].toys]));
  return shuffle([...a.slice(0,2),b[0]]);
}

/* ---------- 它的家在哪儿？ ---------- */
function ask(){
  const k=queue[turn],name=TOYS[k],n=part*EACH+turn;
  state='ask';app.className='play';area.innerHTML='';
  homes.forEach(h=>{h.classList.remove('hint');h.disabled=false});
  toys.forEach((t,i)=>{if(i===turn){t.classList.add('now');place(t,NOW)}else if(i>turn)place(t,LATER[(i-turn)%2])});
  promptLine(`${name}的家在哪儿？`,
    n===0?`大人先来：「${name}是${HOMES[homes[homeOf(k)].dataset.home].kind}，它住哪儿呀？」再点它的家。`:
    turn===0?'换了两个新的家。先指一指：「书架放书，小床睡娃娃。」':
    turn===1?`轮到乐心送。问乐心：「${name}住哪儿？」`:`最后一个，请乐心先说一说「${name}」，再送它回家。`,
    `${name}要回家。${name}的家在哪儿？`);
  $('task').innerHTML=`<span>${name}</span>的家在哪儿？`;
  steps();sfx.bubble();speak(words);
  hold(900);
}
function choose(i){
  const h=homes[i],home=HOMES[h.dataset.home];
  if(state!=='ask'){pop(h);if(state==='idle'){sfx.tap();remark(`这是${home.kind}的家。`)}return}
  const k=queue[turn],right=homeOf(k);
  if(i!==right){
    // 不是这儿也不算错：说清楚这是谁的家，对的那个家亮起来
    pop(h);sfx.tap();h.disabled=true;homes[right].classList.add('hint');
    cueLine(`这儿是${home.kind}的家。一起看看亮起来的那个家，上面的牌子画着谁？`);
    speak(`这是${home.kind}的家。`);
    return;
  }
  state='going';
  const t=toys[turn],m=stored[i]=(stored[i]||0)+1,[sx,sy]=home.slots[m-1],[bx,by]=SPOT[i];
  homes.forEach(x=>x.classList.remove('hint'));
  t.disabled=true;t.classList.remove('now');t.classList.add('stored');place(t,[bx+sx,by+sy]);
  sfx.hop();icons.push(k);turn++;steps();
  later(()=>{
    sfx.plop(turn);pop(h);mood(t,'joy',0);
    const r=t.getBoundingClientRect();burst(r.x+r.width/2,r.y+r.height/2,{n:7,spread:60,up:60});
  },calm()?0:620);
  promptLine(`${TOYS[k]}回家啦！`,`和乐心一起说：「${TOYS[k]}，再见！」`,`${TOYS[k]}回家啦！${home.done}`);
  speak(words);
  hold(12000);
  whenQuiet(2400,()=>later(()=>turn<EACH?ask():part?finish():pause(),1300));
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();
  state='idle';icons=[];app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  build(0,pack(0));toys.forEach((t,i)=>{t.classList.add('mess');place(t,[[90,240],[200,252],[310,240]][i])});
  promptLine('送玩具回家','玩具都在地上。和乐心一起，一个一个送回家。','哎呀，玩具都在地上。我们送玩具回家吧！');
  $('task').innerHTML='送<span>玩具</span>回家';
  $('sub').textContent='看一看，它住哪个家？';
  area.innerHTML=`<button class="cta" id="start">${play}开始收</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  icons=[];
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();build(0,pack(0));ask();
}
// 放下屏幕：真的收一个玩具。这才是这个游戏最要紧的一步。
function pause(){
  state='idle';app.className='pause';
  promptLine('轮到我们啦！','陪乐心找一个真的玩具，问：「它住哪儿？」一起放回去，说：「谢谢乐心帮忙！」','轮到我们啦！找一个玩具，送它回家。');
  speak(words);
  area.innerHTML='<div class="card"><p>找一个<b>真的玩具</b>，<br>一起送它回家。</p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();build(1,pack(1));ask()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  if(bye)promptLine('玩具要休息啦','和玩具挥挥手：「下次见！」','玩具都回家休息啦。下次见！');
  else promptLine('收拾好啦！','夸一夸乐心做的事：「乐心把玩具都送回家了，屋子真干净！」再击个掌。','玩具都回家啦！屋子真干净！');
  $('sub').textContent=bye?'今天收了三次，下次再来玩！':'六个玩具，都回到自己的家。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再收一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：← → 选左边、右边的家；没有只拍一下的东西，空格不用
keys.main=()=>null;keys.space=false;
keys.left=()=>state==='ask'?homes[0]:null;
keys.right=()=>state==='ask'?homes[1]:null;
$('scene').innerHTML=room('#d9f0ed','#cfeae6','#ecca97','#d6aa6c');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
