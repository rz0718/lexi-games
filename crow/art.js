// 乌鸦喝水的画：小乌鸦、三种玻璃瓶、地上的小石子和树叶、炎热的晴天。
// 小乌鸦面朝右，站在瓶口左边。feet 是脚踩的点，tip 是嘴尖，都在 0 0 160 150 里。
const CROW={w:160,h:150,feet:[78,141],tip:[135,71]};
const crowInk='#272c40',plume='#4c5577',plumeDark='#383f5a',mask='#c9d0e4';
// 嘴巴：idle 合着，wow 张一点，joy 张大笑。
function beak(m){
 const open=m==='joy'?10:m==='wow'?5:0;
 return (open?line('M101 61Q118 63 131 70Q117 75 103 70Z','#7d3322',2,'#d9584a'):'')+
  group(`rotate(${-open*.7} 102 60)`,line('M99 55Q121 50 135 69Q119 65 101 66Z','#b5630f',3,'#ffb93f')+line('M107 56Q116 55 123 59','#ffe08f',3))+
  group(`rotate(${open} 102 66)`,line('M101 65Q118 67 131 71Q117 78 103 74Z','#b5630f',3,'#f39628'));
}
// face() 自带的小嘴被一小块浅色盖住，鸟嘴画在上面：心情还是 idle / joy / wow / 睡着。
const crowFace=m=>face(95,46,.8,crowInk,m)+oval(95,52.6,8,6.8,mask)+beak(m===true?'idle':m);
// m 不给：三种心情都画上，由 mood() 切换；给了：只画那一种（静态图标用）。
function crowBody(m){
 const faceArt=m===undefined?['idle','joy','wow'].map(k=>`<g class="f-${k}">${crowFace(k)}</g>`).join(''):crowFace(m);
 return line('M74 128V141M90 127V141','#e08a2c',5)+line('M67 142H81M83 142H97','#e08a2c',4.5)+
 line('M46 104L8 126Q3 119 11 112L1 101Q13 92 44 92Z',crowInk,4,plumeDark)+
 line('M34 100C30 68 56 54 86 58C116 62 128 94 116 116C104 136 70 140 52 130C40 123 35 112 34 100Z',crowInk,4,plume)+
 oval(91,113,20,14,'#606b8e')+
 `<g class="wing">${line('M40 88C56 74 84 78 92 94C88 110 66 120 46 112C38 106 36 96 40 88Z',crowInk,3.5,plumeDark)+line('M52 109L45 119M62 112L57 121M72 112L69 120',crowInk,3)}</g>`+
 `<ellipse cx="101" cy="54" rx="34" ry="31" fill="${plume}" stroke="${crowInk}" stroke-width="4"/>`+
 line('M92 25Q89 11 101 12M101 24Q106 10 117 15',crowInk,4)+line('M77 44Q82 32 94 29','#6d779b',4)+
 oval(95,52,28,21,mask)+faceArt;
}
const crowZz='<g class="zz" fill="#3d5a80" font-weight="900"><text x="118" y="24" font-size="34">Z</text><text x="142" y="2" font-size="23">z</text></g>';
// The crow carries one thing at a time; only the one in data-carry shows.
const carried=()=>`<g class="held h-pebble">${group('translate(122 64) scale(.34)',pebbleArt(1))}</g><g class="held h-leaf">${group('translate(120 62) scale(.36)',leafArt)}</g>`;
const sweat=`<g class="sweat">${line('M62 24Q53 37 62 42Q71 37 62 24Z','#3f8fd2',2.5,'#a9e1ff')}</g>`;
function crowArt(sleep=false){
 return svg(`<g class="bird">${crowBody(sleep?true:undefined)}${sleep?crowZz:sweat}${carried()}</g>`,'0 0 160 150');
}

/* ---------- 地上的东西 ---------- */
const pebbleTints=[['#cfc4b1','#8f826d'],['#aebdc9','#6c7e8d'],['#dcbfa9','#9a7865'],['#c3cbab','#7d8863'],['#d6c8da','#8e7b96']];
const pebbleShapes=['M16 58C12 38 34 26 54 28C78 30 90 44 86 60C82 76 62 80 44 78C26 76 18 70 16 58Z',
 'M14 54C16 36 38 30 58 32C80 34 88 48 84 62C78 76 54 78 38 74C22 70 13 64 14 54Z',
 'M20 60C14 42 30 28 50 30C72 30 88 40 84 58C80 74 60 80 42 78C30 76 22 70 20 60Z'];
function pebbleArt(i){
 const [c,d]=pebbleTints[i%pebbleTints.length];
 return line(pebbleShapes[i%3],d,4.5,c)+line('M32 42Q42 35 55 37','#ffffffb0',5.5)+oval(63,63,4.5,2.8,d+'66')+oval(40,64,2.6,1.8,d+'55');
}
const pebbleHole=`<path d="${pebbleShapes[0]}" fill="#fff7dc" stroke="#d3a35c" stroke-width="5" stroke-dasharray="1 10"/>`;
const leafArt=line('M16 80Q6 28 86 14Q94 84 16 80Z','#3d8547',4,'#8ccf4d')+line('M10 88L68 32M42 58V40M54 46H72','#3d8547',4.5)+line('M30 40Q44 26 62 22','#c6ec8c',4);

/* ---------- 玻璃瓶 ---------- */
// size：瓶高占舞台的百分比。rim：瓶口椭圆 [cx,cy,rx,ry]。low / top：水面最低和最满的位置。
// spots：瓶底小石子的位置。perch：小乌鸦脚踩的点。mouth：低头喝水时嘴尖要到的点。
const jars=[
 {w:120,h:190,size:60,rim:[60,22,46,9],low:148,top:32,
  body:'M14 22A46 9 0 0 1 106 22V162Q106 184 60 184Q14 184 14 162Z',
  inner:'M19 22A41 8 0 0 1 101 22V160Q101 179 60 179Q19 179 19 160Z',
  spots:[[34,165],[60,167],[86,165],[47,150],[73,151]],perch:[22,17],mouth:[64,26],shine:[26,52,150],
  glass:'#4b94c0',deco:line('M14 46Q60 58 106 46','#ff8a5c',7)+flower(94,50,.75,'#fffbe8','#ffc845')},
 {w:160,h:140,size:46,rim:[76,22,58,10],low:104,top:33,
  body:'M18 22A58 10 0 0 1 134 22V112Q134 134 76 134Q18 134 18 112Z',
  inner:'M23 22A53 9 0 0 1 129 22V110Q129 129 76 129Q23 129 23 110Z',
  spots:[[46,116],[76,118],[106,116],[61,102],[91,103]],perch:[26,15],mouth:[82,26],shine:[30,46,104],
  glass:'#4f9f74',deco:line('M133 42Q157 44 156 72Q155 99 133 103','#4f9f74',10)+line('M133 42Q157 44 156 72Q155 99 133 103','#eef9ff',4)+flower(40,96,.8,'#fff3c4','#ff9a5a')},
 {w:140,h:166,size:54,rim:[70,22,50,9],low:127,top:32,
  body:'M20 22A50 9 0 0 1 120 22V142Q120 160 70 160Q20 160 20 142Z',
  inner:'M25 22A45 8 0 0 1 115 22V140Q115 155 70 155Q25 155 25 140Z',
  spots:[[42,142],[70,144],[98,142],[56,127],[84,128]],perch:[27,16],mouth:[74,25],shine:[32,50,128],
  glass:'#8a7fcf',deco:line('M20 37Q70 49 120 37','#8a7fcf',4)+line('M20 45Q70 57 120 45','#ff86a6',5)}
];
// The jar is drawn once per round. Stones and the leaf are already in it, hidden,
// so dropping one only adds a class and the water rise is a CSS transition.
function jarBody(J,clip='jarInside'){
 const [cx,cy,rx,ry]=J.rim,[sx,s0,s1]=J.shine;
 const stones=J.spots.map(([x,y],i)=>`<g class="stone" style="--fall:${cy-y}px">${group(`translate(${x-17} ${y-18}) scale(.34)`,pebbleArt(i))}</g>`).join('');
 return oval(cx,J.h-4,J.w*.42,4.5,'#a5793a38')+
 `<path d="${J.body}" fill="#eef9ff"/>`+oval(cx,cy,rx-4,ry-1,'#cde5f3')+
 `<clipPath id="${clip}"><path d="${J.inner}"/></clipPath><g clip-path="url(#${clip})">${stones}
 <g class="water"><rect x="0" y="0" width="${J.w}" height="${J.h}" fill="#4fb2ee" opacity=".72"/>
 <ellipse cx="${cx}" cy="0" rx="${rx-4}" ry="${ry-1}" fill="#a2dbff"/>${line(`M${cx-rx*.6} -1Q${cx-rx*.35} -5 ${cx-rx*.08} -3`,'#ffffff',3)}
 <g class="floater" transform="translate(${cx-20} -19)"><g class="drift"><g class="bob">${group('scale(.4)',leafArt)}</g></g></g></g></g>`+
 line(`M${sx} ${s0}V${s1}`,'#ffffffd0',6)+line(`M${sx+9} ${s0+6}V${s0+18}`,'#ffffffb0',4)+
 `<path d="${J.body}" stroke="${J.glass}" stroke-width="5"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${J.glass}" stroke-width="6"/>`+
 line(`M${cx-rx*.75} ${cy+ry*.45}Q${cx-rx*.45} ${cy+ry*.95} ${cx-rx*.1} ${cy+ry}`,'#ffffff',2.5)+J.deco;
}

/* ---------- 背景：热热的晴天 ---------- */
const puff='<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffaf0"/>';
function bush(x,y,s,c){return group(`translate(${x} ${y}) scale(${s})`,oval(-26,0,28,22,c)+oval(8,-12,32,28,c)+oval(36,2,24,19,c)+oval(-6,-20,6,9,'#ffffff40'))}
function sky(){
 return svg(`<defs><linearGradient id="crowSky" x2="0" y2="1"><stop stop-color="#ffd88a"/><stop offset=".72" stop-color="#fff4d2"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#crowSky)"/>
 ${group('translate(120 150) scale(1.5)',puff)}${group('translate(860 230) scale(1.1)',puff)}${group('translate(470 110) scale(.8)',puff)}
 <path d="M0 470Q170 392 380 436T780 424T1200 404V600H0Z" fill="#dfe39a"/>
 <path d="M0 528Q260 474 540 516T1200 496V600H0Z" fill="#c9db7c"/>
 ${bush(70,540,1.3,'#9fc85e')}${bush(1130,526,1.15,'#a9cf63')}${bush(300,560,.8,'#b5d46b')}${bush(930,560,.75,'#b5d46b')}`,'0 0 1200 600','preserveAspectRatio="xMidYMax slice"');
}
function hotSun(){
 return svg(`<g class="rays">${Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-69','#ffa52b',8))).join('')}</g>`+oval(0,0,45,45,'#ffc63a')+oval(0,0,37,37,'#ffd659')+face(0,-1,1.12,'#7b4a1d'),'-78 -78 156 156');
}
// 地面上的小草。
const tufts=svg([[-14,0],[0,-6],[14,0]].map(([x,r],i)=>line(`M${x+30} 40Q${x+28+r} 18 ${x+24+r*2} ${8+i*3}`,'#8fbf4c',5)).join('')+[[8,30],[62,34]].map(([x,y])=>oval(x,y,7,4,'#e2b766')).join(''),'0 0 72 44');

/* ---------- 小图标 ---------- */
const drop=svg('<path d="M50 6Q82 46 82 64A32 32 0 0 1 18 64Q18 46 50 6Z" fill="currentColor"/>'+line('M36 62Q36 76 48 80','#ffffffa0',7));
// 模式按钮：三颗石子，或者石子和一片树叶。
const modeIcon=n=>svg(n===3?[[2,30,.42],[34,40,.4],[56,18,.42]].map(([x,y,s],i)=>group(`translate(${x} ${y}) scale(${s})`,pebbleArt(i))).join('')
 :[[0,36,.4],[30,44,.38]].map(([x,y,s],i)=>group(`translate(${x} ${y}) scale(${s})`,pebbleArt(i+2))).join('')+group('translate(54 10) scale(.46)',leafArt));
// 小乌鸦想到办法时头上的小泡泡。
const thought=svg(oval(10,90,5,5,'#fffdf4')+oval(22,77,8,8,'#fffdf4')+
 line('M38 52C26 52 24 30 42 30C44 12 70 10 77 25C94 18 106 36 98 48C108 62 90 74 78 66C70 80 46 78 43 64C32 66 28 55 38 52Z','#e0c99a',3,'#fffdf4')+
 group('translate(44 25) scale(.42)',pebbleArt(1)),'0 0 110 100');
// 轮到谁：小脸是宝宝，大一点、有头发的是大人。
const whoArt={
 宝宝:svg(line('M50 14Q44 4 52 2',  '#7a4a2a',5)+oval(50,54,38,36,'#ffd9b8')+face(50,56,.9,'#5a3420')),
 大人:svg(line('M14 50C10 14 90 14 86 50C80 30 58 24 34 34Q20 40 14 50Z','#6b4128',4,'#7c4d2e')+oval(50,58,34,34,'#ffd2ad')+line('M16 52C14 20 86 20 84 52C78 32 58 28 36 36Q22 42 16 52Z','#6b4128',3,'#7c4d2e')+face(50,62,.8,'#5a3420'))
};
