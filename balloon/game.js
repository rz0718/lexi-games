// 每组先示范一个词，再让乐心找另一个。两边的位置在同一组内保持不变。
const pairs=[
  {
    kind:'size',colors:['red','yellow'],
    words:['大','小'],names:['大气球','小气球'],
    ask:['哪个气球大？','哪个气球小？'],
    action:'用手臂围个大圈，再用手指捏个小圈。'
  },
  {
    kind:'height',colors:['blue','violet'],
    words:['高','低'],names:['飞得高的气球','飞得低的气球'],
    ask:['哪个飞得高？','哪个飞得低？'],
    action:'和乐心一起把手举高，再放低。'
  },
  {
    kind:'count',colors:['mint','red'],
    words:['多','少'],names:['三个气球，多','一个气球，少'],
    ask:['哪边气球多？','哪边气球少？'],
    action:'你伸五根手指，乐心伸一根。谁的多？'
  }
];
const app=$('app'),area=$('activity'),choices=[$('left'),$('right')];
const REST_AFTER=3;
let round,turn,first,plays=0;
const coin=()=>Math.random()<.5?0:1;
const current=()=>pairs[round];
function say(title,cue,voice){
  promptLine(title,cue,voice);
  speak(words);
}
function stars(n){
  $('dots').innerHTML=pairs.map((pair,i)=>svg(i<n?star(20,20,.96):
    star(20,20,.96,i===n?'#fffadf':'#ffffff70',i===n?'#ffa12b':'#72bece'),'0 0 40 42')).join('');
  $('dots').setAttribute('aria-label',`已经完成 ${n} 组，一共 ${pairs.length} 组`);
  if(n)pop($('dots').children[n-1]);
}
function shine(el){
  const r=el.getBoundingClientRect();
  pop(el);
  burst(r.left+r.width*.5,r.top+r.height*.36,{n:8,spread:Math.min(115,r.width*.7),up:Math.min(110,r.height*.54)});
}
function welcome(){
  clearLater();stopVoice();
  app.className='intro';
  $('home').hidden=true;
  promptLine('气球比一比','爸爸妈妈先点一个，乐心再找另一个。','和小兔一起，比比气球吧！');
  $('task').innerHTML='<span>气球</span>比一比';
  area.innerHTML=`<button class="cta" id="start">${play}开始玩</button>`;
  tap($('start'),start);
}
function start(){
  clearLater();
  round=0;$('home').hidden=false;
  beginPair();
}
function beginPair(){
  const pair=current();
  // 第二局换乐心要找的词。左右和颜色分别打乱，不能靠位置或颜色猜答案。
  first=plays%2;turn=0;
  const side=coin(),color=coin();
  $('field').className=pair.kind;
  choices.forEach((button,i)=>{
    const value=(i+side)%2;
    const paint=pair.colors[(i+color)%2];
    const art=pair.kind==='count'?bunch('b'+i,paint,value===0?3:1):single('b'+i,paint);
    button.className='choice';
    button.dataset.value=value;
    button.setAttribute('aria-label',pair.names[value]);
    button.innerHTML=`<span class="float">${art}</span><span class="label" hidden>${pair.words[value]}</span>`;
    // 字牌挂在按钮外面，点到字牌下沿也能听。与气球共用防连点的键。
    tap(button.querySelector('.label'),()=>choose(button),'pair');
  });
  app.className='play';
  stars(round);
  sfx.bubble();
  ask();
  hold(650);
}
function ask(praise=''){
  const pair=current(),target=turn?1-first:first;
  const role=turn?'轮到乐心啦':'爸爸妈妈先来';
  const cue=turn?'等乐心指一指，再让乐心自己点。':`大人先点，边点边说「${pair.words[target]}」。`;
  area.innerHTML=`<div class="turn">${rabbit()}<p>${role}</p></div>`;
  say(pair.ask[target],cue,praise+role+'。'+pair.ask[target]);
  $('task').innerHTML=pair.ask[target].replace(pair.words[target],`<span>${pair.words[target]}</span>`);
}
function choose(button){
  const pair=current(),value=Number(button.dataset.value);
  const name=pair.names[value];
  if(app.classList.contains('pause')){
    shine(button);sfx.tap();speak(name+'！');
    return;
  }
  if(!app.classList.contains('play'))return;
  const target=turn?1-first:first;
  if(value!==target){
    // 先说出孩子点到的是什么，再给另一边加上柔光。两边都还能点。
    pop(button);sfx.tap();
    choices.find(b=>Number(b.dataset.value)===target).classList.add('hint');
    $('cue').textContent=`这是「${pair.words[value]}」。一起看看亮起来的那边。`;
    speak(name+'。'+pair.ask[target]);
    return;
  }
  button.classList.remove('hint');button.classList.add('found');
  button.querySelector('.label').hidden=false;
  shine(button);sfx.good();
  if(turn===0){
    turn=1;
    ask(name+'！');
    hold(850);
  }else pause(name);
}
function pause(name){
  const pair=current();
  app.className='pause';
  stars(round+1);
  say(pair.words.join('和'),pair.action,name+'！'+pair.action);
  area.innerHTML='<button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{
    round++;
    if(round===pairs.length)finish();
    else beginPair();
  });
  hold(1100,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  app.className=bye?'finish bye':'finish';
  $('home').hidden=true;
  if(bye){
    plays=0;
    say('小兔下次见！','和小兔挥挥手，休息一下吧。','气球飞回家啦！挥挥手，下次见！');
    area.innerHTML='<button id="back">大人：回到开始</button>';
  }else{
    say('一起击个掌！','大人说「大、高、多」，乐心接「小、低、少」。','大和小，高和低，多和少。一起击个掌吧！');
    area.innerHTML=`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
    tap($('again'),start);
    confetti();sfx.win();
  }
  tap($('back'),welcome);
  hold(1500,area);
}
$('scene').innerHTML=scenery();
flightArt();
for(const [id,text] of [['red','大大的红气球！'],['yellow','小小的黄气球！'],['bunny','我是小兔，一起飞吧！']]){
  tap($(id),()=>{
    shine($(id));sfx.hop();
    speak(app.classList.contains('bye')?'下次见！':text);
  });
}
// 两只手同时点，只算一次。
choices.forEach(button=>tap(button,()=>choose(button),'pair'));
// 键盘：两边的气球用 ← →，「做好啦」用回车；这个游戏没有别的东西要拍空格。
keys.main=()=>null;keys.space=false;
keys.left=()=>choices[0];keys.right=()=>choices[1];
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
