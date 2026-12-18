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

Every folder has its own copy of `play.js` and `play.css`: the shared voice, sound, tap and timer helpers and the shared styles. All copies are kept byte-identical, so a change to one must be copied to all of them.

## Voices

Every spoken line is a recorded clip in `voice/`, and there is no machine speech. The 「谁来读」 button in each game picks 老师读 (lively female voice), 爸爸读 (warm male voice), or 我来读: silent, with the line shown at the top of the screen for the adult to read aloud. The choice is remembered across games. The clips were made locally with Qwen3-TTS. `tools/voice/README.md` explains how to record new lines, for example for a new game.
