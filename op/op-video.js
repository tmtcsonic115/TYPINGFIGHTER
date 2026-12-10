// 中英快打 OP：直接播放最終版開頭動畫影片（op/op.mp4）
// 播完或按任意鍵跳過 → 淡出到遊戲的開始畫面；開始畫面閒置 attractSeconds 秒會自動重播。
(() => {
  'use strict';
  window.OP_CONFIG = { attractSeconds: 30 };   // 開始畫面閒置幾秒重播 OP（0 = 不重播）

  const layer = document.getElementById('opLayer');
  const v = document.getElementById('opVideo');
  const gate = document.getElementById('opGate');
  let state = 'play';

  function show() { layer.style.transition = 'none'; layer.style.opacity = '1'; layer.style.display = ''; }
  function start() {
    state = 'play'; gate.style.display = 'none';
    v.currentTime = 0; v.muted = false; v.volume = 1;
    v.play().catch(() => { state = 'gate'; gate.style.display = 'flex'; });   // 瀏覽器擋有聲自動播放：等按一下
  }
  function handOff() {
    if (state === 'done') return;
    state = 'done';
    const v0 = v.volume, t0 = performance.now();
    const fade = () => { const k = (performance.now() - t0) / 700; v.volume = Math.max(0, v0 * (1 - k)); if (k < 1) requestAnimationFrame(fade); else v.pause(); };
    if (!v.paused) fade();
    layer.style.transition = 'opacity .7s'; layer.style.opacity = '0';
    setTimeout(() => { if (state === 'done') layer.style.display = 'none'; }, 750);
    window.dispatchEvent(new CustomEvent('op-done'));
  }
  function restart() { show(); start(); }

  v.addEventListener('ended', handOff);
  function onInput(e) {
    if (state === 'done') return;
    e.stopImmediatePropagation();
    if (e.type === 'keydown' && (e.key === ' ' || e.key.startsWith('Arrow'))) e.preventDefault();
    if (state === 'gate') { gate.style.display = 'none'; state = 'play'; v.play().catch(() => {}); return; }
    handOff();   // 播放中按任意鍵或點一下 → 跳過
  }
  window.addEventListener('keydown', onInput, true);
  layer.addEventListener('click', onInput);

  window.OP = { restart, handOff, skip: handOff, get state() { return state; }, video: v };
  start();
})();
