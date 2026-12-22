// 舞台是一张 400×300 的图：上半是池塘，下半是岸。鸭妈妈和小鸭子都是按钮，按这张图的坐标摆。
const ink='#5a3a22';
const ring=(x,y,w,h,c,sw=4,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
// 岸上等着的位置（按这一轮有几只来排，四五只的时候前后错开）、下水以后跟在鸭妈妈后面排队的位置。
const BANK={1:[[200,238]],2:[[150,238],[250,238]],3:[[100,238],[200,238],[300,238]],
  4:[[62,231],[154,245],[246,231],[338,245]],5:[[46,229],[123,246],[200,229],[277,246],[354,229]]};
const SLOT=[[128,112],[186,112],[244,112],[302,112],[360,112]];

// 侧面朝左的鸭子，100×100。在岸上露着脚；下了水（.swim），脚藏起来，肚子前面多一圈水纹。
// 睁眼和弯弯的笑眼都画好，mood() 换哪个露出来。
function duckArt(mum=false){
  const [body,shade]=mum?['#fffdf5','#e9e1cd']:['#ffd84a','#f7b62e'];
  return svg(`<g class="feet">${line('M47 86v8M63 86v8','#e8842a',4)}${line('M48 94l-10 3h13ZM64 94l-10 3h13Z',ink,2.6,'#ff9f43')}</g>
  <g class="bod">
  ${line('M26 58C20 76 36 89 57 89C78 89 91 76 89 60C89 53 92 47 96 41C86 41 77 47 71 53C60 49 44 46 26 58Z',ink,3.5,body)}
  ${line('M50 64Q64 56 78 65Q70 78 55 74Q48 71 50 64Z',ink,3,shade)}
  <g class="nod">${ring(37,34,21,20,body,3.5)}
  ${mum?flower(47,15,.6,'#ff9ecb','#ffd23f'):line('M35 15q1-8 8-7M40 15q4-5 9-2',ink,2.8)}
  ${line('M19 34Q5 34 3 40Q9 48 20 45Z',ink,3,'#ff9f43')}${line('M7 41Q13 42 19 40',ink,2)}
  ${oval(31,43.5,5.4,3.4,'#ff9482')}
  <g class="open"><g class="eye">${oval(31,31,3.4,4.6,ink)+oval(30,29.2,1.1,1.5,'#fff')}</g></g>
  <g class="glad">${line('M26.5 33q4.5-7 9 0',ink,3)}</g>
  </g></g>
  <g class="wet">${oval(58,90,43,7,'#d3f3fc')}${line('M20 91q7-5 14 0M82 92q7-5 14 0','#fffef4',2.6)}</g>`,'0 0 100 100');
}
// 数到几，头顶上就亮出几。
const badge=n=>svg(`<circle cx="50" cy="50" r="43" fill="#fffef4" stroke="#e9562a" stroke-width="8"/>
  <text x="50" y="71" text-anchor="middle" font-size="62" font-weight="900" fill="#e9562a" stroke="none">${n}</text>`);
// 小鸭头：页眉下面的三格进度、卡片上「一共几只」的那一排，都用它。
function duckHead(on=true){
  const [c,edge,beak]=on?['#ffd84a',ink,'#ff9f43']:['#ffffff8c','#6bb3c9','#ffffffb0'];
  return svg(ring(23,21,14.5,14,c,3,edge)+line('M22 7q1-5 6-4',edge,2.6)+line('M10 21Q1 21 1 25Q5 30 11 28Z',edge,2.6,beak)+
    oval(18.5,18.5,2.3,3.1,edge)+(on?oval(19,26.5,3.6,2.2,'#ff9482'):''),'0 0 40 40');
}

/* ---------- 池塘 ---------- */
function pondArt(){
  const lily=(x,y,s,bloom)=>group(`translate(${x} ${y}) scale(${s})`,
    ring(0,0,22,8.5,'#62b96d',2.5,'#3b8c52')+'<path d="M5 0L21.5-3.6V2.6Z" fill="#7fcfee"/>'+line('M-14 1q7-4 13-2','#8fd58a',2.5)+
    (bloom?group('translate(-7 -5)',[-38,0,38].map(a=>group(`rotate(${a})`,oval(0,-7,4.2,8,'#ff9ecb'))).join('')+oval(0,-2,3.6,3,'#ffd23f')):''));
  const reed=(x,y,top,lean)=>line(`M${x} ${y}Q${x+lean*.3} ${(y+top)/2} ${x+lean} ${top}`,'#5a9a4c',4)+
    group(`rotate(${lean*.7} ${x+lean} ${top})`,ring(x+lean,top-8,5,13,'#9a5f36',2.5,'#6d4024'));
  const tuft=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-3-9-8-12M0 0q0-10 1-16M0 0q4-8 9-11','#7dbd55',3.2));
  return svg(`<defs><linearGradient id="pondWater" x2="0" y2="1"><stop stop-color="#bdeefa"/><stop offset="1" stop-color="#6dc7ea"/></linearGradient></defs>
  ${reed(366,44,-2,10)}${reed(380,46,10,-7)}${line('M372 46Q384 22 396 12M360 46Q352 26 344 20','#6fb35a',5)}
  <rect x="-10" y="24" width="420" height="162" rx="79" fill="#e4f5a6"/>
  <rect x="-2" y="32" width="404" height="145" rx="70" fill="url(#pondWater)" stroke="#5cb8dc" stroke-width="3"/>
  ${[[120,58,26,2.5],[286,62,34,3],[214,154,42,3],[52,146,20,2.5],[340,84,18,2.2]].map(([x,y,w,h])=>oval(x,y,w,h,'#ffffff80')).join('')}
  ${lily(124,163,.9,1)}${lily(250,166,.95,0)}${lily(336,163,.75,1)}${lily(56,160,.7,0)}
  ${tuft(24,194)}${tuft(376,196,.9)}${tuft(214,192,.8)}
  ${flower(8,214,.5)}${flower(392,222,.5,'#ffd7e2','#ff8fb1')}${flower(300,196,.42,'#ffd7e2','#ff8fb1')}${flower(104,198,.42)}`,'0 0 400 300');
}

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
const drop=svg('<path fill="currentColor" d="M50 6Q84 52 84 68A34 30 0 0 1 16 68Q16 52 50 6Z"/>');
