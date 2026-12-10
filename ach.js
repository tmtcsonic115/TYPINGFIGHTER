/* ════════════════════════════════════════════════════════════
   中英快打 成就獎盃牆＋稱號   ach.js
   ・24 個成就、5 類：速度與獎狀、累積練習、故事進度、診斷與文本、連續打對
   ・每個成就送一個稱號；稱號顯示在主選單「🏅」按鈕上，也會出現在排行榜名字旁邊
   ・存檔：tf_ach（達成時間）、tf_ach_stats（累積字數、場數、最高連擊）、tf_ach_title（目前稱號）
     稱號另外抄一份到 tf_chbest.title，排行榜才讀得到（不用改 api.php）
   ・舊存檔第一次讀進來會自動補發已經做到的成就
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const CATS = [['speed','⚡ 速度與獎狀'],['work','📚 累積練習'],['story','📖 故事進度'],['check','🩺 診斷與文本'],['combo','🔥 連續打對']];
const certMax = f => (typeof certs!=='undefined' ? certs : []).filter(f||(()=>true)).reduce((m,c)=>Math.max(m, c.stars||0), 0);
const S = () => lsGet('tf_ach_stats', {}) || {};
const diagRecs = () => { const l = lsGet('tf_diag', []); return Array.isArray(l) ? l : []; };
function diagUp(){   // 後測（或最新一次診斷）比前測，中打或英打的有效打字量進步多少 %
  const l = diagRecs(); if(l.length < 2 || !window.DIAG) return 0;
  const v = (Cloud && Cloud.dgv) || {}, pre = DIAG.official(l, 'pre', v) || l[0], last = DIAG.official(l, 'post', v) || l[l.length-1];
  if(!pre || !last || pre===last) return 0;
  const a = pre.sum || DIAG.summarize(pre), b = last.sum || DIAG.summarize(last);
  return Math.max(0, ...['zh','en'].map(k=>a[k] && b[k] && a[k].eff ? Math.round((b[k].eff - a[k].eff) / a[k].eff * 100) : 0));
}
const txs = () => Object.values((typeof chBest!=='undefined' && chBest && chBest.tx) || {});
const n = (cur, goal) => [Math.min(cur, goal), goal];
const ACH = [
  {id:'c1',  cat:'speed', name:'第一張獎狀',   desc:'挑戰模式拿到任何一張獎狀', title:'打字新秀',   p:()=>n(certMax() >= 1 ? 1 : 0, 1)},
  {id:'c3',  cat:'speed', name:'三星獎狀',     desc:'挑戰模式拿到三星以上的獎狀', title:'快手小達人', p:()=>n(certMax(), 3)},
  {id:'c4',  cat:'speed', name:'四星獎狀',     desc:'挑戰模式拿到四星以上的獎狀（普通：詞語／英文單字）', title:'鍵盤高手', p:()=>n(certMax(), 4)},
  {id:'c5z', cat:'speed', name:'中文快打王',   desc:'中文挑戰「困難」（句子）拿到五星獎狀', title:'中文快打王', p:()=>n(certMax(c=>c.lang==='中文'), 5)},
  {id:'c5e', cat:'speed', name:'英文快打王',   desc:'英文挑戰「困難」（句子）拿到五星獎狀', title:'英文快打王', p:()=>n(certMax(c=>c.lang==='英文'), 5)},
  {id:'c10', cat:'speed', name:'獎狀收藏家',   desc:'累積拿到 10 張獎狀', title:'獎狀收藏家', p:()=>n((typeof certs!=='undefined' ? certs : []).length, 10)},
  {id:'w100',  cat:'work', name:'勤勞小蜜蜂', desc:'累積打對 100 個字詞', title:'勤勞小蜜蜂', p:()=>n(S().words||0, 100)},
  {id:'w1000', cat:'work', name:'千字達人',   desc:'累積打對 1,000 個字詞', title:'千字達人', p:()=>n(S().words||0, 1000)},
  {id:'w5000', cat:'work', name:'打字馬拉松', desc:'累積打對 5,000 個字詞', title:'打字馬拉松', p:()=>n(S().words||0, 5000)},
  {id:'g10',   cat:'work', name:'常客',       desc:'完成 10 場遊戲（任何模式）', title:'遊戲常客', p:()=>n(S().games||0, 10)},
  {id:'g50',   cat:'work', name:'鍵盤老朋友', desc:'完成 50 場遊戲（任何模式）', title:'鍵盤老朋友', p:()=>n(S().games||0, 50)},
  {id:'s1',  cat:'story', name:'冒險起步',     desc:'完成 1 位角色的故事', title:'冒險新手', p:()=>n((typeof storyDone!=='undefined' ? storyDone : []).length, 1)},
  {id:'s6',  cat:'story', name:'羈絆收集者',   desc:'完成 6 位角色的故事', title:'羈絆收集者', p:()=>n((typeof storyDone!=='undefined' ? storyDone : []).length, 6)},
  {id:'s12', cat:'story', name:'十二道光',     desc:'完成 12 位角色的故事', title:'十二道光', p:()=>n((typeof storyDone!=='undefined' ? storyDone : []).filter(x=>x!=='lion').length, 12)},
  {id:'st',  cat:'story', name:'獅王見證者',   desc:'看到真結局', title:'獅王見證者', p:()=>n((typeof trueDone!=='undefined' && trueDone.length) || (typeof lionOpen!=='undefined' && lionOpen) ? 1 : 0, 1)},
  {id:'d1',  cat:'check', name:'健康檢查',     desc:'完成一次打字診斷', title:'自我挑戰者', p:()=>n(diagRecs().length ? 1 : 0, 1)},
  {id:'d20', cat:'check', name:'進步之星',     desc:'打字診斷：中打或英打比前測進步 20%', title:'進步之星', p:()=>n(diagUp(), 20)},
  {id:'t1',  cat:'check', name:'一篇到底',     desc:'文本模式打完一整篇文章', title:'一篇到底', p:()=>n(txs().some(r=>r.all) ? 1 : 0, 1)},
  {id:'t5',  cat:'check', name:'博覽群書',     desc:'文本模式打過 5 篇不同的文章', title:'博覽群書', p:()=>n(txs().length, 5)},
  {id:'k10',  cat:'combo', name:'連擊新手',   desc:'一場中連續打對 10 個', title:'連擊新手', p:()=>n(S().maxChain||0, 10)},
  {id:'k30',  cat:'combo', name:'連擊達人',   desc:'一場中連續打對 30 個', title:'連擊達人', p:()=>n(S().maxChain||0, 30)},
  {id:'k60',  cat:'combo', name:'零失誤高手', desc:'一場中連續打對 60 個', title:'零失誤高手', p:()=>n(S().maxChain||0, 60)},
  {id:'k100', cat:'combo', name:'完美鍵神',   desc:'一場中連續打對 100 個', title:'完美鍵神', p:()=>n(S().maxChain||0, 100)},
  {id:'all',  cat:'combo', name:'成就大師',   desc:'達成其他全部成就', title:'成就大師', p:()=>n(ACH.filter(a=>a.id!=='all' && got()[a.id]).length, ACH.length - 1)},
];
const got = () => lsGet('tf_ach', {}) || {};
const title = () => { const t = lsGet('tf_ach_title', ''); return t && ACH.some(a=>a.title===t && got()[a.id]) ? t : ''; };

/* ── 記錄累積數據 ── */
function achAdd(o){ const s = Object.assign({words:0, games:0, maxChain:0}, S());
  if(o.words) s.words += o.words; if(o.games) s.games += o.games; if(o.chain) s.maxChain = Math.max(s.maxChain, o.chain);
  lsSet('tf_ach_stats', s); }
function fromMatch(m){ try{ const st = m && m.b && m.b[0] && m.b[0].stat; if(!st) return; achAdd({words:st.words||0, games:1, chain:st.maxChain||0}); }catch(e){} }

/* ── 檢查成就 ── */
let queue = [], showing = false;
function achCheck(silent){
  const g = got(), now = Date.now(), fresh = [];
  for(let k = 0; k < 2; k++) ACH.forEach(a=>{ if(g[a.id]) return; const [c, goal] = a.p(); if(c >= goal){ g[a.id] = now; fresh.push(a); lsSet('tf_ach', g); } });   // 跑兩次：「成就大師」要等其他的先算完
  if(!fresh.length) return;
  if(!title()) setTitle(fresh[fresh.length-1].title, true);   // 還沒選稱號：自動戴上最新的
  if(silent){ toast(`🏅 補發了 ${fresh.length} 個成就！按右上角「🏅」看看`); paintBtn(); return; }
  if(fresh.length > 2) queue.push({name:`一次達成 ${fresh.length} 個成就！`, title:fresh.map(x=>x.title).slice(0,3).join('、') + (fresh.length > 3 ? '…' : ''), many:true});   // 一次很多個：合成一個提示
  else queue.push(...fresh);
  if(!showing) next();
  paintBtn();
}
function next(){ const a = queue.shift(); if(!a){ showing = false; return; } showing = true;
  pop.innerHTML = `<div class="ach-pop-ic">🏆</div><div><small>達成成就</small><b>${esc(a.name)}</b><span>${a.many ? '獲得稱號：' + esc(a.title) + '（按「🏅」看全部）' : '獲得稱號「' + esc(a.title) + '」'}</span></div>`;
  pop.classList.add('on'); try{ Snd.win(); }catch(e){}
  setTimeout(()=>{ pop.classList.remove('on'); setTimeout(next, 400); }, 2600); }
function setTitle(t, quiet){ lsSet('tf_ach_title', t || ''); chBest = Object.assign({}, chBest || {}, {title:t || ''}); lsSet('tf_chbest', chBest); paintBtn(); if(!quiet) toast(t ? `🏷️ 稱號換成「${t}」` : '🏷️ 已取消顯示稱號'); }

/* ═════════════ 畫面 ═════════════ */
const css = `
.ach-btn{max-width:16em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#achOv{position:fixed;inset:0;z-index:9500;background:rgba(8,0,20,.86);display:none;align-items:center;justify-content:center}
#achOv.on{display:flex}
.ach-box{width:min(1180px,95vw);max-height:92vh;overflow:auto;padding:16px 24px 20px;display:flex;flex-direction:column;gap:10px}
.ach-box .h-title{font-size:clamp(26px,3vw,38px);margin-bottom:0}
.ach-top{display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;color:#e8dcff;font-size:17px}
.ach-top b{color:#ffd23f;font-size:22px}
.ach-top select{font-family:inherit;font-size:16px;padding:4px 10px;border-radius:10px;border:2px solid #7b3fd0;background:#1c0636;color:#fff}
.ach-cat{color:#ffd23f;font-size:20px;font-weight:900;margin:6px 0 0}
.ach-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.ach-c{display:grid;grid-template-columns:52px 1fr;gap:4px 10px;align-items:center;padding:10px 12px;border-radius:14px;border:2px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;text-align:left;font-family:inherit;cursor:default}
.ach-c .ic{grid-row:span 3;font-size:40px;text-align:center;filter:grayscale(1) brightness(.6)}
.ach-c b{font-size:17px}.ach-c small{font-size:13px;color:#bfb0e8;line-height:1.4}
.ach-c .bar{height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}.ach-c .bar i{display:block;height:100%;background:linear-gradient(90deg,#40f0ff,#6dff9a)}
.ach-c .tt{grid-column:1/-1;font-size:13px;color:#cbb8ff;display:flex;justify-content:space-between;gap:6px}
.ach-c.ok{border-color:#ffd23f;background:rgba(255,210,63,.12);cursor:pointer}.ach-c.ok .ic{filter:none}
.ach-c.ok .tt{color:#ffd23f}.ach-c.on{box-shadow:0 0 0 3px #6dff9a, 0 0 18px rgba(109,255,154,.5)}
.ach-c:not(.ok) b{color:#ddd}
#achPop{position:fixed;left:50%;top:14%;transform:translate(-50%,-30px) scale(.9);opacity:0;z-index:10000;display:flex;gap:14px;align-items:center;padding:14px 26px;border-radius:20px;background:linear-gradient(180deg,#3a0d6e,#1c0636);border:3px solid #ffd23f;box-shadow:0 0 30px rgba(255,210,63,.6);color:#fff;transition:.35s;pointer-events:none}
#achPop.on{opacity:1;transform:translate(-50%,0) scale(1)}
.ach-pop-ic{font-size:52px}#achPop small{display:block;color:#ffd23f;font-size:15px;font-weight:900;letter-spacing:2px}#achPop b{display:block;font-size:28px}#achPop span{color:#cbb8ff;font-size:16px}
.rk-title{color:#ffd23f;font-size:.82em;margin-left:4px}
`;
const stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);
const ov = document.createElement('div'); ov.id = 'achOv'; document.body.appendChild(ov);
const pop = document.createElement('div'); pop.id = 'achPop'; document.body.appendChild(pop);
const tr = document.querySelector('.menu-tr'), btn = document.createElement('button');
btn.className = 'login-btn ach-btn'; btn.id = 'achBtn'; btn.title = '成就獎盃牆'; btn.onclick = ()=>{ Snd.select(); openAch(); };
if(tr) tr.insertBefore(btn, document.getElementById('openShop') || null);
function paintBtn(){ const t = title(), c = Object.keys(got()).length; btn.innerHTML = t ? `🏅 <span>${esc(t)}</span>` : `🏅 <span>成就 ${c}／${ACH.length}</span>`; }

function openAch(){ draw(); ov.classList.add('on'); }
function draw(){
  const g = got(), t = title(), ok = ACH.filter(a=>g[a.id]);
  ov.innerHTML = `<div class="ach-box panel"><div class="checker"></div><div class="h-title">🏅 成就獎盃牆</div>
    <div class="ach-top"><span>已達成 <b>${ok.length}</b>／${ACH.length}</span><span>目前稱號：<select id="achSel"><option value="">（不顯示稱號）</option>${ok.map(a=>`<option ${a.title===t?'selected':''}>${esc(a.title)}</option>`).join('')}</select></span><span style="font-size:14px">點一下達成的成就也能換稱號</span></div>
    ${CATS.map(([c, nm])=>`<div class="ach-cat">${nm}</div><div class="ach-grid">${ACH.filter(a=>a.cat===c).map(a=>{ const [cur, goal] = a.p(), done = !!g[a.id], d = done ? new Date(g[a.id]) : null;
      return `<button class="ach-c ${done?'ok':''} ${done && a.title===t?'on':''}" data-t="${esc(a.title)}" ${done?'':'tabindex="-1"'}><span class="ic">${done?'🏆':'🔒'}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small>
        <span class="bar"><i style="width:${done ? 100 : Math.round(cur/goal*100)}%"></i></span><span class="tt"><span>稱號「${esc(a.title)}」</span><span>${done ? `${d.getMonth()+1}/${d.getDate()} 達成` : `${cur.toLocaleString()}／${goal.toLocaleString()}`}</span></span></button>`; }).join('')}</div>`).join('')}
    <div class="tx-row" style="display:flex;justify-content:center;margin-top:6px"><button class="btn-back" id="achClose">◀ 返回（Esc）</button></div></div>`;
  $('#achSel').onchange = e=>{ setTitle(e.target.value); draw(); };
  ov.querySelectorAll('.ach-c.ok').forEach(b=>b.onclick = ()=>{ setTitle(b.dataset.t); Snd.ok(); draw(); });
  $('#achClose').onclick = ()=>{ ov.classList.remove('on'); Snd.select(); };
  if(!Cloud) ov.querySelector('.ach-top').insertAdjacentHTML('beforeend', '<span style="color:#ffb000;font-size:14px">目前是訪客：成就不會保存，登入後才會記錄</span>');
}
document.addEventListener('keydown', e=>{ if(!ov.classList.contains('on')) return; if(e.key==='Escape' || e.key==='Backspace'){ e.preventDefault(); e.stopPropagation(); ov.classList.remove('on'); } }, true);

/* ═════════════ 掛到遊戲上 ═════════════ */
const wrap = (name, before, after) => { const o = window[name]; if(typeof o!=='function') return; window[name] = function(){ try{ before && before.apply(this, arguments); }catch(e){} const r = o.apply(this, arguments); try{ after && after.apply(this, arguments); }catch(e){} return r; }; };
wrap('finishMatch', (win, m)=>fromMatch(m), ()=>setTimeout(()=>achCheck(), 1200));        // 故事、街機、挑戰
wrap('chFinish', (m)=>fromMatch(m), ()=>setTimeout(()=>achCheck(), 1200));                 // 挑戰模式（獎狀在這裡頒）
wrap('finishPractice', (m)=>fromMatch(m), ()=>setTimeout(()=>achCheck(), 1200));          // 練習
wrap('reloadSave', null, ()=>{ paintBtn(); setTimeout(()=>achCheck(true), 600); });       // 登入／登出：補發成就
wrap('loginUI', null, paintBtn);
window.achAdd = achAdd; window.achCheck = achCheck; window.ACH = ACH; window.achTitle = title;
paintBtn(); setTimeout(()=>achCheck(true), 1500);
})();
