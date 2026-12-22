// 大熊猫的画：黑的地方是暖一点的炭黑，白的地方是米白，和别的游戏的描边放在一起不扎眼。
const ink='#3a2f35',black='#3d3338',white='#fffdf6',pad='#75656c',edge='#3f8548';

// 大熊猫的头，画在 (0,0) 周围：宽 108、高 96，耳朵再往上 10。
// 眼睛画在黑眼圈里，所以是白的；共用的 face() 画的是深色眼睛，这里用不上。
// awake 时三种表情都画上（f-idle / f-joy / f-wow），由 play.js 的 mood() 换着显示。
function head(sleep=false){
 const ear=k=>`<g class="ear">${oval(46*k,-40,19,18,black)}${oval(46*k,-39,9,8,'#5a4c53')}</g>`;
 const patch=k=>group(`rotate(${-22*k} ${22*k} 2)`,oval(22*k,2,14.5,18.5,black));
 const eyes=m=>[-1,1].map(k=>{
  const x=21*k;
  return m==='sleep'?line(`M${x-6} 2q6 6 12 0`,'#efe6dc',3.2):
   m==='joy'?line(`M${x-6.5} 4q6.5 -10 13 0`,'#fff',3.4):
   `<g class="eye">${oval(x,1,m==='wow'?7.6:6.2,m==='wow'?8.2:6.8,'#fff')}${oval(x,1.6,3.4,3.9,ink)}${oval(x-1.2,0,1.2,1.4,'#fff')}</g>`;
 }).join('');
 const mouth=m=>m==='joy'?line('M-9 27Q0 41 9 27Z',ink,2.6,'#ee6a57'):
  m==='wow'?oval(0,31,4,5,ink):
  m==='sleep'?line('M-5 28Q0 31 5 28',ink,2.6):
  line('M0 23V27M-8 28Q-4 33 0 27Q4 33 8 28',ink,2.6);
 const look=m=>eyes(m)+mouth(m);
 return `<g class="head">${ear(-1)}${ear(1)}<ellipse rx="54" ry="48" fill="${white}" stroke="${ink}" stroke-width="4"/>
 ${patch(-1)}${patch(1)}${oval(-37,20,8,5,'#ffb9ad')}${oval(37,20,8,5,'#ffb9ad')}
 ${line('M-7 16Q0 12 7 16Q6 23 0 24Q-6 23 -7 16Z',ink,2,ink)}
 ${sleep?look('sleep'):['idle','joy','wow'].map(m=>`<g class="f-${m}">${look(m)}</g>`).join('')}</g>`;
}
// 一根竹子：深色描边、浅色竹竿，每一节一道环。
function cane(x1,y1,x2,y2,w=9,n=3){
 const d=`M${x1} ${y1}L${x2} ${y2}`,dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),px=-dy/len*(w/2+1.5),py=dx/len*(w/2+1.5);
 let rings='';
 for(let i=1;i<n;i++){
  const x=x1+dx*i/n,y=y1+dy*i/n;
  rings+=`M${(x-px).toFixed(1)} ${(y-py).toFixed(1)}L${(x+px).toFixed(1)} ${(y+py).toFixed(1)}`;
 }
 return line(d,edge,w+4.5)+line(d,'#86cf63',w)+(rings?line(rings,edge,2.6):'');
}
// 一片竹叶：从 (x,y) 长出去，rot 是朝哪边。
const blade=(x,y,rot,s=1,c='#6cbf5a')=>group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,line('M0 0Q11 -9 28 0Q11 9 0 0Z',edge,2.4,c));
const foot=k=>group(`translate(${110+50*k} 176)`,`<ellipse rx="25" ry="19" fill="${black}" stroke="${ink}" stroke-width="3"/>`+
 oval(2*k,3,12,9,pad)+[-8,0,8].map(d=>oval(2*k+d,-8.5,3.4,3,pad)).join(''));
const arm=d=>line(d,black,25);
// 大熊猫：sit 坐着 · eat 坐着抱一根竹子 · sleep 趴着睡。三种姿势都画在同一张 220×200 里，换姿势时不跳位置。
function pandaArt(pose='sit'){
 if(pose==='sleep')return svg(`
 ${oval(112,192,94,7,'#3d5a2a30')}
 ${group('translate(184 172)',`<ellipse rx="23" ry="17" fill="${black}" stroke="${ink}" stroke-width="3"/>`+oval(3,3,11,8,pad)+[-7,1,9].map(d=>oval(3+d,-7.5,3.2,2.8,pad)).join(''))}
 ${line('M40 188Q34 120 118 116Q198 118 198 172Q198 188 180 188Z',ink,4,white)}
 <path d="M52 152Q66 118 124 117Q104 142 106 187L46 187Q44 168 52 152Z" fill="${black}"/>
 ${group('translate(84 136) rotate(-7)',head(true))}
 ${[56,112].map(x=>`<ellipse cx="${x}" cy="187" rx="21" ry="10" fill="${black}" stroke="${ink}" stroke-width="3"/>`).join('')}
 <g class="zz" fill="#3f6f58" font-weight="900"><text x="150" y="90" font-size="34">Z</text><text x="180" y="64" font-size="23">z</text></g>`,'0 0 220 200');
 const eat=pose==='eat';
 return svg(`
 ${oval(110,192,84,7,'#3d5a2a30')}
 ${line('M54 150Q50 104 110 104Q170 104 166 150Q168 190 110 190Q52 190 54 150Z',ink,4,white)}
 <path d="M57 134Q62 104 110 104Q158 104 163 134Q138 116 110 116Q82 116 57 134Z" fill="${black}"/>
 ${foot(-1)}${foot(1)}
 ${group('translate(110 70)',head())}
 ${eat?cane(80,178,122,106,10,3)+blade(122,106,-24,1.05,'#8ed868')+blade(121,107,-68,.95)+blade(119,112,16,.9,'#a5e27a')+
   arm('M62 128Q54 158 94 153')+arm('M158 128Q168 146 112 130')
  :arm('M62 128Q50 152 76 162')+arm('M158 128Q170 152 144 162')}`,'0 0 220 200');
}
// 要喂的竹子：两根嫩竹竿，顶上几片叶子。飞到大熊猫手里的也是它。
function shootArt(){
 return svg(
 blade(51,27,-152,1.1)+blade(50,25,-30,1.15,'#8ed868')+blade(47,42,-166,.9,'#8ed868')+blade(65,46,-22,.95)+
 cane(40,100,50,24,12,3)+cane(64,102,62,46,10,2)+
 blade(51,23,-88,1.1,'#a5e27a'),'0 0 100 110');
}
// 数竹子的小图标：喂过的是绿的，没喂的是浅色的影子。
const stalkIcon=(done,bloom)=>svg(done?cane(38,88,56,24,13,3)+blade(57,26,-22,1.2,'#8ed868')+blade(55,34,-160,1.1):
 line('M38 88L56 24','#fffef4b0',17),'0 0 100 100',bloom?'class="bloom"':'');
// 竹丛：160×172。大熊猫的头（.peek）画在叶子后面，由 scene.css 往上推：
// 藏着的那丛只露出耳朵（.has），找到了整个头冒出来（.found），两只爪子搭在叶子上。
function bushArt(hiding){
 const peek=hiding?`<g class="peek">${group('translate(80 0) scale(.62)',head())}</g>`:'';
 const paws=hiding?`<g class="paws">${[52,108].map(x=>`<ellipse cx="${x}" cy="92" rx="15" ry="10" fill="${black}" stroke="${ink}" stroke-width="2.6"/>`).join('')}</g>`:'';
 return svg(`
 ${oval(80,166,74,6,'#3d5a2a30')}
 ${cane(20,166,13,14,9,5)}${cane(146,166,151,24,8,4)}
 ${blade(14,30,-150,.95)}${blade(14,28,-28,1)}${blade(16,62,-20,.9,'#8ed868')}${blade(150,40,-152,.95,'#8ed868')}${blade(150,38,-34,.9)}${blade(149,74,-160,.85)}
 ${peek}
 ${line('M8 166Q-4 124 22 108Q22 84 50 88Q64 76 82 86Q98 74 114 86Q140 82 140 108Q166 126 152 166Z',edge,4,'#5fb061')}
 <path d="M22 164Q14 132 36 120Q40 102 60 108Q80 96 98 108Q124 104 124 124Q146 138 138 164Z" fill="#74c267"/>
 ${[[34,132,-128],[58,120,-96],[86,118,-70],[112,128,-44],[48,150,-150],[104,150,-30],[76,142,-90]].map(([x,y,r],i)=>blade(x,y,r,.8,i%2?'#8ed868':'#a5e27a')).join('')}
 ${paws}`,'0 0 160 172');
}
// 大熊猫坐的木台子。
const deck=svg(
 line('M44 34V50M206 34V50','#8a5a34',12)+
 line('M10 20Q125 6 240 20Q247 34 236 38Q125 50 14 38Q3 34 10 20Z',ink,4,'#dba968')+
 line('M26 25Q125 13 224 25','#f3d09a',5)+line('M72 41q-3 -10 2 -19M178 41q3 -10 -2 -19','#b98044',3),'0 0 250 56');
// 放下屏幕：学大熊猫左右滚一滚。
const rolly=svg(
 group('translate(61 54) rotate(-14) scale(.64)',head())+
 line('M16 34Q22 12 44 6M16 34l-1 -12M16 34l11 -5M106 34Q100 12 78 6M106 34l1 -12M106 34l-11 -5','#ffb52e',4),'0 0 122 98');
// 轮到谁：大脸是大人，小脸是乐心。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};

/* ---------- 远景：雾蒙蒙的山，两边各一丛高高的竹子 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function backdrop(){
 const tuft=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-5 -16 -13 -20M0 0q0 -18 3 -26M1 0q6 -13 15 -17','#93c463',5));
 return svg(`<defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#b9e7df"/><stop offset=".66" stop-color="#f2f8d6"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#mist)"/>
 ${group('translate(150 96) scale(1.5)',cloud)}${group('translate(830 132) scale(1.7)',cloud)}${group('translate(470 190) scale(.86)',cloud)}
 <path d="M0 340Q120 196 262 306Q384 176 522 296Q700 150 862 304Q1010 204 1200 316V600H0Z" fill="#b8e0c8"/>
 <path d="M0 386Q200 296 420 374T860 352T1200 374V600H0Z" fill="#a6d8aa"/>
 <path d="M0 424Q260 372 560 418T1200 400V600H0Z" fill="#bfe09a"/>
 <path d="M0 458Q340 416 650 446T1200 438V600H0Z" fill="#cfe69a"/>
 ${tuft(250,520,1.5)}${tuft(560,560,1.2)}${tuft(930,515,1.6)}${tuft(1130,570,1.1)}${tuft(60,575,1.2)}`,'0 0 1200 600','preserveAspectRatio="none"');
}
function stand(){
 return svg(
 cane(150,420,146,128,9,4)+blade(147,150,-30,1.3)+blade(147,148,-150,1.2,'#8ed868')+blade(148,232,-18,1.2,'#8ed868')+blade(148,300,-158,1.1)+
 cane(92,420,102,60,11,5)+blade(100,84,-24,1.5,'#8ed868')+blade(100,82,-150,1.45)+blade(101,76,-88,1.3,'#a5e27a')+blade(97,180,-160,1.35)+blade(96,250,-22,1.3)+blade(94,330,-156,1.2,'#8ed868')+
 cane(38,420,30,16,13,6)+blade(31,44,-28,1.6)+blade(31,42,-152,1.5,'#8ed868')+blade(31,34,-92,1.4,'#a5e27a')+blade(33,120,-20,1.5,'#8ed868')+blade(34,196,-158,1.4)+blade(36,272,-24,1.4)+blade(37,346,-150,1.2,'#8ed868')+
 // 竹根那儿垫一小块草地，竹竿不是齐刷刷断在地上
 oval(96,422,104,11,'#cfe69a'),
 '0 0 200 420');
}
