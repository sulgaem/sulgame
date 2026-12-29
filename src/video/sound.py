"""술껨 게임 영상용 소리. 실제 노래를 쓰지 않고 직접 만든 리듬과 효과음만 넣습니다.
쓰는 법: python3 sound.py <영상.mp4> <결과.mp4> <이벤트.json>   이벤트: [[초, "pop"|"up"|"whoosh"|"tick"|"stamp"|"card"|"ding"|"laugh"], ...]"""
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
def music(buf, dur, bpm=112):
    beat = 60 / bpm; steps = int(dur / (beat / 2))
    kick = tone(120, .16, 'sine', .001, .1, slide=-24) * 1.0
    hat = lowpass(noise(.03), .9) - lowpass(noise(.03), .3)
    clap = lowpass(noise(.09, .001, .07), .5)
    # 직접 지은 여덟 마디 가락(오음계)과 베이스
    mel = [0, None, 4, 7, None, 9, 7, 4, 2, None, 4, 7, None, 4, 2, None, 0, None, 4, 7, 9, None, 12, 9, 7, None, 4, 2, None, 0, None, None]
    bass = [0, 0, -5, -5, -3, -3, -5, -7]
    for s in range(steps):
        t = s * beat / 2
        if t > dur - .6: break
        if s % 4 == 0: put(buf, kick, t, .55)
        if s % 4 == 2: put(buf, clap, t, .22)
        put(buf, hat, t, .10 if s % 2 else .06)
        m = mel[s % len(mel)]
        if m is not None and t > 2 * beat: put(buf, tone(N(m + 12), .22, 'tri', .004, .16), t, .16, pan=.25 if s % 2 else -.25)
        if s % 4 == 0: put(buf, tone(N(bass[(s // 4) % len(bass)] - 24), beat * 1.6, 'sine', .01, .2), t, .30)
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
def build(events, dur=20.0):
    buf = np.zeros((int(dur * SR), 2)); music(buf, dur)
    for t, kind in events: put(buf, sfx(kind), t, .5)
    n = int(.8 * SR); buf[-n:] *= np.linspace(1, 0, n)[:, None]; buf[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))[:, None]
    peak = np.abs(buf).max(); buf = np.tanh(buf / peak * 1.15) * .7
    return buf
if __name__ == '__main__':
    src, out, ev = sys.argv[1:4]; events = json.load(open(ev))
    buf = build(events); wav = out + '.wav'
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype('<i2').tobytes())
    tmp = out + '.tmp.mp4'
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', tmp])
    import os; os.replace(tmp, out); os.remove(wav); print('ok', out)
