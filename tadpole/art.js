const ink='#50302a';
// 浮在水面的荷叶：角色脚下、池塘里都用它。
const lily=(x,y,w=86,h=16)=>oval(x,y+2,w,h,'#439a55')+oval(x,y-1,w-3,h-2,'#6cc56b')+
 line(`M${x} ${y-1}L${x-w*.62} ${y-h*.5}M${x} ${y-1}L${x+w*.68} ${y-h*.28}M${x} ${y-1}L${x+w*.2} ${y+h*.62}M${x} ${y-1}L${x-w*.3} ${y+h*.6}`,'#4fa85c',2.4);
const wave=(x,y,w)=>line(`M${x} ${y}q${w/4} -5 ${w/2} 0t${w/2} 0`,'#ffffffb0',3.4);

// 小蝌蚪：尾巴会摆；后腿、前腿先画好，长大一步（data-grow）才露出来。
function tadpole(){
 const rim='#3c4a68',skin=d=>`<path class="skin" d="${d}" stroke="${rim}" stroke-width="4"/>`;
 return svg(`
 ${oval(108,140,74,7,'#ffffff59')}
 <g class="tail">${skin('M94 58Q56 54 33 71Q19 80 6 64Q13 87 6 112Q20 99 36 101Q60 107 96 103Z')}${line('M28 86Q52 79 80 83','#ffffff66',4)}</g>
 <g class="leg leg-b">${skin('M104 106Q80 103 77 122Q75 135 88 136H112Q118 134 114 128Q104 127 101 123Z')}</g>
 <ellipse class="skin" cx="130" cy="80" rx="54" ry="46" stroke="${rim}" stroke-width="4"/>
 ${oval(132,105,30,15,'#ffffff3d')}
 ${line('M95 59q8 -13 24 -17','#ffffff75',5)}
 <g class="leg leg-f">${skin('M151 110Q146 128 155 135H173Q179 133 175 128Q167 127 166 112Z')}</g>
 ${faces(134,76,1.2,'#2c3550')}`,'0 0 200 150');
}

// 青蛙的脸自己画：眼睛在头顶的两个鼓包上，嘴巴又宽又低。三种表情的开关和 faces() 一样。
function frogFace(m){
 const eyes=[-1,1].map(k=>{
  const x=100+27*k;
  return m==='sleep'?line(`M${x-8} 38q8 9 16 0`,ink,3.4):
   m==='joy'?line(`M${x-8} 44q8 -13 16 0`,ink,3.6):
   `<g class="eye">${oval(x,40,5.6,7.6,ink)+oval(x-1.8,37,1.8,2.4,'white')}</g>`;
 }).join('');
 const mouth=m==='joy'?line('M77 82Q100 114 123 82Z',ink,3.2,'#e8553f'):m==='wow'?oval(100,91,7,8.5,ink):
  m==='sleep'?line('M88 86Q100 94 112 86',ink,3.2):line('M74 83Q100 103 126 83',ink,3.4);
 return eyes+oval(56,84,9,5.5,'#ff9482')+oval(144,84,9,5.5,'#ff9482')+oval(94,65,1.7,1.7,'#2f7d49')+oval(106,65,1.7,1.7,'#2f7d49')+mouth;
}
function frogBody({kid=false,sleep=false,arms=true,pad=true}={}){
 const g=kid?'#a9e27e':'#6cc37c',deep=kid?'#8fd16a':'#4fae66',rim=kid?'#3f8a45':'#2f7d49';
 const shape=(d,c=g)=>line(d,rim,4,c),ring=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${rim}" stroke-width="4"/>`;
 return (pad?lily(100,170):'')+
 [-1,1].map(k=>ring(100+52*k,141,30,25,deep)+ring(100+60*k,164,25,8.5,g)+line(`M${100+60*k} 160v7M${100+72*k} 161v6M${100+48*k} 161v6`,rim,2.4)).join('')+
 shape('M56 150C44 96 72 84 100 84C128 84 156 96 144 150C138 172 62 172 56 150Z')+
 oval(100,142,27,23,'#f2fbbd')+
 (arms?[-1,1].map(k=>shape(`M${100-30*k} 122Q${100-41*k} 150 ${100-33*k} 167H${100-14*k}Q${100-9*k} 161 ${100-18*k} 157Q${100-20*k} 138 ${100-16*k} 124Z`)).join(''):'')+
 ring(73,40,21,21,g)+ring(127,40,21,21,g)+ring(100,76,62,42,g)+oval(73,40,19,19,g)+oval(127,40,19,19,g)+
 line('M52 62q6 -9 13 -11',kid?'#d3f5a8':'#a5e4a5',5)+
 [73,127].map(x=>`<circle cx="${x}" cy="40" r="13.5" fill="#fffef4" stroke="${rim}" stroke-width="2.4"/>`).join('')+
 (sleep?frogFace('sleep'):['idle','joy','wow'].map(m=>`<g class="f-${m}">${frogFace(m)}</g>`).join(''))+
 (kid?'':flower(153,20,.85,'#ffa9c4','#ffd24a'));
}
const frog=o=>svg(frogBody(o),'0 0 200 190');
// 结局：妈妈把小青蛙抱在怀里。
function hug(sleep){
 const arm=d=>line(d,'#2f7d49',19)+line(d,'#6cc37c',11.5);
 return svg(lily(100,180,96,17)+frogBody({sleep,arms:false,pad:false})+
  group('translate(52 106) scale(.48)',frogBody({kid:true,sleep,pad:false}))+
  arm('M60 116Q40 146 66 160')+arm('M140 116Q160 146 134 160')+
  (sleep?'<g class="zz" fill="#2c6a86" font-weight="900"><text x="170" y="30" font-size="26">Z</text><text x="188" y="8" font-size="18">z</text></g>':''),'0 -12 200 212');
}

function duckMom(){
 const rim='#8a5a3c';
 return svg(`
 ${oval(104,160,88,9,'#ffffff59')}${wave(8,166,34)}${wave(160,168,34)}
 ${line('M38 118C38 84 84 92 120 96C150 99 168 86 186 66C192 110 172 151 118 153C68 155 38 146 38 118Z',rim,4,'#fffdf3')}
 ${line('M94 112Q130 99 156 110Q144 140 104 133Z',rim,3.4,'#f5ead0')}
 ${line('M112 121Q128 116 142 119M112 128Q124 126 134 128',rim,2.4)}
 <g class="head">${`<ellipse cx="62" cy="62" rx="40" ry="38" fill="#fffdf3" stroke="${rim}" stroke-width="4"/>`}
 ${line('M38 44q5 -9 14 -12','#ffffff',5)}
 ${faces(62,56,1.12,ink)}
 ${line('M40 67Q62 55 84 67Q89 82 62 84Q35 82 40 67Z','#c9651b',3.4,'#ffa02e')}
 ${line('M50 74Q62 80 74 74','#c9651b',2.6)}
 ${flower(88,30,.78,'#ffa9c4','#ffd24a')}</g>`,'0 0 200 180');
}
function fishy(){
 const rim='#b8472a';
 return svg(`
 ${[[18,44,7],[32,22,4.5],[10,18,3]].map(([x,y,r])=>`<circle class="bub" cx="${x}" cy="${y}" r="${r}" fill="#ffffff55" stroke="#ffffffd0" stroke-width="2.4"/>`).join('')}
 <g class="fin">${line('M150 92L192 54Q183 92 194 132Z',rim,4,'#ffb347')}${line('M166 86L182 74M168 98L184 110',rim,2.4)}</g>
 ${line('M88 50Q110 20 140 46Z',rim,4,'#ffb347')}${line('M100 132Q114 156 130 134Z',rim,4,'#ffb347')}
 ${line('M22 94C30 40 132 34 160 92C134 150 34 148 22 94Z',rim,4,'#ff8a4c')}
 ${line('M58 126Q96 140 132 121','#ffd2a0',7)}
 ${line('M112 70q11 11 0 24M130 76q9 9 0 20','#ffb58a',3.4)}
 ${line('M40 68q8 -13 24 -17','#ffb58a',5)}
 ${line('M100 104Q122 108 117 126Q102 122 100 104Z',rim,3.4,'#ffb347')}
 ${faces(72,86,1.15,ink)}`,'0 0 200 180');
}
function turtleArt(){
 const dark='#315741';
 return svg(`
 ${oval(104,160,86,9,'#ffffff59')}${wave(10,167,32)}${wave(162,167,32)}
 ${line('M166 122Q188 118 194 106Q180 104 164 110Z',dark,4,'#8ccf60')}
 ${line('M148 130Q174 152 186 132Q176 116 152 116Z',dark,4,'#8ccf60')}
 ${oval(78,112,22,16,'#b1dd63')}
 ${line('M58 128C64 44 172 44 178 128Z',dark,4,'#2d9462')}
 ${line('M92 128L104 98L134 98L146 128M104 98L96 74M134 98L144 74M96 74Q118 62 144 74',dark,3.4)}
 ${line('M106 100H132L140 124H98Z','#59b763',2,'#59b763')}
 ${line('M74 96Q82 74 100 66','#85cf69',6)}
 ${line('M52 122Q116 111 182 122Q193 126 184 137Q116 148 54 137Q43 133 52 122Z',dark,4,'#ffda66')}
 ${line('M70 136Q56 164 86 158L100 138Z',dark,4,'#a8d95e')}
 <g class="head">${line('M8 86C8 42 84 40 88 86C92 132 8 130 8 86Z',dark,4,'#b1dd63')}
 ${line('M22 66q6 -10 16 -12','#def394',5)}
 ${faces(48,84,1.08,'#2b4937')}</g>`,'0 0 200 180');
}

// 线索小图
const clueEyes=[28,72].map(x=>oval(x,52,27,27,'#6cc37c')+`<circle cx="${x}" cy="50" r="20" fill="#fffef4" stroke="#2f7d49" stroke-width="3"/>`+oval(x,51,8.5,11.5,ink)+oval(x-2.6,47,2.5,3.2,'white')).join('');
const clueLegs=line('M35 38L17 23M65 38L83 23M35 64L15 79M65 64L85 79','#2f7d49',16)+line('M35 38L17 23M65 38L83 23M35 64L15 79M65 64L85 79','#6cc37c',10)+
 `<ellipse cx="50" cy="51" rx="21" ry="27" fill="#6cc37c" stroke="#2f7d49" stroke-width="3.4"/>`+oval(50,55,11,15,'#f2fbbd')+
 [[14,20],[86,20],[12,82],[88,82]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#a9e27e" stroke="#2f7d49" stroke-width="3"/>`).join('');

/* ---------- 池塘 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function shore(){
 const edge='M0 200V189Q50 179 100 189'+Array.from({length:11},(_,i)=>`T${(i+2)*100} 189`).join('')+'V200Z';
 const bush=(x,y,s,c)=>group(`translate(${x} ${y}) scale(${s})`,oval(0,0,30,20,c)+oval(-24,6,20,14,c)+oval(24,7,22,14,c));
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a5e2fb"/><stop offset=".75" stop-color="#eefbe0"/></linearGradient></defs>
 <rect width="1200" height="200" fill="url(#sky)"/>
 ${[[60,34,1],[330,52,.8],[560,28,1.05],[790,56,.75],[1010,30,1]].map(([x,y,s])=>group(`translate(${x} ${y}) scale(${s})`,cloud)).join('')}
 <path d="M0 150Q120 96 260 132T520 124T780 130T1010 120T1200 112V200H0Z" fill="#9bdba6"/>
 ${[[90,150,1.1],[420,146,.9],[700,150,1.2],[960,144,1],[1150,148,1.1]].map(([x,y,s],i)=>bush(x,y,s,i%2?'#62bc69':'#47a469')).join('')}
 <path d="M0 166Q150 142 320 162T640 156T960 160T1200 152V200H0Z" fill="#b5e27a"/>
 ${[[60,176],[200,171],[345,177],[870,176],[1010,171],[1140,176]].map(([x,y],i)=>flower(x,y,.62,i%2?'white':'#ffc9d9',i%2?'#ffad20':'#ffcf43')).join('')}
 <path d="${edge}" fill="#aee6ee"/>`,'0 0 1200 200','preserveAspectRatio="xMidYMax slice"');
}
function ripples(){
 return svg(Array.from({length:40},(_,i)=>wave((i*287+60)%1180,18+((i*97)%13)*45+(i%3)*9,36+(i%4)*12).replace('#ffffffb0','#ffffff70')).join(''),'0 0 1200 600','preserveAspectRatio="xMidYMid slice"');
}
function lotus(x,y,s=1){
 const petal=(r,c)=>group(`rotate(${r})`,line('M0 0Q-13 -22 0 -43Q13 -22 0 0Z','#e0668f',2,c));
 return group(`translate(${x} ${y}) scale(${s})`,petal(-64,'#ff9fbd')+petal(64,'#ff9fbd')+petal(-33,'#ffb5cc')+petal(33,'#ffb5cc')+petal(0,'#ffd3e0')+oval(0,-3,6,3.4,'#ffd24a'));
}
const pad=bloom=>svg(lily(60,58,56,17)+(bloom?lotus(60,54,.95):''),'0 0 120 80');
const reeds=svg(
 line('M40 220Q30 150 4 118Q32 160 48 220Z','#4f9a4d',2,'#6cc56b')+line('M60 220Q76 160 98 150Q76 178 68 220Z','#4f9a4d',2,'#6cc56b')+
 line('M52 220Q47 120 54 40M27 220Q30 150 20 92M74 220Q72 160 85 112','#4f9a4d',5)+
 '<rect x="46" y="24" width="15" height="48" rx="7.5" fill="#8a5632"/><rect x="13" y="76" width="13" height="40" rx="6.5" fill="#9a6238" transform="rotate(-6 20 95)"/><rect x="79" y="100" width="12" height="36" rx="6" fill="#8a5632" transform="rotate(10 85 118)"/>'+
 line('M53.5 24V12M19 76l-1 -10M86.500 100l2 -9','#8a5632',3),'0 0 100 220');
const dragonfly=svg('<g class="wing">'+group('rotate(-20 50 24)',oval(52,18,24,8,'#ffffffc0'))+group('rotate(16 42 24)',oval(38,18,21,7,'#ffffff99'))+'</g>'+
 line('M16 36H76','#3b7fb8',6)+oval(82,35,7,7,'#2f6aa0')+oval(85,33,2,2,'white'),'0 0 100 60');
