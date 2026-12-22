const ink='#50302a',skin='#ffd9b5';
// 带描边的形状、圆、和「粗线条」手脚（先画深色粗线，再叠一条细一点的彩色线）
const shape=(d,fill,w=4,c=ink)=>line(d,c,w,fill);
const ball=(x,y,rx,ry,fill,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
const limb=(d,c,w)=>line(d,ink,w+7)+line(d,c,w);
const shade=(x,y,w)=>oval(x,y,w,7,'#5b3a1f38');

// 大萝卜：平时埋在土里只露叶子，拔出来才看见脸。sleep 是告别时的睡脸。
function turnip(sleep=false){
 return svg(`<g class="leaves">
 ${shape('M54 66Q12 68 2 40Q34 34 58 60Z','#4fae58')}${shape('M66 66Q108 68 118 40Q86 34 62 60Z','#4fae58')}
 ${shape('M57 64Q22 50 15 12Q46 20 61 58Z','#6cc76a')}${shape('M63 64Q98 50 105 12Q74 20 59 58Z','#6cc76a')}
 ${shape('M60 66Q42 32 60 2Q78 32 60 66Z','#86d672')}
 ${line('M60 58V16M50 54Q34 40 24 24M70 54Q86 40 96 24M44 58Q28 54 16 46M76 58Q92 54 104 46','#3d8f4a',2.6)}</g>
 ${shape('M60 56C26 52 8 78 12 104C16 134 46 146 58 164Q60 168 62 164C74 146 104 134 108 104C112 78 94 52 60 56Z','#fffaf0',0)}
 <path d="M60 56C26 52 8 78 12 104Q60 78 108 104C112 78 94 52 60 56Z" fill="#f0608a"/>
 <path d="M12 104Q60 78 108 104Q60 92 12 104Z" fill="#f9a3ba"/>
 ${shape('M60 56C26 52 8 78 12 104C16 134 46 146 58 164Q60 168 62 164C74 146 104 134 108 104C112 78 94 52 60 56Z','none')}
 ${line('M27 80Q32 68 45 65','#ffb1c5',6)}${line('M84 134h9M27 128h7M70 148h6','#e7d3b8',3)}
 ${sleep?face(60,108,1.1,ink,true)+'<g class="zz" fill="#325d81" font-weight="900"><text x="97" y="62" font-size="25">Z</text><text x="106" y="40" font-size="17">z</text></g>':faces(60,108,1.1,ink)}`,'0 0 120 170');
}
// 四个拔萝卜的：都朝右站，两只手向前伸，好抱住前面那一个。.legs 在坐倒时转到前面。
function oldMan(){
 return svg(`${shade(74,212,54)}
 <g class="legs">${limb('M58 158V194','#4d6fa8',16)}${limb('M86 158V194','#4d6fa8',16)}${ball(64,203,16,8.5,'#8a5530')}${ball(92,203,16,8.5,'#8a5530')}</g>
 ${limb('M84 106Q114 102 140 108','#5ba3d6',14)}${ball(144,108,8.5,8.5,skin,3.5)}
 ${shape('M44 106Q40 88 72 86Q104 88 100 106L106 160Q72 172 38 160Z','#6db3e0')}
 ${line('M72 92V164','#4a8fc0',3)}${oval(72,112,3.4,3.4,'#fff3c4')}${oval(72,130,3.4,3.4,'#fff3c4')}${oval(72,148,3.4,3.4,'#fff3c4')}
 ${limb('M60 114Q100 132 138 124','#6db3e0',14)}${ball(143,124,9,9,skin,3.5)}
 ${ball(39,60,7,9,skin,3.5)}${ball(105,60,7,9,skin,3.5)}${ball(72,58,34,32,skin)}
 ${shape('M39 64Q42 106 72 108Q102 106 105 64Q92 82 72 82Q52 82 39 64Z','#fffdf6',3.5)}
 ${line('M58 96q4 5 8 0M78 96q4 5 8 0','#d9d2c2',2.5)}
 ${ball(72,35,52,11,'#f2c45c')}${shape('M44 33Q45 3 72 3Q99 3 100 33Q72 42 44 33Z','#f9d97a')}
 ${line('M46 27Q72 36 98 27','#e9573e',7)}${line('M60 9Q58 14 58 19M84 9Q86 14 86 19M72 7V17','#e2b04a',2.6)}
 ${faces(72,57,1,ink)}`,'0 0 160 220');
}
function oldLady(){
 return svg(`${shade(70,192,50)}
 <g class="legs">${limb('M56 156V180',skin,11)}${limb('M80 156V180',skin,11)}${ball(61,187,14,7.5,'#c2506a')}${ball(85,187,14,7.5,'#c2506a')}</g>
 ${limb('M80 98Q106 96 128 102','#ee7592',13)}${ball(132,102,8,8,skin,3.5)}
 ${shape('M42 98Q40 80 68 78Q96 80 94 98L108 160Q68 174 28 160Z','#f58aa0')}
 ${[[38,150],[100,148],[92,120],[45,122],[99,163],[36,163]].map(([x,y])=>oval(x,y,3.4,3.4,'#ffd5dd')).join('')}
 ${shape('M51 104H85L92 160Q68 168 44 160Z','#fffdf3',3.5)}${line('M58 132H78V146Q68 150 58 146Z','#f0b9c4',2.6)}
 ${limb('M56 104Q94 122 126 116','#f58aa0',13)}${ball(131,116,8.5,8.5,skin,3.5)}
 ${ball(68,15,14,12,'#e6e3ee')}${line('M56 9L80 21','#e9573e',4)}
 ${ball(37,56,6.5,8.5,skin,3.5)}${ball(99,56,6.5,8.5,skin,3.5)}${ball(68,54,32,30,skin)}
 ${shape('M36 52Q33 21 68 21Q103 21 100 52Q93 35 68 36Q43 35 36 52Z','#e6e3ee',3.5)}${line('M56 28Q60 25 66 25M76 26Q82 27 86 31','#fbfaff',3)}
 ${faces(68,57,1,ink)}
 <g fill="none" stroke="${ink}" stroke-width="2.4"><circle cx="51" cy="56" r="10"/><circle cx="85" cy="56" r="10"/><path d="M61 55q7 -4 14 0"/></g>`,'0 0 150 200');
}
function puppy(){
 const fur='#f4bc6c',dark='#a46132',cream='#fff4c9';
 return svg(`${shade(68,143,46)}
 <g class="tail">${shape('M34 120Q8 116 10 90Q24 100 40 104Z',fur)}</g>
 ${limb('M78 92Q104 94 124 90',fur,12)}${ball(128,90,8,7.5,cream,3.5)}
 ${ball(52,136,16,9,fur)}${ball(84,136,16,9,fur)}
 ${shape('M40 84Q32 132 66 134Q98 134 92 86Q66 72 40 84Z',fur)}${oval(66,112,15,17,cream)}
 ${limb('M68 102Q100 114 124 106',fur,12)}${ball(128,106,8.5,8,cream,3.5)}
 ${group('rotate(14 30 46)',ball(30,46,12,24,dark))}${group('rotate(-14 102 46)',ball(102,46,12,24,dark))}
 ${ball(66,48,38,34,fur)}${oval(85,42,11,12,'#e3a655')}${oval(66,60,18,13,cream)}
 ${line('M48 80Q66 90 86 79','#e9573e',7)}${ball(66,89,5,5,'#ffc93c',2.5)}
 ${faces(66,50,1.05,ink)}${oval(66,53,5.5,4,ink)}`,'0 0 150 150');
}
function kitty(){
 const fur='#ffc65c',dark='#e89a2e',cream='#fff4d6';
 return svg(`${shade(62,134,42)}
 <g class="tail">${limb('M34 116Q6 118 9 92Q12 76 24 83',fur,8)}</g>
 ${limb('M72 88Q96 90 114 86',fur,11)}${ball(118,86,7.5,7,cream,3.5)}
 ${ball(48,128,14,8,fur)}${ball(76,128,14,8,fur)}
 ${shape('M38 80Q30 124 60 126Q90 126 84 82Q60 70 38 80Z',fur)}${oval(62,106,13,15,cream)}
 ${line('M38 96q7 1 11 5M37 108q7 0 11 4',dark,3.2)}
 ${limb('M62 96Q92 108 114 100',fur,11)}${ball(118,100,8,7.5,cream,3.5)}
 ${shape('M24 46L21 10L46 22Q60 18 76 22L101 10L98 46Q102 82 61 82Q20 82 24 46Z',fur)}
 <path d="M28 19L29 34L41 25Z M94 19L93 34L81 25Z" fill="#ffab9b"/>
 ${line('M52 23v9M61 22v10M70 23v9',dark,3.4)}
 ${faces(61,52,1.05,ink)}${oval(61,54.5,4,3,'#e8705f')}
 ${line('M12 52l15 4M13 65l14 -3M110 52l-15 4M109 65l-14 -3',ink,2.4)}`,'0 0 140 140');
}
// 土堆挡在萝卜前面；菜畦是一整条土，上面有几棵小苗。
const mound=svg(shape('M3 20Q4 8 26 7Q40 1 60 4Q80 1 94 7Q116 8 117 20Z','#b97d4c',3,'#8a5a34')+line('M24 13q6 -3 12 0M74 12q7 -3 14 0M50 9h9','#d39a66',2.6),'0 0 120 22');
const sprout=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0V-9','#4f9a45',2.6)+group('rotate(-38)',oval(-6,-9,6,3.4,'#6cc76a'))+group('rotate(38)',oval(6,-9,6,3.4,'#86d672')));
const bed=svg(`<path d="M16 9Q200 -3 384 9Q399 11 398 27Q397 51 368 51H32Q3 51 2 27Q1 11 16 9Z" fill="#b97d4c" stroke="#8a5a34" stroke-width="3"/>
 ${line('M22 19Q200 7 378 19','#cf9661',3)}${line('M30 33Q200 24 370 33M60 44Q200 38 340 44','#a26b3d',2.6)}
 ${[[24,40,1],[58,46,.8],[104,43,1],[150,47,.85],[196,44,1],[236,47,.8],[376,41,.9]].map(a=>sprout(...a)).join('')}`,'0 0 400 53');
const hut=svg(`${shape('M84 34V10H98V46','#d98a4a')}
 ${shape('M18 54H102V106H18Z','#fff3d6')}${shape('M48 106V78Q48 66 60 66Q72 66 72 78V106','#c98a4b',3.5)}${oval(66,88,2.4,2.4,ink)}
 ${shape('M24 62H42V80H24Z','#bfeaff',3)}${line('M33 62V80M24 71H42',ink,2.4)}${shape('M80 62H96V80H80Z','#bfeaff',3)}${line('M88 62V80M80 71H96',ink,2.4)}
 ${shape('M5 58L60 9L115 58Z','#e9573e')}${line('M30 44Q60 20 90 44','#ff8a6b',4)}`,'0 0 120 110');
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function tree(x,y,s,c){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-121','#986238',21)+line('M0 -49L-39 -89M0 -88L30 -111','#986238',11)+
 line('M-23 -76C-120 -72 -102 -174 -70 -189C-66 -289 46 -289 53 -206C125 -196 92 -94 46 -99Q25 -69 -23 -76Z',c,2,c)+
 line('M-8 -79V-167M-8 -126L-42 -158M-8 -105L32 -147','#3d8355',7)+
 oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
// 背景：天、云、远山、树、一排白栅栏。裁切而不拉伸，底边对齐地平线。
function farm(){
 const fence=Array.from({length:31},(_,i)=>`<rect x="${i*40+4}" y="${551+i%2*3}" width="17" height="60" rx="8" fill="#fffef4" stroke="#e3cfa2" stroke-width="2"/>`).join('');
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset=".72" stop-color="#effddf"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#sky)"/>
 ${group('translate(330 70) scale(1.3)',cloud)}${group('translate(700 150) scale(1.1)',cloud)}
 ${group('translate(120 250) scale(1.5)',cloud)}${group('translate(860 290) scale(1.6)',cloud)}${group('translate(520 330) scale(.9)',cloud)}
 <path d="M0 482Q150 398 340 452T680 440T1000 458T1200 430V600H0Z" fill="#88d2a2"/>
 <path d="M0 520Q170 462 420 528T950 498T1200 506V600H0Z" fill="#b1df72"/>
 ${tree(40,586,.95,'#47a469')}${tree(190,580,.62,'#62bc69')}${tree(345,582,.5,'#70ba5e')}${tree(858,582,.55,'#62bc69')}${tree(1030,580,.66,'#70ba5e')}${tree(1170,588,.98,'#419e66')}
 ${line('M0 572H1200','#fffef4',8)}${fence}`,'0 0 1200 600','preserveAspectRatio="xMidYMax slice"');
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function daisies(){
 return svg([[-13,12,.66],[23,19,.54],[2,-8,1]].map(([x,y,s],i)=>
 group(`translate(${x} ${y}) scale(${s})`,line('M0 2V25','#579b47',3)+group('rotate(-44 -6 18)',oval(-6,18,4,9,'#70ad44'))+flower(0,0,1,i?'white':'#ffc03d',i?'#ffad20':'#fe8731'))).join(''),'-30 -26 69 66');
}
// 草地上的小摆设：装着小萝卜的篮子、洒水壶。
const basket=svg(`${oval(50,84,40,5,'#5b3a1f30')}
 ${group('rotate(-16 36 40)',shape('M36 22Q24 34 36 52Q48 34 36 22Z','#f0608a',3)+line('M36 22Q30 12 24 10M36 22Q40 10 46 8','#4fae58',5))}
 ${group('rotate(14 62 38)',shape('M62 20Q50 32 62 50Q74 32 62 20Z','#f58aa0',3)+line('M62 20Q56 10 52 6M62 20Q68 10 74 8','#6cc76a',5))}
 ${line('M22 46Q50 2 78 46','#a9713d',6)}
 ${shape('M14 44H86L78 80Q50 88 22 80Z','#e2a55a')}${line('M18 56H82M21 68H79M34 46L38 82M50 46V84M66 46L62 82','#b97a3a',3)}`,'0 0 100 92');
const can=svg(`${oval(52,86,36,5,'#5b3a1f30')}
 ${line('M66 50Q92 46 96 26',ink,11)}${line('M66 50Q92 46 96 26','#58b8e8',5)}${group('rotate(24 96 22)',ball(96,22,11,6,'#8ed3f5',3.5))}
 ${line('M30 44Q4 44 8 62Q12 76 30 70',ink,10)}${line('M30 44Q4 44 8 62Q12 76 30 70','#58b8e8',4)}
 ${shape('M28 34H72L68 82H32Z','#58b8e8')}${ball(50,34,22,6,'#8ed3f5')}${line('M36 46V70','#bfeaff',5)}`,'0 0 110 92');
// 指一指：提示现在点哪儿
const pointer=svg(shape('M40 90Q50 101 60 90V54Q84 54 84 30Q84 6 52 6Q20 6 20 30Q20 48 40 54Z','#fffef4',5)+line('M34 28q-2 -10 10 -13','#ffe2c2',5),'0 0 104 104');
// 放下屏幕时的示意：大人从后面抱住乐心的腰，一起往后仰。
const hug=svg(`${oval(64,102,54,5,'#5b3a1f30')}
 ${group('rotate(-10 50 100)',limb('M44 78V96','#3f6ea8',13)+limb('M62 78V96','#3f6ea8',13)+shape('M30 50Q30 38 52 38Q74 38 72 50L74 84Q52 92 28 84Z','#58b8e8')+ball(52,22,19,18,skin)+shape('M33 20Q33 2 52 2Q71 2 71 20Q62 10 52 11Q42 10 33 20Z','#7a4a2c',3.5)+face(52,25,.62,ink,'joy'))}
 ${group('rotate(-8 88 100)',limb('M82 86V97','#e9573e',10)+limb('M96 86V97','#e9573e',10)+shape('M74 66Q74 58 89 58Q104 58 103 66L104 88Q89 94 73 88Z','#ffc93c')+limb('M96 68Q108 66 114 58','#ffc93c',8)+ball(89,45,15,14,skin)+shape('M75 42Q76 30 89 30Q102 30 103 42Q96 36 89 37Q82 36 75 42Z','#7a4a2c',3)+face(89,48,.5,ink,'joy'))}
 ${limb('M56 60Q76 80 100 76','#58b8e8',10)}${ball(103,76,6,6,skin,3)}`,'0 0 128 110');
const check=svg(line('M16 52L40 76L86 24','currentColor',13));
// 数数用的小圆牌：一、二、三
const pip=(n,on)=>`<circle cx="50" cy="50" r="44" fill="${on?'#ff8343':'#fffef5'}" stroke="${on?'#d9602a':'#aec99c'}" stroke-width="6"/><text x="50" y="69" text-anchor="middle" font-size="54" font-weight="900" fill="${on?'#fffef4':'#aec99c'}" stroke="none">${n}</text>`;
