// 小鳄鱼的画。坐着的样子和张大嘴的特写都画在同一张 250×200 里。
const ink='#2f4a2e',green='#74c44f',light='#93d66a',belly='#f4f3b0',gum='#ff9fb0',white='#fffefa',stained='#f6e6a2';
const scute=(x,y,h=12,w=7)=>line(`M${x-w} ${y}L${x} ${y-h}L${x+w} ${y}Z`,ink,3,'#56a83f');
const nostril=(x,y)=>disc(x,y,6.5,light,3)+oval(x,y,2.6,2.2,ink);
const disc=(x,y,r,c,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
// 有描边的圆胳膊、圆尾巴：粗的深色线上再压一条细的绿色线。
const limb=(d,w=13)=>line(d,ink,w+7)+line(d,green,w);
// 鳄鱼的眼睛长在头顶的两个鼓包上，离得远，共用的 face() 放不上去，这里自己画。
// 醒着时三种表情都画上（f-idle / f-joy / f-wow），由 play.js 的 mood() 换着显示。
function eyes(cx,y,gap,sleep){
 const one=(m,x)=>m==='sleep'?line(`M${x-7} ${y+1}q7 6 14 0`,ink,3.2):
  m==='joy'?line(`M${x-7.5} ${y+4}q7.5 -11 15 0`,ink,3.4):
  `<g class="eye">${oval(x,y+1,m==='wow'?6.2:5.2,m==='wow'?7.2:6.4,ink)}${oval(x-1.6,y-1.6,1.7,2,'#fff')}</g>`;
 const pair=m=>[-1,1].map(k=>one(m,cx+gap*k)).join('');
 if(sleep)return pair('sleep');
 return [-1,1].map(k=>oval(cx+gap*k,y,12,13,'#fffef8')).join('')+['idle','joy','wow'].map(m=>`<g class="f-${m}">${pair(m)}</g>`).join('');
}
// 牙刷：刷毛朝下，在左边；柄在右边。120×60，刷毛尖在 (24,52)。
const brushBody=
 line('M12 28H42',ink,14)+line('M12 28H42','#fffef8',8.5)+line('M42 28H108',ink,14)+line('M42 28H108','#ff8a5c',8.5)+line('M56 26H98','#ffb08a',3)+
 line('M11 34V49Q11 52 14 52H36Q39 52 39 49V34Z',ink,3.4,'#bfe9ff')+line('M18 37V49M25 37V49M32 37V49','#7cc8f2',2.4)+
 line('M10 52q5 -7 9 -1q5 -7 10 0q5 -6 10 1q-4 6 -14 5q-10 2 -15 -5Z','#49b9a6',2.2,'#8ee8d2');
const brushArt=svg(brushBody,'0 0 120 60');
// 坐着的小鳄鱼。pose：shut 闭着嘴 · puff 鼓着腮帮漱口 · grin 咧嘴笑，露出一排白牙 · sleep 睡着。
// dirty：嘴边露出来的小尖牙是黄的。hold：举着牙刷。
function sitArt(pose,{dirty=false,hold=false}={}){
 const sleep=pose==='sleep',fang=dirty?stained:white;
 // 小尖牙沿着嘴的弧线排开，嘴线画在后面，盖住牙根
 const fangs=[.14,.26,.38,.5,.62,.74,.86].map(t=>{
  const x=48+154*t,y=92+60*t*(1-t);
  return line(`M${(x-6.5).toFixed(1)} ${(y-1).toFixed(1)}L${x.toFixed(1)} ${(y+10).toFixed(1)}L${(x+6.5).toFixed(1)} ${(y-1).toFixed(1)}Z`,ink,2,fang);
 }).join('');
 const mouth=pose==='grin'?line('M50 88Q125 101 200 88Q196 125 125 125Q54 125 50 88Z',ink,3.5,white)+line('M57 105Q125 116 193 105M80 93V121M102 95V124M125 96V125M148 95V124M170 93V121',ink,2.4):
  pose==='puff'?disc(44,94,17,green)+disc(206,94,17,green)+oval(42,96,8,5.5,'#ffb3a6')+oval(208,96,8,5.5,'#ffb3a6')+line('M114 101Q125 108 136 101',ink,3.5):
  fangs+line('M48 92Q125 122 202 92',ink,3.5);
 const head=`<g class="head">${scute(108,47)}${scute(125,45,13)}${scute(142,47)}${disc(88,42,22,green)}${disc(162,42,22,green)}
 ${line('M30 88Q28 48 88 46Q125 38 162 46Q222 48 220 88Q220 130 125 130Q30 130 30 88Z',ink,4,green)}
 ${oval(125,72,54,11,light)}${nostril(112,66)}${nostril(138,66)}
 ${pose==='puff'?'':oval(50,80,9,6,'#ffb3a6')+oval(200,80,9,6,'#ffb3a6')}
 ${mouth}${eyes(125,38,37,sleep)}</g>`;
 const tail='M166 170Q212 182 224 152Q230 134 216 126';
 return svg(`
 ${oval(125,194,86,6,'#2f4a2e2e')}
 ${line('M190 186L204 196L206 178ZM216 176L232 178L224 162ZM226 152L240 146L228 136Z',ink,3,'#56a83f')}${limb(tail,15)}
 ${line('M82 152Q78 118 125 118Q172 118 168 152Q172 192 125 192Q78 192 82 152Z',ink,4,green)}
 ${oval(125,162,29,25,belly)}${line('M104 152Q125 158 146 152M102 164Q125 170 148 164M106 176Q125 181 144 176','#dcdc8e',3)}
 ${[98,152].map(x=>`<ellipse cx="${x}" cy="190" rx="18" ry="9" fill="${green}" stroke="${ink}" stroke-width="3.5"/>`).join('')}
 ${limb('M88 142Q70 152 78 168')}
 ${hold?'':limb('M162 142Q180 152 172 168')}
 ${sleep?group('translate(0 4) rotate(4 125 130)',head):head}
 ${hold?group('translate(190 140) rotate(-58) scale(.7)',group('translate(-96 -28)',brushBody))+limb('M162 144Q180 152 190 140'):''}
 ${sleep?'<g class="zz" fill="#3f6f58" font-weight="900"><text x="198" y="44" font-size="34">Z</text><text x="226" y="20" font-size="23">z</text></g>':''}`,'0 0 250 200');
}
// 张大嘴的特写：上面是上颌和眼睛，中间是嘴里，下面的下颌前沿另画一层（lipArt），压在三颗大牙的牙根上。
function openArt(){
 const fangs=Array.from({length:8},(_,i)=>{const x=34+26*i;return line(`M${x-9} 82L${x} 95L${x+9} 82Z`,ink,2.4,stained)}).join('');
 return svg(`
 ${line('M20 78H230Q236 150 125 186Q14 150 20 78Z',ink,4,'#c9435f')}
 ${oval(125,112,66,24,'#a93650')}
 ${oval(125,160,64,22,'#ff8fa3')}${line('M125 146V176','#e96f88',3)}
 ${fangs}
 ${scute(108,33)}${scute(125,31,13)}${scute(142,33)}${disc(84,26,21,green)}${disc(166,26,21,green)}
 ${line('M10 70Q6 32 84 30Q125 24 166 30Q244 32 240 70Q240 84 226 84H24Q10 84 10 70Z',ink,4,green)}
 ${oval(125,60,56,9,light)}${nostril(112,54)}${nostril(138,54)}
 ${oval(34,66,9,6,'#ffb3a6')}${oval(216,66,9,6,'#ffb3a6')}
 ${eyes(125,23,41,false)}`,'0 0 250 200');
}
function lipArt(){
 return svg(
 [47.5,125,202.5].map(x=>oval(x,164,30,7,gum)).join('')+
 line('M6 110Q6 102 14 102Q22 102 22 110V150Q22 162 34 162H216Q228 162 228 150V110Q228 102 236 102Q244 102 244 110V150Q244 196 198 196H52Q6 196 6 150Z',ink,4,green)+
 line('M40 180Q125 190 210 180',light,6),'0 0 250 200');
}
// 一颗大牙：脏的是黄的，沾着菜叶和饭粒，不太高兴；刷干净是白的，笑了。牙根被下颌前沿挡住。
function toothArt(clean){
 const shape=line('M17 104V44Q17 12 50 12Q83 12 83 44V104',ink,4.5,clean?white:stained);
 if(clean)return svg(shape+line('M28 46Q28 28 42 23','#dff1ff',6)+face(50,52,.62,ink,'joy'),'0 0 100 100');
 return svg(shape+oval(33,32,7,5,'#c99a4e')+oval(69,76,6.5,4.5,'#c99a4e')+oval(29,78,4.5,3.4,'#a8743a')+line('M60 27q8 -5 13 4','#6dbb4d',5.5)+
  [-1,1].map(k=>oval(50+11*k,50,2.4,3.2,ink)).join('')+line('M43 62q3.5 -4 7 0q3.5 4 7 0',ink,2.6),'0 0 100 100');
}
// 数牙齿的小图标：刷过的是白的，没刷的是浅色的影子。
const toothIcon=(done,bloom)=>svg(done?line('M24 84V46Q24 16 50 16Q76 16 76 46V84Z',ink,5,white)+line('M34 46Q34 32 44 28','#dff1ff',6):
 '<path d="M24 84V46Q24 16 50 16Q76 16 76 46V84Z" fill="#fffef4a8"/>','0 0 100 100',bloom?'class="bloom"':'');
// 漱口的水杯。
const cupArt=svg(
 line('M74 44Q96 44 94 62Q92 80 71 78',ink,10)+line('M74 44Q96 44 94 62Q92 80 71 78','#9fd8f7',4)+
 line('M20 26L29 96Q50 104 71 96L80 26Z',ink,4,'#e6f6ff')+
 '<path d="M23.5 50L29.8 94.5Q50 101.5 70.2 94.5L76.5 50Q50 58 23.5 50Z" fill="#7cc8f2"/>'+
 `<ellipse cx="50" cy="26" rx="30" ry="7" fill="#f4fbff" stroke="${ink}" stroke-width="4"/>`+
 line('M33 62L36 86','#ffffffb0',5)+oval(58,68,3,3,'#ffffffb0')+oval(47,80,2,2,'#ffffffb0'),'0 0 100 110');
// 泡泡和水珠，给 burst() 用。
const bubble=svg('<circle cx="50" cy="50" r="40" fill="#fffffff0" stroke="#8fd3ee" stroke-width="9"/><path d="M33 40q4 -10 14 -12" stroke="#bfe9ff" stroke-width="8" fill="none"/>');
const drop=svg('<path d="M50 8Q84 54 78 70A29 29 0 0 1 22 70Q16 54 50 8Z" fill="currentColor"/>');
// 放下屏幕：手指当牙刷，一起刷一刷。
const brushing=svg(
 group('translate(8 14) scale(.72)',line('M17 104V44Q17 12 50 12Q83 12 83 44V104Z',ink,4.5,white)+line('M28 46Q28 28 42 23','#dff1ff',6)+face(50,52,.62,ink,'joy'))+
 group('translate(52 18) rotate(-14) scale(.56)',brushBody)+
 line('M96 14l-3 -8M106 20l7 -5M108 32l9 1','#ffb52e',3.6),'0 0 122 98');
// 轮到谁：大脸是大人，小脸是宝宝。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};

/* ---------- 远景：小河、对岸的小山，两边各一丛香蒲 ---------- */
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function backdrop(){
 const tuft=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-5 -16 -13 -20M0 0q0 -18 3 -26M1 0q6 -13 15 -17','#a3c860',5));
 const ripple=(x,y,w)=>line(`M${x} ${y}q${w/4} -7 ${w/2} 0t${w/2} 0`,'#ffffffb5',4);
 return svg(`<defs><linearGradient id="noon" x2="0" y2="1"><stop stop-color="#b5e2f6"/><stop offset=".6" stop-color="#fdf6cf"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#noon)"/>
 ${Array.from({length:12},(_,i)=>group(`rotate(${i*30} 1000 176)`,line('M1000 114V102','#ffc23d',8))).join('')}${oval(1000,176,44,44,'#ffd95a')}
 ${group('translate(140 92) scale(1.5)',cloud)}${group('translate(700 150) scale(1.3)',cloud)}${group('translate(430 206) scale(.86)',cloud)}
 <path d="M0 330Q160 240 340 312T720 290T1200 318V600H0Z" fill="#b2dc9a"/>
 <path d="M0 356Q220 318 470 352T960 340T1200 350V600H0Z" fill="#9ed08a"/>
 <path d="M0 372Q300 352 620 370T1200 362V600H0Z" fill="#8fd3ee"/>
 ${ripple(120,396,70)}${ripple(420,412,56)}${ripple(700,392,76)}${ripple(980,410,60)}${ripple(260,428,48)}${ripple(860,430,52)}
 <path d="M0 458Q340 426 650 448T1200 440V600H0Z" fill="#d9e69a"/>
 ${tuft(250,520,1.5)}${tuft(560,560,1.2)}${tuft(930,515,1.6)}${tuft(1130,570,1.1)}${tuft(60,575,1.2)}`,'0 0 1200 600','preserveAspectRatio="none"');
}
function reeds(){
 const stalk=(x,top,lean)=>line(`M${x} 300Q${x+lean} ${(300+top)/2} ${x+lean*1.6} ${top+44}`,'#5a9a45',6)+
  group(`rotate(${lean*.6} ${x+lean*1.6} ${top+24})`,`<rect x="${x+lean*1.6-8}" y="${top}" width="16" height="48" rx="8" fill="#9a6338" stroke="#6f4423" stroke-width="3"/>`+line(`M${x+lean*1.6} ${top}v-14`,'#6f4423',3));
 const blade=(x,h,lean,c)=>`<path d="M${x-7} 300Q${x+lean*.5} ${300-h*.6} ${x+lean} ${300-h}Q${x+lean*.5+10} ${300-h*.5} ${x+7} 300Z" fill="${c}"/>`;
 return svg(
 blade(30,190,-22,'#7fbf5c')+blade(64,240,10,'#6fb354')+blade(112,170,34,'#8ccb66')+blade(150,120,40,'#7fbf5c')+blade(14,110,-18,'#8ccb66')+
 stalk(52,40,-8)+stalk(92,84,14)+stalk(130,130,20)+
 oval(84,302,92,12,'#d9e69a'),'0 0 180 300');
}
