// 小动物的画：小猫藏哪儿、送玩具回家、你怎么啦、排队滑滑梯共用，四份保持一个字不差。
// 每只都画在 100×130 里，正面站着，脚踩在 y≈125。
const ink='#5a3a22';
const ring=(x,y,w,h,c,sw=3.5,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const bare=art=>art.replace(/^<svg[^>]*>|<\/svg>$/g,''); // 去掉外面那层 svg，好嵌进别的画里
const KIN={cat:'小猫',rabbit:'小兔',bear:'小熊',pig:'小猪',duck:'小鸭'};
const COAT={cat:['#f9ab50','#fff0d6'],rabbit:['#fdf4ee','#ffffff'],bear:['#cf9152','#fbe3c0'],pig:['#ffb7c5','#ffd9e0'],duck:['#ffd84a','#fff0a8']};
// 一张脸能有的六种样子：idle 平常 · joy 笑 · wow 惊讶 · sad 难过 · mad 生气 · scared 害怕
function look(m,kind){
  const y=54,my=kind==='pig'?77:70,eye=k=>50+14*k;
  const dot=(k,rx=3.4,ry=4.7)=>`<g class="eye">${oval(eye(k),y,rx,ry,ink)}${oval(eye(k)-1.1,y-1.7,1.1,1.5,'#fff')}</g>`;
  const both=f=>f(-1)+f(1);
  const eyes={
    idle:()=>both(k=>dot(k)),
    joy:()=>both(k=>line(`M${eye(k)-5} ${y+2}q5-8 10 0`,ink,3)),
    wow:()=>both(k=>dot(k,4,5.8)),
    sad:()=>both(k=>dot(k,3.4,4.2)+line(`M${eye(k)+6*k} ${y-7}L${eye(k)-4*k} ${y-12}`,ink,2.8)),
    mad:()=>both(k=>dot(k,3.4,4.2)+line(`M${eye(k)+6*k} ${y-13}L${eye(k)-5*k} ${y-7.5}`,ink,3.2)),
    scared:()=>both(k=>ring(eye(k),y,5.6,6.6,'#fff',2.4)+oval(eye(k),y+.5,2,2.6,ink)+line(`M${eye(k)+5*k} ${y-10}L${eye(k)-4*k} ${y-13}`,ink,2.4))
  }[m]();
  if(kind==='duck')return eyes+(m==='joy'||m==='wow'?line('M41 65Q50 82 59 65Z',ink,2.6,'#e8553f')+line('M36 65Q50 56 64 65Q50 71 36 65Z',ink,2.8,'#ff9f43'):
    line('M36 63Q50 59 64 63Q60 77 50 77T36 63Z',ink,2.8,'#ff9f43')+line(m==='sad'||m==='mad'?'M43 71Q50 65 57 71':'M40 65Q50 73 60 65',ink,2));
  return eyes+{
    idle:line(`M44 ${my-2}Q50 ${my+4} 56 ${my-2}`,ink,2.6),
    joy:line(`M42.5 ${my-3}Q50 ${my+11} 57.5 ${my-3}Z`,ink,2.6,'#e8553f'),
    wow:oval(50,my+1,3.4,4.4,ink),
    sad:line(`M44 ${my+3}Q50 ${my-4} 56 ${my+3}`,ink,2.8),
    mad:line(`M43.5 ${my+2}Q50 ${my-3} 56.5 ${my+2}`,ink,3.2),
    scared:line(`M42 ${my}q2.7-4 5.4 0t5.4 0t5.4 0`,ink,2.6)
  }[m];
}
const EARS={
  cat:c=>line('M22 48L22 20L43 32ZM78 48L78 20L57 32Z',ink,3.5,c)+'<path d="M27 39L27 28L36 33ZM73 39L73 28L64 33Z" fill="#ffb3a0"/>',
  rabbit:c=>[-1,1].map(k=>group(`rotate(${9*k} ${50+14*k} 36)`,ring(50+14*k,20,8.5,19,c)+oval(50+14*k,22,4,12.5,'#ffc2c9'))).join(''),
  bear:c=>[-1,1].map(k=>ring(50+25*k,34,10.5,10.5,c)+oval(50+25*k,35,5,5,'#f3c79a')).join(''),
  pig:c=>line('M24 45Q17 25 23 22Q37 23 43 33ZM76 45Q83 25 77 22Q63 23 57 33Z',ink,3.5,c)+'<path d="M27 37Q24 29 26 27Q33 28 37 33ZM73 37Q76 29 74 27Q67 28 63 33Z" fill="#ff93a8"/>',
  duck:()=>line('M49 31Q46 20 53 17M53 31Q54 22 61 22',ink,3)
};
// 头：鼻子、胡子、腮红都在这儿。moods 是要画上的几种表情，CSS 按 data-mood 换着露出来；只给一种就一直是那一种。
function headOf(kind,moods){
  const [c,pale]=COAT[kind];
  const trim={
    cat:oval(50,67,13,9,pale)+line('M50 31v7M42 32l1.5 5M58 32l-1.5 5','#d97f28',3)+line('M21 62l-10-2M21 68l-9 3M79 62l10-2M79 68l9 3',ink,2)+line('M46.5 62h7L50 65.5Z',ink,2,'#ff8a7a'),
    rabbit:line('M46.5 62h7L50 65.5Z',ink,2,'#ff8a9a'),
    bear:oval(50,67,14,10.5,pale)+oval(50,62.5,4.6,3.2,ink),
    pig:ring(50,65,11,7.8,'#ff93a8',2.8)+oval(46,65,1.7,2.6,ink)+oval(54,65,1.7,2.6,ink),
    duck:''
  }[kind];
  return `<g class="head">${EARS[kind](c)}${ring(50,57,32,27,c)}${oval(25,65,5.4,3.6,'#ff9482')}${oval(75,65,5.4,3.6,'#ff9482')}${trim}${
    moods.length===1?look(moods[0],kind):moods.map(m=>`<g class="f-${m}">${look(m,kind)}</g>`).join('')}</g>`;
}
const AWAKE=['idle','joy','wow'];
// up：两只手举起来（滑滑梯、欢呼）
function critter(kind,{moods=AWAKE,up=false}={}){
  const [c,pale]=COAT[kind],foot=kind==='duck'?'#ff9f43':c;
  const tail={cat:line('M70 108Q92 106 86 84',ink,11)+line('M70 108Q92 106 86 84',c,5),rabbit:'',bear:'',pig:line('M73 104q8-1 7-7t-6 0q1 6 9 4',ink,3),duck:line('M70 104L86 95L78 111Z',ink,3.5,c)}[kind];
  const arm=k=>up?group(`rotate(${-38*k} ${50+22*k} 90)`,ring(50+23*k,81,6.5,12.5,c)):group(`rotate(${-20*k} ${50+20*k} 90)`,ring(50+22*k,98,6.5,12.5,c));
  return `${oval(50,125,29,4,'#3b2a1420')}${tail}${ring(39,121,9.5,5.5,foot)}${ring(61,121,9.5,5.5,foot)}
  ${ring(50,101,22.5,21,c)}${oval(50,104,13,13.5,pale)}${arm(-1)}${arm(1)}${headOf(kind,moods)}`;
}
const critterArt=(kind,o)=>svg(critter(kind,o),'0 0 100 130');
// 只有头的小图标，方的
const headArt=(kind,mood='idle')=>svg(headOf(kind,[mood]),kind==='rabbit'?'4 -6 92 92':'9 9 82 82');
