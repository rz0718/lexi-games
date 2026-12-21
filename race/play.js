// Shared by every game: SVG string helpers, voice, sound, taps, timers, small effects.
const $=id=>document.getElementById(id);
const svg=(body,box='0 0 100 100',attr='')=>`<svg viewBox="${box}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" ${attr}>${body}</svg>`;
const group=(transform,body)=>`<g transform="${transform}">${body}</g>`;
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const line=(d,c,width,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${width}"/>`;
// mood: false 睁眼 · true 睡着 · 'joy' 弯眼张嘴笑 · 'wow' 睁眼圆嘴
const face=(x,y,s=1,ink='#50302a',mood=false)=>group(`translate(${x} ${y}) scale(${s})`,
 [-1,1].map(k=>oval(25*k,6,6,3.8,'#ff9482')+(
  mood===true?line(`M${17*k-4} 0q4 5 8 0`,ink,2.6):
  mood==='joy'?line(`M${17*k-4.5} 2.5q4.5 -8 9 0`,ink,2.8):
  `<g class="eye">${oval(17*k,0,3.2,4.4,ink)+oval(17*k-1,-1.6,1,1.3,'white')}</g>`)).join('')+
 (mood==='joy'?line('M-6.5 3Q0 16 6.5 3Z',ink,2.4,'#e8553f'):mood==='wow'?oval(0,7.5,3.2,4,ink):line('M-5 4Q0 11 5 4',ink,2.5)));
// All three awake faces at once; mood() switches which one shows without redrawing.
const faces=(x,y,s,ink)=>['idle','joy','wow'].map(m=>`<g class="f-${m}">${face(x,y,s,ink,m)}</g>`).join('');
const flower=(x,y,s,petal='white',center='#ffbb39')=>group(`translate(${x} ${y}) scale(${s})`,Array.from({length:6},(_,i)=>group('rotate('+i*60+')',oval(0,-8,5.3,6.8,petal))).join('')+oval(0,0,6,6,center));
const heart=svg('<path d="M50 87C41 78 6 57 6 32C6 6 39 5 50 25C61 5 94 6 94 32C94 57 59 78 50 87Z" fill="currentColor"/>');
const spark=svg('<path fill="currentColor" d="M50 4Q56 38 96 50Q56 62 50 96Q44 62 4 50Q44 38 50 4Z"/>');
const speaker=muted=>svg('<path d="M12 37H30L55 16V84L30 63H12Z" fill="currentColor"/>'+line(muted?'M70 38l21 24m0-24L70 62':'M69 34Q83 50 69 66M81 22Q105 50 81 78','currentColor',7));
const book=svg(line('M50 26Q34 14 10 18V80Q34 76 50 88Q66 76 90 80V18Q66 14 50 26ZM50 26V88','currentColor',7));
const home=svg(line('M12 45L50 12L88 45M22 38V85H41V59H59V85H78V38','currentColor',7));
const play=svg('<path fill="currentColor" d="M25 17Q25 6 36 12L90 44Q99 50 90 56L36 88Q25 94 25 83Z"/>');
const replay=svg(line('M23 36A33 33 0 1 1 19 63M23 14V37H45','currentColor',10));
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// owed 是还没出声的话（浏览器不许在点击之外出声时先欠着）· voiceUntil 是正在说的话估计说到几时
let muted=false, audio, bus, hiss, words='', owed=[], lockUntil=0, voiceUntil=0;
const taps={}, timers=new Set();
try {muted=localStorage.getItem('lexiQuiet')==='1'}catch{}

/* ---------- 语音：录好的老师、爸爸的声音，或者大人自己读 ---------- */
// lexiVoice 记住谁来读：b 老师 · c 爸爸 · read 大人读（不出声，把这句话写在屏幕上方）。
// 录音按句子存放在 ../voice/<声音>/<句子哈希>.mp3，../voice/clips.js 列出录好了哪些。
// 一句话里只要有一句没录，就整句不放，改成写在屏幕上，绝不退回机器合成的声音。
const VOICES={b:['老师读','活泼的女声'],c:['爸爸读','温和的男声'],read:['我来读','不出声，句子写在屏幕上方']};
// clips 是这一串话还没放的录音 · live 是这一串已经出声了 · written 是屏幕上方那行字现在写着什么
let voice='b', player, seq=0, clips=[], live=false, written='';
try {const v=localStorage.getItem('lexiVoice');if(v in VOICES)voice=v}catch{}
const clipKey=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(16).padStart(8,'0')};
// 在 。！？…… 后面断句，结尾的引号跟着前一句；tools/voice/lines.py 用的是同一条规则
const sentences=t=>(t.match(/[^。！？!?…]+[。！？!?…]*[」”』）)]*/g)||[]).map(s=>s.trim()).filter(s=>/[\u4e00-\u9fff]/.test(s));
const clipSets={};
const clipSet=v=>clipSets[v]??=new Set((window.LEXI_CLIPS?.[v]||'').split(' '));
function clipsFor(text,v=voice){
  const have=clipSet(v),urls=[];
  for(const s of sentences(text)){
    const k=clipKey(s);
    if(!have.has(k)){console.warn('[voice] 没有录音：',v,s);return null}
    urls.push('../voice/'+v+'/'+k+'.mp3');
  }
  return urls.length?urls:null;
}
// 屏幕上方那行字：「我来读」时一直显示；录音缺了时临时显示
function showLine(text){
  const el=$('say');if(!el)return;
  written=text;
  el.hidden=!text;
  if(text){
    $('sayText').textContent=text;
    el.animate?.([{background:'#fff3b8'},{background:'#fffef4'}],{duration:700});
  }
  fitLine();
}
// 多数游戏的标题是定在那儿的：这行字一长、折成两行，或者屏幕窄，就会压到标题。
// 压到了就先把标题藏起来，这行字本来就是标题那句话的完整版。
function fitLine(){
  const el=$('say'),h=$('task');if(!el||!h)return;
  h.style.visibility='';
  if(el.hidden)return;
  const a=el.getBoundingClientRect(),b=h.getBoundingClientRect();
  if(b.width&&a.bottom>b.top+2&&a.top<b.bottom&&a.right>b.left&&a.left<b.right)h.style.visibility='hidden';
}
function stopVoice(){owed=[];clips=[];live=false;voiceUntil=0;seq++;try{player?.pause()}catch{}duck(0)}
// 一句话大概说多久。对录音来说偏长一点；写在屏幕上给大人念的话没有「放完」，就按这个算。
const spell=text=>text.length*290+700;
// 还有话没说完吗：录音放完那一刻就算说完，不用等估的时间到。
const talking=()=>performance.now()<voiceUntil;
// speak(text)：马上说，正在说的那句被打断。
// {soft:true}：顺口的一句（点到小动物，它打个招呼）。别的话还没说完就不说了，
//   乐心到处点一点，也打不断正在说的题目。
// {queue:true}：等正在说的那句说完，接着说，不打断它。
function speak(text,{soft=false,queue=false}={}){
  if(!text)return;
  if(soft&&(talking()||owed.length)){repay();return}
  if(Array.isArray(window.said))window.said.push(text); // 自动测试记下说了什么
  const add=queue&&(talking()||owed.length>0);
  if(!add)stopVoice();
  if(muted&&voice!=='read')return;
  const urls=voice==='read'?null:clipsFor(text);
  if(!urls){ // 大人读，或者这句没录音：写在屏幕上；接着说的那句写在后面
    showLine(add?written+text:text);
    voiceUntil=Math.max(voiceUntil,performance.now())+spell(text);
    return;
  }
  if(!add)showLine('');
  if(live){ // 接在正在放的录音后面
    clips.push(...urls);
    voiceUntil=Math.max(voiceUntil,performance.now())+spell(text);
    return;
  }
  owed.push(text);voiceOut();
}
// 顺口的一句（见 speak）。叫 remark：chat()、aside() 已经有游戏自己在用了。
const remark=text=>speak(text,{soft:true});
// 把欠着的话从头说一遍：一句一句接着放，句子之间停一小下。
// 浏览器不许在点击之外出声时，话还留在 owed 里，下一次点击补上（见 repay）。
function voiceOut(){
  const my=++seq,gap=160;
  clips=owed.flatMap(text=>clipsFor(text)||[]);live=false;
  voiceUntil=performance.now()+owed.reduce((ms,text)=>ms+spell(text),0);
  player??=new Audio();
  const next=()=>{
    if(my!==seq)return;
    if(!clips.length){live=false;voiceUntil=0;duck(0);return}
    player.onended=()=>{
      // 后面还有话：句子之间的停顿、下一段录音加载的工夫（最多等 2.5 秒）都还算正在说。
      // 网慢的时候估的时间会不够，不补上这一下，顺口的一句就会插进两句话中间。
      if(my===seq&&clips.length)voiceUntil=Math.max(voiceUntil,performance.now()+gap+2500);
      setTimeout(next,gap);
    };
    player.onerror=next;
    player.src=clips.shift();
    player.play().then(()=>{
      if(my!==seq)return;
      live=true;owed=[];duck(1);
      // 这段录音比估的长：等它放完才算说完（时长还没读到时是 NaN，不动）
      const end=performance.now()+player.duration*1000+200;
      if(isFinite(end)&&end>voiceUntil)voiceUntil=end;
    }).catch(e=>{if(my===seq&&!live&&e?.name==='NotAllowedError')voiceUntil=0});
  };
  next();
}
function repay(){if(owed.length&&!muted&&voice!=='read'&&player?.paused)voiceOut()}
function voiceUI(){
  const [name]=VOICES[voice];
  $('voice').innerHTML=(voice==='read'?book:speaker(false))+'<span>'+name+'</span>';
  $('voice').setAttribute('aria-label','谁来读：'+name+'，点一下换');
  document.querySelectorAll('#voices [data-v]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===voice)));
  if(voice!=='read')showLine('');
  soundUI();
}
function pickVoice(v){
  voice=v;
  try{localStorage.setItem('lexiVoice',v)}catch{}
  stopVoice();
  if(v!=='read'&&muted){muted=false;try{localStorage.setItem('lexiQuiet','0')}catch{}}
  voiceUI();
  speak(words);
}
// 换声音的按钮和面板由这里加到每个游戏的页面上，不用改每个 index.html
function voiceSetup(){
  const tools=$('sound').parentElement;
  const b=document.createElement('button');
  b.id='voice';b.className='pill';
  tools.insertBefore(b,$('sound'));
  const d=document.createElement('dialog');
  d.id='voices';d.setAttribute('aria-labelledby','voicesTitle');
  d.innerHTML='<h2 id="voicesTitle">谁来读？</h2>'+Object.entries(VOICES).map(([v,[name,hint]])=>
    `<button class="pick" data-v="${v}">${name}<small>${hint}</small></button>`).join('');
  document.body.append(d);
  b.onclick=()=>{stopVoice();d.showModal()};
  d.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{d.close();pickVoice(x.dataset.v)});
  d.addEventListener('click',e=>{ // 点面板外面的灰色地方也能关
    const r=d.getBoundingClientRect();
    if(e.target===d&&e.detail&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)){d.close();speak(words)}
  });
  const say=document.createElement('p');
  say.id='say';say.hidden=true;say.setAttribute('aria-live','polite');
  say.innerHTML=book+'<span id="sayText"></span>';
  $('brand').after(say);
  addEventListener('resize',fitLine);
}

/* ---------- 合成音效：柔、短、比语音轻 ---------- */
function ac(){
  if(muted)return null;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume();
    if(!bus){bus=audio.createGain();bus.connect(audio.destination)}
    return audio;
  }catch{return null}
}
// The voice carries the meaning, so effects drop to 35% while it talks.
function duck(on){
  if(!bus)return;
  const t=audio.currentTime;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setTargetAtTime(muted?0:on?.35:1,t,.04);
  if(on)bus.gain.setTargetAtTime(1,t+6,.3); // recovers even if the voice never reports its end
}
function env(t,d,v,a,h){ // attack a, hold h, then decay to silence by d
  const g=audio.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);
  g.gain.setValueAtTime(v,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  g.connect(bus);return g;
}
function tone(f0,f1,d,{at=0,v=.05,type='sine',a=.012,h=0}={}){ // a gliding oscillator
  const c=ac();if(!c)return;
  const o=c.createOscillator(),t=c.currentTime+at;
  o.type=type;o.frequency.setValueAtTime(f0,t);
  if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
  o.connect(env(t,d,v,a,h));o.start(t);o.stop(t+d+.02);
}
function noise(f0,f1,d,{at=0,v=.15,q=1,a=.03,h=0}={}){ // band-passed noise with a sweep
  const c=ac();if(!c)return;
  if(!hiss){
    hiss=c.createBuffer(1,c.sampleRate,c.sampleRate);
    const ch=hiss.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
  }
  const s=c.createBufferSource(),f=c.createBiquadFilter(),t=c.currentTime+at;
  s.buffer=hiss;s.loop=true;f.type='bandpass';f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);
  s.connect(f).connect(env(t,d,v,a,h));s.start(t,Math.random()*.5);s.stop(t+d+.02);
}
const sfx={
  tap(){tone(620,820,.08,{v:.04})},
  plop(n=0){tone(440+n*45,170,.2,{v:.075});noise(900,2600,.12,{at:.05,v:.1,q:.8,a:.01});tone(540,960,.07,{at:.15,v:.035})},
  bubble(){[0,.12,.22].forEach((at,i)=>tone(280+i*70+Math.random()*50,560+i*90,.09,{at,v:.05}))},
  stir(n=0){noise(450,1300,.5,{v:.2,q:2.5,a:.14,h:.1});[0,.21].forEach(at=>tone(1180+n*110,930+n*110,.06,{at,v:.05,type:'triangle',a:.004}))},
  blow(){noise(1700,700,.6,{v:.085,q:.7,a:.09,h:.2})},
  pour(){noise(500,1800,.55,{v:.2,q:3,a:.08,h:.2});[.14,.27,.39].forEach((at,i)=>tone(400+i*110,720+i*120,.07,{at,v:.035}))},
  gulp(){[0,.17].forEach(at=>tone(230,470,.11,{at,v:.07,a:.02}))},
  step(){[0,.38].forEach((at,i)=>{tone(240-i*25,130,.1,{at,v:.065,a:.006});noise(700,350,.06,{at,v:.09,a:.005})})},
  hop(){tone(400,900,.14,{v:.055,a:.02});tone(330,250,.06,{at:.2,v:.045,a:.006})},
  yawn(){tone(640,310,.5,{v:.04,a:.14,h:.08})},
  snore(){noise(300,420,.55,{v:.3,q:6,a:.3,h:.08});tone(1050,800,.4,{at:.6,v:.022,a:.1})},
  clap(){noise(1900,1100,.1,{v:.1,q:.8,a:.004});tone(320,190,.07,{v:.04,a:.004})},
  good(){[523,659,784].forEach((f,i)=>{tone(f,f,.28,{at:i*.085,v:.05,type:'triangle'});tone(f*2,f*2,.12,{at:i*.085,v:.015})})},
  win(){[[392,0,.15,0],[523,.15,.15,0],[659,.3,.15,0],[784,.45,.55,.15]].forEach(([f,at,d,h])=>{tone(f,f,d,{at,h,v:.05,type:'triangle',a:.02});tone(f*2,f*2,d,{at,h,v:.012,a:.02})});
        [1568,2093,2637].forEach((f,i)=>tone(f,f,.24,{at:.62+i*.09,v:.014}))}
};
function soundUI(){
  $('sound').innerHTML=speaker(muted);
  $('sound').setAttribute('aria-pressed',String(!muted));
  $('sound').setAttribute('aria-label',muted?'打开声音':'关闭声音');
  document.querySelectorAll('.listen').forEach(el=>el.hidden=muted||voice==='read');
}

/* ---------- 点击、换场锁、定时器 ---------- */
// Timers go through later() so a restart can drop every pending one at once.
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function clearLater(){
  timers.forEach(clearTimeout);timers.clear();lockUntil=0;
  document.querySelectorAll('.wait').forEach(el=>el.classList.remove('wait'));
}
// hold() keeps a new scene on screen long enough to be seen and heard: while it
// lasts, taps get a wiggle but change nothing. Pass the container whose buttons
// should look "not ready yet" until it ends.
function hold(ms,el){
  lockUntil=performance.now()+ms;
  if(el){el.classList.add('wait');later(()=>el.classList.remove('wait'),ms)}
}
const held=()=>performance.now()<lockUntil;
// holdVoice() is hold() for a line that ends in a question, or that the next tap
// must not cut short: it lasts until the voice has finished the line (at least
// min ms, at most max), then runs then(). With the sound off it lasts min.
function holdVoice(min,el,then,max=9000){
  const t0=performance.now(),until=lockUntil=t0+max;
  el?.classList.add('wait');
  const tick=()=>{
    const t=performance.now()-t0;
    if(t<min||(talking()&&t<max)){later(tick,100);return}
    if(lockUntil===until)lockUntil=0;
    el?.classList.remove('wait');then?.();
  };
  later(tick,100);
}
// One debounce per target, so two hands on two different things both count.
function allowTap(key='all'){
  const t=performance.now();
  if(t<lockUntil||t-(taps[key]??-1e9)<340)return false;
  taps[key]=t;return true;
}
// A toddler's tap slides, lingers, or lands while another finger is down, and
// none of those produce a click. Listen for the finger lifting instead; click
// is kept for keyboards and assistive tech (detail 0).
function tap(el,fn,key=el.id||'tap'){
  let down=false;
  // A button set aside with disabled stays quiet: the browser still sends pointerup to it.
  const fire=()=>{if(el.disabled)return false;if(allowTap(key)){fn();return true}if(held())pop(el);return false};
  el._fire=fire; // the keyboard presses through the same gate (see keys below)
  if(!window.PointerEvent){el.addEventListener('click',fire);return}
  el.addEventListener('pointerdown',()=>down=true);
  el.addEventListener('pointercancel',()=>down=false);
  el.addEventListener('pointerup',e=>{
    if(!down)return;
    down=false;
    const r=el.getBoundingClientRect(),m=Math.max(20,r.width*.3);
    if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)fire();
  });
  el.addEventListener('click',e=>{if(!e.detail)fire()});
}
// The parent's line: whatever sits in 「」 is what to say out loud, so it is set
// in bold to be found at a glance.
function cueHTML(text){
  const safe=text.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  return safe.replace(/「([^」]*)」/g,'<b>「$1」</b>');
}
function promptLine(title,cue,voice=title){
  words=voice;
  $('task').textContent=title;
  $('cue').innerHTML=cueHTML(cue);
  fitLine();
}
// For the few places that change only the parent's line.
function cueLine(cue){$('cue').innerHTML=cueHTML(cue)}

/* ---------- 键盘：乐心拍空格，大人按回车 ---------- */
// On a computer a two-year-old can slap a big key long before they can aim a
// mouse. Space = the one thing to do now (pull, scoop, cast…), ← → = the left
// or right of two pictures, Enter = the grown-up's button (开始, 做好啦, 再玩).
// A game turns the keyboard on by setting keys.main, before it calls setup(),
// to a function that returns the button Space presses now (or nothing);
// keys.left/right do the same for two choices that are not .choice cards, and
// keys.enter for a grown-up's button that is not a .cta in #activity. With three
// .choice cards up, Space takes the middle one. A game where Space has nothing
// to press on any screen sets keys.space=false, and the legend leaves it out.
// A game that leaves keys.main alone gets none of this. A key goes through the
// same gate as a tap, so a hold, a debounce or a wrong moment answers it the
// same way.
const keys={main:null,left:null,right:null,enter:null,space:true};
const pressable=el=>el&&!el.hidden&&!el.disabled&&el.getClientRects().length>0;
function press(el){
  if(!pressable(el)||!el._fire)return false;
  if(el._fire())pop(el);
  return true;
}
function keyTarget(k){
  const cards=[...document.querySelectorAll('#activity .choice')].filter(c=>c.getClientRects().length);
  if(k===' '||k==='Spacebar')return keys.main?.()||(cards.length===3?cards[1]:null);
  if(k==='Enter')return keys.enter?.()||document.querySelector('#activity .cta')||document.querySelector('#activity #back');
  const left=k==='ArrowLeft';
  if(cards.length>1)return left?cards[0]:cards.at(-1);
  return (left?keys.left:keys.right)?.();
}
const KEYS=[' ','Spacebar','Enter','ArrowLeft','ArrowRight'];
function onKey(e){
  if(!KEYS.includes(e.key)||e.metaKey||e.ctrlKey||e.altKey)return;
  // The dialogs, and a header button reached with Tab, keep their usual keys.
  // (A header button clicked with the mouse lets go of focus at once, see
  // keySetup, so the next slap on the space bar cannot mean "sound off".)
  if(document.querySelector('dialog[open]')||document.activeElement?.closest?.('header'))return;
  e.preventDefault(); // no page scroll, and no second "click" on a focused button
  if(e.type!=='keydown'||e.repeat)return;
  press(keyTarget(e.key));
}
function keySetup(){
  document.documentElement.classList.add('keyed'); // play.css shows the key caps only here
  // A legend for the grown-up, shown on the start screen of a computer.
  $('say').insertAdjacentHTML('afterend','<p id="keys" aria-hidden="true">'+(keys.space?'<kbd>空格</kbd>乐心拍一拍':'')+'<kbd>←</kbd><kbd>→</kbd>选一个<kbd>回车</kbd>大人继续</p>');
  // Closing a dialog hands focus back to the button that opened it; drop it so Space goes to the game again.
  // Drop it at once, within the click or the Esc that closes the dialog: the close event comes a moment
  // later, and a slap on the space bar in between would press that button and open the dialog again.
  for(const [dialog,opener] of [['confirm','home'],['voices','voice']]){
    const drop=()=>{if(!$(dialog).open)$(opener).blur()};
    $(dialog).addEventListener('click',drop);
    $(dialog).addEventListener('cancel',e=>{e.preventDefault();$(dialog).close();drop()});
    $(dialog).addEventListener('close',drop);
  }
  // A mouse click (detail > 0) on 🏠 🔈 谁来读 gives focus straight back; a key
  // press on a button reached with Tab (detail 0) keeps it.
  document.querySelector('header').addEventListener('click',e=>{if(e.detail)e.target.closest?.('button')?.blur()});
  document.addEventListener('keydown',onKey);
  document.addEventListener('keyup',onKey);
}

function setup(label,icon,reset){
  $('brand').innerHTML=icon+'<span>'+label+'</span>';
  $('tip').innerHTML=heart+'<span id="cue"></span>';
  $('home').innerHTML=home;
  $('home').onclick=()=>{stopVoice();$('confirm').showModal()};
  $('keep').onclick=()=>{$('confirm').close();speak(words)};
  $('restart').onclick=()=>{$('confirm').close();reset()};
  $('listen').innerHTML=svg(line('M23 33A34 34 0 1 1 17 61M23 13V34H44','currentColor',8)+line('M39 48v8M51 40v23M63 46v11','currentColor',6));
  $('listen').onclick=()=>speak(words);
  $('sound').onclick=()=>{
    muted=!muted;
    try{localStorage.setItem('lexiQuiet',muted?'1':'0')}catch{}
    soundUI();stopVoice();if(!muted)speak(words);
  };
  voiceSetup();voiceUI();
  if(keys.main)keySetup();
  document.addEventListener('click',()=>{try{if(!muted)audio?.resume?.();repay()}catch{}},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
  window.addEventListener('pagehide',stopVoice);
}

/* ---------- 小动效 ---------- */
function pop(el){
  // With reduced motion the tap still has to be answered: a brief glow, no movement.
  if(calm())el.animate?.([{filter:'brightness(1.18)'},{filter:'none'}],{duration:220});
  else el.animate?.([{scale:'1'},{scale:'1.06',translate:'0 -3%',offset:.4},{scale:'1'}],{duration:420});
}
// Show a face for ms, then go back to idle; ms=0 keeps it.
function mood(el,m,ms=900){
  el.dataset.mood=m;clearTimeout(el._mood);
  if(ms)el._mood=setTimeout(()=>delete el.dataset.mood,ms);
}
function burst(x,y,{n=8,art=spark,colors=['#ffc93c','#ff7b5c','#fff'],spread=80,up=90,size=22,dur=850}={}){
  if(calm())return;
  for(let i=0;i<n;i++){
    const p=document.createElement('i'),dx=((i+.5)/n-.5)*2*spread,dy=-up*(.55+Math.random()*.6),r=Math.random()*240-120;
    p.className='bit';p.innerHTML=art;
    p.style.cssText=`left:${x-size/2}px;top:${y-size/2}px;width:${size}px;height:${size}px;color:${colors[i%colors.length]}`;
    document.body.append(p);
    p.animate([{transform:'scale(.2)',opacity:0},
      {transform:`translate(${dx*.75}px,${dy}px) scale(1) rotate(${r*.5}deg)`,opacity:1,offset:.4},
      {transform:`translate(${dx}px,${dy*.55}px) scale(.6) rotate(${r}deg)`,opacity:0}],
      {duration:dur,delay:i*22,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'}).onfinish=()=>p.remove();
  }
}
// Kept short on purpose: the party is over in under two seconds.
function confetti(n=18){
  if(calm())return;
  const cs=['#ff6f61','#ffc93c','#58b8e8','#8bd36b','#ff9ecb','#fffef4'];
  for(let i=0;i<n;i++){
    const p=document.createElement('i'),w=8+Math.random()*8;
    p.className='bit';
    p.style.cssText=`left:${Math.random()*100}vw;top:-24px;width:${w}px;height:${w*(i%3?1.6:1)}px;background:${cs[i%6]};border-radius:${i%3?'3px':'50%'}`;
    document.body.append(p);
    p.animate([{transform:'none',opacity:1},{opacity:1,offset:.8},
      {transform:`translate(${Math.random()*18-9}vw,${innerHeight*.6}px) rotate(${Math.random()*720-360}deg)`,opacity:0}],
      {duration:1000+Math.random()*600,delay:Math.random()*250,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'}).onfinish=()=>p.remove();
  }
}
