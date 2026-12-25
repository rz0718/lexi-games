"""Adds to tools/voice/lines.tsv every sentence the games build from a template with a name in the
middle (for example race's '这是'+name+'。'), so a random pick the tests never hit still has a clip.

Usage (from lexi-games/):  python3 tools/voice/templates.py
Keep the lists in step with the game.js they come from (file and line noted at each one).
"""
import os

def race():  # race/game.js: tasks, says, called(), '看，亮起来的是'+right+'。'
    items = ['苹果', '香蕉', '橘子', '小汽车', '小鱼', '火车', '青苹果', '太阳', '小狗', '小鸡', '小猫', '小兔', '大象',
             '圆形', '三角形', '正方形', '一颗星星', '三颗星星', '两颗星星', '两颗草莓', '一颗草莓', '三颗草莓', '叶子', '小花', '白云']
    says = {'小猫', '小鸡', '小狗', '火车', '小汽车', '苹果', '青苹果', '橘子', '香蕉'}
    out = [f'这是{x}。' for x in items if x not in says]
    out += [f'看，亮起来的是{x}。' for x in items]
    return out

FRIENDS = ['老牛', '大象', '小松鼠', '小青蛙', '小鸭子']
def pony():  # pony/game.js: friends, called(), '换大人，问问'+other+'。', '看，亮起来的是'+right+'。'
    out = [n + e for n in FRIENDS for e in ['高高的。', '大大的。', '矮矮的。', '小小的。', '最大！', '最小！', '最高！', '最矮！']]
    out += [f'换大人，问问{n}。' for n in FRIENDS] + [f'看，亮起来的是{n}。' for n in FRIENDS + ['小马']]
    out += ['换乐心走。', '换大人走。']
    out += [c + '小马真棒！' for c in ['哞——', '嘟——']]  # friends[name].call+'小马真棒！': 「——」 does not end a sentence
    return out

def soup():  # soup/game.js: '第'+'一二三'[pots]+'锅！'
    return ['第二锅！', '第三锅！']

def ducks():  # ducks/game.js: NUM[n-1]+'！', `一共${QTY[n-1]}小鸭子！`
    return [f'{n}！' for n in '一二三四五'] + [f'一共{q}小鸭子！' for q in ['一只', '两只', '三只', '四只', '五只']]

def fishing():  # fishing/game.js: FISH[i]+'！'
    return [f'{x}！' for x in ['小黄鱼', '红鱼', '大蓝鱼']]

def guess():  # guess/game.js: animals (parts), part+'！', '看，亮起来的是'+cast[turn]+'。'
    parts = {'大象': ['大大的耳朵', '细细的尾巴', '长长的鼻子', '粗粗的腿'], '小兔': ['小小的鼻子', '长长的耳朵', '小小的爪子', '圆圆的尾巴'],
             '小猫': ['尖尖的耳朵', '弯弯的尾巴', '长长的胡子', '身上有花纹'], '小狗': ['软软的耳朵', '尾巴摇呀摇', '黑黑的鼻子', '短短的腿'],
             '小鸡': ['黄黄的绒毛', '小小的翅膀', '尖尖的嘴巴', '细细的脚'], '小鸭': ['扁扁的嘴巴', '翘翘的尾巴', '小小的脚掌', '白白的翅膀'],
             '小猪': ['圆圆的鼻子', '卷卷的尾巴', '短短的腿', '胖胖的身子']}
    return [f'{p}！' for ps in parts.values() for p in ps] + [f'看，亮起来的是{n}。' for n in parts]

def moon():  # moon/game.js: COUNT[n-1]+'！'
    return ['一只！', '两只！']

def radish():  # radish/game.js: cast, times, EAT
    names = ['老奶奶', '小狗', '小猫']
    out = [f'叫{n}来帮忙！' for n in names] + [f'{n}，快来呀！' for n in names]
    out += [f'{t}。' for t in ['一下', '两下', '三下']] + [f'{n}，吃一口！' for n in ['老爷爷'] + names]
    return out

def rainbow():  # rainbow/game.js: VEG (say, got), DISH, `有饭，有菜，有${…}。`
    out = ['红红的番茄，酸酸甜甜。', '橙色的胡萝卜，咔嚓咔嚓。', '黄黄的玉米，一粒一粒。', '绿绿的西兰花，像棵小树。', '紫紫的茄子，软软的。']
    out += [f'有{c}色啦！' for c in '红橙黄绿紫'] + [f'{x}来啦！' for x in ['米饭', '面条', '青菜', '南瓜']]
    return out + [f'有饭，有菜，有{x}。' for x in '鱼蛋'] + ['我饿啦。', '我没吃过这个。', '轮到你们啦。', '吃饱啦，谢谢你！', '下次见！']

def share():  # share/game.js: FRUITS, `${name}，给${WORD[who]}！`, `这是我的${name}。`, `这是你的${name}。`
    fruits = ['苹果', '香蕉', '草莓', '橘子', '葡萄', '桃子']
    return [f'{x}，给{w}！' for x in fruits for w in '我你'] + [f'这是{w}的{x}。' for x in fruits for w in '我你']

def sheep():  # sheep/game.js: shapes, num
    shapes = {'圆形': '圆圆的', '三角形': '三角形的', '方形': '方方的', '爱心': '爱心形的'}
    out = [f'是{w}洞。' for w in shapes.values()] + [f'看，亮起来的是{s}！' for s in shapes]
    out += [f'这是{s}。' for s in shapes] + [f'这是{s}，放一边。' for s in shapes] + [f'哪块是{s}的？' for s in shapes]
    out += [f'你点一只，我点一只，数到{n}！' for n in '一二三四五']
    return out

def sprout():  # sprout/game.js: crops
    return [f'伯伯种了{k}。' for k in ['向日葵', '胡萝卜', '玉米', '番茄']]

def tadpole():  # tadpole/game.js: friends, `游呀游！${name}，你是我妈妈吗？`
    return [f'{n}，你是我妈妈吗？' for n in ['鸭妈妈', '小鱼', '乌龟']]

def hide():  # hide/game.js: HIDES, SETS, seek(), peep(), visit(), send()
    out = ['小猫藏起来啦。', '小猫在哪儿？', '找到啦！', '到啦！', '帮帮小猫！']
    for p in ['窗帘后面', '桌子下面', '箱子里面']: out += [f'小猫在{p}。', f'{p}没有。']
    for p in ['桌子上面', '桌子下面', '箱子里面', '箱子外面']: out += [f'小猫要去{p}。', f'小猫在{p}。', f'这是{p}。']
    return out

def tidy():  # tidy/game.js: TOYS, HOMES, ask(), choose()
    toys = ['小汽车', '消防车', '公交车', '红积木', '黄积木', '蓝积木', '故事书', '图画书', '布小熊', '布小兔', '布小猫']
    out = [x for t in toys for x in (f'{t}要回家。', f'{t}的家在哪儿？', f'{t}回家啦！', f'{t}。')]
    out += [f'这是{k}的家。' for k in ['车子', '积木', '书', '娃娃']]
    return out + ['车子停在车库里。', '积木放在箱子里。', '书放在书架上。', '娃娃睡在小床上。']

def hug():  # hug/game.js: FRIENDS, meet(), feel(), comfort(), help()
    out = ['开心是笑眯眯的。', '谢谢乐心！']
    for n, w in [('小兔', '难过'), ('小熊', '生气'), ('小猫', '害怕')]:
        out += [f'{n}怎么了？', f'看看{n}的脸。', f'对，{n}{w}了。', f'我们怎么帮帮{n}？', f'我是{n}。']
    out += ['小兔的积木倒了。', '小熊的鞋子穿不上。', '外面打雷了，轰隆隆。', '小兔开心啦！', '小熊不生气啦！', '小猫不害怕啦！']
    return out + ['抱一抱小兔。', '我们一起搭积木。', '慢慢吹一口气，呼。', '帮小熊穿鞋子。', '抱一抱小猫。', '给小猫盖上小毯子。']

def slide():  # slide/game.js: CAST, ORD, whose(), pick(), ride(), join(), stand()
    names = ['小猪', '小鸭', '小熊', '小兔']
    out = ['大家排好队。', '谁排第一个？', '往前走一步。', '轮到谁啦？', '滑下来喽！', '后来的排后面。', '等一等，就轮到你。', '我也想玩！']
    for n in names:
        out += [f'{o}，{n}！' for o in ['第一个', '第二个', '第三个']]
        out += [f'我是{n}。', f'{n}排在后面，等一等。', f'{n}来了，它也想玩。', f'{n}排哪儿？', f'{n}先来的。', f'{n}排到后面啦！']
    return out

def say():  # say/game.js: TALES, PUFFS, tell(), addPig(), addMum()
    out = [f'乐心帮小猪说一说，{t}！' for t in ['太烫了', '帮帮我', '我自己来', '还想玩']]
    out += ['看看碗，冒着热气呢。', '看看盒子，关得紧紧的。', '看看鞋子，小猪想自己穿。', '看看球，小猪还没玩够。']
    return out + ['慢慢吹一口气，呼。', '再吹一口气，呼。', '再来一次，呼。', '我是小猪。', '我是猪妈妈。', '下次见！']

def main():
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lines.tsv')
    rows = {}
    for r in open(path, encoding='utf-8'):
        s, _, g = r.rstrip('\n').partition('\t')
        if s: rows[s] = set(filter(None, g.split(',')))
    added = 0
    for game in (soup, race, pony, ducks, fishing, guess, moon, radish, rainbow, share, sheep, sprout, tadpole, hide, tidy, hug, slide, say):
        for s in game():
            if s not in rows: rows[s] = set(); added += 1
            rows[s].add(game.__name__)
    with open(path, 'w', encoding='utf-8') as f:
        for s in sorted(rows): f.write(f"{s}\t{','.join(sorted(rows[s]))}\n")
    print(added, 'template sentences added ->', path)

if __name__ == '__main__':
    main()
