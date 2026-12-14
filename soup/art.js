const ingredients=[
  {name:'排骨',say:'排骨，扑通！',art:group('rotate(-33 50 50)',[21,51].map(y=>group(`translate(5 ${y})`,
    line('M5 4Q-2 -4 8 -5Q14 -6 15 2H78Q85 -11 91 -2Q95 2 89 7Q96 18 87 18Q81 18 78 12H15Q9 22 3 15Q-1 11 5 4','#b46c47',3,'#fff2d4')+
    '<rect x="13" y="-9" width="65" height="34" rx="12" fill="#cc5844" stroke="#924437" stroke-width="3"/><rect x="15" y="-7" width="61" height="25" rx="10" fill="#f89578"/>'+
    line('M19 10Q32 2 47 10T73 7','#ffe2bd',5)+line('M24 -1h12','#ffc1a2',4))).join(''))},
  {name:'胡萝卜',say:'橙色的胡萝卜！',art:
    line('M59 37Q39 15 55 7Q63 4 66 22Q74 -1 85 8Q93 16 76 27Q94 18 96 31Q96 42 67 43','#36764d',3.5,'#74b940')+
    line('M60 23Q78 26 79 42C80 61 25 95 11 92C0 85 32 26 50 24Z','#ba5420',3.5,'#ff8f24')+
    line('M15 88Q62 62 74 38Q82 57 15 88','#ec6217',2,'#ec6217')+line('M37 34l10 10M27 51l7 7M52 61l6 6M32 76l3 3','#db5a1b',4)+line('M51 30q10 -3 16 4','#ffcb68',5)},
  {name:'玉米',say:'黄黄的玉米！',art:group('rotate(32 50 50)',
    '<rect x="28" y="4" width="44" height="78" rx="22" fill="#efa122" stroke="#be721d" stroke-width="3"/>'+
    Array.from({length:6},(_,i)=>[-1,0,1].map(j=>oval(50+j*(i===0?11:13),14+11*i+Math.abs(j)*(i===0?5:1),6,5.6,j===1?'#ffc42e':'#ffe458')).join('')).join('')+
    line('M43 83Q20 57 20 34Q41 40 53 68Q64 39 82 32Q79 72 58 84V93H42Z','#46803d',3,'#7fbe45')+
    line('M49 80Q42 61 31 51M57 75Q64 60 72 52','#bddd61',4))},
  {name:'蘑菇',say:'蘑菇，像把小伞！',art:group('rotate(12 50 50)',
    oval(50,51,41,15,'#84452f')+line('M37 45C37 65 17 79 38 89Q51 95 64 88C80 76 65 65 63 45Z','#914c31',3.5,'#fff0cf')+
    line('M8 50C6 28 28 9 50 9S95 27 92 50Q89 63 65 55Q48 49 29 56Q10 62 8 50Z','#85432d',3.5,'#b96a40')+
    line('M17 40Q22 24 40 19','#df9565',6)+line('M50 23l18 14M67 22L51 38','#ffe3af',5)+line('M41 65l-3 10','#ebc994',4))}
];
const jar=(x,y,c)=>group(`translate(${x} ${y})`,`
 <rect x="4" y="10" width="78" height="98" rx="18" fill="#fffae4" stroke="#d9945b" stroke-width="4"/>
 <rect width="86" height="21" rx="7" fill="${c}"/>
 <rect x="9" y="49" width="68" height="54" rx="13" fill="${c}" opacity=".5"/>
 ${flower(43,72,1)}`);
function kitchenWall(){
 const herbs=[-57,-22,7,37,65].map((a,i)=>group(`rotate(${a})`,line('M0 0V-55','#568647',5)+oval(0,-60-i*3,14,34,i%2?'#579d60':'#87b44b'))).join('');
 return svg(`<defs>
  <pattern id="tile" width="96" height="88" patternUnits="userSpaceOnUse"><rect x="2" y="2" width="92" height="84" rx="6" fill="#fff2ce"/><path d="M7 20V12Q7 7 12 7H77" stroke="#fff9eb" stroke-width="5"/></pattern>
  <pattern id="cloth" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fff0d1"/><path d="M10 0v40M0 10h40" stroke="#ef7450" stroke-width="20" opacity=".56"/></pattern>
 </defs><rect width="1200" height="640" fill="#fce5b8"/>
 <rect width="1200" height="640" fill="url(#tile)"/>
 <g transform="translate(90 138)">
 <rect width="242" height="286" rx="22" fill="#a0e3ed" stroke="#d99550" stroke-width="15"/>
 <path d="M4 135Q45 107 86 137T200 137H4" fill="white"/>
 <path d="M5 226Q44 165 111 205T237 175V280H5" fill="#aacc60"/>
 <path d="M121 0v288M0 139h242" stroke="#fff8dd" stroke-width="11"/>
 <path d="M-14 -8H255V47Q233 73 211 47Q189 73 167 47Q145 73 123 47Q101 73 79 47Q57 73 35 47Q7 76 -14 47Z" fill="url(#cloth)"/>
 <rect x="-21" y="279" width="284" height="21" rx="7" fill="#de9750"/>
 <g transform="translate(198 349)">${herbs}<path d="M-48 -7H48L35 67H-35Z" fill="#3caaa0"/><rect x="-53" y="-13" width="106" height="23" rx="8" fill="#6dcabe"/>${flower(0,33,1.2)}</g></g>
 <g transform="translate(894 130)">${jar(16,26,'#ef9060')}${jar(122,26,'#7db993')}
 <rect x="-24" y="133" width="330" height="22" rx="7" fill="#d99154"/>
 ${[0,1,2].map((i)=>group('translate('+(22+i*93)+' 155)',oval(0,11,6,6,'#b77440')+line('M0 20v105','#bd713e',14)+line('M0 20v85','#e19b56',9)+(i===1?'<rect x="-30" y="108" rx="15" width="60" height="78" fill="#db8950"/>'+line('M-14 125v40M0 125v40M14 125v40','#ffefce',6):oval(0,147,32,43,i?'#67aca5':'#e09853')+oval(0,145,22,30,i?'#45958f':'#c67337')))).join('')}</g>
 </g>`,'0 0 1200 640','preserveAspectRatio="xMidYMax slice"')
}
const wisp=(x,y,s,i)=>group(`translate(${x} ${y}) scale(${s})`,`<g class="wisp" style="animation-delay:${-i*.8}s">${line('M0 0q-10 -9 0 -18t0 -18','#e2a868',9)+line('M0 0q-10 -9 0 -18t0 -18','#fffdf6',5)}</g>`);
// Where the four ingredients float in the soup, and where the flower stickers go on the pot.
const spots=[[129,87],[251,90],[189,73],[193,106]];
const stickerSpots=[[296,144,1.5,'white'],[104,150,1.2,'#fff3c4'],[288,200,1.1,'#ffdfe3']];
// stickers: one flower per pot already cooked this sitting. asleep: the goodbye face.
function potArt(foods,{stirring=false,hot=false,asleep=false,stickers=0}={}){
 const dark='#9e3929';
 const pieces=foods.map((i,n)=>group(`translate(${spots[n][0]-32} ${spots[n][1]-34}) scale(.64)`,ingredients[i].art)).join('');
 return svg(`<defs><linearGradient id="tomato" x2=".2" y2="1"><stop stop-color="#ff9457"/><stop offset=".45" stop-color="#ff6439"/><stop offset="1" stop-color="#ed4627"/></linearGradient></defs>
 ${oval(190,254,158,18,'#a152243d')}
 ${[-1,1].map(k=>group(`translate(190 0) scale(${k} 1)`,line('M121 119Q181 94 175 127Q171 152 130 149',dark,24)+line('M121 119Q181 94 175 127Q171 152 130 149','#fa6a3f',14))).join('')}
 ${line('M49 87L60 192Q65 247 133 252H247Q315 247 320 192L331 87Z',dark,6,'url(#tomato)')}
 ${line('M74 134L80 181','#ffb37b',11)}${oval(83,201,5,7,'#ffb37b')}
 ${line('M95 234Q190 257 285 234','#d83926',7)}
 <ellipse cx="190" cy="89" rx="148" ry="48" fill="#ff9c5d" stroke="${dark}" stroke-width="6"/>
 ${oval(190,88,134,37,'#883b2b')}${oval(190,96,130,29,foods.length?'#ffcf63':'#ffe2a3')}
 ${oval(97,91,12,5,'#fff6bf')}${oval(277,103,8,4,'#fff6bf')}
 <g id="pieces">${pieces}</g>
 ${stirring?`<g transform="translate(190 95) scale(1 .24)"><g id="swirl">${line('M-112 0A112 112 0 0 1 0 -112M112 0A112 112 0 0 1 0 112','#fffbe6',10)+line('M-70 0A70 70 0 0 0 0 70M70 0A70 70 0 0 0 0 -70','#fff3b0',8)}</g></g>`:''}
 ${stirring?`<g id="spoon">${line('M222 85L288 7','#954c20',14)}${line('M222 85L288 7','#ec994d',8)}${group('rotate(35 219 87)',oval(219,87,17,22,'#a9582b')+oval(219,87,13,18,'#efac57'))}${oval(213,105,26,6,'#ffcf63')}</g>`:''}
 ${hot?`<g id="steam">${wisp(140,60,.95,0)+wisp(190,53,1.2,1)+wisp(240,60,.95,2)}</g>`:''}
 ${asleep?face(190,182,2.64,'#522920',true):faces(190,182,2.64,'#522920')}
 ${stickerSpots.slice(0,stickers).map(([x,y,size,petal])=>flower(x,y,size,petal)).join('')}`,'0 -4 380 282')
}
// The header icon is the same pot. Ids must stay unique in the page, or the
// stirring animation finds the icon's empty #pieces instead of the real one.
const potIcon=()=>potArt([]).replace(' id="pieces"','').replaceAll('tomato','tomatoIcon');
function bowl(c,empty=false){return svg(oval(50,84,38,6,'#bc6d3344')+line('M7 39Q13 84 50 84T93 39Z','#8c553b',3,c)+oval(50,39,44,14,'#845336')+
 (empty?oval(50,42,40,10,'#fff6e2')+oval(50,46,22,4.5,'#ffc457')+oval(43,45,5,1.6,'#fff1b8')
       :oval(50,42,40,10,'#ffc457')+group('translate(24 21) scale(.29)',ingredients[1].art)+group('translate(48 21) scale(.29)',ingredients[2].art))+
 face(50,64,.76,'#50302a',empty?'joy':false),'0 15 100 80')}
