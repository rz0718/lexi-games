const ink='#50302a',water='#86d4f2';
// 带描边的椭圆。
const blob=(x,y,w,h,c,s=ink,sw=3.5)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;

/* ---------- 木瓜：有脸，掉进水里以后会笑 ---------- */
const papayaShape='M50 15C33 15 24 37 21 57C18 80 33 95 50 95C67 95 82 80 79 57C76 37 67 15 50 15Z';
function papaya(mood){
 return line('M50 16V5','#6a8d3a',6)+
 line(papayaShape,'none',0,'#ffb13d')+
 line('M50 19C41 19 35 29 32 39Q50 31 68 39C65 29 59 19 50 19Z','none',0,'#c5d657')+
 line('M27 76Q38 91 56 91','#f59a27',5)+
 line(papayaShape,ink,3.5)+
 line('M31 60Q31 46 37 38','#ffe196',5)+
 group('rotate(-24 59 12)',oval(59,12,10,4.5,'#5aaa48'))+
 (mood===undefined?faces(50,62,.62,ink):face(50,62,.62,ink,mood));
}
// 浮在水面上的木瓜：水线以下剪掉，前面压一道白色的水纹。
const floater=svg(`<clipPath id="waterline"><path d="M0 0H100V64Q88 57 75 64T50 64T25 64T0 64Z"/></clipPath>
 ${oval(50,66,45,10,'#6cc6ea')}
 <g clip-path="url(#waterline)">${group('rotate(-13 50 60) translate(9 -12) scale(.82)',papaya('joy'))}</g>
 ${line('M7 67Q16 60 25 66T50 66T75 66T93 67','#fff',4)}`);
// 水花：一圈水纹，三道往上蹿的水柱，几颗水珠。
const splashArt=svg(`<ellipse cx="65" cy="80" rx="55" ry="12" fill="none" stroke="#fff" stroke-width="5"/>
 <ellipse cx="65" cy="80" rx="34" ry="7" fill="#b9ebfc"/>
 ${line('M43 76Q33 46 21 36M65 74V20M87 76Q97 46 109 36','#e9f9ff',11)}
 ${line('M43 76Q33 46 21 36M65 74V20M87 76Q97 46 109 36','#fff',4)}
 ${oval(12,24,5,6,'#e9f9ff')+oval(65,8,5,6,'#e9f9ff')+oval(118,24,5,6,'#e9f9ff')+oval(40,26,4,5,'#fff')+oval(91,22,4,5,'#fff')}`,'0 0 130 100');
const drip=svg('<path fill="currentColor" d="M50 6Q84 52 84 66A34 34 0 0 1 16 66Q16 52 50 6Z"/>');

/* ---------- 小兔：正面站着，围着红围巾；耳朵和手臂单独成组，好让它们动 ---------- */
function rabbit(){
 const fur='#fffdf3',red='#ff6a3d',dark='#a3402a';
 return svg(`
 <g class="ear l">${line('M54 72C30 26 42 3 56 5C70 7 76 42 72 70Z',ink,3.5,fur)}${line('M59 58Q51 32 56 19','#ffab9b',9)}</g>
 <g class="ear r">${line('M96 72C120 26 108 3 94 5C80 7 74 42 78 70Z',ink,3.5,fur)}${line('M91 58Q99 32 94 19','#ffab9b',9)}</g>
 ${blob(55,171,16,7.5,fur)}${blob(95,171,16,7.5,fur)}
 ${line('M49 114C36 140 38 172 75 172C112 172 114 140 101 114Z',ink,3.5,'#fff8e6')}
 ${oval(75,151,19,16,'#fffef8')}
 ${line('M45 112Q75 128 105 112L108 125Q75 143 42 125Z',dark,3.5,red)}
 ${line('M58 131L50 154L63 151L68 135Z',dark,3.5,red)}
 <g class="arm l">${line('M47 127C31 132 28 151 39 155C49 156 55 142 55 132Z',ink,3.5,fur)}</g>
 <g class="arm r">${line('M103 127C119 132 122 151 111 155C101 156 95 142 95 132Z',ink,3.5,fur)}</g>
 ${line('M28 92C28 60 122 60 122 92C122 126 28 126 28 92Z',ink,3.5,fur)}
 ${faces(75,90,1.15,ink)}${oval(75,92.5,4,2.6,'#e27f67')}`,'0 0 150 180');
}
// 小兔躲的草丛：尖尖的草叶，下半截是实心的，能把蹲下去的小兔整个挡住。
const clump=svg(`
 ${line('M-4 64L6 26L16 42L27 8L38 40L50 16L61 42L73 4L85 40L97 14L108 42L121 6L133 40L145 18L156 42L168 10L178 40L189 24L199 64Z','#3d8a4c',3.5,'#58ad56')}
 ${line('M12 64L19 44L29 56L40 34L52 56L64 38L75 57L88 32L100 56L112 40L124 57L136 34L148 56L160 42L171 57L182 46L190 64Z','none',0,'#7cc662')}
 ${flower(154,34,.42,'#fff','#ffbb39')+flower(30,40,.36,'#ffc7d6','#ffcf43')}`,'0 0 195 62');

/* ---------- 湖和木瓜树（舞台坐标 500×400；湖面左右一直伸到屏幕外） ---------- */
const frondBlade='M0 -46C-12 -56 -34 -50 -45 -62C-36 -68 -32 -74 -36 -90C-24 -88 -16 -94 -13 -110C-5 -103 5 -103 13 -110C16 -94 24 -88 36 -90C32 -74 36 -68 45 -62C34 -50 12 -56 0 -46Z';
const frond=(deg,s,c)=>group(`translate(250 70) rotate(${deg}) scale(${s})`,
 line('M0 0V-50','#4f9a4a',6)+line(frondBlade,'#2f7d4c',3,c)+line('M0 -50V-98M0 -64L-27 -68M0 -64L27 -68M0 -76L-21 -87M0 -76L21 -87','#2f7d4c',2.5));
const reed=(x,y,h)=>line(`M${x} ${y}V${y-h}`,'#4f9a4a',4)+`<rect x="${x-5}" y="${y-h-20}" width="10" height="26" rx="5" fill="#8a5a36"/>`+line(`M${x} ${y}q10 -22 16 -26`,'#6bb85a',4);
const lily=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M-22 0A22 8 0 1 0 0 -8L-3 0Z','#3d8a4c',2.5,'#63bb68')+flower(10,-5,.5,'#ffb7c8','#ffd24a'));
function land(){
 return svg(`
 <path d="M-1500 258H0Q125 249 250 256T500 256H2000V350H500Q375 359 250 352T0 353H-1500Z" fill="${water}" stroke="#f7e9b5" stroke-width="9"/>
 <path d="M-1500 262H0Q125 253 250 260T500 260H2000V271H500Q375 266 250 272T0 270H-1500Z" fill="#aee6f9"/>
 ${oval(250,272,52,8,'#6cc6ea')}
 <g opacity=".8">${line('M16 302h26M468 300h24M-130 312h50M-330 292h60M560 322h60M720 292h40M930 312h70M-640 322h60M1180 300h50','#fff',4)}</g>
 ${lily(474,334,1)+lily(-150,318,1.1)+lily(640,306,1.2)+lily(-560,300,1)+lily(1010,330,1.1)}
 ${reed(486,262,44)+reed(14,262,40)+reed(-240,262,46)+reed(770,262,42)}
 ${line('M238 264Q244 170 244 72H256Q256 170 262 264Z',ink,3.5,'#d7b98c')}
 ${line('M241 236h18M242 208h16M243 180h14M244 152h12M244 124h12','#ab8658',3)}
 ${line('M220 266l8 -15l7 12l8 -17l8 17l7 -12l10 15','#4f9a4a',5)}
 ${frond(-122,1.18,'#4aa862')+frond(122,1.18,'#4aa862')+frond(-52,1,'#4aa862')+frond(52,1,'#4aa862')}
 ${line('M250 70Q170 46 100 73M250 70Q330 46 400 73M250 70V74','#6a8d3a',6)}
 ${frond(-86,1.28,'#66bf6c')+frond(86,1.28,'#66bf6c')+frond(-22,.84,'#66bf6c')+frond(22,.84,'#66bf6c')}
 ${blob(250,70,13,11,'#4f9a4a','#2f7d4c',3)}
 ${line('M338 392V374M432 388V372','#579b47',3)+flower(338,372,.5,'#fff','#ffbb39')+flower(432,370,.42,'#ffc7d6','#ffcf43')}`,'0 0 500 400');
}

/* ---------- 远景：天、云、山坡、树（和龟兔赛跑是同一片草地） ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function tree(x,y,s,c){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-121','#986238',21)+line('M0 -49L-39 -89M0 -88L30 -111','#986238',11)+
 line('M-23 -76C-120 -72 -102 -174 -70 -189C-66 -289 46 -289 53 -206C125 -196 92 -94 46 -99Q25 -69 -23 -76Z',c,2,c)+
 line('M-8 -79V-167M-8 -126L-42 -158M-8 -105L32 -147','#3d8355',7)+
 oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
function lakeside(){
 const near=Array.from({length:25},(_,i)=>group(`translate(${i*52} 433)`,oval(0,0,50,26+(i*37)%41,i%3?'#6ab668':'#8ccb68'))).join('');
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset=".63" stop-color="#effddf"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#sky)"/>
 ${group('translate(96 96) scale(1.6)',cloud)}
 ${group('translate(850 138) scale(1.7)',cloud)}
 ${group('translate(430 214) scale(.86)',cloud)}
 <path d="M0 330Q190 232 420 312T760 296T1040 318T1200 286V600H0Z" fill="#88d2a2"/>
 <path d="M0 340Q200 290 430 372T940 330T1200 334V600H0Z" fill="#b1df72"/>
 ${tree(18,402,1.2,'#47a469')}${tree(128,416,.8,'#62bc69')}${tree(1088,408,.78,'#70ba5e')}${tree(1192,410,1.22,'#419e66')}
 ${near}
 <path d="M0 447Q339 404 649 438T1200 428V600H0Z" fill="#c2e77c"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function daisies(){
 return svg([[-13,12,.66],[23,19,.54],[2,-8,1]].map(([x,y,s],i)=>
 group(`translate(${x} ${y}) scale(${s})`,line('M0 2V25','#579b47',3)+group('rotate(-44 -6 18)',oval(-6,18,4,9,'#70ad44'))+flower(0,0,1,i?'white':'#ffc03d',i?'#ffad20':'#fe8731'))).join(''),'-30 -26 69 66');
}

/* ---------- 「是谁咕咚？」的两张图，和放下屏幕时的水盆 ---------- */
const art={
 木瓜:oval(50,96,26,3.5,'#8a6a3a33')+papaya(false),
 小鸟:oval(50,95,27,3.5,'#8a6a3a33')+
  line('M73 62L93 52L89 70Z',ink,3.5,'#4aa6dd')+
  line('M50 29Q45 15 38 18M50 29Q55 13 63 16','#4aa6dd',6)+
  blob(50,57,31,28,'#74c6f0')+oval(50,67,18,15,'#eefaff')+
  line('M22 52Q10 64 24 76Q34 70 32 56Z',ink,3.5,'#4aa6dd')+
  line('M41 84v8l-6 1M41 92l6 1M59 84v8l-6 1M59 92l6 1','#e2742b',3.5)+
  face(50,50,.86)+line('M43 55H57L50 66Z','#c85f22',2.5,'#ffa23a'),
 石头:oval(50,91,38,4.5,'#8a6a3a33')+
  line('M13 72C9 50 25 31 47 28C71 24 92 43 88 67C86 84 70 89 50 89C30 89 15 87 13 72Z',ink,3.5,'#bcc3cb')+
  line('M27 53Q31 41 43 38','#e6eaee',6)+oval(72,46,5,3.5,'#a3abb5')+oval(28,74,4,3,'#a3abb5')+oval(64,80,5,3,'#a3abb5')+
  face(50,62,.8)
};
const picture=name=>svg(art[name]);
// 一起拍拍腿：两只手拍在膝盖上，旁边几道「啪」的小线
const palm=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">${[-9,-3,3,9].map((fx,i)=>blob(fx,-13+Math.abs(fx)/3,3.6,7.5,'#ffd9bd',ink,3)).join('')+blob(-16,1,4,7,'#ffd9bd',ink,3)+blob(0,0,14,11,'#ffd9bd',ink,3.5)}</g>`;
const patting=svg(`
 ${line('M6 96Q8 60 36 58H84Q112 60 114 96Z',ink,3.5,'#7fb6e8')}${line('M60 60V96',ink,3)}
 ${palm(34,46,-14)}${palm(86,46,14)}
 ${line('M12 40l-7 -5M14 30l-6 -9M108 40l7 -5M106 30l6 -9','#e94e25',4)}`,'0 0 120 100');
const basin=svg(`
 ${line('M60 30v9','#9bdcf7',5)+line('M44 34l-5 -7M76 34l5 -7','#9bdcf7',4)}
 ${blob(60,16,11,11,'#ffd23f')}${line('M54 13q3 -4 7 -4','#fff3b5',3)}
 ${line('M10 50H110L99 86Q97 94 87 94H33Q23 94 21 86Z',ink,3.5,'#ff8f6b')}
 ${blob(60,50,50,10,'#9bdcf7')}
 <ellipse cx="60" cy="50" rx="24" ry="4.5" fill="none" stroke="#fff" stroke-width="3"/>
 ${line('M26 66q2 12 8 18','#ffc4ae',5)}`,'0 0 120 100');
