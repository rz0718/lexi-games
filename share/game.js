// 你一个，我一个：小熊坐在桌子对面分水果。小熊说「给我」，点小熊的盘子；说「给你」，点乐心自己的盘子。
// 游戏里开口说「我」「你」的一直是小熊：它说的「我」是小熊，「你」是乐心。
// 乐心自己开口时正好反过来：小熊说「这是你的」，乐心要说「我的」。
// 所以每一步给大人的那行字都写着请乐心接哪一句，这一句才是最要紧的练习。
const FRUITS=['苹果','香蕉','草莓','橘子','葡萄','桃子'];
const WORD={me:'我',you:'你'};
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const HELLO='我是小熊。你是乐心。';
const area=$('activity'),app=$('app'),table=$('table'),bear=$('bear'),bubble=$('bubble');
const plates={me:$('his'),you:$('mine')};
const at=name=>app.classList.contains(name);
// state：idle 不在分 · hello 小熊在介绍自己 · ask 等着点盘子 · give 水果正送过去，小熊在说是谁的
// order 这一局六个水果依次给谁 · fruits 依次是哪种水果 · turn 分到第几个 · got 两边各有几个
let state='idle',order=[],fruits=[],turn=0,got={me:0,you:0},plays=0,cur=null,poseTimer=0;

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const put=(el,[x,y,w,h])=>el.style.cssText=`left:${x/4}%;top:${y/3}%;width:${w/4}%;height:${h/3}%`;
const place=(el,[x,y])=>{el.style.setProperty('--x',x);el.style.setProperty('--y',y)};
// 舞台坐标换成屏幕上的点，给星星用。
function spot([x,y]){const r=table.getBoundingClientRect();return [r.x+x/400*r.width,r.y+y/300*r.height]}
// 小熊的手势和气泡里的字是一回事：拍着胸口就是「我」，指过来就是「你」。ms 之后放下手。
function pose(who,ms=0,back='rest'){
  clearTimeout(poseTimer);
  bear.dataset.pose=who;
  bubble.hidden=!WORD[who];
  if(WORD[who])bubble.innerHTML=bubbleArt(WORD[who]);
  if(ms)poseTimer=setTimeout(()=>pose(back),ms);
}
// 等这句话说完（至少 min 毫秒）再往下走：小熊的话不被下一个水果打断。
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function steps(){
  $('dots').innerHTML=fruits.map((f,i)=>i<turn?fruitArt(f).replace('<svg',i===turn-1?'<svg class="bloom"':'<svg'):pending).join('');
  $('dots').setAttribute('aria-label',`分了 ${turn} 个，一共 ${fruits.length} 个`);
}
function clearTable(){
  table.querySelectorAll('.fruit').forEach(el=>el.remove());
  cur=null;got={me:0,you:0};turn=0;
  Object.values(plates).forEach(p=>p.classList.remove('hint'));
  delete bear.dataset.mood;
}

/* ---------- 端上来一个水果：给我，还是给你？ ---------- */
function offer(){
  const who=order[turn],name=FRUITS[fruits[turn]];
  state='ask';app.className='play';area.innerHTML='';
  delete bear.dataset.mood;
  cur=document.createElement('button');
  cur.className='fruit';cur.setAttribute('aria-label',name);
  cur.innerHTML=fruitArt(fruits[turn]);
  place(cur,OFFER);table.append(cur);
  // 点水果本身不算给谁：小熊把话再说一遍。
  tap(cur,()=>{pop(cur);sfx.tap();speak(words,{soft:true})},'fruit');
  pose(who);
  promptLine(`${name}，给${WORD[who]}！`,
    who==='you'?'小熊说「给你」，是给乐心。请乐心点自己的盘子。':
    turn||plays?'小熊说「给我」，是给小熊。请乐心点小熊的盘子。':'大人先来：小熊说「给我」，是给小熊。点小熊的盘子。');
  $('task').innerHTML=`${name}，给<span>${WORD[who]}</span>！`;
  steps();sfx.bubble();
  // 开场的介绍还没说完的话，接在它后面说。
  speak(words,{queue:true});
  hold(800);
}
// target：点的是小熊那边（me）还是乐心这边（you）。
function choose(target,el){
  if(state!=='ask'){chat(target,el);return}
  const who=order[turn];
  if(target!==who){
    // 点错了不扣什么：小熊用名字把这个字说明白，对的那个盘子亮起来，两边都还能点。
    pop(el);sfx.tap();
    plates[who].classList.add('hint');
    cueLine(who==='me'?'小熊说的「我」，是小熊自己。一起看看亮起来的盘子。':'小熊说的「你」，是乐心。一起看看亮起来的盘子。');
    speak(who==='me'?'给我，是给小熊。':'给你，是给乐心。');
    return;
  }
  give();
}
function give(){
  const who=order[turn],name=FRUITS[fruits[turn]],n=got[who]++,f=cur;
  state='give';
  plates[who].classList.remove('hint');
  f.disabled=true;f.classList.add(who==='me'?'far':'near');
  place(f,SLOTS[who][n]);
  sfx.hop();mood(bear,'joy',0);
  later(()=>{
    sfx.plop(n);pop(plates[who]);
    const [x,y]=spot(SLOTS[who][n]);
    burst(x,y,{n:6,spread:who==='me'?40:64,up:who==='me'?46:70,size:who==='me'?15:20});
  },calm()?0:540);
  // 小熊说是谁的；乐心接的那一句，人称正好反过来。
  if(who==='me')promptLine(`这是我的${name}`,'指着小熊的盘子，请乐心对小熊说：「你的！」',`谢谢！这是我的${name}。`);
  else promptLine(`这是你的${name}`,'小熊说「你的」。请乐心拍拍自己，说：「我的！」',`给你！这是你的${name}。`);
  $('task').innerHTML=`这是<span>${WORD[who]}</span>的${name}`;
  speak(words);
  // 等小熊说完，再留一会儿给乐心开口，然后才端下一个。
  hold(12000);
  whenQuiet(2400,()=>later(next,1700));
}
function next(){
  turn++;steps();
  if(turn===fruits.length)finish();
  else if(turn===fruits.length/2)pause();
  else offer();
}
// 不在等着点盘子的时候：点小熊、点盘子，小熊顺口说一句，还是「我」和「你」。
function chat(target,el){
  pop(el);
  if(state==='give'||state==='hello')return;
  sfx.tap();
  if(at('bye')){remark('下次见！');return}
  const back=at('pause')?'me':'rest'; // 放下屏幕的那一页，小熊说完还是拍着胸口
  pose(target,1700,back);
  if(target==='me')remark(at('finish')?'这些是我的。':'我是小熊。');
  else remark(at('finish')?'这些是你的。':'这是你的盘子。');
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();clearTable();
  state='idle';
  app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  pose('rest');
  promptLine('你一个，我一个','小熊说「我」，是小熊；小熊说「你」，是乐心。陪乐心听一听，点一点。',HELLO+'我们一起分水果吧！');
  $('task').innerHTML='<span>你</span>一个，<span>我</span>一个';
  $('sub').textContent='和小熊分水果：给我，还是给你？';
  area.innerHTML=`<button class="cta" id="start">${play}开始分</button>`;
  tap($('start'),()=>start(true),'go');
}
// hello：从开始页进来，小熊先拍拍自己说「我」、指过来说「你」，再端水果。
function start(hello){
  clearLater();clearTable();
  // 一人三个。第一局头两个先各来一次：先「给我」（大人做个样子），再「给你」；后面的打乱。
  order=plays?shuffle(['me','me','me','you','you','you']):['me','you',...shuffle(['me','me','you','you'])];
  fruits=shuffle(FRUITS.map((_,i)=>i));
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  app.className='play';area.innerHTML='';
  sfx.tap();steps();
  if(!hello){offer();return}
  state='hello';
  pose('me');later(()=>pose('you'),1600);
  promptLine('我是小熊，你是乐心','小熊拍拍自己说「我」，指着乐心说「你」。',HELLO);
  $('task').innerHTML='<span>我</span>是小熊，<span>你</span>是乐心';
  speak(words);
  hold(12000);
  whenQuiet(3000,offer);
}
// 分到一半，放下屏幕：大人和乐心各自拍拍自己，说「我是……」。
function pause(){
  state='idle';app.className='pause';
  pose('me');delete bear.dataset.mood;
  promptLine('轮到我们啦！','大人先拍拍自己：「我是妈妈。」（或爸爸）再请乐心拍拍自己：「我是乐心。」','拍拍自己，说一说：我是谁？');
  speak(words);
  area.innerHTML=`<div class="card"><p>拍拍自己，说一说：<br>「<b>我</b>是谁？」</p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),()=>{sfx.tap();offer()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';
  app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  pose('rest');mood(bear,'joy',0);
  if(bye)promptLine('小熊要回家啦','和小熊挥挥手：「下次见！」','我有三个，你有三个。我要回家啦。下次见！');
  else promptLine('分完啦！','问乐心：「谁有三个？」等乐心拍拍自己说：「我有三个！」再击个掌。','我有三个，你有三个。分完啦！一起击个掌吧！');
  $('sub').textContent=bye?'今天分了三次，下次再来玩！':'小熊三个，乐心三个，一样多！';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再分一次</button><button id="back">回到开始</button>`;
  if(!bye){
    tap($('again'),()=>start(false),'go');
    sfx.win();confetti();
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

$('scene').innerHTML=backdrop()+`<div class="sun">${sunshine()}</div><div class="cloud">${cloudy}</div><div class="cloud two">${cloudy}</div><div class="grove">${grove()}</div><div class="grove two">${grove()}</div>`;
$('cloth').innerHTML=tableArt();
bear.innerHTML=bearArt();plates.me.innerHTML=farPlate();plates.you.innerHTML=nearPlate();
put(bear,boxes.bear);put(plates.me,boxes.his);put(plates.you,boxes.mine);put(bubble,boxes.bubble);
// 小熊和它的盘子是同一个意思：点哪个都算「给小熊」。同一个 key：两只手同时点两边，只算一次。
tap(bear,()=>choose('me',bear),'plate');
tap(plates.me,()=>choose('me',plates.me),'plate');
tap(plates.you,()=>choose('you',plates.you),'plate');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
