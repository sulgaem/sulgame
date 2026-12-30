/* 술껨 결과 카드: 걸린 횟수판에 적어 둔 이름과 횟수로 단톡방에 올릴 그림 한 장을 이 휴대폰에서 그립니다.
   아무것도 서버로 보내지 않습니다. 진행 모드의 결과 카드와 같은 모양입니다. */
(function () {
  'use strict';
  const holder = document.getElementById('r-shot'), D = window.SULGAME, SUL = window.SUL;
  if (!holder || !D || !SUL) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAMEFONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans CJK KR",sans-serif';
  const img = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const PAL = ['dog', 'bunny', 'bear', 'cat', 'moon'][Math.floor(Math.random() * 5)];
  function fit(c, text, max, size, font) { do { c.font = font.replace('%', size); size -= 4; } while (c.measureText(text).width > max && size > 28); }

  // 횟수판: 이름을 안 적은 자리는 "1번"처럼 번호로 부릅니다. 한 번도 안 걸린 사람은 순위에서 뺍니다.
  function readBoard() {
    let b = null; try { b = JSON.parse(localStorage.getItem('sulgame-board') || 'null'); } catch (e) { b = null; }
    if (!b || !(b.n >= 2 && b.n <= 12)) return [];
    return Array.from({ length: b.n }, (_, i) => ({ name: String((b.names || [])[i] || '').trim().slice(0, 8) || (i + 1) + '번 자리', n: Math.max(0, +(b.counts || [])[i] || 0) }))
      .filter(x => x.n > 0).sort((x, y) => y.n - x.n);
  }
  // 오늘 한 게임: 지난 18시간 안에 도장을 찍은 게임, 없으면 방금 본 게임.
  function readGames() {
    const name = id => { const g = D.GAMES.find(x => x.id === id); return g ? g.name : ''; };
    const m = SUL.stamps(), since = Date.now() - 18 * 3600 * 1000;
    let ids = Object.keys(m).filter(id => m[id] >= since).sort((a, b) => m[a] - m[b]);
    if (!ids.length) { try { ids = JSON.parse(localStorage.getItem('sulgame-recent') || '[]').slice(0, 4).reverse(); } catch (e) { ids = []; } }
    return ids.map(name).filter(Boolean).slice(0, 8);
  }

  let shot = null, seq = 0, summary = '';
  async function paint() {
    const my = ++seq, rank = readBoard(), games = readGames();
    const empty = document.getElementById('r-empty'); if (empty) empty.hidden = rank.length > 0;
    if (!rank.length) { holder.innerHTML = ''; summary = ''; return; }
    try { await Promise.all([document.fonts.load('400 80px "Black Han Sans"', '오늘의 공동 벌칙왕 번 걸렸어요 위'), document.fonts.load('400 60px "Jua"', '술껨')]); } catch (e) { /* 기본 글꼴로 그립니다 */ }
    const pal = await img('/assets/friends/' + PAL + '.webp'); if (my !== seq) return;
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'), D2 = '400 %px "Black Han Sans",' + NAMEFONT, N2 = '700 %px ' + NAMEFONT;
    c.fillStyle = '#1E5A43'; c.fillRect(0, 0, 1080, 1350);
    c.fillStyle = '#FFFDF8'; c.beginPath(); if (c.roundRect) c.roundRect(60, 190, 960, 960, 44); else c.rect(60, 190, 960, 960); c.fill();
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '400 74px "Jua",' + NAMEFONT; c.fillText('술껨', 70, 130);
    const d = new Date(), day = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    c.textAlign = 'right'; c.fillStyle = '#CFE0D6'; c.font = '600 36px ' + NAMEFONT; c.fillText(day, 1010, 126);
    c.textAlign = 'center';
    // 가장 많이 걸린 사람이 여럿이면 같이 올립니다(세 명까지).
    const tops = rank.filter(x => x.n === rank[0].n).slice(0, 3), rest = rank.slice(tops.length, tops.length + 3);
    const title = tops.length > 1 ? '오늘의 공동 벌칙왕' : '오늘의 벌칙왕', big = tops.map(x => x.name).join(' · '), sub = rank[0].n + '번 걸렸어요';
    c.fillStyle = '#D62A2A'; c.font = D2.replace('%', 70); c.fillText(title, 540, 310);
    c.fillStyle = '#16211B'; fit(c, big, 840, 190, '800 %px ' + NAMEFONT); c.fillText(big, 540, 520);
    c.fillStyle = '#1E5A43'; c.font = D2.replace('%', 62); c.fillText(sub, 540, 620);
    c.strokeStyle = '#D8DED6'; c.lineWidth = 3; c.beginPath(); c.moveTo(130, 680); c.lineTo(950, 680); c.stroke();
    let y = 760;
    rest.forEach((r, i) => {
      const label = (tops.length + i + 1) + '위  ' + r.name;
      c.textAlign = 'left'; c.fillStyle = '#16211B'; fit(c, label, 600, 50, N2); c.fillText(label, 130, y);
      c.textAlign = 'right'; c.fillStyle = '#D62A2A'; c.font = D2.replace('%', 50); c.fillText(r.n + '번', 950, y);
      y += 78;
    });
    if (games.length) {
      const list = games.join(', '); c.textAlign = 'left'; c.fillStyle = '#56665C'; c.font = '600 32px ' + NAMEFONT; c.fillText('오늘 한 게임', 130, 1050);
      c.fillStyle = '#16211B'; fit(c, list, pal ? 600 : 820, 40, N2); c.fillText(list, 130, 1102);
    }
    if (pal) { const h = 250, w = h * pal.width / pal.height; c.drawImage(pal, 1000 - w, 1040, w, h); }
    c.textAlign = 'center'; c.fillStyle = '#F2B826'; c.font = D2.replace('%', 54); c.fillText('sulgame.com', 540, 1262);
    const blob = await new Promise(res => cv.toBlob(res, 'image/png')); if (!blob || my !== seq) return;
    if (shot) URL.revokeObjectURL(shot.url); shot = { blob: blob, url: URL.createObjectURL(blob) };
    summary = '[술껨] 오늘의 결과\n' + rank.map(x => x.name + ' ' + x.n + '번').join('\n') + (games.length ? '\n오늘 한 게임: ' + games.join(', ') : '') + '\nhttps://sulgame.com/';
    let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [new File([blob], 'sulkkem-result.png', { type: 'image/png' })] })); } catch (e) { can = false; }
    holder.innerHTML = '<img src="' + shot.url + '" width="1080" height="1350" alt="오늘의 결과 카드. ' + esc(title) + ' ' + esc(big) + ', ' + esc(sub) + '"><div class="actions">'
      + (can ? '<button class="btn" type="button" data-r="share">결과 카드 공유</button>' : '') + '<a class="btn' + (can ? ' line' : '') + '" href="' + shot.url + '" download="sulkkem-result.png">사진으로 저장</a>'
      + '<button class="btn line" type="button" data-r="copy">결과 글로 복사</button></div>';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-r]');
    if (t && t.dataset.r === 'share' && shot) { SUL.track('result_share', {}); navigator.share({ files: [new File([shot.blob], 'sulkkem-result.png', { type: 'image/png' })], text: '[술껨] 오늘의 결과 https://sulgame.com/' }).catch(() => {}); }
    else if (t && t.dataset.r === 'copy' && summary) SUL.copy(summary, t, '복사했어요. 단톡방에 붙여 넣으세요');
  });
  // 횟수판을 고치면 카드도 다시 그립니다. 횟수판이 다시 그려지면 눌린 버튼이 화면에서 빠지므로, 먼저 어디를 눌렀는지 봐 둡니다.
  document.addEventListener('click', e => { if (e.target.closest('#board')) setTimeout(paint, 0); }, true);
  let typing = 0;
  document.addEventListener('input', e => { if (e.target.closest && e.target.closest('#board')) { clearTimeout(typing); typing = setTimeout(paint, 350); } });
  paint();
})();
