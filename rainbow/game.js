// 彩虹毛毛虫：毛毛虫每吃一种颜色的菜，身上就亮一种颜色 → 最后剩下的那样它没吃过，
// 陪它看一看、闻一闻、尝一小口 → 放下屏幕，我们也来假装尝一口 → 配一盘：饭、菜、鱼或蛋
// → 睡一觉，变成彩虹蝴蝶。
// 两样里选哪样都对：不逼、不奖、不说哪样「不好」，由乐心做主先吃哪一个。
// 乐心最不想选的，往往就留到最后，正好拿来练「没吃过也可以先尝一小口」。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const VEG={
  tomato:{name:'番茄',color:'#f0503c',say:'红红的番茄，酸酸甜甜。',got:'有红色啦！'},
  carrot:{name:'胡萝卜',color:'#ff9233',say:'橙色的胡萝卜，咔嚓咔嚓。',got:'有橙色啦！'},
  corn:{name:'玉米',color:'#ffd23f',say:'黄黄的玉米，一粒一粒。',got:'有黄色啦！'},
  broccoli:{name:'西兰花',color:'#48a04c',say:'绿绿的西兰花，像棵小树。',got:'有绿色啦！'},
  eggplant:{name:'茄子',color:'#8a55c8',say:'紫紫的茄子，软软的。',got:'有紫色啦！'}
};
const TRY=[
  {label:'看一看',words:'毛毛虫没吃过这个。先看一看吧！',cue:'没吃过，有点怕，很正常。请乐心点一点菜，说：「看一看。」'},
  {label:'闻一闻',words:'看到啦！再闻一闻。',cue:'和乐心一起吸吸鼻子：「闻一闻，香不香？」再点一点菜。'},
  {label:'尝一小口',words:'香香的！尝一小口吧！',cue:'只尝一小口就好。请乐心点一点菜：「啊呜，一小口。」'}
];
const COURSES=[
  {pair:['rice','noodle'],words:'先来一份饭。选哪一个？',title:'先来一份饭'},
  {pair:['greens','pumpkin'],words:'再来一份菜。选哪一个？',title:'再来一份菜'},
  {pair:['fish','egg'],words:'还要鱼或者蛋。选哪一个？',title:'还要鱼或者蛋'}
];
const DISH={rice:'米饭',noodle:'面条',greens:'青菜',pumpkin:'南瓜',fish:'鱼',egg:'鸡蛋'};
const area=$('activity'),app=$('app'),hero=$('hero'),dish=$('dish');
// stage: intro · ask 两样菜选一样 · try 没吃过的那样 · fed 正在吃 · pause · dish 配一盘 · served · sleep 茧 · finish
// left 还没吃的菜 · eaten 吃过的（按顺序，也是身上的颜色）· plate 盘子里的 · step 尝新的第几步
let stage='intro',left=[],eaten=[],plate=[],step=0,plays=0;

sfx.munch=()=>[0,.17,.34].forEach((at,i)=>{noise(720,380,.09,{at,v:.13,q:1.4,a:.008});tone(215+i*18,150,.09,{at,v:.05,a:.008})});
sfx.sniff=()=>[0,.24].forEach(at=>noise(900,2200,.18,{at,v:.09,q:1.2,a:.06}));

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const colors=()=>eaten.map(k=>VEG[k].color);
function scene(name,cls=name){stage=name;app.className=cls;app.dataset.stage=name}
function draw(form){
  clearTimeout(hero._mood);delete hero.dataset.mood;
  hero.dataset.form=form;
  hero.innerHTML={worm:wormArt,cocoon:cocoonArt,butterfly:butterflyArt}[form](colors());
  hero.setAttribute('aria-label',{worm:'毛毛虫',cocoon:'睡着的毛毛虫',butterfly:'彩虹蝴蝶'}[form]);
}
// 等这句话说完（至少 min 毫秒）再往下走。
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function middle(el){const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r]}
// 吃的从 from 飞到 to 的中间。
function toss(from,art,to,then){
  if(calm())return then();
  const [ax,ay,a]=middle(from),[bx,by]=middle(to),f=document.createElement('i');
  f.className='bit fly';f.innerHTML=art;
  f.style.cssText=`left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px`;
  document.body.append(f);
  f.animate([{transform:'none'},{transform:`translate(${(bx-ax)*.5}px,${(by-ay)*.5-50}px) scale(.8) rotate(-14deg)`,offset:.5},
    {transform:`translate(${bx-ax}px,${by-ay}px) scale(.35) rotate(-28deg)`}],{duration:540,easing:'ease-in',fill:'forwards'});
  later(()=>{f.remove();then()},540);
}
const card=(k,name)=>`<button class="choice" data-k="${k}"><i>${foodArt(k)}</i><span>${name}</span></button>`;
// 摆出两样，选哪样都行。同一个 key：两只手一起拍，只算一个。
function offer(pair,names,fn){
  area.innerHTML=`<div class="choices">${pair.map((k,i)=>card(k,names[i])).join('')}</div>`;
  area.querySelectorAll('.choice').forEach(b=>tap(b,()=>fn(b.dataset.k,b),'choice'));
}
function picked(b){
  area.querySelectorAll('.choice').forEach(x=>{x.disabled=true;x.classList.add(x===b?'gone':'aside')});
}

/* ---------- 一局的流程 ---------- */
function welcome(){
  clearLater();
  document.querySelectorAll('.fly').forEach(el=>el.remove());
  // 开始页上的毛毛虫还没有颜色
  eaten=[];plate=[];dish.hidden=true;
  scene('intro');draw('worm');
  $('home').hidden=true;
  promptLine('彩虹毛毛虫','陪乐心一起玩，说说每样菜的颜色。吃饭前玩一局正好。','毛毛虫肚子饿啦！一起吃彩虹菜吧！');
  $('task').innerHTML=[...'彩虹毛毛虫'].map((c,i)=>`<span style="color:${['#e8432f','#e87911','#b98500','#35903b','#7d48bd'][i]}">${c}</span>`).join('');
  $('sub').textContent='看一看 · 闻一闻 · 尝一小口';
  area.innerHTML=`<button class="cta" id="start">${play}开饭啦</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  eaten=[];plate=[];step=0;left=shuffle(Object.keys(VEG));dish.hidden=true;
  $('sub').textContent='';$('home').hidden=false;
  draw('worm');sfx.tap();ask();
}
function ask(){
  if(left.length===1)return meet();
  scene('ask','play');
  const pair=left.slice(0,2),names=pair.map(k=>VEG[k].name);
  promptLine(eaten.length?'接着吃哪一个？':'先吃哪一个？',`选哪个都可以。问乐心：「${names[0]}，还是${names[1]}？」`,
    eaten.length?'接着吃哪一个？':'乐心来选一选，先吃哪一个？');
  offer(pair,names,(k,b)=>eat(k,b));
  speak(words);holdVoice(700,area,null,5000);
}
function eat(k,b,before=''){
  const v=VEG[k];
  scene('fed','play');
  picked(b);
  left=left.filter(x=>x!==k);
  // 没被选的那样排到后面去，下一回换两样新的
  if(left.length>2)left.push(left.shift());
  const words=before+v.say+v.got;
  promptLine(`${v.name}，${v.got}`,`和乐心一起张大嘴：「啊呜！」再指一指毛毛虫身上的新颜色。`,words);
  sfx.tap();speak(words);hold(15000);
  toss(b.querySelector('i'),foodArt(k),hero.querySelector('.head'),()=>{
    eaten.push(k);draw('worm');mood(hero,'joy',0);sfx.munch();
    const seg=hero.querySelector(`.seg[data-i="${eaten.length-1}"]`),[x,y]=middle(seg);
    if(!calm())seg.animate([{scale:'.4'},{scale:'1.25',offset:.6},{scale:'1'}],{duration:620});
    burst(x,y,{n:7,colors:[v.color,'#fff','#ffc93c'],spread:70,up:70,size:18});
  });
  whenQuiet(2600,()=>later(()=>{delete hero.dataset.mood;left.length?ask():pause()},700));
}
// 最后剩下的那样，毛毛虫没吃过：点三下菜，看一看、闻一闻、尝一小口。
function meet(){
  step=0;scene('try','play');
  const k=left[0];
  area.innerHTML=`<div class="tryout"><button class="one" id="new" aria-label="${VEG[k].name}"><i>${foodArt(k)}</i><span>${VEG[k].name}</span></button>
    <ol class="ways">${TRY.map((t,i)=>`<li>${STEP_ART[i]}<span>${t.label}</span></li>`).join('')}</ol></div>`;
  tap($('new'),()=>tryIt(k),'new');
  mood(hero,'wow',0);
  way();
}
function way(){
  const t=TRY[step];
  area.querySelectorAll('.ways li').forEach((li,i)=>li.className=i<step?'did':i===step?'now':'');
  promptLine(t.label,t.cue,t.words);
  speak(words);holdVoice(900,area.querySelector('.tryout'),null,6000);
}
function tryIt(k){
  if(stage!=='try')return;
  const b=$('new'),i=b.querySelector('i');
  if(step===2){
    area.querySelectorAll('.ways li').forEach(li=>li.className='did');
    return eat(k,b,'尝到啦！');
  }
  if(step===0){
    sfx.bubble();
    if(!calm()){
      i.animate([{scale:'1'},{scale:'1.22',offset:.5},{scale:'1'}],{duration:800});
      hero.querySelector('.head').animate([{translate:'0 0'},{translate:'6px 8px',offset:.5},{translate:'0 0'}],{duration:800});
    }
  }else{
    sfx.sniff();mood(hero,'idle',0);
    const [x,y,r]=middle(i);
    burst(x,y-r.height*.3,{n:5,art:heart,colors:['#ff9ecb','#fffef4'],spread:46,up:90,size:20});
  }
  step++;way();
}
// 放下屏幕：假装也尝一口，坐着就能玩。
function pause(){
  scene('pause');draw('worm');mood(hero,'joy',0);
  promptLine('轮到我们啦！','大人先做一遍：假装拿一块菜，「看一看，闻一闻，啊呜！」再请乐心来。','轮到我们啦！假装拿一块菜，尝一小口。');
  speak(words);
  area.innerHTML=`<div class="card"><p>假装手里有一块菜：<br><b>看一看，闻一闻，啊呜！</b></p></div><button class="cta" id="done">做好啦</button>`;
  tap($('done'),()=>{sfx.tap();serve()},'go');
  hold(1800,area);
}
// 配一盘：一份饭，一份菜，一份鱼或者蛋。
function serve(){
  const c=COURSES[plate.length],names=c.pair.map(k=>DISH[k]);
  scene('dish','play plating');
  delete hero.dataset.mood;
  dish.hidden=false;dish.innerHTML=dishArt(plate);
  promptLine(c.title,`选哪个都可以。问乐心：「${names[0]}，还是${names[1]}？」`,c.words);
  offer(c.pair,names,put);
  speak(words);holdVoice(900,area,null,6000);
}
function put(k,b){
  scene('served','play plating');picked(b);
  const full=plate.length===2;
  const line=full?`有饭，有菜，有${k==='fish'?'鱼':'蛋'}。样样都有！`:`${DISH[k]}来啦！`;
  promptLine(full?'样样都有！':line,full?'指着盘子，和乐心一样一样说：「有饭，有菜，还有鱼或蛋。」':`和乐心一起说：「${DISH[k]}！」`,line);
  sfx.tap();speak(words);hold(12000);
  toss(b.querySelector('i'),foodArt(k),dish,()=>{
    plate.push(k);dish.innerHTML=dishArt(plate);mood(hero,'joy',0);
    if(full)sfx.good();else sfx.plop(plate.length);
  });
  whenQuiet(full?2800:1500,()=>later(full?sleep:serve,full?700:300));
}
function sleep(){
  scene('sleep');dish.hidden=true;draw('cocoon');area.innerHTML='';
  promptLine('毛毛虫睡着啦','小声说：「嘘——」再请乐心轻轻点一点它，看看会变成什么。','毛毛虫吃饱啦，睡着啦。轻轻点一点，叫醒它！');
  sfx.snore();speak(words);
  holdVoice(1600,hero,null,8000);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  scene('finish',bye?'finish bye':'finish');
  $('home').hidden=true;
  draw('butterfly');mood(hero,'joy',0);
  if(bye)promptLine('蝴蝶要飞走啦','和蝴蝶挥挥手：「下次见！」今天吃饭时，也请乐心选一样菜。','变成彩虹蝴蝶啦！蝴蝶要飞走啦。下次见！');
  else promptLine('变成彩虹蝴蝶啦！','今天吃饭时，请乐心选一样菜，尝一小口。不想吃也没关系，下次再试。','变成彩虹蝴蝶啦！每种颜色都吃到啦！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'每种颜色都吃到啦！';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');confetti()}
  sfx.win();
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 点毛毛虫：它顺口说一句，不打断正在说的题目；睡着的时候点它，就是叫醒它。
tap(hero,()=>{
  if(stage==='sleep')return finish();
  pop(hero);sfx.tap();
  if(app.classList.contains('bye'))return remark('下次见！');
  remark(stage==='intro'||stage==='ask'||stage==='dish'?'我饿啦。':stage==='try'?'我没吃过这个。':stage==='pause'?'轮到你们啦。':stage==='finish'?'吃饱啦，谢谢你！':'');
},'hero');
// 键盘：← → 选左边、右边那一样；空格点那样没吃过的菜，或者叫醒毛毛虫。
keys.main=()=>stage==='try'?$('new'):stage==='sleep'?hero:null;
$('scene').innerHTML=backdrop()+`<div class="sun">${sunshine()}</div><div class="cloud">${cloudy}</div><div class="cloud two">${cloudy}</div><div class="bed">${garden()}</div><div class="bed two">${garden()}</div>`;
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
