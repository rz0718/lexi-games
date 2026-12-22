// 三只小动物和它们的花衣服。动物都画在 200×230 里：坐着，脸朝前。
// 没穿花衣服时也要一眼认得出：斑马有长脸、深色的鼻子和竖起来的鬃毛；
// 小豹子是黄的，圆耳朵、细长的卷尾巴；小老虎是橙色的，脸两边有白白的毛。
const ink='#43352b',dark='#3a2d26';
// base 身上的颜色 · mark 花纹的颜色 · belly 肚子 · ear 耳朵里面
const KIND={
 zebra:{base:'#fffdf7',mark:'#34333d',belly:'#f3f1ec',ear:'#f6bcb4'},
 leopard:{base:'#f9cf58',mark:'#7a4317',belly:'#fff4cf',ear:'#f6a58f'},
 tiger:{base:'#f9963c',mark:'#3d2a22',belly:'#fff6e6',ear:'#fff6e6'},
 // 不是谁的衣服：最后一问挂在绳子上的那件，和放下屏幕时卡片上的两件
 plain:{base:'#fff6e0',mark:'#e2552d'},blue:{base:'#8fd0f2',mark:'#fffef4'},red:{base:'#ff9a86',mark:'#fffef4'}
};
const f=n=>+n.toFixed(1);
const ell=(x,y,rx,ry,c,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
const disc=(x,y,r,c,w=4)=>ell(x,y,r,r,c,w);
// 有描边的腿和尾巴：粗的深色线上再压一条细的彩色线。
const limb=(d,w,c)=>line(d,ink,w+7)+line(d,c,w);
// 条条：从椭圆的边上往里长的尖条，一头宽一头尖。list 里每条是 [角度, 半宽, 伸进去多深]。
// 角度按屏幕算：0 在右边，-90 在头顶。条条的根压在描边下面。
function wedges(cx,cy,rx,ry,list,c){
 return list.map(([a,w,d])=>{
  const t=a*Math.PI/180,px=cx+rx*Math.cos(t),py=cy+ry*Math.sin(t);
  let tx=-rx*Math.sin(t),ty=ry*Math.cos(t);const l=Math.hypot(tx,ty);tx/=l;ty/=l;
  return `<path d="M${f(px-tx*w)} ${f(py-ty*w)}L${f(px+(cx-px)*d)} ${f(py+(cy-py)*d)}L${f(px+tx*w)} ${f(py+ty*w)}Z" fill="${c}" stroke="${c}" stroke-width="2"/>`;
 }).join('');
}
// 点点：椭圆里的圆点。list 里每个是 [横着的位置, 竖着的位置, 半径]，位置从 -1 到 1。
const spots=(cx,cy,rx,ry,list,c)=>list.map(([u,v,r])=>oval(f(cx+u*rx),f(cy+v*ry),r,f(r*.88),c)).join('');
const HEAD_STRIPES=[[-90,7,.36],[-63,6,.28],[-117,6,.28],[166,6.5,.32],[193,6.5,.32],[14,6.5,.32],[-13,6.5,.32]];
const HEAD_DOTS=[[0,-.72,6.5],[-.44,-.6,5.5],[.44,-.6,5.5],[-.8,-.1,5],[.8,-.1,5],[-.7,.42,4.5],[.7,.42,4.5]];
const BODY_STRIPES=[[154,7.5,.44],[181,7.5,.46],[208,7.5,.42],[26,7.5,.44],[-1,7.5,.46],[-28,7.5,.42]];
const BODY_DOTS=[[-.68,-.28,6],[-.76,.24,5.5],[.68,-.28,6],[.76,.24,5.5],[-.44,-.7,5],[.44,-.7,5],[-.5,.66,5],[.5,.66,5]];
// 脸：醒着时三种表情都画上（f-idle / f-joy / f-wow），由 play.js 的 mood() 换着显示。
// cat：小猫一样的「w」嘴。mink：嘴的颜色（斑马的嘴画在深色的鼻子上，要用浅色）。
function mug(cx,ey,gap,my,{mink=dark,cat=false,sleep=false}={}){
 const eye=(m,x)=>m==='sleep'?line(`M${x-7} ${ey+1}q7 6 14 0`,dark,3.2):
  m==='joy'?line(`M${x-7.5} ${ey+3.5}q7.5 -11 15 0`,dark,3.4):
  `<g class="eye">${oval(x,ey,m==='wow'?6:5.2,m==='wow'?7.4:6.6,dark)}${oval(x-1.6,ey-2.4,1.7,2.1,'#fff')}</g>`;
 const mouth=m=>m==='joy'?line(`M${cx-8} ${my}Q${cx} ${my+15} ${cx+8} ${my}Z`,mink,2.6,'#e8553f'):
  m==='wow'?`<ellipse cx="${cx}" cy="${my+5}" rx="4" ry="5" fill="${mink===dark?dark:'#e8553f'}" stroke="${mink}" stroke-width="2"/>`:
  m==='sleep'?line(`M${cx-4} ${my+2}q4 3 8 0`,mink,2.6):
  cat?line(`M${cx-9} ${my}q4.5 7 9 0q4.5 7 9 0`,mink,2.8):line(`M${cx-8} ${my}Q${cx} ${my+9} ${cx+8} ${my}`,mink,3);
 const one=m=>eye(m,cx-gap)+eye(m,cx+gap)+mouth(m);
 if(sleep)return one('sleep');
 return ['idle','joy','wow'].map(m=>`<g class="f-${m}">${one(m)}</g>`).join('');
}
// 一只小动物。kind：zebra · leopard · tiger。pattern：stripes 条条 · dots 点点 · 不写就是没穿花衣服。
// 条条和点点谁都能穿上：选了不像的那件，也试穿给乐心看一眼。
function animal(kind,pattern,{sleep=false}={}){
 const k=KIND[kind],c=k.mark,cat=kind!=='zebra';
 const H=cat?[100,84,58,50]:[100,80,48,50],B=[100,176,44,42];
 const wear=(E,s,d)=>pattern==='stripes'?wedges(...E,s,c):pattern==='dots'?spots(...E,d,c):'';
 const mirror=(d,fill=k.base)=>line(d,ink,3.5,fill)+group('translate(200 0) scale(-1 1)',line(d,ink,3.5,fill));
 // 腿：斑马是深色的蹄子，小猫们是圆圆的爪子
 const leg=x=>cat?limb(`M${x} 160V203`,15,k.base):line(`M${x} 160V204`,ink,21)+line(`M${x} 160V196`,k.base,14)+line(`M${x} 203V204`,c,14);
 const legWear=x=>pattern==='stripes'?line(`M${x-5.5} 174h11M${x-5.5} 187h11`,c,5):pattern==='dots'?oval(x,174,3.8,3.4,c)+oval(x+1,187,3.2,3,c):'';
 const feet=[64,136].map(x=>ell(x,212,17,9,cat?k.base:c,3.5)+(cat?line(`M${x-5} 209v5M${x+5} 209v5`,ink,2.2):'')).join('');
 // 尾巴
 const tail=kind==='zebra'?limb('M138 198Q166 198 171 172',5,k.base)+line('M171 174Q158 157 171 141Q184 157 171 174Z',ink,3,c):
  kind==='leopard'?limb('M138 198Q182 202 184 168Q185 148 168 144',9,k.base)+line('M179 150Q175 145 168 144',c,9)+
   (pattern==='dots'?oval(171,193,3.4,3.2,c)+oval(183,177,3.4,3.2,c):pattern==='stripes'?line('M168.5 188l5 9M179 178h9',c,4.5):''):
  limb('M138 200Q180 202 182 172Q183 154 170 148',13,k.base)+line('M180 157Q177 150 170 148',c,13)+
   (pattern==='dots'?oval(170,194,4,3.8,c)+oval(181,180,4,3.8,c):pattern==='stripes'?line('M166.5 188l7 12M175 181h12',c,5.5):'');
 // 头上长出来的东西：耳朵、鬃毛、脸两边的毛
 const tops=kind==='zebra'?
   mirror('M66 46Q50 20 60 4Q78 14 84 40Z')+line('M66 36Q60 22 63 13Q72 20 75 34Z',k.ear,2,k.ear)+group('translate(200 0) scale(-1 1)',line('M66 36Q60 22 63 13Q72 20 75 34Z',k.ear,2,k.ear))+
   line('M81 40L85 15L93 28L100 6L107 28L115 15L119 40Z',ink,3.5,c):
  (kind==='tiger'?mirror('M50 76L28 82L45 91L25 99L46 106L33 119L60 117Z','#fff6e6'):'')+
   [54,146].map(x=>disc(x,44,17,k.base)+oval(x,45,8.5,8.5,k.ear)).join('');
 const nose=line('M94 94Q100 91 106 94Q100 103 94 94Z',ink,2.2,'#e8708a');
 const front=kind==='zebra'?
   ell(100,113,33,22,'#62616e')+oval(88,107,3.6,4.6,c)+oval(112,107,3.6,4.6,c)+
   oval(66,90,7,4.5,'#ff9482')+oval(134,90,7,4.5,'#ff9482')+mug(100,74,22,115,{mink:'#fffdf7',sleep}):
  oval(100,104,kind==='tiger'?27:23,kind==='tiger'?17:15,'#fffaf0')+
   line('M60 99l-13 -3M60 106l-13 3M140 99l13 -3M140 106l13 3',ink,2.2)+
   oval(63,92,7,4.5,'#ff8a70')+oval(137,92,7,4.5,'#ff8a70')+nose+mug(100,80,25,102,{cat:true,sleep});
 const head=`<g class="head">${tops}${ell(...H,k.base,0)}${wear(H,HEAD_STRIPES,HEAD_DOTS)}${ell(...H,'none')}${front}</g>`;
 return svg(`
 ${oval(100,223,62,6,'#3a4a2a26')}
 ${tail}${feet}
 ${ell(...B,k.base,0)}${wear(B,BODY_STRIPES,BODY_DOTS)}${oval(100,186,24,25,k.belly)}${ell(...B,'none')}
 ${leg(84)}${leg(116)}${legWear(84)}${legWear(116)}
 ${sleep?group('translate(0 3) rotate(4 100 130)',head):head}
 ${sleep?'<g class="zz" fill="#4f7a45" font-weight="900"><text x="152" y="42" font-size="30">Z</text><text x="176" y="20" font-size="20">z</text></g>':''}`,'0 0 200 230');
}
// 一件小衣服，100×100。kind 定颜色，pattern 定花纹。
const SHIRT='M32 14L10 28L4 50L22 56L27 46V90H73V46L78 56L96 50L90 28L68 14Q50 30 32 14Z';
function coat(kind,pattern){
 const k=KIND[kind],c=k.mark;
 const marks=pattern==='stripes'?line('M36 25V88M50 29V88M64 25V88',c,6.5)+line('M10 39H25M75 39H90',c,6):
  pattern==='dots'?[[38,38],[60,36],[49,53],[36,68],[63,62],[50,79],[66,81],[15,40],[85,40]].map(([x,y])=>oval(x,y,4.8,4.8,c)).join(''):'';
 return `<path d="${SHIRT}" fill="${k.base}"/>`+marks+line(SHIRT,ink,4.5);
}
const coatArt=(kind,pattern)=>svg(coat(kind,pattern));
// 数穿好了几只的小图标：穿好的是那只动物的花衣服，没穿的是一件空白的。
const shirtIcon=(z,bloom)=>svg(z?coat(z.kind,z.wear):`<path d="${SHIRT}" fill="#fffef4e6" stroke="#8fbf6a" stroke-width="5"/>`,'0 0 100 100',bloom?'class="bloom"':'');
// 晾衣绳，300×92，两头各一根木桩（木桩往下伸到画外面，一直插到草地上）。
// items：绳子上挂的衣服 [x, 大小, kind, pattern]。
function ropeArt(items){
 const post=x=>`<rect x="${x-5}" y="2" width="10" height="250" rx="4" fill="#d3a56c" stroke="#8a6238" stroke-width="3"/>`;
 const peg=(x,y)=>`<rect x="${f(x-2.6)}" y="${f(y-7)}" width="5.2" height="13" rx="2" fill="#f6cf7a" stroke="#a9772c" stroke-width="1.6"/>`;
 const hang=([x,s,kind,pattern])=>{
  const t=(x-6)/288,y=10+28*t*(1-t); // 绳子在 x 这儿垂到多低
  return group(`translate(${f(x-50*s)} ${f(y-17*s)}) scale(${s})`,coat(kind,pattern))+peg(x-20*s,y+2)+peg(x+20*s,y+2);
 };
 return svg(post(8)+post(292)+line('M6 10Q150 24 294 10','#8a6238',3)+items.map(hang).join(''),'0 0 300 92');
}
// 放下屏幕：看看我们自己的衣服，一件条条，一件点点。
const looking=svg(
 group('translate(2 12) rotate(-8 30 40) scale(.62)',coat('blue','stripes'))+
 group('translate(56 22) rotate(8 30 40) scale(.62)',coat('red','dots'))+
 line('M60 10l0 -8M70 14l6 -6M50 14l-6 -6','#ffb52e',3.6),'0 0 122 98');
// 轮到谁：大脸是大人，小脸是乐心。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};

/* ---------- 远景：小山、一排白栅栏、草地，天上飘着洗澡的泡泡 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function backdrop(){
 const tuft=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-5 -16 -13 -20M0 0q0 -18 3 -26M1 0q6 -13 15 -17','#9ccb72',5));
 const bub=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff70" stroke="#ffffffe0" stroke-width="3"/>`+line(`M${f(x-r*.45)} ${f(y-r*.1)}q${f(r*.08)} ${f(-r*.4)} ${f(r*.4)} ${f(-r*.5)}`,'#ffffff',3);
 const pickets=Array.from({length:27},(_,i)=>`<path d="M${i*46+4} 440V386l10 -10l10 10V440Z" fill="#fffbe9" stroke="#ecd9aa" stroke-width="3"/>`).join('');
 return svg(`<defs><linearGradient id="morning" x2="0" y2="1"><stop stop-color="#bce7fa"/><stop offset=".62" stop-color="#f3f9dc"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#morning)"/>
 ${Array.from({length:12},(_,i)=>group(`rotate(${i*30} 1000 172)`,line('M1000 110V98','#ffc23d',8))).join('')}${oval(1000,172,44,44,'#ffd95a')}
 ${group('translate(130 96) scale(1.5)',cloud)}${group('translate(690 150) scale(1.3)',cloud)}${group('translate(420 210) scale(.86)',cloud)}
 ${bub(330,150,17)}${bub(372,112,10)}${bub(560,96,13)}${bub(860,236,15)}${bub(896,200,8)}${bub(232,260,11)}${bub(640,262,9)}
 <path d="M0 340Q200 250 420 320T820 300T1200 330V600H0Z" fill="#bfe3a4"/>
 <path d="M0 372Q260 330 520 366T1000 352T1200 362V600H0Z" fill="#a9d98e"/>
 ${line('M0 400H1200M0 422H1200','#ecd9aa',7)}${pickets}
 <path d="M0 432Q340 414 650 428T1200 422V600H0Z" fill="#c5e59c"/>
 ${tuft(250,520,1.5)}${tuft(560,560,1.2)}${tuft(930,515,1.6)}${tuft(1130,570,1.1)}${tuft(60,575,1.2)}
 ${flower(150,500,1.5)}${flower(1060,490,1.5,'#ffd3e0','#ff8fa8')}${flower(730,548,1.2,'#fff2a8','#ffb52e')}${flower(410,566,1.1,'#ffd3e0','#ff8fa8')}`,'0 0 1200 600','preserveAspectRatio="none"');
}
