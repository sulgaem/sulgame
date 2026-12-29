"""게임마다 다른 가락을 짓는다. 실제 노래를 쓰지 않고, 게임 이름을 씨앗 삼아 음계 안에서 새로 만든다.
종류(박자, 눈치, 손, 표정, 단어, 퀴즈, 토크, 역할)에 따라 빠르기와 음계, 악기 느낌이 달라진다."""
import hashlib, random
SCALES = {'penta': [0, 2, 4, 7, 9], 'major': [0, 2, 4, 5, 7, 9, 11], 'mpenta': [0, 3, 5, 7, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10], 'mixo': [0, 2, 4, 5, 7, 9, 10]}
FEEL = {  # 빠르기 범위, 음계, 소리, 음 길이, 리듬 밀도, 북(쿵/짝/나무/하이햇), 꾸밈, 스윙
    'rhythm': dict(bpm=(122, 136), scale=['penta', 'major'], lead=['square', 'tri'], ln=(.10, .14), dens=.62, kick=[[0], [0, 2]], clap=[[2]], block=[[]], hat=[(.05, .09), (.06, .10)], hop=[0, 2], swing=[0]),
    'number': dict(bpm=(98, 110), scale=['dorian', 'mpenta'], lead=['tri'], ln=(.10, .13), dens=.45, kick=[[], [0]], clap=[[]], block=[[0, 2], [2]], hat=[(0, .05), (0, .06)], hop=[0], swing=[.12, .16]),
    'hand': dict(bpm=(110, 122), scale=['major', 'mixo'], lead=['tri', 'square'], ln=(.11, .14), dens=.5, kick=[[0, 2]], clap=[[]], block=[[1, 3], [3]], hat=[(0, 0), (0, .05)], hop=[1, 0], swing=[0]),
    'face': dict(bpm=(104, 116), scale=['major', 'penta'], lead=['tri'], ln=(.12, .16), dens=.5, kick=[[0]], clap=[[2], []], block=[[], [3]], hat=[(.04, .07)], hop=[2, 1], swing=[.08, 0]),
    'word': dict(bpm=(114, 126), scale=['penta', 'mixo'], lead=['tri', 'square'], ln=(.10, .13), dens=.56, kick=[[0]], clap=[[2]], block=[[], [1]], hat=[(.05, .08), (0, .07)], hop=[0, 1], swing=[0]),
    'quiz': dict(bpm=(106, 118), scale=['mixo', 'major'], lead=['square'], ln=(.09, .12), dens=.5, kick=[[0]], clap=[[2]], block=[[3], []], hat=[(.03, .07)], hop=[0], swing=[.10, 0]),
    'talk': dict(bpm=(88, 100), scale=['major', 'penta'], lead=['sine', 'tri'], ln=(.20, .28), dens=.4, kick=[[0], []], clap=[[]], block=[[2], []], hat=[(0, .04), (.03, .05)], hop=[0], swing=[.14, .10]),
    'secret': dict(bpm=(92, 104), scale=['mpenta', 'dorian'], lead=['tri', 'square'], ln=(.09, .12), dens=.42, kick=[[0], []], clap=[[]], block=[[2], [0, 2]], hat=[(0, .05)], hop=[0], swing=[.16, .12]),
}
PROG = {'maj': [[0, 7, 9, 5], [0, 5, 7, 0], [0, 9, 5, 7], [0, 4, 5, 7]], 'min': [[0, 8, 3, 10], [0, 5, 0, 7], [0, 10, 8, 7], [0, 3, 5, 7]]}
def make(gid, kind):
    rnd = random.Random(int(hashlib.sha1(gid.encode()).hexdigest()[:12], 16)); F = FEEL[kind]
    pick = lambda xs: xs[rnd.randrange(len(xs))]
    sname = pick(F['scale']); sc = SCALES[sname]; minor = sname in ('mpenta', 'dorian')
    ladder = [o * 12 + s for o in (0, 1) for s in sc] + [24]   # 두 옥타브
    def rhythm():   # 8칸짜리 리듬. 첫 칸은 꼭 울린다
        r = [1] + [1 if rnd.random() < F['dens'] else 0 for _ in range(7)]
        if sum(r) < 3: r[4] = 1; r[6] = 1
        return r
    def phrase(start, rh, end=None):
        i = start; out = []
        for n, on in enumerate(rh):
            if on:
                i = max(0, min(len(ladder) - 1, i + rnd.choice([-2, -1, -1, 0, 1, 1, 2])))
                out.append(ladder[i])
            else: out.append(None)
        if end is not None:   # 끝 음을 정해 준다
            last = max(k for k, v in enumerate(out) if v is not None); out[last] = end
        return out, i
    r1, r2, r3 = rhythm(), rhythm(), rhythm()
    start = rnd.randrange(0, len(sc))
    a1, i = phrase(start, r1); a2, i = phrase(i, r2)
    b1, j = phrase(min(len(ladder) - 3, start + len(sc) - 1), r3); b2, j = phrase(j, r1, end=ladder[len(sc) - 2 if not minor else 2])
    a3, _ = phrase(i, r2, end=12 if rnd.random() < .5 else 0)
    mel = a1 + a2 + a1 + a3 + b1 + b2 + a1 + a3
    mel[-1] = None; mel[-2] = None
    prog = pick(PROG['min' if minor else 'maj']); style = rnd.randrange(3); bass = []
    for ch in prog:
        if style == 0: bass += [ch, None, None, None, ch, None, None, None]
        elif style == 1: bass += [ch, None, ch + 12, None, ch, None, ch + 7, None]
        else: bass += [ch, None, None, ch + 7, None, ch, None, None]
    lead = pick(F['lead']); ln = rnd.uniform(*F['ln'])
    return dict(bpm=rnd.randint(*F['bpm']), root=rnd.randrange(-4, 8), lead=lead, lead_len=ln, lead_rel=ln * .7,
                lead_gain={'square': .09, 'tri': .18, 'sine': .2}[lead], swing=pick(F['swing']), hop=pick(F['hop']), mel=mel, bass=bass,
                bass_len=rnd.choice([.28, .4, .85]) if style != 1 else .3, kick=pick(F['kick']), clap=pick(F['clap']), hat=pick(F['hat']), block=pick(F['block']))
