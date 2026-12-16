"""Records every sentence in tools/voice/lines.tsv in each voice, checks it, and writes the clips.

Usage (from lexi-games/, on an Apple Silicon Mac):
    uv venv .venv-voice && uv pip install --python .venv-voice/bin/python mlx-audio soundfile pypinyin
    .venv-voice/bin/python tools/voice/gen.py            # both voices
    .venv-voice/bin/python tools/voice/gen.py b          # only 老师
    .venv-voice/bin/python tools/voice/gen.py c --redo "宝宝，放一颗石子！"   # record one sentence again

Writes voice/<v>/<hash>.mp3 (hash = clipKey() in play.js) and voice/clips.js, the list play.js reads.
Sentences that already have a clip are skipped, so it can be stopped and run again.

Each voice is cloned with Qwen3-TTS (Base 1.7B) from a short reference recording in this folder, so
all clips sound like the same person. Every clip is transcribed back with Qwen3-ASR and compared by
pinyin (homophones and 了/啦 count as the same); a clip that reads wrong is recorded again, up to
three tries, keeping the closest one. Clips still wrong after that are listed in .work/report-<v>.tsv.
"""
import os, re, sys, subprocess, time
import numpy as np, soundfile as sf, mlx.core as mx
from pypinyin import lazy_pinyin

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WORK = os.path.join(HERE, '.work')
REF_TEXT = '天好热，小乌鸦渴了。宝宝，点点瓶子！小乌鸦口渴了，一起帮帮它！'
VOICES = {'b': 'ref_b.wav', 'c': 'ref_c.wav'}   # b 老师（活泼女声） · c 爸爸（温和男声）
TTS = 'mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16'
ASR = 'mlx-community/Qwen3-ASR-1.7B-8bit'
SR, BATCH, TRIES, OK = 24000, 8, 3, 0.2

def key(s):  # FNV-1a over UTF-16 code units, same as clipKey() in play.js
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 0x01000193) & 0xffffffff
    return f'{h:08x}'

# ---- checking a clip ----
DIGITS = dict(zip('0123456789', '零一二三四五六七八九'))
PARTICLE = {'la', 'le', 'a', 'ya', 'wa', 'na', 'ra', 'ha'}
def syllables(t):
    t = ''.join(DIGITS.get(c, c) for c in t)
    t = ''.join(re.findall(r'[一-鿿]', t))
    return ['P' if p in PARTICLE else p for p in lazy_pinyin(t)]

def distance(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
    return d[-1]

def score(text, heard, seconds):
    want = syllables(text)
    err = distance(want, syllables(heard)) / max(1, len(want))
    n = len(want)
    if seconds > 0.55 * n + 2.0 or seconds < 0.12 * n:  # rambling or cut short
        err = max(err, 1.0)
    return err

# ---- cleaning a clip: trim the silence, even out loudness, mp3 ----
def finish(audio, out):
    a = np.asarray(audio, dtype=np.float32)
    loud = np.flatnonzero(np.abs(a) > 0.02 * max(1e-6, np.abs(a).max()))
    if len(loud):
        a = a[max(0, loud[0] - int(.04 * SR)): loud[-1] + int(.12 * SR)]
    frames = a[: len(a) // 480 * 480].reshape(-1, 480)
    rms = np.sqrt((frames ** 2).mean(1))
    voiced = rms[rms > 0.25 * rms.max()] if len(rms) else rms
    level = np.sqrt((voiced ** 2).mean()) if len(voiced) else 0.1
    a = a * (0.1 / max(level, 1e-4))          # about -20 dBFS while talking
    peak = np.abs(a).max()
    if peak > 0.95: a *= 0.95 / peak
    a = np.concatenate([np.zeros(int(.03 * SR), np.float32), a])
    tmp = out + '.wav'
    sf.write(tmp, a, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '1', '-ar', str(SR),
                    '-codec:a', 'libmp3lame', '-b:a', '48k', out], check=True)
    os.remove(tmp)

def write_index(lines):
    parts = []
    for v in VOICES:
        d = os.path.join(ROOT, 'voice', v)
        have = {f[:-4] for f in os.listdir(d)} if os.path.isdir(d) else set()
        keys = sorted({key(s) for s in lines} & have)
        parts.append(f'{v}:"{" ".join(keys)}"')
    with open(os.path.join(ROOT, 'voice', 'clips.js'), 'w') as f:
        f.write('// 生成的文件，不要手改：tools/voice/gen.py 写的，列出每种声音录好了哪些句子（play.js 里 clipKey 的哈希）。\n')
        f.write('window.LEXI_CLIPS={' + ','.join(parts) + '};\n')

def main():
    args = sys.argv[1:]
    redo = set()
    while '--redo' in args:
        i = args.index('--redo'); redo.add(args[i + 1]); del args[i:i + 2]
    voices = args or list(VOICES)
    rows = [r.rstrip('\n').split('\t') for r in open(os.path.join(HERE, 'lines.tsv'), encoding='utf-8') if r.strip()]
    # lines heard in play first; ones only found in the code (game marked "?") after
    rows.sort(key=lambda r: all(g.endswith('?') for g in (r[1] if len(r) > 1 else '').split(',')))
    lines = [r[0] for r in rows]
    keys = {}
    for s in lines:
        assert keys.setdefault(key(s), s) == s, f'hash clash: {s} / {keys[key(s)]}'
    os.makedirs(WORK, exist_ok=True)

    from mlx_audio.tts.utils import load_model as load_tts
    from mlx_audio.stt.utils import load_model as load_asr
    tts, asr = load_tts(TTS), load_asr(ASR)
    mx.set_cache_limit(512 * 1024 ** 2)   # MLX keeps freed buffers; uncapped it grew to 8 GB and the Mac swapped

    def hear(audio):
        tmp = os.path.join(WORK, 'hear.wav'); sf.write(tmp, np.asarray(audio), SR)
        return asr.generate(tmp, language='Chinese').text.strip()

    for v in voices:
        ref = os.path.join(HERE, VOICES[v])
        out_dir = os.path.join(ROOT, 'voice', v); os.makedirs(out_dir, exist_ok=True)
        todo = [s for s in lines if s in redo or not os.path.exists(os.path.join(out_dir, key(s) + '.mp3'))]
        print(f'== {v}: {len(todo)} to record, {len(lines) - len(todo)} already done', flush=True)
        best = {}   # sentence -> (err, audio, heard)
        report = []
        t0 = time.time()
        for attempt in range(TRIES):
            pending = [s for s in todo if s not in best or best[s][0] > OK]
            if not pending: break
            mx.random.seed(1000 * attempt + 7)
            for i in range(0, len(pending), BATCH):
                chunk = pending[i:i + BATCH]
                got = {}
                for r in tts.batch_generate(texts=chunk, ref_audio=ref, ref_text=REF_TEXT, lang_code='chinese'):
                    got[r.sequence_idx] = np.array(r.audio)
                for j, s in enumerate(chunk):
                    audio = got.get(j)
                    if audio is None or len(audio) < SR * .2: continue
                    heard = hear(audio)
                    err = score(s, heard, len(audio) / SR)
                    if s not in best or err < best[s][0]: best[s] = (err, audio, heard)
                    if best[s][0] <= OK:
                        finish(best[s][1], os.path.join(out_dir, key(s) + '.mp3'))
                for s in chunk:  # keep only the score and transcript of finished clips, not their audio
                    if s in best and best[s][0] <= OK: best[s] = (best[s][0], None, best[s][2])
                mx.clear_cache()
                done = sum(1 for s in todo if s in best and best[s][0] <= OK)
                print(f'   try {attempt + 1}  {min(i + BATCH, len(pending))}/{len(pending)}  ok {done}/{len(todo)}  {time.time() - t0:.0f}s', flush=True)
                write_index(lines)
        for s in todo:  # out of tries: keep the closest take, but list it for a human to listen to
            if s in best and best[s][0] > OK:
                finish(best[s][1], os.path.join(out_dir, key(s) + '.mp3'))
                report.append(f'{key(s)}\t{best[s][0]:.2f}\t{s}\t{best[s][2]}')
            elif s not in best:
                report.append(f'{key(s)}\tnone\t{s}\t')
        with open(os.path.join(WORK, f'report-{v}.tsv'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(report) + '\n')
        print(f'== {v}: done, {len(report)} to check by ear -> .work/report-{v}.tsv', flush=True)
    write_index(lines)

if __name__ == '__main__':
    main()
