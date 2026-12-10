/* ════════════════════════════════════════════════════════════
   中英快打 挑戰模式 → 📄 文本模式   text.js
   ・文本來源：dlc 資料夾的 .txt 檔、擴充包 DLC({texts:[{title,text}]})、管理者後台「📄 文本」貼上
   ・整篇顯示在畫面上，一段一段跟著打（打到哪裡標到哪裡）；限時 1／3／5 分鐘，提早打完就結束
   ・國小友善：中文的標點和空白可打可不打；英文不分大小寫、標點可不打（空白要打）
   ・成績存在學生存檔 tf_chbest.tx[文本代號]（全校排行榜讀得到），每篇各有學生排行和教師排行
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const TIMES = [[60,'1 分鐘'],[180,'3 分鐘'],[300,'5 分鐘']], TF = {60:1, 180:1.1, 300:1.2};
const isHan = c => /[㐀-鿿豈-﫿]/.test(c);
const fw2hw = s => String(s).replace(/[！-～]/g, c=>String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');
const hashId = s => { let h = 2166136261; for(const c of s){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return 'x' + h.toString(36); };
const list = () => (window.DLC_TEXTS || []).map(t=>Object.assign({id:hashId(t.title + '\n' + t.text)}, t));
const langOfText = t => { const h = [...t].filter(isHan).length, l = (t.match(/[A-Za-z]/g)||[]).length; return h && l > h ? 'mixed' : h ? (l > 20 ? 'mixed' : 'zh') : 'en'; };
const LANG_TXT = {zh:'中文', en:'英文', mixed:'中英混合'};

/* ── 斷句：一段一段打 ── */
function segment(text){
  const out = [];
  text.replace(/\r/g,'').split(/\n+/).forEach((para, pi)=>{
    para = para.replace(/[ \t　]+/g, ' ').trim(); if(!para) return;
    const pieces = para.match(/[^。！？；!?;]*?(?:[。！？；]|[.!?;](?=\s|$)|$)[」』"'）)]*\s*/g).filter(x=>x && x.trim());
    let first = true;
    pieces.forEach(pc=>{
      const han = /[㐀-鿿]/.test(pc), max = han ? 22 : 56;
      while([...pc.trim()].length > max){   // 太長：在逗號或空白處切開
        const a = [...pc]; let cut = -1;
        for(let i = Math.min(a.length - 1, max); i > max * .4; i--){ if(/[，、,：:]/.test(a[i]) || (!han && a[i]===' ')){ cut = i + 1; break; } }
        if(cut < 0) cut = max;
        out.push(mk(a.slice(0, cut).join(''), first && out.length ? pi : -1)); first = false; pc = a.slice(cut).join('');
      }
      if(pc.trim()){ out.push(mk(pc, first && out.length ? pi : -1)); first = false; }
    });
  });
  return out.filter(s=>s.n);
}
/* 每一段：disp 顯示文字、n 要打的內容（正規化後）、req 每個要打的字在 disp 裡的位置 */
function mk(disp, newPara){
  const han = /[㐀-鿿]/.test(disp), d = [...disp], req = []; let n = '';
  d.forEach((c, i)=>{ const h = fw2hw(c);
    if(isHan(c) || /[A-Za-z0-9]/.test(h)){ n += h.toLowerCase(); req.push(i); }
    else if(!han && h===' ' && n && !n.endsWith(' ')){ n += ' '; req.push(i); }
    else if(!han && h==="'" && n){ /* 英文縮寫的 ' 可打可不打 */ }
  });
  if(n.endsWith(' ')){ n = n.slice(0,-1); req.pop(); }
  return {disp, n, req, han, para:newPara >= 0};
}
function norm(raw, seg){
  let s = fw2hw(raw);
  const keepLatin = /[a-z]/.test(seg.n), keepDigit = /[0-9]/.test(seg.n);
  let o = '';
  for(const c of s){
    if(isHan(c)) o += c;
    else if(/[A-Za-z]/.test(c)){ if(keepLatin) o += c.toLowerCase(); }
    else if(/[0-9]/.test(c)){ if(keepDigit) o += c; }
    else if(c===' ' && !seg.han && o && !o.endsWith(' ')) o += ' ';
  }
  return o;
}
const units = s => typeof chUnits==='function' ? chUnits(s) : [...s].reduce((a,c)=>a + (isHan(c) ? 4 : c===' ' ? 0 : 1), 0);
const words = s => [...s].filter(isHan).length + (s.match(/[a-z0-9]+/g)||[]).length;

/* ═════════════ 畫面 ═════════════ */
const css = `
#textScreen{background:#140428 center/cover no-repeat;overflow:hidden}
#textScreen::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(30,6,60,.6),rgba(10,0,25,.93))}
#textScreen>*{position:relative}
.tx-box{width:min(1180px,96vw);max-height:95vh;padding:16px 24px 20px;display:flex;flex-direction:column;gap:12px}
.tx-box .h-title{font-size:clamp(26px,3.2vw,38px);margin-bottom:0}
.tx-pick{display:grid;grid-template-columns:minmax(260px,1fr) 1.5fr;gap:14px;min-height:0;flex:1}
.tx-list{overflow:auto;max-height:62vh;display:flex;flex-direction:column;gap:6px;padding-right:4px}
.tx-item{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.14);border-radius:12px;padding:8px 12px;color:#fff;cursor:pointer;text-align:left;font-family:inherit}
.tx-item b{display:block;font-size:18px}.tx-item small{color:#bfb0e8;font-size:13px}
.tx-item.on{border-color:#ffd23f;background:rgba(255,210,63,.14);box-shadow:0 0 12px rgba(255,210,63,.35)}
.tx-right{display:flex;flex-direction:column;gap:10px;min-height:0}
.tx-pv{background:rgba(10,0,30,.6);border:2px solid #7B2FBE;border-radius:12px;padding:10px 14px;color:#e8dcff;font-size:17px;line-height:1.7;max-height:20vh;overflow:auto;white-space:pre-wrap}
.tx-opts{display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:#fff;font-weight:900}
.tx-opts button{font-family:inherit;font-weight:900;font-size:16px;padding:6px 16px;border-radius:12px;border:2px solid #7b3fd0;background:transparent;color:#ddd;cursor:pointer}
.tx-opts button.on{background:#ffd23f;color:#3a0d55;border-color:#fff3b0}
.tx-rank{display:grid;grid-template-columns:1fr 1fr;gap:10px;min-height:0}
.tx-rank>div{background:rgba(255,255,255,.05);border-radius:12px;padding:8px 10px;overflow:auto;max-height:26vh}
.tx-rank h5{margin:0 0 4px;color:#ffd23f;font-size:15px}
.tx-rk{display:grid;grid-template-columns:2em 1fr auto;gap:6px;font-size:14px;color:#fff;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.tx-rk.me{color:#ffd23f;font-weight:900}.tx-rk em{font-style:normal;color:#6dff9a}
.tx-empty{color:#bfb0e8;font-size:14px;text-align:center;padding:10px}
.tx-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
/* 打字中 */
.tx-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;color:#fff}
.tx-top .tt{font-weight:900;font-size:22px;color:#ffd23f;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tx-top .st{font-size:16px;color:#e8dcff}.tx-top .st b{color:#6dff9a;font-size:20px}
.tx-top .tm{font:900 28px monospace;color:#ffd23f}
.tx-bar{height:10px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden}.tx-bar i{display:block;height:100%;background:linear-gradient(90deg,#40f0ff,#6dff9a);transform-origin:left}
.tx-bar.low i{background:linear-gradient(90deg,#ff7b7b,#ffb000)}
.tx-text{background:rgba(10,0,30,.78);border:3px solid #7B2FBE;border-radius:16px;padding:16px 20px;color:rgba(255,255,255,.55);font-size:clamp(22px,2.3vw,30px);line-height:1.9;height:46vh;overflow:auto;letter-spacing:1px;word-break:break-word}
.tx-text p{margin:0 0 .4em}
.tx-text span.done{color:#6dff9a}.tx-text span.cur{color:#fff;background:rgba(255,210,63,.18);border-radius:6px;box-shadow:0 0 0 2px rgba(255,210,63,.5)}
.tx-text span.cur i{font-style:normal;color:#6dff9a}.tx-text span.cur u{text-decoration:none;color:#ff7b7b;border-bottom:3px solid #ff7b7b}
#txIn{font-family:inherit;font-size:clamp(24px,2.6vw,34px);font-weight:900;padding:10px 16px;border-radius:14px;border:3px solid #7B2FBE;background:#fff;color:#2a0a3e;outline:none;width:100%;box-sizing:border-box}
#txIn.ok{border-color:#2ecc71;background:#eaffef}#txIn.bad{border-color:#ff4d4d;background:#ffecec;animation:dgShake .2s}
.tx-foot{display:flex;justify-content:space-between;color:#bfb0e8;font-size:15px}.tx-warn{color:#ffb000;font-weight:900}
/* 結果 */
.tx-res{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.tx-res div{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.15);border-radius:14px;padding:12px;text-align:center;color:#fff}
.tx-res b{display:block;font-size:36px;color:#ffd23f}.tx-res small{color:#cbb8ff;font-size:14px}
.tx-msg{text-align:center;color:#e8dcff;font-size:18px}
/* 挑戰模式選單 */
#chMenuOv{position:fixed;inset:0;z-index:9000;background:rgba(8,0,20,.82);display:none;align-items:center;justify-content:center}
#chMenuOv.on{display:flex}
.chm{display:flex;flex-direction:column;gap:16px;align-items:center;padding:24px 30px}
.chm-cards{display:flex;gap:20px;flex-wrap:wrap;justify-content:center}
.chm-card{width:min(360px,80vw);padding:22px 20px;border-radius:18px;border:3px solid #7b3fd0;background:rgba(40,8,80,.85);color:#fff;cursor:pointer;font-family:inherit;text-align:center;transition:transform .15s}
.chm-card .ic{font-size:60px;display:block}.chm-card b{display:block;font-size:28px;color:#ffd23f;margin:6px 0}.chm-card small{font-size:16px;color:#dcd0ff;line-height:1.6;display:block}
.chm-card.on{border-color:#ffd23f;transform:scale(1.04);box-shadow:0 0 24px rgba(255,210,63,.5)}
/* 管理者 */
.tx-adm-t{width:100%;border-collapse:collapse;font-size:14px}.tx-adm-t th,.tx-adm-t td{border-bottom:1px solid rgba(255,255,255,.1);padding:5px 8px;text-align:left}.tx-adm-t th{color:#ffd23f}
.tx-adm-t button{font-family:inherit;font-size:12px;padding:2px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#eee;cursor:pointer;margin:1px}
@media (max-width:900px){.tx-pick{grid-template-columns:1fr}.tx-res{grid-template-columns:1fr 1fr}}
`;
const stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);
const scr = document.createElement('div'); scr.id = 'textScreen'; scr.className = 'screen'; document.body.appendChild(scr);
const mov = document.createElement('div'); mov.id = 'chMenuOv'; document.body.appendChild(mov);
/* 畫面放大：依視窗大小把整個面板等比例放大（大螢幕、投影時字才夠大） */
function fit(){ const el = scr.firstElementChild; if(!el || !scr.classList.contains('active')) return; el.style.zoom = 1; const w = el.offsetWidth, h = el.offsetHeight; if(!w || !h) return;
  const z = Math.max(1, Math.min(innerWidth * .96 / w, innerHeight * .95 / h, 1.8)); el.style.zoom = z.toFixed(3); }
new MutationObserver(()=>requestAnimationFrame(fit)).observe(scr, {childList:true, attributes:true, attributeFilter:['class']});
addEventListener('resize', fit);


/* ═════════════ 挑戰模式選單：對戰挑戰／文本模式 ═════════════ */
let chSel = 0;
function openChMenu(){
  const n = list().length; chSel = 0;
  mov.innerHTML = `<div class="chm panel"><div class="checker"></div><div class="h-title">🔥 挑戰模式</div>
    <div class="chm-cards"><button class="chm-card" data-i="0"><span class="ic">⚔️</span><b>對戰挑戰</b><small>限時計分：打得越多、越難分數越高，答錯扣分</small></button>
    <button class="chm-card" data-i="1"><span class="ic">📄</span><b>文本模式</b><small>看著整篇文章跟著打，比速度和正確率<br>${n ? `目前有 ${n} 篇文本` : '目前還沒有文本（請管理者加入）'}</small></button></div>
    <div class="tx-row"><button class="btn-back" id="chmBack">◀ 返回（Esc）</button></div></div>`;
  mov.querySelectorAll('.chm-card').forEach(b=>{ b.onmouseenter = ()=>{ chSel = +b.dataset.i; paint(); }; b.onclick = ()=>{ chSel = +b.dataset.i; go(); }; });
  $('#chmBack').onclick = close; paint(); mov.classList.add('on'); Snd.select();
  function paint(){ mov.querySelectorAll('.chm-card').forEach(b=>b.classList.toggle('on', +b.dataset.i===chSel)); }
  mov.paint = paint;
}
function close(){ mov.classList.remove('on'); }
function go(){ close(); Snd.ok(); if(chSel===0){ flow.ch = true; openModeSetup('arcade'); } else openText(); }
document.addEventListener('keydown', e=>{
  if(!mov.classList.contains('on')) return;
  e.preventDefault(); e.stopPropagation();
  if(e.key==='ArrowLeft' || e.key==='ArrowUp'){ chSel = 0; mov.paint(); Snd.cursor(); }
  else if(e.key==='ArrowRight' || e.key==='ArrowDown'){ chSel = 1; mov.paint(); Snd.cursor(); }
  else if(e.key==='Enter') go(); else if(e.key==='Escape') close();
}, true);
window.openChMenu = openChMenu;

/* ═════════════ 選文本 ═════════════ */
let pickId = null, pickTime = 180, T = null, composing = false, stale = null, lockT = 0, rkCache = null;
const myTx = () => ((typeof chBest!=='undefined' && chBest && chBest.tx) || {});
const spdTxt = r => r ? (r.u==='wpm' ? `${r.spd} WPM` : `${r.spd} 字/分`) : '—';
function openText(){
  scr.style.backgroundImage = `url("${typeof imgStage==='function' ? imgStage('rabbit') : ''}")`;
  T = null; renderPick(); show('textScreen'); try{ Music.context(4); }catch(e){}
}
function renderPick(){
  const L = list(); if(!L.find(t=>t.id===pickId)) pickId = L[0] && L[0].id;
  const t = L.find(x=>x.id===pickId), me = myTx();
  scr.innerHTML = `<div class="tx-box panel"><div class="checker"></div><div class="h-title">📄 文本模式</div>
    ${!L.length ? `<div class="tx-empty" style="font-size:18px;line-height:1.8">目前還沒有文本。<br>請管理者到「🔑 管理者後台 → 📄 文本」貼上文章，<br>或把 .txt 文字檔放進遊戲的 dlc 資料夾。</div>` : `
    <div class="tx-pick"><div class="tx-list">${L.map(x=>{ const b = me[x.id]; return `<button class="tx-item ${x.id===pickId?'on':''}" data-id="${x.id}"><b>${esc(x.title)}</b><small>${LANG_TXT[langOfText(x.text)]}・${[...x.text.replace(/\s/g,'')].length} 字${b ? `・我的最佳 ${b.score} 分` : ''}</small></button>`; }).join('')}</div>
    <div class="tx-right"><div class="tx-pv">${esc(t.text.slice(0, 400))}${t.text.length > 400 ? '…' : ''}</div>
      <div class="tx-opts">時間：${TIMES.map(([s,n])=>`<button data-t="${s}" class="${s===pickTime?'on':''}">${n}</button>`).join('')}<span style="font-weight:400;font-size:14px;color:#bfb0e8">　提早打完整篇就結束</span></div>
      <div class="tx-rank"><div><h5>🏫 本篇學生排行</h5><div id="txRkS"><div class="tx-empty">讀取中…</div></div></div><div><h5>👩‍🏫 本篇教師榜</h5><div id="txRkT"><div class="tx-empty">讀取中…</div></div></div></div>
    </div></div>
    <div class="tx-msg" style="font-size:15px">中文的標點、空白可打可不打；英文不分大小寫，單字之間要打空白。↑↓ 選文本、← → 選時間、Enter 開始</div>`}
    <div class="tx-row"><button class="btn-back" id="txBack">◀ 返回（Esc）</button>${L.length ? '<button class="btn-primary" id="txGo">開始打字！（Enter）</button>' : ''}</div></div>`;
  scr.querySelectorAll('.tx-item').forEach(b=>b.onclick = ()=>{ pickId = b.dataset.id; Snd.cursor(); renderPick(); });
  scr.querySelectorAll('.tx-opts button').forEach(b=>b.onclick = ()=>{ pickTime = +b.dataset.t; Snd.cursor(); renderPick(); });
  $('#txBack').onclick = ()=>{ Snd.select(); show('menuScreen'); };
  if($('#txGo')) $('#txGo').onclick = ()=>start(t);
  const on = scr.querySelector('.tx-item.on'); if(on) on.scrollIntoView({block:'nearest'});
  if(t) drawRank(t.id);
}
async function drawRank(id){
  const S = $('#txRkS'), Tt = $('#txRkT'); if(!S) return;
  try{
    if(!rkCache || Date.now() - rkCache.t > 30000){ const db = await getDB(); if(!db) throw 0; const qs = await db.collection('accounts').get(); rkCache = {t:Date.now(), rows:qs.docs.map(d=>d.data())}; }
    const me = Cloud && Cloud.name, row = (x, r) => ({name: x.cls==='教師' ? `${x.name||''} 老師` : `${x.cls} 班 ${x.seat} 號${x.name ? ' ' + x.name : ''}`, r, t:x.cls==='教師'});
    const all = rkCache.rows.map(x=>{ const r = x.save && x.save.tf_chbest && x.save.tf_chbest.tx && x.save.tf_chbest.tx[id]; return r ? row(x, r) : null; }).filter(Boolean).sort((a,b)=>b.r.score - a.r.score);
    const html = (l, n) => l.length ? l.slice(0, n).map((x,i)=>`<div class="tx-rk ${x.name===me?'me':''}"><span>${i===0?'👑':i+1}</span><span>${esc(x.name)}</span><em>${x.r.score} 分</em></div>`).join('') : '<div class="tx-empty">還沒有紀錄</div>';
    if(pickId!==id) return;
    S.innerHTML = html(all.filter(x=>!x.t), 10); Tt.innerHTML = html(all.filter(x=>x.t), 5);
  }catch(e){ if(S){ S.innerHTML = Tt.innerHTML = `<div class="tx-empty">${Cloud && Cloud.local ? '單機版只記錄自己的最佳成績' : '登入後才看得到排行'}</div>`; } }
}
window.txRefresh = ()=>{ if(typeof cur!=='undefined' && cur==='textScreen' && !T) renderPick(); if(window.txAdmRender) txAdmRender(); };

/* ═════════════ 打字 ═════════════ */
function start(t){
  const segs = segment(t.text); if(!segs.length) return;
  T = {t, segs, i:0, p:0, bad:-1, time:pickTime, left:pickTime*1000, u:0, okc:0, ty:0, wc:0, cc:0, lang:langOfText(t.text), phase:'run', paused:false, t0:performance.now()};
  let ph = '<p>';
  segs.forEach((s,k)=>{ if(s.para && k) ph += '</p><p>'; ph += `<span data-k="${k}">${esc(s.disp)}</span>`; }); ph += '</p>';
  scr.innerHTML = `<div class="tx-box panel" id="txRun"><div class="checker"></div>
    <div class="tx-top"><span class="tt">📄 ${esc(t.title)}</span><span class="st">速度 <b id="txSpd">0</b> ${T.lang==='en' ? 'WPM' : '字/分'}</span><span class="st">進度 <b id="txPg">0%</b></span><span class="tm" id="txTm"></span></div>
    <div class="tx-bar" id="txBar"><i id="txBarI"></i></div>
    <div class="tx-text" id="txText">${ph}</div>
    <input id="txIn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="看著黃色框框裡的句子打字">
    <div class="tx-foot"><span class="tx-warn" id="txWarn"></span><span>Esc 離開</span></div></div>`;
  bindIn(); paintSeg(); Snd.count(true);
  const inp = $('#txIn'); setTimeout(()=>inp.focus(), 30);
  T.last = performance.now(); T.raf = requestAnimationFrame(tick);
}
function tick(now){
  if(!T || T.phase!=='run') return;
  if(!T.paused) T.left -= now - T.last; T.last = now;
  const left = Math.max(0, T.left), sl = Math.ceil(left/1000); $('#txTm').textContent = `${Math.floor(sl/60)}:${String(sl%60).padStart(2,'0')}`;
  $('#txBarI').style.transform = `scaleX(${left/(T.time*1000)})`; $('#txBar').classList.toggle('low', left < 10000);
  const sec = (T.time*1000 - left)/1000; if(sec > 2){ const v = T.lang==='en' ? Math.round(T.cc/5*60/sec) : Math.round(T.wc*60/sec); $('#txSpd').textContent = v; }
  if(left <= 0) return finish();
  T.raf = requestAnimationFrame(tick);
}
function paintSeg(){
  const box = $('#txText'); if(!box || !T) return;
  box.querySelectorAll('span[data-k]').forEach(sp=>{ const k = +sp.dataset.k, s = T.segs[k];
    if(k < T.i){ sp.className = 'done'; sp.textContent = s.disp; }
    else if(k===T.i){ sp.className = 'cur'; const d = [...s.disp], upto = T.p ? s.req[T.p-1] + 1 : 0, badAt = T.bad >= 0 ? s.req[T.bad] : -1;
      sp.innerHTML = `<i>${esc(d.slice(0, upto).join(''))}</i>` + (badAt >= upto ? esc(d.slice(upto, badAt).join('')) + `<u>${esc(d[badAt])}</u>` + esc(d.slice(badAt+1).join('')) : esc(d.slice(upto).join(''))); }
    else { sp.className = ''; sp.textContent = s.disp; } });
  const c = box.querySelector('span.cur'); if(c){ const top = c.offsetTop - box.offsetTop; if(top < box.scrollTop + 20 || top > box.scrollTop + box.clientHeight * .55) box.scrollTop = Math.max(0, top - box.clientHeight * .3); }
  $('#txPg').textContent = Math.round(T.i / T.segs.length * 100) + '%';
}
function evalIn(final){
  if(!T || T.phase!=='run' || T.paused) return;
  const inp = $('#txIn'), s = T.segs[T.i];
  if(stale && performance.now() < stale.until && stale.w && inp.value.startsWith(stale.w)) inp.value = inp.value.slice(stale.w.length);
  const raw = inp.value, v = norm(raw, s);
  if(!s.han && /[㐀-鿿㄀-ㄯ]/.test(raw)){ $('#txWarn').textContent = '⚠ 現在是中文輸入，請按 Shift 切換成英文'; inp.value = ''; return; }
  if(!v){ T.p = 0; T.bad = -1; T.err = false; inp.className = ''; paintSeg(); return; }
  if(v===s.n){   // 這一段完成
    const add = s.n; T.u += units(add); T.okc += [...add].length - T.p; T.wc += words(add); T.cc += add.length;
    if(s.han){ stale = {w:raw, until:performance.now()+2500}; inp.blur(); inp.value = ''; setTimeout(()=>{ inp.value = ''; if(T && T.phase==='run') inp.focus(); }, 0); } else inp.value = '';
    $('#txWarn').textContent = ''; inp.className = 'ok'; setTimeout(()=>{ if(inp.className==='ok') inp.className = ''; }, 180);
    Snd.ok(); T.i++; T.p = 0; T.bad = -1; T.err = false;
    if(T.i >= T.segs.length){ paintSeg(); return finish(); }
    paintSeg(); return;
  }
  if(s.n.startsWith(v)){ T.err = false; if(!s.han) $('#txWarn').textContent = ''; const np = [...v].length; if(np > T.p) T.okc += np - T.p; T.p = np; T.bad = -1; inp.className = ''; paintSeg(); if(!final) Snd.key(); return; }
  /* 打錯 */
  let p = 0; const a = [...s.n], b = [...v]; while(p < a.length && p < b.length && a[p]===b[p]) p++;
  if(p > T.p) T.okc += p - T.p; T.p = p; T.bad = p < a.length ? p : -1;
  if(!s.han){   // 英文：一次打錯只算一次，不自動擦掉（按 Backspace 改），打字快的人後面打的字才不會被吃掉
    if(!T.err){ T.err = true; T.ty++; Snd.typo(); }
    inp.className = 'bad'; $('#txWarn').textContent = '打錯了：按 Backspace 把錯的部分刪掉再繼續'; paintSeg(); return;
  }
  if(performance.now() >= lockT){ lockT = performance.now() + 250; T.ty++; Snd.typo(); inp.className = 'bad'; }
  paintSeg();
  let keep = ''; for(let i = raw.length; i > 0; i--){ const q = norm(raw.slice(0,i), s); if(q && s.n.startsWith(q)){ keep = raw.slice(0,i); break; } }
  setTimeout(()=>{ if(T && T.phase==='run' && T.segs[T.i]===s){ inp.value = keep; if(inp.className==='bad') inp.className = ''; T.bad = -1; paintSeg(); } }, 300);
}
function bindIn(){
  const inp = $('#txIn');
  inp.addEventListener('compositionstart', ()=>{ composing = true; });
  inp.addEventListener('compositionend', ()=>{ composing = false; setTimeout(()=>evalIn(true), 0); });
  inp.addEventListener('input', e=>{ if(e.isComposing || composing) return; evalIn(false); });
  inp.addEventListener('keydown', e=>{
    if(!T) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); quitAsk(); return; }
    if(e.key==='Enter' && !e.isComposing){ e.preventDefault(); evalIn(true); }
  });
  $('#txRun').addEventListener('mousedown', e=>{ if(e.target.tagName!=='BUTTON') setTimeout(()=>{ if(T && T.phase==='run') inp.focus(); }, 0); });
}
function quitAsk(){
  if(!T || T.phase!=='run') return; T.paused = true;
  const c = document.createElement('div'); c.className = 'dg-card'; c.id = 'txQuit'; c.style.position = 'absolute';
  c.innerHTML = `<div><b>要離開嗎？</b><span>這次的成績不會保存。</span><div style="margin-top:22px;display:flex;gap:14px;justify-content:center"><button class="btn-primary" id="txStay">繼續打字（Enter）</button><button class="btn-back" id="txLeave">離開（Esc）</button></div></div>`;
  scr.appendChild(c); $('#txStay').onclick = stay; $('#txLeave').onclick = leave; T.q = true;
}
function stay(){ const c = $('#txQuit'); if(c) c.remove(); if(!T) return; T.q = false; T.paused = false; T.last = performance.now(); $('#txIn').focus(); }
function leave(){ const c = $('#txQuit'); if(c) c.remove(); if(T) cancelAnimationFrame(T.raf); T = null; Snd.select(); renderPick(); }
function finish(){
  if(!T || T.phase!=='run') return; T.phase = 'done'; cancelAnimationFrame(T.raf);
  const s = T.segs[T.i]; if(s && T.p){ const part = [...s.n].slice(0, T.p).join(''); T.u += units(part); T.wc += words(part); T.cc += part.length; }   // 打到一半的那段也算
  const sec = Math.max(10, Math.min(T.time, (T.time*1000 - Math.max(0, T.left))/1000));
  const acc = T.okc + T.ty ? T.okc / (T.okc + T.ty) : 0, eff = Math.round(T.u * 60 / sec * acc);
  const all = T.i >= T.segs.length, score = Math.round(eff * (TF[T.time]||1) * 10 * (all ? 1.1 : 1));   // 打完整篇加 10%
  const spd = T.lang==='en' ? Math.round(T.cc/5*60/sec) : Math.round(T.wc*60/sec), u = T.lang==='en' ? 'wpm' : 'cpm';
  const rec = {score, eff, acc:Math.round(acc*100), spd, u, time:T.time, sec:Math.round(sec), all, date:new Date().toLocaleDateString('zh-TW'), title:T.t.title};
  const old = myTx()[T.t.id], nb = !old || score > old.score;
  if(nb){ chBest = Object.assign({}, chBest || {}, {tx:Object.assign({}, myTx(), {[T.t.id]:rec})}); lsSet('tf_chbest', chBest); rkCache = null; }
  Snd.win();
  if(window.achAdd){ achAdd({words:T.wc, games:1}); setTimeout(()=>window.achCheck && achCheck(), 1500); }   // 成就：累積字數、場數
  const t = T.t; T = null;
  scr.innerHTML = `<div class="tx-box panel"><div class="checker"></div><div class="h-title">📄 ${esc(t.title)}</div>
    <div class="tx-msg">${all ? `🎉 整篇打完了！用了 ${Math.round(sec)} 秒（加分 10%）` : `時間到！打了 ${Math.round(sec)} 秒`}${nb ? '　✨ 新的最佳紀錄！' : `　最佳紀錄 ${old.score} 分`}</div>
    <div class="tx-res"><div><b>${score}</b><small>分數</small></div><div><b>${spd}</b><small>${u==='wpm' ? 'WPM（每分鐘字數）' : '每分鐘打對的字數'}</small></div><div><b>${rec.acc}%</b><small>正確率</small></div><div><b>${eff}</b><small>有效打字量（鍵／分）</small></div></div>
    <div class="tx-msg" style="font-size:15px">${Cloud ? '成績已保存，回到文本清單可以看本篇排行' : '訪客模式：成績不會保存，登入後才會列入排行'}</div>
    <div class="tx-row"><button class="btn-sec" id="txAgain">🔁 再打一次</button><button class="btn-sec" id="txList">📄 換一篇</button><button class="btn-primary" id="txMenu">回主選單（Enter）</button></div></div>`;
  $('#txAgain').onclick = ()=>{ Snd.ok(); start(t); };
  $('#txList').onclick = ()=>{ Snd.select(); renderPick(); };
  $('#txMenu').onclick = ()=>{ Snd.select(); show('menuScreen'); };
}
document.addEventListener('keydown', e=>{
  if(typeof cur==='undefined' || cur!=='textScreen' || e.isComposing || e.keyCode===229) return;
  if(!e.isTrusted && T) return;   // 打字中按 Backspace 不要變成「離開」
  if(T && T.q){ e.preventDefault(); if(e.key==='Enter') stay(); else if(e.key==='Escape') leave(); return; }
  if(T && T.phase==='run') return;
  if($('#txMenu')){ if(e.key==='Enter' || e.key==='Escape'){ e.preventDefault(); $('#txMenu').click(); } return; }
  const L = list(), i = L.findIndex(x=>x.id===pickId);
  if(e.key==='Escape'){ e.preventDefault(); $('#txBack').click(); }
  else if(e.key==='Enter' && $('#txGo')){ e.preventDefault(); $('#txGo').click(); }
  else if((e.key==='ArrowDown' || e.key==='ArrowUp') && L.length){ e.preventDefault(); pickId = L[(i + (e.key==='ArrowDown' ? 1 : -1) + L.length) % L.length].id; Snd.cursor(); renderPick(); }
  else if(e.key==='ArrowLeft' || e.key==='ArrowRight'){ e.preventDefault(); const k = TIMES.findIndex(x=>x[0]===pickTime), n = TIMES[(k + (e.key==='ArrowRight' ? 1 : -1) + TIMES.length) % TIMES.length]; pickTime = n[0]; Snd.cursor(); renderPick(); }
});

/* ═════════════ 管理者後台 → 📄 文本 ═════════════ */
const tabs = document.querySelector('#admOv .acc-tabs'), dlcSec = document.querySelector('#admOv .adm-sec[data-sec="dlc"]');
if(tabs && dlcSec){
  const tb = document.createElement('button'); tb.className = 'adm-tab'; tb.dataset.at = 'text'; tb.textContent = '📄 文本'; tabs.appendChild(tb);
  const box = document.createElement('div'); box.className = 'adm-sec'; box.dataset.sec = 'text'; box.style.display = 'none';
  box.innerHTML = `<div class="adm-note">文本會出現在「挑戰模式 → 📄 文本模式」，學生看著整篇文章跟著打，每篇各有排行榜。加入文本有兩種方法：<br>
    ① 在下面貼上文章按「新增」（馬上生效）；② 用記事本把文章存成 .txt 檔（UTF-8），放進 NAS 遊戲資料夾裡的 <b>dlc</b> 資料夾。檔名就是標題，或在第一行寫「# 標題」。（NAS 要換成新版 api.php 才讀得到 .txt）</div>
    <div class="adm-form"><b>新增文本</b><input id="txAT" placeholder="標題（例如 三隻小豬）" style="flex:1"><button class="btn-primary" id="txAAdd">➕ 新增</button></div>
    <textarea id="txAX" rows="6" style="width:100%;box-sizing:border-box;font-family:inherit;font-size:15px;border-radius:10px;padding:8px" placeholder="把文章貼在這裡（中文、英文、中英混合都可以；分段會照原文顯示）"></textarea>
    <div id="txAL"></div>`;
  dlcSec.parentNode.insertBefore(box, dlcSec.nextSibling);
  tb.onclick = ()=>{ document.querySelectorAll('#admOv .adm-tab').forEach(x=>x.classList.toggle('on', x===tb)); document.querySelectorAll('#admOv .adm-sec').forEach(x=>x.style.display = x.dataset.sec==='text' ? '' : 'none'); admMsg('', true); txAdmRender(); };
  $('#txAAdd').onclick = async ()=>{
    const title = $('#txAT').value.trim(), text = $('#txAX').value.replace(/\r/g,'').trim();
    if(!title) return admMsg('請填標題'); if([...text.replace(/\s/g,'')].length < 10) return admMsg('文章太短了（至少 10 個字）');
    if(!window.dlcTeacher) return admMsg('擴充包系統還沒載入，請重新整理');
    const packs = window.dlcTeacher.packs().slice(); let p = packs.find(x=>x.id==='texts');
    if(!p){ p = {id:'texts', name:'管理者貼上的文本', texts:[]}; packs.push(p); }
    const np = Object.assign({}, p, {texts:(p.texts||[]).concat([{title, text}])}); packs[packs.indexOf(p)] = np;
    if(await window.dlcTeacher.save(packs)){ $('#txAT').value = ''; $('#txAX').value = ''; admMsg(`✓ 已新增文本「${title}」`, true); txAdmRender(); }
  };
}
function txAdmRender(){
  const el = $('#txAL'); if(!el) return; const L = list();
  el.innerHTML = !L.length ? '<div class="adm-note">目前沒有文本</div>' : `<table class="tx-adm-t"><thead><tr><th>標題</th><th>來源</th><th>語言</th><th>字數</th><th></th></tr></thead><tbody>${L.map(t=>`<tr><td>${esc(t.title)}</td><td>${esc(t.from)}</td><td>${LANG_TXT[langOfText(t.text)]}</td><td>${[...t.text.replace(/\s/g,'')].length}</td><td>${t.pack==='texts' ? `<button data-k="${t.k}">刪除</button>` : '<small>要刪除請從 dlc 資料夾移除檔案</small>'}</td></tr>`).join('')}</tbody></table>`;
  el.querySelectorAll('button[data-k]').forEach(b=>b.onclick = async ()=>{
    if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = '確定刪除？'; setTimeout(()=>{ b.dataset.sure = ''; b.textContent = '刪除'; }, 3000); return; }
    const packs = window.dlcTeacher.packs().slice(), i = packs.findIndex(x=>x.id==='texts'); if(i < 0) return;
    const tx = (packs[i].texts||[]).filter((_, j)=>j !== +b.dataset.k); packs[i] = Object.assign({}, packs[i], {texts:tx});
    if(await window.dlcTeacher.save(tx.length ? packs : packs.filter((_, j)=>j!==i))) admMsg('✓ 已刪除文本', true);
  });
}
window.txAdmRender = txAdmRender;
window.TEXTMODE = {segment, norm, list};
})();
