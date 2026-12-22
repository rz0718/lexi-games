// 你怎么啦：小动物遇到一件事，乐心先看脸，说出它的心情（难过、生气、害怕），再想办法安慰它。
// 看脸那一步有一张对得上；安慰那一步两样都是好办法，选哪个都对。
// 画面里只有皱眉、撇嘴，没有大哭、受伤。
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
// helps 每一项：[卡片上的画, 卡片上的字, 帮的时候说的话, 小动物身上多了什么]
const FRIENDS=[
  {who:'rabbit',feel:'sad',word:'难过',happened:'小兔的积木倒了。',better:'小兔开心啦！',
   helps:[['hug','抱一抱','抱一抱小兔。','hug'],['build','一起搭','我们一起搭积木。','none']]},
  {who:'bear',feel:'mad',word:'生气',happened:'小熊的鞋子穿不上。',better:'小熊不生气啦！',
   helps:[['breathe','吹口气','慢慢吹一口气，呼。','none'],['shoe','帮帮忙','帮小熊穿鞋子。','shoes']]},
  {who:'cat',feel:'scared',word:'害怕',happened:'外面打雷了，轰隆隆。',better:'小猫不害怕啦！',
   helps:[['hug','抱一抱','抱一抱小猫。','hug'],['blanket','盖毯子','给小猫盖上小毯子。','blanket']]}
];
const area=$('activity'),app=$('app'),stage=$('stage');
const at=name=>app.classList.contains(name);
// state：idle 不在玩 · feel 看脸，等着选心情 · named 说对了 · help 等着选怎么帮 · better 好起来了
let state='idle',turn=0,plays=0,friend=null,happen=null,opts=[],good=0;

const put=(el,[x,y,w,h])=>el.style.cssText=`left:${x/4}%;top:${y/3}%;width:${w/4}%;height:${h/3}%`;
const NAME=()=>KIN[FRIENDS[turn].who];
function whenQuiet(min,then,max=9000){
  const t0=performance.now();
  const tick=()=>{const t=performance.now()-t0;if(t<min||(talking()&&t<max))later(tick,120);else then()};
  later(tick,120);
}
function steps(){
  $('dots').innerHTML=FRIENDS.map((_,i)=>i===turn-1?heartDot(true).replace('<svg','<svg class="bloom"'):heartDot(i<turn)).join('');
  $('dots').setAttribute('aria-label',`帮了 ${turn} 个，一共 ${FRIENDS.length} 个`);
}
const sigh=()=>tone(420,250,.42,{v:.04,a:.08});
const thunder=()=>{noise(130,70,.9,{v:.16,q:.9,a:.12,h:.2})};
function add(cls,box,html,label){
  const el=document.createElement(label?'button':'div');
  el.className=cls;if(label)el.setAttribute('aria-label',label);
  el.innerHTML=html;put(el,box);stage.append(el);return el;
}
// 两张选项卡：[画, 字]
function cards(list,pick){
  opts.forEach(o=>o.remove());
  opts=list.map(([art,text],i)=>{
    const b=add('opt',[i?214:46,188,140,108],`<i>${art}</i><span>${text}</span>`,text);
    b.dataset.key=i?'→':'←';
    // 同一个 key：两只手同时点两张，只算一张
    tap(b,()=>pick(i),'opt');
    return b;
  });
}

/* ---------- 它怎么了？看一看脸 ---------- */
function meet(){
  const f=FRIENDS[turn],name=NAME();
  state='feel';app.className='play';area.innerHTML='';stage.innerHTML='';opts=[];
  friend=add('friend',[82,2,140,182],friendArt(f.who),name);
  mood(friend,f.feel,0);
  tap(friend,()=>{pop(friend);sfx.tap();remark(state==='feel'||state==='help'?f.happened:`我是${name}。`)},'friend');
  happen=add('happen',[232,42,130,126],eventArt(f.who,'before'));
  good=Math.random()<.5?0:1;
  const pair=[[headArt(f.who,f.feel),f.word],[headArt(f.who,'joy'),'开心']];
  cards(good?pair.reverse():pair,feel);
  promptLine(`${name}怎么了？`,[
    '大人先来：指着小兔说：「眉毛弯弯，它难过了。」再点一点。',
    '请乐心看看小熊的脸，学一学它皱眉头：「小熊怎么了？」',
    '轻轻问乐心：「轰隆隆，小猫怎么了？」等乐心指一指。'][turn],`${f.happened}${name}怎么了？`);
  $('task').innerHTML=`${name}<span>怎么了</span>？`;
  steps();f.who==='cat'?thunder():sigh();speak(words);
  hold(900);
}
function feel(i){
  if(state==='help')return help(i);
  if(state!=='feel')return;
  const f=FRIENDS[turn],name=NAME();
  if(i!==good){
    // 不算错：两张脸比一比，对得上的那张亮起来
    opts[i].disabled=true;opts[good].classList.add('hint');sfx.tap();
    cueLine(`开心是笑眯眯的。和${name}的脸比一比，哪一张一样？`);
    speak(`开心是笑眯眯的。看看${name}的脸。`);
    return;
  }
  state='named';
  opts.forEach((o,n)=>{o.disabled=true;o.classList.remove('hint');o.classList.toggle('picked',n===i)});
  sfx.good();
  promptLine(`${name}${f.word}了`,`和乐心一起说：「${name}${f.word}了。」再问：「乐心也${f.word}过吗？」`,`对，${name}${f.word}了。`);
  $('task').innerHTML=`${name}<span>${f.word}</span>了`;
  speak(words);
  hold(12000);
  whenQuiet(2200,()=>later(comfort,1500));
}
/* ---------- 怎么帮帮它？两样都好 ---------- */
function comfort(){
  const f=FRIENDS[turn],name=NAME();
  state='help';
  cards(f.helps.map(([art,text])=>[HELP_ART[art],text]),feel);
  promptLine(`怎么帮帮${name}？`,`两个都是好办法，听乐心的。问：「${f.helps[0][1]}，还是${f.helps[1][1]}？」`,`我们怎么帮帮${name}？`);
  $('task').innerHTML=`怎么<span>帮帮</span>${name}？`;
  speak(words);
  hold(900);
}
function help(i){
  const f=FRIENDS[turn],name=NAME(),[art,text,line1,wear]=f.helps[i];
  state='better';turn++;
  opts.forEach((o,n)=>{o.disabled=true;o.classList.toggle('picked',n===i)});
  friend.innerHTML=friendArt(f.who,wear);
  if(art==='breathe')sfx.blow();else sfx.plop(2);
  later(()=>{
    // 事情也跟着好起来：积木搭好、鞋子穿好、雨停了
    if(art!=='hug'||f.who==='cat'){happen.innerHTML=eventArt(f.who,wear==='shoes'?'worn':'after');happen.classList.add('fresh')}
    mood(friend,'joy',0);sfx.good();steps();
    const r=friend.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height*.45,{n:8,art:heart,colors:['#ff6f8f','#ff9ecb','#fffef4'],spread:r.width*.7,up:r.height*.45,size:24});
  },900);
  promptLine(f.better,`${name}说：「谢谢乐心！」请乐心说：「不客气！」`,`${line1}${f.better}谢谢乐心！`);
  speak(words);
  hold(12000);
  whenQuiet(3200,()=>later(()=>turn===2?pause():turn<FRIENDS.length?meet():finish(),1700));
}

/* ---------- 一局的流程 ---------- */
function group3(face){
  stage.innerHTML='';opts=[];
  [['bear',0],['cat',260],['rabbit',120]].forEach(([k,x],i)=>{
    const b=add('friend',[x,i===2?66:104,i===2?160:140,i===2?208:182],friendArt(k),KIN[k]);
    mood(b,face,0);
    tap(b,()=>{pop(b);sfx.tap();remark(at('bye')?'下次见！':`我是${KIN[k]}。`)},'friend');
  });
}
function welcome(){
  clearLater();
  state='idle';turn=0;app.className='intro';
  $('home').hidden=true;$('dots').hidden=true;
  group3('idle');
  promptLine('你怎么啦','看看小动物的脸，说一说它的心情，再想办法帮帮它。','看看小动物的脸，它们怎么啦？');
  $('task').innerHTML='你<span>怎么啦</span>';
  $('sub').textContent='难过、生气、害怕，抱一抱就好啦';
  area.innerHTML=`<button class="cta" id="start">${play}去看看</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  turn=0;
  $('sub').textContent='';$('home').hidden=false;$('dots').hidden=false;
  sfx.tap();meet();
}
// 放下屏幕：两个人做脸。先生气，再开心。
function pause(){
  state='idle';app.className='pause';
  stage.innerHTML='';opts=[];
  add('duo',[20,34,360,170],faceDuo('bear'));
  promptLine('轮到我们啦！','大人和乐心面对面，一起做生气的脸，吹一口气，再变成开心的脸。','轮到我们啦！做一个生气的脸。再做一个开心的脸！');
  speak(words);
  area.innerHTML='<div class="card"><p>做一个<b>生气</b>的脸，<br>再做一个<b>开心</b>的脸。</p></div><button class="cta" id="done">做好啦</button>';
  tap($('done'),()=>{sfx.tap();meet()},'go');
  hold(1800,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  state='idle';app.className=bye?'finish bye':'finish';
  $('home').hidden=true;$('dots').hidden=true;
  group3('joy');
  if(bye)promptLine('小动物要回家啦','和小动物挥挥手：「下次见！」','小动物要回家啦。下次见！');
  else promptLine('大家都开心啦！','抱一抱乐心，问：「乐心今天开心吗？」','大家都开心啦！我们也抱一抱吧！');
  $('sub').textContent=bye?'今天玩了三次，下次再来玩！':'有人帮，有人抱，心里暖暖的。';
  speak(words);
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再玩一次</button><button id="back">回到开始</button>`;
  if(!bye){tap($('again'),start,'go');sfx.win();confetti()}
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2000,area);
}

// 键盘：← → 选左边、右边那张卡；空格不用
keys.main=()=>null;keys.space=false;
keys.left=()=>state==='feel'||state==='help'?opts[0]:null;
keys.right=()=>state==='feel'||state==='help'?opts[1]:null;
$('scene').innerHTML=room('#fde7e2','#fbdfd8','#e8c49a','#d3a270');
setup('Lexi 的小游戏','<img src="card.svg" alt="">',welcome);
welcome();
