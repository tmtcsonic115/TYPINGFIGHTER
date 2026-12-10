/* ════════════════════════════════════════════════════════════
   中英快打 擴充包（DLC）系統
   ・dlc 資料夾裡每個 .js 檔就是一個擴充包（字彙包、商城包），遊戲啟動時自動載入
     NAS 版：api.php 會自動列出 dlc 資料夾裡的檔案，丟進去就生效
     其他版本：照 dlc/list.js 裡的檔名清單載入
   ・老師在「教師管理 → 📦 擴充包」用 CSV／Excel 貼上匯入的字彙包，存在共用資料庫（school/dlc）
   ・擴充包只會「加入」題目與商品，不會改動遊戲本體與學生存檔
   寫法請看 dlc/DLC製作說明.txt
   ════════════════════════════════════════════════════════════ */
(function(){
  const BASE = { words: JSON.parse(JSON.stringify(WORDS)), sent: JSON.parse(JSON.stringify(SENTENCES)), ostN: OST.length };
  const FILE_PACKS = [], LOAD_ERR = [], LOAD_N = {n:0};
  let TEACHER_PACKS = [], curFile = '';
  const DLC_IMG = window.DLC_IMG = {}, DLC_PRICE = window.DLC_PRICE = {}, DLC_STAGE_IDS = window.DLC_STAGE_IDS = [];
  const addedStages = [];
  const hashN = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.codePointAt(0)) % 900; return 100 + h; };   // 擴充包音樂的固定編號（100～999），買過的紀錄才不會亂掉
  const isZh = w => /[㄀-ㄯ㐀-鿿]/.test(w);
  const path = f => !f ? '' : /^(https?:|data:|blob:)/.test(f) || f.includes('/') ? f : 'dlc/' + f;   // 只寫檔名＝放在 dlc 資料夾

  /* 擴充包檔案呼叫 DLC({...}) 註冊 */
  window.DLC = function(p){
    if(!p || typeof p !== 'object') return;
    p.src = 'file'; p.file = p.file || curFile; p.id = String(p.id || p.file || p.name || ('pack' + FILE_PACKS.length));
    const i = FILE_PACKS.findIndex(x=>x.id===p.id); if(i >= 0){ FILE_PACKS[i] = p; LOAD_N.n++; } else FILE_PACKS.push(p);
    apply();
  };

  /* 把全部擴充包合併進遊戲（每次都從原始字庫重算，刪掉擴充包就會完全移除） */
  const STORY0 = typeof STORY !== 'undefined' ? JSON.parse(JSON.stringify(STORY)) : null;
  /* 錯字修正包：DLC({ fix: [['錯字','正確'], ...] })，把題目、提示、注音、故事劇情裡的文字換掉 */
  const fixDeep = (o, F) => { if(typeof o === 'string'){ F.forEach(([a,b])=>{ if(a) o = o.split(a).join(b); }); return o; }
    if(Array.isArray(o)){ o.forEach((v,i)=>{ o[i] = fixDeep(v, F); }); return o; }
    if(o && typeof o === 'object'){ Object.keys(o).forEach(k=>{ o[k] = fixDeep(o[k], F); }); return o; } return o; };
  function apply(){
    const F = FILE_PACKS.concat(TEACHER_PACKS.filter(p=>p.on !== false)).flatMap(p=>Array.isArray(p.fix) ? p.fix.filter(x=>Array.isArray(x) && x.length===2).map(x=>[String(x[0]), String(x[1])]) : []);
    if(STORY0){ const s = JSON.parse(JSON.stringify(STORY0)); Object.keys(STORY).forEach(k=>delete STORY[k]); Object.assign(STORY, F.length ? fixDeep(s, F) : s); }
    ['zh','en'].forEach(l=>{ WORDS[l].forEach((t,i)=>{ t.length = 0; BASE.words[l][i].forEach(x=>t.push(x)); }); SENTENCES[l].length = 0; BASE.sent[l].forEach(x=>SENTENCES[l].push(x)); });
    OST.length = BASE.ostN;
    addedStages.forEach(id=>{ delete STAGE_NAME[id]; delete STAGE_TRACK[id]; }); addedStages.length = 0;
    [DLC_IMG, DLC_PRICE].forEach(o=>Object.keys(o).forEach(k=>delete o[k])); DLC_STAGE_IDS.length = 0;
    const seen = new Set();
    ['zh','en'].forEach(l=>{ WORDS[l].flat().forEach(x=>seen.add(l + '|w|' + x[0])); SENTENCES[l].forEach(x=>seen.add(l + '|s|' + x[0])); });
    const packs = FILE_PACKS.concat(TEACHER_PACKS.filter(p=>p.on !== false));
    packs.forEach(p=>{
      p.count = 0;
      const W = p.words || {}, S = p.sentences || {};
      ['zh','en'].forEach(l=>{
        (Array.isArray(W[l]) ? W[l] : []).forEach((tier, i)=>{ if(i > 2 || !Array.isArray(tier)) return;
          tier.forEach(x=>{ if(typeof x === 'string') x = [x, '']; if(!Array.isArray(x) || !x[0]) return; x[0] = String(x[0]).trim(); x[1] = String(x[1] || '');
            const k = l + '|w|' + x[0]; if(seen.has(k)) return; seen.add(k); WORDS[l][i].push(x); p.count++; }); });
        (Array.isArray(S[l]) ? S[l] : []).forEach(x=>{ if(typeof x === 'string') x = [x, '']; if(!Array.isArray(x) || !x[0]) return; x[0] = String(x[0]).trim(); x[1] = String(x[1] || '');
          const k = l + '|s|' + x[0]; if(seen.has(k)) return; seen.add(k); SENTENCES[l].push(x); p.count++; });
      });
      (p.music || []).forEach(m=>{ if(!m || !m.file) return; const n = m.no || hashN(p.id + '/' + (m.id || m.file));
        if(OST.some(t=>t.n===n)) return;
        OST.push({n, name:String(m.name || m.file), use:String(m.use || p.name || '擴充包音樂'), bpm:120, key:'C', minor:false, style:'calm', price:+m.price || 0, dlc:p.id});
        BGM_BUILTIN[n] = path(m.file); m.n = n; p.count++; });
      (p.stages || []).forEach(s=>{ if(!s || !s.img) return; const id = 'dlc_' + String(s.id || s.img).replace(/[^\w㐀-鿿-]/g,'');
        if(STAGE_NAME[id] && !addedStages.includes(id)) return;
        STAGE_NAME[id] = String(s.name || '擴充包場地'); DLC_IMG[id] = path(s.img); if(+s.price) DLC_PRICE[id] = +s.price;
        const mu = s.music && (p.music || []).find(m=>m.id===s.music); if(mu && mu.n) STAGE_TRACK[id] = mu.n; else if(+s.track) STAGE_TRACK[id] = +s.track;
        addedStages.push(id); DLC_STAGE_IDS.push(id); p.count++; });
    });
    if(F.length)   /* 錯字修正放最後：原本的字庫和擴充包的字都會修正 */ ['zh','en'].forEach(l=>{ WORDS[l].forEach(t=>t.forEach((x,i)=>{ t[i] = fixDeep(JSON.parse(JSON.stringify(x)), F); })); SENTENCES[l].forEach((x,i)=>{ SENTENCES[l][i] = fixDeep(JSON.parse(JSON.stringify(x)), F); }); });
    /* 文本模式：收集全部擴充包裡的文本 */
    const TX = []; packs.forEach(p=>(Array.isArray(p.texts) ? p.texts : []).forEach((x, k)=>{ if(!x || !x.text) return; const text = String(x.text).trim(); if(!text) return;
      TX.push({title:String(x.title || p.name || '文本').trim(), text, from:p.src === 'file' ? '📁 ' + (p.file || p.name || '') : '✍️ 管理者貼上', pack:p.id, k}); if(p.texts) p.count++; }));
    window.DLC_TEXTS = TX; if(typeof window.txRefresh === 'function') window.txRefresh();
    if(typeof cur !== 'undefined' && cur === 'shopScreen' && typeof buildShop === 'function') buildShop();
    if($('#admOv') && $('#admOv').classList.contains('on')) dlcAdmList();
  }
  window.dlcApply = apply;

  const loadScript = src => new Promise((ok, no)=>{ const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  async function loadFiles(){
    let names = null;
    if(!(window.claude && window.claude.use) && location.protocol !== 'file:'){
      try{ const r = await fetch('api.php?op=dlclist', {cache:'no-store'}); const j = await r.json(); if(j && Array.isArray(j.files)) names = j.files; }catch(e){}
    }
    if(!names){ try{ await loadScript('dlc/list.js?t=' + Date.now()); }catch(e){} names = Array.isArray(window.DLC_FILES) ? window.DLC_FILES : []; }
    for(const f of names){
      if(/\.txt$/i.test(f) && !/說明|readme|更新/i.test(f)){ await loadTxt(f); continue; }   // 文本檔（文本模式用）
      if(!/\.js$/i.test(f) || /^list\.js$/i.test(f)) continue;
      curFile = f;
      const n0 = FILE_PACKS.length + LOAD_N.n; try{ await loadScript('dlc/' + encodeURIComponent(f) + '?t=' + Date.now()); if(FILE_PACKS.length + LOAD_N.n === n0) LOAD_ERR.push(f); }catch(e){ LOAD_ERR.push(f); }   /* 檔案有錯字時 DLC() 不會被呼叫 */
    }
    curFile = ''; apply();
  }
  /* 文本檔：dlc 資料夾裡的 .txt（UTF-8 或 Big5 都可以）。第一行寫「# 標題」或「標題：xxx」就用它當標題，沒寫就用檔名 */
  async function loadTxt(f){
    try{ let buf;
      try{ const r = await fetch('dlc/' + encodeURIComponent(f) + '?t=' + Date.now()); if(!r.ok) throw 0; buf = await r.arrayBuffer(); }
      catch(e){ buf = await new Promise((ok, no)=>{ const x = new XMLHttpRequest(); x.open('GET', 'dlc/' + encodeURIComponent(f)); x.responseType = 'arraybuffer'; x.onload = ()=>x.response && x.response.byteLength ? ok(x.response) : no(0); x.onerror = ()=>no(0); x.send(); }); }   // 單機版（直接開檔案）：fetch 不能讀本機檔，改用 XHR
      let t; try{ t = new TextDecoder('utf-8', {fatal:true}).decode(buf); }catch(e){ t = new TextDecoder('big5').decode(buf); }
      t = t.replace(/^\uFEFF/, '').replace(/\r/g, '');
      let title = f.replace(/\.txt$/i, '').replace(/^文本[_＿\-\s]*/, '');
      const m = t.match(/^\s*(?:#\s*|標題[：:]\s*)(.+)\n/); if(m){ title = m[1].trim(); t = t.slice(m[0].length); }
      if(!t.trim()) return;
      const p = {id:'txt:' + f, name:'文本：' + title, file:f, src:'file', texts:[{title, text:t.trim()}]};
      const i = FILE_PACKS.findIndex(x=>x.id===p.id); if(i >= 0) FILE_PACKS[i] = p; else FILE_PACKS.push(p);
    }catch(e){ LOAD_ERR.push(f); }
  }
  async function loadTeacher(){
    try{ const db = await getDB(); if(!db) return; const d = await db.doc('school/dlc').get(); const v = d && d.exists && d.data();
      TEACHER_PACKS = v && Array.isArray(v.packs) ? v.packs : []; apply(); }catch(e){}
  }
  window.dlcReady = (async ()=>{ await loadFiles(); await loadTeacher(); })();

  /* ═════════════ 教師管理 → 📦 擴充包 ═════════════ */
  const esc2 = t => String(t ?? '').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const cnt = p => { const W = p.words || {}, S = p.sentences || {}, n = a => (a || []).reduce((s, t)=>s + (Array.isArray(t) ? t.length : 0), 0);
    const zw = n(W.zh), ew = n(W.en), zs = (S.zh || []).length, es = (S.en || []).length, mu = (p.music || []).length, st = (p.stages || []).length;
    const tx = (p.texts || []).length;
    return [tx && `📄 文本 ${tx} 篇`, zw && `中文詞 ${zw}`, ew && `英文單字 ${ew}`, zs && `中文句子 ${zs}`, es && `英文句子 ${es}`, mu && `🎵 音樂 ${mu}`, st && `🏟️ 場地 ${st}`].filter(Boolean).join('、') || '（沒有內容）'; };
  function dlcAdmList(){
    const box = $('#admDlcList'); if(!box) return;
    const rows = FILE_PACKS.map(p=>({p, src:'📁 dlc 資料夾', file:p.file})).concat(TEACHER_PACKS.map((p, i)=>({p, src:'✍️ 老師匯入', i})));
    box.innerHTML = !rows.length ? '<div class="adm-note">目前沒有擴充包。可以在下面匯入字彙，或把擴充包檔放進 dlc 資料夾。</div>'
      : '<div class="adm-row adm-dlc adm-h"><b>擴充包</b><b>來源</b><b>內容</b><b></b></div>' + rows.map(r=>`<div class="adm-row adm-dlc"><span>${esc2(r.p.name || r.p.id)}${r.p.on === false ? '（停用）' : ''}</span><span>${r.src}${r.file ? '<br><small>' + esc2(r.file) + '</small>' : ''}</span><span>${cnt(r.p)}</span><span>${r.i === undefined ? '<small class="adm-note">要移除請刪掉 dlc 裡的檔案</small>' : `<button class="adm-dlc-dl" data-i="${r.i}">⬇ 下載成檔案</button><button class="adm-dlc-tg" data-i="${r.i}">${r.p.on === false ? '啟用' : '停用'}</button><button class="adm-dlc-del" data-i="${r.i}">刪除</button>`}</span></div>`).join('')
      + (LOAD_ERR.length ? `<div class="adm-note" style="color:#ff8a8a">⚠ 這些擴充包檔讀不到或有錯字：${LOAD_ERR.map(esc2).join('、')}</div>` : '');
    box.querySelectorAll('.adm-dlc-del').forEach(b=>b.onclick = async ()=>{ if(b.dataset.sure !== '1'){ b.dataset.sure = '1'; b.textContent = '確定刪除？'; return; }
      const nx = TEACHER_PACKS.filter((_, j)=>j !== +b.dataset.i); if(await saveTeacher(nx)) admMsg('✓ 已刪除擴充包', true); });
    box.querySelectorAll('.adm-dlc-tg').forEach(b=>b.onclick = async ()=>{ const nx = TEACHER_PACKS.map((p, j)=>j === +b.dataset.i ? Object.assign({}, p, {on: p.on === false}) : p); if(await saveTeacher(nx)) admMsg('✓ 已更新', true); });
    box.querySelectorAll('.adm-dlc-dl').forEach(b=>b.onclick = ()=>packDown(TEACHER_PACKS[+b.dataset.i]));
  }
  window.dlcAdmList = dlcAdmList;
  window.dlcTeacher = {packs:()=>TEACHER_PACKS, save:packs=>saveTeacher(packs), ready:()=>window.dlcReady};   // 文本模式的管理者分頁用
  async function saveTeacher(packs){
    try{ const db = await getDB(); if(!db) throw new Error(typeof NOCONN === 'string' ? NOCONN : '沒有連線'); await db.doc('school/dlc').set({packs, t:Date.now()}); TEACHER_PACKS = packs; apply(); dlcAdmList(); return true; }
    catch(e){ admMsg('儲存失敗：' + (e && e.message || e) + '（也可以按「下載成擴充包檔」放進 dlc 資料夾）'); return false; }
  }
  async function fileDown(name, text, type){
    const b = new Blob([text], {type});
    const dl = window.claude && window.claude.use ? await window.claude.use('downloads').catch(()=>null) : null;
    if(dl){ try{ await dl.save({filename:name, data:b}); return; }catch(e){ if(e && e.code === 'declined') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function packDown(p){ if(!p) return; const q = Object.assign({}, p); delete q.src; delete q.count; delete q.on; delete q.t;
    fileDown(`字彙包_${String(p.name || p.id).replace(/[\\/:*?"<>|\s]/g,'_')}.js`, `// 中英快打 擴充包（放進遊戲的 dlc 資料夾即可）\nDLC(${JSON.stringify(q, null, 1)});\n`, 'text/javascript;charset=utf-8'); }

  /* CSV／Excel 貼上 → 字彙包。欄位：題目,提示,級別,語言,注音（只有「題目」一欄也可以，其他自動判斷） */
  function autoTier(w, l){
    if(l === 'zh'){ if(/[，。？！：、,.?!]/.test(w) || [...w].length > 6) return 's'; const n = [...w].length; return n <= 2 ? 0 : n === 3 ? 1 : 2; }
    if(/[\s,.?!']/.test(w.trim())) return 's'; return w.length <= 5 ? 0 : w.length <= 8 ? 1 : 2;
  }
  function parseWords(txt){
    const out = {words:{zh:[[],[],[]], en:[[],[],[]]}, sentences:{zh:[], en:[]}}, bad = []; let head = null, n = 0;
    String(txt).replace(/^﻿/, '').split(/\r?\n/).forEach((line, i)=>{
      if(!line.trim()) return;
      const f = (line.includes('\t') ? line.split('\t') : line.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(x=>x.replace(/,$/, ''))).map(x=>x.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
      if(f.some(x=>/^(題目|字詞|單字|提示|級別|語言|注音|word|hint|level|lang)$/i.test(x))){
        head = f.map(x=>/題目|字詞|單字|^word$/i.test(x) ? 'w' : /提示|意思|翻譯|hint/i.test(x) ? 'h' : /級|level/i.test(x) ? 'lv' : /語言|lang/i.test(x) ? 'l' : /注音|zhuyin/i.test(x) ? 'zo' : ''); return; }
      let w = '', h = '', lv = '', l = '', zo = '';
      if(head) head.forEach((k, j)=>{ const v = f[j] || ''; if(k === 'w') w = v; else if(k === 'h') h = v; else if(k === 'lv') lv = v; else if(k === 'l') l = v; else if(k === 'zo') zo = v; });
      else { w = f[0] || ''; h = f[1] || ''; lv = f[2] || ''; l = f[3] || ''; zo = f[4] || ''; }
      if(!w) return;
      l = /英|en/i.test(l) ? 'en' : /中|zh/i.test(l) ? 'zh' : isZh(w) ? 'zh' : 'en';
      let t = /句/.test(lv) || /^4$/.test(lv) ? 's' : /^[123]$/.test(lv.replace(/級/, '')) ? +lv.replace(/級/, '') - 1 : autoTier(w, l);
      if(l === 'zh' && !isZh(w)){ bad.push(i + 1); return; }
      const z = {}; zo.split(/[\s;；、]+/).forEach(x=>{ const m = x.match(/^(.)[:：=](.+)$/); if(m) z[m[1]] = m[2]; });
      const row = Object.keys(z).length ? [w, h, z] : [w, h];
      if(t === 's') out.sentences[l].push(row); else out.words[l][t].push(row); n++;
    });
    return {pack:out, n, bad};
  }
  let pending = null;
  function preview(){
    const txt = $('#admDlcTxt').value; if(!txt.trim()) return admMsg('請先貼上字彙，或選一個 CSV 檔');
    const {pack, n, bad} = parseWords(txt); if(!n) return admMsg('沒有讀到任何字彙，請確認格式');
    pending = pack; const W = pack.words, S = pack.sentences, sm = a => a.slice(0, 8).map(x=>esc2(x[0])).join('、') + (a.length > 8 ? '…' : '');
    const line = (t, a) => a.length ? `<div><b>${t}（${a.length}）</b>：${sm(a)}</div>` : '';
    $('#admDlcPv').innerHTML = `<div class="adm-note">共 ${n} 題${bad.length ? `；第 ${bad.join('、')} 行看不懂，已略過` : ''}。確認沒問題請按「✓ 確定加入」。</div>`
      + line('中文 第1級（兩字詞）', W.zh[0]) + line('中文 第2級（三、四字詞）', W.zh[1]) + line('中文 第3級（成語）', W.zh[2]) + line('中文句子', S.zh)
      + line('英文 第1級', W.en[0]) + line('英文 第2級', W.en[1]) + line('英文 第3級', W.en[2]) + line('英文句子', S.en)
      + '<div class="adm-form"><button class="btn-primary" id="admDlcOk">✓ 確定加入</button></div>';
    $('#admDlcOk').onclick = async ()=>{
      const name = $('#admDlcName').value.trim() || `老師字彙包 ${new Date().toLocaleDateString('zh-TW')}`;
      const p = Object.assign({id:'t' + Date.now(), name, t:Date.now()}, pending);
      if(await saveTeacher(TEACHER_PACKS.concat([p]))){ admMsg(`✓ 已加入「${name}」，下一場遊戲就會出現這些題目`, true); $('#admDlcTxt').value = ''; $('#admDlcPv').innerHTML = ''; pending = null; }
    };
  }
  function tpl(){
    const rows = [['題目','提示','級別','語言','注音'],['書包','schoolbag','1','中文',''],['長頸鹿','giraffe','2','中文','長:ㄔㄤˊ'],['一石二鳥','kill two birds with one stone','3','中文',''],
      ['我每天都會練習打字。','I practice typing every day.','句子','中文',''],['apple','蘋果','','',''],['elephant','大象','','',''],['I like to read books.','我喜歡讀書。','','','']];
    fileDown('字彙包範本.csv', '﻿' + rows.map(r=>r.map(v=>/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  }
  function bind(){
    if(!$('#admDlcGo')) return;
    $('#admDlcGo').onclick = preview; $('#admDlcTpl').onclick = tpl;
    $('#admDlcFile').onchange = e=>{ const f = e.target.files[0]; if(!f) return; const rd = new FileReader(); rd.onload = ()=>{ const t = rd.result;
      if(/\uFFFD/.test(t)){ const r2 = new FileReader(); r2.onload = ()=>{ $('#admDlcTxt').value = r2.result; }; r2.readAsText(f, 'big5'); return; }
      $('#admDlcTxt').value = t; if(!$('#admDlcName').value) $('#admDlcName').value = f.name.replace(/\.[^.]+$/, ''); admMsg('已讀入檔案，按「預覽」確認內容', true); }; rd.readAsText(f, 'utf-8'); e.target.value = ''; };
    document.querySelectorAll('.adm-tab[data-at="dlc"]').forEach(b=>b.addEventListener('click', ()=>{ loadTeacher().then(dlcAdmList); dlcAdmList(); }));
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
})();
