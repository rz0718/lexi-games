// 谁吃什么的画：长颈鹿、小企鹅、红毛猩猩各画在一张 200×240 里，脚都踩在 y≈232；三样吃的各画在 100×100 里。
const INK='#5a3a1e';
const ell=(x,y,rx,ry,c,ink=INK,w=3.5)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
// 有描边的圆腿、圆胳膊：粗的深色线上再压一条细的彩色线。
const limb=(d,c,w,ink=INK)=>line(d,ink,w+7)+line(d,c,w);
// 脸：眼睛在 (cx±gap, y)，嘴在 (cx, my)。look 不给时三种表情都画上（f-idle / f-joy / f-wow），
// 由 play.js 的 mood() 换着显示；给 'sleep' 'idle' 'joy' 时只画那一种。
function mug(cx,y,gap,my,look,{ink=INK,cheek=gap+10,cy=y+9,r=4.6,mouth}={}){
 const eye=(m,x)=>m==='sleep'?line(`M${x-5.5} ${y}q5.5 5.5 11 0`,ink,3.2):
  m==='joy'?line(`M${x-6} ${y+3}q6 -9.5 12 0`,ink,3.4):
  `<g class="eye">${oval(x,y,m==='wow'?r+.9:r,m==='wow'?r+2.4:r+1.5,ink)}${oval(x-1.4,y-1.9,1.5,1.8,'#fff')}</g>`;
 const lips=mouth||(m=>m==='joy'?line(`M${cx-7.5} ${my-2}Q${cx} ${my+13} ${cx+7.5} ${my-2}Z`,ink,2.6,'#e8553f'):
  m==='wow'?oval(cx,my+2,3.8,4.8,ink):
  m==='sleep'?line(`M${cx-4} ${my}q4 3 8 0`,ink,2.6):line(`M${cx-6.5} ${my-1}Q${cx} ${my+7} ${cx+6.5} ${my-1}`,ink,2.8));
 const one=m=>[-1,1].map(k=>eye(m,cx+gap*k)).join('')+lips(m);
 return (cheek?[-1,1].map(k=>oval(cx+cheek*k,cy,6.5,4.2,'#ff9482')).join(''):'')+
  (look?one(look):['idle','joy','wow'].map(m=>`<g class="f-${m}">${one(m)}</g>`).join(''));
}
const shade=(rx)=>oval(100,234,rx,5,'#3b2a1424');

/* ---------- 长颈鹿：长脖子、棕色的块块、头顶两只小角 ---------- */
const GY='#f9cf55',GP='#cf8a3c',GM='#fff0c9';
const blot=(x,y,s=1,r=0)=>group(`translate(${x} ${y}) rotate(${r}) scale(${s})`,`<path d="M-8 -5Q0 -10 8 -5Q12 1 6 7Q-1 10 -8 6Q-12 1 -8 -5Z" fill="${GP}"/>`);
const hoofed=x=>line(`M${x} 198V226`,INK,19)+line(`M${x} 198V216`,GY,12)+line(`M${x} 224V226`,'#8a5527',12);
function giraffeHead(look){
 const ear=k=>group(k<0?'':'translate(200 0) scale(-1 1)',`<path d="M76 50Q52 36 46 50Q54 64 76 60Z" fill="${GY}" stroke="${INK}" stroke-width="3.5"/><path d="M70 52Q59 46 54 51Q60 57 70 56Z" fill="#f7a98a"/>`);
 const horn=x=>line(`M${x} 32V15`,INK,11)+line(`M${x} 32V16`,GY,5)+`<circle cx="${x}" cy="11" r="6.5" fill="#8a5527" stroke="${INK}" stroke-width="3"/>`;
 return `<g class="head">${ear(-1)}${ear(1)}${horn(88)}${horn(112)}
 <path d="M70 54Q70 26 100 26Q130 26 130 54Q133 74 124 88Q116 100 100 100Q84 100 76 88Q67 74 70 54Z" fill="${GY}" stroke="${INK}" stroke-width="4"/>
 ${oval(100,83,22,15,GM)}${oval(93,77,2,2.6,INK)}${oval(107,77,2,2.6,INK)}${blot(100,37,.62)}
 ${mug(100,56,16,88,look,{cheek:25,cy:67})}</g>`;
}
const giraffeNeck=line('M118 82Q119 124 127 172',INK,12)+line('M119 84Q120 124 127 170',GP,5.5)+
 line('M82 182Q86 122 86 76H116Q116 122 124 182',INK,4,GY)+blot(97,104,.9)+blot(107,130,1,30)+blot(95,154,1.05,-12);
function giraffe(look){
 return shade(60)+
 line('M148 182Q175 180 171 206',INK,8)+line('M148 182Q175 180 171 206',GY,3.4)+ell(171,210,6,8.5,GP,INK,3)+
 hoofed(68)+hoofed(136)+
 `<ellipse cx="102" cy="188" rx="54" ry="29" fill="${GY}" stroke="${INK}" stroke-width="4"/>`+
 hoofed(90)+hoofed(114)+oval(102,196,34,14,GY)+
 blot(66,184,1,10)+blot(142,182,1.1,-20)+blot(146,200,.7)+blot(60,200,.6,40)+
 giraffeNeck+oval(103,183,19,8,GY)+blot(108,180,.75,20)+
 giraffeHead(look);
}

/* ---------- 小企鹅：深蓝的背、白肚皮、橘色的嘴和脚 ---------- */
const PN='#3f5175',PI='#232c42',PW='#fffefa',PO='#ffa62b';
function penguin(look){
 const flip=k=>group(k<0?'':'translate(200 0) scale(-1 1)',`<path d="M57 138Q30 160 33 198Q52 188 63 166Z" fill="${PN}" stroke="${PI}" stroke-width="4"/>`);
 const beak=m=>m==='joy'?line('M90 131Q100 148 110 131Z',PI,3,'#e8553f')+line('M86 126Q100 119 114 126L100 133Z',PI,3,PO):
  m==='wow'?ell(100,131,8,7.5,PO,PI,3)+oval(100,132,3.6,3.2,'#b24a2a'):
  line('M88 127Q100 121 112 127Q100 141 88 127Z',PI,3,PO);
 return shade(50)+ell(80,228,17,8,PO,PI)+ell(120,228,17,8,PO,PI)+flip(-1)+flip(1)+
 `<path d="M100 76Q148 76 150 150Q152 226 100 226Q48 226 50 150Q52 76 100 76Z" fill="${PN}" stroke="${PI}" stroke-width="4"/>
 <path d="M100 122Q132 124 134 168Q136 218 100 218Q64 218 66 168Q68 124 100 122Z" fill="${PW}"/>
 <g class="head">${line('M100 78Q95 64 104 60M101 78Q107 68 115 69',PI,4)}${oval(84,118,19,21,PW)}${oval(116,118,19,21,PW)}
 ${mug(100,115,15,130,look,{ink:PI,cheek:29,cy:128,mouth:beak})}</g>`;
}

/* ---------- 红毛猩猩：橘红色的长毛、长长的胳膊、肉色的脸 ---------- */
const OR='#e8782e',OD='#bf561a',SK='#f6cfa6',OI='#5c2c12';
function orang(look){
 const arm=k=>group(k<0?'':'translate(200 0) scale(-1 1)',line('M38 156Q22 158 22 171L33 172M31 178Q16 181 17 195L31 196',OI,3.5,OR)+limb('M62 144Q28 170 38 212',OR,18,OI)+ell(38,217,11,10,SK,OI)+line('M40 170l-7 8M36 188l-6 7',OD,3.5));
 return shade(62)+arm(-1)+arm(1)+
 `<path d="M100 122Q148 122 150 178Q152 230 100 230Q48 230 50 178Q52 122 100 122Z" fill="${OR}" stroke="${OI}" stroke-width="4"/>`+
 line('M62 168l4 11M68 192l4 10M138 168l-4 11M132 192l-4 10',OD,3.5)+oval(100,190,27,27,'#f4a765')+
 ell(76,228,16,9,SK,OI)+ell(124,228,16,9,SK,OI)+
 `<g class="head">${ell(54,94,10,11,SK,OI)}${ell(146,94,10,11,SK,OI)}
 <path d="M64 68L72 42L86 58L100 32L114 58L128 42L136 68Z" fill="${OR}" stroke="${OI}" stroke-width="4"/>
 <path d="M100 50Q146 50 146 94Q146 136 100 136Q54 136 54 94Q54 50 100 50Z" fill="${OR}" stroke="${OI}" stroke-width="4"/>
 ${line('M58 78l-9 3l8 6M142 78l9 3l-8 6',OI,3.5,OR)}
 ${oval(85,87,17,17,SK)}${oval(115,87,17,17,SK)}${oval(100,111,31,21,'#fbdcbb')}${oval(96,100,1.8,2.4,OI)}${oval(104,100,1.8,2.4,OI)}
 ${mug(100,87,15,115,look,{ink:OI,cheek:22,cy:109})}</g>`;
}
const beasts={giraffe,penguin,orang};
const animalArt=(kind,look)=>svg(beasts[kind](look),'0 0 200 240');
// 三个站在一起：长颈鹿在后面，小企鹅和红毛猩猩在前面。开始页和结局用。370×250。
const zz=(x,y)=>`<g class="zz" fill="#4f78b8" font-weight="900"><text x="${x}" y="${y}" font-size="42">Z</text><text x="${x+32}" y="${y-28}" font-size="28">z</text></g>`;
const trioArt=look=>svg(group('translate(84 10)',giraffe(look))+group('translate(2 98) scale(.63)',penguin(look))+group('translate(216 72) scale(.74)',orang(look))+(look==='sleep'?zz(244,58):''),'0 0 370 250');

/* ---------- 吃的 ---------- */
const frond=(r,s=1)=>group(`translate(50 62) rotate(${r}) scale(${s})`,`<path d="M0 0Q-19 -24 0 -50Q19 -24 0 0Z" fill="#6cc04a" stroke="#2f5a2b" stroke-width="3.5"/>`+line('M0 -5V-40','#2f5a2b',2.2)+line('M0 -18l-7 -7M0 -18l7 -7M0 -30l-5 -5M0 -30l5 -5','#2f5a2b',1.8));
const foods={
 leaf:svg(line('M50 94V60','#8a5a2b',6)+frond(-52,.92)+frond(52,.92)+frond(0,1.08)),
 fish:svg(line('M78 50L96 31Q91 50 96 69Z','#24507a',3.5,'#4f9fd6')+line('M42 31Q54 14 66 33','#24507a',3.5,'#4f9fd6')+
  line('M12 50Q34 21 62 31Q78 38 84 50Q78 62 62 69Q34 79 12 50Z','#24507a',4,'#6fbbe9')+'<path d="M19 54Q40 73 66 63Q44 64 19 54Z" fill="#c9e8f9"/>'+
  line('M43 37Q50 50 43 63','#24507a',2.6)+`<circle cx="29" cy="45" r="5.5" fill="#fff" stroke="#24507a" stroke-width="2.6"/>`+oval(28,45,2.4,2.6,'#1d3550')+line('M15 53q4 2 7 0','#24507a',2.2)),
 banana:svg(line('M19 24L20 12L31 11L33 22','#6b4a12',3.5,'#9a7a2a')+line('M19 22Q14 70 54 83Q78 88 91 73Q65 73 47 57Q33 43 33 20Z','#6b4a12',4,'#ffd94d')+
  line('M25 42Q31 64 54 75','#fff3a6',4.5)+oval(89,74,3.4,3,'#6b4a12'))
};
// 数喂了几个的小图标：喂过的盘子里有那样吃的，没喂的是空盘子。
const mealIcon=(kind,done,bloom)=>svg(done?`<circle cx="50" cy="50" r="44" fill="#fffef4" stroke="${INK}" stroke-width="5"/>`+group('translate(15 15) scale(.7)',foods[kind].replace(/^<svg[^>]*>|<\/svg>$/g,'')):
 '<circle cx="50" cy="50" r="44" fill="#fffef4a8"/>','0 0 100 100',bloom?'class="bloom"':'');
// 放下屏幕：学长颈鹿伸长脖子，够高处的树叶。
const stretch=svg(group('translate(-18 2) scale(.52)',giraffeNeck+giraffeHead('joy'))+
 group('translate(70 0) scale(.5)',foods.leaf.replace(/^<svg[^>]*>|<\/svg>$/g,''))+
 line('M68 58l10 -2M72 70l9 3M66 46l8 -7','#ffb52e',3.6),'0 0 122 98');
// 轮到谁：大脸是大人，小脸是乐心。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};
// 吃东西掉下来的小渣渣，给 burst() 用。
const crumb=svg('<circle cx="50" cy="50" r="42" fill="currentColor"/>');

/* ---------- 远景：动物园的草地，后面是一排树和木栅栏 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function backdrop(){
 const tree=(x,y,s,c)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0V-34','#a9794a',9)+`<circle cx="0" cy="-58" r="34" fill="${c}"/><circle cx="-24" cy="-40" r="22" fill="${c}"/><circle cx="24" cy="-40" r="22" fill="${c}"/>`);
 const tuft=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-5 -16 -13 -20M0 0q0 -18 3 -26M1 0q6 -13 15 -17','#a3cf6a',5));
 const posts=Array.from({length:13},(_,i)=>`<rect x="${i*100-8}" y="316" width="16" height="58" rx="6" fill="#edc98f" stroke="#a8763f" stroke-width="3"/>`).join('');
 const rail=y=>`<rect x="-10" y="${y}" width="1220" height="11" rx="5" fill="#f3d5a2" stroke="#a8763f" stroke-width="3"/>`;
 return svg(`<defs><linearGradient id="day" x2="0" y2="1"><stop stop-color="#b9e5f8"/><stop offset=".62" stop-color="#fdf8d8"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#day)"/>
 ${Array.from({length:12},(_,i)=>group(`rotate(${i*30} 1010 168)`,line('M1010 108V96','#ffc23d',8))).join('')}${oval(1010,168,42,42,'#ffd95a')}
 ${group('translate(120 96) scale(1.5)',cloud)}${group('translate(690 140) scale(1.25)',cloud)}${group('translate(420 208) scale(.86)',cloud)}
 ${tree(90,336,1.5,'#9bd382')}${tree(330,330,1.1,'#86c870')}${tree(560,336,1.6,'#9bd382')}${tree(820,330,1.2,'#86c870')}${tree(1090,338,1.7,'#9bd382')}
 <path d="M0 322Q150 300 300 318T600 312T900 320T1200 310V600H0Z" fill="#b5df96"/>
 ${rail(330)}${rail(352)}${posts}
 <path d="M0 372Q600 360 1200 372V600H0Z" fill="#cfe8a0"/>
 ${tuft(230,520,1.5)}${tuft(560,566,1.2)}${tuft(900,590,1.3)}${tuft(1150,592,1.1)}${tuft(60,578,1.2)}
 ${flower(150,470,1.1)}${flower(1160,400,1.1,'#ffd1e3')}${flower(660,548,1)}`,'0 0 1200 600','preserveAspectRatio="none"');
}
// 两边各一丛矮树，开着小花。
function shrub(){
 return svg(`<circle cx="52" cy="96" r="50" fill="#7cc468"/><circle cx="118" cy="82" r="60" fill="#8fd27a"/><circle cx="168" cy="110" r="40" fill="#7cc468"/>
 <rect x="0" y="106" width="210" height="50" fill="#7cc468"/>${flower(60,76,1.1,'#fff')}${flower(128,52,1.2,'#ffd1e3')}${flower(160,104,1,'#fff')}${flower(96,112,.9,'#ffe27a','#ff9d3c')}
 ${oval(100,152,104,9,'#cfe8a0')}`,'0 0 200 150');
}
