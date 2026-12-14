// 帮手按故事里的顺序一个一个来。turn 是叫这个帮手时给大人的话：大人叫、宝宝叫，轮着来。
const cast=[
  {id:'granny',name:'老奶奶',hi:'老奶奶来啦！',turn:'这次爸爸妈妈点老奶奶，喊「快来呀！」',sound:()=>sfx.hop()},
  {id:'dog',name:'小狗',hi:'汪汪，小狗来啦！',turn:'轮到宝宝啦：点点小狗，喊「快来呀！」',sound:woof},
  {id:'cat',name:'小猫',hi:'喵喵，小猫来啦！',turn:'这次爸爸妈妈点小猫，宝宝喊「快来呀！」',sound:meow}
];
const counts=['一个','两个','三个'],times=['一下','两下','三下'];
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const HEAVES=3;     // 最后大家一起拔，点这么多下
// 萝卜埋在土里的深度（占自身高度的百分比），每拔一次往上冒一点，最后两下露出眼睛
const SINK=[51,49,47,45,43,29,19],OUT=-10;
const area=$('activity'),app=$('app'),field=$('field'),radish=$('radish'),grandpa=$('grandpa');
const pals=cast.map(c=>$(c.id));
const at=name=>app.classList.contains(name);
// stage: intro · solo 老爷爷自己拔 · call 等着点帮手 · pull 帮手来了再拔 · busy 画面在演 · rest 放下屏幕 · heave 一起拔 · end
let stage='intro',joined=0,heaves=0,tugs=0,plays=0;

/* ---------- 这个游戏自己的音效：都不比共用的响 ---------- */
function grunt(n=0){tone(175+n*14,255+n*14,.16,{v:.06,type:'triangle',a:.03});tone(255+n*14,150,.22,{at:.2,v:.055,type:'triangle',a:.02});noise(480,900,.3,{at:.1,v:.08,q:2,a:.08})}
function plop(){tone(250,960,.1,{v:.07,a:.006});noise(1200,3200,.09,{at:.02,v:.1,q:.8,a:.005});tone(960,1380,.08,{at:.11,v:.035})}
function thud(){tone(170,85,.16,{v:.065,a:.006});noise(500,260,.1,{v:.09,a:.005})}
function woof(){[0,.2].forEach(at=>tone(430,250,.11,{at,v:.06,type:'triangle',a:.008}))}
function meow(){tone(680,980,.16,{v:.045,a:.03});tone(980,620,.26,{at:.16,v:.045,a:.01})}

const crew=()=>[grandpa,...pals.slice(0,joined)];
function pips(n,what){
  $('dots').hidden=false;
  $('dots').innerHTML=[1,2,3].map(i=>svg(pip(i,i<=n),'0 0 100 100',i===n?'class="bloom"':'')).join('');
  $('dots').setAttribute('aria-label',what+n);
}
// 「嘿哟！」从队伍头上冒出来
function shout(text){
  const r=grandpa.getBoundingClientRect(),p=document.createElement('i');
  p.className='bit shout';p.textContent=text;
  p.style.cssText=`left:${r.x+r.width*.2}px;top:${r.y-r.height*.12}px`;
  document.body.append(p);
  p.animate(calm()?[{opacity:1},{opacity:1,offset:.7},{opacity:0}]:
    [{opacity:0,transform:'translateY(40%) scale(.6)'},{opacity:1,transform:'none',offset:.25},{opacity:1,offset:.7},{opacity:0,transform:'translateY(-60%)'}],
    {duration:900,fill:'both'}).onfinish=()=>p.remove();
}
// 拔一下：队伍往后仰，萝卜晃一晃。人越多晃得越厉害；rise 为真时萝卜往上冒一点。
function tug(rise){
  const k=3+joined*2+heaves*3;
  if(rise){tugs=Math.min(tugs+1,SINK.length-1);radish.style.setProperty('--sink',SINK[tugs])}
  grunt(joined);shout('嘿哟！');
  if(calm()){pop(radish);return}
  crew().forEach((who,i)=>who.firstElementChild.animate(
    [{rotate:'0deg'},{rotate:'-10deg',translate:'-3% 0',offset:.4},{rotate:'2deg',offset:.78},{rotate:'0deg'}],{duration:640,delay:i*45}));
  radish.firstElementChild.animate(
    [{rotate:'0deg'},{rotate:-k+'deg'},{rotate:k+'deg'},{rotate:-k/2+'deg'},{rotate:k/3+'deg'},{rotate:'0deg'}],{duration:720,delay:150});
}
function reset(){
  joined=heaves=tugs=0;
  pals.forEach(p=>{p.hidden=true;p.disabled=false;p.className='who helper';delete p.dataset.mood});
  grandpa.classList.remove('sat');radish.classList.remove('out');
  delete grandpa.dataset.mood;delete radish.dataset.mood;
  radish.innerHTML=turnip();radish.style.setProperty('--sink',SINK[0]);
  field.classList.remove('aim');
  $('dots').hidden=true;area.innerHTML='';
}
function welcome(){
  clearLater();reset();
  app.className='intro';stage='intro';
  $('home').hidden=true;
  promptLine('拔萝卜','大人念，宝宝点。拔的时候一起喊「嘿哟」。','好大的萝卜！老爷爷要拔萝卜啦！');
  $('task').innerHTML='拔<span>萝卜</span>';
  $('sub').textContent='一起帮老爷爷拔萝卜吧！';
  area.innerHTML=`<button class="cta" id="start">${play}开始拔</button>`;
  tap($('start'),start,'go');
}
// 第一步：老爷爷一个人拔
function start(){
  clearLater();reset();
  app.className='play';stage='solo';
  $('sub').textContent='';$('home').hidden=false;
  promptLine('点一点大萝卜','先请宝宝点萝卜，帮老爷爷拔一拔。','拔萝卜喽！点一点大萝卜。');
  field.classList.add('aim');
  sfx.tap();speak(words);
  hold(1300);
}
// 第二步：帮手出现，等人来点
function invite(i){
  const c=cast[i],p=pals[i];
  stage='call';p.hidden=false;
  promptLine('叫'+c.name+'来帮忙',c.turn,'叫'+c.name+'来帮忙！'+c.name+'，快来呀！');
  if(i)mood(p,'joy',1200);
}
function join(i){
  const c=cast[i],p=pals[i];
  joined=i+1;stage='pull';
  p.classList.add('queued','walking');p.disabled=true;
  later(()=>p.classList.remove('walking'),950);
  c.sound();later(sfx.step,300);mood(p,'joy',1700);
  promptLine(counts[i]+'！'+c.name+'来啦','一起数：'+counts[i]+'帮手。再点萝卜拔一拔。',c.hi+counts[i]+'帮手。再拔一拔大萝卜！');
  pips(joined,'帮手');speak(words);
  later(()=>field.classList.add('aim'),950);
  hold(1500);
}
// 放下屏幕：两个人自己拔一拔
function rest(){
  stage='rest';app.className='pause';$('dots').hidden=true;
  promptLine('放下屏幕，一起拔','放下手机：抱住宝宝的腰，一起往后拔。','放下屏幕，我们也来拔。抱着宝宝的腰，往后拔。嘿哟，嘿哟！');
  area.innerHTML=`<div class="rest">${hug}<p>大人抱着宝宝的腰，一起往后拔，喊<b>「嘿哟、嘿哟」</b></p></div>
    <button class="cta" id="done">${check}做好啦</button>`;
  tap($('done'),together,'go');
  hold(1600,area);
}
// 第三步：大家一起拔，点三下
function together(){
  stage='heave';app.className='play';area.innerHTML='';heaves=0;
  promptLine('大家一起拔！','轮到宝宝啦：点三下萝卜，一起喊「嘿哟」。','大家一起拔！点三下大萝卜。');
  pips(0,'拔了几下：');field.classList.add('aim');
  sfx.tap();speak(words);
  hold(900);
}
function pull(){
  if(stage==='solo'){
    stage='busy';field.classList.remove('aim');tug(true);
    promptLine('拔不动！','老爷爷一个人拔不动，要找帮手啦。','嘿哟！拔不动。叫老奶奶来帮忙！');
    speak(words);mood(grandpa,'wow',1300);
    later(()=>invite(0),1400);hold(1700);
  }else if(stage==='call'){
    // 帮手还没叫来就点萝卜：照样拔一下，再说一遍要叫谁
    tug(false);speak('嘿哟！拔不动。'+words);hold(700);
  }else if(stage==='pull'){
    stage='busy';field.classList.remove('aim');tug(true);
    crew().forEach(who=>mood(who,'wow',1300));
    if(joined<cast.length){
      promptLine('还是拔不动！','人还不够，再找一个帮手。','嘿哟！还是拔不动。叫'+cast[joined].name+'来帮忙！');
      speak(words);
      later(()=>invite(joined),1400);hold(1700);
    }else{
      promptLine('萝卜动啦！','萝卜动了一下！先放下屏幕。','嘿哟！萝卜动啦！放下屏幕，我们也来拔。抱着宝宝的腰，往后拔。');
      speak(words);
      later(rest,1500);hold(1500);
    }
  }else if(stage==='heave'){
    heaves++;pips(heaves,'拔了几下：');
    if(heaves>=HEAVES){out();return}
    tug(true);mood(radish,'wow',0);field.classList.remove('aim'); // 萝卜冒高了，指示的小手让开
    promptLine('嘿哟！'+times[heaves-1],'再来！和宝宝一起喊「嘿哟」。','嘿哟！'+times[heaves-1]+'。');
    speak(words);hold(650);
  }else if(stage==='rest'){
    pop(radish);sfx.tap();
  }else if(stage==='end'){
    pop(radish.firstElementChild);sfx.hop();
    speak(at('bye')?'下次见！':'大家一起，就拔出来啦！');
  }
}
// 「啵」地出来，大家笑着坐倒
function out(){
  const bye=plays+1>=REST_AFTER,team=crew();
  stage='busy';field.classList.remove('aim');
  promptLine('啵！出来啦！','萝卜出来啦！大家笑着坐倒啦。',
    '嘿哟！啵！萝卜出来啦！'+(bye?'拔了三次，大萝卜要回家啦。挥挥手，下次见！':'大家一起，就拔出来啦！抱一抱吧！'));
  speak(words);tug(false);
  later(()=>{
    radish.classList.add('out');radish.style.setProperty('--sink',OUT);mood(radish,'joy',0);plop();
    const r=radish.getBoundingClientRect();
    burst(r.x+r.width/2,r.bottom-r.height*.12,{n:10,colors:['#b97d4c','#ffc93c','#8a5a34','#fff'],spread:r.width*.8,up:r.height*.5});
  },300);
  later(()=>{team.forEach(who=>{who.classList.add('sat');mood(who,'joy',0)});thud()},700);
  later(finish,2100);
  hold(2600);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  stage='end';app.className=bye?'finish bye':'finish';$('dots').hidden=true;$('home').hidden=true;
  if(bye){
    radish.innerHTML=turnip(true);delete radish.dataset.mood;
    promptLine('大萝卜要回家啦','和大家挥挥手：下次见！','拔了三次，大萝卜要回家啦。挥挥手，下次见！');
  }else promptLine('拔出来啦！','抱一抱宝宝，说「大家一起，就拔出来啦！」','萝卜出来啦！大家一起，就拔出来啦！抱一抱吧！');
  $('sub').textContent=bye?'今天拔了三次，下次再来玩！':'大家一起，就拔出来啦！';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再拔一次</button><button id="back">回到开始</button>`;
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();
    later(hugs,1500);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
// 结局的「抱一抱」：队伍上面飘起几颗爱心
function hugs(){
  if(!at('finish')||at('bye'))return;
  const r=field.getBoundingClientRect();
  sfx.good();burst(r.x+r.width*.5,r.y+r.height*.45,{n:7,art:heart,colors:['#ff7b8f','#ffb0c0','#ff6f61'],spread:r.width*.4,up:r.height*.45,size:26,dur:1100});
}

field.insertAdjacentHTML('afterbegin','<div class="hut">'+hut+'</div><div class="bed">'+bed+'</div>');
radish.insertAdjacentHTML('afterend','<div class="mound">'+mound+'</div>');
field.insertAdjacentHTML('beforeend','<div class="point">'+pointer+'</div>');
field.insertAdjacentHTML('beforebegin','<div id="dots" class="steps" role="img" hidden></div>');
$('scene').innerHTML=farm();
app.insertAdjacentHTML('beforeend',`<div class="deco sun">${sunshine()}</div><div class="deco flowers">${daisies()}</div><div class="deco flowers other">${daisies()}</div><div class="deco basket">${basket}</div><div class="deco can">${can}</div>`);
$('task').parentNode.insertAdjacentHTML('beforeend','<p class="sub" id="sub"></p>');
grandpa.innerHTML=oldMan();
[oldLady,puppy,kitty].forEach((draw,i)=>{
  pals[i].innerHTML=draw();
  tap(pals[i],()=>{if(stage==='call'&&i===joined)join(i)},cast[i].id);
});
tap(radish,pull,'radish');
tap(grandpa,()=>{
  pop(grandpa.firstElementChild);sfx.tap();
  if(at('bye')){speak('下次见！');return}
  if(!grandpa.classList.contains('sat'))mood(grandpa,'joy',900);
  // 游戏进行中，老爷爷说完自己的话，再把现在要做的事说一遍
  speak(at('finish')?'哈哈，好大的萝卜！':'我是老爷爷。'+(at('play')&&stage!=='busy'?words:''));
},'grandpa');
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
