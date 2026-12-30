/* 술껨 설정: 화면, 소리와 진동, 이 휴대폰에 저장된 것 지우기, 앱 정보. 모두 이 기기 안에서만 처리합니다. */
(function () {
  'use strict';
  const root = document.getElementById('settings'), SUL = window.SUL, D = window.SULGAME; if (!root || !SUL || !D) return;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const list = k => { try { const v = JSON.parse(get(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const keys = test => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (test(k)) out.push(k); } } catch (e) { /* 무시 */ } return out; };
  const drop = ks => { try { ks.forEach(k => localStorage.removeItem(k)); } catch (e) { /* 무시 */ } };
  const mine = k => k.indexOf('sulgame-') === 0 || k.indexOf('sulkkem-') === 0;
  const videos = async () => { try { if (!window.caches) return 0; const c = await caches.open('sulvideo-v1'); return (await c.keys()).length; } catch (e) { return 0; } };
  // 켜고 끄는 설정: 값이 '0'이면 끔, 없으면 켬
  const FLAGS = { sfx: 'sulgame-sfx', vib: 'sulgame-vib', awake: 'sulgame-awake', tap: 'sulgame-tap' };
  function paintFlags() {
    Object.keys(FLAGS).forEach(f => { const b = root.querySelector('[data-flag="' + f + '"]'); if (b) { const on = get(FLAGS[f]) !== '0'; b.setAttribute('aria-checked', on); b.querySelector('i').textContent = on ? '켬' : '끔'; } });
    const big = root.querySelector('[data-flag="big"]'); if (big) { const on = get('sulkkem-big') === '1'; big.setAttribute('aria-checked', on); big.querySelector('i').textContent = on ? '켬' : '끔'; }
  }
  const DATA = {
    names: { keys: () => ['sulgame-names', 'sulgame-tools-n'], count: () => (get('sulgame-names') || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean).length, unit: '명' },
    fav: { keys: () => ['sulgame-fav'], count: () => list('sulgame-fav').length, unit: '개' },
    sets: { keys: () => ['sulgame-sets', 'sulkkem-set'], count: () => list('sulgame-sets').length + (list('sulkkem-set').length ? 1 : 0), unit: '개' },
    cards: { keys: () => ['sulgame-mycards'], count: () => list('sulgame-mycards').length, unit: '장' },
    stamps: { keys: () => ['sulgame-stamps'], count: () => Object.keys(SUL.stamps()).length, unit: '개' },
    recent: { keys: () => ['sulgame-recent'], count: () => list('sulgame-recent').length, unit: '개' },
    rules: { keys: () => keys(k => k === 'sulgame-board' || k === 'sulgame-envelopes' || k === 'sulgame-room' || k === 'sulgame-mode' || k.indexOf('sulgame-rule-') === 0 || k.indexOf('sulgame-pack-') === 0), count: () => DATA.rules.keys().length, unit: '건' }
  };
  async function paintData() {
    Object.keys(DATA).forEach(k => { const el = root.querySelector('[data-count="' + k + '"]'), n = DATA[k].count(); if (el) el.textContent = n ? n + DATA[k].unit : '없음'; const b = root.querySelector('[data-clear="' + k + '"]'); if (b) b.disabled = !n; });
    const n = await videos(), el = root.querySelector('[data-count="video"]'), b = root.querySelector('[data-clear="video"]'); if (el) el.textContent = n ? n + '편' : '없음'; if (b) b.disabled = !n;
  }
  const done = msg => { try { sessionStorage.setItem('sulgame-settings-msg', msg); } catch (e) { /* 무시 */ } location.reload(); };
  root.addEventListener('click', async e => {
    const f = e.target.closest('[data-flag]');
    if (f) {
      const k = f.dataset.flag;
      if (k === 'big') { const b = document.getElementById('big'); if (b) b.click(); }
      else { const on = get(FLAGS[k]) !== '0'; try { localStorage.setItem(FLAGS[k], on ? '0' : '1'); } catch (err) { SUL.toast('설정을 저장하지 못했어요.'); } if (k === 'vib' && on === false && navigator.vibrate) navigator.vibrate(80); }
      paintFlags(); SUL.track('setting_change', { name: k }); return;
    }
    const c = e.target.closest('[data-clear]');
    if (c) {
      const k = c.dataset.clear, name = c.dataset.name;
      if (!window.confirm(name + '을(를) 이 휴대폰에서 지울까요? 되돌릴 수 없어요.')) return;
      if (k === 'video') { try { await caches.delete('sulvideo-v1'); } catch (err) { /* 무시 */ } } else drop(DATA[k].keys());
      done(name + ' 지웠어요.'); return;
    }
    if (e.target.closest('#clear-all')) {
      if (!window.confirm('이름, 찜, 세트, 도장, 내려받은 영상까지 이 휴대폰에 저장된 술껨 기록을 모두 지울까요? 되돌릴 수 없어요.')) return;
      drop(keys(mine)); try { sessionStorage.clear(); } catch (err) { /* 무시 */ } try { if (window.caches) await caches.delete('sulvideo-v1'); } catch (err) { /* 무시 */ }
      done('저장된 기록을 모두 지웠어요.'); return;
    }
    if (e.target.closest('#app-refresh')) {
      const b = e.target.closest('#app-refresh'); b.disabled = true; b.textContent = '확인하는 중';
      try { if (navigator.serviceWorker) { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } } catch (err) { /* 인터넷이 없으면 그대로 */ }
      done('최신 화면으로 새로 고쳤어요.');
    }
  });
  const ver = document.getElementById('app-ver'); if (ver) ver.textContent = document.documentElement.dataset.build || '-';
  const way = document.getElementById('app-way'); if (way) way.textContent = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? '앱으로 설치해서 쓰는 중' : '브라우저로 쓰는 중';
  // 방문 통계 코드가 이 화면에 붙어 있는지 보여 줍니다 (개인을 알아보는 정보는 모으지 않아요)
  const stats = document.getElementById('app-stats');
  if (stats) setTimeout(() => { stats.textContent = document.querySelector('script[src*="cloudflareinsights"]') || window.__cfBeacon ? '켜져 있어요. 누가 방문했는지는 알 수 없고 방문 수만 세요.' : '꺼져 있어요'; }, 1800);
  paintFlags(); paintData();
  try { const m = sessionStorage.getItem('sulgame-settings-msg'); if (m) { sessionStorage.removeItem('sulgame-settings-msg'); SUL.toast(m); } } catch (e) { /* 무시 */ }
})();
