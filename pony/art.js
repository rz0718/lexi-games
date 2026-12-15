// 小马过河的画：小马、马妈妈、朋友们、磨坊、小河。都是字符串 SVG，复用 play.js 的 svg/group/oval/line/face/faces/flower。
// 同一个角色会画好几次（河边一次、卡片上一次），所以这些图里不放任何 id。
const ink='#6e3f27';
const blob=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const zz=(x,y)=>`<g class="zz" fill="#325d81" font-weight="900"><text x="${x}" y="${y}" font-size="30">Z</text><text x="${x-14}" y="${y-30}" font-size="21">z</text></g>`;

// 马的嘴长在鼻子下面，不在两眼中间：眼睛和嘴分开画，表情照样用 f-idle / f-joy / f-wow 切换。
const eyes=(x,y,s,m)=>group(`translate(${x} ${y}) scale(${s})`,[-1,1].map(k=>oval(25*k,6,6,3.8,'#ff9482')+(
 m===true?line(`M${17*k-4} 0q4 5 8 0`,ink,2.6):m==='joy'?line(`M${17*k-4.5} 2.5q4.5 -8 9 0`,ink,2.8):
 `<g class="eye">${oval(17*k,0,3.2,4.4,ink)+oval(17*k-1,-1.6,1,1.3,'white')}</g>`)).join(''));
const mouth=(x,y,s,m)=>group(`translate(${x} ${y}) scale(${s})`,m==='joy'?line('M-6.5 -1Q0 12 6.5 -1Z',ink,2.4,'#e8553f'):
 m==='wow'?oval(0,3,3.2,4,ink):m===true?line('M-4 0Q0 4 4 0',ink,2.4):line('M-5 0Q0 7 5 0',ink,2.5));
const muzzleFace=(ex,ey,mx,my,s,sleep)=>sleep?eyes(ex,ey,s,true)+mouth(mx,my,s,true):
 ['idle','joy','wow'].map(m=>`<g class="f-${m}">${eyes(ex,ey,s,m)+mouth(mx,my,s,m)}</g>`).join('');
// 小马朝右站；mom 画成朝左的马妈妈（耳边一朵花，不背麦子）。
function horse({sack=true,sleep=false,mom=false}={}){
 const c=mom?{body:'#e4a771',shade:'#cb8d59',mane:'#8e4b2c',snout:'#fce6c9',hoof:'#6e4029'}
            :{body:'#ffcf82',shade:'#f0b466',mane:'#f2753f',snout:'#fff4dc',hoof:'#8b5735'};
 const leg=(x,col)=>line(`M${x} 112V176`,ink,19)+line(`M${x} 112V166`,col,12)+line(`M${x} 172.5V176`,c.hoof,12);
 const body=`
 ${oval(104,183,70,6,'#3d6f8c2e')}
 ${line('M56 92C30 86 16 106 22 130C26 148 40 152 46 146C36 130 40 112 58 104Z',ink,4,c.mane)}
 ${leg(78,c.shade)}${leg(146,c.shade)}
 ${line('M52 101C52 82 66 74 86 74H134C155 74 167 85 167 102C167 121 155 130 134 130H84C64 130 52 120 52 101Z',ink,4,c.body)}
 ${leg(62,c.body)}${leg(130,c.body)}
 ${line('M72 122Q104 128 138 122','#ffffff66',5)}
 ${line('M128 106C125 80 131 58 144 40L177 53C166 71 162 89 165 108Z',ink,4,c.body)}
 ${line('M147 30C131 40 122 62 125 88C133 80 135 72 135 64C141 73 141 82 139 92C148 76 151 60 152 44Z',ink,3.5,c.mane)}
 ${line('M138 24C129 9 133 1 140 3C148 5 152 13 151 24Z',ink,4,c.body)}${blob('M140 19C136 10 138 6 142 7C146 9 148 14 147 20Z','#ffab9b')}
 ${line('M161 20C163 7 169 1 175 5C180 9 177 18 171 25Z',ink,4,c.body)}${blob('M164 17C166 9 169 6 172 8C175 11 173 16 169 20Z','#ffab9b')}
 <ellipse cx="156" cy="37" rx="26" ry="23" fill="${c.body}" stroke="${ink}" stroke-width="4"/>
 ${line('M145 19C148 9 160 6 168 14C160 14 157 18 156 27C154 21 151 19 145 19Z',ink,3,c.mane)}
 <ellipse cx="169" cy="61" rx="21" ry="16.5" fill="${c.snout}" stroke="${ink}" stroke-width="4"/>
 ${oval(160,55,2.4,3.2,'#d39a78')}${oval(178,55,2.4,3.2,'#d39a78')}
 ${muzzleFace(156,35,169,65,.85,sleep)}
 ${mom?flower(136,16,.72,'#ff9ecb','#ffd447'):''}
 ${sack?`<g class="sack">${line('M76 80C66 64 72 53 84 49L92 45C96 41 100 41 104 45L112 49C124 53 128 66 118 80C104 86 90 86 76 80Z','#a5733d',4,'#f6e2ad')}
  ${line('M86 51Q97 57 110 51','#a5733d',4)}${line('M97 46V25M97 42L86 29M98 42L110 30','#c48a2c',3)}
  ${[[97,20,0],[84,25,-40],[112,26,40]].map(([x,y,r])=>group(`rotate(${r} ${x} ${y})`,oval(x,y,4.2,7.5,'#f2b632'))).join('')}
  ${flower(98,68,.62,'#fffdf2','#ffb43c')}</g>`:''}
 ${sleep?zz(112,40):''}`;
 return mom?group('translate(200 0) scale(-1 1)',body):body;
}
// 老牛朝左，站着；脸朝着宝宝。
function cow(){
 const leg=(x,col)=>line(`M${x} 136V199`,ink,26)+line(`M${x} 136V189`,col,19)+line(`M${x} 195.5V199`,'#6d4b3b',19);
 const spot='#8d6852';
 return `
 ${oval(130,203,98,6,'#3d6f8c2e')}
 ${line('M212 98C228 106 231 124 225 140',ink,5)}${oval(225,146,7,10,spot)}
 ${leg(96,'#eee3d2')}${leg(190,'#eee3d2')}
 ${line('M62 110C62 82 80 70 108 70H182C206 70 218 88 218 110C218 136 204 150 182 150H100C76 150 62 136 62 110Z',ink,4,'#fffaf0')}
 ${blob('M128 73C146 71 158 81 154 96C150 110 132 108 124 98C118 90 116 77 128 73Z',spot)}
 ${blob('M184 110C198 106 210 114 206 128C202 141 186 141 180 131C176 123 175 113 184 110Z',spot)}
 ${oval(160,132,7,5,spot)}
 ${leg(76,'#fffaf0')}${leg(170,'#fffaf0')}
 ${line('M64 100Q84 118 104 106','#e85d3a',7)}${oval(86,120,8,8,'#ffc93c')}${line('M82 122h8',ink,2.5)}
 ${line('M40 42C27 34 22 20 28 10C34 22 43 28 54 32Z','#b48a52',3,'#fff3cf')}
 ${line('M92 42C105 34 110 20 104 10C98 22 89 28 78 32Z','#b48a52',3,'#fff3cf')}
 ${line('M36 58C24 49 9 51 7 60C13 68 28 68 38 64Z',ink,3.5,'#fffaf0')}${blob('M32 59C24 54 15 55 13 60C18 64 27 64 33 62Z','#ffb8a8')}
 ${line('M96 58C108 49 123 51 125 60C119 68 104 68 94 64Z',ink,3.5,'#fffaf0')}${blob('M100 59C108 54 117 55 119 60C114 64 105 64 99 62Z','#ffb8a8')}
 <ellipse cx="66" cy="66" rx="37" ry="34" fill="#fffaf0" stroke="${ink}" stroke-width="4"/>
 ${blob('M72 33C88 33 101 44 101 58C92 57 80 50 72 33Z',spot)}
 ${faces(66,57,1,ink)}
 ${line('M40 86C40 77 52 74 66 74C80 74 92 77 92 86C92 98 80 103 66 103C52 103 40 98 40 86Z',ink,3.5,'#ffc8b6')}
 ${oval(56,88,3.8,5,'#c0705e')}${oval(76,88,3.8,5,'#c0705e')}`;
}
// 小象朝左；头上一朵小花。
function elephant(){
 const skin='#a9cbe2',dark='#3f6480';
 const leg=(x,col)=>line(`M${x} 132V194`,dark,34)+line(`M${x} 132V194`,col,27)+oval(x-6,196,3.6,3,'#fff')+oval(x+6,196,3.6,3,'#fff');
 return `
 ${oval(130,203,98,6,'#3d6f8c2e')}
 ${line('M214 100C228 108 230 124 225 134',dark,4)}
 ${leg(102,'#8fb6d0')}${leg(194,'#8fb6d0')}
 ${line('M64 108C64 76 86 62 118 62H178C206 62 220 82 220 108C220 136 204 150 180 150H100C78 150 64 134 64 108Z',dark,4,skin)}
 ${leg(80,skin)}${leg(172,skin)}
 ${line('M94 38C126 28 142 58 134 88C128 108 104 112 92 100Z',dark,4,skin)}${blob('M101 49C120 45 129 66 123 85C119 97 107 98 101 92Z','#f6bccb')}
 ${line('M56 86C52 110 44 130 28 134C18 136 13 126 21 122',dark,23)}${line('M56 86C52 110 44 130 28 134C18 136 13 126 21 122',skin,16)}
 ${line('M44 112h10M40 122h9','#7ea3bd',2.5)}
 <ellipse cx="64" cy="64" rx="38" ry="36" fill="${skin}" stroke="${dark}" stroke-width="4"/>
 ${faces(64,58,1.02,'#2c4a60')}
 ${flower(44,32,.8,'#ff9ecb','#ffd447')}`;
}
// 小松鼠坐着，抱着一颗松果，大尾巴翘在身后。
function squirrel(){
 const fur='#e8914a',d='#7a4423';
 return `
 ${oval(56,125,40,4.5,'#3d6f8c2e')}
 ${line('M60 118C40 98 70 74 80 52C88 32 102 16 113 30C124 46 114 62 110 80C104 106 90 124 60 118Z',d,4,'#d2733a')}
 ${line('M86 54C92 40 100 32 108 36','#f5ad6b',6)}
 ${oval(40,121,10,5,fur)}${oval(64,121,10,5,fur)}
 <ellipse cx="51" cy="96" rx="26" ry="26" fill="${fur}" stroke="${d}" stroke-width="4"/>
 ${oval(51,101,16,18,'#ffe3bb')}
 ${line('M33 40L30 22L45 33Z',d,3.5,fur)}${line('M69 40L72 22L57 33Z',d,3.5,fur)}
 <ellipse cx="51" cy="58" rx="27" ry="23" fill="${fur}" stroke="${d}" stroke-width="4"/>
 ${oval(51,66,13,8,'#ffe3bb')}
 ${faces(51,57,.82,'#4b2716')}
 ${oval(51,92,9,10,'#b8773a')}${line('M42 86Q51 78 60 86',d,3.5,'#8a5a2a')}${line('M51 80V75',d,3)}
 ${oval(40,92,6,5,fur)}${oval(62,92,6,5,fur)}`;
}
function frog(){
 const g='#86cf5b',d='#2f6b3a';
 return `
 ${oval(60,105,46,4.5,'#3d6f8c2e')}
 ${oval(22,92,19,11,'#6fbb4a')}${oval(98,92,19,11,'#6fbb4a')}
 <ellipse cx="60" cy="80" rx="35" ry="24" fill="${g}" stroke="${d}" stroke-width="4"/>
 ${oval(60,86,21,14,'#e6f7b6')}
 ${oval(42,101,10,5,g)}${oval(78,101,10,5,g)}
 ${line('M24 50C22 24 44 16 50 32C56 28 64 28 70 32C76 16 98 24 96 50C100 70 20 70 24 50Z',d,4,g)}
 ${oval(42,34,11,10,'#fdfff0')}${oval(78,34,11,10,'#fdfff0')}
 ${faces(60,36,1.06,'#24452b')}`;
}
function duck(){
 const y='#ffd23f',d='#a06c10';
 return `
 ${oval(60,115,40,4.5,'#3d6f8c2e')}
 ${line('M46 104v9l-7 2M46 113l7 2M72 104v9l-7 2M72 113l7 2','#f08a2a',4)}
 <ellipse cx="60" cy="86" rx="36" ry="25" fill="${y}" stroke="${d}" stroke-width="4"/>
 ${line('M88 78C100 74 106 80 102 88','#f5b82a',6)}
 ${line('M40 84Q52 98 68 88','#f2b322',6)}
 ${line('M58 22C54 10 62 6 66 8C63 13 68 15 72 14',d,3.5)}
 <ellipse cx="60" cy="47" rx="27" ry="25" fill="${y}" stroke="${d}" stroke-width="4"/>
 ${faces(60,44,.9,'#4b3410')}
 ${line('M48 55C48 49 72 49 72 55C72 62 48 62 48 55Z','#c4601a',3,'#ff9a2e')}`;
}
// 每个角色的画布大小、在卡片上的相对个头（老牛最大、小马中等、小朋友们最小）、水到它哪儿。
const cast={
 小马:{box:[200,190],size:.66,art:horse},
 妈妈:{box:[200,190],size:.72,art:()=>horse({mom:true,sack:false})},
 老牛:{box:[240,210],size:.95,art:cow,wet:.17},
 大象:{box:[240,210],size:.95,art:elephant,wet:.17},
 小松鼠:{box:[120,130],size:.4,art:squirrel,wet:.96},
 小青蛙:{box:[120,110],size:.34,art:frog,wet:.96},
 小鸭子:{box:[120,120],size:.37,art:duck,wet:.96}
};
const draw=(name,o)=>svg(cast[name].art(o),`0 0 ${cast[name].box.join(' ')}`);
// 卡片上的小图：脚都踩在同一条线上。real=true 时按真实个头画，比大小时一眼就看得出来；
// water 画出这个朋友说的水有多深。
function portrait(name,{real=false,water=false}={}){
 const {box:[w,h],size,art,wet}=cast[name];
 let s=(real?size*90:86)/h;
 if(w*s>98)s=98/w;
 const x=(100-w*s)/2,y=96-h*s;
 let band='';
 if(water&&wet){
  const top=96-h*s*wet,l=Math.max(1,x-6),r=Math.min(99,x+w*s+6),n=Math.max(2,Math.round((r-l)/12)),k=(r-l)/n;
  const crest=`M${l} ${top}${Array.from({length:n},()=>`q${k/2} -4 ${k} 0`).join('')}`;
  band=`<path d="${crest}V98H${l}Z" fill="#62bff0" opacity=".42"/>${line(crest,'#ffffff',2.4)}`;
 }
 return svg(group(`translate(${x} ${y}) scale(${s})`,art())+band);
}
function mill(){
 const wood='#a8653a';
 return svg(`
 ${oval(70,196,52,5,'#3d6f8c2e')}
 ${line('M38 195L47 82H93L102 195Z',wood,4,'#ffe6b4')}
 ${line('M48 120H92M45 156H95',wood,3)}
 ${line('M60 195V168Q70 156 80 168V195Z',wood,3.5,'#c57a46')}
 ${oval(70,135,9,9,'#8fd0ee')}${line('M70 126V144M61 135H79',wood,2.5)}
 ${line('M35 86L70 48L105 86Z','#9c3f22',4,'#e8693d')}
 <g class="blades">${[0,90,180,270].map(r=>group(`rotate(${r} 70 64)`,line('M70 64V8',wood,5)+`<rect x="72" y="10" width="17" height="44" rx="3" fill="#fff8e6" stroke="${wood}" stroke-width="3"/>`+line('M72 24H89M72 39H89',wood,2))).join('')}
 ${oval(70,64,7,7,'#ffc93c')}</g>`,'0 0 140 200');
}
// 一袋麦子：磨坊旁每送到一袋就多一袋。
const sackArt=svg(line('M14 58C4 42 10 31 22 27L30 23C34 19 38 19 42 23L50 27C62 31 66 44 56 58C42 64 28 64 14 58Z','#a5733d',4,'#f6e2ad')+
 line('M24 29Q35 35 48 29','#a5733d',4)+line('M35 24V6','#c48a2c',3)+oval(35,6,4,7,'#f2b632')+flower(36,46,.6,'#fffdf2','#ffb43c'),'0 0 70 66');
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
const puff=svg(cloud,'0 -2 100 44');
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function tree(c){
 return svg(line('M60 200V90','#986238',16)+line('M60 140L34 112M60 120L82 100','#986238',8)+
  line('M38 112C-6 112 -2 52 26 46C26 4 96 2 98 44C126 50 122 110 84 108Q70 124 38 112Z',c,2,c)+
  oval(36,52,6,10,'#afe077')+oval(84,64,5,8,'#afe077')+oval(62,30,5,8,'#afe077'),'0 0 120 200');
}
function reeds(){
 return svg(line('M20 80Q18 40 10 14M30 80Q30 36 34 6M40 80Q44 46 56 24','#5f9a45',4)+
  oval(34,14,4,11,'#a8693c')+oval(10,20,3.5,9,'#a8693c')+group('rotate(-38 48 50)',oval(48,50,5,14,'#7ab650')),'0 0 60 82');
}
// 小河：从远处的小山流下来，越近越宽。整张拉伸铺满，所以只用圆滑的形状，线宽不跟着拉伸。
function riverside(){
 const crisp='vector-effect="non-scaling-stroke"';
 // 河中间的小浪花：越近越长。
 const waves=[[468,440,9],[516,470,10],[446,578,12],[580,560,14],[384,690,16],[580,740,18],[330,830,20],[620,880,22],[420,950,24]].map(([x,y,k])=>
  `<path d="M${x} ${y}q${k/2} -6 ${k} 0t${k} 0" stroke="#e3f7ff" stroke-width="4" ${crisp}/>`).join('');
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset=".36" stop-color="#e9fbe4"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#a6e0f7"/><stop offset=".35" stop-color="#7fcdf0"/><stop offset="1" stop-color="#5ab9e6"/></linearGradient></defs>
 <rect width="1000" height="1000" fill="url(#sky)"/>
 <path d="M0 330Q120 250 260 300T520 296T780 290T1000 270V1000H0Z" fill="#88d2a2"/>
 <path d="M0 352Q170 300 380 362T760 330T1000 336V1000H0Z" fill="#a6db78"/>
 <path d="M0 400Q260 372 500 392T1000 390V1000H0Z" fill="#b8e57e"/>
 <path d="M487 356C474 404 440 460 410 520S330 690 212 1000H788C670 690 620 600 590 520S526 404 513 356Z" fill="#f2db9c" stroke="#e6c47c" stroke-width="3" ${crisp}/>
 <path d="M490 358C478 404 446 462 418 522S342 694 230 1000H770C658 694 610 600 582 522S522 404 510 358Z" fill="url(#water)"/>
 ${waves}`,'0 0 1000 1000','preserveAspectRatio="none"');
}
// 河里的落脚点：一圈水波；最后一个是对岸妈妈身边的小花。
const ring=svg(`<ellipse cx="50" cy="20" rx="44" ry="13" stroke="#fffef4" stroke-width="5"/><ellipse cx="50" cy="20" rx="24" ry="6.5" stroke="#e3f7ff" stroke-width="4"/>`,'0 0 100 40');
const lily=svg(`<path d="M50 20L94 14C96 30 74 36 50 36C22 36 4 30 6 20C8 8 30 4 50 4C62 4 72 6 78 9Z" fill="#7bc25a" stroke="#3f8a45" stroke-width="3"/>${flower(50,16,1.1,'#ffd0dc','#ffd447')}`,'0 0 100 40');
const shore=svg(flower(50,21,1.15,'#fffef4','#ffb43c'),'0 0 100 40');
const drop=svg('<path d="M50 6C66 34 80 50 80 66A30 30 0 0 1 20 66C20 50 34 34 50 6Z" fill="currentColor"/>');
// 「走一步」按钮上的小马蹄印。
const hoofIcon=svg('<path d="M18 86C8 56 20 14 50 14S92 56 82 86L64 84C70 62 64 38 50 38S30 62 36 84Z" fill="currentColor"/>');
// 模式按钮上的小卡片：n 张。
const deck=n=>svg(Array.from({length:n},(_,i)=>`<rect x="${n===2?8+i*46:3+i*33}" y="22" width="${n===2?38:28}" height="56" rx="9" fill="#fffef3" stroke="#3b9fd4" stroke-width="6"/>`).join(''));
