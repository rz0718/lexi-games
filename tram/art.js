// 坐小火车的画：小火车（240×150，车头朝右）、三个小动物（各 200×200，脸朝左，对着小火车）。
// 小动物的影子就是它自己的画涂成黑色（scene.css 的 .shadow），所以轮廓要一眼认得出：
// 大象的长鼻子和大耳朵，长颈鹿的长脖子和小角，红毛猩猩挂在树枝上的长胳膊。
const ink='#40342c',soft='#40342c24';
const disc=(x,y,r,c,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
const egg=(x,y,rx,ry,c,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
const rr=(x,y,w,h,r,c,sw=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="${sw}"/>`;
// 有描边的粗线：鼻子、脖子、胳膊、树枝。粗的深色线上再压一条细的彩色线。
const limb=(d,c,w=13)=>line(d,ink,w+7)+line(d,c,w);
// 会动的那一段（鼻子、脖子、胳膊）：打招呼时绕着 (x,y) 转一转，见 scene.css 的 .wave。
const swing=(x,y,body)=>`<g class="wave" style="transform-origin:${x}px ${y}px">${body}</g>`;
// 侧脸只有一只眼睛，共用的 face() 放不上去。三种表情都画上，由 play.js 的 mood() 换着显示。
function eye(x,y,r=4.6){
 return `<g class="f-idle"><g class="eye">${oval(x,y,r*.86,r,ink)}${oval(x-1.3,y-1.5,r*.3,r*.36,'#fff')}</g></g>`+
  `<g class="f-joy">${line(`M${x-r} ${y+2.5}q${r} ${-r*1.7} ${r*2} 0`,ink,3.2)}</g>`+
  `<g class="f-wow">${oval(x,y,r,r*1.18,ink)}${oval(x-1.3,y-1.7,r*.32,r*.38,'#fff')}</g>`;
}

/* ---------- 大象：圆圆的大身子，大耳朵，长鼻子垂下来，鼻尖往前卷 ---------- */
const grey='#b9c4d2',greyD='#9eabbc',greyL='#d6dde7';
function elephant(){
 const nails=x=>line(`M${x+5} 184q3 -5 6 0M${x+14} 184q3 -5 6 0`,greyL,3);
 return oval(120,190,76,6,soft)+
 rr(96,134,27,53,12,greyD)+rr(156,134,27,53,12,greyD)+
 limb('M184 96Q197 108 192 130',grey,5)+oval(192,134,4.5,6.5,ink)+
 egg(128,108,60,44,grey)+
 rr(74,136,29,52,13,grey)+rr(136,136,29,52,13,grey)+nails(74)+nails(136)+
 oval(128,108,58,42,grey)+
 disc(72,82,37,grey)+
 swing(48,94,limb('M48 94Q26 116 30 143Q33 158 18 154',grey,14)+line('M31 116q7 2 12 -1M30 132q7 3 13 0','#9eabbc',2.6))+
 oval(72,82,35,35,grey)+
 line('M57 107Q52 119 41 119',ink,9)+line('M57 107Q52 119 41 119','#fffdf2',4.5)+
 egg(99,73,23,35,greyL)+line('M92 54Q84 74 92 96','#b9c4d2',3.5)+
 eye(58,76,5)+oval(52,92,7,4.5,'#ff9482')+line('M62 104q6 4 11 -1',ink,2.8);
}

/* ---------- 长颈鹿：长长的脖子，头上两只小角，身上一块一块的斑 ---------- */
const gold='#ffd668',goldD='#f0bf50',patch='#d98f3a',brown='#b0652a';
function giraffe(){
 const spot=(x,y,a,b)=>oval(x,y,a,b,patch);
 const neck='M118 128L72 50',mane='M124 122L80 48';
 const head=group('rotate(-18 64 40)',
  line('M76 34Q90 22 96 31Q89 41 78 41Z',ink,3,gold)+
  limb('M60 27L58 12',gold,4)+limb('M71 29L73 14',gold,4)+disc(58,10,5,brown,3)+disc(73,12,5,brown,3)+
  egg(58,39,25,15,gold)+egg(40,43,13,10,'#fff0c2',3.5)+
  oval(33,41,1.7,2.3,ink)+line('M34 49q6 4 12 0',ink,2.6)+oval(54,48,6,3.6,'#ff9482')+eye(62,36,4.2));
 return oval(130,192,58,5,soft)+
 rr(114,136,12,52,6,goldD,3.5)+rr(138,136,12,52,6,goldD,3.5)+
 line('M166 116Q180 124 176 144',ink,8)+line('M166 116Q180 124 176 144',gold,3.5)+oval(176,149,5,7.5,brown)+
 egg(132,126,38,24,gold)+
 swing(118,128,limb(mane,brown,20)+limb(neck,gold,20)+spot(106,108,5.5,6.5)+spot(95,90,5.5,6.5)+spot(85,72,5,6)+head)+
 rr(100,136,12,52,6,gold,3.5)+rr(152,136,12,52,6,gold,3.5)+
 oval(132,126,36,22,gold)+
 [100,152].map(x=>rr(x,181,12,9,3.5,brown,3)).join('')+[114,138].map(x=>rr(x,181,12,9,3.5,'#96531f',3)).join('')+
 spot(120,118,8,6.5)+spot(142,114,9,6.5)+spot(156,130,7.5,6.5)+spot(134,134,8,5.5)+spot(110,134,5.5,5);
}

/* ---------- 红毛猩猩：橘红色的长毛，两只长胳膊抓着树枝，挂在树上 ---------- */
const fur='#ea7a30',furL='#f6a35c',skin='#ffd6a8',wood='#a06f46',leaf='#6fbd57';
function orangutan(){
 const blade=(x,y,r)=>group(`rotate(${r} ${x} ${y})`,line(`M${x} ${y}q9 -13 20 -5q-7 11 -20 5Z`,ink,2.6,leaf));
 const trunk='M186 196Q178 112 188 26';
 return oval(96,192,46,5,soft)+
 limb(trunk,wood,23)+line('M182 150q6 -10 2 -22M190 96q-6 -10 -1 -24','#86583440',3)+
 limb('M188 34Q112 14 12 30',wood,10)+
 blade(30,22,-12)+blade(150,16,8)+blade(92,15,-30)+
 disc(184,16,15,leaf,3.5)+disc(166,12,11,leaf,3.5)+oval(178,13,12,9,leaf)+
 limb('M74 106Q44 74 52 32',fur,13)+disc(52,27,8.5,skin,3.5)+
 swing(110,104,limb('M110 106Q142 74 134 30',fur,13)+disc(134,25,8.5,skin,3.5))+
 limb('M78 152Q61 164 70 180',fur,12)+limb('M106 152Q123 164 114 180',fur,12)+
 egg(68,183,9,6,skin,3.5)+egg(116,183,9,6,skin,3.5)+
 egg(92,128,30,34,fur)+oval(92,136,17,20,furL)+line('M82 124q10 5 20 0',fur,3)+
 line('M78 66Q80 48 88 60Q91 44 97 60Q104 48 106 66Z',ink,3.5,fur)+
 disc(92,86,27,fur)+
 `<path d="M92 68Q103 62 110 72Q116 84 110 96Q104 108 92 108Q80 108 74 96Q68 84 74 72Q81 62 92 68Z" fill="${skin}"/>`+
 faces(92,86,.62,ink);
}
const ART={elephant,giraffe,orangutan};
const animalArt=kind=>svg(ART[kind](),'0 0 200 200');

/* ---------- 小火车：敞开的观光车，珊瑚色的顶棚，青绿色的车身，车上坐着大人和乐心 ---------- */
const teal='#3bb8a8',tealD='#2a9a8c',coral='#ff7d5e',cream='#fffef4';
// 轮到谁：大脸是大人，小脸是乐心。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};
function tramArt(sleep){
 const wheel=x=>`<g class="wheel">${disc(x,126,15,'#56505e')}${line(`M${x-8} 126H${x+8}M${x} 118V134`,cream,3)}${oval(x,126,4.2,4.2,'#ffd95a')}</g>`;
 const posts='M30 38V84M88 38V84M146 38V84M196 38L210 84';
 return svg(
 oval(120,143,106,6,soft)+
 line(posts,ink,9)+line(posts,cream,4)+
 group('translate(38 42) scale(.4)',grown)+group('translate(100 50) scale(.32)',baby)+
 rr(12,80,216,44,16,teal)+
 line('M26 94H172',tealD,4)+line('M24 108H176','#ffe27a',6)+
 (sleep?face(203,99,.64,ink,true):faces(203,99,.64,ink))+
 disc(228,110,5,'#ffe27a',3)+
 rr(6,16,212,23,11.5,coral)+line('M20 25H204','#ffab93',4)+
 line('M14 39'+'q8 11 16 0'.repeat(12)+'Z',ink,3,cream)+
 line('M40 16V10',ink,4)+disc(40,8,6,'#ffd95a',3.5)+
 wheel(52)+wheel(122)+wheel(192)+
 (sleep?'<g class="zz" fill="#fffef4" stroke="#40342c" stroke-width="2" paint-order="stroke" font-weight="900"><text x="214" y="72" font-size="32">Z</text><text x="234" y="44" font-size="23">z</text></g>':''),'0 0 240 150');
}
// 数一数猜到了几个：猜到的那一格里是小动物，没猜到的是浅色的圆。
const stamp=(kind,done,bloom)=>svg(done?disc(50,50,45,cream,5)+group('translate(15 16) scale(.35)',ART[kind]()):
 '<circle cx="50" cy="50" r="45" fill="#fffef4a8"/>','0 0 100 100',bloom?'class="bloom"':'');
// 放下屏幕：乐心坐在大人腿上，颠一颠，像坐小火车。
const lapArt=svg(
 line('M6 40h12M2 54h14M8 68h10','#ffb52e',4)+
 group('translate(22 0) scale(.62)',grown)+group('translate(58 26) scale(.5)',baby)+
 rr(22,68,90,16,8,teal,3.5)+line('M32 76H102','#ffe27a',4)+
 disc(42,88,8,'#56505e',3.5)+disc(92,88,8,'#56505e',3.5)+oval(42,88,2.4,2.4,'#ffd95a')+oval(92,88,2.4,2.4,'#ffd95a'),'0 0 122 98');

/* ---------- 远景：蓝天、小山、一排圆圆的树。近处的树篱和小路跟着舞台走（scene.css） ---------- */
// 太阳单独画：远景会跟着屏幕拉长压扁，太阳要一直是圆的。
const sunArt=svg(Array.from({length:12},(_,i)=>group(`rotate(${i*30} 60 60)`,line('M60 14V5','#ffc23d',6))).join('')+oval(60,60,33,33,'#ffd95a'),'0 0 120 120');
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function backdrop(){
 const tree=(x,y,s,c)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0V-36','#a9794e',9)+oval(0,-56,27,31,c)+oval(-9,-66,8,9,'#ffffff38'));
 return svg(`<defs><linearGradient id="day" x2="0" y2="1"><stop stop-color="#a9def5"/><stop offset=".6" stop-color="#eef7d6"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#day)"/>
 ${group('translate(470 84) scale(1.4)',cloud)}${group('translate(820 150) scale(1.25)',cloud)}${group('translate(620 214) scale(.8)',cloud)}
 <path d="M0 338Q180 258 380 320T760 298T1200 328V600H0Z" fill="#bfe3a2"/>
 ${tree(90,392,1.05,'#86c873')}${tree(310,372,.8,'#96d184')}${tree(520,388,1,'#86c873')}${tree(760,370,.85,'#96d184')}${tree(980,386,1.05,'#86c873')}${tree(1150,372,.8,'#96d184')}
 <path d="M0 384Q260 348 520 378T1000 362T1200 372V600H0Z" fill="#cfe6a1"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
// 路边的树篱，一块 240×60，横着铺满。开车的时候它往后退。
const hedgeTile=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60" preserveAspectRatio="none"><path d="M-6 62Q-8 30 16 30Q22 8 50 14Q70 0 92 16Q120 10 124 34Q146 22 164 34Q172 14 196 18Q222 12 228 34Q250 30 246 62Z" fill="#7cc26a" stroke="#4f9a4a" stroke-width="3.5" stroke-linejoin="round"/><path d="M30 34q10 -10 22 -4M150 40q10 -9 20 -3" fill="none" stroke="#a5dc8c" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="34" r="4" fill="#fffef4"/><circle cx="198" cy="36" r="4" fill="#ffd95a"/><circle cx="112" cy="44" r="3.5" fill="#ff9ecb"/></svg>`;
