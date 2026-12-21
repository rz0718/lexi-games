// 流程：伯伯种下苗苗 → 每天「乐心浇水 → 大人晒太阳 → 乐心说晚安 → 大人喊天亮」，天亮苗苗长一节
// → 有一天早上伯伯着急，想把苗苗拔一拔 → 最后开花结果，一句「慢慢长，别着急！」。
// 乐心一下、大人一下，轮流点；谁点都算数，轮流是大人带着走的。底部那行告诉大人这一步说什么、做什么。
const REST_AFTER=3; // 连种这么多棵后，结局换成「下次见」
const app=$('app'),area=$('activity'),plant=$('plant'),farmer=$('farmer');
const at=name=>app.classList.contains(name);
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
// 2：两张图（先浇水、再晒太阳），长三天，第一天之后伯伯着急；3：三张图，长五天。
const plots={2:{days:3,fable:1},3:{days:5,fable:2}};
const crops={
  向日葵:{end:'向日葵开花啦！',me:'我是向日葵！'},
  胡萝卜:{end:'胡萝卜长大啦！',me:'我是胡萝卜！'},
  玉米:{end:'玉米长大啦！',me:'我是玉米！'},
  番茄:{end:'番茄红红啦！',me:'我是番茄！'}
};
const order=['water','sun','moon'];
// 卡片：[字, 图, 谁来点]
const acts={water:['浇水',canArt,'乐心'],sun:['晒太阳',sunIcon,'大人'],moon:['晚安',moonIcon,'乐心'],wake:['天亮啦',wakeIcon,'大人']};
// 每一步：[标题, 底部给大人的话, 语音里「轮到谁、做什么」那一句]
const asks={
  water:['乐心浇浇水','大人说：滴答滴答。乐心点水壶。','乐心，浇浇水！'],
  sun:['大人晒太阳','换大人点太阳，再张开手臂抱抱乐心。','换大人，晒太阳！'],
  moon:['乐心说晚安','乐心点月亮，大人轻轻拍拍乐心：晚安。','换乐心，说晚安！'],
  night:['大人喊天亮','大人学公鸡：喔喔喔！再点「天亮啦」。','换大人，喊天亮！']
};
const grew='一起学小苗：蹲下来，慢慢站起来，长高高！';
let mode=2,kind='向日葵',stage=0,phase='intro',tired=false,grown=0,beats=[],dealt='';
try{if(localStorage.getItem('lexiSproutMode')==='3')mode=3}catch{}
// The four crops come round like a shuffled deck, never the same one twice in a row.
let bag=[],last='';
function deal(){
  if(!bag.length){bag=mix(Object.keys(crops));if(bag[0]===last)bag.push(bag.shift())}
  return last=bag.shift();
}
Object.assign(sfx,{
  shine(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.32,{at:i*.08,v:.035,type:'triangle',a:.03}));tone(1568,2093,.45,{at:.32,v:.012,a:.05})},
  grow(){tone(300,820,.42,{v:.05,a:.05});[1175,1568].forEach((f,i)=>tone(f,f,.14,{at:.32+i*.1,v:.022,type:'triangle'}))},
  chirp(){[0,.15,.42,.55].forEach((at,i)=>tone(2300+(i%2)*350,3100,.07,{at,v:.028,a:.006}))},
  rustle(){noise(2600,4400,.24,{v:.07,q:.9,a:.02});tone(660,990,.08,{at:.06,v:.03})},
  hum(){tone(262,294,.16,{v:.05,type:'triangle'});tone(330,392,.2,{at:.17,v:.05,type:'triangle'})},
  tug(){tone(250,640,.36,{v:.06,a:.03,type:'triangle'});noise(500,1500,.3,{v:.07,q:1.2,a:.05})},
  lull(){[784,659,523].forEach((f,i)=>tone(f,f,.42,{at:i*.2,v:.03,a:.05}))}
});

/* ---------- 画面 ---------- */
const growth=()=>stage/plots[mode].days;
function drawPlant(){
  plant.innerHTML=sprout(kind,growth(),{tired,asleep:at('night')||at('bye')});
  plant.setAttribute('aria-label',growth()>=1?kind:'小苗苗');
}
// The farmer dreams of the grown crop, in a bubble over his hat.
function drawFarmer(){
  farmer.innerHTML=farmerArt(at('night'))+`<div class="dream" aria-hidden="true">${sprout(kind,1,{fixed:'joy'})}</div>`;
}
function dots(){
  const n=plots[mode].days;
  $('dots').innerHTML=Array.from({length:n},(_,i)=>svg(flower(50,50,3,i<stage?'#ff8343':'#fffef5',i<stage?'#ffdf53':'#aec99c'),'0 0 100 100',i===stage-1?'class="bloom"':'')).join('');
  $('dots').setAttribute('aria-label',`长了${stage}天，共${n}天`);
}
function move(el,frames,opts){if(el&&!calm())el.animate(frames,opts)}
// Where the plant's head is on screen, for sparkles.
function headPoint(){
  const b=plant.getBoundingClientRect(),[hx,hy]=headAt(growth(),tired);
  return [b.x+b.width*(hx+80)/160,b.y+b.height*(hy+300)/320];
}
function stretch(k){move(plant.firstElementChild,[{transform:'none'},{transform:`scale(${2-k},${k})`,offset:.45},{transform:'none'}],{duration:850,easing:'ease-in-out'})}
function hop(who,up=6,times=2){
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  move(who.firstElementChild,frames,{duration:330*times});
}
function arrive(){[farmer,plant].forEach((who,i)=>move(who,[{scale:'.6',opacity:0},{scale:'1',opacity:1}],{duration:340,delay:i*90,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'backwards'}))}

/* ---------- 卡片 ---------- */
// Two cards by default (water, then sun; the moon comes on its own), all three on the harder level.
function shown(){
  if(phase==='night')return ['wake'];
  if(mode===3)return order;
  return phase==='moon'?['moon']:['water','sun'];
}
function cards(){
  const ids=shown(),set=ids.join();
  if(dealt!==set){
    dealt=set;
    area.innerHTML=`<div class="acts n${ids.length}">${ids.map(id=>{const [label,art,who]=acts[id];
      return `<button class="act" data-act="${id}" aria-label="${who}：${label}">${svg(art)}<span>${label}</span><em class="who ${who==='大人'?'big':'kid'}">${who}</em></button>`}).join('')}</div>`;
    area.querySelectorAll('.act').forEach(btn=>tap(btn,()=>act(btn.dataset.act),'act'));
  }
  // Only the next one glows; the ones already done get a tick.
  const want=order.indexOf(phase);
  area.querySelectorAll('.act').forEach(btn=>{
    const i=order.indexOf(btn.dataset.act);
    btn.classList.toggle('done',want>=0&&i>=0&&i<want);
    btn.classList.toggle('next',btn.dataset.act==='wake'||i===want);
    btn.classList.remove('nudge');
  });
}
function other(html){dealt='';area.innerHTML=html}
function say(step,first,cue=asks[step][1],title=asks[step][0]){
  promptLine(title,cue,asks[step][2]);
  speak(first+words);
}
function act(id){
  if(id==='wake')return wake();
  const want=order.indexOf(phase),i=order.indexOf(id);
  if(want<0)return;
  if(i!==want)return nudge(id,i,want);
  ({water,sun:shine,moon:sleep})[id]();
}
// Out of turn: name the card kindly, point at the one that is next, change nothing.
function nudge(id,i,want){
  const next=area.querySelector(`[data-act="${order[want]}"]`);
  sfx.tap();pop(area.querySelector(`[data-act="${id}"]`));
  next.classList.remove('nudge');void next.offsetWidth;next.classList.add('nudge');
  next.addEventListener('animationend',()=>next.classList.remove('nudge'),{once:true});
  speak((i<want?{water:'喝饱啦。',sun:'晒好啦。'}:{sun:'太阳等一等。',moon:'月亮等一等。'})[id]+{water:'先浇浇水。',sun:'该晒太阳啦。',moon:'该说晚安啦。'}[order[want]]);
}

/* ---------- 一天：浇水 → 晒太阳 → 晚安 → 天亮 ---------- */
function water(){
  const revive=tired;
  phase='sun';beats.push('water');tired=false;
  sfx.pour();later(sfx.gulp,800);
  const [hx,hy]=headAt(growth(),revive);
  plant.firstElementChild.insertAdjacentHTML('beforeend',pourArt(hx,hy));
  const fx=plant.querySelector('.pour');later(()=>fx.remove(),1500);
  // A tired sprout drinks, then stands up straight again.
  if(revive)later(()=>{drawPlant();sfx.grow();mood(plant,'joy',1400);move(plant.firstElementChild,[{transform:'scale(1,.86)'},{transform:'scale(1,1.06)',offset:.6},{transform:'none'}],{duration:600,easing:'ease-out'})},1150);
  else later(()=>{mood(plant,'joy',1300);stretch(1.06)},750);
  say('sun',revive?'咕嘟咕嘟，苗苗站起来啦！':'哗啦啦，喝水啦！');
  cards();hold(1700,area);
}
function shine(){
  phase='moon';beats.push('sun');
  sfx.shine();mood($('sun'),'joy',1700);mood(plant,'joy',1500);mood(farmer,'joy',1200);
  move($('sun'),[{transform:'none'},{transform:'scale(1.28) rotate(20deg)',offset:.5},{transform:'none'}],{duration:1300,easing:'ease-in-out'});
  app.classList.add('warm');later(()=>app.classList.remove('warm'),1500);
  stretch(1.1);
  const [x,y]=headPoint();burst(x,y,{n:6,colors:['#ffd43c','#ffb52e','#fff7c8'],spread:50,up:50,size:18});
  say('moon','暖暖的！');
  cards();hold(1700,area);
}
function sleep(){
  phase='night';beats.push('moon');
  app.classList.add('night');
  sfx.lull();later(sfx.snore,1200);
  drawPlant();drawFarmer();
  say('night','晚安，苗苗。呼——');
  cards();hold(2200,area);
}
function wake(){
  if(phase!=='night')return;
  const before=stemH(growth()),plot=plots[mode];
  stage++;beats.push('wake');
  app.classList.remove('night');
  drawPlant();drawFarmer();dots();
  sfx.chirp();later(sfx.grow,250);
  move($('sun'),[{transform:'translateY(45%)',opacity:0},{transform:'none',opacity:1}],{duration:900,easing:'ease-out'});
  move(plant.firstElementChild,[{transform:`scale(${before/stemH(growth())})`},{transform:'scale(1.05)',offset:.72},{transform:'none'}],{duration:900,easing:'ease-out'});
  const [x,y]=headPoint();burst(x,y,{n:8,colors:['#ffe066','#9be15d','#fffef4'],spread:60,up:70,size:20});
  if(stage===plot.days){
    // The whole ending is said in this tap; the finish screen follows on a timer.
    phase='end';
    const bye=grown+1>=REST_AFTER,c=crops[kind];
    promptLine(c.end,'抱一抱乐心，一起说：长大啦！',c.end+(bye?'苗苗要休息啦，下次见！':'慢慢长，别着急！'));
    speak('喔喔喔，天亮啦！'+words);
    mood(plant,'joy',0);mood(farmer,'joy',0);
    hold(2600,area);later(finish,1900);
    return;
  }
  if(stage===plot.fable)return fable();
  phase='water';
  say('water','喔喔喔，天亮啦！苗苗长高啦！',grew);
  cards();hold(1800,area);
}

/* ---------- 伯伯着急的那个早上 ---------- */
function fable(){
  phase='fable';
  mood(farmer,'wow',0);later(()=>hop(farmer,5,2),500);
  promptLine('拔一拔？等一等？','大人问：拔一拔，还是等一等？乐心选。','拔一拔，还是等一等？');
  speak('天亮啦！伯伯说：还这么小！'+words);
  other(`<div class="acts n2">${[['pull','拔一拔',pullIcon],['wait','等一等',waitIcon]].map(([id,label,art])=>
    `<button class="act pick" data-pick="${id}" aria-label="${label}">${svg(art)}<span>${label}</span></button>`).join('')}</div>`);
  // One shared key: two hands on the two cards make one choice.
  area.querySelectorAll('.pick').forEach(btn=>tap(btn,()=>choose(btn),'pick'));
  holdVoice(1800,area); // 问题问完，两张卡片才能点
}
function choose(btn){
  if(phase!=='fable')return;
  const pull=btn.dataset.pick==='pull';
  beats.push(pull?'pull':'wait');phase='water';
  btn.classList.add('yes');btn.parentNode.classList.add('chosen');
  clearTimeout(farmer._mood);delete farmer.dataset.mood;
  if(pull){
    // It is the farmer who pulls, and the farmer who learns: the sprout shoots up, then flops, tired.
    tired=true;sfx.tug();mood(plant,'wow',800);
    move(farmer.firstElementChild,[{transform:'none'},{transform:'translateX(10%) rotate(7deg)',offset:.3},{transform:'translateX(3%) rotate(-5deg)',offset:.65},{transform:'none'}],{duration:900});
    move(plant.firstElementChild,[{transform:'none'},{transform:'translateY(-13%) scale(.93,1.2)',offset:.4},{transform:'translateY(-9%) scale(.95,1.14)',offset:.8},{transform:'none'}],{duration:820,easing:'ease-out'});
    later(()=>{drawPlant();sfx.yawn();move(plant.firstElementChild,[{transform:'scale(1,1.12)'},{transform:'none'}],{duration:450,easing:'ease-out'})},820);
    say('water','嘿哟！哎呀，苗苗累了。慢慢等吧。','大人摸摸乐心：不着急，慢慢长。','苗苗累了');
    later(cards,1900);hold(2500,area);
  }else{
    sfx.good();mood(farmer,'joy',1600);mood(plant,'joy',1600);
    move(farmer.firstElementChild,[{translate:'0 0'},{translate:'0 3%'},{translate:'0 0'},{translate:'0 3%'},{translate:'0 0'}],{duration:760});
    const r=btn.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height*.42,{n:8,spread:r.width*.6,up:r.height*.55});
    say('water','对，慢慢来！','大人夸一夸：对，慢慢来！','对，慢慢来！');
    later(cards,1300);hold(1800,area);
  }
}

/* ---------- 开始、结局 ---------- */
function welcome(){
  clearLater();
  app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  phase='intro';stage=0;tired=false;beats=[];
  delete plant.dataset.mood;delete farmer.dataset.mood;
  drawPlant();drawFarmer();
  promptLine('拔苗助长','乐心点一下，大人点一下，轮流来。','伯伯种了小苗苗，一起帮它长大吧！');
  $('task').innerHTML='拔苗<span>助长</span>';
  $('sub').textContent='一起帮苗苗慢慢长大吧！';
  other(`<div class="modes" role="group" aria-label="每次几张图">
    ${[2,3].map(n=>`<button class="mode" data-mode="${n}" aria-pressed="${mode===n}">${svg(deck(n))}${n===2?'两张图 · 3天':'三张图 · 5天'}</button>`).join('')}
    </div><button class="cta" id="start">${play}种苗苗</button>`);
  area.querySelectorAll('.mode').forEach(btn=>tap(btn,()=>{
    mode=Number(btn.dataset.mode);
    try{localStorage.setItem('lexiSproutMode',mode)}catch{}
    area.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    sfx.tap();pop(btn);speak(mode===2?'两张图，种三天。':'三张图，种五天。');
  },'mode'));
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  kind=deal();stage=0;tired=false;beats=[];phase='water';
  app.className='day';$('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  delete plant.dataset.mood;delete farmer.dataset.mood;
  drawPlant();drawFarmer();dots();cards();arrive();
  sfx.tap();say('water','伯伯种了'+kind+'。');
  hold(1400,area);
}
function finish(){
  const bye=++grown>=REST_AFTER,c=crops[kind];
  if(bye)grown=0;
  app.className=bye?'finish bye':'finish';$('dots').hidden=true;$('home').hidden=true;
  drawPlant();drawFarmer();
  if(bye)promptLine('苗苗要休息啦','和苗苗挥挥手：下次见！','苗苗要休息啦，下次见！');
  else promptLine(c.end,'抱一抱乐心，一起说：长大啦！',c.end+'慢慢长，别着急！');
  $('sub').textContent=bye?'今天种了三棵，下次见！':'慢慢长，别着急！';
  other(bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再种一棵</button><button id="back">换个玩法</button>`);
  mood(farmer,'joy',0);
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();mood(plant,'joy',0);
    later(()=>{hop(farmer,7,2);hop(plant,4,2)},700);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// Characters answer with a short line and a sound; during a step the step follows, so it is not lost.
function chat(who,line,sound){
  tap(who,()=>{
    pop(who.firstElementChild);
    if(at('bye')){speak('下次见！');return}
    sound();
    speak(line()+(at('day')?words:''));
  },who.id);
}
chat(farmer,()=>at('night')?'呼——呼——':at('finish')?'谢谢乐心！':phase==='fable'?'好着急呀！':'我是伯伯！',
  ()=>{if(at('night'))sfx.snore();else{sfx.hum();if(phase!=='fable')mood(farmer,'joy',900)}});
chat(plant,()=>at('night')?'呼——呼——':tired?'我累了，想喝水。':growth()>=1&&!at('intro')?crops[kind].me:'我是苗苗！',
  ()=>{if(at('night'))sfx.snore();else if(tired)sfx.yawn();else{sfx.rustle();mood(plant,'joy',900)}});
$('scene').innerHTML=farm();
$('sun').innerHTML=sunshine();
$('night').innerHTML=stars()+'<div class="moon">'+moonshine()+'</div>';
// 键盘：空格 = 亮着的那张卡片（浇水 · 晒太阳 · 晚安 · 天亮啦）；「拔一拔 / 等一等」用 ← →。
keys.main=()=>at('day')?area.querySelector('.act.next'):null;
keys.left=()=>phase==='fable'?area.querySelector('.pick'):null;
keys.right=()=>phase==='fable'?area.querySelectorAll('.pick')[1]:null;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
