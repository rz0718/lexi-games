const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const FREE_TAPS=1;  // 随便玩：点了第一下就出结局按钮（还想玩可以接着点）
// 北风、太阳各三下，都是 大人一下 · 宝宝一下 · 一起一下（太阳宝宝先）。[标题前缀, 给大人的话]
const WIND_TURN=['','轮到宝宝点北风！一起配音：「呼——好冷！」','最后一下，握着宝宝的手一起点：「呼——」'];
const SUN_TURN=['','这次爸爸妈妈点太阳。一起说：「暖暖的！」','最后一下，握着宝宝的手一起点：「晒一晒！」'];
const app=$('app'),area=$('activity'),wind=$('wind'),sun=$('sun'),bear=$('bear');
const at=name=>app.classList.contains(name);
// 小熊穿了多少：0 没穿外套 · 1 敞着外套 · 2 拉上拉链 · 3 加围巾 · 4 加帽子
// 北风一下一下往上加；太阳一下一下往下减，最后一下把外套整件脱掉。
const ON={2:['拉上拉链','小熊拉上拉链。'],3:['围上围巾','小熊围上围巾。'],4:['戴上帽子','小熊戴上帽子。']};
const OFF={3:['摘下帽子','小熊摘下帽子。','hat'],2:['解开围巾','小熊解开围巾。','scarf'],0:['脱下外套','小熊脱下外套。','coat']};
const colder=()=>level<2?2:Math.min(4,level+1), warmer=()=>level>2?level-1:0;
let stage='intro',level=1,puffs=0,rays=0,turns=0,plays=0,lastBy='sun';

/* ---------- 新音效：都比现有的轻 ---------- */
const chime=()=>[659,880,1047].forEach((f,i)=>tone(f,f,.26,{at:i*.07,v:.035,type:'triangle'}));
const zip=()=>noise(900,3400,.2,{at:.32,v:.07,q:5,a:.02});
const whisk=()=>tone(360,760,.16,{at:.1,v:.04,a:.02});

/* ---------- 小熊穿脱 ---------- */
// The piece that comes off is drawn once more exactly over the bear, then floats away.
function toss(name){
  if(calm())return;
  const r=bear.getBoundingClientRect(),[x,y,w,h]=pieces[name][1],p=document.createElement('i');
  p.className='bit';p.innerHTML=piece(name);
  p.style.cssText=`left:${r.x+x/200*r.width}px;top:${r.y+(y+20)/262*r.height}px;width:${w/200*r.width}px;height:${h/262*r.height}px`;
  document.body.append(p);
  p.animate([{transform:'none',opacity:1},
    {transform:`translate(${-r.width*.42}px,${-r.height*.3}px) rotate(-28deg)`,opacity:1,offset:.5},
    {transform:`translate(${-r.width*.72}px,${r.height*.08}px) rotate(-70deg) scale(.7)`,opacity:0}],
    {duration:950,easing:'cubic-bezier(.3,.6,.5,1)',fill:'both'}).onfinish=()=>p.remove();
}
function wear(to,quiet){
  const from=level;level=to;
  bear.dataset.level=to;
  app.dataset.air=to>=3?'cold':to===0?'warm':'mild';
  sun.style.setProperty('--s',{0:1.36,2:1.24,3:1.12}[to]||1);
  if(quiet||to>=from)return;
  toss(from===4?'hat':from===3?'scarf':'coat');
}
function puff(){
  sfx.blow();mood(wind,'wow',900);
  if(calm()){pop(wind.firstElementChild);return}
  wind.firstElementChild.animate([{scale:'1'},{scale:'1.13 .93',offset:.3},{scale:'1'}],{duration:620});
  const a=wind.getBoundingClientRect(),b=bear.getBoundingClientRect(),w=a.width*.62;
  const x0=a.x+a.width*.8,y0=a.y+a.height*.72,dx=b.x+b.width*.42-x0,dy=b.y+b.height*.38-y0;
  const turn=Math.atan2(dy,dx)*180/Math.PI,p=document.createElement('i');
  p.className='bit';p.innerHTML=gustArt;
  p.style.cssText=`left:${x0-w/2}px;top:${y0-w*.42}px;width:${w}px;height:${w*.83}px`;
  document.body.append(p);
  p.animate([{transform:`rotate(${turn}deg) scale(.4)`,opacity:0},
    {transform:`translate(${dx*.4}px,${dy*.4}px) rotate(${turn}deg) scale(.9)`,opacity:1,offset:.35},
    {transform:`translate(${dx}px,${dy}px) rotate(${turn}deg) scale(1.15)`,opacity:0}],
    {duration:760,easing:'ease-out',fill:'both'}).onfinish=()=>p.remove();
  later(()=>bear.firstElementChild.animate([{rotate:'0deg'},{rotate:'4deg'},{rotate:'-3deg'},{rotate:'3deg'},{rotate:'0deg'}],{duration:520}),280);
}
function shine(){
  chime();mood(sun,'joy',1300);
  if(calm()){pop(sun.firstElementChild);return}
  sun.firstElementChild.animate([{rotate:'0deg'},{rotate:'14deg',offset:.4},{rotate:'0deg'}],{duration:620});
  const r=sun.getBoundingClientRect();
  burst(r.x+r.width*.4,r.y+r.height*.6,{n:7,colors:['#ffd54a','#fff3a0','#ffb335'],spread:r.width*.7,up:r.height*.5});
  later(()=>bear.firstElementChild.animate([{translate:'0 0'},{translate:'0 -4%'},{translate:'0 0'}],{duration:460}),250);
}
// 活动区里的小图标：这一步点了几下。
function marks(kind,n,total){
  area.innerHTML=`<div id="dots" class="steps ${kind}" role="img" aria-label="点了${n}下，共${total}下">${
    Array.from({length:total},(_,i)=>svg(token[kind],'0 0 100 100',`class="${i<n?'on':''}${i===n-1?' bloom':''}"`)).join('')}</div>`;
}

/* ---------- 流程 ---------- */
function welcome(){
  clearLater();
  app.className='intro';stage='intro';delete app.dataset.turn;
  $('home').hidden=true;
  wind.innerHTML=windArt();sun.innerHTML=sunArt();
  [wind,sun,bear].forEach(who=>delete who.dataset.mood);
  wear(1,true);
  promptLine('北风和太阳','先讲给宝宝听：北风和太阳比一比，谁能让小熊脱外套？','北风和太阳，比一比！');
  $('task').innerHTML='北风<span>和</span><em>太阳</em>';
  $('sub').textContent='谁能让小熊脱下外套？';
  area.innerHTML=`<button class="cta" id="start">${play}开始啦</button>`;
  tap($('start'),start,'go');
}
// 第一步：北风三下：爸爸妈妈一下，宝宝一下，一起一下。
function start(){
  clearLater();
  app.className='play';stage='wind';app.dataset.turn='wind';
  $('home').hidden=false;$('sub').textContent='';
  wind.innerHTML=windArt();sun.innerHTML=sunArt();
  [wind,sun,bear].forEach(who=>delete who.dataset.mood);
  puffs=rays=turns=0;lastBy='sun';wear(1,true);marks('wind',0,3);
  promptLine('爸爸妈妈点北风','这次爸爸妈妈点北风，鼓起腮帮配音：「呼——」','北风先来！呼——');
  sfx.tap();speak(words);
  hold(1200);
}
function blow(){
  if(at('bye')){pop(wind.firstElementChild);remark('下次见！');return}
  if(stage==='sun'){pop(wind.firstElementChild);sfx.tap();remark('北风吹过啦。点点太阳！');return}
  if(stage==='free'){freeTap('wind');return}
  puff();
  if(stage!=='wind'){remark('我是北风，呼——');return}
  const [title,say]=ON[level+1];
  wear(level+1);if(level===2)zip();
  mood(bear,'wow',1100);marks('wind',++puffs,3);
  if(puffs<3){
    promptLine(title,WIND_TURN[puffs],'呼——好冷！'+say+(puffs===1?'轮到宝宝！':'一起吹！'));
    speak(words);hold(1000);
  }else{
    promptLine('外套吹不掉','北风越吹，小熊裹得越紧。','呼——好冷！外套吹不掉！');
    speak(words);hold(2400);later(rest,2400);
  }
}
// 轮到我们一起玩：吹吹手心，再抱紧（坐在电脑前就能做）。
function rest(){
  app.className='pause';stage='pause';delete app.dataset.turn;
  promptLine('轮到我们吹一吹！','轻轻吹宝宝的手心说「好冷」，再抱紧说「好暖」。','吹吹手心，好冷！抱一抱，好暖！');
  speak(words,{queue:true});
  area.innerHTML=`<div class="card"><div class="acts">
    <figure>${handPic}<figcaption>吹吹手心<b>「好冷」</b></figcaption></figure>
    <figure>${hugPic}<figcaption>抱紧宝宝<b>「好暖」</b></figcaption></figure>
    </div><button class="cta" id="done">${play}做好啦</button></div>`;
  tap($('done'),warm,'go');
  hold(1500,area);
}
// 第二步：太阳三下：宝宝一下，爸爸妈妈一下，一起一下。
function warm(){
  app.className='play';stage='sun';app.dataset.turn='sun';
  marks('sun',0,3);
  promptLine('轮到宝宝点太阳','轮到宝宝啦！一起说：「太阳晒一晒，暖暖的。」','太阳，晒一晒！');
  sfx.tap();speak(words);
  hold(1000);
}
function beam(){
  if(at('bye')){pop(sun.firstElementChild);remark('下次见！');return}
  if(stage==='wind'){pop(sun.firstElementChild);sfx.tap();remark('太阳等一等。先点北风！');return}
  if(stage==='free'){freeTap('sun');return}
  shine();
  if(stage!=='sun'){remark('我是太阳，暖暖的。');return}
  const [title,say]=OFF[warmer()];
  wear(warmer());whisk();
  mood(bear,'joy',level?1300:0);marks('sun',++rays,3);
  if(rays<3){
    promptLine(title,SUN_TURN[rays],'暖暖的！'+say);
    speak(words);hold(1000);
  }else{
    promptLine('小熊笑啦','太阳暖暖的，小熊自己脱下了外套。','好暖和！小熊脱下外套啦！');
    speak(words);hold(2400);later(mingle,2400);
  }
}
// 第三步：两个都能点，穿上又脱下。点了第一下就能结束。
function mingle(){
  stage='free';app.dataset.turn='both';turns=0;
  marks('both',0,FREE_TAPS);
  promptLine('北风还是太阳？','问宝宝：「点北风，还是点太阳？」你点一下，我点一下。','北风和太阳，都点一点！');
  speak(words,{queue:true});
}
function freeTap(by){
  const to=by==='wind'?colder():warmer(),same=to===level;
  let title,say;
  if(by==='wind'){
    [title,say]=same?['裹得紧紧的','小熊裹得紧紧的。']:level<2?['穿上外套','小熊穿上外套。']:ON[to];
    say='呼——好冷！'+say;puff();if(!same&&to===2)zip();mood(bear,'wow',1100);
  }else{
    [title,say]=same?['暖洋洋','小熊真舒服。']:OFF[to];
    say='暖暖的。'+say;shine();if(!same)whisk();mood(bear,'joy',1300);
  }
  wear(to);turns++;lastBy=by;
  promptLine(title,turns%2?'轮到爸爸妈妈点。还想玩就接着点，玩够了点「抱一抱」。':'轮到宝宝点：北风，还是太阳？',say);
  speak(words);
  if(turns<FREE_TAPS)marks('both',turns,FREE_TAPS);
  else if(turns===FREE_TAPS){
    area.innerHTML=`<button class="cta" id="end">${heart}抱一抱</button>`;
    tap($('end'),finish,'go');
    hold(1100,area);return;
  }
  hold(900);
}
function finish(){
  clearLater();
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';stage='end';delete app.dataset.turn;
  $('home').hidden=true;
  if(bye){
    // 说再见：北风和太阳都睡了，小熊披着外套回家。
    wind.innerHTML=windArt(true);sun.innerHTML=sunArt(true);wear(1,true);
    promptLine('小熊要回家啦','和小熊挥挥手：「下次见！」','小熊要回家啦。下次见！');
    $('sub').textContent='今天玩了三次，下次再来玩！';
    area.innerHTML='<button id="back">大人：再玩一次</button>';
  }else{
    wear(0);
    promptLine('暖暖的，真舒服！','抱一抱宝宝，说「暖暖的，真舒服」。','暖暖的，真舒服！抱一抱！');
    $('sub').textContent='太阳暖暖的，小熊笑啦！';
    area.innerHTML=`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
    tap($('again'),start,'go');
    sfx.win();confetti();mood(sun,'joy',0);mood(wind,'joy',0);
    later(hug,1700);
  }
  mood(bear,'joy',0);
  speak(words);
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
function hug(){
  if(!at('finish')||at('bye'))return;
  const r=bear.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.45,{n:7,art:heart,colors:['#f0603a','#ff9ecb','#ffc93c'],spread:r.width*.55,up:r.height*.45});
  if(!calm())bear.firstElementChild.animate([{scale:'1'},{scale:'1.07 .95',offset:.4},{scale:'1'}],{duration:520});
}
function chat(){
  const body=bear.firstElementChild;
  if(at('bye')){pop(body);remark('下次见！');return}
  if(at('finish')){hug();sfx.clap();remark('抱一抱！暖暖的。');return}
  pop(body);sfx.tap();mood(bear,level>=2?'wow':'joy',900);
  // 游戏进行中，小熊说完自己的话，接着把这一步的话再说一遍。
  remark((level>=2?'我是小熊，好冷呀。':level?'我是小熊，你好呀！':'我是小熊，好暖和！')+(at('play')?words:''));
}
// 键盘：空格 = 现在该点的那个（随便玩时北风、太阳轮着来）；← 北风，→ 太阳。
keys.main=()=>!at('play')?null:stage==='wind'?wind:stage==='sun'?sun:stage==='free'?(lastBy==='wind'?sun:wind):null;
keys.left=()=>at('play')?wind:null;
keys.right=()=>at('play')?sun:null;

$('scene').innerHTML=road()+'<div class="air cold"></div><div class="air warm"></div>'
  +['a','b','c'].map((k,i)=>`<div class="pine ${k}">${pine(['#47a469','#62bc69','#3f9a64'][i])}</div>`).join('');
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
bear.innerHTML=bearArt();
tap(wind,blow,'wind');tap(sun,beam,'sun');tap(bear,chat,'bear');
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
