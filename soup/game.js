// 流程：放四样 → 搅三下 → 吹三下 → 分两碗 → 一起喝。
// 语音只说「乐心 / 大人」，「你 / 我」留给底部那行让家长照着念。
const tray=$('tray'),pot=$('pot'),app=$('app');
const q=sel=>pot.querySelector(sel);
const REST_AFTER=3; // 连煮这么多锅后，结局换成「下次见」
const tints=['#fff9de','#85d5bc']; // 小碗给乐心，大碗给大人
let added=[],stirs=0,puffs=0,fed=[],stage,pots=0;
function drawPot(fresh){
  pot.innerHTML=potArt(added,{stirring:stage==='stir',hot:stage!=='pick'&&stage!=='bye',asleep:stage==='bye',stickers:pots});
  delete pot.dataset.puffs;
  if(stage==='served'||stage==='end')pot.dataset.hot=1;else delete pot.dataset.hot;
  if(fresh)q('#pieces').lastElementChild.classList.add('new');
  pot.setAttribute('aria-label',stage==='stir'?'点小锅，搅一搅':stage==='cool'?'点小锅，吹一吹':'听听小锅怎么说');
  q('svg').setAttribute('preserveAspectRatio','xMidYMax meet');
}
const steps=(n,did)=>`<div class="steps" role="img" aria-label="${did}${n}下，共三下">${[0,1,2].map(i=>
  svg(flower(50,50,3,i<n?'#ff8343':'#fffef5',i<n?'#ffdf53':'#e6b877'),'0 0 100 100',i===n-1?'class="bloom"':'')).join('')}</div>`;
function action(label,fn,extra=''){
  tray.setAttribute('aria-label',label);
  tray.innerHTML=`<div class="action">${extra}<button class="cta">${label}</button></div>`;
  tap(tray.querySelector('button'),fn,'go');
}
function start(){
  clearLater();
  added=[];stirs=0;puffs=0;fed=[];stage='pick';
  $('home').hidden=true;
  app.classList.remove('playing','over');
  clearTimeout(pot._mood);delete pot.dataset.mood;
  promptLine('一起煮排骨汤','你放一样，我放一样，轮流来。你先！',(pots?'第'+'一二三'[pots]+'锅！':'')+'一起煮排骨汤！先放哪一样呢？');
  drawPot();
  tray.setAttribute('aria-label','选一样放进锅');
  tray.innerHTML=ingredients.map(f=>`<button class="food" aria-pressed="false">${svg(f.art)}<span>${f.name}</span></button>`).join('');
  [...tray.children].forEach((btn,i)=>tap(btn,()=>pick(i,btn),'food'+i));
}
function pick(i,btn){
  if(stage!=='pick')return;
  const food=ingredients[i];
  if(added.includes(i)){pop(pot);sfx.bubble();speak(food.name+'在锅里啦！');return}
  $('home').hidden=false;
  const from=btn.firstElementChild.getBoundingClientRect();
  added.push(i);
  const n=added.length;
  btn.classList.add('added');btn.setAttribute('aria-pressed','true');
  later(()=>sfx.plop(n),300);
  if(n===4){
    stage='stir';app.classList.add('playing');
    stirUI();speak(food.say+'一起搅一搅！');hold(1000,tray);
  }else{
    // Whoever's turn it is, any tap is accepted: the turn-taking is the grown-up's to steer.
    promptLine(food.name+'进锅啦',['换我啦！猜猜我要放什么？','换你啦！你想放哪个？','还剩一样。你来指，我来放。'][n-1],
      food.say+['轮到大人放。','轮到乐心放。','还剩一样！'][n-1]);
    speak(words);
  }
  drawPot(true);flyIn(food.art,from);landFx(n-1);
}
function flyIn(art,from){
  if(calm())return;
  const to=pot.getBoundingClientRect(),fly=document.createElement('div');
  fly.className='flying';fly.innerHTML=svg(art);
  Object.assign(fly.style,{left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'});
  document.body.append(fly);
  const dx=to.x+to.width/2-from.x-from.width/2,dy=to.bottom-Math.min(to.height,to.width*.74)*.67-from.y-from.height/2;
  fly.animate([{transform:'none'},{transform:`translate(${dx*.7}px,${dy-26}px) rotate(15deg)`,offset:.68},{transform:`translate(${dx}px,${dy}px) scale(.45)`,opacity:0}],{duration:390}).onfinish=()=>fly.remove();
}
// The pot watches the food come in, then a splash, a squash and a happy face.
function landFx(n){
  mood(pot,'wow',330);later(()=>mood(pot,'joy',750),330);
  if(calm())return;
  const [x,y]=spots[n];
  q('svg').insertAdjacentHTML('beforeend',`<g class="splash" transform="translate(${x} ${y+6})"><ellipse class="ring" rx="34" ry="10" stroke="#fff6bf" stroke-width="4"/>${
    [-2,-1,0,1,2].map(k=>`<ellipse class="drop" rx="5" ry="6.5" fill="#ffd66e" stroke="#e59a34" stroke-width="1.5" style="--dx:${k*17}px;--dy:${-30-(2-Math.abs(k))*11}px"/>`).join('')}</g>`);
  pot.animate([{transform:'none'},{transform:'scale(1.035,.955)',offset:.3},{transform:'scale(.985,1.02)',offset:.62},{transform:'none'}],{duration:440,delay:320,easing:'ease-out'});
}
function stirUI(){
  promptLine(['乐心搅一搅','一！大人搅','二！乐心搅'][stirs],['手画大圈圈，再点一下小锅。','轮到我啦！请你帮我数一数。','换你啦！一起说「三」。'][stirs],
    '点点小锅，'+['乐心','大人','乐心'][stirs]+'搅一搅。');
  action('搅一搅',stir,steps(stirs,'已搅'));
}
function stir(){
  if(stage!=='stir')return;
  sfx.stir(stirs);
  const n=++stirs;
  mood(pot,n<3?'wow':'joy',n<3?620:1400);
  if(!calm()){
    q('#pieces').animate([{transform:'none'},{transform:'translate(12px,-4px) rotate(5deg)'},{transform:'translate(-10px,4px) rotate(-6deg)'},{transform:'none'}],{duration:600});
    q('#spoon').animate([{transform:'none'},{transform:'translateX(-64px) rotate(-32deg)'},{transform:'none'}],{duration:590});
    q('#swirl').animate([{transform:'rotate(0deg)',opacity:0},{opacity:.95,offset:.3},{transform:'rotate(300deg)',opacity:0}],{duration:650,easing:'ease-out'});
    pot.animate([{rotate:'0deg'},{rotate:'-1.6deg'},{rotate:'1.6deg'},{rotate:'0deg'}],{duration:520});
  }
  if(n<3){
    // The number comes first so it survives if the next tap cuts the line short.
    stirUI();speak(['一！大人来。','二！乐心来。'][n-1]);hold(900,tray);
  }else{
    stage='cool';pot.dataset.hot=2;pot.setAttribute('aria-label','点小锅，吹一吹');
    promptLine('好烫呀，吹一吹','一起吹三下：呼——呼——呼——','三！搅了三下。好烫呀，吹一吹！');
    speak(words);later(sfx.bubble,750);
    action('吹一吹',puff,steps(0,'已吹'));hold(1500,tray);
  }
}
// Each tap is one puff: a wisp of steam goes, and after three the soup is cool.
function puff(){
  if(stage!=='cool')return;
  const n=++puffs;
  sfx.blow();mood(pot,'wow',520);
  if(!calm())q('#steam').animate([{transform:'scale(1.3)'},{transform:'translate(70px,-6px) scale(1.3) skewX(-30deg)',opacity:.15,offset:.45},{transform:'scale(1.3)'}],{duration:700,easing:'ease-out'});
  pot.dataset.puffs=n;
  if(n===3)return serve();
  promptLine('呼——'+['一下','两下'][n-1],'一起吹三下：呼——呼——呼——','呼，'+['一下','两下'][n-1]+'。');
  speak(words);
  action('吹一吹',puff,steps(n,'已吹'));hold(700,tray);
}
function serve(){
  stage='served';
  promptLine('一人一碗，分一分','先给谁喝呢？点一点碗。','不烫啦！小碗给乐心，大碗给大人。');
  speak(words);later(sfx.pour,450);later(drawPot,600);
  tray.setAttribute('aria-label','分汤');
  tray.innerHTML=['乐心','大人'].map((who,i)=>`<button class="bowl ${i?'':'small'}">${bowl(tints[i])}<span>给${who}</span></button>`).join('');
  [...tray.children].forEach((btn,i)=>tap(btn,()=>sip(i,btn),'bowl'+i));
  hold(1000,tray);
}
function sip(i,btn){
  const first=!fed[i];
  if(first){
    fed[i]=true;
    btn.classList.add('shared');btn.lastChild.textContent='喝到啦';
    btn.firstElementChild.outerHTML=bowl(tints[i],true);
  }
  // A bowl that has been drunk still gulps when tapped; it just changes nothing.
  const r=btn.getBoundingClientRect();
  sfx.gulp();
  if(!calm())btn.firstElementChild.animate([{rotate:'0deg'},{rotate:'-12deg',offset:.4},{rotate:'0deg'}],{duration:420});
  burst(r.x+r.width/2,r.y+r.height*.3,{n:5,art:heart,colors:['#f0644f','#ff9482'],spread:46,up:70,size:20});
  if(!first)return;
  if(fed[0]&&fed[1])return finale();
  const text=i?'给乐心也来一碗':'给大人也来一碗';
  promptLine(text,'捧起小手，假装喝一口。','咕噜！'+text);
  speak(words);hold(900,tray);
}
function finale(){
  const bye=++pots>=REST_AFTER;
  stage=bye?'bye':'end';$('home').hidden=true;app.classList.add('over');
  if(bye)promptLine('小锅要休息啦','和小锅挥挥手：下次见！','咕噜咕噜，真好喝！煮了三锅汤，小锅要休息啦。挥挥手，下次见！');
  else promptLine('一起喝汤啦！','谢谢小厨师！抱一抱，收工啦。','咕噜咕噜，真好喝！谢谢小厨师！');
  speak(words);later(sfx.good,250);
  clearTimeout(pot._mood);delete pot.dataset.mood;
  drawPot();
  if(bye)pots=0;else mood(pot,'joy',0);
  pop(pot);
  const p=pot.getBoundingClientRect();
  burst(p.x+p.width/2,p.bottom-Math.min(p.height,p.width*.74)*.7,{n:9,art:heart,colors:['#f0644f','#ff9482','#ffc93c'],spread:p.width*.36,up:110,size:24,dur:1100});
  // The two bowls stay on the counter; the way on sits between them.
  tray.setAttribute('aria-label','再煮一锅');
  tray.firstElementChild.insertAdjacentHTML('afterend',bye?'<button class="again quiet">大人：再煮一锅</button>':`<button class="cta again">${replay}再煮一锅</button>`);
  tap(tray.querySelector('.again'),()=>{sfx.tap();start();speak(words)},'go');
  hold(bye?2400:1600,tray);
}
tap(pot,()=>{
  if(stage==='stir')return stir();
  if(stage==='cool')return puff();
  pop(pot);sfx.bubble();
  if(stage==='pick'||stage==='served')mood(pot,'joy',700);
  speak(stage==='bye'?'下次见！':words);
},'pot');
// 键盘：空格 = 这一步要点的那个（下一样食材 · 小锅 · 还没喝的那碗）；两只碗用 ← →；回车 = 再煮一锅。
keys.main=()=>stage==='pick'?tray.querySelector('.food:not(.added)'):stage==='stir'||stage==='cool'?pot:stage==='served'?tray.querySelector('.bowl:not(.shared)'):null;
keys.left=()=>stage==='served'?tray.querySelector('.bowl'):null;
keys.right=()=>stage==='served'?tray.querySelectorAll('.bowl')[1]:null;
keys.enter=()=>tray.querySelector('.again');
setup('Lexi 的小厨房',potIcon(),start);
$('scene').innerHTML=kitchenWall();
start();
