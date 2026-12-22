// [问题, 正确项, 好分辨的干扰项, 难分辨的干扰项, 屏幕外的亲子动作, 答对后的话, 题池]
// 题池：o 物品 · a 动物 · c 概念 · h 只进三张图（颜色辨别、数到三）。
// 两张图只用好分辨的那个干扰项。问句只有三种：「谁…？」「…在哪儿？」「哪个…？」
const tasks=[
  ['红苹果在哪儿？','苹果','香蕉','橘子','一起用手比个圆圆的苹果。','红红的苹果！','o'],
  ['小汽车在哪儿？','小汽车','小鱼','火车','一起握方向盘，嘀嘀开车。','嘀嘀，小汽车！','o'],
  ['香蕉在哪儿？','香蕉','苹果','青苹果','一起剥香蕉，假装吃一口。','弯弯的香蕉！','o'],
  ['哪个可以吃？','香蕉','小汽车','太阳','一起假装咬一口：啊呜！','香蕉可以吃！','o'],
  ['谁会汪汪叫？','小狗','小鸡','小猫','一起学小狗：汪！汪！','汪汪！是小狗。','a'],
  ['谁会喵喵叫？','小猫','小鸡','小狗','一起学小猫：喵——','喵喵！是小猫。','a'],
  ['谁在水里游？','小鱼','小猫','小兔','一起合起手，学小鱼游一游。','小鱼游呀游！','a'],
  ['谁的鼻子长长的？','大象','小猫','小兔','一起伸手臂，当长鼻子摆一摆。','大象鼻子长长的！','a'],
  ['谁的耳朵长长的？','小兔','小鸡','小猫','两只手举头上，当长耳朵。','小兔耳朵长长的！','a'],
  ['谁会跳跳跳？','小兔','小鱼','大象','一起站起来，学小兔跳三下。','小兔跳跳跳！','a'],
  ['圆圆的圆形在哪儿？','圆形','三角形','正方形','一起用手指画个大圆圈。','圆圆的圆形！','c'],
  ['一颗星星在哪儿？','一颗星星','三颗星星','两颗星星','伸出一根手指，一起说「一」。','一颗星星，只有一颗！','c'],
  ['两颗草莓在哪儿？','两颗草莓','一颗草莓','三颗草莓','伸出两根手指，一起数：一、二。','一、二，两颗草莓！','c'],
  ['绿叶子在哪儿？','叶子','太阳','小花','一起摊开手，学叶子摇一摇。','绿绿的小叶子！','c'],
  ['白云在哪儿？','白云','太阳','小花','一起抬头看，窗外有云吗？','白白的云！','c'],
  ['三颗星星在哪儿？','三颗星星','一颗星星','两颗星星','大人指一颗，乐心数一颗。','一、二、三，三颗星星！','h'],
  ['哪个是橙色的？','橘子','青苹果','苹果','一起找找，家里什么是橙色的？','橙色的橘子！','h'],
  ['绿色的苹果在哪儿？','青苹果','苹果','橘子','一起找找，家里什么是绿色的？','绿绿的青苹果！','h']
];
// 点到别的图时先叫出它的名字，再重问。
const says={小猫:'喵喵，小猫。',小鸡:'叽叽，小鸡。',小狗:'汪汪，小狗。',火车:'呜呜，火车。',小汽车:'嘀嘀，小汽车。',
  苹果:'红红的苹果。',青苹果:'绿绿的青苹果。',橘子:'橙色的橘子。',香蕉:'黄黄的香蕉。'};
const called=name=>says[name]||'这是'+name+'。';
// 兔子只在起跑时冲到 rest 就不再动，第 nap 步睡着；乌龟每答对一题走一步。
const plots={
  2:{pools:'oca',rest:51,nap:1,lines:['小兔睡着啦','超过小兔啦！','小乌龟到啦！']},
  3:{pools:'oacha',rest:60,nap:2,lines:['小兔跑得快','小兔睡着啦','快追上啦','超过小兔啦！','小乌龟到啦！']}
};
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const area=$('activity'),hare=$('hare'),turtle=$('turtle'),app=$('app');
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
const at=name=>app.classList.contains(name);
let mode=2,rounds=[],step=0,asleep=false,wins=0;
try{if(localStorage.getItem('lexiRaceMode')==='3')mode=3}catch{}
// Each pool is dealt like a shuffled deck: a question returns only after the
// rest of its pool, and one round never has two questions with the same answer.
const bags={},recent={};
function deal(pool,round){
  const bag=bags[pool]??=[];
  const fits=i=>i!==recent[pool]&&!round.some(j=>tasks[j][1]===tasks[i][1]);
  if(!bag.some(fits))bag.push(...mix(tasks.map((_,i)=>i).filter(i=>tasks[i][6]===pool&&!bag.includes(i))));
  const [i]=bag.splice(Math.max(0,bag.findIndex(fits)),1);
  return recent[pool]=i;
}
// One flower by the finish line for each race won this sitting.
function garden(){$('wins').innerHTML=Array.from({length:wins},(_,i)=>svg(bloom(i))).join('')}
function nap(on){asleep=on;hare.classList.toggle('asleep',on);delete hare.dataset.mood;hare.innerHTML=bunny(on)}
// A yawn first, then the sleeping pose: falling asleep is a beat of the story, not a swap.
function doze(){asleep=true;mood(hare,'wow',850);later(sfx.yawn,250);later(()=>nap(true),850)}
function bounce(who,up,ms,times=1){
  if(calm())return;
  const frames=[{translate:'0 0'}];
  for(let i=0;i<times;i++)frames.push({translate:`0 -${up}%`},{translate:'0 0'});
  who.firstElementChild.animate(frames,{duration:ms});
}
function dots(){
  $('dots').innerHTML=rounds.map((_,i)=>svg(flower(50,50,3,i<step?'#ff8343':'#fffef5',i<step?'#ffdf53':'#aec99c'),'0 0 100 100',i===step-1?'class="bloom"':'')).join('');
  $('dots').setAttribute('aria-label',`走了${step}步，共${rounds.length}步`);
}
function walk(){
  const arrived=step===rounds.length;
  turtle.style.setProperty('--x',13+step/rounds.length*76+'%');
  $('track').classList.toggle('won',arrived);
  if(!step)return;
  bounce(turtle,6,850,2);later(sfx.step,100);mood(turtle,'joy',arrived?0:1300);
}
// Both runners appear on the start line at once, instead of sliding back to it from wherever they stood.
function lineUp(){
  const both=[hare,turtle];
  both.forEach(who=>who.style.transition='none');
  hare.style.setProperty('--x','13%');walk();
  void $('track').offsetWidth;
  both.forEach(who=>{
    who.style.transition='';
    if(!calm())who.animate([{scale:'.6',opacity:0},{scale:'1',opacity:1}],{duration:320,easing:'cubic-bezier(.34,1.56,.64,1)'});
  });
}
function welcome(){
  clearLater();
  app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  nap(false);delete turtle.dataset.mood;
  promptLine('龟兔赛跑','大人念题，乐心自己点。答错别急，先等三秒。','小兔子和小乌龟，要比赛啦！');
  $('task').innerHTML='龟兔<span>赛跑</span>';
  $('sub').textContent='一起帮小乌龟走到终点吧！';
  area.innerHTML=`<div class="modes" role="group" aria-label="每题几张图">
    ${[2,3].map(n=>`<button class="mode" data-mode="${n}" aria-pressed="${mode===n}">${deck(n)}${n===2?'两张图 · 3步':'三张图 · 5步'}</button>`).join('')}
    </div><button class="cta" id="start">${play}出发啦</button>`;
  area.querySelectorAll('.mode').forEach(btn=>tap(btn,()=>{
    mode=Number(btn.dataset.mode);
    try{localStorage.setItem('lexiRaceMode',mode)}catch{}
    area.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b===btn));
    sfx.tap();speak(mode===2?'两张图，走三步。':'三张图，走五步。');
  },'mode'));
  tap($('start'),start,'go');
}
function start(){
  clearLater();nap(false);delete turtle.dataset.mood;step=0;rounds=[];
  const plot=plots[mode];
  for(const pool of plot.pools)rounds.push(deal(pool,rounds));
  app.className='question';$('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  garden();lineUp();dots();ask(true);
  // The whole line goes out in this tap; the hare's dash is the only thing on a timer.
  sfx.tap();speak('预备，跑！'+words);
  hold(1500,area);
  later(()=>{hare.style.setProperty('--x',plot.rest+'%');bounce(hare,13,900,2);sfx.hop();later(sfx.hop,450)},600);
}
function ask(first){
  const [q,right,easy,hard,cue]=tasks[rounds[step]];
  const names=mix(mode===2?[right,easy]:[right,easy,hard]);
  promptLine(q,cue);
  area.innerHTML=`<div class="choices ${mode===3?'three':''}">${names.map(name=>
    `<button class="choice" aria-label="${name}">${picture(name)}<span>${name.replace(/草莓|星星/,'')}</span></button>`).join('')}</div>`;
  const cards=[...area.querySelectorAll('.choice')];
  // One shared key: two hands slapping two cards count as a single answer.
  cards.forEach((btn,i)=>tap(btn,()=>names[i]===right?correct(btn):wrong(btn,names[i],cards),'choice'));
  if(!first){speak(q);hold(600,area)}
}
function wrong(btn,name,cards){
  const [q,right]=tasks[rounds[step]];
  // Name it, set it aside, ask again. When one card is left it lights up and is named too.
  btn.disabled=true;sfx.tap();mood(turtle,'wow',800);
  const open=cards.filter(b=>!b.disabled),sure=open.length===1;
  if(sure)open[0].classList.add('highlight');
  $('cue').textContent=sure?'一起看看亮起来的那张。':called(name)+q;
  speak(called(name)+(sure?'看，亮起来的是'+right+'。':q));
  hold(900);
}
function correct(btn){
  const [,right,,,cue,praise]=tasks[rounds[step]];
  const plot=plots[mode],last=++step===rounds.length,bye=last&&wins+1>=REST_AFTER;
  const counting=right[1]==='颗';
  btn.classList.add('yes');btn.parentNode.classList.add('done');
  promptLine(plot.lines[step-1],cue,praise+(!last?cue:bye?'小乌龟到啦！跑了三次，小乌龟要回家啦。挥挥手，下次见！':'小乌龟到啦！慢慢走，也能走到。一起击掌吧！'));
  const r=btn.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.42,{n:8,spread:r.width*.6,up:r.height*.55});
  dots();sfx.good();speak(words);
  hold(2400);
  // Card first, then the turtle: the tap, the praise and the step read as cause and effect.
  later(()=>{walk();if(step===plot.nap)doze()},300);
  if(last)later(finish,1900);
  else later(()=>reward(right,praise,counting),counting?2000:1200);
}
function reward(right,praise,counting){
  area.innerHTML=`<div id="feedback" role="status">${praise}</div>
    <div class="result"><button class="badge" aria-label="再听一遍">${picture(right)}</button><button class="cta" id="next">${play}接着走</button></div>`;
  const badge=area.querySelector('.badge');
  tap(badge,()=>{
    if(counting){badge.innerHTML=picture(right);badge.classList.add('count')}
    pop(badge);speak(praise);
  },'badge');
  tap($('next'),()=>{sfx.tap();ask()},'go');
  hold(900,area);
}
function finish(){
  const bye=++wins>=REST_AFTER;
  garden();
  if(bye)wins=0;
  app.className=bye?'finish bye':'finish';$('dots').hidden=true;$('home').hidden=true;
  nap(bye);
  if(bye)promptLine('小乌龟要回家啦','和它们挥挥手：下次见！','跑了三次，小乌龟要回家啦。挥挥手，下次见！');
  else promptLine('小乌龟赢啦！','和乐心击个掌，一起说「我们到啦！」','小乌龟赢啦！慢慢走，也能走到。一起击掌吧！');
  $('sub').textContent=bye?'今天跑了三次，下次再来玩！':'小兔子也来和它击掌啦！';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再跑一次</button><button id="back">换个玩法</button>`;
  if(bye)mood(turtle,'joy',0);
  else{
    tap($('again'),start,'go');
    sfx.win();confetti();mood(turtle,'joy',0);mood(hare,'joy',0);
    later(highFive,1900);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
function highFive(){
  if(!at('finish')||at('bye'))return;
  if(!calm()){
    turtle.firstElementChild.animate([{rotate:'0deg'},{rotate:'8deg',translate:'6% -3%',offset:.45},{rotate:'0deg'}],{duration:520});
    hare.firstElementChild.animate([{rotate:'0deg'},{rotate:'-8deg',translate:'-6% -3%',offset:.45},{rotate:'0deg'}],{duration:520});
  }
  later(()=>{
    const a=turtle.getBoundingClientRect(),b=hare.getBoundingClientRect();
    sfx.clap();burst((a.right+b.left)/2,(a.top+b.top)/2+a.height*.35,{n:7,spread:60,up:70});
  },calm()?0:230);
}
function chat(who,line,sound){
  tap(who,()=>{
    if(at('bye')){pop(who.firstElementChild);speak('下次见！');return}
    if(at('finish')){highFive();speak(mix(['耶！','我们到啦！'])[0]);return}
    pop(who.firstElementChild);sound();
    // While a question is up, the question follows the character's line so it is not lost.
    speak(line()+($('next')?'':words));
  },who.id);
}
$('track').insertAdjacentHTML('beforeend','<div class="flag">'+flag+'</div><div id="wins" aria-hidden="true"></div>');
$('scene').innerHTML=meadow()+'<div class="sun">'+sunshine()+'</div>';
app.insertAdjacentHTML('beforeend',`<div class="flowers">${daisies()}</div><div class="flowers other">${daisies()}</div>`);
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
$('track').insertAdjacentHTML('beforebegin','<div id="dots" class="steps" role="img"></div>');
turtle.innerHTML=tortoise();
chat(turtle,()=>'我是小乌龟，一步，一步。',()=>{sfx.step();mood(turtle,'joy',900)});
chat(hare,()=>asleep?'呼，呼，小兔睡着啦。':'我是小兔子，跳，跳，跳！',()=>{if(asleep)sfx.snore();else{sfx.hop();mood(hare,'joy',900)}});
// 键盘：两张图用 ← →，三张图中间那张用空格（play.js）；这个游戏没有别的东西要拍空格。
keys.main=()=>null;keys.space=false;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
