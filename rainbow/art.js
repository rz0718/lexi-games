// 彩虹毛毛虫的画：毛毛虫（五节身子，吃一种颜色亮一节）、茧、蝴蝶，还有十一样吃的，每样 100×100。
const ink='#5a3a22',PALE='#f7f5e1';
const ring=(x,y,w,h,c,sw=4,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const shine=(d,w=5)=>line(d,'#ffffffa8',w);

/* ---------- 毛毛虫：头在右边，第一口吃的颜色亮在离头最近的一节 ---------- */
const SEG=[[232,96],[186,103],[140,96],[94,103],[50,98]];
function wormArt(colors){
  const feet=([x,y])=>line(`M${x-9} ${y+27}v10M${x+9} ${y+27}v10`,ink,9);
  return svg(oval(170,142,150,6,'#3b5a1e22')+
    SEG.map(feet).join('')+
    SEG.map(([x,y],i)=>`<g class="seg" data-i="${i}">${ring(x,y,31-i,31-i,colors[i]||PALE)}${colors[i]?shine(`M${x-17} ${y-7}Q${x-13} ${y-17} ${x-4} ${y-20}`):''}</g>`).reverse().join('')+
    `<g class="head">${line('M276 42Q268 20 254 18M306 40Q312 18 328 16',ink,4.5)}${ring(252,17,7,7,'#ffc93c',3.5)}${ring(330,15,7,7,'#ffc93c',3.5)}
    ${ring(291,79,43,42,'#b9e26a')}${shine('M262 62Q268 50 279 46')}${faces(291,78,1.12,ink)}</g>`,'0 0 360 150');
}
/* ---------- 茧：挂在小树枝上，一圈一圈都是吃过的颜色 ---------- */
function cocoonArt(colors){
  const body='M100 40C134 46 142 92 128 126C120 146 108 156 100 160C92 156 80 146 72 126C58 92 66 46 100 40Z';
  return svg(line('M30 22Q100 10 172 24','#986238',11)+line('M100 18V42',ink,4)+group('translate(168 20) rotate(-20)',line('M0 0Q12-16 30-8Q18 10 0 0Z',ink,3,'#7dbd55'))+
    `<clipPath id="cc"><path d="${body}"/></clipPath><path d="${body}" fill="${PALE}"/>
    <g clip-path="url(#cc)">${colors.map((c,i)=>line(`M50 ${56+i*22}Q100 ${74+i*22} 150 ${56+i*22}`,c,14)).join('')}</g>`+
    line(body,ink,4)+face(100,92,.95,ink,true),'0 0 200 170');
}
/* ---------- 彩虹蝴蝶：翅膀用的就是吃过的五种颜色 ---------- */
function butterflyArt(c){
  const wing=`${line('M120 84C96 20 26 4 14 40C6 72 60 104 120 96Z',ink,4.5,c[0])}${line('M108 82C88 42 42 26 34 48C30 68 66 88 108 88Z',c[1],2,c[1])}${oval(58,56,13,11,c[2])}
    ${line('M120 94C70 96 34 118 48 144C64 166 108 146 120 106Z',ink,4.5,c[3])}${line('M108 106C82 108 58 122 65 137C76 148 100 134 108 112Z',c[4],2,c[4])}`;
  return svg(`<g class="wing">${wing}</g><g transform="translate(240 0) scale(-1 1)"><g class="wing">${wing}</g></g>`+
    line('M110 40Q104 18 90 16M130 40Q136 18 150 16',ink,4)+ring(89,15,5.5,5.5,'#ffc93c',3)+ring(151,15,5.5,5.5,'#ffc93c',3)+
    ring(120,112,13,34,'#8fca55')+line('M109 106h22M109 120h22','#5f9b35',4)+ring(120,60,29,27,'#b9e26a')+faces(120,59,.78,ink),'0 0 240 166');
}

/* ---------- 吃的 ---------- */
const sprig=(x,y,s=1,r=0)=>group(`translate(${x} ${y}) rotate(${r}) scale(${s})`,line('M0 0C-14-16-10-34 0-42C10-34 14-16 0 0Z',ink,3.5,'#62b54f'));
const bowl=(c='#58a8dc')=>line('M12 52H88Q86 88 62 90H38Q14 88 12 52Z',ink,4,c)+line('M24 68Q50 76 76 68','#ffffff90',4);
const foods={
  tomato:ring(50,56,37,33,'#f0503c')+line('M50 28L34 20L40 32L26 38L43 38L50 47L57 38L74 38L60 32L66 20Z',ink,3,'#55a84c')+line('M50 28V14',ink,5)+shine('M22 58Q22 46 31 40'),
  carrot:sprig(64,34,.75,-8)+sprig(68,36,.75,28)+sprig(72,40,.7,62)+line('M56 30Q74 26 76 46Q70 66 20 88Q12 90 14 82Q32 38 56 30Z',ink,4,'#ff9233')+line('M46 42l9 8M36 58l9 7M60 56l-8-5','#d96a17',4),
  corn:line('M50 8C70 12 74 40 70 70L50 88L30 70C26 40 30 12 50 8Z',ink,4,'#ffd23f')+
    [22,34,46,58].map((y,r)=>[-1,0,1].map(k=>oval(50+k*12,y+Math.abs(k)*2,4.6,4.8,'#f4ac22')).join('')).join('')+
    line('M50 92C22 90 14 66 18 44C32 50 44 66 50 92Z',ink,4,'#7cc152')+line('M50 92C78 90 86 66 82 44C68 50 56 66 50 92Z',ink,4,'#66b045'),
  broccoli:line('M40 56Q42 76 36 90H64Q58 76 60 56Z',ink,4,'#a9d66b')+line('M44 64L32 54M56 64L68 54',ink,11)+line('M44 64L32 54M56 64L68 54','#a9d66b',5)+
    line('M22 60C4 58 6 36 22 36C22 18 42 10 52 20C66 10 84 22 80 38C96 40 94 60 78 60C70 66 58 64 50 58C42 66 30 66 22 60Z',ink,4,'#48a04c')+
    [[26,46],[40,32],[56,40],[68,32],[74,50],[42,50]].map(([x,y])=>oval(x,y,5,4,'#7cc865')).join(''),
  eggplant:line('M62 30C78 44 90 66 72 82C52 98 20 88 18 66C18 48 40 50 50 30Z',ink,4,'#8a55c8')+shine('M28 70Q28 60 40 55')+line('M44 36Q46 22 62 20Q76 24 74 42Q66 36 62 44Q56 34 44 36Z',ink,3.5,'#62b54f')+line('M64 20Q66 12 74 10',ink,6),
  rice:line('M18 52Q16 34 32 32Q38 16 54 22Q70 18 72 34Q86 38 82 52Z',ink,4,'#fffdf4')+[[34,42],[48,32],[60,42],[70,46],[46,46]].map(([x,y],i)=>group(`rotate(${i*37} ${x} ${y})`,oval(x,y,4,2,'#e3dcc4'))).join('')+bowl(),
  noodle:line('M16 52Q18 32 50 32Q82 32 84 52Z',ink,4,'#ffe39a')+line('M26 48Q32 36 40 48T56 46T72 46M34 40Q46 32 56 40T70 40','#dba03c',3.5)+line('M58 40L86 8M66 42L94 14','#b5693a',5)+bowl('#f08a5d'),
  greens:line('M50 90C34 84 38 58 48 52C54 50 64 56 62 72C62 84 58 90 50 90Z',ink,4,'#f3f9df')+line('M46 58C22 60 10 40 20 24C36 22 48 38 48 56Z',ink,4,'#62b54f')+line('M56 58C78 62 92 42 82 26C66 22 54 38 54 56Z',ink,4,'#62b54f')+line('M50 58C34 40 38 16 50 8C64 16 68 40 52 58Z',ink,4,'#7cc865')+line('M50 54V24M44 52Q36 38 28 32M58 52Q66 40 74 34','#e6f5c4',3.5),
  pumpkin:ring(28,58,20,27,'#f59a2e')+ring(72,58,20,27,'#f59a2e')+ring(50,58,21,31,'#ffb040')+line('M50 28Q48 16 58 12',ink,9)+line('M50 28Q48 16 58 12','#62b54f',4)+shine('M40 50Q40 40 46 37'),
  fish:line('M68 52L92 32Q88 52 92 72Z',ink,4,'#4d9fd6')+line('M8 54Q34 20 74 52Q34 86 8 54Z',ink,4,'#77c1ea')+line('M34 38Q44 53 34 68',ink,3)+oval(23,50,3.6,4.4,ink)+line('M50 46q5 5 0 10M60 48q4 4 0 8','#4d9fd6',3.5),
  egg:line('M50 10C76 12 88 52 78 72C68 94 32 94 22 72C12 52 24 12 50 10Z',ink,4,'#fffdf4')+ring(50,60,18,18,'#ffc22e',3,'#eaa31c')+shine('M40 56Q42 50 48 48',4)
};
const foodArt=k=>svg(foods[k]);
// 盘子分三格：饭、菜、鱼和蛋。空着的格子是虚线，看得出还缺一样。
const SPOTS=[[68,54],[148,54],[108,112]];
function dishArt(got){
  return svg(ring(108,86,104,80,'#fffef8',4.5,'#f08aa0')+ring(108,86,90,67,'#fff6ee',2.5,'#f9c9d3')+
    SPOTS.map(([x,y],i)=>got[i]?group(`translate(${x-31} ${y-31}) scale(.62)`,`<g class="${i===got.length-1?'served':''}">${foods[got[i]]}</g>`):
      `<circle cx="${x}" cy="${y}" r="26" stroke="#e9b7a0" stroke-width="4" stroke-dasharray="7 9"/>`).join(''),'0 0 216 172');
}
/* ---------- 看一看、闻一闻、尝一小口 ---------- */
const STEP_ART=[
  svg(line('M8 50Q50 6 92 50Q50 94 8 50Z',ink,6,'#fff')+oval(50,50,19,19,'#5aa6d8')+oval(50,50,9,9,ink)+oval(44,43,5,5,'#fff')),
  svg(line('M54 12Q50 44 32 62Q24 78 42 82Q50 92 60 82Q80 82 72 62Q66 48 68 14',ink,6,'#ffd2ae')+oval(44,75,4,3,ink)+oval(62,75,4,3,ink)),
  svg(line('M10 38Q50 26 90 38Q84 84 50 86Q16 84 10 38Z',ink,6,'#c93c33')+line('M18 40Q50 32 82 40L78 52Q50 46 22 52Z','#fff',2,'#fff')+oval(50,74,19,10,'#ff9482'))
];

/* ---------- 远景 ---------- */
const cloudy=svg('<path d="M7 40C-1 40 0 21 16 23C13 2 45-2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>','0 0 100 42');
const sunshine=()=>svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0-55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
function backdrop(){
  return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9de1fc"/><stop offset="1" stop-color="#eefbe0"/></linearGradient>
  <linearGradient id="lawn" x2="0" y2="1"><stop stop-color="#d2ee90"/><stop offset=".5" stop-color="#bfe57a"/></linearGradient></defs>
  <rect width="1200" height="260" fill="url(#sky)"/><path d="M0 202Q150 148 330 192T640 180T960 194T1200 164V260H0Z" fill="#a9e0b4"/>
  <path d="M0 226Q200 200 420 218T820 212T1200 216V600H0Z" fill="url(#lawn)"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
// 菜地：一排小菜苗
const garden=()=>svg(oval(100,66,100,12,'#b98352')+[30,76,124,170].map((x,i)=>sprig(x,64,.8,-34)+sprig(x,64,.8,34)+sprig(x,64,i%2?1.05:.9)).join(''),'0 0 200 80');
