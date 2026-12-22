// 小猫藏哪儿的画。舞台是一张 400×300 的图，地面上的东西都站在 y≈262 那条线上。
const boxed=(box,body)=>svg(body,box.join(' '));

/* ---------- 第一步：三个能藏的地方。每个是一个按钮，画里分三层 ----------
   shut 盖着的样子 · peek 小猫藏在这儿时露出来的一点尾巴或耳朵 · open 打开以后（里面的 kitty 只有找到时才露出来） */
const HIDE_BOX={curtain:[4,20,122,248],table:[134,112,132,156],box:[274,128,124,140]};
const kitty=(x,y,s)=>`<g class="kitty">${group(`translate(${x} ${y}) scale(${s})`,critter('cat'))}</g>`;
const tailTip=(x,y,r,s=1)=>`<g class="peek">${group(`translate(${x} ${y}) rotate(${r}) scale(${s})`,line('M0 0Q26-4 22-30',ink,16)+line('M0 0Q26-4 22-30','#f9ab50',9)+line('M23-22Q23-27 22-30','#fff0d6',9))}</g>`;
const RED='#ef7d6c',DEEP='#d95f51';
const panel=(x,w,fold)=>line(`M${x} 40H${x+w}Q${x+w-3} 150 ${x+w+1} 258Q${x+w/2} 264 ${x-1} 258Q${x+3} 150 ${x} 40Z`,ink,3.5,RED)+fold.map(f=>line(`M${x+f} 46V252`,DEEP,3.5)).join('');
const rod=line('M8 36H122',ink,9)+line('M8 36H122','#e2b06a',4)+ring(8,36,6,6,'#e2b06a',3)+ring(122,36,6,6,'#e2b06a',3);
const pane=`<rect x="22" y="48" width="86" height="120" rx="8" fill="#bfe9fb" stroke="${ink}" stroke-width="3.5"/>${oval(48,86,13,7,'#fff')}${oval(60,82,12,8,'#fff')}${line('M65 50V166M24 110H106','#fffaf0',5)}`;
const PLACE_ART={
  curtain:()=>`<g class="shut">${tailTip(96,246,18)}${panel(16,50,[14,32])}${panel(64,50,[18,36])}</g>
   <g class="open">${pane}${oval(65,259,36,6,'#3b2a1420')}${kitty(16,133,.98)}${panel(12,17,[9])}${panel(101,17,[8])}</g>${rod}`,
  table:()=>{
    const legs=line('M152 146V262M248 146V262',ink,13)+line('M152 146V260M248 146V260','#d99a55',6),top=`<rect x="136" y="132" width="128" height="15" rx="7" fill="#edb873" stroke="${ink}" stroke-width="3.5"/>`;
    const vase=line('M190 131Q183 116 191 108H209Q217 116 210 131Z',ink,3,'#8ecbe6')+line('M200 108V92','#5a9a4c',3)+flower(200,86,.95,'#ffd7e2','#ffbb39');
    const cloth=h=>line(`M139 140H261L266 ${h}Q253 ${h+9} 241 ${h}T216 ${h}T191 ${h}T166 ${h}T134 ${h}Z`,ink,3.5,'#8fd3c1')+[[158,.5],[200,.5],[242,.5]].map(([x])=>oval(x,(140+h)/2,5,5,'#fffef4')).join('');
    return `${oval(200,264,64,6,'#3b2a1420')}<g class="shut">${legs}${tailTip(238,254,14)}${cloth(238)}</g><g class="open">${legs}${kitty(153,144,.94)}${cloth(160)}</g>${top}${vase}`;
  },
  box:()=>{
    const front=line('M286 190H386L380 262H292Z',ink,3.5,'#e3b176')+line('M336 192V260','#c9935a',8)+heartMark(336,228);
    return `${oval(336,264,56,6,'#3b2a1420')}<g class="shut"><g class="peek">${group('translate(286 144) scale(1)',EARS.cat('#f9ab50'))}</g>${line('M286 190L278 172H334L336 190ZM386 190L394 172H338L336 190Z',ink,3.5,'#f0c58d')}${front}</g>
    <g class="open">${line('M286 190L296 176H376L386 190Z',ink,3.5,'#9c6b3c')}${kitty(286,98,1)}${line('M286 190L274 206L282 212L292 196ZM386 190L398 206L390 212L380 196Z',ink,3.5,'#f0c58d')}${front}</g>`;
  }
};
const heartMark=(x,y)=>group(`translate(${x-12} ${y-12}) scale(.24)`,'<path d="M50 87C41 78 6 57 6 32C6 6 39 5 50 25C61 5 94 6 94 32C94 57 59 78 50 87Z" fill="#e9562a"/>');

/* ---------- 第二步：一张大桌子，或者一个大箱子。小猫夹在 back 和 front 中间 ---------- */
const bigTable=()=>svg(`${oval(235,266,124,8,'#3b2a1420')}${line('M142 148V262M328 148V262',ink,17)+line('M142 148V259M328 148V259','#d99a55',9)}
  <rect x="118" y="132" width="234" height="20" rx="9" fill="#edb873" stroke="${ink}" stroke-width="4"/>${line('M134 141H214M236 141H270','#d99a55',3)}`,'0 0 400 300');
const bigBox=()=>svg(`${oval(200,266,96,8,'#3b2a1420')}${line('M124 176L138 156H262L276 176Z',ink,4,'#9c6b3c')}`,'0 0 400 300');
const bigBoxFront=()=>svg(`${line('M124 176L106 196L116 205L132 186ZM276 176L294 196L284 205L268 186Z',ink,4,'#f0c58d')}${line('M124 176H276L268 264H132Z',ink,4,'#e3b176')}${line('M200 178V262','#c9935a',12)}${group('translate(-102 -8)',heartMark(302,232))}`,'0 0 400 300');
// 能去的地方：一个虚线圈
const ringMark=svg(`<ellipse cx="50" cy="50" rx="44" ry="44" fill="#fffef4a8" stroke="#e9562a" stroke-width="4.5" stroke-dasharray="11 10"/>`);
const catArt=()=>critterArt('cat');
// 进度：找到一次、送到一次，亮起一只小猫
const pawDot=on=>on?headArt('cat','joy'):svg(ring(50,50,30,30,'#ffffffa0',7,'#d9b27c'));

/* ---------- 远景：一间屋子。墙和地板在屏幕一半的地方分开；横向拉伸也不走样的东西才放这里 ---------- */
function room(wall,stripe,floor,board,skirt='#fffaf0'){
  return svg(`<rect width="1200" height="306" fill="${wall}"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*100+24}" width="52" height="306" fill="${stripe}"/>`).join('')}
  <rect y="306" width="1200" height="294" fill="${floor}"/>
  ${[352,420,508].map(y=>`<path d="M0 ${y}H1200" stroke="${board}" stroke-width="3"/>`).join('')}
  ${[[180,306,352],[620,306,352],[1010,306,352],[380,352,420],[860,352,420],[120,420,508],[560,420,508],[1080,420,508],[330,508,600],[800,508,600]].map(([x,a,b])=>`<path d="M${x} ${a}V${b}" stroke="${board}" stroke-width="3"/>`).join('')}
  <rect y="292" width="1200" height="16" fill="${skirt}"/><path d="M0 308H1200" stroke="${board}" stroke-width="3"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
