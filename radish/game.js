// 老奶奶总是第一个来（爸爸妈妈叫）。第二个由乐心挑：小狗和小猫一起跑出来，
// 乐心点谁就叫谁；剩下的那个第三个来，大人点、乐心喊。
const cast=[
  {id:'granny',name:'老奶奶',hi:'老奶奶来啦！',sound:()=>sfx.hop()},
  {id:'dog',name:'小狗',hi:'汪汪，小狗来啦！',sound:woof},
  {id:'cat',name:'小猫',hi:'喵喵，小猫来啦！',sound:meow}
];
const SLOT=[42,26,12.5]; // 排队的位置：第一个、第二个、第三个帮手站在哪儿
const counts=['一个','两个','三个'],times=['一下','两下','三下'];
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const HEAVES=3;     // 最后大家一起拔，点这么多下
// 萝卜埋在土里的深度（占自身高度的百分比），每拔一次往上冒一点，最后两下露出眼睛
const SINK=[51,49,47,45,43,29,19],OUT=-10;
const area=$('activity'),app=$('app'),field=$('field'),radish=$('radish'),grandpa=$('grandpa');
const pals=cast.map(c=>$(c.id));
const at=name=>app.classList.contains(name);
// stage: intro · solo 老爷爷自己拔 · call 等着点帮手 · pick 乐心挑一个 · pull 帮手来了再拔 · busy 画面在演
//        rest 一起玩（不看屏幕）· heave 一起拔 · end
// team 是已经排进队里的帮手（cast 的下标，按来的先后）；fed 是结局里萝卜分到第几个人。
let stage='intro',team=[],heaves=0,tugs=0,plays=0,fed=0;
const waiting=()=>[0,1,2].filter(i=>!team.includes(i));

/* ---------- 这个游戏自己的音效：都不比共用的响 ---------- */
function grunt(n=0){tone(175+n*14,255+n*14,.16,{v:.06,type:'triangle',a:.03});tone(255+n*14,150,.22,{at:.2,v:.055,type:'triangle',a:.02});noise(480,900,.3,{at:.1,v:.08,q:2,a:.08})}
function plop(){tone(250,960,.1,{v:.07,a:.006});noise(1200,3200,.09,{at:.02,v:.1,q:.8,a:.005});tone(960,1380,.08,{at:.11,v:.035})}
function thud(){tone(170,85,.16,{v:.065,a:.006});noise(500,260,.1,{v:.09,a:.005})}
function woof(){[0,.2].forEach(at=>tone(430,250,.11,{at,v:.06,type:'triangle',a:.008}))}
function meow(){tone(680,980,.16,{v:.045,a:.03});tone(980,620,.26,{at:.16,v:.045,a:.01})}

// 分给大家吃的一小块萝卜
const bite=svg('<circle cx="50" cy="50" r="38" fill="#fff6f2" stroke="#e2557a" stroke-width="12"/><circle cx="50" cy="50" r="17" fill="#ffd9e0"/>');
const crew=()=>[grandpa,...team.map(i=>pals[i])];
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
  const k=3+team.length*2+heaves*3;
  if(rise){tugs=Math.min(tugs+1,SINK.length-1);radish.style.setProperty('--sink',SINK[tugs])}
  grunt(team.length);shout('嘿哟！');
  if(calm()){pop(radish);return}
  crew().forEach((who,i)=>who.firstElementChild.animate(
    [{rotate:'0deg'},{rotate:'-10deg',translate:'-3% 0',offset:.4},{rotate:'2deg',offset:.78},{rotate:'0deg'}],{duration:640,delay:i*45}));
  radish.firstElementChild.animate(
    [{rotate:'0deg'},{rotate:-k+'deg'},{rotate:k+'deg'},{rotate:-k/2+'deg'},{rotate:k/3+'deg'},{rotate:'0deg'}],{duration:720,delay:150});
}
function reset(){
  team=[];heaves=tugs=fed=0;
  pals.forEach(p=>{p.hidden=true;p.disabled=false;p.className='who helper';delete p.dataset.mood;delete p.dataset.slot;delete p.dataset.side});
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
  promptLine('拔萝卜','大人念，乐心点。拔的时候一起喊「嘿哟」。','好大的萝卜！');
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
  promptLine('点一点大萝卜','先请乐心点萝卜，帮老爷爷拔一拔。','拔萝卜喽！点点萝卜。');
  field.classList.add('aim');
  sfx.tap();speak(words);
  hold(1300);
}
// 第二步：帮手出现，等人来点。第一个是老奶奶，第三个是剩下的那个：都是大人点。
function invite(){
  const left=waiting();
  if(left.length===2)return choose(left);
  const i=left[0],c=cast[i],p=pals[i];
  stage='call';p.hidden=false;
  promptLine('叫'+c.name+'来帮忙',team.length?'这次爸爸妈妈点'+c.name+'，乐心喊「快来呀！」':'这次爸爸妈妈点老奶奶，喊「快来呀！」',
    '叫'+c.name+'来帮忙！'+c.name+'，快来呀！');
  if(team.length)mood(p,'joy',1200);
}
// 乐心挑：小狗和小猫一起跑出来，点谁就叫谁。没有对错。
function choose(two){
  stage='pick';
  two.forEach((i,k)=>{const p=pals[i];p.dataset.side=k?'r':'l';p.hidden=false;p.classList.add('pick');mood(p,'joy',1200)});
  promptLine('叫谁来帮忙？','问乐心：「我们叫谁来帮忙呀？」乐心指一指、点一点。','叫谁来帮忙呀？');
  speak(words,{queue:true});
}
function join(i){
  const c=cast[i],p=pals[i];
  team.push(i);const n=team.length;stage='pull';
  // 乐心挑剩下的那个先回去等着，第三个再出来。
  pals.forEach((o,k)=>{if(o.classList.contains('pick')&&k!==i)o.hidden=true;o.classList.remove('pick');delete o.dataset.side});
  p.dataset.slot=n;
  p.classList.add('queued','walking');p.disabled=true;
  later(()=>p.classList.remove('walking'),950);
  c.sound();later(sfx.step,300);mood(p,'joy',1700);
  promptLine(counts[n-1]+'！'+c.name+'来啦','一起数：'+counts[n-1]+'帮手。再点萝卜拔一拔。',c.hi+'拔一拔！');
  pips(n,'帮手');speak(words);
  later(()=>field.classList.add('aim'),950);
  hold(1500);
}
// 轮到我们一起玩：两个人自己拔一拔（坐在电脑前也能做）
function rest(){
  stage='rest';app.className='pause';$('dots').hidden=true;
  promptLine('轮到我们一起拔啦！','抱住乐心的腰，一起往后仰，喊「嘿哟、嘿哟」。','轮到我们一起拔啦！嘿哟！嘿哟！');
  area.innerHTML=`<div class="rest">${hug}<p>大人抱着乐心的腰，一起往后仰，喊<b>「嘿哟、嘿哟」</b></p></div>
    <button class="cta" id="done">${check}做好啦</button>`;
  tap($('done'),together,'go');
  hold(1600,area);
}
// 第三步：大家一起拔，点三下
function together(){
  stage='heave';app.className='play';area.innerHTML='';heaves=0;
  promptLine('大家一起拔！','轮到乐心啦：点三下萝卜，一起喊「嘿哟」。','大家一起拔！点三下大萝卜。');
  pips(0,'拔了几下：');field.classList.add('aim');
  sfx.tap();speak(words);
  hold(900);
}
function pull(){
  if(stage==='solo'){
    stage='busy';field.classList.remove('aim');tug(true);
    promptLine('拔不动！','老爷爷一个人拔不动，要找帮手啦。','嘿哟！拔不动。叫老奶奶来帮忙！');
    speak(words);mood(grandpa,'wow',1300);
    later(invite,1400);hold(1400);
  }else if(stage==='call'||stage==='pick'){
    // 帮手还没叫来就点萝卜：照样拔一下，再说一遍要叫谁
    tug(false);speak('嘿哟！拔不动。'+words);hold(700);
  }else if(stage==='pull'){
    stage='busy';field.classList.remove('aim');tug(true);
    crew().forEach(who=>mood(who,'wow',1300));
    if(team.length<cast.length){
      const left=waiting();
      promptLine('还是拔不动！','人还不够，再找一个帮手。','嘿哟！还是拔不动。'+(left.length===2?'再叫一个帮手！':'叫'+cast[left[0]].name+'来帮忙！'));
      speak(words);
      later(invite,1400);hold(1400);
    }else{
      promptLine('萝卜动啦！','萝卜动了一下！轮到我们一起拔。','嘿哟！萝卜动啦！轮到我们一起拔啦！');
      speak(words);
      later(rest,1500);hold(1500);
    }
  }else if(stage==='heave'){
    heaves++;pips(heaves,'拔了几下：');
    if(heaves>=HEAVES){out();return}
    tug(true);mood(radish,'wow',0);field.classList.remove('aim'); // 萝卜冒高了，指示的小手让开
    promptLine('嘿哟！'+times[heaves-1],'再来！和乐心一起喊「嘿哟」。','嘿哟！'+times[heaves-1]+'。');
    speak(words);hold(650);
  }else if(stage==='rest'){
    pop(radish);sfx.tap();
  }else if(stage==='end'){
    if(at('bye')){pop(radish.firstElementChild);sfx.hop();speak('下次见！');return}
    share();
  }
}
// 「啵」地出来，大家笑着坐倒
function out(){
  const bye=plays+1>=REST_AFTER,team=crew();
  stage='busy';field.classList.remove('aim');
  promptLine('啵！出来啦！','萝卜出来啦！大家笑着坐倒啦。',
    '嘿哟！啵！萝卜出来啦！'+(bye?'大萝卜要回家啦。下次见！':'抱一抱！'));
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
    promptLine('大萝卜要回家啦','和大家挥挥手：下次见！','大萝卜要回家啦。下次见！');
  }else promptLine('拔出来啦！','点点萝卜，分给大家吃。也喂乐心一口：「啊呜！」','萝卜出来啦！大家一起，就拔出来啦！');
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
// 结局：点萝卜，一口一口分给大家吃。老爷爷、帮手们轮着来，最后一口给乐心。
const EAT={grandpa:'老爷爷',granny:'老奶奶',dog:'小狗',cat:'小猫'};
function share(){
  const team_=crew(),n=team_.length+1,k=fed++%n;
  pop(radish.firstElementChild);
  if(k===n-1){ // 这一口给乐心：屏幕外的喂一口
    sfx.good();
    const r=radish.getBoundingClientRect();
    burst(r.x+r.width/2,r.y+r.height*.3,{n:6,art:heart,colors:['#ff7b8f','#ffb0c0','#fff'],spread:r.width*.5,up:r.height*.4,size:24});
    cueLine('这一口给乐心：「啊呜！」好吃吗？');
    speak('这一口，给乐心！啊呜！');hold(1300);
    return;
  }
  const who=team_[k],name=EAT[who.id];
  const a=radish.getBoundingClientRect(),b=who.getBoundingClientRect();
  if(!calm()){
    const p=document.createElement('i'),w=Math.max(26,a.width*.26);
    p.className='bit';p.innerHTML=bite;
    p.style.cssText=`left:${a.x+a.width/2-w/2}px;top:${a.y+a.height*.35}px;width:${w}px;height:${w}px`;
    document.body.append(p);
    p.animate([{transform:'none',opacity:1},{transform:`translate(${(b.x+b.width*.45-a.x-a.width/2)/2}px,${-a.height*.3}px) rotate(-120deg)`,offset:.5},
      {transform:`translate(${b.x+b.width*.45-a.x-a.width/2}px,${b.y+b.height*.25-a.y-a.height*.35}px) rotate(-240deg) scale(.6)`,opacity:.2}],
      {duration:620,easing:'ease-in-out',fill:'both'}).onfinish=()=>p.remove();
  }
  later(()=>{mood(who,'joy',0);pop(who.firstElementChild);({dog:woof,cat:meow}[who.id]||sfx.gulp)()},600);
  cueLine('一起说：「'+name+'吃一口！」下一口给谁？');
  // 每一口都说出来（顺口的 remark 会被上一口没说完的话吞掉），说的时候先别点下一口。
  speak(name+'，吃一口！');hold(1000);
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
  tap(pals[i],()=>{if(stage==='pick'&&pals[i].classList.contains('pick')||stage==='call'&&waiting()[0]===i)join(i)},cast[i].id);
});
tap(radish,pull,'radish');
tap(grandpa,()=>{
  pop(grandpa.firstElementChild);sfx.tap();
  if(at('bye')){speak('下次见！');return}
  if(!grandpa.classList.contains('sat'))mood(grandpa,'joy',900);
  // 游戏进行中，老爷爷说完自己的话，再把现在要做的事说一遍
  remark(at('finish')?'哈哈，好大的萝卜！':'我是老爷爷。'+(at('play')&&stage!=='busy'?words:''));
},'grandpa');
// 键盘：空格 = 拔萝卜 / 叫帮手 / 分萝卜；挑帮手的时候 ← → 挑左边、右边那个。
keys.main=()=>['solo','pull','heave','call','end'].includes(stage)&&!at('bye')?(stage==='call'?pals[waiting()[0]]:radish):null;
keys.left=()=>stage==='pick'?pals.find(p=>p.dataset.side==='l'):null;
keys.right=()=>stage==='pick'?pals.find(p=>p.dataset.side==='r'):null;
setup('Lexi 的故事乐园',svg(flower(50,50,3.3,'#fffef1','#ffac27')+face(50,50,.53)),welcome);
welcome();
