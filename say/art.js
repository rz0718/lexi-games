// 慢慢说的画。舞台 400×300：左边小猪，右边猪妈妈，中间是发生的那件事，头顶上是说话的泡泡。
const shoe=(x,y,r,c='#5aa9e6')=>group(`translate(${x} ${y}) rotate(${r})`,line('M-20-14H-4Q0-3 14 0Q24 3 23 14H-20Z',ink,3.5,c)+line('M-20 14H23',ink,5)+line('M-2-4l6-4M4 0l5-5','#fffef4',3));
const ballOf=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,ring(0,0,30,30,'#fffef4',4)+'<path d="M0 0L0-28A28 28 0 0 1 24-14ZM0 0L24 14A28 28 0 0 1 0 28ZM0 0L-24 14A28 28 0 0 1-24-14Z" fill="#f0503c"/>'+ring(0,0,6,6,'#fffef4',3));
const bowl=(x,y,s,soup='#ffb347')=>group(`translate(${x} ${y}) scale(${s})`,line('M-42-8Q-40 34-14 36H14Q40 34 42-8Z',ink,3.5,'#8ecbe6')+ring(0,-8,42,12,'#fffef4')+oval(0,-7,34,8,soup)+oval(-12,-8,5,3,'#e8553f')+oval(10,-5,5,3,'#7dbd55'));
const steam=line('M40 48q-9-10 0-20t0-20M65 44q-9-10 0-20t0-20M90 48q-9-10 0-20t0-20','#f0503c',6);
const starAt=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,line('M0-24L7-8L24-7L11 5L15 22L0 13L-15 22L-11 5L-24-7L-7-8Z',ink,4,'#ffd23f'));
const gift=lid=>`<rect x="28" y="66" width="74" height="48" rx="5" fill="#b79be0" stroke="${ink}" stroke-width="3.5"/><path d="M58 68H72V112H58Z" fill="#ffd23f"/>${group(lid,`<rect x="22" y="50" width="86" height="18" rx="5" fill="#9b7bd0" stroke="${ink}" stroke-width="3.5"/><path d="M58 52H72V66H58Z" fill="#ffd23f"/>${line('M65 50Q42 48 48 34Q60 32 65 50Q70 32 82 34Q88 48 65 50Z',ink,3.2,'#ffd23f')}`)}`;
const floor=w=>oval(65,117,w,6,'#3b2a1420');
// 中间那件事，130×126：before 是让小猪着急的样子，after 是妈妈听懂以后的样子
const EVENT={
  soup:{before:floor(40)+bowl(65,78,1)+steam,after:floor(40)+bowl(65,78,1)+line('M40 30q8 9 16 0M74 30q8 9 16 0M54 42q11 12 22 0','#5a9a4c',5)},
  box:{before:floor(50)+gift('')+line('M14 58l-9-6M12 74H2M116 58l9-6M118 74h10','#e9a23b',4),after:floor(50)+starAt(58,38,1.3)+gift('translate(50 44) rotate(68 65 60) scale(.8)')},
  shoes:{before:floor(52)+shoe(36,98,-14)+shoe(92,98,12),after:ring(65,78,27,27,'#fffef4')+line('M53 78l9 10l17-21','#5a9a4c',7)},
  ball:{before:floor(34)+ballOf(65,84,1),after:floor(28)+ballOf(65,48,1)+line('M42 98q-6-6-6-14M88 98q6-6 6-14','#e9a23b',4)}
};
const eventArt=(k,when)=>svg(EVENT[k][when],'0 0 130 126');

/* ---------- 小猪和猪妈妈 ---------- */
const MOODS=['idle','joy','wow','sad','mad'];
const shoesOn=group('translate(38 119) scale(.62)',shoe(0,0,0))+group('translate(64 119) scale(.62)',shoe(0,0,0));
const pigArt=(shod=false)=>svg(critter('pig',{moods:MOODS})+(shod?shoesOn:''),'0 0 100 130');
const mama=moods=>critter('pig',{moods})+line('M37 87H63L68 115Q50 123 32 115Z',ink,3,'#7cc7b4')+line('M42 100H58V108Q50 113 42 108Z',ink,2.4,'#fffef4')+group('translate(76 33)',flower(0,0,.8,'#ffd23f','#f0503c'));
const mamaArt=()=>svg(mama(MOODS),'0 0 100 130');
const together=()=>svg(group('translate(40 0)',mama(['joy']))+group('translate(0 34) scale(.74)',critter('pig',{moods:['joy']})),'0 0 142 130');

/* ---------- 说话的泡泡，136×100，尖尖朝左下 ---------- */
const balloon=(fill,body,edge=ink)=>svg(line('M30 6H106Q130 6 130 30V50Q130 74 106 74H48L20 97L26 74Q6 72 6 50V30Q6 6 30 6Z',edge,4,fill)+body,'0 0 136 100');
// 着急的泡泡里是一团乱线，吹一口气，少一根
const KNOTS=[['M18 46C30 4 60 76 76 34S112 12 116 48','#f0503c'],['M22 24C52 78 64 6 90 58S120 30 108 20','#ff9a5c'],['M20 60C40 20 50 66 72 20S96 70 118 34','#c4486a']];
const fussBubble=n=>balloon(['#fffef4','#fff4e2','#ffe9d6','#ffdccf'][n],
  n===0?[44,68,92].map(x=>oval(x,41,6,6,'#7cc7b4')).join(''):KNOTS.slice(0,n).map(([d,c])=>line(d,c,5)).join('')+
  (n===3?`<text x="68" y="51" font-size="31" fill="${ink}" stroke="#fffef4" stroke-width="8" paint-order="stroke">不要！</text>`:''));
const askBubble=()=>balloon('#fffef4',`<text x="68" y="62" font-size="60" fill="#e9562a">?</text>`);
const loveBubble=()=>balloon('#fffef4','<g transform="translate(42 14) scale(.52)"><path d="M50 87C41 78 6 57 6 32C6 6 39 5 50 25C61 5 94 6 94 32C94 57 59 78 50 87Z" fill="#f0607f"/></g>');
const sayBubble=text=>balloon('#fffef4',`<text x="68" y="51" font-size="${text.length>3?26:32}" fill="#e9562a">${text}</text>`);
const puffArt=svg(line('M8 24Q34 8 50 18Q58 28 46 31M8 38H78M14 52Q42 64 58 52','#5aa9e6',6),'0 0 90 66');

/* ---------- 选项卡上的画 ---------- */
const SAY_ART={
  hot:svg(bowl(50,62,.95)+group('translate(1 2) scale(.75)',steam)),
  hug:svg(group('translate(50 46) scale(.62)',`<path d="M0 37C-9 28-44 7-44-18C-44-44-11-45 0-25C11-45 44-44 44-18C44 7 9 28 0 37Z" fill="#ff6f8f" stroke="${ink}" stroke-width="5"/>`)+line('M8 84Q12 52 44 60',ink,18)+line('M8 84Q12 52 40 59','#ffb347',11)+line('M92 84Q88 52 56 60',ink,18)+line('M92 84Q88 52 60 59','#ffb347',11)+ring(45,60,7.5,7,'#ffd9b8',3)+ring(55,62,7.5,7,'#ffd9b8',3)),
  help:svg(group('translate(-12 -22) scale(.95)',gift(''))+line('M10 92Q14 74 34 72M90 92Q86 74 66 72',ink,17)+line('M10 92Q14 74 32 72M90 92Q86 74 68 72','#ffb7c5',10)),
  self:svg(group('translate(-2 -6) scale(.62)',bare(headArt('pig','joy')))+group('translate(62 74) scale(1.35)',shoe(0,0,0))),
  hungry:svg(line('M14 52C8 26 34 18 50 18S92 26 86 52Q84 58 80 58V82H20V58Q16 58 14 52Z',ink,4,'#f3c27a')+line('M36 34l6 8M52 32l6 8M68 34l5 8','#c98d4e',4)),
  more:svg(ballOf(50,54,1.15)+line('M14 26Q24 10 42 10M86 26Q76 10 58 10','#e9a23b',5)),
  sleepy:svg(line('M58 14A38 38 0 1 0 88 66A32 32 0 0 1 58 14Z',ink,4,'#ffd84a')+line('M68 20H84L68 38H84','#5a7fc0',5))
};
const heartDot=on=>on?heart:svg(ring(50,50,28,28,'#ffffffa0',7,'#8fbdb0'));
/* ---------- 远景：一间屋子。墙和地板在屏幕一半的地方分开；横向拉伸也不走样的东西才放这里 ---------- */
function room(wall,stripe,floor,board,skirt='#fffaf0'){
  return svg(`<rect width="1200" height="306" fill="${wall}"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*100+24}" width="52" height="306" fill="${stripe}"/>`).join('')}
  <rect y="306" width="1200" height="294" fill="${floor}"/>
  ${[352,420,508].map(y=>`<path d="M0 ${y}H1200" stroke="${board}" stroke-width="3"/>`).join('')}
  ${[[180,306,352],[620,306,352],[1010,306,352],[380,352,420],[860,352,420],[120,420,508],[560,420,508],[1080,420,508],[330,508,600],[800,508,600]].map(([x,a,b])=>`<path d="M${x} ${a}V${b}" stroke="${board}" stroke-width="3"/>`).join('')}
  <rect y="292" width="1200" height="16" fill="${skirt}"/><path d="M0 308H1200" stroke="${board}" stroke-width="3"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
