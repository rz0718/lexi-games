# lexi-games

Small parent–child browser games for a two-year-old, with Chinese voice and text. They are meant to be played on a computer, with mum or dad sitting alongside. Each game is plain HTML, CSS and JavaScript in its own folder, with no build step.

Play: https://rz0718.github.io/lexi-games/

| Folder | Game |
| --- | --- |
| `soup/` | 排骨汤小厨房 |
| `race/` | 龟兔赛跑 |
| `crow/` | 乌鸦喝水 |
| `pony/` | 小马过河 |
| `sprout/` | 拔苗助长 |
| `sheep/` | 亡羊补牢 |
| `radish/` | 拔萝卜 |
| `tadpole/` | 小蝌蚪找妈妈 |
| `guess/` | 猜猜我是谁 |
| `moon/` | 猴子捞月 |
| `wind/` | 北风和太阳 |
| `gudong/` | 咕咚 |
| `lion/` | 狮子和老鼠 |
| `fishing/` | 小猫钓鱼 |
| `balloon/` | 气球比一比 |
| `ducks/` | 小鸭数一数 |
| `share/` | 你一个，我一个 |
| `panda/` | 看大熊猫 |
| `croc/` | 鳄鱼刷牙 |
| `feed/` | 谁吃什么 |
| `coat/` | 谁的花衣服 |
| `roo/` | 袋鼠跳跳 |
| `tram/` | 坐小火车 |
| `rainbow/` | 彩虹毛毛虫 |
| `potty/` | 小熊上厕所 |
| `hide/` | 小猫藏哪儿 |
| `tidy/` | 送玩具回家 |
| `hug/` | 你怎么啦 |
| `slide/` | 排队滑滑梯 |
| `baby/` | 小宝宝要来啦 |
| `steady/` | 小鸭慢慢走 |
| `say/` | 慢慢说 |

Every folder has its own copy of `play.js` and `play.css`: the shared voice, sound, tap and timer helpers and the shared styles. All copies are kept byte-identical, so a change to one must be copied to all of them. `hide/`, `tidy/`, `hug/`, `slide/`, `baby/`, `steady/` and `say/` also share `critter.js`, the drawings of the cat, rabbit, bear, pig and duck with six faces (calm, happy, surprised, sad, angry, scared). Its seven copies are kept identical in the same way.

## Keyboard

Twenty-four games can also be played from the keyboard, so a toddler who cannot aim a mouse yet can slap a big key: 拔萝卜, 小蝌蚪找妈妈, 猜猜我是谁, 猴子捞月, 北风和太阳, 咕咚, 狮子和老鼠, 小猫钓鱼, 小鸭数一数, 看大熊猫, 鳄鱼刷牙, 谁吃什么, 谁的花衣服, 袋鼠跳跳, 坐小火车, 彩虹毛毛虫, 小熊上厕所, 小猫藏哪儿, 送玩具回家, 你怎么啦, 排队滑滑梯, 小宝宝要来啦, 小鸭慢慢走 and 慢慢说. Space does the one thing to do now, ← and → pick the left or right of two pictures, and Enter presses the grown-up's button (开始, 做好啦, 再玩). The start screen shows these keys on a computer.

A game turns the keyboard on by setting `keys.main` before it calls `setup()`. The comment above `keys` in `play.js` explains how. A game that leaves it alone gets no key handling at all.

## Voices

Every spoken line is a recorded clip in `voice/`, and there is no machine speech. The 「谁来读」 button in each game picks 老师读 (lively female voice), 爸爸读 (warm male voice), or 我来读: silent, with the line shown at the top of the screen for the adult to read aloud. The choice is remembered across games. A by-the-way line, such as an animal saying hello when it is tapped, never cuts off the line being said: games say those with `remark(text)`, and `speak(text,{queue:true})` waits for the current line to finish. The clips were made locally with Qwen3-TTS. `tools/voice/README.md` explains how to record new lines, for example for a new game.
