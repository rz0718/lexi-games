// 亡羊补牢的画：平涂、粗圆描边、柔和配色。svg/group/oval/line/face/faces/flower 来自 play.js。
// 同一张图会画好几份（每只羊、每张卡、每个藏身处），所以这些 SVG 里都不放 id。
const edge='#86624f',ink='#4d3127',wood='#8d5a35';
const dot=(x,y,r,fill,stroke='',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''}/>`;
// A cloud of puffs with one outline around all of them: the outline circles go first, the fills on top.
const fluff=(puffs,fill,stroke,w=3.5)=>puffs.map(([x,y,r])=>dot(x,y,r+w,stroke)).join('')+puffs.map(([x,y,r])=>dot(x,y,r,fill)).join('');

/* ---------- 小羊 ---------- */
const fleece=[[22,60,14],[30,44,14],[46,35,14],[76,35,14],[92,44,14],[100,60,14],[94,76,13],[78,84,14],[61,86,14],[44,84,14],[28,76,13]];
const tuft=[[49,27,8],[61,23,9],[73,27,8]];
const SHEEP_BOX='0 8 122 106';
function sheepHead({wool='#fffdf6',skin='#ffe2cf',bow='',sleep=false}={}){
 const ear=k=>group(`translate(${61+k*31} 48) rotate(${k*22})`,`<ellipse rx="13" ry="7" fill="${skin}" stroke="${edge}" stroke-width="3.5"/>`+oval(k*2,0,7,3.2,'#ffb4a4'));
 return ear(-1)+ear(1)+
  `<ellipse cx="61" cy="50" rx="27" ry="24" fill="${skin}" stroke="${edge}" stroke-width="3.5"/>`+
  fluff(tuft,wool,edge,3)+
  (sleep?face(61,54,.86,ink,true):faces(61,54,.86,ink))+
  (bow?line('M84 25L72 17Q67 25 72 33ZM84 25L96 17Q101 25 96 33Z','#00000038',3,bow)+dot(84,25,4.6,bow,'#00000038',2.5):'');
}
function sheepArt(look={}){
 const wool=look.wool||'#fffdf6';
 return oval(61,109,38,5,'#4d6b2a2e')+
  line('M41 92v15M54 95v13M68 95v13M81 92v15','#6b4b3e',8.5)+
  fluff(fleece,wool,edge)+oval(61,62,36,24,wool)+
  line('M28 64q4 -6 10 -3M86 70q6 -5 10 0M40 84q4 -4 9 -1M74 90q4 -4 9 -1','#00000014',3)+
  sheepHead(look);
}
const sheep=look=>svg(sheepArt(look),SHEEP_BOX);
const headIcon=look=>svg(sheepHead(look),'14 8 94 70');

/* ---------- 羊圈：后面一层（地面、后篱笆）和前面一层（挡住小羊脚的木板） ---------- */
function penBack(){
 const posts=Array.from({length:9},(_,i)=>{const x=40+i*40;return `<rect x="${x-5}" y="34" width="10" height="50" rx="5" fill="#efc48a" stroke="#a9764a" stroke-width="3"/>`}).join('');
 return svg(`
 ${line('M8 226Q200 252 392 226L366 76Q200 60 34 76Z','#9fd068',4,'#c6ea8a')}
 ${line('M60 120q10 -8 20 0M300 108q10 -8 20 0M170 150q8 -6 16 0M240 96q8 -6 16 0','#a5d46a',4)}
 ${line('M36 48L12 160M36 70L12 190M364 48L388 160M364 70L388 190','#a9764a',11)}
 ${line('M36 48L12 160M36 70L12 190M364 48L388 160M364 70L388 190','#e6b47a',5)}
 ${line('M36 48H364M36 70H364','#a9764a',11)}${line('M36 48H364M36 70H364','#f3cf98',5)}
 ${posts}
 ${[[24,104],[16,146],[376,104],[384,146]].map(([x,y])=>`<rect x="${x-5}" y="${y-22}" width="10" height="44" rx="5" fill="#e6b47a" stroke="#a9764a" stroke-width="3"/>`).join('')}`,'0 0 400 240');
}
// stickers: one flower on the fence for each round played this sitting.
function penFront(stickers=0){
 const planks=Array.from({length:12},(_,i)=>{
  const x=6+i*32.33,top=160+(i%3===1?-3:i%3===2?2:0);
  return line(`M${x+2} 238V${top+9}Q${x+16} ${top-6} ${x+30} ${top+9}V238Z`,wood,3.5,i%2?'#efb874':'#f6c582')+line(`M${x+9} ${top+16}v10`,'#ffdca8',4);
 }).join('');
 const rails=[176,214].map(y=>`<rect x="2" y="${y}" width="396" height="13" rx="6.5" fill="#d48f53" stroke="${wood}" stroke-width="3.5"/>`).join('');
 return svg(planks+rails+[[24,182],[60,220],[150,182],[262,220],[344,182],[380,220]].map(([x,y])=>dot(x,y,2.4,'#a3683c')).join('')+
  [[30,168,1],[372,168,1],[136,168,.9]].slice(0,stickers).map(([x,y,s],i)=>flower(x,y,s,['white','#ffc03d','#ffb0c0'][i],['#ffad20','#fe8731','#ffcf43'][i])).join(''),'0 0 400 240');
}

/* ---------- 洞和补丁：四种形状 ---------- */
const shapePath={
 圆形:'M50 13A37 37 0 1 1 49.9 13Z',
 三角形:'M50 10L91 85H9Z',
 方形:'M15 15H85V85H15Z',
 爱心:'M50 89C38 79 9 61 9 36C9 13 37 8 50 30C63 8 91 13 91 36C91 61 62 79 50 89Z'
};
const woolAt={圆形:[78,24],三角形:[66,36],方形:[86,17],爱心:[73,17]};
const nailAt={圆形:[[50,27],[29,62],[71,62]],三角形:[[50,36],[29,74],[71,74]],方形:[[29,29],[71,29],[50,71]],爱心:[[30,33],[70,33],[50,70]]};
function holeArt(shape){
 const [wx,wy]=woolAt[shape];
 return line(shapePath[shape],'#6b3f22',6,'#406b32')+line('M44 74q1 -8 3 -12M51 76q1 -10 3 -14M58 74q2 -7 4 -10','#7dbb50',3.5)+
  fluff([[wx,wy,5.5],[wx+6,wy+4,4.5]],'#fffdf6',edge,2.5);
}
// The board that fits, tilted while it is still loose; nails go in one per knock.
function patchArt(shape,{nails=0,tilt=0}={}){
 return group(`rotate(${tilt} 50 50) translate(50 50) scale(1.1) translate(-50 -50)`,
  line(shapePath[shape],wood,5,'#ffcf8a')+line('M34 46q8 -4 16 0t16 0M38 60q6 -3 12 0t12 0','#e8a862',3.5)+
  nailAt[shape].slice(0,nails).map(([x,y])=>dot(x,y,5.5,'#b5bec8','#5b6470',2.5)+dot(x-1.6,y-1.8,1.7,'#fff')).join(''));
}
const mallet=svg(line('M86 12L42 56','#6e4426',12)+line('M86 12L42 56','#e6a15c',6)+
 group('rotate(45 34 64)','<rect x="12" y="50" width="44" height="29" rx="10" fill="#ef5e45" stroke="#8f2f22" stroke-width="4"/>'+line('M20 57h12','#ffb19f',4)));

/* ---------- 藏身处和后面的小伙伴 ---------- */
const covers={
 草丛:fluff([[26,76,19],[46,58,21],[74,54,22],[95,72,18],[60,82,23],[34,92,14],[88,92,14]],'#6cbd5d','#2f7a45')+
  line('M40 66q6 -8 14 -6M72 64q7 -7 14 -3','#a6dd78',5)+flower(30,80,.55,'#fff','#ffad20')+flower(84,86,.5,'#ffb0c0','#ffcf43'),
 大树:'<path d="M48 108Q53 86 51 70H69Q67 86 72 108Z" fill="#a8703f" stroke="#6e4426" stroke-width="3.5"/>'+
  fluff([[32,50,19],[56,30,21],[84,40,20],[94,62,15],[60,62,25],[28,70,13]],'#55ae66','#2b7449')+
  line('M44 40q7 -8 16 -6','#9ad889',5)+dot(80,58,4,'#ff7b5c')+dot(40,68,3.5,'#ff7b5c')+
  fluff([[32,98,11],[44,102,8],[78,102,8],[90,98,11]],'#6cbd5d','#2f7a45',3),
 石头:'<path d="M10 104Q2 70 28 56Q42 34 70 40Q102 42 110 74Q116 104 100 106Z" fill="#bcc6cf" stroke="#66717d" stroke-width="3.5"/>'+
  line('M30 62Q44 44 66 48','#e8eef3',6)+line('M76 74l8 10l-4 8','#8b96a2',3)+
  fluff([[52,42,6],[62,40,7],[72,43,5]],'#8bc760','#4f8a3f',2.5)
};
const friendArt={
 小鸟:line('M38 72Q36 46 60 44Q84 44 82 70Q80 92 60 92Q40 92 38 72Z','#c8861d',3.5,'#ffd34d')+
  line('M40 70Q26 64 28 78Q36 86 46 80','#c8861d',3,'#ffb627')+line('M81 62L95 67L81 73Z','#c25a1d',3,'#ff8a3d')+
  line('M58 44q-2 -9 6 -10','#c8861d',3)+face(64,66,.62,ink,'joy'),
 蝴蝶:group('rotate(-12 60 66)',oval(44,54,15,17,'#ff9ecb')+oval(76,54,15,17,'#ff9ecb')+oval(46,80,11,11,'#ffc93c')+oval(74,80,11,11,'#ffc93c')+
  oval(44,54,6,7,'#fff2f8')+oval(76,54,6,7,'#fff2f8')+line('M60 48V88',ink,6)+line('M58 46q-6 -12 -12 -12M62 46q6 -12 12 -12',ink,2.5)),
 青蛙:dot(46,52,10,'#7cc95a','#3f8a3a')+dot(74,52,10,'#7cc95a','#3f8a3a')+
  line('M30 76Q30 54 60 54Q90 54 90 76Q90 94 60 94Q30 94 30 76Z','#3f8a3a',3.5,'#7cc95a')+oval(60,82,18,8,'#c9ef9a')+face(60,64,.62,ink,'joy')
};
// what: 'lamb' or a friend's name. The cover sits on top until the spot is opened.
function hideArt(kind,what,look){
 const hid=what==='lamb'?group('translate(30 40) scale(.5)',sheepArt({...look,sleep:false})):friendArt[what];
 return svg(`<g class="hid">${hid}</g><g class="cover">${oval(60,108,48,5,'#4d6b2a2e')+covers[kind]}</g>`,'0 0 120 112');
}

/* ---------- 背景 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function tree(x,y,s,c){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-121','#986238',21)+line('M0 -49L-39 -89M0 -88L30 -111','#986238',11)+
 line('M-23 -76C-120 -72 -102 -174 -70 -189C-66 -289 46 -289 53 -206C125 -196 92 -94 46 -99Q25 -69 -23 -76Z',c,2,c)+
 line('M-8 -79V-167M-8 -126L-42 -158M-8 -105L32 -147','#3d8355',7)+
 oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
const barn=group('translate(760 356) scale(.8)','<path d="M0 40L40 8L80 40V88H0Z" fill="#ef7656" stroke="#a9442f" stroke-width="4"/>'+
 line('M-6 44L40 4L86 44','#fff5e0',8)+'<rect x="26" y="52" width="28" height="36" rx="3" fill="#fff0d0"/>'+line('M26 52L54 88M54 52L26 88','#ef7656',4)+
 '<rect x="31" y="24" width="18" height="14" rx="3" fill="#fff0d0"/>');
function meadow(){
 const tufts=[[90,560],[300,600],[520,575],[700,610],[930,570],[1120,600]].map(([x,y])=>line(`M${x} ${y}q-6 -14 -14 -18M${x} ${y}q0 -16 4 -22M${x} ${y}q8 -12 16 -14`,'#8fcb5a',5)).join('');
 return svg(`<defs><linearGradient id="sheepSky" x2="0" y2="1"><stop stop-color="#9fe0fb"/><stop offset=".62" stop-color="#eefbdf"/></linearGradient></defs>
 <rect width="1200" height="700" fill="url(#sheepSky)"/>
 ${group('translate(120 120) scale(1.6)',cloud)}${group('translate(790 170) scale(1.5)',cloud)}${group('translate(430 250) scale(.9)',cloud)}
 <path d="M0 430Q160 340 360 404T720 392T1000 398T1200 382V700H0Z" fill="#9ad6a6"/>
 ${barn}
 ${tree(40,470,1.15,'#47a469')}${tree(150,486,.78,'#62bc69')}${tree(1060,476,.74,'#70ba5e')}${tree(1170,470,1.12,'#419e66')}
 <path d="M0 498Q220 448 470 500T960 482T1200 492V700H0Z" fill="#b1df72"/>
 ${tufts}
 <path d="M0 600Q300 574 600 598T1200 594V700H0Z" fill="#bfe47a"/>`,'0 0 1200 700','preserveAspectRatio="xMidYMax slice"');
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function daisies(){
 return svg([[-13,12,.66],[23,19,.54],[2,-8,1]].map(([x,y,s],i)=>
 group(`translate(${x} ${y}) scale(${s})`,line('M0 2V25','#579b47',3)+group('rotate(-44 -6 18)',oval(-6,18,4,9,'#70ad44'))+flower(0,0,1,i?'white':'#ffc03d',i?'#ffad20':'#fe8731'))).join(''),'-30 -26 69 66');
}
// 步数小花：敲了几下
const steps=(n,label)=>`<div class="steps" role="img" aria-label="${label}">${[0,1,2].map(i=>
 svg(flower(50,50,3,i<n?'#ff8343':'#fffef5',i<n?'#ffdf53':'#d7b98c'),'0 0 100 100',i===n-1?'class="bloom"':'')).join('')}</div>`;
