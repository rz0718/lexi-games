// 流程：乐心问一个朋友，大人问另一个 → 比一比谁大 → 问妈妈 → 乐心一步、大人一步蹚过河 → 把麦子送给妈妈。
// 语音只说「乐心 / 大人」；底部那行是留给大人照着做的事。轮到谁只是提示，谁点都算数。
const area=$('activity'),app=$('app'),pony=$('pony'),mom=$('mom'),big=$('big'),small=$('small');
const REST_AFTER=3; // 连送这么多袋麦子后，结局换成「下次见」
const friends={
  老牛:{call:'哞——',sound:'moo',line:'哞——水很浅，才到我的小腿。'},
  大象:{call:'嘟——',sound:'trumpet',line:'嘟——水很浅，才到我的小腿。'},
  小松鼠:{call:'吱吱！',sound:'chirp',line:'吱吱！水好深，会没过我的头！'},
  小青蛙:{call:'呱呱！',sound:'ribbit',line:'呱呱！水好深，会没过我的头！'},
  小鸭子:{call:'嘎嘎！',sound:'quack',line:'嘎嘎！水好深，会没过我的头！'}
};
const bigs=['老牛','大象'],smalls=['小松鼠','小青蛙','小鸭子'];
// 问句；答案是大个子（true）还是小个子；大人出题时比划的动作；答对后一起做的动作。
// 两张图只问大小；高矮只放进三张图。
const quizzes=[
  {q:'谁最大？',big:true,cue:'大人张开手臂：大——大的！',act:'一起张开手臂，大大的！',say:n=>n+'最大！'},
  {q:'谁最小？',big:false,cue:'大人缩成一团：小——小的！',act:'一起缩成一团，小小的！',say:n=>n+'最小！'},
  {q:'谁最高？',big:true,cue:'大人踮起脚：高——高的！',act:'一起踮起脚，高高的！',say:n=>n+'最高！'},
  {q:'谁最矮？',big:false,cue:'大人蹲下来：矮——矮的！',act:'一起蹲下来，矮矮的！',say:n=>n+'最矮！'}
];
// 小马每一步落在哪儿（河宽的百分比）；最后一步上岸，走到妈妈身边。knee：水到膝盖的那一步。
const walks={2:{at:[42,54,68],knee:2},3:{at:[38,45,52,59,68],knee:3}};
const START=22;
const turn=i=>i%2?'大人':'乐心'; // 第 i 下（从 0 数）轮到谁：乐心先
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
let mode=2,stage='intro',pair=[],quiz,asked=[],spoke=[],step=0,wins=0,todo='',nudger,delivered=false,napping=false;
try{if(localStorage.getItem('lexiPonyMode')==='3')mode=3}catch{}
// 洗牌发牌：一副用完再洗一副，新一副的第一张不和上一张一样，连着两局总会换朋友、换问题。
const decks={};
function deal(key,list){
  const d=decks[key]??={cards:[],last:null};
  if(!d.cards.length){d.cards=mix(list);if(d.cards[0]===d.last&&list.length>1)d.cards.push(d.cards.shift())}
  return d.last=d.cards.shift();
}

Object.assign(sfx,{
  splash(){noise(380,2400,.32,{v:.2,q:.9,a:.008});[.07,.16,.25].forEach((at,i)=>tone(520+i*170+Math.random()*80,940+i*210,.07,{at,v:.04}))},
  clop(){[0,.17].forEach((at,i)=>{tone(1150-i*180,820-i*120,.045,{at,v:.06,type:'triangle',a:.003});noise(2600,1600,.04,{at,v:.06,q:2,a:.002})})},
  moo(){tone(210,165,.75,{v:.06,type:'triangle',a:.08,h:.25});tone(420,330,.7,{v:.015,a:.08,h:.2})},
  trumpet(){tone(380,640,.32,{v:.05,type:'triangle',a:.03,h:.08});tone(760,1280,.3,{v:.015,a:.03})},
  chirp(){[0,.11,.22].forEach(at=>tone(1900,2500,.06,{at,v:.035,a:.005}))},
  ribbit(){[0,.16].forEach(at=>{tone(260,190,.1,{at,v:.06,type:'triangle',a:.01});noise(500,300,.08,{at,v:.06,q:4,a:.005})})},
  quack(){[0,.2].forEach(at=>{tone(620,440,.13,{at,v:.05,type:'triangle',a:.01});noise(1300,900,.1,{at,v:.05,q:3,a:.01})})},
  rise(){noise(260,900,.6,{v:.12,q:1.6,a:.2,h:.1});[.15,.3,.45].forEach((at,i)=>tone(320+i*90,520+i*110,.08,{at,v:.03}))},
  call(){tone(523,659,.22,{v:.045,type:'triangle',a:.02});tone(659,587,.3,{at:.22,v:.045,type:'triangle',a:.02})},
  neigh(){tone(700,1050,.12,{v:.04,type:'triangle',a:.02});tone(1050,620,.35,{at:.12,v:.04,type:'triangle',a:.02})}
});

// 水：一条半透明的带子，顶上一道白浪；高度由 --lvl 决定。
const crest='M0 6'+'q6.25 -6 12.5 0'.repeat(8);
const band=()=>`<i class="band">${svg(`<path d="${crest}V9H0Z" fill="#62bff073"/><path d="${crest}" stroke="#fff" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`,'0 0 100 9','preserveAspectRatio="none"')}</i>`;
function drawPony(){pony.innerHTML=draw('小马',{sack:!delivered,sleep:napping})+band()}
function dress(){
  [[big,pair[0]],[small,pair[1]]].forEach(([el,name])=>{
    el.innerHTML=draw(name)+band();el.setAttribute('aria-label',name);
    el.style.aspectRatio=cast[name].box.join('/');el.style.setProperty('--lvl',cast[name].wet*100+'%');
    el.classList.remove('wet');clearTimeout(el._dry);delete el.dataset.mood;
  });
}
function place(x,instant){
  if(instant)pony.style.transition='none';
  pony.style.setProperty('--x',x+'%');
  if(instant){void pony.offsetWidth;pony.style.transition=''}
}
// Only one thing glows at a time, and only after the child has been still for a while.
function nudge(...els){
  document.querySelectorAll('.nudge').forEach(el=>el.classList.remove('nudge'));
  clearTimeout(nudger);
  if(els.length)nudger=later(()=>els.forEach(el=>el?.isConnected&&el.classList.add('nudge')),4500);
}
// One sack by the mill for each trip this sitting.
function garden(){$('sacks').innerHTML=Array.from({length:wins},()=>sackArt).join('')}
function marks(){
  const spots=walks[mode].at;
  $('marks').innerHTML=spots.map((x,i)=>{
    const end=i===spots.length-1,done=i<step;
    return `<i class="mark${done?' done':''}${i===step?' next':''}" style="--x:${x}%">${end?shore:done?lily:ring}</i>`;
  }).join('');
}
// 一步一朵花：乐心走的是橙色，大人走的是蓝色。
function dots(){
  const n=walks[mode].at.length;
  $('dots').innerHTML=Array.from({length:n},(_,i)=>svg(flower(50,50,3,i<step?(i%2?'#5ab9e6':'#ff8343'):'#fffef5',i<step?'#ffdf53':'#aec99c'),'0 0 100 100',i===step-1?'class="bloom"':'')).join('');
  $('dots').setAttribute('aria-label',`走了${step}步，共${n}步`);
}
function bounce(el,up,ms,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  el.firstElementChild.animate(frames,{duration:ms});
}
function welcome(){
  clearLater();nudge();
  stage='intro';app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  delivered=false;napping=false;drawPony();place(START,true);pony.classList.remove('wet');
  delete pony.dataset.mood;delete mom.dataset.mood;
  todo='';garden();
  promptLine('小马过河','大人讲故事，乐心来点。一人一下，轮流来。','小马要过河啦！');
  $('task').innerHTML='小马<span>过河</span>';
  $('sub').textContent='帮小马把麦子送给妈妈！';
  area.innerHTML=`<div class="modes" role="group" aria-label="每题几张图">
    ${[2,3].map(n=>`<button class="mode" data-mode="${n}" aria-pressed="${mode===n}">${deck(n)}${n===2?'两张图 · 3步':'三张图 · 5步'}</button>`).join('')}
    </div><button class="cta" id="start">${play}出发啦</button>`;
  area.querySelectorAll('.mode').forEach(btn=>tap(btn,()=>{
    mode=Number(btn.dataset.mode);
    try{localStorage.setItem('lexiPonyMode',mode)}catch{}
    area.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    sfx.tap();speak(mode===2?'两张图，走三步。':'三张图，走五步。');
  },'mode'));
  tap($('start'),start,'go');
}
function start(){
  clearLater();nudge();
  stage='ask';asked=[false,false];spoke=[0,0];step=0;delivered=false;napping=false;
  pair=[deal('big',bigs),deal('small',smalls)];
  quiz=quizzes[deal('quiz'+mode,mode===3?[0,1,2,3]:[0,1])];
  app.className='ask';$('sub').textContent='';$('home').hidden=false;$('dots').hidden=true;
  dress();drawPony();place(START,true);pony.classList.remove('wet');
  delete pony.dataset.mood;delete mom.dataset.mood;
  garden();marks();
  if(!calm())[big,small].forEach((el,i)=>el.animate([{scale:'.6',opacity:0},{scale:'1',opacity:1}],{duration:360,delay:i*120,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'backwards'}));
  todo='问问朋友：水深吗？乐心先问。';
  promptLine('乐心先问：水深吗？','大人指一指，乐心点一点。',(wins?'再送一袋麦子！':'小马送麦子给妈妈，要过河啦！')+todo);
  area.innerHTML=`<div class="pals">${pair.map((name,k)=>
    `<button class="pal" data-k="${k}" aria-label="问问${name}">${portrait(name)}<span>问问${name}</span></button>`).join('')}</div>`;
  area.querySelectorAll('.pal').forEach((btn,k)=>tap(btn,()=>askFriend(k),k?'small':'big'));
  sfx.tap();speak(words);
  hold(1400,area);
  nudge(...area.querySelectorAll('.pal'));
}
// The friend shows where the water comes on its own body: the big one is standing
// in it up to the shin; the small one stays on the bank and the water only rises
// behind it for a moment, to show "over my head".
function show(k){
  const el=k?small:big,name=pair[k];
  sfx.rise();later(()=>sfx[friends[name].sound](),140);
  el.classList.add('wet');mood(el,k?'wow':'joy',1500);pop(el.firstElementChild);
  if(k){clearTimeout(el._dry);el._dry=later(()=>el.classList.remove('wet'),2000)}
}
function askFriend(k){
  if(stage!=='ask')return;
  const name=pair[k],other=pair[1-k],now=performance.now();
  // The same friend tapped again while it is still talking: it waves and makes its sound,
  // but its line is not cut off and started over.
  if(asked[k]&&now-spoke[k]<3600){pop((k?small:big).firstElementChild);sfx[friends[name].sound]();return}
  spoke[k]=now;asked[k]=true;show(k);
  const card=area.querySelector(`.pal[data-k="${k}"]`);
  if(card&&!card.classList.contains('asked')){
    card.classList.add('asked');card.querySelector('.turn')?.remove();
    card.innerHTML=portrait(name,{water:true})+`<span>${k?'水好深':'水很浅'}</span>`;
    card.setAttribute('aria-label',name+(k?'说水好深':'说水很浅'));
  }
  if(asked[0]&&asked[1]){
    stage='asked';todo=quiz.q;
    promptLine('一个说浅，一个说深',quiz.cue,friends[name].line+'一个说浅，一个说深。'+quiz.q);
    speak(words);nudge();
    // The cards come up once the question has been asked, not while the friend is still answering.
    holdVoice(2500,area,askQuiz);
    return;
  }
  const rest=area.querySelector(`.pal[data-k="${1-k}"]`);
  if(rest&&!rest.querySelector('.turn'))rest.insertAdjacentHTML('beforeend','<b class="turn">大人</b>');
  todo='换大人，问问'+other+'。';
  promptLine('换大人问'+other,`大人点${other}，乐心学：${friends[other].call}`,friends[name].line+todo);
  speak(words);hold(1500,area);
  nudge(rest,k?big:small);
}
function askQuiz(){
  stage='quiz';app.className='quiz';
  clearTimeout(small._dry);small.classList.remove('wet');
  const right=quiz.big?pair[0]:pair[1];
  const names=mix(mode===2?[...pair]:[pair[0],'小马',pair[1]]);
  promptLine(quiz.q,quiz.cue);
  // Each animal is drawn at its own size, feet on one line: the answer can be seen, not just known.
  area.innerHTML=`<div class="choices ${mode===3?'three':''}">${names.map(name=>
    `<button class="choice" aria-label="${name}">${portrait(name,{real:true})}<span>${name}</span></button>`).join('')}</div>`;
  const cards=[...area.querySelectorAll('.choice')];
  // One shared key: two hands slapping two cards count as a single answer.
  cards.forEach((btn,i)=>tap(btn,()=>names[i]===right?correct(btn,right):wrong(btn,names[i],cards,right),'choice'));
}
function called(name){
  const tall=/高|矮/.test(quiz.q);
  if(name==='小马')return tall?'小马不高也不矮。':'小马不大也不小。';
  return name+(name===pair[0]?(tall?'高高的。':'大大的。'):(tall?'矮矮的。':'小小的。'));
}
function wrong(btn,name,cards,right){
  if(stage!=='quiz')return;
  // Name it kindly, set it aside, ask again. When one card is left it lights up and is named too.
  btn.disabled=true;sfx.tap();mood(pony,'wow',800);
  const open=cards.filter(b=>!b.disabled),sure=open.length===1;
  if(sure)open[0].classList.add('highlight');
  $('cue').textContent=sure?'一起看看亮起来的那张。':called(name)+quiz.q;
  speak(called(name)+(sure?'看，亮起来的是'+right+'。':quiz.q));
  hold(900);
}
function correct(btn,right){
  if(stage!=='quiz')return;
  stage='quizzed';todo='问问妈妈。';
  btn.classList.add('yes');btn.parentNode.classList.add('done');
  const praise=quiz.say(right),el=right===pair[0]?big:small;
  promptLine(praise,quiz.act,praise+quiz.act+'再问问妈妈。');
  const r=btn.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.42,{n:8,spread:r.width*.6,up:r.height*.55});
  sfx.good();speak(words);mood(el,'joy',1800);mood(pony,'joy',1500);pop(el.firstElementChild);
  hold(2400);later(askMom,2000);
}
function askMom(){
  stage='mom';app.className='mom';
  promptLine('问问妈妈','大人学妈妈说：自己试一试！');
  area.innerHTML=`<button class="pal mom-card" aria-label="问问妈妈">${portrait('妈妈')}<span>问问妈妈</span></button>`;
  tap(area.firstElementChild,talk,'mom');
  nudge(area.firstElementChild,mom);
}
function talk(){
  if(stage!=='mom')return;
  stage='told';todo='乐心先走。';nudge();
  mood(mom,'joy',2200);sfx.call();bounce(mom,5,700,2);
  promptLine('自己试一试','大人学妈妈说：自己试一试！','妈妈说：自己试一试，就知道啦！'+todo);
  speak(words);hold(2200,area);later(cross,1900);
}
function cross(){
  stage='cross';app.className='cross';$('dots').hidden=false;
  dots();marks();
  todo='点点小马，乐心走一步。';
  promptLine('乐心走一步','乐心踏踏脚：嗒嗒！');
  area.innerHTML=`<button class="cta" id="walk">${hoofIcon}<span>乐心走一步</span></button>`;
  tap($('walk'),stride,'step');
  nudge(pony);
}
// Every step is a beat of its own: a splash, the pony lands, a flower opens up top.
function stride(){
  if(stage!=='cross')return;
  const {at:spots,knee}=walks[mode],n=spots.length,s=++step,last=s===n;
  place(spots[s-1]);pony.classList.toggle('wet',!last);
  bounce(pony,9,760);splash(spots[s-1],last);
  dots();marks();
  if(last)return arrive();
  const [title,line]=s===1?['下水啦','哗啦！下水啦。']:s===knee?['水到膝盖','水到膝盖！不深，也不浅。']:s===n-1?['快到啦','快到啦！']:['嗒嗒','嗒嗒，走一步！'];
  const next=turn(s);
  todo='换'+next+'走。';
  promptLine(title,s===knee?'大人摸摸乐心的膝盖：水到这儿！':next+'踏踏脚：嗒嗒！',line+todo);
  $('walk').lastChild.textContent=next+'走一步';
  speak(words);
  if(s===knee){later(kneeFx,800);hold(2600,area)}else hold(1700,area);
  nudge(pony,$('walk'));
}
function splash(x,dry){
  if(dry){later(sfx.clop,350);return}
  sfx.splash();later(sfx.clop,300);
  later(()=>{
    const r=pony.getBoundingClientRect();
    burst(r.x+r.width/2,r.bottom-r.height*.12,{n:7,art:drop,colors:['#7fd0f5','#bfeaff','#ffffff'],spread:r.width*.5,up:r.height*.45,size:16,dur:700});
    if(calm())return;
    const ripple=document.createElement('i');
    ripple.className='ripple';ripple.style.setProperty('--x',x+'%');ripple.innerHTML=ring;
    $('river').append(ripple);
    ripple.animate([{scale:'.4',opacity:1},{scale:'1.5',opacity:0}],{duration:800,easing:'ease-out'}).onfinish=()=>ripple.remove();
  },600);
}
// The water line on the pony's knee shines, so "到膝盖" can be seen.
function kneeFx(){
  pony.classList.add('knee');later(()=>pony.classList.remove('knee'),1600);
  const r=pony.getBoundingClientRect();
  burst(r.x+r.width*.6,r.bottom-r.height*.27,{n:6,spread:r.width*.3,up:r.height*.3,size:16});
}
function arrive(){
  stage='arrived';todo='';nudge();
  const bye=++wins>=REST_AFTER;
  promptLine('过河啦！','和乐心击个掌：我们过河啦！','过河啦！麦子送到啦。'+(bye?'小马要休息啦，下次见！':'自己试一试，就知道啦！'));
  speak(words);
  $('walk').disabled=true;
  mood(pony,'joy',0);mood(mom,'joy',0);
  later(deliver,1000);
  hold(2600,area);later(()=>finish(bye),2300);
}
// The sack goes from the pony's back to the pile by the mill.
function deliver(){
  const from=pony.querySelector('.sack')?.getBoundingClientRect();
  delivered=true;drawPony();
  const pile=$('sacks');
  if(from&&!calm()){
    const fly=document.createElement('div'),to=pile.getBoundingClientRect();
    fly.className='flying';fly.innerHTML=sackArt;
    Object.assign(fly.style,{left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'});
    document.body.append(fly);
    const dx=to.right-from.x-from.width*.7,dy=to.bottom-from.bottom;
    fly.animate([{transform:'none'},{transform:`translate(${dx*.5}px,${dy-40}px) rotate(-12deg)`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.6)`,opacity:.4}],{duration:520,easing:'ease-in-out'}).onfinish=()=>{fly.remove();garden()};
  }else garden();
  sfx.plop();
}
function finish(bye){
  stage=bye?'bye':'finish';app.className=bye?'finish bye':'finish';
  $('dots').hidden=true;$('home').hidden=true;
  garden();
  if(bye){
    wins=0;napping=true;drawPony();delete pony.dataset.mood;
    promptLine('小马要休息啦','和小马挥挥手：下次见！','送了三袋麦子，小马要休息啦。挥挥手，下次见！');
  }else promptLine('过河啦！','和乐心击个掌：我们过河啦！','过河啦！自己试一试，就知道啦！');
  $('sub').textContent=bye?'送了三袋麦子，下次见！':'自己试一试，就知道啦！';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">换个玩法</button>`;
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();
    later(nuzzle,1700);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
function nuzzle(){
  if(stage!=='finish')return;
  if(!calm()){
    pony.firstElementChild.animate([{rotate:'0deg'},{rotate:'6deg',translate:'5% -3%',offset:.45},{rotate:'0deg'}],{duration:540});
    mom.firstElementChild.animate([{rotate:'0deg'},{rotate:'-6deg',translate:'-5% -3%',offset:.45},{rotate:'0deg'}],{duration:540});
  }
  later(()=>{
    const a=pony.getBoundingClientRect(),b=mom.getBoundingClientRect();
    sfx.neigh();burst((a.right+b.left)/2,a.top+a.height*.3,{n:6,art:heart,colors:['#f0644f','#ff9482','#ffc93c'],spread:50,up:70,size:20});
  },calm()?0:230);
}
// Characters answer every tap with a line and a sound; outside their own beat they
// just chat, and the current instruction follows so it is not lost.
tap(pony,()=>{
  if(stage==='cross')return stride();
  pop(pony.firstElementChild);
  if(stage==='bye')return speak('呼——下次见！');
  if(stage==='finish'){nuzzle();return speak(mix(['耶！','我们过河啦！'])[0])}
  sfx.clop();mood(pony,'joy',900);
  speak('我是小马，嗒嗒嗒！'+todo);
},'step');
[big,small].forEach((el,k)=>tap(el,()=>{
  if(stage==='ask')return askFriend(k);
  const name=pair[k];
  pop(el.firstElementChild);sfx[friends[name].sound]();
  if(stage==='bye')return speak('下次见！');
  mood(el,'joy',900);
  speak(stage==='finish'?friends[name].call+'小马真棒！':friends[name].line+todo);
},k?'small':'big'));
tap(mom,()=>{
  if(stage==='mom')return talk();
  pop(mom.firstElementChild);sfx.call();
  if(stage==='bye')return speak('下次见！');
  mood(mom,'joy',900);
  if(stage==='finish'){nuzzle();return speak('谢谢小马！')}
  speak('妈妈在这儿等你！'+todo);
},'mom');
$('scene').innerHTML=riverside()+`<div class="sun">${sunshine()}</div>`+
  [[6,9,1.1],[58,18,.8],[30,24,.6]].map(([x,y,s])=>`<div class="cloud" style="left:${x}%;top:${y}%;--s:${s}">${puff}</div>`).join('')+
  `<div class="tree">${tree('#47a469')}</div><div class="tree other">${tree('#62bc69')}</div>`;
$('river').insertAdjacentHTML('afterbegin',`<div class="mill">${mill()}</div><div id="sacks"></div><div id="marks"></div>
  <div class="reeds">${reeds()}</div><div class="reeds other">${reeds()}</div>`);
mom.innerHTML=draw('妈妈');
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
$('river').insertAdjacentHTML('beforebegin','<div id="dots" class="steps" role="img"></div>');
// 键盘：空格 = 这一步要点的那个（还没问的朋友 · 妈妈 · 走一步）；两个朋友、两张图用 ← →。
keys.main=()=>stage==='ask'?area.querySelector('.pal:not(.asked)'):stage==='mom'?area.querySelector('.mom-card'):stage==='cross'?$('walk'):null;
keys.left=()=>stage==='ask'?area.querySelector('.pal'):null;
keys.right=()=>stage==='ask'?area.querySelectorAll('.pal')[1]:null;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
