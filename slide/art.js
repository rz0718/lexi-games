// 排队滑滑梯的画。舞台 400×300：梯子在中间，滑道往右下，左边是排队的地方，地面在 y≈262。
function slideArt(){
  const chute='M250 104Q282 108 304 160T384 246';
  return svg(`${oval(290,264,108,8,'#2f5a2b22')}
  ${line('M244 112V260M304 168V258',ink,13)+line('M244 112V258M304 168V256','#8ecbe6',6)}
  ${line(chute,ink,30)+line(chute,'#ffc93c',22)+line('M254 100Q288 106 310 158T386 240','#ffe27a',5)}
  ${line('M206 262V74M236 262V74',ink,12)+line('M206 260V74M236 260V74','#f0705c',6)}
  ${[238,212,186,160,134].map(y=>line(`M206 ${y}H236`,ink,11)+line(`M206 ${y}H236`,'#fffef4',5)).join('')}
  ${line('M200 106H262',ink,15)+line('M200 106H262','#f0705c',8)}
  ${line('M206 74Q206 62 221 62T236 74',ink,12)+line('M206 74Q206 62 221 62T236 74','#f0705c',6)}`,'0 0 400 300');
}
// 地上排队的脚印：告诉大家从哪儿排起
const lane=svg(`<path d="M-34 270H196" stroke="#fffef4" stroke-width="7" stroke-dasharray="15 12"/>${line('M184 281l13-11l-13-11','#fffef4',7)}`,'0 0 400 300');
const placeMark=svg(`<ellipse cx="50" cy="50" rx="44" ry="44" fill="#fffef4b0" stroke="#e9562a" stroke-width="5" stroke-dasharray="12 10"/>`);
const riderArt=k=>svg(`<g class="stand">${critter(k)}</g><g class="wee">${critter(k,{up:true,moods:['joy']})}</g>`,'0 0 100 130');
const pending=svg(ring(50,50,28,28,'#ffffff8c',7,'#6bb3c9'));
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
