// 小鸭慢慢走的画。舞台 400×300：上面是路（路面在 y≈140–190），下面 y>196 留给卡片。
// 路、河、高台都画得比舞台宽很多，宽屏幕上也看不到头。
// 晃一晃的时候，两只翅膀往两边张开，好站稳
const balance=critter('duck',{moods:['wow']}).replace('rotate(20 30 90)','rotate(95 30 90)').replace('rotate(-20 70 90)','rotate(-95 70 90)');
const duckArt=svg(`<g class="stand">${critter('duck')}</g><g class="wee">${balance}</g>`,'0 0 100 130');
const FOOT='M50 94C39 94 40 78 35 66C27 54 14 46 8 34C4 22 18 16 26 25Q34 32 39 24C38 4 62 4 61 24Q66 32 74 25C82 16 96 22 92 34C86 46 73 54 65 66C60 78 61 94 50 94Z'; // 鸭子的脚印
const footprint=(c='#ff9f43',s=ink)=>line(FOOT,s,5,c)+line('M50 74V34M42 66L26 42M58 66L74 42',s===ink?'#d97722':s,4);
const footDot=on=>svg(on?footprint():`<path d="${FOOT}" fill="#ffffff8c" stroke="#6bb3c9" stroke-width="6"/>`);
const spotArt=svg(`<ellipse cx="50" cy="25" rx="44" ry="20" fill="#fffef4b0" stroke="#e9562a" stroke-width="5" stroke-dasharray="11 9"/>`,'0 0 100 50');

/* ---------- 路上的四样东西 ---------- */
const wide=body=>svg(body,'0 0 400 300');
const road=(a=-900,b=1300)=>`<path d="M${a} 140H${b}V190H${a}Z" fill="#f3d9a0"/>`+line(`M${a} 140H${b}M${a} 190H${b}`,'#d9b36c',4)+
  [[20,153],[96,181],[318,150],[384,180],[-90,160],[-210,176],[480,162],[610,178]].filter(([x])=>x>a&&x<b).map(([x,y])=>oval(x,y,5,2.4,'#dfbd7c')).join('');
const rock=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,oval(0,14,40,6,'#3b2a1426')+line('M-36 12Q-40-14-18-24Q2-38 22-22Q40-10 35 12Q0 20-36 12Z',ink,3.5,'#b9bcc4')+line('M-20-10Q-10-22 4-22','#e3e5ea',5)+line('M10-4l8 7M-14 4l9-2','#8f939d',3));
const pool=(x,y,w,h)=>oval(x,y,w+5,h+4,'#d9b36c')+oval(x,y,w,h,'#7cc8ee')+line(`M${x-w*.6} ${y-h*.2}q${w*.2}-${h*.5} ${w*.45}-${h*.5}M${x+w*.25} ${y+h*.4}q${w*.2} 0 ${w*.35}-${h*.3}`,'#e4f6ff',4);
const bird=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,line('M-20 4L-38-4L-34 10Z',ink,3,'#4a9fd8')+ring(0,0,22,17,'#6cbcf0',3)+line('M-8 0Q4-22 12-24Q12-4 2 6Z',ink,3,'#4a9fd8')+line('M20-6L33-2L20 4Z',ink,2.6,'#ffb335')+oval(12,-6,2.6,3.4,ink)+line('M-4 17v7M5 17v7',ink,3));
// 楼梯：三级，最上面是一直往右伸的高台
const STEP=[[110,142],[165,114],[220,86]];
const SCENES={
  stone:[road()+rock(205,158),''],
  puddle:[road()+pool(205,167,96,15),''],
  stairs:[road(-900,120)+`<path d="M110 190V142H165V114H220V86H1300V190Z" fill="#e2b06f"/><path d="M220 86H1300V104H220Z" fill="#f3d9a0"/>`+
      line('M110 190V142H165V114H220V86H1300M110 190H1300',ink,3.5)+STEP.map(([x,y],i)=>line(`M${x+3} ${y+4}H${i<2?x+52:1300}`,'#fff0c9',5)).join(''),
    ['M116 141V137','M171 113V109','M226 85V80','M322 85V68'].map(d=>line(d,ink,9)+line(d,'#f0705c',4)).join('')+
      line('M102 144L250 68H334',ink,12)+line('M102 144L250 68H334','#f0705c',6)],
  bridge:[road()+`<path d="M192 58Q146 96 130 150Q124 190 126 260Q124 420 60 900H380Q290 420 290 260Q292 190 278 150Q262 96 214 58Q203 52 192 58Z" fill="#7cc8ee" stroke="#5a9f6a" stroke-width="5"/>`+
      line('M176 116q12-6 24 0t24 0M150 206q14-6 28 0t28 0t28 0','#e4f6ff',4)+
      `<path d="M104 156H304V179H104Z" fill="#c98a4c" stroke="${ink}" stroke-width="4"/>`+line([134,164,194,224,254,284].map(x=>`M${x-5} 157V178`).join(''),'#8f5a2b',3)+line('M108 161H300','#e6b276',4)+
      line('M345 146V98',ink,14)+line('M345 145V99','#c98a4c',7)+bird(345,76,.9)+line('M374 54l4-9M384 66l9-4','#4a9fd8',4),'']
};

/* ---------- 选项卡上的小画，画在 125×100 里 ---------- */
const icon=body=>svg(body,'0 0 125 100');
const tiny=(x,y,s,o,turn=0)=>group(`translate(${x} ${y}) scale(${s}) rotate(${turn} 50 100)`,critter('duck',o));
const arrow=(d,head)=>line(d,'#e9562a',7)+line(head,'#e9562a',7);
const dash=line('M6 40h24M0 58h26M8 76h20','#7cc8ee',6);
const miniStairs=line('M34 96V80H62V64H90V48H122V96Z',ink,3.5,'#e2b06f');
const HOW={
  around:icon(rock(62,46,.95)+arrow('M10 60Q30 94 64 92T112 62','M96 64L113 60L117 77')),
  run:icon(dash+tiny(36,2,.7,{up:true,moods:['joy']},16)),
  slow:icon([[4,46],[43,22],[82,46]].map(([x,y])=>group(`translate(${x} ${y}) rotate(90 20 20) scale(.4)`,footprint())).join('')),
  rail:icon(miniStairs+tiny(36,0,.55,{moods:['joy']})+line('M20 78L74 44H118',ink,10)+line('M20 78L74 44H118','#f0705c',5)),
  jump:icon(miniStairs+tiny(66,-8,.42,{up:true,moods:['joy']})+line('M14 84Q16 34 60 30','#7cc8ee',6)),
  down:icon(group('translate(22 -14) scale(.72)',headOf('duck',['idle']))+arrow('M106 24V62','M95 53L106 65L117 53')+group('translate(27 60) scale(.36)',footprint())+group('translate(63 60) scale(.36)',footprint())),
  bird:icon(bird(60,54,1.4)+line('M100 22l5-9M110 34l10-4','#4a9fd8',5))
};
const stepIcon=icon(group('translate(14 6) scale(.84)',footprint())+arrow('M88 50H114','M104 38L116 50L104 62'));

/* ---------- 奶奶家 ---------- */
const nanaArt=svg(critter('duck',{moods:['joy']})+ring(50,27,15,10,'#ece6f0')+line('M40 26q10 6 20 0','#c9bfd2',2.5)+
  ring(36,54,10,10,'none',3,'#b0578d')+ring(64,54,10,10,'none',3,'#b0578d')+line('M46 53q4-3 8 0','#b0578d',3)+
  line('M29 86Q50 98 71 86L75 98Q50 112 25 98Z',ink,3,'#c78be0'),'0 0 100 130');
const houseArt=svg(oval(100,190,100,9,'#2f5a2b22')+line('M28 88V188H172V88',ink,5,'#fff0cf')+line('M10 94L100 20L190 94Z',ink,5,'#f0705c')+line('M36 84L100 32L164 84','#ff9f8e',5)+
  line('M78 188V130Q100 108 122 130V188Z',ink,4.5,'#8ecbe6')+oval(113,156,3.5,3.5,ink)+ring(100,72,13,13,'#bfe8fb',4)+line('M100 60V84M88 72H112',ink,3)+flower(46,176,1.1,'#ff9ecb')+flower(154,176,1.1),'0 0 200 200');
const handsArt=svg(tiny(20,30,1.25,{moods:['joy']})+tiny(134,30,1.25,{moods:['joy']})+line('M124 158Q144 172 164 158',ink,16)+line('M124 158Q144 172 164 158','#ffd84a',9)+
  [30,120,210].map(x=>group(`translate(${x} 200) scale(.26)`,footprint('#ffffffc0','#6bb3c9'))).join(''),'0 0 280 230');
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
