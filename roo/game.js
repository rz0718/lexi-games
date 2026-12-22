// 袋鼠跳跳：小袋鼠藏在妈妈的口袋里（大人点一下露出耳朵，乐心点一下探出头）
// → 点三块石头，妈妈带着它跳到大树下面（一起「跳！」，数一下、两下、三下）
// → 放下屏幕，拉着手跳三下 → 天黑了，点一点在外面的小袋鼠，它跳回口袋里。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),den=$('den'),roo=$('roo'),mum=$('mum'),pouch=$('pouch'),joey=$('joey'),tree=$('tree');
const stones=[...den.querySelectorAll('.stone')];
const at=name=>app.classList.contains(name);
// 位置都是占 #den 的百分比：[妈妈脚底中间的 x, 脚底的 y, 妈妈有多宽]。
// INTRO 开始页，给大标题让点地方 · BIG 站在正中间的大妈妈 · FAR 要跳之前，站在左后方 · SIDE 天黑以后往左站，右边留给小袋鼠
const INTRO=[50,98,58],BIG=[50,98,62],FAR=[19,50,40],SIDE=[33,98,60];
// 三块石头的 x；妈妈跳上去以后脚底的 y。
const X=[21,52,83],LAND=87;
// 跳完第 n 下以后：[标题, 给大人的提示, 语音, 轮到谁, 牌子上的字]
const hops=[
  ['一下！','轮到乐心啦！请乐心点石头，一起说「跳！」','跳一跳！一下！轮到乐心跳。','baby','轮到乐心啦'],
  ['两下！','最后一下，握着乐心的手一起点：「跳！」','跳一跳！两下！一起跳。','both','一起跳'],
  ['三下！到啦','数到三啦！看，跳到大树下面啦。','跳一跳！三下！到大树啦！','both','到大树啦']
];
// stage: intro · pouch 小袋鼠还在口袋里 · out 探出头了 · hop 跳石头 · arrived 到大树了 · pause
//        · dusk 天黑了，小袋鼠在外面 · inside 回口袋了 · finish
let stage='intro',done=0,peeks=0,plays=0;

// 音效：比语音轻。
sfx.boing=()=>{tone(210,640,.2,{v:.06,a:.02});tone(640,420,.1,{at:.2,v:.03,a:.01})};
sfx.thud=()=>{tone(170,90,.12,{v:.08,a:.005});noise(500,220,.09,{v:.1,a:.005})};
sfx.peek=()=>[660,880].forEach((f,i)=>tone(f,f*1.12,.11,{at:i*.11,v:.045}));
sfx.rustle=()=>noise(1800,3200,.22,{v:.07,q:.9,a:.03});
sfx.drop=()=>{tone(700,260,.2,{v:.05,a:.01});tone(200,120,.08,{at:.2,v:.07,a:.005})};

stones.forEach((s,i)=>{
  s.style.setProperty('--x',X[i]+'%');s.style.setProperty('--i',i);s.innerHTML=stoneArt;
  // 同一个 key：两只手一边拍一块，只算跳一下。点哪一块都是往下一块跳。
  tap(s,jump,'stone');
});
function setStage(name){stage=name;app.dataset.stage=name}
function place([x,y,w]){roo.style.setProperty('--x',x+'%');roo.style.setProperty('--y',y+'%');roo.style.setProperty('--mw',w+'%')}
// 给妈妈换一张画：口袋里是什么样子，睡没睡。
function dress(kind,sleep=false){
  clearTimeout(mum._mood);delete mum.dataset.mood;
  mum.dataset.joey=kind;mum.innerHTML=mumArt(kind,sleep);
}
// 舞台里的一个点在屏幕上的位置，给星星和小草屑用。
function point([x,y]){const r=den.getBoundingClientRect();return [r.x+r.width*x/100,r.y+r.height*y/100]}
// 口袋在屏幕上的位置。
function pouchSpot(){const r=roo.getBoundingClientRect();return [r.x+r.width*.6,r.y+r.height*.72]}
function wiggle(el,deg=3,ms=420){
  if(calm())return;
  el.animate([{rotate:'0deg'},{rotate:`-${deg}deg`},{rotate:`${deg}deg`},{rotate:`-${deg}deg`},{rotate:'0deg'}],{duration:ms});
}
// 往上蹦一下：先蹲，再伸长，落地压扁一点。
function leap(up=38,ms=520){
  if(calm())return;
  roo.animate([{transform:'translateY(0) scale(1.07,.9)'},{transform:`translateY(-${up}%) scale(.95,1.08)`,offset:.5},
    {transform:'translateY(0) scale(1.09,.88)',offset:.88},{transform:'none'}],{duration:ms,easing:'ease-out'});
}
function clearDen(){
  den.querySelectorAll('.shout,.apple').forEach(el=>el.remove());
  stones.forEach(s=>{s.hidden=true;s.disabled=false;s.className='stone'});
  tree.hidden=pouch.hidden=joey.hidden=true;joey.getAnimations().forEach(a=>a.cancel());
}
const turn=(kind,text)=>`<div class="turn" id="turn"><i>${who[kind]}</i><span>${text}</span></div>`;
function dots(){
  $('dots').innerHTML=hops.map((_,i)=>hopIcon(i<done,i===done-1)).join('');
  $('dots').setAttribute('aria-label',`跳了${done}下，共3下`);
}
function welcome(){
  clearLater();clearDen();
  app.className='intro';setStage('intro');
  $('home').hidden=true;
  place(INTRO);dress('in');
  promptLine('袋鼠跳跳','问乐心：「袋鼠妈妈的口袋里有什么？」','我们去找袋鼠吧！');
  $('task').innerHTML='袋鼠<span>跳跳</span>';
  $('sub').textContent='出来啦 · 跳三下 · 回口袋';
  area.innerHTML=`<button class="cta" id="start">${play}去找袋鼠</button>`;
  tap($('start'),start,'go');
}
// 第一步：小袋鼠藏在口袋里。大人先点一下口袋，乐心再点一下。
function start(){
  clearLater();clearDen();done=0;peeks=0;
  app.className='play';setStage('pouch');
  $('sub').textContent='';$('home').hidden=false;
  place(BIG);dress('in');pouch.hidden=false;
  promptLine('小袋鼠在哪儿？','爸爸妈妈先点口袋，问：「小袋鼠在哪儿？」','小袋鼠在哪儿？在口袋里。点点口袋。');
  area.innerHTML=turn('grown','爸爸妈妈先点');
  sfx.tap();speak(words);
  hold(1100,area);
}
function peek(){
  if(stage!=='pouch')return;
  if(++peeks===1){
    // 大人点的那一下：露出两只小耳朵
    dress('ears');wiggle(mum.firstElementChild,2);
    promptLine('露出小耳朵啦！','轮到乐心啦！请乐心点口袋，一起说「出来吧！」','看，小耳朵！轮到乐心点。');
    $('turn').outerHTML=turn('baby','轮到乐心啦');
    sfx.peek();sfx.rustle();speak(words);
    hold(1500,area);
    return;
  }
  setStage('out');pouch.hidden=true;
  dress('head');mood(mum,'joy',0);pop(mum.firstElementChild);
  promptLine('出来啦！','和乐心一起说：「小袋鼠，你好！」','出来啦！小袋鼠，你好！');
  area.innerHTML='';
  sfx.peek();sfx.good();speak(words);
  const [x,y]=pouchSpot();burst(x,y,{n:7,spread:80,up:90});
  hold(2400);
  later(hopping,2400);
}
// 第二步：跳三下，跳到大树下面。第一下大人点，第二下乐心点，第三下一起点。
function hopping(){
  setStage('hop');done=0;
  clearTimeout(mum._mood);delete mum.dataset.mood;
  place(FAR);tree.hidden=false;
  stones.forEach((s,i)=>{s.hidden=false;s.disabled=false;s.className=i?'stone':'stone next'});
  promptLine('跳到大树那儿去','这一下爸爸妈妈跳。点亮亮的石头，一起说「跳！」','我们跳到大树那儿去。点点石头，跳！');
  area.innerHTML='<div id="dots" class="steps" role="img"></div>'+turn('grown','爸爸妈妈跳');
  dots();sfx.bubble();speak(words,{queue:true});
  hold(1000,area);
}
function jump(){
  if(stage!=='hop')return;
  const i=done,n=++done,last=n===hops.length;
  const [title,cue,voice,kind,label]=hops[n-1];
  stones[i].disabled=true;stones[i].className='stone done';
  if(!last)stones[n].classList.add('next');
  if(last)setStage('arrived');
  promptLine(title,cue,voice);
  sfx.tap();speak(words);
  hold(last?3400:1700);
  // 妈妈跳到这块石头上，小袋鼠在口袋里一起跳
  place([X[i],LAND,FAR[2]]);leap();mood(mum,'wow',520);
  sfx.boing();shout(i);
  later(()=>{
    sfx.thud();dots();
    $('turn').outerHTML=turn(kind,label);
    const [x,y]=point([X[i],LAND]);
    burst(x,y,{n:6,art:puff,colors:['#fffef4','#d8cc8a','#a9bd58'],spread:60,up:30,size:14,dur:600});
  },520);
  if(!last)return;
  // 到大树了：掉下来一个红苹果
  later(()=>{
    const a=document.createElement('i');a.className='apple';a.innerHTML=appleArt;den.append(a);
    mood(mum,'joy',0);sfx.drop();
    later(()=>{sfx.good();const [x,y]=point([63,90]);burst(x,y,{n:7,spread:70,up:80})},560);
  },1250);
  later(pause,3400);
}
// 「跳！」从妈妈头上冒出来：大人和乐心跟着一起说。
function shout(i){
  const b=document.createElement('b');
  b.className='shout';b.textContent='跳！';b.style.setProperty('--x',[27,52,74][i]+'%');
  den.append(b);later(()=>b.remove(),1100);
}
// 轮到我们跳：拉着手站起来跳三下；坐着的话，把乐心放在腿上颠三下。不用准备东西。
function pause(){
  app.className='pause';setStage('pause');
  clearDen();place(BIG);dress('head');mood(mum,'joy',0);
  promptLine('轮到我们跳啦！','拉着乐心的手，一起跳三下：「一下、两下、三下！」','轮到我们啦！拉着手，跳三下。');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i class="pic">${jumping}</i><p><span>拉着手站起来，</span><span>一起跳三下。</span></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),bedtime,'go');
  hold(1200,area);
}
// 第三步：天黑了，小袋鼠还在外面。乐心点一点它，它跳回口袋里。
function bedtime(){
  app.className='play';setStage('dusk');
  place(SIDE);dress('none');
  joey.hidden=false;
  if(!calm())joey.firstElementChild.animate([{scale:'.4',opacity:0},{scale:'1',opacity:1}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'});
  promptLine('天黑啦，回口袋','小袋鼠在外面。请乐心点一点它，一起说「回口袋！」','天黑啦，小袋鼠在外面。点点它，回口袋。');
  area.innerHTML=turn('baby','轮到乐心啦');
  sfx.yawn();speak(words);
  hold(1000,area);
}
function tuck(){
  if(stage!=='dusk')return;
  const bye=plays+1>=REST_AFTER;
  setStage('inside');
  promptLine('进口袋啦！','摸摸乐心的头：「回家啦，在口袋里面啦！」','进口袋啦！'+(bye?'小袋鼠要睡觉啦。下次见！':'口袋里，真暖和！'));
  area.innerHTML='';
  sfx.boing();speak(words);
  hold(3000);
  // 小袋鼠蹦起来，落进妈妈的口袋
  const land=()=>{
    joey.hidden=true;dress('head',bye);
    if(!bye)mood(mum,'joy',0);
    pop(mum.firstElementChild);sfx.thud();sfx.good();
    const [x,y]=pouchSpot();burst(x,y,{n:7,art:heart,colors:['#ff7b8a','#ffb3a6','#fffef4'],spread:80,up:90});
  };
  if(calm())later(land,300);
  else{
    const j=joey.getBoundingClientRect(),[px,py]=pouchSpot();
    const dx=px-(j.x+j.width/2),dy=py-(j.y+j.height/2);
    joey.animate([{transform:'none'},{transform:`translate(${dx*.5}px,${dy-j.height*.9}px) scale(.8)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:1,offset:.95},{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:0}],
      {duration:680,easing:'ease-in-out',fill:'forwards'});
    later(land,640);
  }
  later(finish,3000);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';setStage('finish');
  $('home').hidden=true;
  clearDen();place(BIG);
  if(bye){
    dress('head',true);
    promptLine('小袋鼠要睡觉啦','和小袋鼠挥挥手：「晚安，下次见！」','小袋鼠要睡觉啦。下次见！');
  }else{
    dress('head');mood(mum,'joy',0);
    promptLine('口袋里，真暖和！','抱一抱乐心，像袋鼠妈妈一样。','口袋里，真暖和！');
  }
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'外面跳一跳，里面抱一抱。';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 随时都能点袋鼠妈妈：不该点它的时候，它说一句自己的话，再把该做的事提一遍。
tap(mum,()=>{
  pop(mum.firstElementChild);
  if(at('bye'))return remark('下次见！');
  sfx.hop();
  if(stage==='pouch')return remark('点点我的口袋。');
  if(stage==='hop')return remark('点点石头。');
  if(stage==='dusk')return remark('点点小袋鼠。');
  if(stage==='intro')mood(mum,'joy',900);
  remark(stage==='intro'?'我是袋鼠妈妈。我有一个口袋。':stage==='pause'?'轮到你们跳啦。':stage==='finish'?'口袋里，真暖和！':stage==='out'?'出来啦！':stage==='arrived'?'到大树啦！':stage==='inside'?'进口袋啦！':'');
},'mum');
tap(pouch,peek,'pouch');
tap(joey,tuck,'joey');
// 键盘：空格 = 现在该点的那个（口袋 · 下一块石头 · 小袋鼠）。
keys.main=()=>stage==='pouch'?pouch:stage==='hop'?stones.find(s=>!s.disabled):stage==='dusk'?joey:null;
$('scene').innerHTML=backdrop(false)+`<div class="late">${backdrop(true)}</div><div class="clump">${clump()}</div><div class="clump two">${clump()}</div>`;
tree.innerHTML=treeArt();joey.innerHTML=joeyArt;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
