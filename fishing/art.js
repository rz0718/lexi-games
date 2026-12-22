// 池塘边的画面都画在同一张 400×300 的「舞台」坐标里：小猫、鱼竿、鱼线、鱼漂、小桶
// 各是一块，但坐标相通，所以鱼线能从竿尖一直连到鱼漂。
const ink='#50302a',fur='#ffb648',stripe='#ee8d2b',cream='#fff3d9';
const ring=(x,y,w,h,c,sw=4,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
// 有描边的圆胳膊、圆尾巴：粗的深色线上再压一条细的浅色线。
const limb=(d,c,w)=>line(d,ink,w+7)+line(d,c,w);
// 每块在舞台里占的格子 [x, y, 宽, 高]，按钮的位置和它的 viewBox 都用这一组数。
const boxes={cat:[104,56,146,174],float:[250,96,146,190],bucket:[0,128,104,100]};
const boxed=(name,body)=>svg(body,boxes[name].join(' '));
// 竿尖、鱼漂、提起来以后鱼挂着的地方、小桶口。
const TIP=[300,62],FLOAT=[300,222],HANG=[250,138],PAIL=[50,150];

function kitty(sleep=false){
 const head=`<g class="head">
 ${line('M136 106L130 62L163 85Z',ink,4,fur)}${line('M141 95L139 75L153 86Z','#ffa39a',2,'#ffa39a')}
 ${line('M181 85L214 62L208 106Z',ink,4,fur)}${line('M191 86L205 75L203 95Z','#ffa39a',2,'#ffa39a')}
 ${line('M127 120C127 70 217 70 217 120C217 168 127 168 127 120Z',ink,4,fur)}
 ${line('M163 87v8M172 85v11M181 87v8',stripe,4.5)}${line('M131 110h9M130 119h7M213 110h-9M214 119h-7',stripe,3.6)}
 ${oval(172,136,17,11.5,cream)}
 ${line('M135 131l-15 -3M135 138l-14 3M209 131l15 -3M209 138l14 3',ink,2.4)}
 ${sleep?face(172,123,1.2,ink,true):faces(172,123,1.2,ink)}${oval(172,125.5,4,2.7,'#e8705f')}</g>`;
 return boxed('cat',`
 ${oval(166,214,64,7,'#2f6b3a38')}
 <g class="tail">${limb('M140 200Q108 210 107 184Q107 165 120 158',fur,11)}${line('M108.5 174Q110 163 120 158',cream,11)}</g>
 ${line('M138 206C125 176 140 140 172 140C204 140 217 176 206 206Q172 215 138 206Z',ink,4,fur)}
 ${oval(172,185,19,21,cream)}
 ${ring(150,207,15,8.5,cream,3.5)}${ring(194,207,15,8.5,cream,3.5)}
 ${line('M145 205v5M151 206v5M189 206v5M195 205v5',ink,2)}
 ${line('M144 151Q172 168 200 151L203 161Q172 181 141 161Z','#2a6a99',3.5,'#4aa7e3')}
 ${line('M151 163L140 182L152 178L157 189L163 167Z','#2a6a99',3.5,'#4aa7e3')}
 ${head}
 <g class="rod">${line('M176 200L246 130Q282 92 300 62',ink,6.5)}${line('M176 200L246 130Q282 92 300 62','#e2b06a',3)}
 ${line('M174 202L198 178',ink,11)}${line('M174 202L198 178','#e9562a',6.5)}${oval(300,62,3.4,3.4,ink)}</g>
 ${limb('M158 163Q170 183 189 185',fur,10)}${limb('M192 160Q203 161 208 169',fur,10)}
 ${ring(192,184,8.5,7.5,cream,3.5)}${ring(208,169,8.5,7.5,cream,3.5)}
 ${sleep?'<g class="zz" fill="#2d6387" font-weight="900"><text x="222" y="96" font-size="28">Z</text><text x="242" y="72" font-size="20">z</text></g>':''}`);
}
// 一条头朝上的小鱼：钓上来时挂在线上、进了桶里探出头，都是它。
// 三条鱼颜色、大小都不一样，好让乐心指认：小黄鱼、红鱼、大蓝鱼（game.js 里的 FISH）。
const shades=[['#ffcd2e','#fff1b8'],['#ff6b5b','#ffd3cc'],['#3f9fe0','#d3f0ff']];
const fishSize=[.7,.85,1];
function fishUp([c,light]=['#fffef5','#fffef5'],edge=ink,eye=ink){
 return line('M20 42L7 60Q20 53 33 60Z',edge,3,c)+line('M9 25Q-1 30 5 41Z',edge,3,c)+line('M31 25Q41 30 35 41Z',edge,3,c)+
 ring(20,25,13,21,c,3,edge)+oval(20,33,7,10,light)+
 [14.5,25.5].map(x=>oval(x,18,2.3,3,eye)+oval(x-.7,17,.8,1,'#fff')).join('')+
 oval(10.5,24,2.6,1.7,'#ff9482')+oval(29.5,24,2.6,1.7,'#ff9482')+line('M16 24.5q4 4.5 8 0',eye,2);
}
// 小一点的鱼：画布放大，鱼贴着底边居中，看起来就小了。
function fishIcon(i){
 const k=i<0?fishSize[1]:fishSize[i],w=46/k,h=64/k;
 return svg(i<0?fishUp(undefined,'#8fc3d6','#8fc3d6'):fishUp(shades[i]),`${(20-w/2).toFixed(1)} ${(64-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
}
function pail(n=0){
 const fish=Array.from({length:n},(_,i)=>group(`translate(${[17,31,48][i]} ${[137,128,124][i]}) scale(${[.55,.68,.8][i]})`,`<g class="n" style="--i:${i}">${fishUp(shades[i])}</g>`)).join('');
 return boxed('bucket',`
 ${oval(50,213,38,6,'#2f6b3a38')}
 ${ring(50,160,33,9,'#3a80b2')}${oval(50,163,27,5.5,'#c5ecf9')}
 ${fish}
 ${line('M17 160Q50 178 83 160L76 206Q50 217 24 206Z',ink,4,'#6fb9ea')}
 ${line('M22 184Q50 198 78 184','#3a80b2',5)}${line('M29 177L32 201','#bfe4f8',5)}
 ${oval(17,161,4.5,4.5,ink)}${oval(83,161,4.5,4.5,ink)}`);
}
// 鱼漂、水圈和「拉」字。鱼线画到鱼漂肚子里，鱼漂一沉一沉时线头不会露出来。
function bobber(){
 return boxed('float',`
 <g class="rings">${[[20,5],[33,8]].map(([w,h])=>`<ellipse cx="300" cy="237" rx="${w}" ry="${h}" stroke="#fffef4" stroke-width="3" opacity=".85"/>`).join('')}</g>
 <g class="bob">${line('M300 211V197',ink,3.2)}${oval(300,195,4,4,'#ffd23f')}
 <path d="M288 222A12 13 0 0 1 312 222Z" fill="#f0503c"/><path d="M288 222A12 13 0 0 0 312 222Z" fill="#fffef4"/>
 ${ring(300,222,12,13,'none',3.5)}${line('M288.5 222H311.5',ink,3)}${line('M294 214q3 -4 7 -4','#ffb3a6',3)}</g>
 ${oval(300,236,16,4.5,'#7fcdeacc')}
 <g class="pull">${line('M322 175L309 200L336 186Z','#e9562a',5,'#fffef4')}<circle cx="347" cy="148" r="38" fill="#fffef4" stroke="#e9562a" stroke-width="5"/>
 ${line('M324 176L312 197L334 185Z','#fffef4',1,'#fffef4')}
 <text x="347" y="164" text-anchor="middle" font-size="46" font-weight="900" fill="#e9562a" stroke="none">拉</text></g>`);
}
function rigging(){
 return svg(`<g class="rest">${line(`M${TIP}Q302 140 ${FLOAT}`,ink,1.8)}</g><g class="up">${line(`M245 31L${HANG[0]} 108`,ink,1.8)}</g>`,'0 0 400 300');
}
function lily(x,y,s,bloom){
 return group(`translate(${x} ${y}) scale(${s})`,
 ring(0,0,22,8.5,'#62b96d',2.5,'#3b8c52')+'<path d="M5 0L21.5 -3.6V2.6Z" fill="#79cbea"/>'+line('M-14 1q7 -4 13 -2','#8fd58a',2.5)+
 (bloom?group('translate(-7 -5)',[-38,0,38].map(a=>group(`rotate(${a})`,oval(0,-7,4.2,8,'#ff9ecb'))).join('')+oval(0,-2,3.6,3,'#ffd23f')):''));
}
const tuft=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-3 -9 -8 -12M0 0q0 -10 1 -16M0 0q4 -8 9 -11','#7dbd55',3.2));
const reed=(x,y,top,lean)=>line(`M${x} ${y}Q${x+lean*.3} ${(y+top)/2} ${x+lean} ${top}`,'#5a9a4c',4)+group(`rotate(${lean*.7} ${x+lean} ${top})`,ring(x+lean,top-8,5,13,'#9a5f36',2.5,'#6d4024'));
// 岸：小猫坐的草地从左边一直铺过来，在鱼漂前面斜下去，屏幕下半边都是草。
function shore(){
 const bank='M-3000 222Q-600 204 60 210Q170 210 214 216Q236 222 262 246Q330 300 520 322Q1200 346 3000 336';
 return svg(`
 ${[[-70,150,1,1],[-168,188,.9,0],[-310,146,1.1,1],[-455,190,1,0],[372,250,.95,1],[462,212,.9,0],[548,262,1.1,1],[660,196,1,0],[790,250,1.05,1]].map(a=>lily(...a)).join('')}
 ${reed(30,214,96,12)}${reed(18,214,112,-9)}${line('M24 214Q40 170 58 150M22 214Q8 180 -6 168','#6fb35a',5)}
 <path d="${bank}V3000H-3000Z" fill="#bfe57a"/>${line(bank,'#98d268',5)}
 ${line('M226 232Q246 252 268 266','#e2f5a6',4)}
 ${tuft(100,219)}${tuft(232,236,.9)}${tuft(8,240,1.1)}${tuft(120,262,.9)}${tuft(-90,236)}${tuft(-240,262,1.1)}
 ${flower(34,262,.62)}${flower(246,278,.55,'#ffd7e2','#ff8fb1')}${flower(384,392,.6,'#fff','#ffbb39')}${flower(-150,250,.62,'#ffd7e2','#ff8fb1')}${flower(560,400,.62)}
 ${flower(70,378,.62,'#ffd7e2','#ff8fb1')}${flower(300,372,.6)}${flower(176,420,.62)}${flower(360,452,.6,'#ffd7e2','#ff8fb1')}${flower(40,470,.6)}${tuft(230,356)}${tuft(96,410)}${tuft(318,418,.9)}${tuft(200,486)}`,'0 0 400 300');
}
function butterfly(){
 const wing=line('M48 50C32 12 2 20 11 46C15 58 36 57 48 50Z',ink,3.5,'#ff9ecb')+line('M48 52C30 53 17 66 26 79C35 89 46 71 48 52Z',ink,3.5,'#ffc93c')+oval(25,38,5.5,5.5,'#fffef4')+oval(33,68,3.5,3.5,'#fffef4');
 return svg(`<g class="wing">${wing}</g><g class="wing">${group('translate(100 0) scale(-1 1)',wing)}</g>
 ${line('M48 32Q45 20 38 18M52 32Q55 20 62 18',ink,2.6)}${oval(50,56,4.6,16,ink)}${oval(50,37,6.5,6.5,ink)}${oval(47.6,36,1.3,1.6,'#fff')}${oval(52.4,36,1.3,1.6,'#fff')}`);
}
/* ---------- 远景 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
const cloudy=svg(cloud,'0 0 100 42');
function tree(x,y,s,c){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-121','#986238',21)+line('M0 -49L-39 -89M0 -88L30 -111','#986238',11)+
 line('M-23 -76C-120 -72 -102 -174 -70 -189C-66 -289 46 -289 53 -206C125 -196 92 -94 46 -99Q25 -69 -23 -76Z',c,2,c)+
 line('M-8 -79V-167M-8 -126L-42 -158M-8 -105L32 -147','#3d8355',7)+
 oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
function grove(){
 return svg(tree(96,292,.98,'#47a469')+tree(232,296,.7,'#62bc69')+oval(20,292,44,24,'#6fbf6c')+oval(160,296,40,20,'#84cc70')+oval(300,296,36,18,'#6fbf6c'),'-30 0 366 310');
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
// 天、远岸、水面：横向拉伸也不走样的东西才放这里，树和云单独摆。
function backdrop(){
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset="1" stop-color="#eefbe0"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#aee7f6"/><stop offset=".45" stop-color="#74cbec"/><stop offset="1" stop-color="#5fbde6"/></linearGradient></defs>
 <rect width="1200" height="260" fill="url(#sky)"/>
 <path d="M0 214Q150 150 330 196T640 186T960 198T1200 172V260H0Z" fill="#a9e0b4"/>
 <rect y="238" width="1200" height="362" fill="url(#water)"/>
 <path d="M0 226Q200 208 420 224T820 220T1200 222V262Q900 270 600 262T0 266Z" fill="#5fb7d455"/>
 <path d="M0 226Q200 208 420 224T820 220T1200 222V246Q900 253 600 246T0 249Z" fill="#8ed489"/>
 ${[[150,300,62,3],[470,330,84,3.5],[930,306,70,3],[720,410,92,4],[240,452,74,4],[1050,440,82,4],[560,505,96,4.5],[90,380,50,3.5],[1130,355,46,3]].map(([x,y,w,h])=>oval(x,y,w,h,'#ffffff66')).join('')}
 <path d="M0 552Q300 536 600 548T1200 542V600H0Z" fill="#bfe57a"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
const drop=svg('<path fill="currentColor" d="M50 6Q84 52 84 68A34 30 0 0 1 16 68Q16 52 50 6Z"/>');
const catIcon=svg(line('M17 44L15 10L42 25Z',ink,5,fur)+line('M58 25L85 10L83 44Z',ink,5,fur)+ring(50,56,40,35,fur,5)+oval(50,69,14,9,cream)+face(50,58,.92)+oval(50,60,3.4,2.4,'#e8705f'));
