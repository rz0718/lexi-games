// 舞台是一张 400×300 的图，从乐心的座位看过去：小熊坐在桌子对面，它的盘子在远处，
// 乐心的盘子在最下面、离自己最近。小熊、两个盘子、水果都是按钮，按这张图的坐标摆。
const ink='#5a3a22',fur='#cf9152',cream='#fbe3c0';
const ring=(x,y,w,h,c,sw=4,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
// 每块在舞台里占的格子 [x, y, 宽, 高]：按钮的位置和它的 viewBox 都用这一组数。
const boxes={bear:[100,0,200,180],his:[136,138,128,40],mine:[80,224,240,90],bubble:[270,8,92,92]};
const boxed=(name,body)=>svg(body,boxes[name].join(' '));
// 水果刚端上来的位置，和分到两个盘子以后各自摆在哪儿。
const OFFER=[200,207];
const SLOTS={me:[[170,150],[200,155],[230,150]],you:[[140,259],[200,266],[260,259]]};

/* ---------- 小熊 ---------- */
// 三种手势都画好，data-pose 换哪个露出来：rest 手放桌边 · me 两只手拍着胸口（我）· you 一只手伸过来指着你（你）。
// 睁眼和弯弯的笑眼也都画好，mood() 换。
function bearArt(){
  const limb=(d,w=13)=>line(d,ink,w+7)+line(d,fur,w);
  const paw=(x,y,r=11.5)=>ring(x,y,r,r*.93,fur,3.5);
  return boxed('bear',`
  ${ring(163,27,16,16,fur,4)}${oval(163,28,8,8,'#f3c79a')}${ring(237,27,16,16,fur,4)}${oval(237,28,8,8,'#f3c79a')}
  ${line('M142 184C136 132 160 102 200 102C240 102 264 132 258 184Z',ink,4,fur)}
  <g class="nod">${ring(200,61,48,43,fur,4)}
  ${oval(200,77,21,16,cream)}${oval(167,73,7.5,4.8,'#ff9482')}${oval(233,73,7.5,4.8,'#ff9482')}${oval(200,69,6.5,4.6,ink)}
  <g class="open">${[-1,1].map(k=>`<g class="eye">${oval(200+18*k,55,4,5.4,ink)+oval(200+18*k-1.2,53,1.3,1.7,'#fff')}</g>`).join('')}${line('M193 78Q200 85 207 78',ink,3)}</g>
  <g class="glad">${[-1,1].map(k=>line(`M${194.5+18*k} 57q5.5-8 11 0`,ink,3.2)).join('')}${line('M192 77Q200 91 208 77Z',ink,2.8,'#e8553f')}</g></g>
  ${line('M175 101Q200 117 225 101L222 110Q200 125 178 110Z','#b93c1c',3,'#f0503c')}
  <g class="arm rest">${limb('M152 116Q149 124 156 127')}${limb('M248 116Q251 124 244 127')}${paw(158,126)}${paw(242,126)}</g>
  <g class="arm me">${limb('M152 114Q158 134 185 125')}${limb('M248 114Q242 134 215 125')}${paw(186,122)}${paw(214,122)}</g>
  <g class="arm you">${limb('M152 116Q149 124 156 127')}${paw(158,126)}${limb('M248 113Q238 130 214 124',15)}
  ${ring(203,121,19,18,fur,4)}${oval(203,125,9.5,8,cream)}${[-9,0,9].map(dx=>oval(203+dx,111+Math.abs(dx)*.28,3.4,3.8,cream)).join('')}</g>`);
}
// 小熊说话时头边的气泡：只有一个大字，「我」或者「你」。
const bubbleArt=word=>boxed('bubble',`${line('M286 74L270 92L302 84Z','#e9562a',5,'#fffef4')}
  <circle cx="318" cy="52" r="38" fill="#fffef4" stroke="#e9562a" stroke-width="5"/>${line('M287 76L276 88L300 82Z','#fffef4',1,'#fffef4')}
  <text x="318" y="69" text-anchor="middle" font-size="48" font-weight="900" fill="#e9562a" stroke="none">${word}</text>`);

/* ---------- 桌子和盘子 ---------- */
function tableArt(){
  const top='M84 132H316L424 300H-24Z';
  return svg(`<path d="M-24 300H424V318H-24Z" fill="#dcb072"/><path d="${top}" fill="#f7e2b6" stroke="#d6ab69" stroke-width="3"/>
  ${line('M118 148H282M60 196H128M270 196H340M22 250H74M330 250H380','#edd29d',3)}
  <g transform="translate(346 262) rotate(-7)"><rect x="-27" y="-14" width="54" height="28" rx="9" fill="#fffef4" stroke="#f08aa0" stroke-width="2.5"/>
  <text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#c2410c" stroke="none">乐心</text></g>`,'0 0 400 300');
}
const farPlate=()=>boxed('his',ring(200,158,58,16,'#fffef8',3.5,'#6fb1d6')+ring(200,157,40,10,'#eef7fb',2,'#c5e2ef'));
const nearPlate=()=>boxed('mine',ring(200,267,104,29,'#fffef8',4.5,'#f08aa0')+ring(200,265,74,19,'#fff1f4',2.5,'#f9c9d3'));

/* ---------- 六种水果，都是 60×60 ---------- */
const leaf=(x,y,r=0,c='#7dbd55')=>group(`translate(${x} ${y}) rotate(${r})`,line('M0 0Q8-9 17-4Q9 6 0 0Z',ink,2.4,c));
const shine=(d)=>line(d,'#ffffffb0',3.4);
const FRUIT_ART=[
  // 苹果
  line('M30 21C19 11 6 20 8 36C10 50 20 57 30 53C40 57 50 50 52 36C54 20 41 11 30 21Z',ink,3,'#f0503c')+line('M30 21Q30 13 33 8',ink,3)+leaf(33,13,-8)+shine('M16 30Q17 24 22 21'),
  // 香蕉
  line('M9 17Q8 43 32 51Q47 55 54 44Q55 40 51 40Q33 40 22 14Q19 9 13 10Q8 11 9 17Z',ink,3,'#ffd84a')+line('M14 12Q24 38 50 43','#f7b62e',2.6)+line('M10 11l4 4',ink,4.5),
  // 草莓
  line('M30 55C15 46 6 31 12 21C18 12 42 12 48 21C54 31 45 46 30 55Z',ink,3,'#f0503c')+
    line('M17 19L24 12L30 17L36 12L43 19L36 21L30 25L24 21Z',ink,2.4,'#62b96d')+
    [[20,31],[30,34],[40,31],[25,42],[35,42],[30,49]].map(([x,y])=>oval(x,y,1.5,2.1,'#ffe9a8')).join(''),
  // 橘子
  ring(30,33,22,21,'#ffa033',3)+line('M30 12v-4',ink,3)+leaf(31,10,-12)+oval(30,15,3,1.6,'#e8842a')+shine('M15 32Q16 23 23 19'),
  // 葡萄
  line('M30 16V7',ink,3)+leaf(30,10,-25)+
    [[22,23],[36,22],[15,33],[29,34],[43,32],[22,44],[36,44],[29,53]].map(([x,y])=>ring(x,y,7.6,7.6,'#9b6be0',2.4)+oval(x-2.4,y-2.6,2,1.6,'#ffffff80')).join(''),
  // 桃子
  line('M30 55C10 51 5 31 15 21C21 15 30 19 30 19C30 19 39 15 45 21C55 31 50 51 30 55Z',ink,3,'#ffb09c')+line('M30 19Q25 35 30 55','#f08676',2.6)+leaf(31,17,-20)+shine('M15 33Q15 26 20 23')
];
const fruitArt=i=>svg(FRUIT_ART[i],'0 0 60 60');
const pending=svg(ring(30,30,13,13,'#ffffff8c',5,'#6bb3c9'),'0 0 60 60');

/* ---------- 远景 ---------- */
const cloudy=svg('<path d="M7 40C-1 40 0 21 16 23C13 2 45-2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>','0 0 100 42');
function tree(x,y,s,c){
  return group(`translate(${x} ${y}) scale(${s})`,
    line('M0 0V-121','#986238',21)+line('M0-49L-39-89M0-88L30-111','#986238',11)+
    line('M-23-76C-120-72-102-174-70-189C-66-289 46-289 53-206C125-196 92-94 46-99Q25-69-23-76Z',c,2,c)+
    line('M-8-79V-167M-8-126L-42-158M-8-105L32-147','#3d8355',7)+
    oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
function grove(){
  return svg(tree(96,292,.98,'#47a469')+tree(232,296,.7,'#62bc69')+oval(20,292,44,24,'#6fbf6c')+oval(160,296,40,20,'#84cc70')+oval(300,296,36,18,'#6fbf6c'),'-30 0 366 310');
}
function sunshine(){
  return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0-55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
// 天、远山、草地：横向拉伸也不走样的东西才放这里，树和云单独摆。草地从屏幕 29% 的地方开始。
function backdrop(){
  return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset="1" stop-color="#eefbe0"/></linearGradient>
  <linearGradient id="lawn" x2="0" y2="1"><stop stop-color="#d2ee90"/><stop offset=".5" stop-color="#bfe57a"/></linearGradient></defs>
  <rect width="1200" height="210" fill="url(#sky)"/>
  <path d="M0 152Q150 98 330 142T640 130T960 144T1200 114V210H0Z" fill="#a9e0b4"/>
  <path d="M0 176Q200 150 420 168T820 162T1200 166V600H0Z" fill="url(#lawn)"/>
  ${[[170,250,70,5],[1010,236,84,5],[600,560,120,7],[90,470,60,5],[1120,500,70,6]].map(([x,y,w,h])=>oval(x,y,w,h,'#d9f29c')).join('')}`,
  '0 0 1200 600','preserveAspectRatio="none"');
}
