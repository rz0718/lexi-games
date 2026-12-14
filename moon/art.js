// 猴子捞月的全部画面。描边统一用 ink；小猴子和月亮都有 idle / joy / wow 三种表情。
const ink='#50302a',fur='#cb8a52',skin='#ffe2b4',bark='#8d5d46';
// 胳膊、腿、尾巴：一条粗线外面再包一圈描边。
const limb=(d,w=10,c=fur)=>line(d,ink,w+6)+line(d,c,w);
const blob=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${ink}" stroke-width="3.5"/>`;
// 头画在原点，约 104 宽（含耳朵）、70 高。
function monkeyHead(sleep){
 return [-1,1].map(k=>blob(38*k,2,14,14,fur)+oval(39*k,2,7.5,8,'#f6b596')).join('')+
  blob(0,0,37,33,fur)+
  line('M-7 -31Q-2 -43 3 -32Q9 -42 11 -29',ink,3.5,fur)+
  `<path d="M0 -17C-10 -29 -30 -21 -29 0C-28 22 -12 28 0 28C12 28 28 22 29 0C30 -21 10 -29 0 -17Z" fill="${skin}"/>`+
  (sleep?face(0,3,.92,ink,true):faces(0,3,.92,ink))+oval(-3,6.5,1.1,1.3,'#b9805c')+oval(3,6.5,1.1,1.3,'#b9805c');
}
// 坐在树枝上。
function monkeySit(sleep){
 return svg(`
 ${limb('M84 108Q115 112 111 82Q108 63 95 70',7)}
 ${blob(60,97,27,26,fur)}${oval(60,101,16,17,skin)}
 ${blob(39,120,13,8,skin)}${blob(81,120,13,8,skin)}
 ${limb('M37 87Q26 100 39 110',9)}${limb('M83 87Q94 100 81 110',9)}
 ${group('translate(60 44)',monkeyHead(sleep))}
 ${sleep?'<g class="zz" fill="#fff3bd" font-weight="900"><text x="94" y="22" font-size="30">Z</text><text x="114" y="2" font-size="20">z</text></g>':''}`,'0 0 120 130','class="sit"');
}
// 倒挂：脚在最上面勾住树枝（或上一只的手），手在最下面。
function monkeyHang(){
 return svg(`
 ${limb('M82 60Q109 57 105 35Q102 22 92 29',7)}
 ${limb('M40 76Q13 112 50 157',9)}${limb('M80 76Q107 112 70 157',9)}
 ${limb('M48 52Q43 30 54 13',10)}${limb('M72 52Q77 30 66 13',10)}
 ${blob(53,9,9,6.5,skin)}${blob(67,9,9,6.5,skin)}
 ${blob(60,66,24,25,fur)}${oval(60,63,14,16,skin)}
 ${group('translate(60 113) rotate(180)',monkeyHead())}
 ${blob(51,160,8.5,7.5,skin)}${blob(69,160,8.5,7.5,skin)}`,'0 0 120 170','class="hang"');
}
// 天上的月亮：一圈柔光，点对以后光芒亮出来。
function moonFace(sleep){
 return svg(`
 <circle cx="60" cy="60" r="58" fill="#fff6c0" opacity=".15"/><circle cx="60" cy="60" r="50" fill="#fff3a8" opacity=".3"/>
 <g class="rays">${Array.from({length:10},(_,i)=>group(`rotate(${i*36} 60 60)`,line('M60 5V-5','#ffec9c',5.5))).join('')}</g>
 <circle cx="60" cy="60" r="42" fill="#ffe27a" stroke="#eeb23a" stroke-width="3"/>
 ${oval(38,37,8,6.5,'#f9cf5c')+oval(85,80,6.5,5.5,'#f9cf5c')+oval(82,34,4,3.5,'#f9cf5c')+oval(35,83,4,3.5,'#f9cf5c')}
 ${line('M27 50Q33 30 52 23','#fff4bf',5)}
 ${sleep?face(60,60,1.05,ink,true):faces(60,60,1.05,ink)}`,'0 0 120 120');
}
// 水里的月亮：扁扁的、被水纹切开；一捞就散成几小片。
function moonShadow(){
 const lite='#ffe88f';
 return svg(`
 <g class="rings">${[0,1,2].map(i=>`<ellipse class="ring" style="--i:${i}" cx="80" cy="50" rx="54" ry="26" stroke="#eef2ff" stroke-width="3"/>`).join('')}</g>
 ${oval(80,50,68,35,'#fff3a82b')}
 <g class="whole">${oval(80,50,45,23,lite)}${oval(63,43,13,5,'#fff7cc')}
 ${line('M28 59h36M90 40h40M54 67h44','#6079cc',3)}</g>
 <g class="pieces">${[[40,38,13,5],[84,66,15,5],[118,36,12,4.5],[130,60,8,4],[58,58,9,4],[94,44,7,3.5]].map(([x,y,w,h],i)=>`<ellipse class="piece" style="--i:${i}" cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${lite}"/>`).join('')}</g>`,'0 0 160 100');
}
// 一棵伸到水面上的树。100 个单位 = 一只坐着的小猴子那么宽；树枝尖在 (460,200)。
function tree(){
 const crown='M20 150C-40 120 -10 50 50 60C70 10 170 0 215 40C270 10 350 50 335 105C370 130 340 185 290 175C250 200 200 190 180 175C140 200 60 195 20 150Z';
 const wood=[['M168 1300Q154 640 170 214',56],['M172 208Q300 186 452 200',24]];
 const leaf=(x,y,r,c='#7fd3a2')=>group(`rotate(${r} ${x} ${y})`,oval(x,y,7,13,c));
 return svg(`
 ${group('translate(-14 10)',`<path d="${crown}" fill="#337f6c"/>`)}
 <path d="${crown}" fill="#3f9a7c"/>
 ${limb('M170 214Q174 170 164 128',27,bark)}
 ${group('translate(34 22) scale(.74)',`<path d="${crown}" fill="#4cae88"/>`)}
 ${line('M168 200Q172 150 160 98M166 168L118 120M170 142L226 96M262 196Q290 160 298 122','#2f7868',9)}
 ${leaf(62,98,-30)+leaf(120,64,20)+leaf(228,70,-24)+leaf(292,96,30)+leaf(184,112,-10,'#69c497')+leaf(96,150,40,'#69c497')+leaf(306,150,-36,'#69c497')}
 ${wood.map(([d,w])=>line(d,ink,w+7)).join('')}${wood.map(([d,w])=>line(d,bark,w)).join('')}
 ${line('M156 300Q150 420 154 560M182 380Q180 470 184 540M230 196Q300 184 360 190','#a87a5c',5)}
 ${line('M163 262q10 6 0 14','#6d4534',4)}
 ${leaf(438,180,62,'#5bbd8e')+leaf(404,216,150,'#4cae88')+leaf(352,174,100,'#5bbd8e')}`,'0 0 460 260');
}
const hills=()=>svg(`<path d="M0 200V110Q150 20 330 90T640 70T940 100T1200 60V200Z" fill="#8492dc"/>
 <path d="M0 200V150Q200 70 420 140T860 120T1200 135V200Z" fill="#6f80d0"/>`,'0 0 1200 200','preserveAspectRatio="none"');
const ripples=()=>svg(`<path d="M60 30h170M420 64h120M700 26h200M980 80h140M200 116h160M840 146h220M520 170h90M40 160h80" stroke="#b3c1f5" stroke-width="3" opacity=".5" vector-effect="non-scaling-stroke"/>`,'0 0 1200 200','preserveAspectRatio="none"');
const bank=()=>svg(`<path d="M0 100V24Q50 -4 140 12Q262 30 300 100Z" fill="#4a9c7c"/>
 <path d="M0 24Q50 -4 140 12Q215 23 252 58" stroke="#74c79b" stroke-width="5" vector-effect="non-scaling-stroke"/>`,'0 0 300 100','preserveAspectRatio="none"');
const reeds=()=>svg(`
 ${line('M20 100Q10 70 4 56M62 100Q70 76 78 66','#58ab82',5)+line('M42 100Q40 80 45 64','#58ab82',4)}
 ${line('M30 100Q28 60 34 30M54 100Q56 72 51 48','#3f8f72',3.5)}
 <rect x="29" y="10" width="10" height="27" rx="5" fill="#a26b4c" stroke="${ink}" stroke-width="2.5"/>
 <rect x="46" y="30" width="10" height="24" rx="5" fill="#a26b4c" stroke="${ink}" stroke-width="2.5"/>`,'0 0 82 100');
const cloud=svg('<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#dfe4ff"/>','0 0 100 42');
// 星星：[左%, 上%, 大小px, 闪烁延迟s]。大的是四角星，小的是圆点。
const sky=()=>[[6,9,16,0],[17,27,7,1.2],[29,6,8,2.1],[41,22,13,.6],[53,5,6,1.7],[63,30,8,2.6],[71,10,15,1],[90,33,7,.3],[95,7,9,2.2],[12,44,9,1.9],[35,40,6,.9],[57,47,11,2.9],[80,50,7,1.4],[24,57,6,2.4],[93,58,10,.5]]
 .map(([x,y,z,d])=>`<i class="star${z<10?' dot':''}" style="left:${x}%;top:${y}%;--z:${z}px;--d:-${d}s">${z<10?'':spark}</i>`).join('')+
 `<i class="cloud">${cloud}</i><i class="cloud far">${cloud}</i>`;
// 放下屏幕那张卡片上的小图：一根手指，指着月亮和灯。
const lookUp=svg(`
 <circle cx="124" cy="30" r="26" fill="#fff3a8" opacity=".5"/><circle cx="124" cy="30" r="19" fill="#ffe27a" stroke="#eeb23a" stroke-width="2.5"/>${face(124,31,.5,ink,'joy')}
 ${line('M34 0V14',ink,3)}${line('M18 38Q20 14 34 14Q48 14 50 38Z',ink,3,'#ff9a6b')}${oval(34,42,9,7,'#ffe27a')}
 ${line('M24 54l-5 8M34 56v9M44 54l5 8','#ffd75a',3)}
 ${limb('M80 70V40',13,skin)}${blob(82,80,19,15,skin)}${line('M70 76q6 -5 12 0M82 74q6 -5 11 1','#d9a77c',2.5)}
 ${line('M66 30l-7 -7M80 22v-10M94 30l7 -7','#f2891f',3.5)}`,'0 0 160 100');
const moonIcon=svg('<circle cx="50" cy="50" r="42" fill="#ffe27a" stroke="#eeb23a" stroke-width="4"/>'+oval(33,30,8,6,'#f9cf5c')+face(50,52,.9,ink));
