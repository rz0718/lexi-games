// 气球和小兔都用自己的坐标画，舞台缩放时绳结始终接在一起。
const ink='#542f32';
const coats={
  red:    ['#ff9991','#ff565e','#ec3353','#c9314b','#ed3e55'],
  yellow: ['#fff186','#ffcf32','#ffab21','#ec8c24','#ff9254'],
  blue:   ['#a4edff','#51bbff','#3983f1','#326cc5','#ff9188'],
  violet: ['#e4c0ff','#b58aff','#9661ec','#8052c4','#ff8fab'],
  mint:   ['#9bffee','#3cddbf','#11b89d','#179384','#ff9985']
};
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const star=(x,y,s=1,fill='#ffda39',edge='#f7a02b')=>group(`translate(${x} ${y}) scale(${s})`,
  line('M-4-13Q0-22 4-13L7-7 15-6Q22-5 16 2L11 6 12 13Q13 21 6 17L0 14-6 17Q-13 21-12 13L-11 6-16 1Q-22-5-15-6L-7-7Z',edge,2.6,fill));
const glint=(x,y,s,c='#fffdf6')=>group(`translate(${x} ${y}) scale(${s})`,path('M0-21Q3-3 17 0Q3 3 0 21Q-3 3-17 0Q-3-3 0-21',c));
const eyes=(x,y,open)=>group(`translate(${x} ${y})`,open?
  `<g class="eye">${oval(0,0,6.1,8.2,ink)+oval(-1.5,-3.5,2,2.3,'#fff')}</g>`:
  line('M-7 2Q0-10 7 2',ink,5));
function smile(x,y,blush,happy=false){
  return group(`translate(${x} ${y})`,
    [-1,1].map(k=>oval(k*48,11,12,7.6,blush)+eyes(k*33,0,!happy)).join('')+
    (happy?line('M-12 6Q0 9 12 6C10 31-10 31-12 6Z',ink,4,ink)+path('M-7 16Q0 12 7 16Q0 28-7 16','#ff8676'):
      line('M-10 7Q0 21 10 7',ink,4.5)));
}
// 180 × 222，结在 (90, 204)。同屏的渐变 ID 不能重复。
function balloon(id,color,happy=false){
  const [light,mid,base,rim,blush]=coats[color];
  return `<defs><radialGradient id="${id}" cx=".34" cy=".25" r=".76">
    <stop stop-color="${light}"/><stop offset=".64" stop-color="${mid}"/><stop offset="1" stop-color="${base}"/>
    </radialGradient></defs>`+
    line('M88 198L79 215Q89 219 101 215L92 198Z',rim,3,mid)+
    line('M90 202C52 201 5 143 5 89C5-23 175-23 175 89C175 144 128 201 90 202Z',rim,4,`url(#${id})`)+
    path('M17 115C37 172 122 211 165 104C160 140 122 194 90 194C60 194 24 151 17 115','#ffffff29')+
    line('M30 65Q36 44 55 34','#ffffffd9',13)+oval(71,26,6,5,'#fffc')+
    line('M143 139Q137 150 129 157','#ffffff48',5)+
    line('M84 203L96 203',rim,6)+
    `<g class="regular">${smile(90,105,blush,happy)}</g><g class="delighted">${smile(90,105,blush,true)}</g>`;
}
const bunnyInk='#734137';
const fur=(d,c='#fffcf2')=>line(d,bunnyInk,4.5,c);
function rabbit(){
  const ear=fur('M-13 55C-30 3-30-43-8-48C12-53 24-11 15 55Z')+
    path('M-5 45C-16 12-20-28-8-30C3-32 9 13 6 44Z','#ffa39b');
  return svg(
    // 毛球尾巴、后脚和背带裤
    fur('M166 198C183 180 208 193 205 213C206 229 187 236 170 223Z')+
    fur('M87 218C71 224 74 240 60 243C41 249 45 268 67 265C88 262 105 252 109 232Z')+
    fur('M142 228C146 254 167 264 180 257C198 248 181 230 165 221Z')+
    oval(170,246,7.5,5,'#ffa697')+
    fur('M70 172Q120 151 170 172Q189 206 175 235Q154 249 137 236Q120 242 104 238Q83 248 62 232Q54 199 70 172','#25bfb0')+
    path('M64 215Q105 240 178 214L173 233Q154 245 137 232Q121 237 103 234Q85 245 64 230','#159f9d')+
    fur('M72 175L88 178 88 202 151 202 151 178 166 175 169 206Q121 229 68 206Z')+
    // 两只小爪子
    fur('M77 179C57 177 55 161 32 161C5 162 9 192 30 201Q50 212 69 207')+
    path('M19 184Q38 200 66 192L67 205Q31 208 19 184','#ffe4cd')+
    '<g class="paw">'+fur('M164 179C189 181 196 149 217 162C240 177 211 215 172 207')+
    path('M174 196Q203 196 222 177Q212 206 174 205','#ffe4cd')+'</g>'+
    fur('M73 176L90 176 95 198H145L151 176 167 176 171 211Q122 234 68 211Z','#31caba')+
    oval(83,201,4,4,'#fff3a7')+oval(157,201,4,4,'#fff3a7')+star(120,212,.77)+
    // 耳朵、脸颊、头顶的呆毛
    `<g class="head">`+group('translate(78 48) rotate(-13)',ear)+group('translate(159 51) rotate(23)',ear)+
    fur('M46 103Q51 68 97 61Q93 48 116 57Q131 42 138 62Q184 67 195 102C219 136 195 173 163 181Q120 193 76 181C36 170 22 133 46 103Z')+
    path('M40 135C57 188 186 183 200 132Q195 184 120 184Q53 185 40 135','#ffe6cf')+
    [-1,1].map(k=>oval(120+52*k,143,13,8.5,'#ffaca1')+eyes(120+35*k,128,true)).join('')+
    path('M114 135Q120 131 126 135Q126 139 120 141Q114 139 114 135',ink)+
    line('M109 144Q120 151 131 144Q129 160 120 160Q111 160 109 144Z',ink,3.5,'#fa8473')+
    line('M106 143Q114 149 120 140Q126 149 134 143',ink,3.5)+'</g>',
    '0 0 240 270');
}
function flightArt(){
  $('red').innerHTML=svg(balloon('bigRed','red'),'0 0 180 222');
  $('yellow').innerHTML=svg(balloon('lilGold','yellow',true),'0 0 180 222');
  $('bunny').innerHTML=rabbit();
  $('ribbons').innerHTML=svg(
    line('M159 244C166 302 218 290 247 331M500 239C483 294 435 278 389 345','#846151',3.3)+
    glint(48,276,1.1)+glint(79,302,.52)+glint(585,290,.92)+glint(605,265,.52)+
    glint(401,90,1.05,'#ffb72e')+glint(431,67,.58)+glint(251,111,.78)+
    line('M211 350l-8 8m10 7-5 8m228-20 10 5m-16 7 5 8','#fff',5),
    '0 0 660 418');
}
const ribbon=(x,y,end,color)=>line(`M${x} ${y}c28 40-31 48 4 ${end-y}`,color,3);
// 每边都是 300 × 400。比较数量时，一只气球和三只气球的大小完全一样。
function bunch(id,color,n){
  const many=n===3;
  const balloons=many?[[65,170,-13],[234,170,13],[150,95,0]]:[[150,170,0]];
  const strings=many?line('M84 250Q105 295 150 320Q195 295 216 250','#90614b',3)+line('M150 176V320','#90614b',3):line('M150 250V320','#90614b',3);
  return svg(strings+ribbon(150,320,391,'#90614b')+
    balloons.map(([x,y,tilt],i)=>group(`translate(${x} ${y}) rotate(${tilt}) scale(.82) translate(-90 -105)`,balloon(id+i,color))).join('')+
    group('translate(150 320)',line('M0 0Q-34-30-31-6Q-34 14 0 0Q34 14 31-6Q34-30 0 0Z',coats[color][3],3,coats[color][1])+oval(0,0,7,7,coats[color][2])),
    '0 0 300 400');
}
function single(id,color){
  return svg(ribbon(90,201,318,'#90614b')+balloon(id,color),'0 0 180 324');
}

// 草坡跟随屏幕铺开，树、房子和花保持原来的比例。
function meadow(){
  return svg(
    path('M0 153Q110 2 350 139T833 114Q1074 0 1280 137V350H0Z','#93dcbc')+
    path('M0 86C227 33 438 220 705 166S1042 71 1280 149V350H0Z','#9fdb8e')+
    path('M0 154Q240 103 469 195T955 161Q1114 118 1280 154V350H0Z','#7bcba1')+
    path('M0 137C293 154 413 240 757 191Q1143 112 1280 148V350H0Z','#d2ed80')+
    path('M0 151C270 166 450 248 750 205Q1114 142 1280 162V350H0Z','#b9e873')+
    path('M0 219C213 179 499 291 724 240Q1103 159 1280 221V350H0Z','#a4de6d')+
    path('M0 239C222 206 406 296 686 267S1022 204 1280 239V350H0Z','#c0e978'),
    '0 0 1280 350','preserveAspectRatio="none"');
}
function tree(x,y,s,leaf,shade){
  return group(`translate(${x} ${y}) scale(${s})`,
    oval(0,0,31,5,'#65b65383')+
    line('M0-2V-73M0-29L17-49M0-21L-13-36','#ae7a45',8)+
    path('M0-122C-36-122-63-36 0-36C63-36 36-122 0-122',shade)+
    path('M0-122C-23-122-38-91-35-71C-24-48 30-56 28-96Q19-122 0-122',leaf)+
    oval(-14,-96,4,7,'#d7f5839c')+oval(-23,-83,3,4,'#d7f5839c'));
}
function village(){
  return svg(
    tree(90,161,.84,'#6dcd70','#45af6b')+tree(251,184,.51,'#74cf6c','#51b672')+
    group('translate(119 90) rotate(4)',
      oval(50,77,62,7,'#8bc75c')+
      line('M75 16V-5','#c16e46',12)+
      path('M5 32L48 3 93 32V76H5Z','#fffae5')+path('M53 24H94V76H53Z','#ffda89')+
      line('M-2 31L28-2H76L103 31Z','#ec7457',4,'#ff9460')+
      path('M4 34L29 4 54 34Z','#fffae5')+
      line('M-1 33L29-2 58 33','#d95e46',7)+
      path('M18 76V53C18 38 39 38 39 53V76Z','#cf814c')+
      oval(31,60,2,2,'#ffe37a')+
      line('M64 52H83M73 43V61','#60bdd0',10)+line('M60 52H87M73 39V65','#fffae5',3))+
    tree(31,177,1.27,'#55bf72','#38a669')+
    tree(212,183,.72,'#8cda63','#5bb75e'),'0 0 280 200');
}
function garden(){
  const bush=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,
    path('M-50 0C-68-21-52-53-24-45C-9-109 61-81 45-36C74-53 95-17 81 0Z','#6ec663')+
    path('M-52 0C-58-19-38-49-13-29C-12-58 35-64 40-22Q72-37 81 0Z','#51b971')+
    oval(-21,-18,5,7,'#9cdd71')+oval(-4,-22,4,5,'#9cdd71'));
  return svg(
    tree(209,174,1.18,'#84d664','#45b666')+tree(302,166,1.32,'#56c073','#3ba06c')+
    bush(139,188,.81)+bush(232,193,1)+bush(308,198,1.55)+bush(52,183,.5),
    '0 0 320 210');
}
function daisies(){
  const grass=(x,y,k)=>group(`translate(${x} ${y}) scale(${k})`,line('M0 0L-9-9M4-3L6-17M13-4L22-11','#7acd5f',5));
  const stem=(x,y,k,color)=>group(`translate(${x} ${y}) scale(${k})`,
    line('M0 0Q4-13 0-25M1-6L-9-14M1-10L13-18','#6dbc58',5)+flower(0,-29,1,color));
  return svg(grass(27,30,.7)+grass(140,59,.6)+grass(223,140,.98)+grass(316,91,.53)+
    grass(437,63,.57)+grass(50,154,.75)+grass(353,179,.89)+
    stem(75,113,1.6,'white')+stem(32,119,1,'#ff9075')+stem(111,117,.72,'#ffef5f')+
    stem(201,42,.68)+stem(295,140,1,'#ff9ca2')+stem(265,137,.63)+
    stem(416,116,.53,'#fff56b')+stem(135,184,1.17,'#ffef5c'),
    '0 0 460 190');
}
function sunshine(){
  return svg(Array.from({length:12},(_,i)=>group(`rotate(${i*30} 70 70)`,line('M70 6V16','#ffb527',7))).join('')+
    oval(70,70,43,43,'#ffbc2d')+oval(70,68,42,41,'#ffda45')+
    group('translate(70 70) scale(.55)',smile(0,0,'#ff9770')),'0 0 140 140');
}
const cloud=svg(path('M24 73C-11 73-5 31 28 35C38-9 107-10 116 29C136 9 166 19 170 41C209 33 211 73 181 73Z','#fffffff0')+
  line('M51 85H119M135 85H144','#ffffffab',5),'0 0 204 91');
const birds=svg(line('M5 40Q20 35 31 51Q34 35 52 30M70 9Q82 8 91 18Q97 7 110 5','#61bace',5),'0 0 120 58');
function scenery(){
  return [['sun',sunshine()],['cloud',cloud],['cloud far',cloud],['cloud puff',cloud],['birds',birds],
    ['hill',meadow()],['village',village()],['garden',garden()],['grass',daisies()],['grass other',daisies()]]
    .map(([name,picture])=>`<div class="${name}">${picture}</div>`).join('');
}
