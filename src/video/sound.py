"""술껨 게임 영상용 소리. 실제 노래를 쓰지 않고 직접 만든 리듬과 효과음만 넣습니다.
쓰는 법: python3 sound.py <영상.mp4> <결과.mp4> <이벤트.json> [가락 이름: default|nunchi|bunny]   이벤트: [[초, "pop"|"up"|"whoosh"|"tick"|"stamp"|"card"|"ding"|"laugh"], ...]"""
import json, subprocess, sys, wave
import numpy as np
SR = 44100
def env(n, a=.005, r=.08):
    e = np.ones(n); na = min(n, max(1, int(a * SR))); nr = min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def tone(f, d, kind='sine', a=.005, r=.08, slide=0):
    n = int(d * SR); t = np.arange(n) / SR; fr = f * (2 ** (slide * t / d / 12)); ph = 2 * np.pi * np.cumsum(fr) / SR
    w = np.sin(ph) if kind == 'sine' else (2 / np.pi) * np.arcsin(np.sin(ph)) if kind == 'tri' else np.sign(np.sin(ph)) * .5
    return w * env(n, a, r)
def noise(d, a=.002, r=.05):
    n = int(d * SR); return np.random.RandomState(7).randn(n) * env(n, a, r)
def lowpass(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def put(buf, x, t, gain=1.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, len(buf) - i)]
    if len(x) == 0: return
    buf[i:i + len(x), 0] += x * gain * (1 - max(0, pan)); buf[i:i + len(x), 1] += x * gain * (1 + min(0, pan))
N = lambda semis: 261.63 * 2 ** (semis / 12)   # 가온 도 기준
# 게임마다 다른 가락. 모두 직접 지은 것이고 실제 노래를 쓰지 않습니다. 숫자는 으뜸음에서 반음 몇 칸인지입니다. 한 칸은 8분음표.
THEMES = {
    # 기본: 밝은 오음계
    'default': dict(bpm=112, root=0, lead='tri', lead_len=.22, lead_rel=.16, lead_gain=.16, swing=0, hop=0,
                    mel=[0, None, 4, 7, None, 9, 7, 4, 2, None, 4, 7, None, 4, 2, None, 0, None, 4, 7, 9, None, 12, 9, 7, None, 4, 2, None, 0, None, None],
                    bass=[0, None, None, None, 0, None, None, None, -5, None, None, None, -5, None, None, None, -3, None, None, None, -3, None, None, None, -5, None, None, None, -7, None, None, None],
                    bass_len=.85, kick=[0], clap=[2], hat=(.06, .10), block=[]),
    # 눈치게임: 살금살금 걷는 단조, 통통 끊기는 소리와 시계 같은 나무 소리
    'nunchi': dict(bpm=96, root=-3, lead='tri', lead_len=.11, lead_rel=.08, lead_gain=.20, swing=.16, hop=0,
                   mel=[0, None, None, 3, None, 5, None, None, 6, None, 5, 3, None, None, 0, None, 0, None, None, 3, None, 5, None, None, 7, None, 8, 7, None, None, 5, None,
                        12, None, None, 10, None, 8, None, None, 7, None, 5, 3, None, None, 2, None, 0, None, 2, 3, None, 5, None, 6, 7, None, None, None, 0, None, None, None],
                   bass=[0, None, 7, None, 0, None, 6, None, 0, None, 7, None, 5, None, 3, None, -4, None, 3, None, -4, None, 2, None, -5, None, 2, None, -5, None, -1, None],
                   bass_len=.28, kick=[], clap=[], hat=(.0, .05), block=[0, 2]),
    # 바니바니: 깡충깡충 뛰는 장조, 옥타브로 튀는 베이스와 위로 휘는 소리
    'bunny': dict(bpm=132, root=7, lead='square', lead_len=.13, lead_rel=.07, lead_gain=.10, swing=0, hop=2,
                  mel=[0, 4, 7, None, 12, None, 7, None, 9, None, 7, 4, 2, None, 4, None, 0, 4, 7, None, 12, None, 14, None, 16, None, 14, 12, 9, None, 7, None,
                       5, 9, 12, None, 9, None, 5, None, 4, 7, 12, None, 7, None, 4, None, 2, 5, 9, None, 7, None, 5, 2, 0, None, 12, None, 0, None, None, None],
                  bass=[0, 12, 0, 12, 0, 12, 0, 12, 5, 17, 5, 17, 0, 12, 0, 12, 5, 17, 5, 17, 0, 12, 0, 12, 7, 19, 7, 19, 0, 12, 7, 19],
                  bass_len=.30, kick=[0], clap=[2], hat=(.05, .09), block=[]),
    # 공공칠빵: 살금살금 다가가다 "빵" 하고 터지는 느낌. 손가락 튕기는 소리와 끊어 치는 베이스
    'zero-zero-seven': dict(bpm=108, root=2, lead='square', lead_len=.09, lead_rel=.06, lead_gain=.085, swing=.10, hop=0,
                            mel=[0, None, None, 7, None, 10, None, None, 9, None, 7, None, 5, None, None, None, 0, None, None, 7, None, 10, None, 12, None, None, 10, None, 9, 7, None, None,
                                 3, None, None, 10, None, 12, None, None, 14, None, 12, None, 10, None, None, None, 9, None, 7, None, 5, None, 3, None, 0, None, None, None, 12, None, None, None],
                            bass=[0, None, 0, 10, None, 0, None, 7, 0, None, 0, 10, None, 5, 7, None, -2, None, -2, 8, None, -2, None, 5, 0, None, 0, 10, None, 7, 5, None],
                            bass_len=.26, kick=[0], clap=[], hat=(.0, .06), block=[2]),
    # 두부 게임: "으쌰 으쌰" 하고 다 같이 힘쓰는 느낌. 박마다 쿵, 통통 튀는 나무 소리 가락
    'tofu': dict(bpm=116, root=5, lead='tri', lead_len=.12, lead_rel=.10, lead_gain=.19, swing=0, hop=1,
                 mel=[0, None, 0, None, 4, None, 2, None, 0, None, 0, None, 7, None, 4, None, 5, None, 5, None, 9, None, 7, None, 4, None, 2, None, 0, None, None, None,
                      7, None, 7, None, 9, None, 7, None, 4, None, 4, None, 7, None, 4, None, 2, None, 2, None, 5, None, 4, None, 2, None, 0, None, 0, None, None, None],
                 bass=[0, None, None, None, 0, None, 7, None, 0, None, None, None, 0, None, 7, None, 5, None, None, None, 5, None, 0, None, 7, None, None, None, 0, None, None, None],
                 bass_len=.4, kick=[0, 2], clap=[], hat=(.0, .0), block=[1, 3]),
}
def music(buf, dur, theme='default'):
    th = THEMES[theme]; beat = 60 / th['bpm']; step = beat / 2; steps = int(dur / step); root = th['root']
    kick = tone(120, .16, 'sine', .001, .1, slide=-24)
    hat = lowpass(noise(.03), .9) - lowpass(noise(.03), .3)
    clap = lowpass(noise(.09, .001, .07), .5)
    block = tone(880, .05, 'sine', .001, .04) + tone(1320, .05, 'sine', .001, .03) * .5
    for s in range(steps):
        t = s * step + (th['swing'] * step if s % 2 else 0)
        if t > dur - .6: break
        q = s % 4
        if q in th['kick']: put(buf, kick, t, .55)
        if q in th['clap']: put(buf, clap, t, .22)
        if q in th['block']: put(buf, block, t, .16 if q == 0 else .09, pan=.3 if q else -.3)
        g = th['hat'][1 if s % 2 else 0]
        if g: put(buf, hat, t, g)
        m = th['mel'][s % len(th['mel'])]
        if m is not None and s >= 4:
            x = tone(N(root + m + 12), th['lead_len'] + th['lead_rel'], th['lead'], .004, th['lead_rel'], slide=0)
            if th['hop']:   # 음 앞에 짧게 아래에서 올라오는 꾸밈
                x = np.concatenate([tone(N(root + m + 12 - th['hop']), .035, th['lead'], .003, .01, slide=th['hop']), x])
            put(buf, x, t, th['lead_gain'], pan=.25 if s % 2 else -.25)
        b = th['bass'][s % len(th['bass'])]
        if b is not None: put(buf, tone(N(root + b - 24), beat * th['bass_len'] * 2, 'tri' if th['bass_len'] < .5 else 'sine', .006, min(.2, beat * th['bass_len'])), t, .30)
def sfx(kind):
    if kind == 'pop': return tone(620, .09, 'sine', .002, .06, slide=10) * .8
    if kind == 'up': return np.concatenate([tone(N(7), .08, 'tri'), tone(N(12), .12, 'tri')]) * .7
    if kind == 'whoosh':
        x = noise(.45, .15, .25); return (lowpass(x, .25) - lowpass(x, .04)) * 1.6
    if kind == 'tick': return np.concatenate([tone(N(19), .05, 'tri', .002, .03), np.zeros(int(.07 * SR)), tone(N(19), .05, 'tri', .002, .03)]) * .7
    if kind == 'stamp': return (tone(90, .22, 'sine', .001, .18, slide=-18) + lowpass(noise(.22, .001, .2), .4) * .6) * 1.0
    if kind == 'card': x = noise(.2, .05, .12); return (x - lowpass(x, .3)) * .35
    if kind == 'ding': return (tone(N(24), .7, 'sine', .002, .6) + tone(N(31), .7, 'sine', .002, .6) * .5) * .5
    if kind == 'laugh': return np.concatenate([tone(N(12 + k), .07, 'tri', .003, .04) for k in (4, 2, 4, 2, 0)]) * .5
    if kind == 'oops': return np.concatenate([tone(N(4), .16, 'tri', .005, .08), tone(N(-1), .3, 'tri', .005, .22, slide=-3)]) * .7
    raise ValueError(kind)
def build(events, dur=20.0, theme='default'):
    buf = np.zeros((int(dur * SR), 2)); music(buf, dur, theme)
    for t, kind in events: put(buf, sfx(kind), t, .5)
    n = int(.8 * SR); buf[-n:] *= np.linspace(1, 0, n)[:, None]; buf[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))[:, None]
    peak = np.abs(buf).max(); buf = np.tanh(buf / peak * 1.15) * .7
    return buf
if __name__ == '__main__':
    src, out, ev = sys.argv[1:4]; events = json.load(open(ev)); theme = sys.argv[4] if len(sys.argv) > 4 else 'default'
    buf = build(events, theme=theme); wav = out + '.wav'
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype('<i2').tobytes())
    tmp = out + '.tmp.mp4'
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', tmp])
    import os; os.replace(tmp, out); os.remove(wav); print('ok', out)
