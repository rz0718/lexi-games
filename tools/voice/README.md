# Recorded voices

The games no longer use the browser's built-in speech. `speak(text)` in `play.js` plays recorded clips, one per sentence, in the voice chosen with the 「谁来读」 button. The choice is saved in `localStorage` as `lexiVoice`:

| `lexiVoice` | Button | What happens |
| --- | --- | --- |
| `b` (default) | 老师读 | Lively female voice |
| `c` | 爸爸读 | Warm male voice |
| `read` | 我来读 | Silent. The line is shown at the top of the screen for the adult to read |

If a line has a sentence without a clip, the game shows that line at the top of the screen instead. It never falls back to machine speech. The console logs a `[voice] 没有录音` warning naming the sentence.

## Files

- `voice/<b|c>/<hash>.mp3`: one clip per sentence. `hash` is FNV-1a over the sentence's UTF-16 code units (`clipKey()` in `play.js`, `key()` in `gen.py`).
- `voice/clips.js`: generated. Lists which hashes exist for each voice.
- `tools/voice/lines.tsv`: every sentence the games say, with the games that say it.
- `tools/voice/ref_b.wav`, `ref_c.wav`: the reference recordings each voice is cloned from. Keep them, so new clips match the old ones.

## Adding or changing lines (for example, a new game)

1. Collect what the games say: run the game tests with the recorder preloaded. Each test lives in `../review/` or `../fables/tests/`, outside this repo.

   ```sh
   SAID_LOG=/tmp/said.jsonl NODE_PATH=../review/node_modules \
     node -r ./tools/voice/capture.cjs ../review/<game>.cjs
   ```

2. Add the new sentences to the list:

   ```sh
   python3 tools/voice/lines.py /tmp/said.jsonl
   ```

   It also prints string literals that were never heard. Check them: most are button labels or cues for the adult, but some are branches the tests missed. A missed spoken sentence can be added to `lines.tsv` by hand.

3. Record the missing clips. This needs an Apple Silicon Mac; models download on first run, about 6 GB.

   ```sh
   uv venv .venv-voice && uv pip install --python .venv-voice/bin/python mlx-audio soundfile pypinyin
   .venv-voice/bin/python tools/voice/gen.py
   ```

   Only sentences without a clip are recorded. Each clip is transcribed back and compared by pinyin, and recorded again if it reads wrong. Anything still doubtful is listed in `tools/voice/.work/report-<v>.tsv`: listen to those. To record a sentence again, run `gen.py b --redo "句子。"`.

4. Check that every sentence the tests heard now has a clip in both voices:

   ```sh
   python3 tools/voice/check.py /tmp/said.jsonl
   ```

Models: Qwen3-TTS 1.7B Base for cloning and Qwen3-ASR 1.7B for checking, both run locally through `mlx-audio`.
