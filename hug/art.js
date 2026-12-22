// 你怎么啦的画。舞台 400×300：小动物站在上面偏左，右边是发生的那件事，下面左右各一张选项。
const block=(x,y,r,c)=>group(`translate(${x} ${y}) rotate(${r})`,`<rect x="-15" y="-15" width="30" height="30" rx="4" fill="${c}" stroke="${ink}" stroke-width="3.5"/>${oval(0,0,6,6,'#ffffff80')}`);
const shoe=(x,y,r,c='#5aa9e6')=>group(`translate(${x} ${y}) rotate(${r})`,line('M-20-14H-4Q0-3 14 0Q24 3 23 14H-20Z',ink,3.5,c)+line('M-20 14H23',ink,5)+line('M-2-4l6-4M4 0l5-5','#fffef4',3));
const bolt=line('M62 62L48 86H60L52 108L80 78H67L76 62Z',ink,3,'#ffd23f');
const storm=line('M28 60C12 60 14 38 32 40C32 18 66 14 74 32C92 24 108 40 100 52C98 60 92 60 86 60Z',ink,3.5,'#a9b6c9');
const windowed=body=>`<rect x="8" y="6" width="114" height="112" rx="10" fill="#fffaf0" stroke="${ink}" stroke-width="4"/>${body}`;
// 右边那件事，130×126：before 是出了事的样子，after 是帮过以后的样子（worn：鞋子已经穿在脚上，只剩一个对勾）
const EVENT={
  rabbit:{before:oval(65,116,56,6,'#3b2a1420')+block(26,99,8,'#f0503c')+block(62,101,-14,'#ffc93c')+block(100,99,24,'#5aa9e6')+line('M44 70l-6-9M66 66v-11M88 70l6-9','#e9a23b',4),
    after:oval(65,116,40,6,'#3b2a1420')+block(65,99,0,'#5aa9e6')+block(65,69,0,'#ffc93c')+block(65,39,0,'#f0503c')},
  bear:{before:oval(65,116,52,6,'#3b2a1420')+shoe(38,98,-16)+shoe(92,100,160)+line('M54 66q8-10 16 0t16 0','#d95f51',4),
    after:oval(65,116,52,6,'#3b2a1420')+shoe(38,100,0)+shoe(94,100,0),
    worn:ring(65,78,27,27,'#fffef4')+line('M53 78l9 10l17-21','#5a9a4c',7)},
  cat:{before:windowed(`<rect x="17" y="15" width="96" height="94" rx="5" fill="#7488a8"/>${storm}${bolt}${line('M26 72l-4 12M40 74l-4 12M98 70l-4 12','#cdeefb',3)}`),
    after:windowed(`<rect x="17" y="15" width="96" height="94" rx="5" fill="#bfe9fb"/>${oval(82,44,15,15,'#ffcf43')}${line('M24 109Q30 66 66 62T113 90','#ff8f7a',5)+line('M33 109Q38 76 68 72T113 100','#ffd23f',5)+line('M42 109Q46 86 70 82T108 109','#6cc4e8',5)}`)}
};
const eventArt=(k,when)=>svg(EVENT[k][when],'0 0 130 126');

/* ---------- 小动物身上多出来的东西：抱它的两只手、毯子、鞋子 ---------- */
const MOODS=['idle','joy','wow','sad','mad','scared'];
const sleeve=k=>group(k<0?'':'translate(100 0) scale(-1 1)',line('M-22 122Q2 106 38 104',ink,19)+line('M-22 122Q2 106 28 104','#ff8fa3',12)+ring(40,103.5,8.5,7.5,'#ffd9b8',3.2));
const WEAR={
  hug:`<g class="hugging">${sleeve(-1)}${sleeve(1)}</g>`,
  blanket:line('M22 84Q50 98 78 84Q90 104 86 124Q50 132 14 124Q10 104 22 84Z',ink,3.5,'#8ecbe6')+[[34,104],[50,112],[66,104]].map(([x,y])=>oval(x,y,3.6,3.6,'#fffef4')).join(''),
  shoes:group('translate(38 119) scale(.62)',shoe(0,0,0))+group('translate(64 119) scale(.62)',shoe(0,0,0)),
  none:''
};
const friendArt=(kind,wear='none')=>svg(critter(kind,{moods:MOODS})+WEAR[wear],'0 0 100 130');

/* ---------- 选项卡上的画 ---------- */
const HELP_ART={
  hug:svg(`<g transform="translate(50 46) scale(.62)"><path d="M0 37C-9 28-44 7-44-18C-44-44-11-45 0-25C11-45 44-44 44-18C44 7 9 28 0 37Z" fill="#ff6f8f" stroke="${ink}" stroke-width="5"/></g>${line('M8 84Q12 52 44 60',ink,18)+line('M8 84Q12 52 40 59','#ffb347',11)+line('M92 84Q88 52 56 60',ink,18)+line('M92 84Q88 52 60 59','#ffb347',11)}${ring(45,60,7.5,7,'#ffd9b8',3)}${ring(55,62,7.5,7,'#ffd9b8',3)}`),
  build:svg(group('translate(50 0)',block(-16,78,0,'#5aa9e6')+block(16,78,0,'#ffc93c')+block(0,47,0,'#f0503c'))+line('M50 6v16m-8-7l8 8l8-8','#e9562a',5)),
  breathe:svg(ring(32,52,25,24,'#ffe3cb')+line('M20 47q4 4 8 0',ink,3)+ring(50,58,4,4.5,'#e8553f',2.6)+oval(28,62,4.5,3,'#ff9482')+line('M62 46Q78 38 84 46Q86 54 78 53M64 58H92M62 69Q76 77 84 72','#5aa9e6',5)),
  shoe:svg(group('translate(48 54) scale(1.75)',shoe(0,0,0))),
  blanket:svg(line('M14 30Q50 18 86 30V78Q68 88 50 78T14 78Z',ink,4,'#8ecbe6')+[[32,44],[50,58],[68,44],[32,66],[68,66]].map(([x,y])=>oval(x,y,5,5,'#fffef4')).join(''))
};
const faceDuo=kind=>['mad','joy'].map(m=>headArt(kind,m)).join('');
const heartDot=on=>on?heart:svg(ring(50,50,28,28,'#ffffffa0',7,'#e0a79e'));

/* ---------- 远景：一间屋子。墙和地板在屏幕一半的地方分开；横向拉伸也不走样的东西才放这里 ---------- */
function room(wall,stripe,floor,board,skirt='#fffaf0'){
  return svg(`<rect width="1200" height="306" fill="${wall}"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*100+24}" width="52" height="306" fill="${stripe}"/>`).join('')}
  <rect y="306" width="1200" height="294" fill="${floor}"/>
  ${[352,420,508].map(y=>`<path d="M0 ${y}H1200" stroke="${board}" stroke-width="3"/>`).join('')}
  ${[[180,306,352],[620,306,352],[1010,306,352],[380,352,420],[860,352,420],[120,420,508],[560,420,508],[1080,420,508],[330,508,600],[800,508,600]].map(([x,a,b])=>`<path d="M${x} ${a}V${b}" stroke="${board}" stroke-width="3"/>`).join('')}
  <rect y="292" width="1200" height="16" fill="${skirt}"/><path d="M0 308H1200" stroke="${board}" stroke-width="3"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
