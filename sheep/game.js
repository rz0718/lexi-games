// 亡羊补牢：数一数 → 少了一只 → 找破洞 → 选一样的木板 → 咚咚咚敲三下 → 找小羊 → 再数一数。
// 给两岁的乐心和大人一起玩：乐心先，大人后，轮流点；谁点都算数，轮流由大人来带。
// 语音只说「乐心 / 大人」，「你 / 我」留给底部那行让家长照着念。
const area=$('activity'),pen=$('pen'),app=$('app');
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const num=['零','一','二','三','四','五'];
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
const any=list=>list[Math.floor(Math.random()*list.length)];
// 2（默认）：三只羊、两张图、两处藏身；3：五只羊、三张图、三处藏身。
// Slots are [x, y] centres in the 400×240 pen; the back row comes first so the front row overlaps it.
// w is a grown sheep's width in pen units; the lamb is a little smaller.
const flocks={2:{w:96,slots:[[108,122],[200,106],[292,122]]},3:{w:84,slots:[[104,92],[200,84],[296,92],[152,136],[248,136]]}};
const holeAt=[80,200,320];
// 形状：[语音里怎么说, 底部的亲子动作]
const shapes={圆形:['圆圆的','一起用手指，画个大圆圈。'],三角形:['三角形的','一起用手指，画个三角形。'],方形:['方方的','一起用手指，画个方方的框。'],爱心:['爱心形的','一起用两只手，比个爱心。']};
// 空的藏身处后面是小伙伴：[一句话, 声音]
const friends={小鸟:['是小鸟呀！','chirp'],蝴蝶:['是蝴蝶呀！','flutter'],青蛙:['是小青蛙！','croak']};
const looks=[{wool:'#fffdf6',skin:'#ffe2cf'},{wool:'#fff8ea',skin:'#f9d5bf'},{wool:'#fbfbf4',skin:'#ffe6d6'},{wool:'#fff6e4',skin:'#f6d0b6'}];
let mode=2,stage='intro',plan=null,counted=0,nails=0,plays=0,round=0,hintId=0,lastShape='';
try{if(localStorage.getItem('lexiSheepMode')==='3')mode=3}catch{}

Object.assign(sfx,{
  // 咩——：一串快速起伏的三角波，像小羊的颤音
  baa(k=0){
    const f=[520,600,470][k%3];
    for(let i=0;i<6;i++)tone(f*(i%2?1.07:1),f*(i%2?1:1.07)*(i===5?.86:1),.075,{at:i*.062,v:.042,type:'triangle',a:.008});
    noise(1000,850,.38,{v:.03,q:5,a:.05,h:.1});
  },
  knock(){tone(190,95,.16,{v:.12,a:.003});noise(1400,420,.08,{v:.16,q:1.1,a:.002});tone(820,640,.05,{v:.025,type:'triangle',a:.002})},
  rustle(){noise(2600,1200,.42,{v:.1,q:.7,a:.06,h:.1});noise(1700,2500,.24,{at:.2,v:.07,q:.9,a:.04})},
  chirp(){[0,.14].forEach(at=>tone(2000,2900,.08,{at,v:.03}));tone(2600,2200,.1,{at:.3,v:.025})},
  flutter(){[0,.09,.18,.27].forEach((at,i)=>noise(2800+i*200,1900,.05,{at,v:.06,q:2,a:.005}))},
  croak(){tone(170,120,.14,{v:.08,type:'triangle',a:.01});tone(180,130,.12,{at:.18,v:.07,type:'triangle',a:.01})},
  hmm(){tone(400,600,.22,{v:.045,type:'triangle',a:.03})} // 「咦？」
});

// Everything random about a round: hole place and shape, the lamb's slot and colour, where it hides.
function newPlan(){
  const {w,slots}=flocks[mode],shape=any(Object.keys(shapes).filter(s=>s!==lastShape));
  lastShape=shape;
  const spots=mix(Object.keys(covers)).slice(0,mode),at=Math.floor(Math.random()*mode),pals=mix(Object.keys(friends));
  return {w,slots,n:slots.length,lamb:Math.floor(Math.random()*slots.length),hx:any(holeAt),shape,
    others:mix(Object.keys(shapes).filter(s=>s!==shape)).slice(0,mode-1),
    spots,at,who:spots.map((_,i)=>i===at?'lamb':pals.pop()),
    look:{wool:any(['#fffdf6','#fff0c8','#fbe9d6']),skin:'#ffe2cf',bow:any(['#ff6f7d','#ff9ecb','#58b8e8','#ffc93c','#8bd36b','#b48cf0'])},used:false};
}
function setStage(s){stage=s;app.dataset.stage=s}
const lookOf=i=>i===plan.lamb?plan.look:looks[i%looks.length];
const lamb=()=>pen.querySelector('.lamb');
const flock=()=>[...pen.querySelectorAll('.sheep:not([hidden])')];
const marks=()=>[...area.querySelectorAll('#tally .slot')];

/* ---------- 画面 ---------- */
function drawPen(){
  const {slots,hx,shape}=plan,bottom=y=>y+plan.w*106/122/2;
  pen.innerHTML=penBack()+slots.map(([x,y],i)=>{
    const small=i===plan.lamb,w=plan.w*(small?.86:1),h=w*106/122;
    return `<button class="sheep${small?' lamb':''}" data-i="${i}" aria-label="${small?'小小羊':'小羊'}" style="left:${(x-w/2)/4}%;top:${(bottom(y)-h)/2.4}%;width:${w/4}%;--blink:${-i*1.3}s">${sheep(lookOf(i))}<b class="num"></b></button>`;
  }).join('')+`<div class="front">${penFront(plays)}</div>
    <button id="hole" aria-label="篱笆上的洞" style="left:${(hx-34)/4}%">${svg(holeArt(shape))}</button>
    <div class="mallet" style="left:${(hx-10)/4}%">${mallet}</div>`;
  pen.querySelectorAll('.sheep').forEach(btn=>tap(btn,()=>sheepTap(btn),'sheep'+btn.dataset.i));
  tap($('hole'),holeTap,'hole');
}
const tilts=[-14,-8,-3,0];
function setHole(n){$('hole').innerHTML=svg(holeArt(plan.shape)+patchArt(plan.shape,{nails:n,tilt:tilts[n]}))}
function tallyUI(){
  const n=plan.n;
  area.innerHTML=`<button id="tally" class="n${n}" aria-label="数一数，一共${n}只">${Array.from({length:n},(_,i)=>
    `<i class="slot${i===n-1?' last':''}">${headIcon(i===n-1?plan.look:looks[i%looks.length])}<b></b></i>`).join('')}</button>`;
  tap($('tally'),tallyTap,'tally');
}
// Sheep pop in when the flock changes size on the start screen.
function arrive(){
  if(calm())return;
  flock().forEach((b,i)=>b.firstElementChild.animate([{scale:'.5',opacity:0},{scale:'1',opacity:1}],{duration:380,delay:i*70,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'backwards'}));
}
function hop(btn,up=12,ms=520){
  if(calm())return;
  btn.firstElementChild.animate([{translate:'0 0'},{translate:`0 -${up}%`,offset:.4},{translate:'0 0'}],{duration:ms,easing:'ease-out'});
}
function thump(el){if(!calm())el.firstElementChild.animate([{transform:'none'},{transform:'scale(1.08,.92)',offset:.3},{transform:'none'}],{duration:260})}
function fly(art,from,to,{ms=520,lift=40}={}){
  if(calm())return;
  const f=document.createElement('div');
  f.className='flying';f.innerHTML=art;
  Object.assign(f.style,{left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'});
  document.body.append(f);
  const dx=to.x+to.width/2-from.x-from.width/2,dy=to.y+to.height/2-from.y-from.height/2,s=to.width/from.width;
  f.animate([{transform:'none'},{transform:`translate(${dx*.55}px,${dy*.55-lift}px) scale(${(1+s)/2})`,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(${s})`}],
    {duration:ms,easing:'ease-in-out'}).onfinish=()=>f.remove();
}
// A soft glow on what comes next, after a few quiet seconds. Never a voice.
function clearHint(){clearTimeout(hintId);document.querySelectorAll('.hint').forEach(el=>el.classList.remove('hint'))}
function hint(el,ms){clearHint();if(el)hintId=later(()=>el.classList.add('hint'),ms)}
const hintNext=ms=>hint(flock().find(b=>!b.dataset.n),ms);

/* ---------- 开始 ---------- */
function welcome(){
  clearLater();clearHint();
  setStage('intro');app.className='intro';
  $('home').hidden=true;nails=0;counted=0;
  plan=newPlan();drawPen();
  promptLine('亡羊补牢','乐心一下，大人一下，轮流点。','小羊的篱笆破啦，一起补一补！');
  $('task').innerHTML='亡羊<span>补牢</span>';
  $('sub').textContent='一起帮小羊补篱笆！';
  area.innerHTML=`<div class="modes" role="group" aria-label="几只小羊">${[2,3].map(n=>
    `<button class="mode" data-mode="${n}" aria-pressed="${mode===n}">${headIcon(n===2?looks[0]:{...looks[1],bow:'#ff9ecb'})}${n===2?'三只羊':'五只羊'}</button>`).join('')}</div>
    <button class="cta" id="start">${play}开始</button>`;
  area.querySelectorAll('.mode').forEach(btn=>tap(btn,()=>{
    const n=Number(btn.dataset.mode);
    sfx.tap();speak(n===2?'三只小羊。':'五只小羊。');
    area.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    if(n===mode)return;
    mode=n;
    try{localStorage.setItem('lexiSheepMode',mode)}catch{}
    plan=newPlan();drawPen();arrive();
  },'mode'));
  tap($('start'),start,'go');
}
function start(){
  clearLater();clearHint();
  if(!plan||plan.used)plan=newPlan();
  plan.used=true;round++;
  setStage('count');counted=0;nails=0;
  app.className='play';$('sub').textContent='';$('home').hidden=false;
  drawPen();tallyUI();
  promptLine('数一数小羊','你点一只，我点一只，一起数。','数一数，乐心先来。');
  // The whole line goes out in this tap; the lamb slipping out is only motion.
  sfx.tap();speak((round>1?'哎呀，小羊又钻出去啦！':'哎呀，小羊钻出去啦！')+words);
  hold(1900,area);
  slipOut();
  hintNext(6900);
}
// The lamb trots to the hole and squeezes out behind the fence: the story's first beat, shown, not told.
function slipOut(){
  const l=lamb(),h=$('hole');
  later(()=>{sfx.hop();mood(l,'wow',700)},250);
  later(sfx.hop,850);
  later(()=>{l.hidden=true},1400);
  if(calm())return;
  const a=l.getBoundingClientRect(),b=h.getBoundingClientRect();
  const dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+b.height*.6-a.y-a.height/2;
  l.firstElementChild.animate([{transform:'none'},{transform:`translate(${dx*.5}px,${dy*.4-a.height*.25}px)`,offset:.45},
    {transform:`translate(${dx}px,${dy}px) scale(.6)`,opacity:1,offset:.8},{transform:`translate(${dx}px,${dy+a.height*.2}px) scale(.4)`,opacity:0}],
    {duration:1100,delay:300,easing:'ease-in-out',fill:'forwards'});
}

/* ---------- 数一数（开头少一只，最后全回来） ---------- */
function count(btn){
  if(btn.dataset.n){pop(btn);sfx.baa(2);mood(btn,'joy',700);speak('这只数过啦。');return}
  const first=stage==='count',total=first?plan.n-1:plan.n,n=++counted;
  btn.dataset.n=n;btn.querySelector('.num').textContent=n;
  const mark=marks()[n-1];
  if(mark){mark.classList.add('on');mark.lastChild.textContent=n}
  sfx.baa(n%3);hop(btn);mood(btn,'joy',1000);clearHint();
  if(n<total){
    // The number comes first, so it survives if the next tap cuts the line short.
    const next=n%2?'大人':'乐心';
    promptLine(num[n]+'！轮到'+next,n%2?'轮到我啦！你帮我数。':'换你啦！大声数出来。',num[n]+'！轮到'+next+'。');
    speak(words);hold(600);hintNext(5600);
    return;
  }
  if(first){
    setStage('hole');
    promptLine('少了一只！','一起用手指一指：洞在哪儿？',num[n]+'！咦，少了一只。洞在哪儿？');
    speak(words);
    const last=marks().at(-1);
    later(()=>{last.classList.add('miss');last.lastChild.textContent='?';sfx.hmm()},450);
    hold(1700);
    later(()=>{if(stage!=='hole')return;promptLine('洞在哪儿？','一起用手指一指：洞在哪儿？','洞在哪儿？');hint($('hole'),4000)},1500);
    return;
  }
  const bye=plays+1>=REST_AFTER;
  setStage(bye?'bye':'end');
  promptLine('都回家啦！','',num[n]+'！都回家啦！'+(bye?'小羊要休息啦，下次见！':'破了马上补，就不怕啦！'));
  speak(words);
  marks().forEach(m=>m.classList.add('all'));
  flock().forEach(b=>mood(b,'joy',0));
  hold(2400);
  later(finish,1000);
}
function tallyTap(){
  pop($('tally'));sfx.tap();
  if(stage==='count'||stage==='recount'){speak('点点小羊，数一数。');hintNext(0)}
  else if(stage==='hole'){speak('少了一只。'+words);hint($('hole'),0)}
}

/* ---------- 找破洞 ---------- */
function holeTap(){
  const h=$('hole');
  if(stage==='fix')return hit();
  pop(h);
  if(stage==='hole'){
    setStage('pick');clearHint();
    h.classList.add('found');sfx.good();
    const r=h.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height/2,{n:7,spread:r.width*.8,up:r.height*.8,size:18});
    const [word,cue]=shapes[plan.shape];
    promptLine('哪块一样？',cue,'是'+word+'洞。哪块一样？');
    speak('找到啦！'+words);
    cardsUI();hold(1200,area);
    return;
  }
  if(nails>=3){
    sfx.knock();thump(h);
    speak(stage==='bye'?'下次见！':stage==='end'?'补好啦，小羊不会走丢啦！':'补好啦！'+words);
    return;
  }
  sfx.tap();
  speak(stage==='pick'?words:'篱笆破了个洞。'+(stage==='count'?'先数一数小羊。':''));
}

/* ---------- 补一补：选一样的木板 ---------- */
function cardsUI(){
  const names=mix([plan.shape,...plan.others]);
  area.innerHTML=`<div class="choices${names.length>2?' three':''}">${names.map(s=>
    `<button class="choice" aria-label="${s}">${svg(patchArt(s))}<span>${s}</span></button>`).join('')}</div>`;
  const cards=[...area.querySelectorAll('.choice')];
  // One shared key: two hands slapping two cards count as a single answer.
  cards.forEach((btn,i)=>tap(btn,()=>names[i]===plan.shape?fits(btn):aside(btn,names[i],cards),'choice'));
}
// Name it, set it aside, ask again. When one card is left it lights up and is named too.
function aside(btn,name,cards){
  if(stage!=='pick')return;
  btn.disabled=true;sfx.tap();
  flock().forEach(b=>mood(b,'wow',700));
  const open=cards.filter(b=>!b.disabled),sure=open.length===1;
  if(sure)open[0].classList.add('highlight');
  $('cue').textContent=sure?'一起看看亮起来的那块。':'这块放一边，一起再找找。';
  speak('这是'+name+(sure?'。看，亮起来的是'+plan.shape+'！':'，放一边。哪块是'+shapes[plan.shape][0]+'？'));
  hold(900);
}
function fits(btn){
  if(stage!=='pick')return;
  setStage('fix');nails=0;clearHint();
  btn.classList.add('yes');btn.parentNode.classList.add('done');
  sfx.good();
  const h=$('hole');
  fly(svg(patchArt(plan.shape)),btn.firstElementChild.getBoundingClientRect(),h.getBoundingClientRect());
  later(()=>{setHole(0);sfx.plop(2);thump(h)},calm()?0:460);
  promptLine('乐心敲一敲','你敲一下，我敲一下。',shapes[plan.shape][0]+'，一样！乐心先敲。');
  speak(words);
  hold(1400);
  later(fixUI,800);
}
function fixUI(){
  if(stage!=='fix')return;
  area.innerHTML=steps(nails,'敲了'+nails+'下，共三下')+`<button class="cta" id="hammer">${mallet}敲一敲</button>`;
  tap($('hammer'),hit,'hammer');
  hold(600,area);
}
function swing(){
  const m=pen.querySelector('.mallet');
  if(!calm()&&m)m.animate([{rotate:'28deg'},{rotate:'-12deg',offset:.3},{rotate:'28deg'}],{duration:420,easing:'ease-out'});
}
// Each knock is one nail: the board straightens a little, and after three it is fixed.
function hit(){
  if(stage!=='fix')return;
  const n=++nails,h=$('hole');
  sfx.knock();swing();clearHint();
  setHole(n);thump(h);
  const r=h.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.3,{n:5,colors:['#ffe3b0','#fff','#f0b874'],spread:r.width*.6,up:r.height*.5,size:14,dur:600});
  flock().forEach(b=>mood(b,'wow',500));
  const done=area.querySelector('.steps');
  if(done)done.outerHTML=steps(n,'敲了'+n+'下，共三下');
  if(n<3){
    promptLine(['','咚！轮到大人','咚咚！轮到乐心'][n],['','轮到我啦！你帮我喊：咚！','换你啦！一起喊：咚！'][n],['','咚！轮到大人。','咚咚！轮到乐心。'][n]);
    speak(words);hold(700);
    return;
  }
  setStage('find');
  promptLine('补好啦！','一起拍拍手：补好啦！','咚咚咚！补好啦！小羊在哪儿？');
  speak(words);
  h.classList.add('fixed');
  later(()=>{sfx.good();burst(r.x+r.width/2,r.y+r.height/2,{n:8,spread:r.width,up:r.height*.9})},300);
  later(()=>flock().forEach(b=>mood(b,'joy',1400)),520);
  hold(2000);
  later(findUI,1300);
}

/* ---------- 找小羊 ---------- */
function findUI(){
  if(stage!=='find')return;
  promptLine('小羊在哪儿？','你猜猜：小羊藏在哪儿？指一指。','小羊在哪儿？');
  const {spots,who,look}=plan;
  area.innerHTML=`<div class="choices spots${spots.length>2?' three':''}">${spots.map((s,i)=>
    `<button class="choice spot" data-i="${i}" data-kind="${s}" aria-label="${s}">${hideArt(s,who[i],look)}<span>${s}</span></button>`).join('')}</div>`;
  const btns=[...area.querySelectorAll('.spot')];
  btns.forEach((btn,i)=>tap(btn,()=>peek(btn,i,btns),'spot'));
  hold(700,area);
  hint(btns[plan.at],6700);
}
// An empty spot hides a little friend instead: it says hello, is set aside, and the search goes on.
function peek(btn,i,btns){
  if(stage!=='find'||btn.classList.contains('open'))return;
  btn.classList.add('open');clearHint();sfx.rustle();
  if(plan.who[i]==='lamb')return found(btn);
  const [say,sound]=friends[plan.who[i]];
  btn.disabled=true;later(sfx[sound],260);
  const open=btns.filter(b=>!b.disabled),sure=open.length===1;
  if(sure)open[0].classList.add('highlight');
  $('cue').textContent=sure?'一起看看亮起来的那个。':'和小伙伴挥挥手，再找找。';
  speak(say+(sure?'看，亮起来的是'+plan.spots[btns.indexOf(open[0])]+'。':'再找找。'));
  hold(900);
  if(!sure)hint(btns[plan.at],6000);
}
function found(btn){
  setStage('home');
  btn.classList.add('yes');btn.parentNode.classList.add('done');
  mood(btn,'joy',0);
  later(()=>sfx.baa(1),220);later(sfx.good,600);
  const r=btn.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.4,{n:8,spread:r.width*.6,up:r.height*.6});
  promptLine('找到啦！','抱一抱：欢迎小羊回家！','咩！找到小羊啦！回家喽，再数一数。');
  speak(words);
  hold(2600);
  later(()=>comeHome(btn),1000);
  later(recountUI,2100);
}
// The lamb hops from its hiding place back to its own spot in the pen.
function comeHome(btn){
  const l=lamb(),hid=btn.querySelector('.hid');
  // A fresh drawing: the slip-out animation keeps the old one invisible, and a hidden
  // element's finished animations are not reliably listed by getAnimations() to cancel.
  l.hidden=false;l.firstElementChild.outerHTML=sheep(plan.look);
  sfx.hop();later(sfx.hop,320);mood(l,'joy',1600);
  const last=marks().at(-1);
  if(last){last.classList.remove('miss');last.classList.add('home');last.lastChild.textContent=''}
  if(calm()){hid?.classList.add('gone');return}
  fly(sheep(plan.look),hid.getBoundingClientRect(),l.getBoundingClientRect(),{ms:720,lift:80});
  hid.classList.add('gone');l.style.visibility='hidden';
  later(()=>{l.style.visibility='';hop(l)},720);
}
function recountUI(){
  if(stage!=='home')return;
  setStage('recount');counted=0;
  pen.querySelectorAll('.sheep').forEach(b=>{delete b.dataset.n;b.querySelector('.num').textContent=''});
  tallyUI();
  promptLine('再数一数','你点一只，我点一只，数到'+num[plan.n]+'！','再数一数，乐心先来。');
  hold(500,area);hintNext(5500);
}

/* ---------- 结局 ---------- */
function finish(){
  const bye=++plays>=REST_AFTER;
  app.className=bye?'end bye':'end';$('home').hidden=true;
  pen.querySelector('.front').innerHTML=penFront(plays);
  if(bye)plays=0;
  pen.querySelectorAll('.num').forEach(b=>b.textContent='');
  if(bye){
    promptLine('小羊要休息啦','和小羊挥挥手：晚安，下次见！',words);
    $('sub').textContent='今天玩了三次，下次见！';
    pen.querySelectorAll('.sheep').forEach(b=>{delete b.dataset.mood;b.firstElementChild.outerHTML=sheep({...lookOf(Number(b.dataset.i)),sleep:true})});
    later(sfx.yawn,300);
  }else{
    promptLine('都回家啦！','抱一抱乐心，一起学小羊叫：咩——',words);
    $('sub').textContent='破了马上补，就不怕啦！';
    sfx.win();confetti();
  }
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">换个玩法</button>`;
  if(!bye)tap($('again'),()=>{sfx.tap();start()},'go');
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

/* ---------- 小羊会说话 ---------- */
function sheepTap(btn){
  if(stage==='count'||stage==='recount')return count(btn);
  const small=btn.classList.contains('lamb');
  pop(btn);
  if(stage==='bye'){sfx.yawn();speak('下次见！');return}
  sfx.baa(small?1:Number(btn.dataset.i)%3);hop(btn);mood(btn,'joy',900);
  if(stage==='intro')speak(small?'咩！我是小小羊。':'咩！我是小羊。');
  else if(stage==='end')speak(any(['咩！谢谢乐心！','咩！回家真好！']));
  // While a question is up, the question follows the baa so it is not lost.
  else speak('咩！'+words); // 「咩！」自己是一句，后面的问题才有录音
}

$('scene').innerHTML=meadow()+'<div class="sun">'+sunshine()+'</div>';
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
app.insertAdjacentHTML('beforeend',`<div class="flowers">${daisies()}</div><div class="flowers other">${daisies()}</div>`);
// 键盘：空格 = 这一步要点的那个（下一只没数的小羊 · 洞 · 敲一敲）；木板和藏身处用 ← →。
keys.main=()=>stage==='count'||stage==='recount'?flock().find(b=>!b.dataset.n):stage==='hole'?$('hole'):stage==='fix'?$('hammer'):null;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
