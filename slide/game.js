// 排队滑滑梯：三只小动物排成一队，乐心看一看轮到谁了，点它，它就爬上去滑下来，后面的往前走一步。
// 放下屏幕，两个人轮流玩一次；再来一只新朋友，它该排哪儿？排到后面，大家再滑一遍。
// 点到还没轮到的，它说「等一等」：等一等不是不能玩，是马上就轮到。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const CAST=['pig','duck','bear','rabbit'];
const ORD=['第一个','第二个','第三个'];
const LINE=[[160,264],[98,264],[36,264]]; // 排队的位置，脚踩在哪儿；第一个离梯子最近
const SHIFT=[[148,264],[94,264]];          // 新朋友来的时候，滑梯往右让一点（.panned），队伍前面、后面都空出来
const GAP={front:[204,226],back:[37,226]};
const FOOT=[221,264],TOP=[224,104],DOWN=[352,252],DONE=[[252,284],[306,290],[360,284]],NEWCOMER=[316,280];
const TOTAL=6;
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// state：idle 不在玩 · turn 等着点「轮到谁」 · slide 正在滑 · join 新朋友等着排队 · joined 排好了
let state='idle',queue=[],late='',riders={},gone=0,count=0,plays=0,spots=[];

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const place=(el,[x,y])=>{el.style.setProperty('--x',x);el.style.setProperty('--y',y)};
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
const icons=[];
function steps(){
  $('dots').innerHTML=Array.from({length:TOTAL},(_,i)=>i<icons.length?headArt(icons[i],'joy').replace('<svg',i===icons.length-1?'<svg class="bloom"':'<svg'):pending).join('');
  $('dots').setAttribute('aria-label',`滑了 ${icons.length} 次，一共 ${TOTAL} 次`);
}
function playground(){
  stage.innerHTML='';stage.className='';riders={};spots=[];
  for(const [cls,art] of [['lane',lane],['frame',slideArt()]]){
    const d=document.createElement('div');d.className='layer '+cls;d.innerHTML=art;stage.append(d);
  }
}
function rider(k,xy){
  const b=document.createElement('button');
  b.className='rider';b.setAttribute('aria-label',KIN[k]);b.innerHTML=riderArt(k);
  place(b,xy);stage.append(b);riders[k]=b;
  tap(b,()=>pick(k),'rider');
  return b;
}
// 队伍重新站好：点得到的那几个，第一个标上空格键
function lineUp(at=LINE){
  queue.forEach((k,i)=>{
    const b=riders[k];
    b.classList.remove('hint');b.classList.add('queued');place(b,at[i]);
    if(i===0&&state==='turn')b.dataset.key='空格';else delete b.dataset.key;
  });
}

/* ---------- 轮到谁啦？ ---------- */
function whose(){
  state='turn';app.className='play';area.innerHTML='';
  lineUp();
  const round=count<3?0:1,line=[
    ['大人先来：从梯子这边数起，「第一个，第二个，第三个。」再点第一个。','滑完一个，后面的往前走一步。问乐心：「轮到谁啦？」','最后一个等了好久。和乐心一起喊：「轮到你啦！」'],
    ['新的队伍排好了。问乐心：「谁排第一个？」','问乐心：「现在轮到谁啦？」','最后一个就是刚来的。它也等到啦！']][round][gone];
  if(gone===0)promptLine('谁排第一个？',line,(round?'':'大家排好队。')+'谁排第一个？');
  else promptLine('轮到谁啦？',line,'往前走一步。轮到谁啦？');
  $('task').innerHTML=gone===0?'谁排<span>第一个</span>？':'<span>轮到</span>谁啦？';
  steps();speak(words);
  hold(900);
}
function pick(k){
  const b=riders[k],i=queue.indexOf(k);
  if(state!=='turn'||i<0){
    pop(b);sfx.tap();
    remark(at('bye')?'下次见！':state==='join'&&k===late?'我也想玩！':`我是${KIN[k]}。`);
    return;
  }
  if(i>0){
    // 还没轮到：它说等一等，排在第一个的亮起来
    pop(b);sfx.tap();mood(b,'wow',1200);
    riders[queue[0]].classList.add('hint');
    cueLine('排在后面的要等一等。指着亮起来的那个：「它在最前面，轮到它。」');
    speak(`${KIN[k]}排在后面，等一等。`);
    return;
  }
  ride(k);
}
function ride(k){
  const b=riders[k],n=gone,quick=calm();
  state='slide';queue.shift();gone++;count++;
  b.classList.remove('hint','queued');delete b.dataset.key;b.classList.add('riding');
  promptLine(`${ORD[n]}，${KIN[k]}！`,'一起数「一、二、三」，再一起喊：「滑下来喽！」',`${ORD[n]}，${KIN[k]}！滑下来喽！`);
  speak(words);
  hold(14000);
  // 走到梯子边 → 爬上去 → 滑下来 → 站到一边
  place(b,FOOT);
  const plan=quick?[[0,()=>place(b,DONE[n])]]:[
    [520,()=>{b.classList.add('climb');place(b,TOP);[0,.2,.4,.6].forEach((at,i)=>tone(330+i*70,350+i*70,.09,{at,v:.05}))}],
    [1450,()=>{b.classList.remove('climb');b.classList.add('whee');place(b,DOWN);noise(500,2200,.75,{v:.12,q:.8,a:.1,h:.2});tone(880,330,.75,{v:.04,a:.05})}],
    [2350,()=>{b.classList.remove('whee');place(b,DONE[n]);sfx.plop(n)}]];
  plan.forEach(([ms,fn])=>later(fn,ms));
  later(()=>{
    b.classList.remove('riding');mood(b,'joy',0);
    icons.push(k);steps();
    const r=b.getBoundingClientRect();burst(r.x+r.width/2,r.y+r.height*.4,{n:7,spread:60,up:64});
  },quick?300:2700);
  whenQuiet(quick?1800:3300,()=>later(()=>queue.length?whose():count<TOTAL?pause():finish(),900));
}

/* ---------- 新朋友来了，排哪儿？ ---------- */
function join(){
  playground();
  stage.classList.add('panned');
  gone=0;state='join';app.className='play';area.innerHTML='';
  queue.forEach((k,i)=>rider(k,SHIFT[i]));lineUp(SHIFT);
  rider(late,NEWCOMER);
  const name=KIN[late];
  spots=['front','back'].map((w,i)=>{
    const b=document.createElement('button');
    b.className='gap';b.dataset.key=i?'←':'→';b.setAttribute('aria-label',i?'排到后面':'排到前面');
    b.innerHTML=placeMark;place(b,GAP[w]);stage.append(b);
    // 同一个 key：两只手同时点两个圈，只算一个
    tap(b,()=>stand(w),'gap');
    return b;
  });
  promptLine(`${name}排哪儿？`,`${name}刚刚来。问乐心：「它排前面，还是排后面？」`,`${name}来了，它也想玩。${name}排哪儿？`);
  $('task').innerHTML=`${name}<span>排哪儿</span>？`;
  steps();sfx.hop();speak(words);
  hold(900);
}
function stand(where){
  if(state!=='join')return;
  const name=KIN[late];
  if(where==='front'){
    // 不算错：说清楚前面已经有人在等了，后面那个圈亮起来
    spots[0].disabled=true;spots[1].classList.add('hint');sfx.tap();
    mood(riders[queue[0]],'wow',1500);
    cueLine(`${KIN[queue[0]]}先来的，已经在等了。一起看看队伍的最后面。`);
    speak(`${KIN[queue[0]]}先来的。后来的排后面。`);
    return;
  }
  state='joined';
  spots.forEach(s=>s.remove());spots=[];stage.classList.remove('panned');
  queue.push(late);lineUp();
  sfx.good();mood(riders[late],'joy',1800);
  promptLine(`${name}排到后面啦！`,`摸摸乐心的头：「${name}会排队，乐心也会排队。」`,`${name}排到后面啦！等一等，就轮到你。`);
  speak(words);
  hold(12000);
  whenQuiet(2600,()=>later(whose,1200));
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();
  state='idle';app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  playground();['pig','duck','bear'].forEach((k,i)=>rider(k,LINE[i]));
  promptLine('排队滑滑梯','小动物在排队。和乐心一起看看：轮到谁啦？','滑滑梯，真好玩！我们来排队吧！');
  $('task').innerHTML='<span>排队</span>滑滑梯';
  $('sub').textContent='一个一个来，等一等就轮到我';
  area.innerHTML=`<button class="cta" id="start">${play}去排队</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  const cast=shuffle([...CAST]);
  late=cast[3];queue=cast.slice(0,3);gone=0;count=0;icons.length=0;
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();playground();queue.forEach((k,i)=>rider(k,LINE[i]));
  whose();
}
// 放下屏幕：轮流。大人一下，乐心一下。
function pause(){
  const names=Object.keys(riders);
  state='idle';app.className='pause';
  promptLine('轮到我们啦！','大人跳一下，说：「轮到乐心啦！」乐心跳一下，说：「轮到你啦！」','轮到我们啦！我跳一下，你跳一下。');
  speak(words);
  area.innerHTML='<div class="card"><p>大人跳一下，<b>乐心</b>跳一下，<br>轮流来。</p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();queue=shuffle(names).slice(0,2);join()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  if(bye)promptLine('小动物要回家啦','和小动物挥挥手：「下次见！」','小动物要回家啦。下次见！');
  else promptLine('大家都玩到啦！','夸一夸乐心：「一个一个来，大家都玩到了。」再击个掌。','一个一个来，大家都玩到啦！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'排好队，等一等，每个人都有份。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：空格是排在第一个的；新朋友来了，← 是队伍后面，→ 是前面（和画面上的左右一样）
keys.main=()=>state==='turn'?riders[queue[0]]:null;
keys.left=()=>state==='join'?spots[1]:null;
keys.right=()=>state==='join'?spots[0]:null;
$('scene').innerHTML=backdrop()+`<div class="sun">${sunshine()}</div><div class="cloud">${cloudy}</div><div class="cloud two">${cloudy}</div><div class="grove">${grove()}</div><div class="grove two">${grove()}</div>`;
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
