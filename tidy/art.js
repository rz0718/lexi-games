// 送玩具回家的画。舞台 400×300：上面左右各一个「家」，下面地板上是还没收的玩具。
// 每个家画在 170×150 里；玩具画在 100×100 里，底边在 y≈88。
const wheel=x=>ring(x,76,11,11,'#4a4650',3.5)+oval(x,76,4,4,'#f2eee6');
const TOY_ART={
  car:line('M8 74V58Q9 50 20 48L30 32Q32 28 38 28H60Q65 28 69 32L80 48Q92 50 92 60V74Z',ink,3.5,'#f0503c')+line('M32 48L38 36H48V48ZM54 48V36H60Q63 36 65 39L71 48Z',ink,2.8,'#cdeefb')+wheel(28)+wheel(72)+oval(88,59,2.6,3.4,'#ffe27a'),
  fire:line('M6 74V44H62V32H82Q86 32 88 37L94 54V74Z',ink,3.5,'#f0503c')+line('M68 40H80L86 54H68Z',ink,2.8,'#cdeefb')+line('M8 32L58 24M8 41L58 33M18 31v8M30 29v8M42 27v8',ink,3)+line('M12 58H54','#ffe27a',5)+line('M70 31v-6h8v6Z',ink,2.6,'#4f9fd6')+wheel(26)+wheel(74),
  bus:`<rect x="6" y="26" width="88" height="50" rx="10" fill="#ffc93c" stroke="${ink}" stroke-width="3.5"/>`+[15,34,53].map(x=>`<rect x="${x}" y="35" width="14" height="15" rx="3" fill="#cdeefb" stroke="${ink}" stroke-width="2.6"/>`).join('')+`<rect x="73" y="35" width="13" height="34" rx="3" fill="#cdeefb" stroke="${ink}" stroke-width="2.6"/>`+line('M10 60H68','#e9562a',4)+wheel(28)+wheel(66),
  red:line('M18 40L34 26H86L70 40Z',ink,3.5,'#ff8a78')+line('M70 40L86 26V72L70 88Z',ink,3.5,'#cf3f2e')+line('M18 40H70V88H18Z',ink,3.5,'#f0503c')+oval(44,64,10,10,'#ffffff80'),
  yellow:line('M50 22L88 86H12Z',ink,3.5,'#ffc93c')+line('M50 42L68 74H32Z','#fff0a8',4),
  blue:line('M12 86V62A38 38 0 0 1 88 62V86H66V66A16 16 0 0 0 34 66V86Z',ink,3.5,'#5aa9e6')+line('M22 60Q26 40 44 34','#ffffff90',4),
  story:group('rotate(-6 50 56)',line('M20 22H78Q84 22 84 28V82Q84 88 78 88H20Z',ink,3.5,'#7bbf6a')+line('M20 22Q12 22 12 30V80Q12 88 20 88',ink,3.5,'#5a9a4c')+oval(52,48,14,14,'#ffe27a')+line('M36 74H70','#fffef4',5)),
  picture:group('rotate(5 50 56)',line('M20 22H78Q84 22 84 28V82Q84 88 78 88H20Z',ink,3.5,'#b58ae6')+line('M20 22Q12 22 12 30V80Q12 88 20 88',ink,3.5,'#8d62c4')+flower(52,50,1.25,'white','#ffbb39')+line('M36 76H70','#fffef4',5)),
  bear:group('translate(18 6) scale(.64)',critter('bear')),
  rabbit:group('translate(18 6) scale(.64)',critter('rabbit')),
  cat:group('translate(18 6) scale(.64)',critter('cat'))
};
const toyArt=k=>svg(TOY_ART[k]);

/* ---------- 四个家。墙上的牌子画着谁住这儿 ---------- */
const plaque=(x,y,art,s=.36)=>`<g>${oval(x,y+2.5,24,20,'#3b2a1420')}${ring(x,y,24,20,'#fffef4',3)}${group(`translate(${x-50*s} ${y-56*s}) scale(${s})`,art)}</g>`;
const HOME_ART={
  garage:()=>`${oval(85,146,78,6,'#3b2a1420')}${line('M16 58V144H154V58Z',ink,4,'#bfe0ee')}<path d="M28 74H142V144H28Z" fill="#6c7f8c"/>${line('M28 144V74H142V144',ink,3.5)}${line('M30 82H140M30 91H140','#8fa3b0',4)}${line('M6 60L85 18L164 60Z',ink,4,'#f0705c')}${plaque(85,42,TOY_ART.car)}`,
  crate:()=>`${oval(85,146,74,6,'#3b2a1420')}${line('M20 74H150V100H20Z',ink,4,'#a8733f')}${plaque(85,42,TOY_ART.red,.34)}`,
  shelf:()=>`${oval(85,146,74,6,'#3b2a1420')}${line('M14 62H156V144H14Z',ink,4,'#edb873')}<path d="M24 72H146V130H24Z" fill="#b98148"/>${line('M24 72H146V130H24Z',ink,3)}${plaque(85,40,TOY_ART.story)}`,
  bed:()=>`${oval(85,146,80,6,'#3b2a1420')}${line('M12 72Q12 62 22 62H148Q158 62 158 72V142H12Z',ink,4,'#f7b2bf')}<rect x="24" y="78" width="122" height="38" rx="12" fill="#fffef4" stroke="${ink}" stroke-width="3"/>${plaque(85,40,group('translate(18 6) scale(.64)',critter('bear',{moods:['idle']})))}`
};
// 画在玩具前面的那一层：箱子的前板、小床的被子
const HOME_FRONT={
  garage:()=>'',
  crate:()=>`${line('M12 98H158L150 144H20Z',ink,4,'#d99a55')}${line('M18 113H154M22 129H150','#b98148',3)}`,
  shelf:()=>line('M14 130H156V144H14Z',ink,3.5,'#edb873'),
  bed:()=>`${line('M8 112Q24 104 42 112T78 112T114 112T162 112V144H8Z',ink,4,'#8ecbe6')}${[34,70,106,140].map((x,i)=>oval(x,i%2?132:126,4.5,4.5,'#fffef4')).join('')}`
};
const homeArt=k=>svg(HOME_ART[k](),'0 0 170 150');
const homeFront=k=>svg(HOME_FRONT[k](),'0 0 170 150');
const rug=svg(`<ellipse cx="200" cy="246" rx="172" ry="44" fill="#f6b8a6"/><ellipse cx="200" cy="246" rx="154" ry="36" fill="none" stroke="#fffef4" stroke-width="4" stroke-dasharray="12 9"/>`,'0 0 400 300');
// 进度：送回家的玩具亮出来，还没送的是一个浅圈
const waiting=svg(ring(50,50,28,28,'#ffffffa0',7,'#8dbcb8'));

/* ---------- 远景：一间屋子。墙和地板在屏幕一半的地方分开；横向拉伸也不走样的东西才放这里 ---------- */
function room(wall,stripe,floor,board,skirt='#fffaf0'){
  return svg(`<rect width="1200" height="306" fill="${wall}"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*100+24}" width="52" height="306" fill="${stripe}"/>`).join('')}
  <rect y="306" width="1200" height="294" fill="${floor}"/>
  ${[352,420,508].map(y=>`<path d="M0 ${y}H1200" stroke="${board}" stroke-width="3"/>`).join('')}
  ${[[180,306,352],[620,306,352],[1010,306,352],[380,352,420],[860,352,420],[120,420,508],[560,420,508],[1080,420,508],[330,508,600],[800,508,600]].map(([x,a,b])=>`<path d="M${x} ${a}V${b}" stroke="${board}" stroke-width="3"/>`).join('')}
  <rect y="292" width="1200" height="16" fill="${skirt}"/><path d="M0 308H1200" stroke="${board}" stroke-width="3"/>`,'0 0 1200 600','preserveAspectRatio="none"');
}
