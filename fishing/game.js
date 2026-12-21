// 一局钓三条鱼。每条：[等的时候的标题, 等的时候给大人的话, 语音, 鱼漂动了以后给大人的话]
// 轮流写在这里：第一条大人拉（做个样子），第二条乐心拉，第三条一起拉。
const turns=[
  ['爸爸妈妈先来，等一等','这条爸爸妈妈拉。和乐心看着鱼漂，一起数「一、二、三」。','爸爸妈妈拉。等一等！','爸爸妈妈点鱼漂，大声说「拉！」'],
  ['轮到乐心啦，等一等','轮到乐心拉。指给乐心看：鱼漂动了，才拉。','轮到乐心拉。等一等！','请乐心点一点鱼漂：「拉！」'],
  ['最后一条，一起拉','这条一起拉。握着乐心的手，数「一、二、三，拉！」','一起拉。等一等！','一起点鱼漂：「一、二、三，拉！」']
];
// 三条鱼一条比一条大，颜色也不一样（art.js 的 shades、fishSize）。钓上来时叫出它是什么鱼。
const FISH=['小黄鱼','红鱼','大蓝鱼'],COLOR=['黄色','红色','蓝色'];
// 钓到以后：[标题, 给大人的话, 语音]。
const catches=[
  ['钓到啦！一条！','一起数：「一条！」是条小黄鱼。下一条轮到乐心拉。','钓到啦！小黄鱼！'],
  ['钓到啦！两条！','一起数：「一条、两条！」','钓到啦！红鱼！两条！'],
  ['钓到啦！三条！','一起数：「一条、两条、三条！」','']
];
const HUG='手指当鱼钩，勾一勾！钓到啦，抱一抱！';
const WIN='一心一意，钓到鱼！',BYE='小猫要回家啦。下次见！';
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),app=$('app'),pond=$('pond'),cat=$('cat'),bob=$('float'),bucket=$('bucket'),fly=$('fly');
const at=name=>app.classList.contains(name);
// state：idle 不在钓 · wait 鱼漂静静漂着 · bite 鱼漂在动，随时可以拉 · reel 正在提起来
let state='idle',caught=0,plays=0,biteAt=0,biteTimer=0,flyTimer=0,nagAt=0;

const place=(el,[x,y,w,h])=>el.style.cssText=`left:${x/4}%;top:${y/3}%;width:${w/4}%;height:${h/3}%`;
const at400=([x,y])=>({left:x/4+'%',top:y/3+'%'});
// 舞台坐标换成屏幕上的点，给水花和星星用。
function spot([x,y]){const r=pond.getBoundingClientRect();return [r.x+x/400*r.width,r.y+y/300*r.height]}
function splash(){noise(700,2400,.28,{v:.12,q:.9,a:.01});tone(300,640,.12,{at:.04,v:.05})}
function flutter(){[0,.09,.18].forEach((at,i)=>tone(980+i*140,1240+i*140,.07,{at,v:.03}))}
function fill(n){bucket.innerHTML=pail(n)}
const inPail=()=>bucket.querySelectorAll('.n').length;
function dots(){
  $('dots').innerHTML=[0,1,2].map(i=>fishIcon(i<inPail()?i:-1).replace('<svg',i===inPail()-1?'<svg class="bloom"':'<svg')).join('');
  $('dots').setAttribute('aria-label',`钓到${inPail()}条，一共三条`);
}
function clearPond(){
  pond.className='';delete cat.dataset.mood;
  pond.querySelectorAll('.fishy').forEach(el=>el.remove());
  fly.getAnimations?.().forEach(a=>a.cancel());fly.hidden=true;delete fly.dataset.away;
}

/* ---------- 等一等：鱼漂静静漂，过两三秒才动 ---------- */
// The wait is a later() timer, so a restart drops it. biteAt remembers when the
// fish is due: if the timer was lost while the page was hidden, coming back (or
// the next tap) still makes the float bob, and the game cannot get stuck waiting.
function arm(ms){
  if(ms!==undefined)biteAt=Date.now()+ms;
  clearTimeout(biteTimer);timers.delete(biteTimer);
  biteTimer=later(()=>{if(!document.hidden)bite()},Math.max(0,biteAt-Date.now()));
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state==='wait')arm()});
function cast(spoken){
  const [title,cue,voice]=turns[caught];
  state='wait';pond.className='';delete cat.dataset.mood;
  promptLine(title,cue,voice);
  if(!calm())bob.firstElementChild.animate([{translate:'0 -14%',opacity:0},{translate:'0 0',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.5,.6,1)'});
  // 第二条没有人替它开口：接在「钓到啦」后面，自己说轮到谁。
  if(!spoken){sfx.plop();speak(voice,{queue:true})}
  // 等这句话说完鱼再来，别让「拉」打断它。
  arm(3400+Math.random()*800);
  // 第一条先只看鱼漂，弄懂了怎么钓，蝴蝶再来凑热闹。
  if(caught>0&&fly.hidden&&Math.random()<.6)later(flyIn,900);
}
function bite(){
  if(state!=='wait')return;
  state='bite';pond.classList.add('bite');
  promptLine('鱼漂动啦，拉！',turns[caught][3],'鱼来啦，拉！');
  mood(cat,'wow',0);sfx.bubble();speak(words);
  later(nibble,3200);
}
// 不限时：鱼一直在，隔一会儿轻轻咕嘟一声提醒。
function nibble(){
  if(state!=='bite')return;
  if(!document.hidden)sfx.bubble();
  later(nibble,3200);
}
// 鱼漂还没动就点：小猫摇摇头，说一句，别的什么都不变。
function notYet(){
  if(calm())pop(cat);
  else cat.querySelector('.head').animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'6deg'},{rotate:'-4deg'},{rotate:'0deg'}],{duration:780,easing:'ease-in-out'});
  $('cue').textContent='不着急。告诉乐心：鱼还没来，再等一等。';
  const now=performance.now();
  if(now-nagAt>2600){nagAt=now;speak('鱼还没来，再等一等。')}
}

/* ---------- 提起来 ---------- */
function land(){
  const n=++caught,last=n===3,bye=last&&plays+1>=REST_AFTER;
  const [title,cue,voice]=catches[n-1];
  state='reel';pond.className='reel lift';
  mood(cat,'joy',0);
  promptLine(title,cue,voice||'钓到啦！大蓝鱼！三条！'+(bye?BYE:WIN));
  splash();speak(words);
  const [x,y]=spot(FLOAT);
  burst(x,y,{n:7,art:drop,colors:['#fffef4','#c5ecf9','#8fd6ee'],spread:46,up:64,size:16,dur:700});
  // 小鱼先挂在线上给大家看一眼，再画个弧线飞进桶里。
  const f=document.createElement('i');
  f.className='fishy';f.innerHTML=fishIcon(n-1);
  Object.assign(f.style,at400(HANG));pond.append(f);
  if(!calm())f.animate([{...at400([FLOAT[0],FLOAT[1]+12]),scale:'.5'},{...at400(HANG),scale:'1'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1.2)'});
  const drop_=()=>{
    f.remove();fill(n);dots();pop(bucket);sfx.plop(n);sfx.good();
    const [bx,by]=spot(PAIL);
    burst(bx,by,{n:6,spread:44,up:60,size:18});
  };
  later(()=>{
    pond.classList.remove('lift');
    if(calm())return drop_();
    const a=at400(HANG),b=at400(PAIL);
    f.animate({left:[a.left,b.left],scale:['1','.7']},{duration:560,fill:'forwards'});
    f.animate([{top:a.top,easing:'ease-out'},{top:'9%',easing:'ease-in'},{top:b.top}],{duration:560,fill:'forwards'});
    later(drop_,560);
  },1250);
  later(()=>n===2?pause():last?finish():cast(),2900);
}
// 鱼漂和小猫是同一个动作：点哪个都算「拉」。
function pull(el){
  if(at('play')){
    if(state==='wait'&&Date.now()>biteAt+500)bite(); // 定时器丢了也不会卡住
    if(state==='bite')land();
    else if(state==='wait')notYet();
    else pop(el);
    return;
  }
  pop(el);
  if(el===bob)remark('这是鱼漂。鱼来了，它就动。');
  else if(at('bye'))remark('下次见！');
  else{
    sfx.tap();mood(cat,'joy',900);
    remark(at('finish')?'喵！钓到鱼啦！':at('pause')?'喵，轮到你们玩啦。':'喵，我是小猫。我爱钓鱼。');
  }
}

/* ---------- 蝴蝶：偶尔飞来停一停，点它就飞走，只是好玩 ---------- */
function flyIn(){
  if(!at('play')||!fly.hidden)return;
  delete fly.dataset.away;fly.hidden=false;
  if(!calm())fly.animate([{translate:'-150% -40%',opacity:0},{translate:'-50% 35%',opacity:1,offset:.55},{translate:'0 0'}],{duration:1500,easing:'ease-out'});
  flyTimer=later(()=>flyOut(),9000);
}
function flyOut(tapped){
  if(fly.hidden||fly.dataset.away)return;
  fly.dataset.away=1;clearTimeout(flyTimer);timers.delete(flyTimer);
  const gone=()=>{fly.getAnimations().forEach(a=>a.cancel());fly.hidden=true};
  if(calm()){if(tapped)pop(fly);later(gone,tapped?240:0);return}
  fly.animate([{translate:'0 0',opacity:1},{translate:'50% -80%',opacity:1,offset:.5},{translate:'150% -200%',opacity:0}],{duration:900,fill:'forwards',easing:'ease-in'});
  later(gone,900);
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();clearPond();
  state='idle';caught=0;
  app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  cat.innerHTML=kitty();fill(0);
  promptLine('小猫钓鱼','看着鱼漂，和乐心一起数「一、二、三，拉！」','小猫来钓鱼啦！鱼漂动了，再拉。');
  $('task').innerHTML='小猫<span>钓鱼</span>';
  $('sub').textContent='陪小猫钓三条小鱼吧！';
  area.innerHTML=`<button class="cta" id="start">${play}去钓鱼</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();clearPond();
  caught=0;
  app.className='play';$('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  area.innerHTML='';
  cat.innerHTML=kitty();fill(0);dots();
  // 开场的话在这一下点击里说完；鱼什么时候来，只有那一个定时器管。
  cast(true);sfx.tap();speak(words);
  hold(1200);
}
// 轮到我们一起钓：坐着就能玩，大人的手指当鱼钩，勾乐心的小手指。
function pause(){
  state='idle';app.className='pause';flyOut();
  promptLine('轮到我们钓鱼啦！','手指当鱼钩，勾乐心的小手指：「钓到啦！」再换一换。',HUG);
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><i>${fishIcon(1)}</i><p>手指当鱼钩，勾一勾小手指。<br>钓到了，就抱一抱！</p><i>${heart}</i></div>
    <button class="cta" id="done">做好啦</button>`;
  tap($('done'),()=>{app.className='play';area.innerHTML='';cast(true);sfx.tap();speak(words);hold(900)},'go');
  hold(1600,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';flyOut();
  app.className=bye?'finish bye':'finish';$('dots').hidden=true;$('home').hidden=true;
  cat.innerHTML=kitty(bye);
  if(bye)promptLine('小猫要回家啦','和小猫挥挥手：「下次见！」',BYE);
  else promptLine('一心一意，钓到鱼！','问乐心：「红色的鱼在哪里？哪条最大？」再击个掌。',WIN);
  $('sub').textContent=bye?'今天钓了三次，下次再来玩！':'三条小鱼，都在桶里啦！';
  // 结局里三条鱼排成一排，点一条，叫出它的名字：乐心来找「红色的」「最大的」。
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<div class="catch">${FISH.map((name,i)=>`<button class="fish" aria-label="${name}">${fishIcon(i)}</button>`).join('')}</div>
     <button class="cta" id="again">${replay}再钓一次</button><button id="back">回到开始</button>`;
  area.querySelectorAll('.fish').forEach((b,i)=>tap(b,()=>{
    pop(b);sfx.plop(i);
    remark(FISH[i]+'！'+(i===2?'最大！':i?'红红的！':'小小的！'));
  },'fish'));
  if(bye)delete cat.dataset.mood;
  else{
    tap($('again'),start,'go');
    sfx.win();confetti();mood(cat,'joy',0);
    later(()=>{
      if(!at('finish')||at('bye'))return;
      const [x,y]=spot([214,160]);
      sfx.clap();burst(x,y,{n:7,spread:60,up:70});
    },1900);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}

$('scene').innerHTML=backdrop()+`<div class="sun">${sunshine()}</div><div class="cloud">${cloudy}</div><div class="cloud two">${cloudy}</div><div class="grove">${grove()}</div><div class="grove two">${grove()}</div>`;
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
pond.insertAdjacentHTML('beforebegin','<div id="dots" class="steps" role="img"></div>');
$('land').innerHTML=shore();$('rig').innerHTML=rigging();
bob.innerHTML=bobber();fly.innerHTML=butterfly();
place(cat,boxes.cat);place(bob,boxes.float);place(bucket,boxes.bucket);
// 同一个 key：两只手一个点小猫一个点鱼漂，只算拉一次。
tap(bob,()=>pull(bob),'pull');
tap(cat,()=>pull(cat),'pull');
tap(bucket,()=>{
  pop(bucket);
  bucket.classList.remove('count');void bucket.offsetWidth;bucket.classList.add('count');
  remark(['桶里还没有鱼。','一条鱼。','一条，两条。','一条，两条，三条！'][inPail()]);
},'bucket');
tap(fly,()=>{
  if(fly.dataset.away)return;
  flutter();if(state==='wait')remark('蝴蝶飞走啦。');
  flyOut(true);
},'fly');
// 键盘：空格 = 拉（和点鱼漂一样：鱼还没来，小猫摇摇头）。
keys.main=()=>at('play')?bob:null;
setup('Lexi 的故事乐园',catIcon,welcome);
welcome();
