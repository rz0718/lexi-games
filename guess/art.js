const ink='#50302a';
// 带描边的椭圆；rot 绕自己的中心转。
const ball=(x,y,w,h,c,sw=4,rot=0)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${ink}" stroke-width="${sw}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''}/>`;
// 带描边的粗线：象鼻子、猫尾巴。
const tube=(d,c,w)=>line(d,ink,w+7)+line(d,c,w);
// 一条腿：上口不描边，好和身体连在一起。
const leg=(x,w,top,bottom,c)=>line(`M${x} ${top}V${bottom-9}Q${x} ${bottom} ${x+9} ${bottom}H${x+w-9}Q${x+w} ${bottom} ${x+w} ${bottom-9}V${top}`,ink,4,c);
// Like face() in play.js, but the eyes and the mouth are placed separately, so a
// trunk, a muzzle or a beak can sit between them. All three moods are drawn at once.
const look=(x,y,s,mx,my,mouth=true)=>['idle','joy','wow'].map(m=>`<g class="f-${m}">`+
 group(`translate(${x} ${y}) scale(${s})`,[-1,1].map(k=>m==='joy'?line(`M${17*k-4.5} 2.5q4.5 -8 9 0`,ink,2.8):
  `<g class="eye">${oval(17*k,0,3.2,4.4,ink)+oval(17*k-1,-1.6,1,1.3,'white')}</g>`).join(''))+
 (mouth?group(`translate(${mx} ${my}) scale(${s})`,m==='joy'?line('M-6.5 0Q0 13 6.5 0Z',ink,2.4,'#e8553f'):m==='wow'?oval(0,4,3.2,4,ink):line('M-5 0Q0 7 5 0',ink,2.5)):'')+'</g>').join('');
const blush=(x1,x2,y)=>oval(x1,y,6.5,4.2,'#ff9482')+oval(x2,y,6.5,4.2,'#ff9482');
const shade=(x,w)=>oval(x,227,w,8,'#3d6b3a2e');

/* ---------- 七个动物 ----------
   每个都画在 240×240 的格子里，头朝左。四片叶子各盖一个象限（左上、右上、左下、右下），
   所以每个象限里都放了一样看得出来的东西：见 game.js 里的 parts。 */
const draw={
 大象(){
  const skin='#a9cde6',far='#8fb8d6',pink='#f7b9ae';
  return shade(134,94)+
   leg(124,24,160,222,far)+leg(150,24,160,222,far)+
   line('M208 112Q236 108 230 80',ink,5.5)+oval(230,75,5.5,9,ink)+
   ball(150,128,66,54,skin)+
   line('M178 96Q196 104 200 124','#c4def0',6)+
   leg(92,28,164,222,skin)+leg(178,28,164,222,skin)+
   [99,106,113,185,192,199].map(x=>oval(x,217,3,3.6,'#fff6e6')).join('')+
   ball(23,78,24,40,far,4,-8)+oval(23,80,12,27,pink)+
   ball(111,78,24,40,far,4,8)+oval(111,80,12,27,pink)+
   ball(67,85,37,38,skin)+
   line('M44 62q8 -12 22 -13','#cfe5f3',6)+
   tube('M67 112V174Q67 200 44 193',skin,22)+oval(67,101,12.5,7,skin)+
   line('M58 128h18M58 144h18M58 160h18','#7fa9c9',2.6)+
   line('M52 108Q50 121 41 121Q46 114 46 106Z',ink,3,'#fffdf3')+line('M82 108Q84 121 93 121Q88 114 88 106Z',ink,3,'#fffdf3')+
   blush(41,93,90)+look(67,77,1.05,67,86);
 },
 小兔(){
  const fur='#fffaf0',pink='#ffb3a6';
  const ear=(x,y,r)=>`<g transform="rotate(${r} ${x} ${y})">${ball(x,y,14,46,fur)+oval(x,y+3,6.5,33,pink)}</g>`;
  return shade(142,86)+
   ball(212,158,17,17,'#ffffff')+line('M205 152q6 -5 12 -1','#eadfce',3)+
   ear(126,36,55)+ear(141,59,73)+
   ball(150,164,64,48,fur)+
   line('M150 198C146 150 212 148 208 200',ink,4)+
   ball(168,209,40,12,fur)+line('M137 204v9M146 203v11',ink,2.6)+
   ball(90,206,15,12,fur)+ball(117,208,15,12,fur)+line('M85 207v7M93 207v7M112 209v7M120 209v7',ink,2.4)+
   ball(72,96,46,42,fur)+
   line('M38 106l-17 -4M38 113l-16 4M106 106l14 -3M106 113l14 4',ink,2.2)+
   blush(42,102,101)+look(72,90,1.15,72,106)+oval(72,101.5,4.8,3.4,'#e27f67');
 },
 小猫(){
  const fur='#ffc76b',stripe='#e8964a',cream='#fff1d0',pink='#ffab9b';
  return shade(140,84)+
   tube('M190 200C236 190 232 112 212 72C203 54 185 60 189 77',fur,16)+
   line('M212 72C203 54 185 60 189 77',stripe,16)+
   line('M219 104l15 -5M224 132l15 -2',stripe,6)+
   ball(152,166,54,50,fur)+
   oval(128,176,24,30,cream)+
   line('M176 134q12 5 16 17M176 156q12 4 17 15M170 178q12 2 18 11',stripe,6.5)+
   ball(176,208,26,11,fur)+line('M158 205v8M167 204v9',ink,2.4)+
   tube('M112 166V204',fur,17)+tube('M137 170V206',fur,17)+
   ball(111,209,14,10,fur)+ball(137,211,14,10,fur)+line('M106 209v6M114 209v6M132 211v6M140 211v6',ink,2.4)+
   line('M34 96L29 42L72 70Z',ink,4,fur)+line('M41 82L38 56L60 72Z',pink,2,pink)+
   line('M118 96L123 42L80 70Z',ink,4,fur)+line('M111 82L114 56L92 72Z',pink,2,pink)+
   ball(76,110,50,44,fur)+
   line('M66 70v13M76 68v15M86 70v13',stripe,5.5)+
   oval(76,133,21,13,cream)+
   line('M50 130L15 123M50 135L15 139M102 130L137 123M102 135L137 139',ink,2.2)+
   blush(44,108,128)+look(76,101,1.2,76,133)+line('M71 124H81L76 130Z','#d9705c',2,'#ff9d8a');
 },
 小狗(){
  const fur='#f4bc6c',far='#dfa353',brown='#a46132',cream='#fff4c9';
  return shade(142,88)+
   leg(126,20,178,222,far)+leg(160,20,178,222,far)+
   tube('M204 134Q228 114 222 80',fur,13)+
   line('M235 88q6 8 3 17M208 78q-8 6 -8 15','#c98a3c',3)+
   ball(152,150,62,40,fur)+
   oval(178,133,25,15,brown)+
   leg(98,24,172,222,fur)+leg(184,24,172,222,fur)+
   line('M106 214v6M114 214v6M192 214v6M200 214v6',ink,2.4)+
   line('M46 152Q74 178 102 152','#e94e25',10)+ball(74,174,6.5,6.5,'#ffcf43',2.5)+
   ball(74,118,46,44,fur)+
   oval(94,104,13,14,'#e2a557')+
   line('M40 80C16 78 8 104 18 124C30 130 42 114 44 100Z',ink,4,brown)+
   line('M108 80C132 78 140 104 130 124C118 130 106 114 104 100Z',ink,4,brown)+
   oval(74,141,25,18,cream)+
   line('M69 149Q69 162 74 162Q79 162 79 149Z',ink,2.4,'#ff8f8f')+
   line('M74 136v6',ink,2.5)+
   blush(38,110,128)+look(74,104,1.15,74,142)+
   oval(74,130,9,6.8,ink)+oval(71,128,2.6,1.5,'#ffffff99');
 },
 小鸡(){
  const down='#ffd23e',deep='#f4b21f',orange='#f58a2a';
  const fluff='M78 64Q68 40 57 47M78 64Q80 36 93 41M78 64Q94 48 103 56';
  return shade(140,70)+
   line('M136 204V223l-11 5M136 223l1 8M136 223l11 4M168 204V223l-11 5M168 223l1 8M168 223l11 4',orange,5.5)+
   line('M192 134Q224 128 222 150Q212 146 216 164Q200 160 190 164Z',ink,4,deep)+
   ball(140,152,60,56,down)+
   line('M108 188q24 14 52 4','#ffe680',6)+
   line('M160 142C150 114 172 90 199 76C205 106 195 134 175 149Z',ink,4,deep)+
   line('M178 112l12 -15M175 127l17 -13','#d99511',3.2)+
   line(fluff,ink,10)+line(fluff,down,5.5)+
   ball(78,104,46,44,down)+
   line('M52 80q8 -10 20 -11','#ffe98a',6)+
   blush(46,110,112)+look(78,98,1.2,0,0,false)+
   line('M63 130Q78 119 93 130Q78 147 63 130Z',ink,3.4,orange)+line('M66 130.5Q78 127 90 130.5',ink,2.2);
 },
 // 左上 扁扁的嘴巴 · 右上 翘翘的尾巴 · 左下 小小的脚掌 · 右下 白白的翅膀
 小鸭(){
  const white='#fffaf0',cool='#e6eef8',orange='#ff9b2f';
  const foot=x=>line(`M${x} 200V219`,orange,6)+line(`M${x} 219L${x-22} 226Q${x-14} 231 ${x-6} 228Q${x} 232 ${x+4} 226Z`,ink,3.2,orange);
  return shade(140,82)+foot(112)+foot(172)+
   line('M190 118Q224 100 232 72Q236 96 224 112Q214 128 196 136Z',ink,4,white)+
   line('M100 150Q88 122 82 104',ink,30)+line('M100 150Q88 122 82 104',white,22)+
   ball(144,154,74,52,white)+
   line('M100 186q40 16 84 2','#ffffff',6)+
   line('M128 140Q160 122 206 138Q196 170 156 172Q134 170 128 140Z',ink,4,cool)+
   line('M150 150q20 -6 40 0M146 160q22 -4 38 2','#c9d7ea',3)+
   ball(84,82,40,38,white)+
   line('M60 58q8 -10 22 -12','#ffffff',6)+
   line('M50 92Q20 88 12 98Q16 112 50 108Z',ink,3.6,orange)+line('M16 100Q32 101 48 100',ink,2.2)+
   blush(64,118,98)+look(88,78,1.15,0,0,false);
 },
 // 左上 圆圆的鼻子 · 右上 卷卷的尾巴 · 左下 短短的腿 · 右下 胖胖的身子
 小猪(){
  const pink='#ffbccb',deep='#ff9fb3',hoof='#c9727f';
  const foot=(x,c)=>leg(x,26,176,222,c)+line(`M${x+2} 214H${x+24}`,hoof,4);
  return shade(146,92)+
   foot(110,deep)+foot(190,deep)+
   line('M216 120q20 -2 16 -18q-4 -12 -14 -4q-6 8 4 12',ink,9)+line('M216 120q20 -2 16 -18q-4 -12 -14 -4q-6 8 4 12',deep,4)+
   ball(150,146,74,56,pink)+
   line('M110 116q30 -22 80 -14','#ffd7e0',7)+
   foot(86,pink)+foot(164,pink)+
   line('M50 66L40 34L76 52Z',ink,4,deep)+line('M96 58L112 30L118 66Z',ink,4,deep)+
   ball(76,98,46,42,pink)+
   blush(56,110,112)+look(84,90,1.1,46,132)+
   ball(34,108,17,14,deep)+oval(28,108,3,4.4,ink)+oval(40,108,3,4.4,ink);
 }
};
const creature=name=>svg(draw[name](),'0 0 240 240');

/* ---------- 大叶子：尖朝外，叶柄朝舞台中心。q 是象限 0 左上 1 右上 2 左下 3 右下 ---------- */
const leafArt=q=>{
 const [c,v]=[['#63bd62','#3f9450'],['#84cf63','#56a94f'],['#79c95f','#4ea04f'],['#55b266','#388a4f']][q];
 return svg(group(`rotate(${[0,90,270,180][q]} 50 50)`,
  line('M-10 -10C30 -15 84 -14 99 1C114 18 111 70 109 86Q109 109 86 109C70 111 18 114 1 99C-14 84 -15 30 -10 -10Z','#2f7a48',3.5,c)+
  line('M-1 -1L98 98',v,5)+line('M26 26L31 5M26 26L5 31M50 50L59 19M50 50L19 59M74 74L89 43M74 74L43 89',v,3.5)+
  line('M12 -4Q48 -7 82 -1','#ffffff59',4)));
};
// 还没掀够两片叶子时，卡片上先是问号。
const qmark=svg('<text x="50" y="74" text-anchor="middle" font-size="68" font-weight="900" fill="#a9cf86">？</text>');

/* ---------- 一起玩：乐心指一指大人的鼻子（坐着就能玩） ---------- */
function touching(){
 const skin='#ffdcbd',baby='#ffe6cf',hair='#6b4433';
 return svg(
  ball(154,146,56,30,'#7cc4e8')+ball(60,150,38,26,'#ffb84d')+
  ball(154,60,42,42,hair)+ball(191,78,7,9,skin,3)+ball(154,74,36,36,skin)+
  line('M119 68C124 40 176 34 190 64C170 52 140 54 119 68Z',hair,3,hair)+
  blush(128,180,86)+look(154,68,1.05,154,91)+oval(157,80,4.5,3.5,'#f0a184')+
  ball(60,92,31,30,baby)+line('M60 62q-5 -13 -14 -8M60 62q7 -13 14 -6',ink,3.4)+
  blush(40,80,102)+line('M43 92q5.5 5 11 0M66 92q5.5 5 11 0',ink,2.8)+line('M54 104Q60 110 66 104',ink,2.5)+
  tube('M84 122Q118 124 140 90',baby,11)+ball(144,84,8,8,baby,3)+
  line('M127 64l-7 -8M139 58v-11M151 62l6 -9','#ffb335',3.5),'0 0 220 160');
}

/* ---------- 背景：森林里的一小块空地 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function tree(x,y,s,c){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-121','#986238',21)+line('M0 -49L-39 -89M0 -88L30 -111','#986238',11)+
 line('M-23 -76C-120 -72 -102 -174 -70 -189C-66 -289 46 -289 53 -206C125 -196 92 -94 46 -99Q25 -69 -23 -76Z',c,2,c)+
 line('M-8 -79V-167M-8 -126L-42 -158M-8 -105L32 -147','#3d8355',7)+
 oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
// 一丛大叶子，和遮住动物的叶子是一家。
function frond(x,y,s,c,d){
 return group(`translate(${x} ${y}) scale(${s})`,[-72,-36,0,36,72].map((a,i)=>group(`rotate(${a})`,
  line('M0 0C-25 -40 -16 -100 0 -122C16 -100 25 -40 0 0Z',i%2?c:d,2,i%2?c:d)+line('M0 -10V-100','#ffffff40',3))).join(''));
}
function jungle(){
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a5e6f3"/><stop offset=".63" stop-color="#f2fddc"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#sky)"/>
 ${group('translate(150 96) scale(1.6)',cloud)}
 ${group('translate(820 150) scale(1.7)',cloud)}
 ${group('translate(420 210) scale(.86)',cloud)}
 <path d="M0 342Q145 228 339 306T670 305T1000 316T1200 291V600H0Z" fill="#9bdcb0"/>
 <path d="M0 351Q167 288 418 384T952 335T1200 336V600H0Z" fill="#7fcf8d"/>
 ${tree(30,404,1.3,'#3f9c63')}${tree(1180,410,1.3,'#419e66')}${tree(160,420,.86,'#5cb568')}${tree(1062,414,.8,'#66b862')}
 ${frond(96,462,1.02,'#58b060','#479d58')}${frond(1112,462,1,'#62b85e','#4aa159')}${frond(282,452,.62,'#7cc765','#62b45e')}${frond(934,452,.66,'#74c263','#58ad5c')}
 <path d="M0 447Q339 409 649 440T1200 430V600H0Z" fill="#bfe57f"/>
`,'0 0 1200 600','preserveAspectRatio="none"')
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function daisies(){
 return svg([[-13,12,.66],[23,19,.54],[2,-8,1]].map(([x,y,s],i)=>
 group(`translate(${x} ${y}) scale(${s})`,line('M0 2V25','#579b47',3)+group('rotate(-44 -6 18)',oval(-6,18,4,9,'#70ad44'))+flower(0,0,1,i?'white':'#ffc03d',i?'#ffad20':'#fe8731'))).join(''),'-30 -26 69 66');
}
