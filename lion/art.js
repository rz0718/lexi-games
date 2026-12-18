const ink='#50302a',tan='#f7bd55',mane='#c8682b',grey='#b9bfd0';
const disc=(x,y,r,c,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`;
// 大狮子：趴着，头又大又圆。sleep 时闭眼、歪头、冒 Z。
function lionArt(sleep=false){
 const ring=(n,r,size,c,edge)=>Array.from({length:n},(_,i)=>{
  const a=(i+.5)/n*Math.PI*2,x=(95+r*Math.cos(a)).toFixed(1),y=(101+r*.96*Math.sin(a)).toFixed(1);
  return edge?disc(x,y,size,c):oval(x,y,size,size,c)}).join('');
 const ear=x=>disc(x,66,14,tan)+oval(x,67,7,7,'#ffab9b');
 const paw=(x,y=190)=>line(`M${x-21} ${y}Q${x-23} ${y-22} ${x} ${y-22}Q${x+23} ${y-22} ${x+21} ${y}Z`,ink,4,'#fbd27c')+line(`M${x-7} ${y-10}v8M${x+7} ${y-10}v8`,ink,2.6);
 const tail='M224 166Q254 160 248 124Q246 110 238 104';
 const head=`<g class="head">${ring(13,54,18,mane,true)}${oval(95,101,57,55,mane)}${ring(11,45,12,'#e2893c')}
 ${ear(59)}${ear(131)}
 <ellipse cx="95" cy="105" rx="43" ry="40" fill="#fbc960" stroke="${ink}" stroke-width="4"/>
 ${line('M82 68Q88 56 95 64Q102 56 108 68Q102 78 95 72Q88 78 82 68Z',ink,3,mane)}
 ${oval(95,112,22,15,'#fff1cf')}
 ${sleep?face(95,102,1.25,ink,true):faces(95,102,1.25,ink)}
 ${line('M88 98Q95 95 102 98Q101 104 95 105Q89 104 88 98Z',ink,2.4,'#9b5136')}
 ${[[80,114],[77,119],[110,114],[113,119]].map(([x,y])=>oval(x,y,1.4,1.4,'#d19a55')).join('')}</g>`;
 return svg(`
 ${oval(138,191,112,7,'#6b4a1a38')}
 ${line(tail,ink,11)}${line(tail,tan,5.5)}
 ${line('M240 112Q222 106 230 88Q246 82 250 98Q250 110 240 112Z',ink,3.5,mane)}
 ${line('M118 188Q98 120 152 98Q206 82 230 128Q244 166 228 188Z',ink,4,tan)}
 ${line('M150 112Q176 100 202 112','#fbd27c',7)}
 ${line('M192 186Q184 150 214 142',ink,3.5)}
 ${paw(190)}
 ${sleep?group('translate(0 5) rotate(5 95 170)',head):head}
 ${paw(70)}${paw(120)}
 ${sleep?'<g class="zz" fill="#325d81" font-weight="900"><text x="172" y="72" font-size="34">Z</text><text x="206" y="42" font-size="23">z</text></g>':''}`,'0 0 260 200');
}
// 小老鼠：头大身子小，脸朝右。
function mouseArt(sleep=false){
 const tail='M24 64Q4 70 6 50Q8 38 18 40';
 const ear=x=>disc(x,22,14,grey,3.5)+oval(x,23,8,8,'#ffb5a6');
 return svg(`
 ${oval(50,80,34,3.5,'#6b4a1a38')}
 ${line(tail,ink,7)}${line(tail,'#f5a394',3.2)}
 ${line('M18 62Q18 38 46 38Q74 38 76 62Q76 77 47 77Q18 77 18 62Z',ink,3.5,grey)}
 ${oval(48,66,15,8,'#e6e9f2')}
 ${line('M28 77q7 -6 14 0ZM56 77q7 -6 14 0Z',ink,3,'#f5a394')}
 ${ear(43)}${ear(83)}
 ${disc(63,43,23,'#c5cada',3.5)}
 ${sleep?face(63,44,.66,ink,true):faces(63,44,.66,ink)}
 ${oval(63,45,2.8,2,'#e8705c')}`,'0 0 100 84');
}
// 网：歪歪扭扭的一团绳子，边上还打着卷。
const rope=list=>list.map(d=>line(d,'#9a6b3c',5.6)).join('')+list.map(d=>line(d,'#fff6d6',3.2)).join('');
function netArt(){
 return svg(rope(['M10 188Q2 100 40 44Q80 4 164 30Q220 46 244 104Q256 144 250 188',
  'M40 44Q58 76 46 108T50 150T42 188','M112 14Q142 58 134 104T140 150T130 188','M164 30Q150 70 160 104T152 150T160 188','M214 62Q200 96 208 140T204 188',
  'M30 62Q62 52 96 62T170 78T246 108','M8 148Q50 130 100 142T180 140T252 150','M64 24Q110 50 164 30',
  'M250 188q12 4 8 -10q-6 -8 -12 0','M10 188q-10 6 -8 -8q4 -8 10 -2','M118 14q-8 -14 6 -14q12 2 4 14']),'0 0 260 200');
}
const heap=svg(rope(['M8 50Q20 18 44 38T72 26T112 50','M18 52Q40 28 60 48T104 42','M34 50q-8 -24 12 -22q14 4 2 22','M78 50q8 -26 22 -8','M4 52q-4 -10 6 -10']),'0 0 120 58');
// 绳结：一个大蝴蝶结；咬开以后剩两截松松的绳头。
const knotArt=c=>svg(
 line('M44 54L24 90L42 85L52 60Z',ink,4,c)+line('M56 54L76 90L58 85L48 60Z',ink,4,c)+
 line('M50 50Q20 12 9 40Q6 68 50 50Z',ink,4.5,c)+line('M50 50Q80 12 91 40Q94 68 50 50Z',ink,4.5,c)+
 disc(50,50,13,c,4.5)+line('M19 37Q23 30 30 32M70 32Q77 30 81 37M45 45Q50 41 55 45','#ffffffb5',3.6));
const snipped=c=>svg(['M22 34Q40 40 38 62','M78 34Q60 40 62 62'].map(d=>line(d,ink,13)+line(d,c,7)).join('')+
 line('M33 66l3 9M39 66l0 10M44 65l-3 9M56 65l3 9M61 66l0 10M67 66l-3 9',c,3));
// 放下屏幕：围巾松松地绕在手上。
const band=d=>line(d,ink,18)+line(d,'#ff6f61',12)+`<path d="${d}" stroke="#fff3c4" stroke-width="12" stroke-dasharray="5 14" stroke-linecap="butt"/>`;
const scarf=svg(
 line('M40 96V52Q40 20 61 20Q84 20 82 52V96Z',ink,4,'#ffd9b8')+line('M41 60Q22 54 25 40Q34 31 43 44',ink,4,'#ffd9b8')+
 line('M52 30v10M62 27v12M72 30v10','#e9b48f',3)+
 band('M104 44Q116 60 106 80')+line('M100 84l-2 9M106 85v9M112 84l2 9','#ff6f61',3.5)+
 band('M14 48Q60 74 104 44')+band('M18 76Q62 50 108 78'),'0 0 122 98');
// 一起玩：大人两只手轻轻合拢（当成网），宝宝的小手来打开。不用准备东西。
const cupped=svg(
 line('M61 20Q22 20 18 54Q16 82 61 84Z',ink,4,'#ffd9b8')+line('M61 20Q100 20 104 54Q106 82 61 84Z',ink,4,'#ffd9b8')+
 line('M28 40q9 -5 16 -2M24 53q11 -4 19 -1M27 66q10 -3 16 0M94 40q-9 -5 -16 -2M98 53q-11 -4 -19 -1M95 66q-10 -3 -16 0','#e9b48f',3)+
 line('M61 22V82','#e9b48f',2.5)+
 line('M47 10l-3 -7M61 7V0M75 10l3 -7','#ffb52e',3.5)+
 oval(103,86,12,9,'#ffe3cb')+line('M95 80q-4 -6 -1 -10M100 78q-2 -7 1 -11M106 78q0 -7 4 -9',ink,2.5)+
 `<ellipse cx="103" cy="86" rx="12" ry="9" fill="none" stroke="${ink}" stroke-width="3"/>`,'0 0 122 98');
// 轮到谁：大脸是大人，小脸是宝宝。
const grown=oval(50,54,40,40,'#ffd9b8')+line('M11 52Q10 10 50 10Q90 10 89 52Q72 28 50 30Q28 28 11 52Z','#7a4a2c',2,'#7a4a2c')+face(50,60,1.02);
const baby=oval(50,58,34,34,'#ffe3cb')+line('M46 27Q43 12 54 14Q61 19 54 25','#7a4a2c',4.5)+face(50,62,.88);
const who={grown:svg(grown),baby:svg(baby),both:svg(group('translate(-2 -2) scale(.7)',grown)+group('translate(44 38) scale(.6)',baby))};
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;
// 金合欢树：草原上那种平顶的树。
function acacia(x,y,s){
 return group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0Q-4 -56 -30 -92M-5 -44Q12 -72 34 -96M-14 -70Q-8 -92 4 -108','#8f5c36',11)+
 oval(-38,-104,66,21,'#4f9f5d')+oval(36,-110,62,19,'#63b463')+oval(0,-122,54,18,'#7cc46a')+
 oval(-30,-126,16,5,'#a6dc7c')+oval(24,-116,13,4,'#a6dc7c'));
}
function savanna(){
 const near=Array.from({length:25},(_,i)=>group(`translate(${i*52} 446)`,oval(0,0,50,22+(i*41)%33,i%3?'#c0da70':'#b0d167'))).join('');
 const tuft=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0q-5 -16 -13 -20M0 0q0 -18 3 -26M1 0q6 -13 15 -17','#93bd55',5));
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#9fdcf7"/><stop offset=".62" stop-color="#fff3c9"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#sky)"/>
 ${group('translate(120 104) scale(1.6)',cloud)}
 ${group('translate(800 150) scale(1.7)',cloud)}
 ${group('translate(420 214) scale(.86)',cloud)}
 <path d="M0 352Q180 262 380 322T760 298T1200 320V600H0Z" fill="#f0d98b"/>
 <path d="M0 374Q200 318 460 380T960 344T1200 354V600H0Z" fill="#dbe282"/>
 ${acacia(985,356,.5)}${acacia(96,418,1.3)}${acacia(1090,408,1.12)}
 ${near}
 <path d="M0 458Q340 416 650 446T1200 438V600H0Z" fill="#d6e687"/>
 ${tuft(250,520,1.5)}${tuft(560,560,1.2)}${tuft(930,515,1.6)}${tuft(1130,570,1.1)}${tuft(60,575,1.2)}`,'0 0 1200 600','preserveAspectRatio="none"');
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+face(0,-1,1.12),'-73 -73 146 146');
}
function daisies(){
 return svg([[-13,12,.66],[23,19,.54],[2,-8,1]].map(([x,y,s],i)=>
 group(`translate(${x} ${y}) scale(${s})`,line('M0 2V25','#579b47',3)+group('rotate(-44 -6 18)',oval(-6,18,4,9,'#70ad44'))+flower(0,0,1,i?'white':'#ffc03d',i?'#ffad20':'#fe8731'))).join(''),'-30 -26 69 66');
}
