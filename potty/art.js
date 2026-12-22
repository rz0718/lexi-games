// 小熊、小马桶、纸巾、洗手池都画在同样大的 200×240 里，在舞台上怎么摆都对得上。
const ink='#5a3a22',fur='#cf9152',cream='#fbe3c0',china='#fffefa',shade='#dcecef',edge='#4d6b73',blue='#5b9fe0';
const ring=(x,y,w,h,c,sw=4,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const box=(x,y,w,h,r,c,s=edge,sw=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const BOX='0 0 200 240';

/* ---------- 小熊 ---------- */
// 有描边的圆胳膊圆腿：粗的深色线上再压一条细的毛色线。
const limb=(d,w=15)=>line(d,ink,w+7)+line(d,fur,w);
const paw=(x,y)=>ring(x,y,11.5,10.5,fur,3.5);
// 三种表情都画上（f-idle / f-joy / f-wow），由 play.js 的 mood() 换着显示。
function bearHead(){
 const eyes={
  idle:[-1,1].map(k=>`<g class="eye">${oval(100+19*k,68,4.2,5.6,ink)+oval(100+19*k-1.3,66,1.4,1.8,'#fff')}</g>`).join('')+line('M93 92Q100 99 107 92',ink,3),
  joy:[-1,1].map(k=>line(`M${93.5+19*k} 70q5.5 -8 11 0`,ink,3.3)).join('')+line('M91 90Q100 106 109 90Z',ink,2.8,'#e8553f'),
  wow:[-1,1].map(k=>oval(100+19*k,67,4.8,6.4,ink)+oval(100+19*k-1.4,64.6,1.6,2,'#fff')).join('')+oval(100,95,4.4,5,ink)
 };
 return `<g class="head">${ring(62,37,17,17,fur)}${oval(62,38,8.5,8.5,'#f3c79a')}${ring(138,37,17,17,fur)}${oval(138,38,8.5,8.5,'#f3c79a')}
 ${ring(100,74,51,45,fur)}${oval(100,91,23,17,cream)}${oval(64,87,8,5,'#ff9482')}${oval(136,87,8,5,'#ff9482')}${oval(100,82,7,5,ink)}
 ${['idle','joy','wow'].map(m=>`<g class="f-${m}">${eyes[m]}</g>`).join('')}</g>`;
}
const scarf=line('M72 116Q100 132 128 116L125 126Q100 141 75 126Z','#b93c1c',3,'#f0503c');
const torso=line('M58 162C56 128 74 112 100 112C126 112 144 128 142 162C146 198 132 208 100 208C68 208 54 198 58 162Z',ink,4,fur)+oval(100,154,26,23,cream);
// rest 手放两边 · hold 捂着小肚子，憋着 · clasp 两只手搓一搓 · up 举手欢呼 · wave 挥挥手
const ARMS={
 rest:()=>limb('M62 138Q44 152 47 172')+limb('M138 138Q156 152 153 172')+paw(47,174)+paw(153,174),
 hold:()=>limb('M62 138Q42 164 82 172')+limb('M138 138Q158 164 118 172')+paw(87,172)+paw(113,172),
 clasp:()=>limb('M62 138Q50 164 86 156')+limb('M138 138Q150 164 114 156')+paw(91,154)+paw(109,154),
 up:()=>limb('M62 138Q36 128 30 100')+limb('M138 138Q164 128 170 100')+paw(29,97)+paw(171,97),
 wave:()=>limb('M62 138Q44 152 47 172')+paw(47,174)+`<g class="wave">${limb('M138 138Q164 128 170 100')+paw(171,97)}</g>`
};
const shorts=line('M56 174Q100 186 144 174L148 208Q148 215 139 215H112Q104 215 100 205Q96 215 88 215H61Q52 215 52 208Z',ink,4,blue)+line('M58 180Q100 191 142 180','#bfe0ff',3.5)+oval(74,200,3.4,3.4,'#fff')+oval(126,200,3.4,3.4,'#fff');
// 站着的小熊，穿着小短裤。
const standArt=(arms='rest')=>svg(`${oval(100,232,56,5.5,'#2f4a4e26')}
 ${ring(76,221,19,12,fur)}${ring(124,221,19,12,fur)}${torso}${shorts}${arms==='up'||arms==='wave'?ARMS[arms]()+scarf+bearHead():scarf+bearHead()+ARMS[arms]()}`,BOX);
// 坐在小马桶上的小熊：裤裤褪到脚边，小脚踩着小凳子。
const sitArt=()=>svg(`${oval(100,234,66,5,'#2f4a4e26')}
 ${box(44,92,112,72,12,china)}${line('M54 104H146',shade,4)}
 ${line('M42 176Q46 212 70 218V230H130V218Q154 212 158 176Z',edge,4,china)}
 ${ring(100,174,64,16,'#ffd98a',4,edge)}
 ${group('translate(0 -28)',torso)}${group('translate(0 -28)',scarf+bearHead())}
 ${group('translate(0 -22)',ARMS.hold())}
 ${line('M46 236V222Q46 217 52 217H148Q154 217 154 222V236Z',edge,4,'#a8dc8c')}
 ${limb('M76 172Q66 180 68 200',19)}${limb('M124 172Q134 180 132 200',19)}
 ${line('M50 192Q68 200 86 194Q100 202 114 194Q132 200 150 192L152 207Q100 217 48 207Z',ink,3.6,blue)}
 ${ring(68,211,17,9,fur,3.6)}${ring(132,211,17,9,fur,3.6)}`,BOX);

/* ---------- 舞台上的东西 ---------- */
// 小便便：圆滚滚的一小坨，笑眯眯的，不吓人。中心在 (0,0)。
const poo=line('M-21 11Q-27 2 -16 -2Q-19 -11 -8 -12Q-6 -20 3 -21Q0 -15 8 -12Q18 -10 15 -2Q27 2 21 11Q0 17 -21 11Z','#6b4022',3,'#a8693a')+[-6,6].map(x=>oval(x,1,1.9,2.6,'#4a2b15')).join('')+line('M-4 6q4 4 8 0','#4a2b15',2);
// 小马桶：盖子掀开，肚子上有张笑脸，水箱上面有冲水的大按钮。got：里面有 尿尿 / 便便，或者空的。
const pottyArt=(got='')=>svg(`${oval(100,233,58,5.5,'#2f4a4e26')}
 <g class="flush">${box(82,22,36,20,9,'#ff8a5c',edge,4)}</g>
 ${box(42,36,116,76,14,china)}${line('M54 49H146',shade,5)}
 ${ring(100,96,52,46,china,4,edge)}${ring(100,98,38,33,shade,0,'none')}
 ${line('M34 150Q38 200 64 212V230H136V212Q162 200 166 150Z',edge,4,china)}
 ${ring(100,148,68,24,'#ffd98a',4,edge)}${ring(100,149,48,14.5,got==='pee'?'#ffe97a':'#a5defa',3.4,edge)}
 ${got==='poo'?group('translate(100 144) scale(.95)',poo):''}
 <g class="swirl">${line('M66 150Q82 138 100 149T134 149M76 156Q90 148 104 156T126 155','#fff',4)}</g>
 ${faces(100,190,.95,edge)}`,BOX);
// 纸巾：挂在墙上的一大卷。
const paperArt=svg(`${line('M22 64Q22 44 42 44H158Q178 44 178 64','#8aa7ad',11)}
 ${line('M60 78H164V196l-13 -9l-13 9l-13 -9l-13 9l-13 -9l-13 9l-13 -9l-13 9Z',edge,4,'#fffefa')}
 ${line('M60 152H164',shade,4).replace('/>',' stroke-dasharray="3 11"/>')}
 ${box(40,48,120,64,30,'#fffefa')}${ring(58,80,20,31,'#fffefa',4,edge)}${ring(58,80,8,13,'#d9b98c',3.4,edge)}
 ${group('translate(112 132) scale(.62)','<path d="M0 26C-9 17 -28 7 -28 -8C-28 -22 -8 -24 0 -12C8 -24 28 -22 28 -8C28 7 9 17 0 26Z" fill="#ffb3c4"/>')}`,BOX);
// 洗手池：.on 的时候出水。
const sinkArt=svg(`${oval(100,233,40,5,'#2f4a4e26')}
 ${line('M80 160L84 230H116L120 160Z',edge,4,china)}
 ${line('M112 122V74Q112 52 90 52Q70 52 70 74V80',edge,21)+line('M112 122V74Q112 52 90 52Q70 52 70 74V80','#bcd3da',13)}
 ${line('M112 94H140',edge,14)+line('M112 94H140','#ff8a5c',7)}${ring(144,94,10,10,'#ff8a5c',4,edge)}
 <g class="water">${line('M70 92V134','#7cc8f2',14)+line('M67 96V130','#d9f3ff',4)}</g>
 ${line('M20 128H180Q180 178 128 178H72Q20 178 20 128Z',edge,4,china)}${ring(100,128,80,13,china,4,edge)}${oval(100,130,64,7.5,'#c9eaf8')}
 ${box(142,104,30,20,8,'#ffb3c4',edge,3.4)}`,BOX);

/* ---------- 选一选的卡片，都是 100×100 ---------- */
const DECOY={
 hat:svg(oval(50,80,40,5,'#2f4a4e1c')+line('M22 66Q20 24 50 22Q80 24 78 66Z',ink,4,'#ffc93c')+line('M22 62Q50 74 78 62L92 72Q50 92 8 72Z',ink,4,'#ff9f43')+ring(50,20,6,5,'#f0503c',3.4)+line('M36 60Q35 40 45 33','#fff0b8',4)),
 shoe:svg(oval(50,83,42,5,'#2f4a4e1c')+line('M14 34Q26 40 40 32L52 50Q84 52 90 66V74H12Q8 52 14 34Z',ink,4,'#f27a9b')+line('M10 76H92',ink,10)+line('M12 76H90','#fffef4',4)+line('M43 44L54 38M49 53L61 46','#fffef4',5)),
 bowl:svg(oval(50,86,34,5,'#2f4a4e1c')+oval(36,38,14,12,'#fff')+oval(52,33,16,14,'#fff')+oval(66,39,13,11,'#fff')+line('M10 44H90Q88 82 62 84H38Q12 82 10 44Z',ink,4,'#7cc8f2')+line('M20 54Q50 62 80 54','#fffef4',4))
};
const pottyCard=pottyArt();

/* ---------- 小图标 ---------- */
const drop=svg('<path d="M50 8Q84 54 78 70A29 29 0 0 1 22 70Q16 54 50 8Z" fill="currentColor"/>');
const bubble=svg('<circle cx="50" cy="50" r="40" fill="#fffffff0" stroke="#8fd3ee" stroke-width="9"/><path d="M33 40q4 -10 14 -12" stroke="#bfe9ff" stroke-width="8" fill="none"/>');
// 数一数等了几下：等过的是黄星星，没等的是浅色的影子。
const waitIcon=(on,bloom)=>svg(`<path d="M50 10L62 36L90 39L69 58L75 87L50 72L25 87L31 58L10 39L38 36Z" fill="${on?'#ffc93c':'#fffef4a8'}" ${on?`stroke="${ink}" stroke-width="4.5"`:''}/>`,'0 0 100 100',bloom?'class="bloom"':'');
// 轮到谁：大脸是大人，小脸是乐心。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};
// 放下屏幕的卡片：乐心和小马桶。
const goSit=svg(group('translate(0 14) scale(.62)',baby)+group('translate(50 2) scale(.4)',pottyArt().replace(/^<svg[^>]*>|<\/svg>$/g,'')),'0 0 132 100');

/* ---------- 远景：洗手间的墙和地 ---------- */
function backdrop(){
 const tiles=Array.from({length:11},(_,i)=>line(`M${(i+1)*100} 300V600`,'#ffffffa8',3)).join('')+[380,460,540].map(y=>line(`M0 ${y}H1200`,'#ffffffa8',3)).join('');
 return svg(`<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e9f8f4"/><stop offset="1" stop-color="#cdeee9"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#wall)"/><rect y="300" width="1200" height="300" fill="#b4e2dd"/>${tiles}
 <rect y="288" width="1200" height="16" fill="#8fcfc8"/><rect y="580" width="1200" height="20" fill="#fffef4"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
// 左边：挂着的毛巾。右边：小架子上的小黄鸭。
const towel=svg(line('M14 24H146','#8aa7ad',9)+line('M34 24V168H122V24Z','#e58ba0',4,'#ffb3c4')+line('M36 132H120M36 146H120','#fffef4',6)+flower(78,80,1.5),'0 0 160 200');
const ducky=svg(line('M8 150H152','#b98552',12)+line('M30 156V174M130 156V174','#b98552',8)+
 line('M34 116Q36 142 78 142Q124 142 124 106Q112 116 98 108Q104 92 96 78Q84 60 66 68Q50 78 56 100Q36 98 34 116Z','#c78a1c',4,'#ffd84a')+line('M58 84L38 88L56 96Z','#c78a1c',3,'#ff9f43')+oval(70,84,3.6,4.6,'#50302a')+line('M84 118Q98 126 108 116','#c78a1c',4),'0 0 160 200');
