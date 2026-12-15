// 小苗、农夫伯伯、水壶、太阳、月亮、农场。
// 这里的图一律不带 id：同一张图会在页面里出现好几次（菜园、想象泡泡、卡片）。
const ink='#50302a';
const rd=v=>Math.round(v*10)/10;
const ring=(x,y,rx,ry,fill,stroke,w=3)=>`<ellipse cx="${rd(x)}" cy="${rd(y)}" rx="${rd(rx)}" ry="${rd(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
// A leaf lying along +x from its stem point, turned by a degrees.
const leaf=(x,y,a,L,w,c,d)=>group(`translate(${rd(x)} ${rd(y)}) rotate(${rd(a)})`,
 line(`M0 0Q${rd(L*.42)} ${rd(-L*w)} ${rd(L)} 0Q${rd(L*.42)} ${rd(L*w)} 0 0Z`,d,3,c)+line(`M5 0H${rd(L*.68)}`,d,2.2));
const sparkle=(x,y,s,c)=>group(`translate(${rd(x)} ${rd(y)}) scale(${s})`,`<path d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10Z" fill="${c}"/>`);
const starPath=(cx,cy,R,r,k=5)=>'M'+Array.from({length:k*2},(_,i)=>{const a=(-90+i*180/k)*Math.PI/180,d=i%2?r:R;return rd(cx+d*Math.cos(a))+' '+rd(cy+d*Math.sin(a))}).join('L')+'Z';
const cloud=`<path d="M7 40C-1 40 0 21 16 23C13 2 45 -2 52 16C69 3 86 16 84 26C100 22 104 40 88 40Z" fill="#fffef4"/>`;

/* ---------- 小苗：g 从 0（刚冒芽）长到 1（开花结果） ---------- */
const looks={
 向日葵:{leaf:'#7cc653',dark:'#3d8a40',len:1.12,wide:.46},
 胡萝卜:{leaf:'#72c04e',dark:'#3a8443',len:.92,wide:.36},
 玉米:{leaf:'#93cd4f',dark:'#4b8a36',len:1.28,wide:.22},
 番茄:{leaf:'#62b257',dark:'#357f49',len:.96,wide:.44}
};
const stemH=g=>40+190*g;
// Where the head sits; a tired sprout bends over to one side.
const headAt=(g,tired)=>{const H=stemH(g);return tired?[H*.45,-H*.62]:[0,-H]};
const mound=()=>oval(0,9,64,14,'#7f4f2f')+oval(0,5,56,10.5,'#9a623a')+oval(-25,3,6,2.6,'#b98053')+oval(23,6,4,2,'#b98053');
const zz=(x,y)=>`<g class="zz" fill="#3d6492" font-weight="900" font-family="sans-serif"><text x="${rd(x)}" y="${rd(y)}" font-size="30">Z</text><text x="${rd(x+22)}" y="${rd(y-24)}" font-size="20">z</text></g>`;
const sunflower=(x,y,look)=>
 Array.from({length:14},(_,i)=>group(`rotate(${rd(i*360/14+12.9)} ${x} ${y})`,oval(x,y-37,8.5,15,'#ffae2a'))).join('')+
 Array.from({length:14},(_,i)=>group(`rotate(${rd(i*360/14)} ${x} ${y})`,oval(x,y-35,8,14.5,'#ffd43c'))).join('')+
 ring(x,y,26,26,'#c07a42','#87502c',3)+oval(x,y+1,20.5,19.5,'#e2a560')+look(x,y+2,.74,'#3a2214');
const tomato=(x,y,r,look)=>ring(x,y,r,r*.88,'#ff5a45','#b9392b',3)+oval(rd(x-r*.42),rd(y-r*.4),rd(r*.22),rd(r*.13),'#ffb1a2')+
 line(starPath(x,y-r*.8,r*.48,r*.17),'#357f49',2,'#62b257')+(look?look(rd(x),rd(y+r*.12),rd(r/36),'#4a1f18'):'');
const corn=(x,y,look,k)=>
 line(`M${x} ${y-32}l-12 -22M${x} ${y-33}v-26M${x} ${y-32}l12 -22M${x} ${y-30}l-22 -10M${x} ${y-30}l22 -10`,'#d39a33',4)+
 ring(x,y,24,37,'#ffd548','#cf9426',3)+
 [-25,-16,19,27].map(dy=>[-11,0,11].map(dx=>oval(rd(x+dx*(Math.abs(dy)>24?.7:1)),y+dy,4.4,3.4,'#ffec8f')).join('')).join('')+
 line(`M${x-4} ${y+34}Q${x-40} ${y+14} ${x-30} ${y-20}Q${x-16} ${y+4} ${x+2} ${y+30}Z`,k.dark,3,k.leaf)+
 line(`M${x+4} ${y+34}Q${x+40} ${y+14} ${x+30} ${y-20}Q${x+16} ${y+4} ${x-2} ${y+30}Z`,k.dark,3,k.leaf)+
 look(x,y+1,.66,'#5a3410');
// A grown carrot stands half out of the soil, its face on the orange top.
function carrot(k,look){
 const fronds=[[-50,-212],[-20,-258],[18,-266],[50,-220]].map(([dx,ty],j)=>{
  const at=t=>[2*(1-t)*t*dx*.15+t*t*dx,(1-t)**2*-104+2*(1-t)*t*ty*.66+t*t*ty];
  const d=`M0 -104Q${rd(dx*.15)} ${rd(ty*.66)} ${dx} ${ty}`;
  return line(d,k.dark,9)+line(d,'#8ed160',4)+[.3,.46,.62,.78,.92].map((t,i)=>{const [x,y]=at(t);return leaf(x,y,(i+j)%2?-58:238,25-i*1.5,.6,k.leaf,k.dark)}).join('')+
   leaf(dx,ty,dx>0?-75:255,22,.6,k.leaf,k.dark);
 }).join('');
 return fronds+line('M-44 -80Q-48 -112 -20 -114H20Q48 -112 44 -80L12 12Q0 24 -12 12Z','#c4581c',3.5,'#ff902b')+
  line('M-34 -48h12M21 -34h13M-24 -14h10','#e0691c',3.5)+line('M-31 -98q10 -8 22 -8','#ffc06a',6)+look(0,-78,1.02,ink)+
  '<path d="M-64 6Q-30 -9 0 -9T64 6Q60 21 0 22Q-60 21 -64 6Z" fill="#9a623a"/>';
}
// fixed: one face drawn for good (the dream bubble), instead of the three that mood() switches.
function sprout(kind,g,{tired=false,asleep=false,fixed=''}={}){
 const k=looks[kind]||looks.向日葵,shut=tired||asleep,box='-80 -300 160 320';
 const look=(x,y,s,c)=>fixed?face(rd(x),rd(y),s,c,fixed):shut?face(rd(x),rd(y),s,c,true):faces(rd(x),rd(y),s,c);
 if(g>=1&&kind==='胡萝卜')return svg(mound()+`<g class="sway">${carrot(k,look)}</g>`+(asleep?zz(34,-128):''),box);
 const H=stemH(g),[hx,hy]=headAt(g,tired),c=tired?[-H*.04,-H*1.02]:[0,-H*.5];
 const pt=t=>[2*(1-t)*t*c[0]+t*t*hx,2*(1-t)*t*c[1]+t*t*hy];
 const stem=`M0 0Q${rd(c[0])} ${rd(c[1])} ${rd(hx)} ${rd(hy)}`;
 const pairs=Math.ceil(g*3-1e-6),L=(28+26*g)*k.len,joints=[];
 let leaves='',extra='',head;
 for(let i=0;i<pairs;i++){
  const t=pairs===1?.42:.2+i*.5/(pairs-1),[x,y]=pt(t),l=L*(1-.1*i),up=tired?-30:20+i*8;
  joints.push([x,y]);
  leaves+=leaf(x+3,y,-up,l,k.wide,k.leaf,k.dark)+leaf(x-3,y,180+up,l,k.wide,k.leaf,k.dark);
 }
 if(g>=1){
  head=kind==='番茄'?tomato(hx,hy,32,look):kind==='玉米'?corn(hx,hy,look,k):sunflower(hx,hy,look);
  if(kind==='番茄')extra=joints.slice(1).map(([x,y],i)=>{const sx=i%2?-17:17;return line(`M${rd(x)} ${rd(y)}q${rd(sx*.6)} 0 ${sx} 14`,k.dark,3)+tomato(x+sx,y+25,11)}).join('');
 }else{
  const r=19+9*g,s=rd(r/31*100)/100;
  let behind='',topper='';
  if(g>=.6){
   // Just before the end, a hint of what it will be.
   if(kind==='向日葵')behind=Array.from({length:12},(_,i)=>group(`rotate(${i*30} ${rd(hx)} ${rd(hy)})`,oval(rd(hx),rd(hy-r-2),4.5,7.5,'#ffd23f'))).join('');
   if(kind==='玉米')topper=line(`M${rd(hx)} ${rd(hy-r+4)}l-10 -17M${rd(hx)} ${rd(hy-r+2)}v-20M${rd(hx)} ${rd(hy-r+4)}l10 -17`,'#d39a33',4);
   if(kind==='番茄')extra=joints.map(([x,y],i)=>flower(rd(x+(i%2?-10:10)),rd(y-8),.5,'#ffe25a','#ffad2b')).join('');
  }
  const sprig=leaf(hx+2,hy-r*.78,-64,20+10*g,.5,k.leaf,k.dark)+leaf(hx-2,hy-r*.78,244,20+10*g,.5,k.leaf,k.dark);
  head=group(`rotate(${tired?50:0} ${rd(hx)} ${rd(hy)})`,behind+topper+sprig+ring(hx,hy,r,r*.94,'#a8e073',k.dark,3.5)+
   oval(rd(hx-r*.42),rd(hy-r*.48),rd(r*.24),rd(r*.14),'#dcf6b6')+look(hx,hy+r*.12,s,ink));
 }
 const shoulder=kind==='胡萝卜'&&g>=.6?line('M-15 3Q-14 -13 0 -14Q14 -13 15 3Z','#c4581c',3,'#ff9a2e'):'';
 const w=rd(9+5*g),body=line(stem,k.dark,w)+line(stem,'#8ed160',rd(w-5))+leaves+extra+head;
 return svg(mound()+shoulder+(tired?body:`<g class="sway">${body}</g>`)+(asleep?(g>=1?zz(hx+38,hy+8):zz(hx+22,hy-30)):''),box);
}

/* ---------- 农夫伯伯 ---------- */
function farmerArt(sleep=false){
 const skin='#ffd7b5',edge='#c08360',shirt='#ff8f4a',shirtD='#c25a2a',denim='#4d86c6',denimD='#2f5c8a';
 const arm=d=>line(d,shirtD,19)+line(d,shirt,13);
 return svg(`
 ${oval(80,213,56,7,'#5e8a3640')}
 ${line('M62 184V204M98 184V204',denimD,17)}${line('M62 184V203M98 184V203',denim,11)}
 ${oval(58,208,15,8,'#7a4a30')}${oval(102,208,15,8,'#7a4a30')}
 ${arm('M47 124Q30 148 36 172')}${arm('M113 124Q130 148 124 172')}
 ${ring(36,176,9,9,skin,edge)}${ring(124,176,9,9,skin,edge)}
 ${line('M44 124Q80 104 116 124L121 192H39Z',shirtD,4,shirt)}
 ${line('M50 142H110L115 194H45Z',denimD,4,denim)}
 ${line('M57 142L53 118M103 142L107 118',denimD,8)}${line('M57 142L53 118M103 142L107 118',denim,4)}
 <rect x="68" y="152" width="24" height="18" rx="5" fill="#77a8de"/>
 ${oval(53,119,4,4,'#ffd668')}${oval(107,119,4,4,'#ffd668')}
 ${ring(39,86,7,10,skin,edge)}${ring(121,86,7,10,skin,edge)}
 ${ring(80,82,41,39,skin,edge,3.5)}
 ${oval(43,73,8,12,'#eeeae2')}${oval(117,73,8,12,'#eeeae2')}
 ${sleep?face(80,92,1.02,ink,true):faces(80,92,1.02,ink)}
 ${oval(80,90,5,3.6,'#f2a07c')}
 ${line('M18 58Q80 40 142 58Q150 67 80 71Q10 67 18 58Z','#c98b2c',4,'#f8c95a')}
 ${line('M50 57Q49 20 80 18Q111 20 110 57Z','#c98b2c',4,'#ffd86b')}
 ${line('M51 47Q80 39 109 47','#e5533b',8)}${line('M60 31q8 -6 18 -6','#fff0b0',5)}
 ${line('M34 62Q50 58 62 60M98 60Q112 58 126 62','#e2a843',3)}`,'0 0 160 220')
}

/* ---------- 卡片上的小图（0 0 100 100） ---------- */
const canArt=line('M33 34Q33 12 52 12Q70 12 70 34','#2c7f97',7)+
 line('M73 72L91 46','#2c7f97',10)+line('M73 72L91 46','#5cc4e0',4)+line('M84 40L99 52L92 59L80 47Z','#2c7f97',3,'#86d9ee')+
 line('M22 36H78L74 84Q73 91 65 91H35Q27 91 26 84Z','#2c7f97',4,'#5cc4e0')+oval(33,52,4,9,'#c5f0fa')+flower(52,64,1.05,'#fffef4','#ffcf43');
const sunIcon=group('translate(50 50)',Array.from({length:10},(_,i)=>group(`rotate(${i*36})`,line('M0 -36V-46','#ffad28',7))).join('')+oval(0,0,29,29,'#ffcd39')+face(0,2,.78,ink,'joy'));
const crescent='M46.8 14A38 38 0 1 0 83.3 66.1A32 32 0 0 1 46.8 14Z';
const moonIcon=line(crescent,'#e3a73c',3,'#ffe27a')+face(27,60,.44,ink,true)+sparkle(76,22,.9,'#ffc93c')+sparkle(91,42,.55,'#ffc93c')+sparkle(66,88,.5,'#ffd965');
const wakeIcon=group('translate(50 62)',Array.from({length:7},(_,i)=>group(`rotate(${(i-3)*30})`,line('M0 -34V-45','#ffad28',7))).join('')+oval(0,0,27,27,'#ffcd39')+face(0,-6,.7,ink,'joy'))+
 '<path d="M0 72Q28 58 50 66T100 64V100H0Z" fill="#8fd06a"/><path d="M0 86Q40 76 100 84V100H0Z" fill="#76bd57"/>';
// A little sprout for the cards: m is its face.
const bud=(x,y,s,m)=>group(`translate(${x} ${y}) scale(${s})`,
 line('M0 0V-34','#3d8a40',9)+line('M0 0V-34','#8ed160',5)+leaf(3,-15,-25,22,.5,'#7cc653','#3d8a40')+leaf(-3,-15,205,22,.5,'#7cc653','#3d8a40')+
 leaf(2,-50,-64,16,.5,'#7cc653','#3d8a40')+leaf(-2,-50,244,16,.5,'#7cc653','#3d8a40')+ring(0,-37,16,15,'#a8e073','#3d8a40')+face(0,-35,.5,ink,m));
const snail=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,
 line('M-26 0Q-30 -10 -14 -10H14Q24 -12 27 -24Q35 -14 31 -4Q28 0 20 0Z','#b9792f',3,'#ffd98a')+
 ring(-4,-21,15,15,'#ffae5c','#c2702c')+line('M-4 -21m-7 0a7 7 0 1 1 7 7a3.5 3.5 0 1 1 -2.5 -5','#c2702c',2.6)+
 line('M26 -22l-4 -11M30 -20l5 -10','#b9792f',2.6)+oval(22,-34,2.6,2.6,ink)+oval(35,-31,2.6,2.6,ink));
const pullIcon=oval(50,90,30,7,'#a56b40')+bud(50,88,1,'wow')+[20,80].map(x=>line(`M${x} 64V26M${x-10} 36L${x} 24L${x+10} 36`,'#ff7a45',6)).join('');
const waitIcon=oval(42,90,30,7,'#a56b40')+bud(40,88,1,'joy')+snail(78,90,.72)+group('translate(73 26) scale(.16)','<path d="M50 87C41 78 6 57 6 32C6 6 39 5 50 25C61 5 94 6 94 32C94 57 59 78 50 87Z" fill="#ff8c7a"/>');
// 模式按钮上的小卡片：n 张。
const deck=n=>Array.from({length:n},(_,i)=>`<rect x="${n===2?8+i*46:3+i*33}" y="22" width="${n===2?38:28}" height="56" rx="9" fill="#fffef3" stroke="#e98a3a" stroke-width="6"/>`).join('');

/* ---------- 水壶浇下来（画在小苗那张图里，跟着苗苗的头走） ---------- */
const pourArt=(hx,hy)=>`<g class="pour">${group(`translate(${rd(hx-98)} ${rd(hy-112)}) scale(.8)`,`<g class="can">${canArt}</g>`)}${
 [0,1,2,3,4].map(i=>`<ellipse class="drop" style="--i:${i}" cx="${rd(hx-24+i*6)}" cy="${rd(hy-58+i%2*5)}" rx="3" ry="4.5" fill="#58b8e8"/>`).join('')}</g>`;

/* ---------- 农场、太阳、月亮、星星 ---------- */
function farm(){
 const puff=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,cloud);
 const tree=(x,y,s,c)=>group(`translate(${x} ${y}) scale(${s})`,line('M0 0V-60','#9a6538',14)+oval(0,-84,40,38,c)+oval(-22,-68,24,22,c)+oval(22,-66,24,22,c)+oval(-13,-98,8,12,'#b6e07e'));
 const barn=group('translate(660 356) scale(.72)','<path d="M0 58L60 10L120 58V140H0Z" fill="#ef8a6d"/>'+line('M-10 62L60 4L130 62','#c95544',13)+
  '<rect x="40" y="78" width="40" height="62" fill="#fff2dc"/>'+line('M40 78L80 140M80 78L40 140','#ef8a6d',6)+oval(60,42,11,11,'#fff2dc'));
 const fence=Array.from({length:25},(_,i)=>`<rect x="${i*50+8}" y="472" width="12" height="44" rx="5" fill="#fff6dd"/>`).join('')+'<rect y="484" width="1200" height="8" fill="#fff6dd"/><rect y="502" width="1200" height="8" fill="#fff6dd"/>';
 return svg(`${puff(130,170,1.5)}${puff(800,196,1.6)}${puff(470,250,.8)}
 <path d="M0 382Q170 282 380 342T760 332T1200 302V600H0Z" fill="#a3dba6"/>
 ${barn}
 <path d="M0 424Q240 362 500 422T950 402T1200 412V600H0Z" fill="#b6df7d"/>
 ${tree(330,446,1,'#5fb468')}${tree(890,436,1.15,'#4fa865')}${tree(1065,450,.9,'#6cbb61')}${tree(150,456,1.2,'#4fa865')}
 ${fence}
 <path d="M0 522Q300 500 600 514T1200 508V600H0Z" fill="#bde08a"/>`,'0 0 1200 600','preserveAspectRatio="xMidYMax slice"');
}
function sunshine(){
 return svg(Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -55V-66','#ffb335',8))).join('')+oval(0,0,44,44,'#ffcf43')+faces(0,-1,1.12,ink),'-73 -73 146 146');
}
const moonshine=()=>svg(line(crescent,'#e3b04c',3,'#ffe68a')+face(27,60,.44,ink,true),'0 0 100 100');
function stars(){
 return svg([[90,150,1.4],[260,190,.9],[455,215,1.2],[560,165,.8],[700,240,1.5],[860,180,1],[1000,150,1.3],[1130,210,.9],[340,290,.7],[780,300,.8],[150,300,.9],[1050,300,.7],[620,320,.8]]
  .map(([x,y,s],i)=>`<g class="tw" style="animation-delay:${rd(-i*.37)}s">${sparkle(x,y,s*1.6,'#fff3b0')}</g>`).join(''),'0 0 1200 600','preserveAspectRatio="xMidYMin slice"');
}
