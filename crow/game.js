// 流程：口渴 → 乐心点瓶子：够不着 → 乐心一颗、大人一颗，轮流放小石子，水一点点升高 → 一起点「喝水啦」→ 结局。
// 给两岁的乐心和爸爸妈妈一起玩：标题说轮到谁，底部那行告诉大人做什么、说什么。
// 难一点的那档地上多一片树叶：它浮在水上，水不变高，轻轻说一声就放到一边。
const area=$('activity'),crow=$('crow'),jar=$('jar'),box=$('stage'),app=$('app');
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const levels={3:{pebbles:3,extra:[]},5:{pebbles:5,extra:['树叶']}};
const cn='一两三四五',digits='一二三四五';
const CW=44,CH=CW*CROW.h/CROW.w; // 小乌鸦的宽和高，占舞台的百分比
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
const turn=k=>k%2?'大人':'乐心'; // 第 k 颗（从 0 数）谁来放：乐心先
const counting=k=>[...digits.slice(0,k)].join('、');
let mode=3,beat='intro',need=3,dropped=0,floated=[],items=[],tints=[],wins=0,jarNo=-1,J=jars[0],ask='',nudgeId=0;
try{if(localStorage.getItem('lexiCrowMode')==='5')mode=5}catch{}

Object.assign(sfx,{
  caw(){[0,.21].forEach(at=>{tone(720,500,.13,{at,v:.042,type:'triangle',a:.008});noise(1500,950,.1,{at,v:.035,q:4,a:.006})})},
  flap(){[0,.12].forEach(at=>noise(1200,520,.09,{at,v:.07,q:1.2,a:.01}))},
  clack(){tone(980,760,.05,{v:.045,type:'triangle',a:.003});tone(1460,1300,.03,{at:.04,v:.02,type:'triangle',a:.002})},
  plink(n=0){tone(1180+n*80,560,.13,{v:.055});noise(1100,2900,.14,{at:.03,v:.09,q:.8,a:.008});[.12,.21].forEach((at,i)=>tone(640+i*170,1120+i*210,.07,{at,v:.03}))},
  float(){noise(800,1500,.3,{v:.045,q:.7,a:.06});tone(660,880,.32,{at:.1,v:.025,a:.09})},
  idea(){[784,1175,1568].forEach((f,i)=>tone(f,f,.22,{at:i*.07,v:.034,type:'triangle'}))},
  hmm(){tone(330,450,.24,{v:.04,type:'triangle',a:.05})}
});

/* ---------- 小工具 ---------- */
// The title can carry a small face for whose turn it is.
function show(title,cue,voice=title,who){
  promptLine(title,cue,voice);
  if(who)$('task').insertAdjacentHTML('afterbegin',`<i class="who" aria-hidden="true">${whoArt[who]}</i>`);
}
function clearNudge(){clearTimeout(nudgeId);timers.delete(nudgeId);document.querySelectorAll('.nudge').forEach(el=>el.classList.remove('nudge'))}
// Nothing is said again when the child is idle: after a while the next thing to tap glows softly.
function nudge(sel,ms=5000){clearNudge();nudgeId=later(()=>document.querySelectorAll(sel).forEach(el=>el.classList.add('nudge')),ms)}
const bird=()=>crow.firstElementChild;
const water=()=>jar.querySelector('.water');
const levelAt=k=>J.low-(J.low-J.top)*k/need;
function level(y){water().style.transform=`translateY(${y}px)`}
function resetCrow(sleep=false){
  crow.getAnimations?.().forEach(a=>a.cancel());
  clearTimeout(crow._mood);delete crow.dataset.mood;delete crow.dataset.carry;crow.classList.remove('flying');
  crow.innerHTML=crowArt(sleep);
}
// Jar and crow sit in a square stage; the crow's feet go on the left of the rim.
function place(){
  const H=J.size,W=H*J.w/J.h,L=58-W/2,B=3;
  Object.assign(jar.style,{left:L+'%',bottom:B+'%',width:W+'%',height:H+'%'});
  const px=L+J.perch[0]/J.w*W,py=B+H*(1-J.perch[1]/J.h);
  const left=px-CROW.feet[0]/CROW.w*CW,bottom=py-(1-CROW.feet[1]/CROW.h)*CH;
  Object.assign(crow.style,{left:left+'%',bottom:bottom+'%',width:CW+'%',height:CH+'%'});
  Object.assign($('think').style,{left:Math.min(left+CW*.78,74)+'%',bottom:bottom+CH*.6+'%'});
}
function drawJar(){
  jar.innerHTML=svg(jarBody(J),`0 0 ${J.w} ${J.h}`,'preserveAspectRatio="xMidYMax meet"');
  level(J.low);place();
}
// Bowing into the jar: a turn about the feet that points the beak at the mouth, plus the shift that is left over.
function bow(dip=0){
  const j=J.size/J.h,c=CW/CROW.w;
  const vx=CROW.tip[0]-CROW.feet[0],vy=CROW.tip[1]-CROW.feet[1];
  const gx=(J.mouth[0]-J.perch[0])*j/c,gy=(J.mouth[1]-J.perch[1])*j/c;
  const want=Math.atan2(gy,gx),reach=Math.hypot(vx,vy);
  const x=(gx-reach*Math.cos(want))/CROW.w*100,y=(gy-reach*Math.sin(want))/CROW.h*100+dip;
  return `translate(${x}%,${y}%) rotate(${(want-Math.atan2(vy,vx))*180/Math.PI}deg)`;
}
// Two little stretches down into the jar, then back up.
function dipTwice(ms,deep){
  if(calm())return;
  bird().animate([{transform:'none'},{transform:bow(),offset:.26},{transform:bow(deep),offset:.42},{transform:bow(),offset:.56},{transform:bow(deep),offset:.7},{transform:bow(),offset:.84},{transform:'none'}],{duration:ms,easing:'ease-in-out'});
}
function dots(){
  const el=$('dots');
  el.innerHTML=Array.from({length:need},(_,i)=>svg(i<dropped?pebbleArt(i):pebbleHole,'0 0 100 100',i===dropped-1?'class="bloom"':'')).join('');
  el.setAttribute('aria-label',`放了${dropped}颗，共${need}颗`);
}
function tipAt(){const r=crow.getBoundingClientRect();return [r.left+r.width*CROW.tip[0]/CROW.w,r.top+r.height*CROW.tip[1]/CROW.h]}

/* ---------- 开始 ---------- */
function welcome(){
  clearLater();clearNudge();
  beat='intro';J=jars[(jarNo+1)%jars.length];
  app.className='intro';$('home').hidden=true;$('dots').hidden=true;
  resetCrow();drawJar();
  show('乌鸦喝水','乐心放一颗，大人放一颗，轮流来。','小乌鸦口渴了，一起帮帮它！');
  $('task').innerHTML='乌鸦<span>喝水</span>';
  $('sub').textContent='一起帮小乌鸦喝到水！';
  area.innerHTML=`<div class="modes" role="group" aria-label="放几颗石子">
    ${[3,5].map(n=>`<button class="mode" data-mode="${n}" aria-pressed="${mode===n}">${modeIcon(n)}${n===3?'3颗石子':'5颗 · 有树叶'}</button>`).join('')}
    </div><button class="cta" id="start">${play}去找水</button>`;
  area.querySelectorAll('.mode').forEach(btn=>tap(btn,()=>{
    mode=Number(btn.dataset.mode);
    try{localStorage.setItem('lexiCrowMode',mode)}catch{}
    area.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    sfx.tap();speak(mode===3?'三颗小石子。':'五颗小石子，还有一片树叶。');
  },'mode'));
  tap($('start'),start,'go');
}
function start(){
  clearLater();clearNudge();
  need=levels[mode].pebbles;dropped=0;floated=[];items=[];beat='look';ask='乐心，点点瓶子！';
  J=jars[++jarNo%jars.length];
  app.className='play thirsty';$('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  resetCrow();drawJar();dots();area.innerHTML='';
  show('小乌鸦口渴了','大人：扇扇风，说「好热呀！」','天好热，小乌鸦渴了。乐心，点点瓶子！','乐心');
  // The whole line goes out in this tap; the crow fluttering down onto the rim is only motion.
  sfx.tap();speak(words);
  if(!calm()){crow.animate([{transform:'translate(-70%,-60%) scale(.6)',opacity:0},{opacity:1,offset:.35},{transform:'none'}],{duration:760,easing:'cubic-bezier(.3,1.25,.5,1)'});later(sfx.flap,60)}
  hold(1400,area);
  nudge('#jar',4000);
}
// 点瓶子：低头去喝，够不着。
function reach(){
  if(beat!=='look')return;
  beat='reach';clearNudge();
  show('够不着呀','大人：指指瓶底，说「水在下面」。','水太少，够不着！放小石子吧。');
  speak(words);sfx.hmm();mood(crow,'wow',1700);
  dipTwice(1700,5);
  hold(2700,area);
  later(idea,calm()?600:1700);
}
// 想到办法：头上冒出一颗小石子，地上的石子滚出来。
function idea(){
  app.classList.remove('thirsty');
  mood(crow,'joy',1100);sfx.idea();
  const t=$('think');t.classList.add('on');later(()=>t.classList.remove('on'),1900);
  later(lay,calm()?100:450);
}
function lay(){
  beat='drop';ask='乐心，放一颗石子！';
  items=mix([...Array(need).fill('小石子'),...levels[mode].extra]);
  let p=0;tints=items.map(k=>k==='小石子'?p++:-1);
  area.innerHTML=`<div class="items${items.length>3?' many':''}">${items.map((k,i)=>
    `<button class="item" data-kind="${k==='小石子'?'pebble':'leaf'}" aria-label="${k}" style="--i:${i}">${svg(k==='小石子'?pebbleArt(tints[i]):leafArt,'0 0 100 100',`style="rotate:${(i*37)%24-12}deg"`)}</button>`).join('')}</div>`;
  // One shared key: two hands on two stones put in one stone, not two.
  area.querySelectorAll('.item').forEach((btn,i)=>tap(btn,()=>take(btn,i),'item'));
  show('乐心放一颗','大人：指一颗石子，「乐心，放这颗！」',ask,'乐心');
  nudge('.item:enabled',5000);
}

/* ---------- 放石子 ---------- */
function take(btn,i){
  if(beat!=='drop'||btn.disabled)return;
  btn.disabled=true;clearNudge();sfx.tap();
  if(items[i]!=='小石子')return leaf(btn);
  // The count goes up in the tap itself: touch one, say one.
  const k=++dropped,last=k===need,next=turn(k),tint=tints[i];
  dots();
  if(last){beat='fill';show(cn[k-1]+'颗！',`大人：一起数，「${counting(k)}」！`,cn[k-1]+'颗！水满啦！一起喝水吧！')}
  else{
    ask=next+'放一颗。';
    show(cn[k-1]+'颗！'+next+'放',next==='大人'?'大人放一颗，乐心看水变高。':`大人：一起数，「${counting(k)}」。`,cn[k-1]+'颗！'+ask,next);
  }
  speak(words);
  carry(btn,'pebble',tint,()=>sink(k-1,tint,last));
  hold(last?2600:1350,area);
  if(!last)nudge('.item:enabled',6500);
}
// 树叶：浮在水上，水不变高。说一声，放到一边；剩下的都是石子时，石子亮起来。
function leaf(btn){
  floated.push('树叶');
  const left=[...area.querySelectorAll('.item:enabled')],sure=left.every(b=>b.dataset.kind==='pebble');
  if(sure)left.forEach(b=>b.classList.add('highlight'));
  show('树叶浮起来啦','大人：指着树叶说，「浮起来啦」。','树叶浮起来了，水没变高。'+(sure?'看，亮亮的是石子！':'找找小石子？'));
  speak(words);
  carry(btn,'leaf',0,floatIn);
  hold(1500,area);
  nudge('.item:enabled',6500);
}
// The crow flies down to the thing, picks it up and flies back to the rim.
function carry(btn,kind,tint,then){
  crow.querySelector('.h-pebble').innerHTML=group('translate(122 64) scale(.34)',pebbleArt(tint));
  if(calm()){btn.classList.add('taken');sfx.clack();later(then,200);return}
  const [tx,ty]=tipAt(),b=btn.getBoundingClientRect();
  const c=crow.getBoundingClientRect();
  // The beak goes to the thing; the crow's body stays on screen.
  const dx=Math.max(b.left+b.width/2-tx,4-c.left),dy=b.top+b.height*.42-ty;
  crow.classList.add('flying');sfx.flap();
  crow.animate([{transform:'none'},{transform:`translate(${dx*.4}px,${dy*.3-40}px)`,offset:.2},{transform:`translate(${dx}px,${dy}px)`,offset:.4},
    {transform:`translate(${dx}px,${dy}px)`,offset:.52},{transform:`translate(${dx*.5}px,${dy*.4-50}px)`,offset:.76},{transform:'none'}],{duration:1150,easing:'ease-in-out'});
  later(()=>{btn.classList.add('taken');crow.dataset.carry=kind;sfx.clack()},470);
  later(sfx.flap,640);
  later(()=>{crow.classList.remove('flying');delete crow.dataset.carry;then()},1150);
}
// Let go above the mouth: a short fall to the rim, then the stone sinks inside, plink, ripple, the water rises.
function fall(art,size){
  if(calm())return;
  const [x,y]=tipAt(),r=jar.getBoundingClientRect(),top=r.top+J.rim[1]/J.h*r.height;
  const el=document.createElement('div');
  el.className='flying';el.innerHTML=svg(art);
  Object.assign(el.style,{left:x-size/2+'px',top:y-size*.2+'px',width:size+'px',height:size+'px'});
  document.body.append(el);
  el.animate([{transform:'none'},{transform:`translateY(${Math.max(0,top-y)}px) scale(.9)`,opacity:.9}],{duration:180,easing:'ease-in'}).onfinish=()=>el.remove();
}
function sink(i,tint,last){
  const s=jar.querySelectorAll('.stone')[i],[x,y]=J.spots[i],r=jar.getBoundingClientRect(),k=r.width/J.w;
  s.innerHTML=group(`translate(${x-17} ${y-18}) scale(.34)`,pebbleArt(tint));
  s.style.setProperty('--fx',((tipAt()[0]-r.left)/k-x)+'px');
  fall(pebbleArt(tint),34*k);
  later(()=>{s.classList.add('in');sfx.plink(i);splash();level(levelAt(i+1));mood(crow,'joy',800)},calm()?0:170);
  if(last)later(full,calm()?500:950);
}
function floatIn(){
  const f=jar.querySelector('.floater'),r=jar.getBoundingClientRect();
  f.querySelector('.drift').style.setProperty('--fall',(J.rim[1]-levelAt(dropped)-14)+'px');
  fall(leafArt,30*r.width/J.w);
  later(()=>{f.classList.add('in');sfx.float();splash(.5);mood(crow,'wow',900)},calm()?0:170);
}
function splash(size=1){
  if(calm())return;
  const [cx,,rx,ry]=J.rim;
  water().insertAdjacentHTML('beforeend',`<g class="splash" transform="translate(${cx} 0)"><ellipse class="ring" rx="${rx*.5*size}" ry="${ry*.7*size}" stroke="#ffffff" stroke-width="3"/>${
    size<1?'':[-1,0,1].map(k=>`<ellipse class="drip" cx="${k*8}" cy="-3" rx="2.6" ry="3.4" fill="#c4eaff" style="--dx:${k*10}px;--dy:${-14-(1-Math.abs(k))*9}px"/>`).join('')}</g>`);
  const g=water().lastElementChild;later(()=>g.remove(),900);
}

/* ---------- 喝水、结局 ---------- */
function full(){
  beat='drink';ask='一起点，喝水啦！';
  show('一起喝水吧','大人握着乐心的手，一起点「喝水啦」。','水满啦！'+ask);
  area.innerHTML=`<button class="cta" id="drink">${drop}喝水啦</button>`;
  tap($('drink'),drink,'drink');
  mood(crow,'wow',900);
  const r=jar.getBoundingClientRect();
  burst(r.left+r.width*J.rim[0]/J.w,r.top+r.height*J.top/J.h,{n:6,colors:['#ffffff','#a2dbff','#ffc93c'],spread:r.width*.3,up:60,size:18});
  nudge('#drink',4000);
}
function drink(){
  if(beat!=='drink')return;
  beat='drinking';clearNudge();
  const bye=wins+1>=REST_AFTER;
  show('喝到水啦！','大人：和乐心击个掌！',bye?'咕嘟咕嘟，喝饱啦！动动脑筋，就有办法！小乌鸦要休息啦，下次见！':'咕嘟咕嘟，喝到啦！动动脑筋，就有办法！');
  speak(words);
  mood(crow,'joy',0);dipTwice(1200,3);
  [330,650].forEach(ms=>later(sfx.gulp,ms));
  later(()=>{
    level(J.top+(J.low-J.top)*.2);
    const c=crow.getBoundingClientRect();
    burst(c.left+c.width*.6,c.top+c.height*.3,{n:5,art:heart,colors:['#f0644f','#ff9482'],spread:46,up:70,size:20});
  },700);
  hold(2300,area);
  later(finish,1300);
}
function finish(){
  const bye=++wins>=REST_AFTER;
  if(bye)wins=0;
  beat=bye?'bye':'end';
  app.className=bye?'finish bye':'finish';$('home').hidden=true;$('dots').hidden=true;
  if(bye){resetCrow(true);show('小乌鸦要休息啦','大人：和乐心挥挥手，「下次见！」',words);$('sub').textContent='喝饱啦，下次见！'}
  else{show('喝到水啦！','大人：和乐心击个掌，「我们做到啦！」',words);$('sub').textContent='动动脑筋，就有办法！';sfx.win();confetti();mood(crow,'joy',0)}
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>':`<button class="cta" id="again">${replay}再玩一次</button><button id="back">换个玩法</button>`;
  if(!bye)tap($('again'),start,'go');
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

/* ---------- 角色：点一下就回话 ---------- */
tap(crow,()=>{
  if(beat==='drink')return drink();
  pop(bird());
  if(beat==='bye'){sfx.snore();speak('呼……下次见！');return}
  sfx.caw();
  if(beat==='end'){mood(crow,'joy',0);speak('呱呱，谢谢乐心！');return}
  mood(crow,'joy',900);
  // While something is asked, the ask follows the crow's line so it is not lost.
  speak((beat==='intro'?'我是小乌鸦，呱呱！':'好渴呀，呱呱！')+(beat==='look'||beat==='drop'?ask:''));
},'crow');
tap(jar,()=>{
  if(beat==='look')return reach();
  if(beat==='drink')return drink();
  pop(jar.firstElementChild);sfx.bubble();
  speak(beat==='drop'?'水还不够高。'+ask:beat==='intro'?'瓶子里有一点点水。':beat==='bye'?'下次见！':'水满满的！');
},'jar');

$('scene').innerHTML=`<div class="sky">${sky()}</div><div class="land"><i class="tuft">${tufts}</i><i class="tuft other">${tufts}</i></div><div class="sun">${hotSun()}</div>`;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
$('field').insertAdjacentHTML('beforebegin','<div id="dots" class="steps" role="img"></div>');
box.insertAdjacentHTML('beforeend',`<div id="think" aria-hidden="true">${thought}</div>`);
// 键盘：空格 = 这一步要点的那个（瓶子 · 下一颗石子或树叶 · 喝水啦）。
keys.main=()=>beat==='look'?jar:beat==='drop'?area.querySelector('.item:enabled'):beat==='drink'?$('drink'):null;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
