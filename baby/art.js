// 小宝宝要来啦的画。舞台 400×300。兔妈妈和小动物一样画在 100×130 里，小宝宝有两种：躺在摇篮里、自己坐着。
const milk='#fff1df';

/* ---------- 兔妈妈：穿裙子，肚子能变大 ---------- */
// 肚子四种大小：横着放大几倍、竖着放大几倍、两只手往外让多少。最大的一定要比脸还宽，乐心一眼看得出来。
const BELLY=[[.6,.62,0],[.98,.9,1],[1.42,1.12,6],[1.9,1.36,13]];
const bellyScale=n=>`scale(${BELLY[n][0]},${BELLY[n][1]})`;
const armShift=(n,k)=>`translateX(${n<0?0:BELLY[n][2]*k}px)`;
function setBelly(el,n){
  el.querySelector('.belly').style.transform=bellyScale(n);
  el.querySelectorAll('.arm').forEach((a,i)=>a.style.transform=armShift(n,i?1:-1));
}
// 大肚子上的小窗：看得见小宝宝蜷在里面睡觉
const inside=`<g class="inside">${ring(50,102,17,16.5,'#fff3c4',2.4,'#ffd98a')}<g>${line('M43 105Q41 115 52 114Q62 113 60 104Z',ink,2,milk)}${group('translate(35.5 82) scale(.29)',babyHead(['sleep']))}${ring(45,111,3.4,2.6,milk,1.8)}</g></g>`;
// size：-1 肚子里没有小宝宝 · 0~3 越来越大
function mama({size=-1,moods=['idle','joy','wow']}={}){
  const c='#fdf4ee',arm=k=>`<g class="arm" style="transform:${armShift(size,k)}">${group(`rotate(${-14*k} ${50+20*k} 90)`,ring(50+25*k,98,6.5,12.5,c))}</g>`;
  return `${oval(50,125,32,4,'#3b2a1420')}${ring(38,121,9.5,5.5,c)}${ring(62,121,9.5,5.5,c)}
  ${line('M34 80Q50 74 66 80L76 117Q50 125 24 117Z',ink,3.5,'#ff9b86')}
  ${arm(-1)}${arm(1)}${size<0?'':`<g class="belly" style="transform-origin:50px 101px;transform:${bellyScale(size)}">${ring(50,101,20,17.5,'#ffb7a6',2.4)}${oval(41,92,4.5,2.8,'#ffffff80')}</g>
  <path class="spot" d="M50 108C48 106 41 102 41 97C41 92 48 92 50 96C52 92 59 92 59 97C59 102 52 106 50 108Z" fill="#f0607f"/>${inside}`}
  ${headOf('rabbit',moods)}${group('translate(76 36)',flower(0,0,.8,'#ffd23f','#f0503c'))}`;
}
const mamaArt=o=>svg(mama(o),'0 0 100 130');

/* ---------- 小宝宝：短耳朵、一撮毛 ---------- */
function babyHead(moods){
  const looks={sleep:[-1,1].map(k=>line(`M${50+14*k-5} 54q5 5.5 10 0`,ink,3)).join('')+oval(50,71,2.8,2.4,ink),
    sad:look('sad','rabbit')+[-1,1].map(k=>line(`M${50+21*k} 60q-4.5 7 0 8.5q4.5-1.5 0-8.5`,'#4aa3dc',1.6,'#9fdcf7')).join('')};
  const face=m=>looks[m]||look(m,'rabbit');
  return `<g class="head">${[-1,1].map(k=>group(`rotate(${16*k} ${50+17*k} 40)`,ring(50+17*k,27,8.5,13,milk)+oval(50+17*k,28,4,7.5,'#ffc2c9'))).join('')}
  ${ring(50,57,32,27,milk)}${line('M50 32q-7-5-1-10q6 1 2 6',ink,2.8)}${oval(25,65,6,4,'#ff9482')}${oval(75,65,6,4,'#ff9482')}${line('M47 62h6L50 65Z',ink,2,'#ff8a9a')}
  ${moods.length===1?face(moods[0]):moods.map(m=>`<g class="f-${m}">${face(m)}</g>`).join('')}</g>`;
}
const BABY=['idle','joy','wow','sad','sleep'];
const bottle=`<rect x="-9" y="-10" width="18" height="30" rx="6" fill="#fffef4" stroke="${ink}" stroke-width="3"/><path d="M-7.5 2H7.500V14Q7.5 18.5 3 18.500H-3Q-7.5 18.5-7.5 14Z" fill="#fff0c2"/>${line('M-10-10H10V-16H-10Z',ink,3,'#5aa9e6')}${line('M-5-16Q-5-26 0-26T5-16Z',ink,2.8,'#ffc79b')}`;
// 躺在摇篮里，130×120。add：none 什么也没加 · milk 正在喝奶 · quilt 盖好了被子
function cradleArt(add='none'){
  return svg(`${oval(65,115,48,4,'#3b2a1420')}${line('M10 66Q65 42 120 66L112 96H18Z',ink,3.5,'#c98d4e')}${oval(65,60,44,17,'#fffef4')}
  ${ring(65,72,23,17,'#ffe08a')}${group('translate(29.5 -3) scale(.71)',babyHead(BABY))}
  ${ring(42,68,6,5.5,milk,3)}${ring(88,68,6,5.5,milk,3)}
  ${add==='quilt'?line('M20 74Q24 58 65 58T110 74L106 96H24Z',ink,3.5,'#8ecbe6')+[[42,69],[65,66],[88,69]].map(([x,y])=>oval(x,y,3.5,3.5,'#fffef4')).join(''):''}
  ${line('M8 74Q65 88 122 74L111 106Q65 117 19 106Z',ink,3.5,'#e9b673')}${line('M16 88Q65 101 114 88M32 81l3 27M54 84l1 28M76 84l-1 28M98 81l-3 27','#c98d4e',2.6)}
  ${add==='milk'?group('translate(75 66) rotate(-38) scale(.9)',bottle):''}`,'0 0 130 120');
}
// 会坐了，100×108
const sitting=moods=>`${oval(50,103,34,4,'#3b2a1420')}${ring(50,83,21,18,'#ffe08a')}${oval(50,86,9,8,'#fff3c4')}${ring(28,82,6,9.5,milk)}${ring(72,82,6,9.5,milk)}
  ${[-1,1].map(k=>ring(50+17*k,97,9.5,8,milk)+oval(50+17*k,98,4.5,3.8,'#ffc2c9')).join('')}${group('translate(5 -8) scale(.9)',babyHead(moods))}`;
const sitArt=()=>svg(sitting(BABY),'0 0 100 108');

/* ---------- 肚子像什么那么大 ---------- */
const stripes='M50 8Q34 30 36 50T50 92M50 8Q66 30 64 50T50 92M24 20Q10 48 24 80M76 20Q90 48 76 80';
const LIKE=['',
  svg(line('M50 30C32 14 8 28 12 56C16 82 34 94 50 87C66 94 84 82 88 56C92 28 68 14 50 30Z',ink,5,'#f0503c')+line('M50 30Q50 16 56 8',ink,5)+line('M56 18Q70 6 82 14Q70 26 56 18Z',ink,4,'#7dbd55')+line('M26 50Q28 38 38 35','#ffffffb0',6)),
  svg(line('M50 10C58 10 62 15 70 20C102 38 98 92 50 92C2 92 -2 38 30 20C38 15 42 10 50 10Z',ink,4,'#f2e26b')+line('M50 11V4',ink,4)+line('M52 11Q64-1 78 7Q68 20 52 11Z',ink,3.5,'#7dbd55')+line('M17 56Q18 42 30 34','#ffffffb0',5)+[[60,40],[74,56],[52,62],[66,76],[36,76],[80,70]].map(([x,y])=>oval(x,y,1.8,1.8,'#cbb23c')).join('')),
  svg(ring(50,50,45,43,'#6cbf5a',3.5)+line(stripes,'#2f8a45',5)+line('M50 8Q48 2 56 1',ink,4))
];

/* ---------- 选项卡和玩具 ---------- */
const ART={
  milk:svg(group('translate(50 53) scale(1.75)',bottle)),
  cookie:svg(ring(50,52,36,34,'#e8b266',4)+[[36,40],[58,34],[68,54],[46,58],[34,66],[58,74]].map(([x,y])=>oval(x,y,5,4.5,'#7a4a2a')).join('')),
  quilt:svg(line('M14 30Q50 18 86 30V78Q68 88 50 78T14 78Z',ink,4,'#8ecbe6')+[[32,44],[50,58],[68,44],[32,66],[68,66]].map(([x,y])=>oval(x,y,5,5,'#fffef4')).join('')),
  drum:svg(line('M18 44V74Q50 94 82 74V44Z',ink,4,'#f0503c')+line('M18 52L34 82L50 56L66 82L82 52','#ffd23f',4)+ring(50,44,32,12,'#fffaf0',4)+line('M30 12L48 38M74 10L56 38',ink,5)+oval(48,39,5,5,'#c98d4e')+oval(56,39,5,5,'#c98d4e')),
  duck:svg(line('M20 56Q8 50 10 42Q24 50 38 48C28 30 42 14 58 18C74 22 74 40 66 48C86 52 88 86 52 86C26 86 18 72 20 56Z',ink,4,'#ffd84a')+line('M71 30Q86 28 88 36Q80 42 71 39Z',ink,3.5,'#ff9f43')+oval(60,30,3.4,4.4,ink)+line('M36 62Q48 76 62 62',ink,3.5)),
  car:svg(line('M8 68V54Q8 48 16 46L26 44L36 26H66L80 44Q92 46 92 56V68Z',ink,4,'#5aa9e6')+line('M34 44L41 32H50V44ZM56 44V32H63L71 44Z',ink,3,'#e8f7ff')+ring(29,70,11,11,'#4a4a55',4)+oval(29,70,4,4,'#fffef4')+ring(71,70,11,11,'#4a4a55',4)+oval(71,70,4,4,'#fffef4')),
  ball:svg(ring(50,50,44,44,'#fffef4',4)+'<path d="M50 50L50 8A42 42 0 0 1 86.4 29ZM50 50L86.4 71A42 42 0 0 1 50 92ZM50 50L13.6 71A42 42 0 0 1 13.6 29Z" fill="#f0503c"/><path d="M50 50L86.4 29A42 42 0 0 1 86.4 71Z" fill="#ffc93c"/><path d="M50 50L50 92A42 42 0 0 1 13.6 71Z" fill="#5aa9e6"/>'+ring(50,50,8,8,'#fffef4',3))
};
// 放下屏幕那一页：妈妈抱着小兔
const cuddle=()=>svg(group('translate(38 0)',mama({moods:['joy']}))+group('translate(4 38) scale(.7)',critter('rabbit',{moods:['joy']})),'0 0 150 130');
const heartDot=on=>on?heart:svg(ring(50,50,28,28,'#ffffffa0',7,'#e0a79e'));

/* ---------- 远景：一间屋子。墙和地板在屏幕一半的地方分开；横向拉伸也不走样的东西才放这里 ---------- */
function room(wall,stripe,floor,board,skirt='#fffaf0'){
  return svg(`<rect width="1200" height="306" fill="${wall}"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*100+24}" width="52" height="306" fill="${stripe}"/>`).join('')}
  <rect y="306" width="1200" height="294" fill="${floor}"/>
  ${[352,420,508].map(y=>`<path d="M0 ${y}H1200" stroke="${board}" stroke-width="3"/>`).join('')}
  ${[[180,306,352],[620,306,352],[1010,306,352],[380,352,420],[860,352,420],[120,420,508],[560,420,508],[1080,420,508],[330,508,600],[800,508,600]].map(([x,a,b])=>`<path d="M${x} ${a}V${b}" stroke="${board}" stroke-width="3"/>`).join('')}
  <rect y="292" width="1200" height="16" fill="${skirt}"/><path d="M0 308H1200" stroke="${board}" stroke-width="3"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
