const brown='#694331';
function bunny(sleep=false){
 const head=`<g class="ear">${line('M73 64C21 -7 68 -20 91 52C104 -21 154 -2 122 61Z',brown,4,'#fffcf1')}
 ${line('M79 50Q68 20 60 18M110 48Q119 18 124 16','#ffab9b',10)}</g>
 ${line('M43 83C48 40 131 28 149 75C173 135 29 137 43 83Z',brown,4,'#fffdf3')}
 ${sleep?face(108,86,1.39,brown,true):faces(108,86,1.39,brown)}${oval(108,88,4,2.5,'#e27f67')}`;
 return svg(`
 ${oval(91,192,67,8,'#97663745')}
 ${line('M70 161Q126 145 150 172Q158 194 103 187','#915841',4,'#fffef1')}
 ${oval(36,148,18,18,brown)}${oval(36,148,14.5,14.5,'#fff9e5')}
 ${line('M77 96Q49 112 49 151Q53 184 92 181Q130 180 123 141L108 107Z',brown,4,'#fff9e6')}
 ${line('M62 162Q90 145 101 169Q110 195 68 189Q48 184 62 162Z',brown,4,'#fffef3')}
 ${line('M71 113Q48 132 18 111L38 101L23 86Q49 79 77 95Z','#ac452c',4,'#ff7146')}
 ${line('M70 106Q84 122 119 106L121 122Q84 140 62 117Z','#a9472d',4,'#ff6338')}
 ${line('M101 131Q132 112 139 130Q145 148 111 154',brown,4,'#fff9ea')}
 ${sleep?group('rotate(12 96 124)',head)+'<g class="zz" fill="#325d81" font-weight="900"><text x="14" y="62" font-size="34">Z</text><text x="2" y="24" font-size="23">z</text></g>':head}`,'0 -5 180 210')
}
function tortoise(){
 const dark='#315741';
 return svg(`
 ${oval(100,159,82,10,'#97663745')}
 ${line('M37 123Q11 128 7 109Q3 138 39 139Z',dark,4,'#8ccf60')}
 ${line('M68 127Q53 165 85 156L102 131M140 136Q168 163 172 137L146 117',dark,4,'#69b564')}
 ${line('M35 124Q71 118 145 86L162 99Q175 136 128 145H72Z',dark,4,'#b3dc66')}
 ${line('M32 128Q15 161 43 156L64 137M114 132Q105 168 132 159L145 133',dark,4,'#a8d95e')}
 ${line('M18 113C28 23 121 23 131 113Z',dark,4,'#2d9462')}
 ${line('M22 95L46 85L63 110M46 85L59 61L48 54M59 61L85 63L98 88L82 109M85 63L95 51M98 88L124 83',dark,4)}
 ${line('M53 84L63 67L81 69L91 87L78 104H67Z','#59b763',2,'#59b763')}
 ${line('M38 74Q46 59 69 54','#85cf69',6)}
 ${line('M18 108Q54 99 128 107Q143 110 132 124Q98 135 21 124Q9 121 18 108Z',dark,4,'#ffda66')}
 ${line('M118 92Q140 110 154 103L151 119Q124 123 108 109Z','#a54b2b',4,'#ff753d')}
 ${line('M114 104Q86 121 85 145L106 137L114 149Q122 138 128 114Z','#a54b2b',4,'#ff753d')}
 <g class="head">${line('M102 67C103 17 168 13 184 51C210 122 95 124 102 67Z',dark,4,'#b1dd63')}
 ${line('M119 44q8 -9 18 -9','#def394',5)}
 ${faces(152,71,1.11,'#2b4937')}</g>`,'0 0 200 170')
}
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
function tree(x,y,s,c){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-121','#986238',21)+line('M0 -49L-39 -89M0 -88L30 -111','#986238',11)+
 line('M-23 -76C-120 -72 -102 -174 -70 -189C-66 -289 46 -289 53 -206C125 -196 92 -94 46 -99Q25 -69 -23 -76Z',c,2,c)+
 line('M-8 -79V-167M-8 -126L-42 -158M-8 -105L32 -147','#3d8355',7)+
 oval(-47,-198,8,14,'#afe077')+oval(33,-179,7,10,'#afe077')+oval(13,-220,6,10,'#afe077'));
}
function meadow(){
 const near=Array.from({length:25},(_,i)=>group(`translate(${i*52} 433)`,oval(0,0,50,30+(i*41)%49,i%3?'#6ab668':'#8ccb68'))).join('');

 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset=".63" stop-color="#effddf"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#sky)"/>
 ${group('translate(137 109) scale(1.68)',cloud)}
 ${group('translate(808 153) scale(1.7)',cloud)}
 ${group('translate(362 223) scale(.86)',cloud)}
 <path d="M0 342Q145 228 339 306T670 305T1000 316T1200 291V600H0Z" fill="#88d2a2"/>
 <path d="M0 331Q167 268 418 374T952 325T1200 326V600H0Z" fill="#b1df72"/>
 ${tree(22,396,1.32,'#47a469')}${tree(147,416,.89,'#62bc69')}${tree(1077,404,.81,'#70ba5e')}${tree(1194,408,1.28,'#419e66')}
 ${near}
 <path d="M0 447Q339 399 649 436T1200 426V600H0Z" fill="#c2e77c"/>
`,'0 0 1200 600','preserveAspectRatio="none"')
}
const flag=svg(line('M19 97V9','#83502f',6)+oval(19,8,7,7,'#f8a52f')+line('M23 14C45 1 62 25 94 11L76 33L93 47C57 65 47 34 23 50Z','#c54227',3,'#ff6441')+flower(46,30,.82),'0 0 100 103');
const fruitStem=line('M50 32Q48 18 41 9',brown,6)+group('rotate(-28 66 16)',oval(66,16,16,8,'#5aaa48'));
const apple=c=>line('M49 28C1 6 0 76 31 90Q43 94 50 88Q68 99 81 78C100 41 80 14 49 28Z',brown,3,c)+fruitStem+line('M25 48Q27 36 36 36','#fff5dd',5);
const berry=line('M14 43C14 13 87 11 86 43Q51 140 14 43Z','#9e3629',3,'#ff5544')+line('M50 22L26 10L32 26L18 35L43 34L50 45L56 32L80 34L65 23L69 11Z','#408045',3,'#82bc41')+[[30,44],[45,54],[60,45],[70,41],[35,61],[55,68],[67,57],[49,78]].map(([x,y])=>oval(x,y,2,3,'#ffe292')).join('');
const star=line('M46 10Q50 2 55 11L66 33L91 36Q100 38 93 45L76 63L80 86Q81 96 72 92L50 80L28 92Q19 96 20 86L24 63L7 45Q0 38 9 36L34 33Z','#e68e1e',3,'#ffdb42')+face(50,53,.87);
const art={
 苹果:apple('#ee3b3b'),青苹果:apple('#a6d946'),橘子:oval(50,56,39,37,'#ff9320')+fruitStem+line('M24 48Q27 38 34 36','#ffce56',6),
 香蕉:line('M13 70Q70 82 66 13L78 10Q107 68 49 87Q21 92 10 77Z','#bd781c',3,'#ffdc39')+line('M17 75Q68 84 75 33','#fff188',6)+line('M67 14L78 11','#775428',7),
 圆形:oval(50,50,41,41,'#f8ab21')+face(50,53),三角形:line('M50 8L94 86H6Z','#fc7050',6,'#fc7050')+face(50,62),正方形:'<rect x="10" y="10" width="80" height="80" rx="8" fill="#55ace7"/>'+face(50,52),
 叶子:line('M18 80Q4 24 90 9Q94 92 18 80Z','#358355',3,'#7ec845')+line('M9 90L73 29M42 58V39M54 48H72','#337b3b',5),
 小花:flower(50,50,3.1,'#ff859c','#ffcf43'),太阳:group('translate(50 50)',Array.from({length:10},(_,i)=>group('rotate('+36*i+')',line('M0 -37V-45','#ffad28',6))).join('')+oval(0,0,30,30,'#ffcd39')+face(0,0,.8)),
 白云:'<rect x="3" y="10" width="94" height="80" rx="26" fill="#cfeeff"/>'+group('translate(1 22)',cloud.replace('fill="#fffef4"','fill="#fff" stroke="#82c4e3" stroke-width="3"'))+face(50,49,.73),
 小鱼:line('M27 46L5 30L7 73L28 58Q56 99 96 52Q61 3 27 46Z','#3476a7',3,'#50bfe9')+oval(75,44,4,5,brown)+line('M45 37Q37 50 45 65','#d4f7ff',6),
 小狗:oval(50,53,39,37,'#f4bc6c')+oval(15,37,12,24,'#a46132')+oval(85,37,12,24,'#a46132')+oval(50,61,19,15,'#fff4c9')+face(50,52,1.12)+oval(50,54,5,4,brown),
 小猫:line('M13 42L14 11L35 24Q50 20 65 24L86 11L87 42Q103 87 50 87T13 42Z','#986542',3,'#ffcf75')+face(50,54,1.13)+line('M42 25v9M58 25v9M3 53l15 5M97 53l-15 5M3 70l14 -4M97 70l-14 -4','#995635',3),
 小鸡:line('M50 21Q43 5 36 12M50 21Q53 4 62 9','#f2a51d',5)+oval(50,56,39,36,'#ffcd32')+oval(13,62,8,13,'#f5b51d')+oval(87,62,8,13,'#f5b51d')+line('M38 91v7l-6 1M38 98l6 1M62 91v7l-6 1M62 98l6 1','#eb712e',3.5)+face(50,49,1.25)+line('M43 54H57L50 65Z','#eb712e',3,'#fc8c26')
};
function picture(name){
 // 「一颗 / 两颗 / 三颗 + 东西」才是数量图。只看第一个字，会把「三角形」画成三颗星星。
 const count=name[1]==='颗'?'一两三'.indexOf(name[0])+1:0;
 if(!count)return svg(art[name]);
 const item=name.includes('草莓')?berry:star;
 // Each item sits in its own .n group so it can be pointed at, one by one, while counting.
 return svg((count===1?[[15,15,.7]]:count===2?[[0,25,.5],[50,25,.5]]:[[26,0,.47],[2,48,.47],[51,48,.47]]).map(([x,y,s],i)=>group(`translate(${x} ${y}) scale(${s})`,`<g class="n" style="--i:${i}">${item}</g>`)).join(''));
}
art.小汽车=line('M8 68V51L23 45L36 23H68L79 46L93 52V72H8Z','#b9462d',3,'#fa6141')+line('M31 44L41 29H61L70 44Z','#fff',2,'#bcf6ff')+[25,75].map(x=>oval(x,72,12,12,'#39445c')+oval(x,72,5,5,'#fff')).join('');
art.火车='<rect x="10" y="28" width="42" height="48" rx="5" fill="#24a493"/><rect x="5" y="19" width="52" height="11" rx="4" fill="#ed663e"/><rect x="18" y="36" width="24" height="21" fill="#fff9ce"/><rect x="49" y="47" width="40" height="29" fill="#ffb339"/>'+line('M77 40V29','#eb7845',15)+[27,54,80].map(x=>oval(x,74,11,11,brown)+oval(x,74,4,4,'#ffe7a1')).join('');
art.大象=oval(22,46,21,31,'#76a5c6')+oval(78,46,21,31,'#76a5c6')+oval(50,43,32,35,'#9dc6e1')+face(50,43,1.04)+line('M50 53V76Q50 93 68 83','#82b3d3',16)+line('M44 61h11M44 69h11','#5588a8',2);
art.小兔=[32,68].map(x=>oval(x,30,11,28,'#c07666')+oval(x,30,8,25,'#fff8e9')+oval(x,30,4,19,'#ffad99')).join('')+oval(50,65,39,30,'#c07666')+oval(50,65,36,27,'#fff8e9')+face(50,64,1.2);
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function daisies(){
 return svg([[-13,12,.66],[23,19,.54],[2,-8,1]].map(([x,y,s],i)=>
 group(`translate(${x} ${y}) scale(${s})`,line('M0 2V25','#579b47',3)+group('rotate(-44 -6 18)',oval(-6,18,4,9,'#70ad44'))+flower(0,0,1,i?'white':'#ffc03d',i?'#ffad20':'#fe8731'))).join(''),'-30 -26 69 66');
}
// 模式按钮上的小图标：n 张卡片。
const deck=n=>svg(Array.from({length:n},(_,i)=>`<rect x="${n===2?8+i*46:3+i*33}" y="22" width="${n===2?38:28}" height="56" rx="9" fill="#fffef3" stroke="#e98a3a" stroke-width="6"/>`).join(''));
// 每赢一局，终点旁开一朵花。
const bloom=i=>line('M50 58V97','#579b47',6)+group('rotate(-42 38 84)',oval(38,84,7,13,'#70ad44'))+flower(50,40,3,['#ffffff','#ffc03d','#ffb0c0'][i%3],['#ffad20','#fe8731','#ffcf43'][i%3]);
