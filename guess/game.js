// parts：四片叶子后面各是什么，顺序是 左上、右上、左下、右下（和 art.js 里画的位置对应）。
// say 猜对后的话 · cue 屏幕外的亲子动作（给大人看）· act 猜对后一起学它（说给乐心听）
// hi 点它时它自己说的 · named 点错时先叫出它的名字
const animals={
  大象:{parts:['大大的耳朵','细细的尾巴','长长的鼻子','粗粗的腿'],say:'是大象！鼻子长长的。',cue:'一起伸手臂，当长鼻子摆一摆。',act:'一起摆摆长鼻子！',hi:'我是大象，鼻子长长。',named:'这是大象。'},
  小兔:{parts:['小小的鼻子','长长的耳朵','小小的爪子','圆圆的尾巴'],say:'是小兔！耳朵长长的。',cue:'两只手举头上，当长耳朵。',act:'一起竖起长耳朵！',hi:'我是小兔，跳跳跳！',named:'跳跳，小兔。'},
  小猫:{parts:['尖尖的耳朵','弯弯的尾巴','长长的胡子','身上有花纹'],say:'是小猫！',cue:'一起学小猫：「喵——」',act:'一起学：喵——',hi:'我是小猫，喵——',named:'喵喵，小猫。'},
  小狗:{parts:['软软的耳朵','尾巴摇呀摇','黑黑的鼻子','短短的腿'],say:'是小狗！',cue:'一起学小狗：「汪！汪！」',act:'一起学：汪汪！',hi:'我是小狗，汪汪！',named:'汪汪，小狗。'},
  小鸡:{parts:['黄黄的绒毛','小小的翅膀','尖尖的嘴巴','细细的脚'],say:'是小鸡！',cue:'一起学小鸡：「叽叽叽。」',act:'一起学：叽叽叽！',hi:'我是小鸡，叽叽叽。',named:'叽叽，小鸡。'},
  小鸭:{parts:['扁扁的嘴巴','翘翘的尾巴','小小的脚掌','白白的翅膀'],say:'是小鸭！',cue:'一起学小鸭：「嘎嘎嘎。」',act:'一起学：嘎嘎嘎！',hi:'我是小鸭，嘎嘎嘎！',named:'嘎嘎，小鸭。'},
  小猪:{parts:['圆圆的鼻子','卷卷的尾巴','短短的腿','胖胖的身子'],say:'是小猪！',cue:'一起学小猪：「哼哼哼。」',act:'一起学：哼哼哼！',hi:'我是小猪，哼哼哼！',named:'哼哼，小猪。'}
};
// 叫一声。音量都不超过 play.js 里现有的音效。
const calls={
  大象(){tone(310,560,.26,{v:.03,type:'sawtooth',a:.05,h:.08});tone(560,500,.34,{at:.24,v:.03,type:'sawtooth',a:.03,h:.14})},
  小兔(){sfx.hop();later(sfx.hop,300)},
  小猫(){tone(560,900,.18,{v:.045,a:.05});tone(900,520,.36,{at:.16,v:.045,a:.02,h:.08})},
  小狗(){[0,.24].forEach(at=>{tone(300,170,.13,{at,v:.06,type:'triangle',a:.008});noise(600,300,.08,{at,v:.1,a:.005})})},
  小鸡(){[0,.13,.26].forEach(at=>tone(2100,2900,.07,{at,v:.03}))},
  小鸭(){[0,.2,.4].forEach(at=>tone(560,400,.13,{at,v:.05,type:'triangle',a:.01}))},
  小猪(){[0,.26].forEach(at=>{tone(230,170,.16,{at,v:.03,type:'sawtooth',a:.02});noise(500,320,.14,{at,v:.06,q:2,a:.02})})}
};
const rustle=()=>{noise(2600,900,.22,{v:.1,q:.8,a:.01});tone(520,700,.07,{v:.03})};
const REST_AFTER=3; // 连玩这么多局后，结局换成「下次见」
const END='都看一看，才知道！一起击掌吧！',BYE='小动物要回家啦。下次见！';
const area=$('activity'),app=$('app'),stage=$('stage'),beast=$('animal'),trio=$('trio');
const leaves=[0,1,2,3].map(i=>$('leaf'+i));
const mix=list=>list.map(value=>({value,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.value);
const at=name=>app.classList.contains(name);
// cast 这一局的三个动物 · turn 猜到第几个 · lifted 掀开了几片 · decoy 另一张图 · solved 猜出来了
// rounds 是这次打开页面以来开了几局：只有第一局第一个是大象，后面都随机。
let cast=[],turn=0,lifted=0,decoy='',solved=false,plays=0,rounds=0;

function cover(on){leaves.forEach(leaf=>{leaf.classList.toggle('off',!on);leaf.disabled=!on})}
function show(name){beast.innerHTML=creature(name);beast.setAttribute('aria-label',name);delete beast.dataset.mood}
function welcome(){
  clearLater();
  app.className='intro';$('home').hidden=true;
  // 开始页上大象从一片掀起的叶子后面露出一只耳朵：一看就知道要做什么。
  show('大象');beast.disabled=true;beast.classList.remove('tucked');cover(true);
  promptLine('猜猜我是谁','大人掀一片，乐心掀一片。猜错没关系，再看一片。','猜猜我是谁？掀开叶子看一看。');
  $('task').innerHTML='猜猜<span>我是谁</span>';
  $('sub').textContent='掀开叶子，看看谁躲在后面！';
  area.innerHTML=`<button class="cta" id="start">${play}开始猜</button>`;
  tap($('start'),start,'go');
}
function start(){
  clearLater();
  // 打开页面后的第一局：第一个是大象（开始页上露的就是它的耳朵）。之后三个都随机。
  cast=rounds++?mix(Object.keys(animals)).slice(0,3):['大象',...mix(Object.keys(animals).slice(1)).slice(0,2)];turn=0;
  $('sub').textContent='';$('home').hidden=false;
  sfx.tap();hideOne();
}
// 一个动物躲到四片叶子后面。第二个让乐心先掀，其余两个大人先掀。
function hideOne(){
  const grown=turn!==1,title=['谁躲在叶子后面？','又是谁躲起来啦？','最后一个，是谁？'][turn];
  lifted=0;solved=false;
  decoy=mix(Object.keys(animals).filter(name=>name!==cast[turn]))[0];
  app.className='play';
  // The new animal stays invisible until the leaves have flown back over it.
  beast.classList.add('tucked');beast.disabled=true;show(cast[turn]);cover(true);
  later(()=>beast.classList.remove('tucked'),calm()?0:620);
  promptLine(title,grown?'这次爸爸妈妈点：掀开一片叶子。':'这次乐心先点：掀开一片叶子。',title+(grown?'爸爸妈妈先掀一片。':'乐心先掀一片。'));
  area.innerHTML=`<div class="choices">${[0,1].map(()=>`<button class="choice mystery" aria-label="还不知道">${qmark}</button>`).join('')}</div>`;
  area.querySelectorAll('.choice').forEach(card=>tap(card,()=>{pop(card);sfx.tap();remark('先掀开叶子看一看。')},'choice'));
  rustle();speak(words);
  hold(900,stage);
}
function lift(i){
  const leaf=leaves[i];
  if(at('intro')){pop(leaf);rustle();speak(words);return}
  if(!at('play')||solved||leaf.disabled)return;
  const part=animals[cast[turn]].parts[i],grown=turn!==1;
  leaf.classList.add('off');leaf.disabled=true;lifted++;
  rustle();mood(beast,'wow',1000);
  if(lifted===1){
    promptLine(part,grown?'轮到乐心啦！请乐心掀开一片叶子。':'轮到爸爸妈妈啦！再掀开一片叶子。',part+'！'+(grown?'轮到乐心。':'轮到爸爸妈妈。'));
    hold(700);
  }else if(lifted===2){
    // The question is spoken in this tap; the two pictures follow once the part has been seen.
    promptLine(part,'问乐心：「是谁呀？」等三秒再帮忙，指一指也算。',part+'！是谁呀？');
    hold(1100);later(quiz,1000);
  }else{
    // 猜之前想多看几片也可以：都看一看，才知道。
    promptLine('是谁呀？','再看一片也可以。问乐心：「是谁呀？」',part+'！是谁呀？');
    hold(600);
  }
  speak(words);
}
function quiz(){
  const right=cast[turn],names=mix([right,decoy]);
  $('task').textContent='是谁呀？';
  area.innerHTML=`<div class="choices">${names.map(name=>
    `<button class="choice" aria-label="${name}">${creature(name)}<span>${name}</span></button>`).join('')}</div>`;
  const cards=[...area.querySelectorAll('.choice')];
  // One shared key: two hands slapping two cards count as a single answer.
  cards.forEach((card,i)=>tap(card,()=>names[i]===right?correct(card):wrong(card,names[i],cards),'choice'));
  hold(350,area);
}
function wrong(card,name,cards){
  // Name it, set it aside, and let the one that is left light up.
  card.disabled=true;sfx.tap();
  cards.find(c=>!c.disabled).classList.add('highlight');
  cueLine('一起看看亮起来的那张。');
  speak(animals[name].named+'看，亮起来的是'+cast[turn]+'。');
  hold(900);
}
function correct(card){
  const name=cast[turn],a=animals[name],last=turn===2,bye=last&&plays+1>=REST_AFTER;
  solved=true;
  card.classList.add('yes');card.parentNode.classList.add('done');
  // 剩下的叶子一片接一片飞走，动物整个露出来。
  leaves.filter(leaf=>!leaf.disabled).forEach((leaf,k)=>{leaf.disabled=true;later(()=>{leaf.classList.add('off');rustle()},150+k*130)});
  beast.disabled=false;mood(beast,'joy',0);
  promptLine('是'+name+'！',a.cue,a.say+(!last?a.act:bye?BYE:END));
  const r=card.getBoundingClientRect();
  burst(r.x+r.width/2,r.y+r.height*.42,{n:8,spread:r.width*.6,up:r.height*.55});
  sfx.good();speak(words);
  later(()=>{calls[name]();hop(beast)},650);
  hold(2300);
  if(last)later(finish,2300);
  else later(()=>reward(a),1400);
}
function hop(who){
  if(calm())pop(who);
  else who.firstElementChild.animate([{translate:'0 0'},{translate:'0 -7%'},{translate:'0 0'},{translate:'0 -4%'},{translate:'0 0'}],{duration:700});
}
function reward(a){
  area.innerHTML=`<div id="feedback" role="status">${a.say}</div>
    <div class="result"><button class="cta" id="next">${play}下一个</button></div>`;
  tap($('next'),()=>{sfx.tap();if(++turn===2)rest();else hideOne()},'go');
  hold(900,area);
}
// 轮到我们一起玩：在第二个动物之后。坐着指一指鼻子、耳朵。
function rest(){
  app.className='pause';
  promptLine('轮到我们找一找！','问乐心：「乐心的鼻子在哪里？爸爸妈妈的鼻子呢？」再找找耳朵。','乐心的鼻子在哪里？');
  area.innerHTML=`<div class="pic">${touching()}</div>
    <div class="words"><p>乐心的鼻子在哪里？</p><p>爸爸妈妈的鼻子呢？再找找耳朵！</p></div>
    <button class="cta" id="done">做好啦</button>`;
  tap($('done'),()=>{sfx.tap();hideOne()},'go');
  speak(words);
  hold(1500,area);
}
function finish(){
  const bye=++plays>=REST_AFTER;
  if(bye)plays=0;
  app.className=bye?'finish bye':'finish';$('home').hidden=true;
  trio.innerHTML=cast.map(name=>`<button class="pal" aria-label="${name}"${bye?'':' data-mood="joy"'}>${creature(name)}</button>`).join('');
  [...trio.children].forEach((pal,i)=>tap(pal,()=>{
    hop(pal);calls[cast[i]]();
    remark(at('bye')?'下次见！':animals[cast[i]].hi);
  },'pal'+i));
  if(bye)promptLine('小动物要回家啦','和它们挥挥手：「下次见！」',BYE);
  else promptLine('都看一看，才知道！','和乐心击个掌，一起说「我们猜到啦！」',END);
  $('sub').textContent=bye?'今天猜了三次，下次再来玩！':'三个都猜到啦，击个掌吧！';
  area.innerHTML=bye?'<button id="back">大人：再玩一次</button>'
    :`<button class="cta" id="again">${replay}再猜一次</button><button id="back">回到开始</button>`;
  if(!bye){
    tap($('again'),start,'go');
    sfx.win();confetti();
    later(highFive,1900);
  }
  tap($('back'),()=>{stopVoice();sfx.tap();welcome()},'back');
  hold(bye?2400:2200,area);
}
function highFive(){
  if(!at('finish')||at('bye'))return;
  const r=trio.getBoundingClientRect();
  sfx.clap();burst(r.x+r.width/2,r.y+r.height*.3,{n:7,spread:r.width*.3,up:70});
  [...trio.children].forEach(hop);
}
leaves.forEach((leaf,i)=>{leaf.innerHTML=leafArt(i);tap(leaf,()=>lift(i),leaf.id)});
// 猜出来以后它才答话：藏着的时候点露出来的那一块，不能把答案说出来。
tap(beast,()=>{if(!solved||!calls[cast[turn]])return;hop(beast);calls[cast[turn]]();remark(animals[cast[turn]].hi)},'animal');
// 键盘：空格 = 掀下一片叶子（猜出来以前）；两张图用 ← →。
keys.main=()=>at('play')&&!solved?leaves.find(l=>!l.disabled):null;
$('scene').innerHTML=jungle()+'<div class="sun">'+sunshine()+'</div>';
app.insertAdjacentHTML('beforeend',`<div class="flowers">${daisies()}</div><div class="flowers other">${daisies()}</div>`);
setup('Lexi 的故事乐园',svg(line('M8 8C30 4 74 5 88 18C98 30 96 70 94 82Q93 94 82 94C70 96 30 98 18 88C6 76 4 30 8 8Z','#2f7a48',5,'#6cc465')+face(51,52,.66)),welcome);
welcome();
