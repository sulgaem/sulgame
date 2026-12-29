/* 술껨 영상 피드: 게임 영상을 위아래로 넘겨 봅니다. 보이는 영상만 재생하고, 앞뒤 한 편만 미리 받습니다. */
(function () {
  'use strict';
  const feed = document.getElementById('shorts'), D = window.SULGAME, SUL = window.SUL;
  if (!feed || !D || !SUL) return;
  const q = new URLSearchParams(location.search), first = q.get('g');
  let list = D.GAMES.filter(g => g.video);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = list[i]; list[i] = list[j]; list[j] = t; }
  const head = list.find(g => g.id === first); if (head) list = [head].concat(list.filter(g => g !== head));
  let sound = false; try { sound = sessionStorage.getItem('sulgame-sound') === '1'; } catch (e) { /* 무시 */ }
  const ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 C5 15.5 3 12 3 8.8 C3 6 5.1 4 7.7 4 C9.5 4 11 4.9 12 6.4 C13 4.9 14.5 4 16.3 4 C18.9 4 21 6 21 8.8 C21 12 19 15.5 12 20.5 Z"/></svg>',
    add: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 H17 V20 L12 16 L7 20 Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15 V4 M7.5 8.5 L12 4 L16.5 8.5 M5 13 V19 H19 V13"/></svg>',
    on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z M16.5 9 Q19 12 16.5 15 M18.8 6.5 Q23 12 18.8 17.5"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z M17 9.5 L22 14.5 M22 9.5 L17 14.5"/></svg>'
  };
  const poster = g => g.video.replace(/\.mp4.*$/, '.jpg');
  feed.innerHTML = list.map((g, i) => '<section class="short" data-i="' + i + '" data-id="' + g.id + '"><div class="frame">'
    + '<video playsinline loop muted preload="none" poster="' + poster(g) + '" aria-label="' + g.name + ' 영상"></video>'
    + '<div class="s-top"><button type="button" class="s-sound" data-s="sound" aria-label="소리 켜기"></button><a class="s-rule" href="/game/' + g.id + '/">' + g.name + ' 규칙 보기</a></div>'
    + '<div class="s-act"><button type="button" data-s="fav" aria-label="' + g.name + ' 찜하기" aria-pressed="false">' + ICON.heart + '</button>'
    + '<button type="button" data-s="add" aria-label="' + g.name + ' 세트에 담기" aria-pressed="false">' + ICON.add + '</button>'
    + '<button type="button" data-s="share" aria-label="' + g.name + ' 공유하기">' + ICON.share + '</button></div>'
    + '<button type="button" class="s-play" data-s="play" aria-label="재생하거나 멈추기"></button>'
    + (i === 0 ? '<p class="s-hint" id="s-hint">위로 밀면 다음 게임</p>' : '') + '</div></section>').join('');
  const items = Array.from(feed.children), vids = items.map(x => x.querySelector('video'));
  function paint() {
    items.forEach((el, i) => {
      const g = list[i];
      el.querySelector('[data-s="fav"]').setAttribute('aria-pressed', SUL.hasFav(g.id));
      el.querySelector('[data-s="add"]').setAttribute('aria-pressed', SUL.hasSet(g.id));
      const sb = el.querySelector('.s-sound'); sb.innerHTML = sound ? ICON.on : ICON.off; sb.setAttribute('aria-label', sound ? '소리 끄기' : '소리 켜기');
    });
    vids.forEach(v => { v.muted = !sound; });
  }
  let cur = -1;
  function show(i) {
    if (i === cur) return; cur = i; SUL.track('shorts_view', { game: list[i].id, position: i + 1 });
    vids.forEach((v, k) => {
      if (Math.abs(k - i) <= 1) { if (!v.getAttribute('src')) { v.preload = k === i ? 'auto' : 'metadata'; v.src = list[k].video; } }
      if (k === i) { v.muted = !sound; const p = v.play(); if (p && p.catch) p.catch(() => {}); items[k].classList.remove('paused'); }
      else { v.pause(); if (v.readyState) try { v.currentTime = 0; } catch (e) { /* 무시 */ } }
    });
    if (i > 0) { const h = document.getElementById('s-hint'); if (h) h.remove(); }
  }
  const io = new IntersectionObserver(es => { es.forEach(en => { if (en.isIntersecting && en.intersectionRatio > .6) show(+en.target.dataset.i); }); }, { root: feed, threshold: [.6] });
  items.forEach(el => io.observe(el));
  const go = d => { const k = Math.max(0, Math.min(items.length - 1, cur + d)); items[k].scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  document.addEventListener('click', e => {
    if (e.target.closest('#s-next')) { go(1); return; }
    if (e.target.closest('#s-prev')) { go(-1); return; }
    const b = e.target.closest('[data-s]'); if (!b) return;
    const el = b.closest('.short'), g = list[+el.dataset.i], v = el.querySelector('video'), a = b.dataset.s;
    if (a === 'sound') { sound = !sound; try { sessionStorage.setItem('sulgame-sound', sound ? '1' : '0'); } catch (err) { /* 무시 */ } paint(); if (sound && v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }
    else if (a === 'fav') { SUL.toggleFav(g.id); paint(); }
    else if (a === 'add') { SUL.toggleSet(g.id); paint(); SUL.toast(SUL.hasSet(g.id) ? '세트에 담았어요.' : '세트에서 뺐어요.'); }
    else if (a === 'share') {
      const data = { title: g.name + ' · 술껨', text: g.name + ' - ' + g.one, url: 'https://sulgame.com/shorts/?g=' + g.id };
      if (navigator.share) navigator.share(data).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(data.text + '\n' + data.url).then(() => SUL.toast('주소를 복사했어요.'), () => SUL.toast('복사하지 못했어요. 주소창의 주소를 복사해 주세요.'));
    }
    else if (a === 'play') { if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); el.classList.remove('paused'); } else { v.pause(); el.classList.add('paused'); } }
  });
  feed.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(1); } else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); } });
  document.addEventListener('visibilitychange', () => { const v = vids[cur]; if (!v) return; if (document.hidden) v.pause(); else if (!items[cur].classList.contains('paused')) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } });
  paint(); show(0);
})();
