"""Builds tools/voice/lines.tsv: every sentence the games say, one per line, with the games that say it.

Usage (from lexi-games/):  python3 tools/voice/lines.py [--add-unheard] said.jsonl [more.jsonl ...]
The .jsonl files come from running the game tests with capture.cjs preloaded (see README.md here).
Sentences already in lines.tsv are kept, so a new game only adds lines.
Also prints string literals in */game.js whose sentences were never heard, for a human to check.
With --add-unheard they are added too (marked "<game>?"), except template pieces, the
「大人：…」 instructions and the brand name: a spare clip costs a second, a missing one shows as text.
"""
import json, re, sys, glob, os, collections

# Same split as sentences() in play.js: break after 。！？…, closing quotes stay with the sentence before.
SPLIT = re.compile(r'[^。！？!?…]+[。！？!?…]*[」”』）)]*')
CJK = re.compile(r'[一-鿿]')
def sentences(t):
    return [s.strip() for s in SPLIT.findall(t) if CJK.search(s)]

def main():
    HERE = os.path.dirname(os.path.abspath(__file__))
    OUT = os.path.join(HERE, 'lines.tsv')
    games = collections.defaultdict(set)
    if os.path.exists(OUT):
        for row in open(OUT, encoding='utf-8'):
            s, _, g = row.rstrip('\n').partition('\t')
            if s: games[s] |= set(filter(None, g.split(',')))
    args = sys.argv[1:]
    add = '--add-unheard' in args
    args = [a for a in args if a != '--add-unheard']
    for path in args:
        for row in open(path, encoding='utf-8'):
            r = json.loads(row)
            for s in sentences(r['t']): games[s].add(r['g'])



    # Literals never heard: often display-only text (buttons, cues for the adult), sometimes a branch the tests missed.
    root = os.path.dirname(os.path.dirname(HERE))
    lit = re.compile(r"'([^'\n]*)'|\"([^\"\n]*)\"|`([^`]*)`")
    for gj in sorted(glob.glob(os.path.join(root, '*', 'game.js'))):
        g = os.path.basename(os.path.dirname(gj))
        unheard = []
        for m in lit.finditer(open(gj, encoding='utf-8').read()):
            t = next(x for x in m.groups() if x is not None)
            if '<' in t or not CJK.search(t): continue
            miss = [s for s in sentences(t) if s not in games]
            if miss: unheard.append(' | '.join(miss))
            if add and '${' not in t and not t.startswith('大人') and 'Lexi' not in t:
                for s in miss:
                    if len(CJK.findall(s)) >= 2: games[s].add(g + '?')
        if unheard: print(f'-- {g}: never heard', len(unheard)); [print('   ', u) for u in unheard]

    with open(OUT, 'w', encoding='utf-8') as f:
        for s in sorted(games):
            f.write(f"{s}\t{','.join(sorted(games[s]))}\n")
    print(len(games), 'sentences ->', OUT)

if __name__ == '__main__':
    main()
