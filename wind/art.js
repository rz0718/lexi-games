const brown='#694331',fur='#cf9159',cream='#ffe9c2';
const red='#f0603a',redInk='#a9432a',gold='#ffd04a',goldInk='#b3761c',teal='#3cb6a8',tealInk='#1f7d74';
const ring=(x,y,w,h,c,ink,width=4)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${ink}" stroke-width="${width}"/>`;
const mirror=body=>body+group('translate(200 0) scale(-1 1)',body);

/* ---------- 小熊：衣服一件一件分开画，穿脱只换显示 ---------- */
// 帽子、围巾、外套各自成块：穿在身上是它，脱下来飞走的也是它。
const HAT=line('M46 62Q42 4 100 2Q158 4 154 62Z',tealInk,4,teal)
 +line('M62 40Q66 16 92 10','#7fd9cd',7)
 +line('M40 51Q100 33 160 51Q165 61 160 72Q100 53 40 72Q35 61 40 51Z',tealInk,4,'#fff6dc')
 +line('M58 49v14M79 44v13M100 42v13M121 44v13M142 49v14','#e3cfa1',3)
 +ring(100,-3,13,13,'#fffdf3',tealInk);
const SCARF=line('M112 140L124 190Q112 198 99 193L95 146Z',goldInk,4,gold)
 +line('M98 164L119 161M100 180L122 177','#f08a2e',6)
 +line('M103 194v7M111 196v7M119 193v7',goldInk,3)
 +line('M54 110Q100 142 146 110Q154 120 149 133Q100 164 51 133Q46 120 54 110Z',goldInk,4,gold)
 +line('M66 124l-5 13M84 133l-3 14M122 132l4 14M138 123l6 12','#f08a2e',6)
 +line('M92 138Q104 132 116 140Q118 152 106 156Q92 154 92 138Z',goldInk,4,'#ffdc6e');
const SLEEVES=mirror(line('M68 122Q31 140 32 175L62 181Q62 154 83 140Z',redInk,4,red)
 +line('M34 174L61 180','#fff3d6',8)+ring(47,189,12,9,fur,brown));
const COAT=line('M66 118Q40 168 52 208Q100 226 148 208Q160 168 134 118Q100 104 66 118Z',redInk,4,red)
 +line('M50 164Q100 178 150 164M50 190Q100 204 150 190','#d8472a',3)
 +line('M68 116Q100 138 132 116L136 128Q100 150 64 128Z',redInk,4,'#ff8a5c')
 +line('M100 140V216','#fff3d6',5)+line('M100 146v8M100 162v8M100 178v8M100 194v8M100 208v5','#c9a45c',2)
 +`<rect x="94" y="134" width="12" height="16" rx="4" fill="${gold}" stroke="${goldInk}" stroke-width="3"/>`
 +SLEEVES;
const OPEN=mirror(line('M68 118Q42 166 54 208Q64 215 76 212Q57 168 85 121Q76 113 68 118Z',redInk,4,red)
 +line('M85 121Q57 168 76 212','#fff3d6',4)
 +line('M69 117Q74 132 84 122Z',redInk,3,'#ff8a5c'));
// 飞走时要对齐身上的位置：[图, 在小熊画布里的 x y 宽 高]
const pieces={
 hat:[HAT,[34,-20,132,96]],
 scarf:[SCARF,[42,104,116,102]],
 coat:[COAT,[24,100,152,130]]
};
function bearArt(){
 return svg(`
 ${oval(100,229,68,9,'#6b4a2a38')}
 ${[72,128].map(x=>line(`M${x-23} 220Q${x-25} 203 ${x} 203Q${x+25} 203 ${x+23} 220Q${x} 233 ${x-23} 220Z`,brown,4,fur)+oval(x,221,10,5,cream)).join('')}
 <g class="a0">${mirror(line('M70 142Q34 136 15 107Q8 91 21 86Q35 83 40 99Q50 118 83 124Z',brown,4,fur)+oval(25,96,6,5,cream))}</g>
 ${line('M64 124Q44 168 58 206Q100 222 142 206Q156 168 136 124Q100 108 64 124Z',brown,4,fur)}
 ${oval(100,172,27,30,cream)}
 <g class="w1">${OPEN}${SLEEVES}</g>
 <g class="w2">${COAT}</g>
 <g class="w3">${SCARF}</g>
 <g class="noggin">
 <g class="ears">${mirror(ring(58,40,17,17,fur,brown)+oval(58,41,9,9,'#f3b08e'))}</g>
 ${line('M44 80C44 20 156 20 156 80C156 136 44 136 44 80Z',brown,4,fur)}
 ${oval(100,91,25,18,cream)}
 ${faces(100,78,1.3,brown)}
 ${oval(100,80,6.5,4.6,brown)}${oval(98,78.5,2,1.2,'#fff')}
 <g class="w4">${HAT}</g>
 </g>`,'0 -20 200 262');
}
const piece=name=>svg(pieces[name][0],pieces[name][1].join(' '));

/* ---------- 北风：一朵鼓着腮帮的云 ---------- */
const sky='#7ea8cc',skyInk='#3d5a78';
function windArt(sleep=false){
 return svg(`
 ${line('M42 124C6 124 2 82 32 74C24 38 68 18 92 40C110 10 164 22 160 60C194 60 198 118 160 124Z',sky,4,'#f5faff')}
 ${line('M50 112Q100 120 152 112','#d9eaf8',9)}
 ${line('M58 52Q64 38 80 40','#fff',7)}
 ${line('M150 34Q164 26 160 14Q154 6 147 13','#a9c9e4',5)}
 ${oval(70,95,17,14,'#ffd0c4')}${oval(142,95,17,14,'#ffd0c4')}
 ${sleep?face(106,82,1.45,skyInk,true):faces(106,82,1.45,skyInk)}`,'0 0 200 140');
}
// 吹出来的风：三道带卷的气流，从北风飞向小熊。
const gustArt=svg(line('M6 22Q52 10 84 22Q104 32 94 44Q84 50 80 40','#fff',7)
 +line('M14 46Q64 38 112 52','#e3f2ff',6)
 +line('M2 70Q42 62 70 72Q88 82 78 90Q70 94 67 86','#fff',6),'0 0 120 100');

/* ---------- 太阳 ---------- */
function sunArt(sleep=false){
 return svg(oval(0,0,66,66,'#fff3a03d')
 +`<g class="rays">${Array.from({length:12},(_,i)=>group('rotate('+i*30+')',line('M0 -54V-'+(i%2?63:67),'#ffb335',8))).join('')}</g>`
 +oval(0,0,44,44,'#ffcf43')+line('M-30 -14Q-24 -31 -8 -35','#ffe58a',6)
 +(sleep?face(0,-1,1.12,brown,true):faces(0,-1,1.12,brown)),'-73 -73 146 146');
}

/* ---------- 小路 ---------- */
function road(){
 const tufts=[[150,372,1],[330,410,.8],[905,380,1],[1080,430,.9],[240,500,1.2],[1010,520,1.2],[96,455,.9]].map(([x,y,s])=>
  group(`translate(${x} ${y}) scale(${s} ${s*.7})`,line('M-16 0Q-14 -16 -9 -22M0 0V-28M16 0Q14 -16 9 -22','#6ab668',7))).join('');
 return svg(`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a5defb"/><stop offset=".56" stop-color="#eefbe4"/></linearGradient></defs>
 <rect width="1200" height="600" fill="url(#sky)"/>
 <path d="M0 318Q160 236 380 292T760 280T1200 262V600H0Z" fill="#93d6a6"/>
 <path d="M0 334Q280 290 600 322T1200 312V600H0Z" fill="#b9e27a"/>
 <path d="M372 600C426 486 566 432 602 384C622 358 640 338 650 323L690 321C690 342 700 362 722 392C766 452 806 522 830 600Z" fill="#f7dc9c"/>
 <path d="M372 600C426 486 566 432 602 384C622 358 640 338 650 323M690 321C690 342 700 362 722 392C766 452 806 522 830 600" fill="none" stroke="#fff1c4" stroke-width="7"/>
 ${oval(560,520,26,7,'#ecc983')}${oval(668,468,18,5,'#ecc983')}${oval(640,408,11,3.4,'#ecc983')}${oval(716,560,22,6,'#ecc983')}
 ${tufts}`,'0 0 1200 600','preserveAspectRatio="none"');
}
const pine=c=>svg(oval(50,134,34,5,'#6b4a2a2b')+line('M50 132V96','#986238',13)
 +line('M50 46L88 104Q50 116 12 104Z',c,3,c)+line('M50 22L80 72Q50 82 20 72Z',c,3,c)+line('M50 4L70 40Q50 48 30 40Z',c,3,c)
 +line('M36 96Q50 101 60 97M40 64Q50 68 57 65','#ffffff55',4),'0 0 100 140');

/* ---------- 放下屏幕：吹吹手心、抱一抱 ---------- */
const skin='#ffd9b0',skinInk='#b9774a';
const hand=[[36,36,7,15,-14],[49,27,7,17,-5],[63,27,7,17,5],[76,36,7,15,14],[25,66,8,15,-52]];
const handPic=svg(`<circle cx="50" cy="50" r="48" fill="#dff1ff"/>`
 +hand.map(([x,y,w,h,r])=>group(`rotate(${r} ${x} ${y})`,ring(x,y,w,h,skin,skinInk,3))).join('')
 +ring(56,64,25,24,skin,skinInk,3)
 +hand.map(([x,y,w,h,r])=>group(`rotate(${r} ${x} ${y})`,oval(x,y+3,w-1.5,h-2,skin))).join('')
 +line('M45 60Q56 68 68 60','#eab98c',3)
 +line('M70 80Q84 74 90 82Q93 90 86 91M68 90Q76 88 80 93','#7ea8cc',4));
const miniBear=(x,y,s,m)=>group(`translate(${x} ${y}) scale(${s}) translate(-100 -78)`,
 mirror(ring(58,40,17,17,fur,brown)+oval(58,41,9,9,'#f3b08e'))
 +line('M44 80C44 20 156 20 156 80C156 136 44 136 44 80Z',brown,4,fur)+oval(100,91,25,18,cream)
 +face(100,78,1.3,brown,m)+oval(100,80,6.5,4.6,brown));
const hugPic=svg(`<circle cx="50" cy="50" r="48" fill="#ffe9d6"/>`
 +miniBear(39,53,.46,'joy')+miniBear(70,65,.31,'joy')
 +group('translate(63 12) scale(.2)','<path d="M50 87C41 78 6 57 6 32C6 6 39 5 50 25C61 5 94 6 94 32C94 57 59 78 50 87Z" fill="#f0603a"/>'));

/* ---------- 进度小图标 ---------- */
const token={
 wind:`<circle cx="50" cy="50" r="46" class="bg"/>`+line('M20 40H58Q74 40 72 28Q69 18 60 23M16 58H70Q86 58 82 72Q78 80 70 75M28 76H50','currentColor',8),
 sun:`<circle cx="50" cy="50" r="46" class="bg"/>`+group('translate(50 50)',Array.from({length:8},(_,i)=>group('rotate('+i*45+')',line('M0 -29V-36','currentColor',8))).join('')+'<circle r="19" fill="currentColor"/>'),
 both:`<circle cx="50" cy="50" r="46" class="bg"/>`+group('translate(22 24) scale(.56)','<path d="M50 87C41 78 6 57 6 32C6 6 39 5 50 25C61 5 94 6 94 32C94 57 59 78 50 87Z" fill="currentColor"/>')
};
