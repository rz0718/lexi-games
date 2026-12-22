// 袋鼠妈妈和小袋鼠的画。妈妈侧着身子朝右站（240×250），肚子上的口袋朝着我们。
const ink='#5a3620',fur='#dd9a58',shade='#c8843f',cream='#f9e1b8',pocket='#f3cc94',pink='#f6b3a0',kid='#ecbb80',kidShade='#d9a468';
// 有描边的圆胳膊、圆脖子：粗的深色线上再压一条细的毛色线。
const limb=(d,w=11,c=fur)=>line(d,ink,w+7)+line(d,c,w);
const egg=(x,y,rx,ry,turn,c,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${turn} ${x} ${y})" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
// 袋鼠的脸朝右，鼻子在最前面，共用的 face() 放不上去，这里自己画。
// pts 是两只眼睛的位置；醒着时三种表情都画上（f-idle / f-joy / f-wow），由 play.js 的 mood() 换着显示。
function eyes(pts,sleep,s=1){
 const one=(m,[x,y])=>m==='sleep'?line(`M${x-5*s} ${y}q${5*s} ${4.5*s} ${10*s} 0`,ink,3*s):
  m==='joy'?line(`M${x-5.5*s} ${y+2.5*s}q${5.5*s} ${-8.5*s} ${11*s} 0`,ink,3.2*s):
  `<g class="eye">${oval(x,y,(m==='wow'?5:4.2)*s,(m==='wow'?6.4:5.6)*s,ink)}${oval(x-1.3*s,y-1.9*s,1.4*s,1.8*s,'#fff')}</g>`;
 const pair=m=>pts.map(p=>one(m,p)).join('');
 if(sleep)return pair('sleep');
 return ['idle','joy','wow'].map(m=>`<g class="f-${m}">${pair(m)}</g>`).join('');
}
// 嘴：长在鼻子下面。
const lips=(x,y,s,sleep)=>sleep?line(`M${x-6*s} ${y}q${6*s} ${4*s} ${12*s} 0`,ink,2.6*s):
 `<g class="f-idle">${line(`M${x-7*s} ${y}q${7*s} ${6*s} ${14*s} ${-2*s}`,ink,2.6*s)}</g>`+
 `<g class="f-joy">${line(`M${x-8*s} ${y-2*s}Q${x} ${y+13*s} ${x+8*s} ${y-4*s}Z`,ink,2.4*s,'#e8553f')}</g>`+
 `<g class="f-wow">${oval(x,y+2*s,3.6*s,4.4*s,ink)}</g>`;
// 口袋里的小袋鼠：只画头、耳朵和搭在袋口的小手。身子在口袋里面，看不见。
function tucked(sleep){
 const ear=(d,inner)=>line(d,ink,3,kid)+`<path d="${inner}" fill="${pink}"/>`;
 return ear('M152 152Q154 136 165 131Q169 145 160 156Z','M156 150Q157 141 163 137Q165 145 159 152Z')+
  ear('M139 154Q128 141 133 128Q147 137 148 152Z','M140 149Q134 141 136 134Q144 140 145 149Z')+
  `<circle cx="147" cy="167" r="15.5" fill="${kid}" stroke="${ink}" stroke-width="3.5"/>`+
  `<ellipse cx="159" cy="173" rx="9.5" ry="7" fill="${cream}" stroke="${ink}" stroke-width="2.6"/>`+oval(166.5,170,3.2,2.8,ink)+
  oval(136,172,4,2.8,pink)+eyes([[142,163],[153,162]],sleep,.66)+lips(158,176,.5,sleep);
}
const paws=`<ellipse cx="133" cy="182" rx="6" ry="4.6" fill="${kid}" stroke="${ink}" stroke-width="2.6"/><ellipse cx="160" cy="181" rx="6" ry="4.6" fill="${kid}" stroke="${ink}" stroke-width="2.6"/>`;
// 袋鼠妈妈。joey：in 小袋鼠藏在口袋里，口袋鼓鼓的 · ears 露出两只小耳朵 · head 探出头来 · none 口袋空了，瘪瘪的。
// sleep：妈妈和小袋鼠都闭着眼睛。
function mumArt(joey='in',sleep=false){
 const full=joey!=='none';
 const bag=full?'M113 171Q142 187 173 167Q186 213 150 223Q111 221 113 171Z':'M120 177Q143 188 167 173Q172 203 150 211Q123 211 120 177Z';
 const rim=full?'M113 171Q142 187 173 167':'M120 177Q143 188 167 173';
 const inside=joey==='head'?tucked(sleep):joey==='ears'?group('translate(0 21)',tucked(false)):'';
 const head=`<g class="head">
 ${line('M150 58Q130 32 140 8Q164 22 166 54Z',ink,4,fur)}<path d="M151 49Q141 33 145 19Q158 29 159 48Z" fill="${pink}"/>
 ${egg(160,78,30,27,0,fur)}
 ${egg(188,91,22,15,-6,cream,3.5)}${oval(205,84,6.5,5.6,ink)}
 ${oval(143,86,7.5,4.8,pink)}
 ${eyes([[152,70],[174,68]],sleep)}${lips(194,99,1,sleep)}</g>`;
 return svg(`
 ${oval(122,244,90,6,'#5a362024')}
 ${line('M94 166Q44 192 10 231Q5 242 18 242Q68 231 106 212Z',ink,4,fur)}
 ${line('M106 226Q102 244 116 244H180Q194 244 192 234Q190 226 172 226Z',ink,4,shade)}
 ${line('M170 54Q172 24 188 12Q196 34 184 58Z',ink,4,shade)}
 ${limb('M150 122Q172 124 184 138',10,shade)}
 ${limb('M138 118Q146 100 156 86',24)}
 ${egg(122,162,42,62,16,fur)}${line('M137 116L147 100',fur,23)}
 <ellipse cx="138" cy="168" rx="22" ry="42" transform="rotate(16 138 168)" fill="${cream}"/>
 ${egg(100,198,36,29,-18,fur)}
 ${line('M88 226Q84 244 98 244H164Q178 244 176 234Q174 226 156 226Z',ink,4,fur)}${line('M160 235h9M146 235h6',ink,2.6)}
 ${inside}
 ${line(bag,ink,3.6,pocket)}${line(rim,ink,5)}${full&&joey!=='head'?line('M128 200Q146 210 164 198','#e3b577',4):''}
 ${joey==='head'?paws:''}
 ${limb('M142 118Q164 116 178 128',10)}${oval(180,130,3,3,ink)}
 ${sleep?group('rotate(5 160 104)',head):head}
 ${sleep?'<g class="zz" fill="#8a5a8c" font-weight="900"><text x="204" y="50" font-size="34">Z</text><text x="226" y="26" font-size="22">z</text></g>':''}`,'0 0 240 250');
}
// 在外面的小袋鼠：整个身子，朝左对着妈妈，困得打哈欠。
const joeyBody=(yawn)=>
 line('M42 86Q16 102 6 122Q6 128 14 126Q38 118 52 106Z',ink,3.5,kid)+
 line('M50 118Q48 128 56 128H92Q100 128 98 122Q96 118 86 118Z',ink,3.5,kidShade)+
 line('M84 28Q86 10 98 2Q102 18 94 32Z',ink,3.5,kidShade)+
 limb('M70 70Q82 70 90 78',5,kidShade)+
 limb('M64 68Q68 58 74 52',12,kid)+
 egg(58,88,22,30,14,kid,3.5)+line('M64 66L69 57',kid,11)+
 `<ellipse cx="66" cy="92" rx="11" ry="20" transform="rotate(14 66 92)" fill="${cream}"/>`+
 egg(48,104,19,16,-18,kid,3.5)+
 line('M40 118Q38 128 46 128H82Q90 128 88 122Q86 118 76 118Z',ink,3.5,kid)+
 limb('M66 68Q78 66 86 74',5,kid)+
 line('M68 30Q54 16 60 0Q76 10 78 28Z',ink,3.5,kid)+`<path d="M69 25Q62 15 64 7Q73 13 74 25Z" fill="${pink}"/>`+
 egg(76,44,22,20,0,kid,3.5)+egg(95,54,14,10,-6,cream,3)+oval(106,49,4.4,3.8,ink)+oval(63,51,5.5,3.6,pink)+
 (yawn?eyes([[70,39],[86,38]],true,.8)+`<ellipse class="yawn" cx="98" cy="59" rx="4.6" ry="5.6" fill="#e8553f" stroke="${ink}" stroke-width="2.2"/>`
  :eyes([[70,39],[86,38]],false,.8)+lips(98,58,.6,false));
const joeyArt=svg(oval(60,128,40,4,'#5a362024')+group('translate(120 0) scale(-1 1)',joeyBody(true)),'0 -6 120 138');
// 要跳过去的石头：扁扁的，旁边长着草。画在按钮的下半截。
const stoneArt=svg(
 oval(50,94,47,5,'#5a36201f')+
 line('M6 76Q3 50 28 44Q50 36 74 44Q98 50 94 76Q92 93 50 93Q8 93 6 76Z','#6f5d4c',4,'#cfc7b6')+
 line('M22 56Q46 46 72 53','#f3eee2',5.5)+line('M18 80Q50 89 82 80','#b3a995',4)+
 line('M8 94q-3 -13 -8 -16M10 94q1 -14 5 -18M92 94q3 -12 8 -14M90 94q0 -13 -3 -17','#7fb04e',4.5),'0 0 100 100');
// 数跳了几下的小图标：跳过的石头上有一个脚印，没跳的是浅色的影子。
const hopIcon=(done,bloom)=>svg(done?line('M10 62Q8 38 32 34Q50 28 68 34Q92 38 90 62Q88 80 50 80Q12 80 10 62Z','#6f5d4c',5,'#cfc7b6')+
 `<ellipse cx="50" cy="60" rx="13" ry="10" fill="${ink}"/>`+[[32,44],[44,38],[57,38],[69,44]].map(([x,y])=>oval(x,y,4.6,5.4,ink)).join(''):
 '<path d="M10 62Q8 38 32 34Q50 28 68 34Q92 38 90 62Q88 80 50 80Q12 80 10 62Z" fill="#fffef4a8"/>','0 0 100 100',bloom?'class="bloom"':'');
// 大树：树上挂着红苹果。
const appleArt=svg(line('M50 30Q48 16 58 10',ink,5)+line('M56 18Q70 8 76 20Q64 26 56 18Z','#3f7a2e',3,'#7fbf4f')+
 line('M50 30Q24 16 16 44Q12 76 38 90Q50 94 62 90Q88 76 84 44Q76 16 50 30Z','#8a2418',5,'#ee4b3a')+line('M28 44Q30 34 38 32','#ffb1a3',6),'0 0 100 100');
function treeArt(){
 const fruit=(x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="#ee4b3a" stroke="#8a2418" stroke-width="3"/>`+oval(x-3,y-3,2.4,2,'#ffb1a3');
 return svg(
 oval(84,252,56,7,'#5a36201f')+
 line('M70 252Q78 190 72 128H98Q94 190 104 252Z','#5b3a22',4,'#a5744a')+line('M82 150Q84 190 80 236','#8a5c38',4)+
 line('M84 142Q40 150 22 118Q-2 96 20 68Q14 30 54 26Q78 -2 112 20Q150 14 152 54Q176 84 150 112Q138 148 84 142Z','#2f6a2c',4.5,'#6fbb4c')+
 line('M40 62Q52 40 76 40M100 34Q124 32 134 52','#93d36b',7)+
 fruit(48,96)+fruit(92,74)+fruit(128,96)+fruit(70,118)+fruit(112,124),'0 0 170 260');
}
// 放下屏幕：拉着手，一起跳三下。
const jumping=svg(
 line('M12 86q13 -30 26 0M44 86q13 -30 26 0M76 86q13 -30 26 0','#ffb52e',4.5)+
 group('translate(34 2) scale(.62)',joeyBody(false))+
 line('M20 30l-7 -6M16 44h-9M26 18l-3 -9','#ffb52e',3.6),'0 0 122 98');
// 泥土和小草屑，给落地时的 burst() 用。
const puff=svg('<circle cx="50" cy="50" r="42" fill="currentColor"/>');
// 轮到谁：大脸是大人，小脸是乐心。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};

/* ---------- 远景：大草原、远处一座平顶的红土山。late=true 是傍晚的那一张 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function backdrop(late){
 const tuft=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-5 -16 -13 -20M0 0q0 -18 3 -26M1 0q6 -13 15 -17',late?'#b3a455':'#b9b45a',5));
 const gum=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0Q4 -30 -2 -58M0 -34Q14 -44 20 -58','#8a6a4a',6)+
  oval(-6,-70,30,18,late?'#8aa860':'#9cc878')+oval(24,-66,20,13,late?'#7f9d58':'#8dbd6c')+oval(-24,-56,16,10,late?'#7f9d58':'#8dbd6c'));
 const id=late?'dusk':'noon';
 return svg(`<defs><linearGradient id="${id}" x2="0" y2="1">${late?'<stop stop-color="#f6ad8b"/><stop offset=".5" stop-color="#ffe0a8"/>':'<stop stop-color="#b9e3f4"/><stop offset=".5" stop-color="#fdf4d2"/>'}</linearGradient></defs>
 <rect width="1200" height="600" fill="url(#${id})"/>
 ${late?oval(860,292,74,74,'#ffd27a66')+oval(860,292,48,48,'#ffb04a')+'<circle cx="300" cy="140" r="30" fill="#fffbe6"/><circle cx="314" cy="130" r="27" fill="#f8b592"/>'
  :Array.from({length:12},(_,i)=>group(`rotate(${i*30} 985 190)`,line('M985 130V118','#ffc23d',8))).join('')+oval(985,190,42,42,'#ffd95a')}
 ${late?'':group('translate(120 70) scale(1.5)',cloud)+group('translate(560 96) scale(1.25)',cloud)+group('translate(380 168) scale(.86)',cloud)}
 <path d="M330 300Q350 226 420 220H690Q760 226 790 300Z" fill="${late?'#cf7f66':'#e7a57c'}"/>
 <path d="M420 220H690Q700 232 560 240Q430 236 420 220Z" fill="${late?'#dd9478':'#f1ba92'}"/>
 <path d="M0 300Q200 268 420 290T860 284T1200 292V600H0Z" fill="${late?'#d9c682':'#dfd58c'}"/>
 ${gum(96,300,1.5)}${gum(930,296,1.1)}${gum(1130,300,1.35)}
 <path d="M0 330Q300 306 620 326T1200 316V600H0Z" fill="#eadf9c"/>
 ${tuft(250,470,1.5)}${tuft(560,540,1.2)}${tuft(930,460,1.6)}${tuft(1130,560,1.1)}${tuft(60,560,1.2)}${tuft(740,400,1)}${tuft(380,380,.9)}`,'0 0 1200 600','preserveAspectRatio="none"');
}
// 画面两边的草丛。
function clump(){
 const blade=(x,h,lean,c)=>`<path d="M${x-8} 200Q${x+lean*.5} ${200-h*.6} ${x+lean} ${200-h}Q${x+lean*.5+11} ${200-h*.5} ${x+8} 200Z" fill="${c}"/>`;
 return svg(
 blade(30,120,-24,'#a9bd58')+blade(62,160,8,'#93ad4a')+blade(104,110,30,'#b6c765')+blade(140,76,38,'#a9bd58')+blade(12,70,-18,'#b6c765')+blade(84,90,-6,'#c2cf73')+
 oval(84,202,92,10,'#eadf9c'),'0 0 180 200');
}
