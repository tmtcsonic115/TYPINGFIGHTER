'use strict';
/* ═══════════════════════════════════════════════════════════
   中英快打 TYPE & FIGHT — 快打方塊式中英打字遊戲
   © 2026 蔣育霖老師 版權所有。本程式、圖像、音樂與劇本未經作者書面同意，不得複製、修改、散布或作商業使用。
   ═══════════════════════════════════════════════════════════ */
const $ = s => document.querySelector(s);
/* ── 版權標示（防盜用）：作者名稱只要改這一行 ── */
const TF_COPY = '© 2026 蔣育霖老師';
const TEACHER_RANK_NAME = '蔣師好棒棒';
const TF_VER = '20261203c'; setTimeout(()=>{ const e = document.getElementById('tfVer'); if(e) e.textContent = '版本 ' + TF_VER; }, 0);   // 標題畫面顯示版本，方便確認 NAS／電腦版是不是最新   // 老師帳號在排行榜上顯示的名字（老師也參加排名）
(function(){ try{ console.log('%c中英快打 TYPE & FIGHT%c\n' + TF_COPY, 'font:900 22px sans-serif;color:#ffb000', 'font:14px sans-serif;color:#c9a0ff'); }catch(e){}
  const put = () => { document.querySelectorAll('[data-tfc]').forEach(el => { el.textContent = TF_COPY; });   // 版權字被刪掉或改掉就自動補回
    if(!document.querySelector('#tfCopy')){ const d = document.createElement('div'); d.id = 'tfCopy'; d.dataset.tfc = '1'; d.className = 'tf-copy'; document.body.appendChild(d); d.textContent = TF_COPY; } };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put(); setInterval(put, 15000); })();
const asset = p => (window.EMBED && window.EMBED[p.split('?')[0]]) || p;   // 單機版會把圖片內嵌在 EMBED
let COLS = 6, ROWS = 11;   // 對戰：6×11；練習模式改為橫向 14×7
const CLIST = ['R','G','B','Y'];
const PAL = {
  R:{a:'#ff8a9a',b:'#e8193c',d:'#7d0a1f'},
  G:{a:'#8ff5ae',b:'#1fb859',d:'#0b5a2a'},
  B:{a:'#8fd0ff',b:'#1f7fe0',d:'#0b3b75'},
  Y:{a:'#fff09a',b:'#f2b705',d:'#7a5600'},
  K:{a:'#c9c4d6',b:'#7d7590',d:'#3a3448'},   // 對手丟來的灰色方塊
  S:{a:'#fff6b0',b:'#ffb300',d:'#8a4b00'},   // ★ 金色大絕招方塊
};

/* ── 角色（atk = 攻擊倍率；pattern = 送給對手的倒數方塊排列） ── */
const CHARS = [
  {id:'fox',     name:'霓虹橘狐',    en:'FOX',       type:'速攻型', atk:1.10, special:'字母漩渦', pattern:['RRRRRR','GGGGGG','BBBBBB','YYYYYY']},
  {id:'cat',     name:'虎斑貓武術家',  en:'TABBY CAT', type:'均衡型', atk:1.00, special:'雲紋掌',   pattern:['RGBYRG','GBYRGB','BYRGBY','YRGBYR']},
  {id:'rabbit',  name:'白兔學者',en:'RABBIT',    type:'魔法型', atk:1.15, special:'知識爆炸', pattern:['RRBBRR','RRBBRR','YYGGYY','YYGGYY']},
  {id:'corgi',   name:'柯基機械師',    en:'CORGI',     type:'防禦型', atk:0.95, special:'蒸汽齒輪', pattern:['RGRGRG','BYBYBY','RGRGRG','BYBYBY']},
  {id:'panda',   name:'小熊貓滑板手',  en:'RED PANDA', type:'街頭型', atk:1.05, special:'街舞連擊', pattern:['RRRGGG','BBBYYY','RRRGGG','BBBYYY']},
  {id:'otter',   name:'水獺速度鬥士',    en:'OTTER',     type:'水系型', atk:1.00, special:'急流打',   pattern:['BBBBBB','GGGGGG','BBBBBB','YYYYYY']},
  {id:'squirrel',name:'松鼠樹屋鬥士',    en:'SQUIRREL',  type:'敏捷型', atk:1.10, special:'閃電跳',   pattern:['YRYRYR','RYRYRY','GBGBGB','BGBGBG']},
  {id:'raccoon', name:'浣熊忍者',en:'RACCOON',   type:'暗殺型', atk:1.15, special:'忍術斬',   pattern:['GGBBGG','BGGGGB','GGBBGG','BGGGGB']},
  {id:'bear',    name:'棕熊格鬥家',    en:'BEAR',      type:'力量型', atk:1.20, special:'熊爪砸',   pattern:['YYYYYY','YYYYYY','RRRRRR','RRRRRR']},
  {id:'tiger',   name:'赤金虎拳王',en:'TIGER',     type:'猛攻型', atk:1.15, special:'猛虎衝',   pattern:['RRYYRR','YYRRYY','RRYYRR','YYRRYY']},
  {id:'penguin', name:'冰速企鵝鬥士',    en:'PENGUIN',   type:'冰系型', atk:1.00, special:'冰封術',   pattern:['BBGGBB','BBGGBB','GGBBGG','GGBBGG']},
  {id:'shiba',   name:'柴犬空手道家',    en:'SHIBA',     type:'格鬥型', atk:1.05, special:'猛犬牙擊', pattern:['RGBRGB','RGBRGB','YBGYBG','YBGYBG']},
  {id:'lion',    name:'金鬃獅王',    en:'LION KING', type:'最終頭目',atk:1.25,special:'獅吼波',  pattern:['YYYYYY','RBRBRB','BRBRBR','YYYYYY'], boss:true},
];
const charById = id => CHARS.find(c => c.id === id);
const STAGE_NAME = {fox:'霓虹夜市狐影擂台', cat:'夕陽屋頂功夫庭院', rabbit:'月下玉庭書院花園', corgi:'柯基蒸汽鍵盤工坊',
  panda:'紅熊貓街舞滑板廣場', otter:'陽光河畔水獺碼頭', squirrel:'秋日松鼠樹屋競技場', raccoon:'浣熊忍者霓虹天台',
  bear:'棕熊蜂蜜森林營地', tiger:'赤金虎紋拳擊擂台', penguin:'北極極光冰場', shiba:'櫻花晨曦空手道道場', lion:'雲上獅王王座競技場'};
const LINES = {fox:'夜市的燈都亮了，跟得上我的速度嗎？', cat:'屋頂上的修練可不輕鬆，讓我看看你的指法！',
  rabbit:'書院裡的考題很多，你準備好了嗎？', corgi:'我的蒸汽鍵盤已經暖機完畢！', panda:'跟上節拍，別讓方塊亂了節奏！',
  otter:'河水流得很快，你的手指也要一樣快！', squirrel:'樹屋上的橡果，掉得比你打字還快喔！', raccoon:'霓虹天台上，只有最快的忍者能勝出。',
  bear:'歡迎來到蜂蜜森林，不過我不會手下留情！', tiger:'冠軍擂台已經亮燈，拿出你的全力！', penguin:'極光下的冰場很滑，小心別打錯字！',
  shiba:'先行禮，再出拳。開始吧！', lion:'一路打到王座，很不錯。但王冠可不會輕易交出去！'};
// 故事模式：主角出發時說的話、對手被打敗後說的話（含一句打字小提醒）
const HERO_GO = {fox:'我會用最快的速度贏下這一場！', cat:'修練的成果，就在這一戰！', rabbit:'答案我都準備好了，開始吧！', corgi:'引擎全開，出發！',
  panda:'節奏我來帶，跟上囉！', otter:'順著水流，一口氣打完！', squirrel:'看我把字一個一個收集起來！', raccoon:'無聲無息，打完就走。',
  bear:'慢慢來比較快，我一個字都不會錯！', tiger:'全力出拳，絕不退縮！', penguin:'冷靜、準確，一路滑到終點！', shiba:'行禮完畢，請多指教！', lion:'王者也要繼續修練。'};
const WIN_LINE = {fox:'哇，你比夜市的跑馬燈還快！記得眼睛看螢幕，不要看鍵盤喔。', cat:'指法很穩！手指放回 F 和 J 的小凸點，就不容易打錯。',
  rabbit:'答對了！先求準確，速度自然會變快。', corgi:'我的蒸汽鍵盤都冒煙了！你的節奏真好。', panda:'節拍抓得好！打字跟跳舞一樣要有規律。',
  otter:'像河水一樣順暢！遇到不會的字，先看提示再打。', squirrel:'收集到好多字了！每天練一點點就會進步。', raccoon:'被你看穿了……專心的人最強。',
  bear:'不錯不錯，穩穩打才是真本事。', tiger:'好拳！手腕放鬆，打字才會又快又久。', penguin:'在冰上也沒滑倒！姿勢坐正，打字更輕鬆。',
  shiba:'承讓了！錯了不要急，刪掉重打就好。', lion:'你贏得了王冠……不，你贏得的是一路練習的成果！'};
const storyLv = idx => [1,1,2,2,3,3,4][idx] || 4;     // 故事模式 v2：第 1–2 章①、3–4 章②、5–6 章③、第 7 章（獅王隱藏章）④
const POSES = ['idle','hurt','attack','win','lose','special'];
// 角色圖 2026-11-28 換成新的去背版本，?v=2 避免瀏覽器用舊圖
const imgAct = (id,p) => asset(`img/act/${id}_${p}.webp?v=4`);
const imgFront = id => asset(`img/front/${id}.webp?v=2`);
const imgFace = id => asset(`img/face/${id}.webp?v=2`);
const imgStage = id => (window.DLC_IMG && DLC_IMG[id]) || asset(`img/stage/${id}.webp`);   /* 擴充包場地圖片在 dlc 資料夾 */
const dlcStageIds = () => window.DLC_STAGE_IDS || [];   /* 擴充包（dlc.js）加的場地 */

/* ── 儲存（瀏覽器可能封鎖 localStorage，全部包 try） ── */
/* 帳號紀錄：訪客的紀錄只放在記憶體（重新整理就歸零），登入後存到 Claude 帳號、可延續 */
const ACC_KEYS = ['tf_progress','tf_lion','tf_unlocked','tf_records','tf_story_done','tf_true','tf_lights','tf_coins','tf_met','tf_chbest','tf_prbest','tf_music','tf_chrecs','tf_certs','tf_stages','tf_gacc','tf_diag','tf_ach','tf_ach_stats','tf_ach_title'];   // tf_diag：打字診斷（前測／後測）紀錄
let SAVE = {}, Cloud = null, cloudTimer = null;
/* 存檔版本與升級：改版時只「新增或轉換」欄位，絕不刪除舊資料；不認得的欄位原樣保留。
   之後改版若需要轉換舊存檔，就在 migrateSave 裡加一段 if(v < 新版本){ … }，並把 SAVE_VER 加 1 */
const SAVE_VER = 2;
function migrateSave(s){
  s = s && typeof s==='object' && !Array.isArray(s) ? s : {};
  const v = +s._v || 1;
  if(v < 2){   /* v1 → v2：清單欄位一定是陣列、金幣是數字、壞掉的故事進度歸零（其他紀錄不動） */
    ['tf_unlocked','tf_records','tf_story_done','tf_true','tf_met','tf_chrecs','tf_certs','tf_music','tf_stages'].forEach(k=>{ if(k in s && !Array.isArray(s[k])) s[k] = s[k] ? [].concat(s[k]) : []; });
    if('tf_coins' in s) s.tf_coins = Math.max(0, Math.floor(+s.tf_coins || 0));
    if(s.tf_progress && (typeof s.tf_progress!=='object' || !s.tf_progress.hero || !Array.isArray(s.tf_progress.route))) s.tf_progress = null;
  }
  s._v = Math.max(v, SAVE_VER);   /* 舊版遊戲讀到新存檔也不會把版本降回去 */
  return s;
}
const localGet = (k,d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e) { return d; } };
const lsGet = (k,d) => ACC_KEYS.includes(k) ? (k in SAVE ? JSON.parse(JSON.stringify(SAVE[k])) : d) : localGet(k,d);
const lsSet = (k,v) => {
  if(ACC_KEYS.includes(k)){ SAVE[k] = v===undefined ? null : JSON.parse(JSON.stringify(v)); if(Cloud){ clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudSave, 600); } return; }
  try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {}
};
function cloudSave(){ if(Cloud) Cloud.doc.update({save:SAVE, t:Date.now()}).catch(()=>toast('⚠️ 紀錄同步失敗，稍後會再試')); }
const CFG = Object.assign({diff:'normal', qd:'normal', zy:true, chTime:60, lv:1, lang:'zh', sfx:70, bgm:45, music:true, hint:true, practice:{lang:'zh', time:60, speed:'normal', hero:'fox', lv:1}}, lsGet('tf_cfg', {}));
CFG.diff = 'normal'; if(CFG.practice) CFG.practice.speed = 'normal';   // 2026-12-01：所有模式取消速度選項，一律「中」
if(!CFG.zyV){ CFG.zy = true; CFG.zyV = 1; }   // 注音輔助預設開啟（舊設定也改成開啟一次）
CFG.reduced = false; delete CFG.useCustom; delete CFG.custom;
const saveCfg = () => lsSet('tf_cfg', CFG);
let progress = lsGet('tf_progress', null);     // {hero, chapter}
let lionOpen = lsGet('tf_lion', false);
// 一開始只開放 6 位角色，其他要在故事或街機模式打敗對方才解鎖（獅王仍是破關後解鎖）
const START_CHARS = ['fox','cat','rabbit','corgi','panda','otter'];
let unlocked = [...new Set(START_CHARS.concat(lsGet('tf_unlocked', null) || []))];   // 舊存檔先補齊初始 6 位
const isOpen = id => Teacher || Dev || (id==='lion' ? lionOpen : unlocked.includes(id));   // 老師登入：全部解鎖
let records = lsGet('tf_records', []);
let chBest = lsGet('tf_chbest', {}), chRecs = lsGet('tf_chrecs', []), certs = lsGet('tf_certs', []);
function reloadSave(){   // 登入／登出後，重新讀取所有紀錄
  progress = lsGet('tf_progress', null); lionOpen = lsGet('tf_lion', false);
  unlocked = [...new Set(START_CHARS.concat(lsGet('tf_unlocked', null) || []))];
  records = lsGet('tf_records', []); storyDone = lsGet('tf_story_done', []); trueDone = lsGet('tf_true', []);
  coins = lsGet('tf_coins', 0); met = lsGet('tf_met', []); chBest = lsGet('tf_chbest', {}); chRecs = lsGet('tf_chrecs', []); certs = lsGet('tf_certs', []); musicOwned = lsGet('tf_music', []); stageOwned = lsGet('tf_stages', []);
  if(cur==='menuScreen') show('menuScreen');
}
/* ═════════════ 班級座號登入（學生）／老師帳號管理 ═════════════
   紀錄存在這個遊戲的共用資料庫：accounts/<班級>-<座號> = {cls, seat, pw(雜湊), save, t}；老師密碼 school/teacher
   限制：每位玩家仍需用 Claude 帳號開啟（分享權限要「可參與 Contributor」才能存檔）；密碼為簡單防護 */
let DB = null, Teacher = false, Dev = false;
const DEV_HASH = '986d44a0daaf988538c97e88b531f27986e7d1a0cc7eee1408bebd048181ca67';   // 開發人員 admin 的密碼雜湊
/* NAS 版：沒有 Claude 環境時，改用同資料夾的 api.php 存檔（介面和 Claude 資料庫相同） */
function nasDB(){
  let token = '';   // 登入後伺服器發的通行證（NAS v2：學生只能改自己的存檔，帳號管理要老師登入）
  const call = async (op, q, body) => { const h = {'X-TF-Token': token}; const r = await fetch(`api.php?op=${op}&${q}${token ? '&tk=' + token : ''}`, body===undefined ? {cache:'no-store', headers:h} : {method:'POST', headers:Object.assign(h, {'Content-Type':'application/json'}), body:JSON.stringify(body)}); if(!r.ok && r.status!==429){ let m = 'api ' + r.status; try{ const j = await r.json(); if(j && j.error) m = j.error; }catch(e){} throw new Error(m); } const t = await r.text(); try{ return JSON.parse(t); }catch(e){ throw new Error(/^\s*<\?php/.test(t) ? 'NAS 沒有執行 PHP（請照安裝說明第三步開啟 Web Station 的 PHP）' : '連不到遊戲資料夾裡的 api.php（請確認是從 NAS 網址打開遊戲，而且 api.php 和 index.html 放在同一層）'); } };   // 伺服器回的不是 JSON：說清楚是哪裡出問題
  const docRef = path => ({ id: path.split('/')[1],
    get: async ()=>{ const j = await call('get', 'path=' + encodeURIComponent(path)); return {exists:j.exists, id:path.split('/')[1], data:()=>j.data}; },
    set: d => call('set', 'path=' + encodeURIComponent(path), d), update: d => call('update', 'path=' + encodeURIComponent(path), d), delete: () => call('delete', 'path=' + encodeURIComponent(path), {}) });
  return { login: async b => { const j = await call('login', '', b); if(j.ok) token = j.token; return j; }, logout: ()=>{ if(token) call('logout', '', {}).catch(()=>{}); token = ''; },
    doc: docRef, collection: col => ({ doc: id => docRef(`${col}/${id}`), get: async ()=>({docs:(await call('list', 'col=' + col)).map(x=>({id:x.id, data:()=>x.data}))}) }) };
}
let NAS = false, NASROOM = false;   /* NASROOM：伺服器支援網路對戰房號 */
let NOCONN = '無法連線存檔伺服器：請從學校 NAS 網址開啟遊戲（不能直接點開 index.html）';
async function getDB(){ if(DB) return DB; const c = window.claude;
  if(c && c.use){ DB = await c.use('db'); return DB; }
  let r = null, t = '';   // 連不到時說清楚是哪裡出問題，方便在 NAS 上修正
  try{ r = await fetch('api.php?op=ping', {cache:'no-store'}); t = await r.text(); const j = JSON.parse(t); if(j && j.app==='typefight'){ NAS = true; NASROOM = !!j.room; DB = nasDB(); } else if(j && j.error) NOCONN = '存檔伺服器錯誤：' + j.error; }
  catch(e){ if(location.protocol!=='file:' && r){
    if(r.status===404) NOCONN = '找不到 api.php：請確認 api.php 和 index.html 放在同一個資料夾';
    else if(t.includes('<?php')) NOCONN = 'NAS 沒有執行 PHP：請在 Web Station 為這個資料夾開啟 PHP（7.1 以上）';
    else NOCONN = `存檔伺服器錯誤（代碼 ${r.status}）：請用瀏覽器打開遊戲網址的 setup.html（安裝精靈）查看原因`; } 
    else if(location.protocol!=='file:' && !r) NOCONN = '連不到 NAS 存檔伺服器（網路斷線、NAS 暫時沒回應，或 api.php 讀不到）：請按 Ctrl+F5 重新整理再試；仍不行請用瀏覽器打開 api.php?op=ping 看看'; }
  return DB; }
function sha256js(bytes){   /* NAS 用 http 開啟時瀏覽器不給 crypto.subtle，改用這個（結果完全相同） */
  const K = [], H = [], isP = n => { for(let f = 2; f * f <= n; f++) if(n % f === 0) return false; return true; }; let pn = 0;
  for(let c = 2; pn < 64; c++) if(isP(c)){ if(pn < 8) H[pn] = (Math.pow(c, 1/2) * 2**32) | 0; K[pn++] = (Math.pow(c, 1/3) * 2**32) | 0; }
  const l = bytes.length, m = new Uint8Array(((l + 9 + 63) >> 6) << 6); m.set(bytes); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(m.length - 4, l * 8); dv.setUint32(m.length - 8, Math.floor(l / 2**29));
  const w = new Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  for(let o = 0; o < m.length; o += 64){
    for(let i = 0; i < 64; i++) w[i] = i < 16 ? dv.getUint32(o + i * 4) : (w[i-16] + (r(w[i-15],7) ^ r(w[i-15],18) ^ (w[i-15] >>> 3)) + w[i-7] + (r(w[i-2],17) ^ r(w[i-2],19) ^ (w[i-2] >>> 10))) | 0;
    let [a, b, c, d, e, f, g, h] = H;
    for(let i = 0; i < 64; i++){ const t1 = (h + (r(e,6) ^ r(e,11) ^ r(e,25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a,2) ^ r(a,13) ^ r(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
async function pwHash(id, pw){ const data = new TextEncoder().encode('tf|' + id + '|' + pw);
  if(!(window.crypto && crypto.subtle)) return sha256js(data);
  const b = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
const accId = (c, n) => `${String(c).trim()}-${String(+n)}`;
function accMsg(t, ok){ const el = $('#accMsg'); el.textContent = t; el.style.color = ok ? '#8f8' : '#ff8a8a'; }
function openLogin(){ $('#accOv').classList.add('on'); accMsg('', true); accTab(Teacher ? 'teacher' : 'student'); setTimeout(()=>$('#accCls').focus(), 50); }
function accTab(t){ $('#accOv').dataset.tab = t; document.querySelectorAll('.acc-tab').forEach(b=>b.classList.toggle('on', b.dataset.t===t)); if(t==='teacher') teacherFirstCheck(); setTimeout(()=>{ const f = {student:'#accCls', staff:'#accSUser', teacher:'#accTUser', dev:'#accDUser'}[t]; if(f && $(f)) $(f).focus(); }, 30); }
async function teacherFirstCheck(){   /* 還沒有老師帳號：提示第一次使用的人自己設定（沒有預設帳號密碼） */
  let first = false; try { const db = await getDB(); if(db){ const snap = await db.doc('school/teacher').get(); first = !snap.exists; } } catch(e){}
  $('#accTHint').style.display = first ? '' : 'none'; $('#accTGo').textContent = first ? '設定並登入' : '管理者登入'; if(first && !$('#accTUser').value) $('#accTUser').value = 'admin';
}
async function studentLogin(){
  const c = $('#accCls').value.trim(), n = $('#accSeat').value.trim(), pw = $('#accPw').value;
  if(!c || !n || !pw) return accMsg('請輸入班級、座號和密碼');
  const db = await getDB(); if(!db) return accMsg(NOCONN);
  try {
    const id = accId(c, n), doc = db.collection('accounts').doc(id); let d;
    if(NAS){ const j = await db.login({kind:'student', id, h: await pwHash(id, pw)}); if(!j.ok) return accMsg(j.error || '登入失敗'); d = j.data; }   // NAS：由伺服器檢查密碼
    else { const snap = await doc.get();
      if(!snap.exists) return accMsg('找不到這個帳號，請老師先建立');
      d = snap.data(); if(d.pw !== await pwHash(id, pw)) return accMsg('密碼不正確'); }
    clearTimeout(cloudTimer); SAVE = migrateSave(d.save && !Array.isArray(d.save) ? JSON.parse(JSON.stringify(d.save)) : {}); Cloud = {doc, name:`${d.cls} 班 ${d.seat} 號${d.name ? ' ' + d.name : ''}`, acc:{cls:d.cls, seat:d.seat, email:d.email||''}, dgv:d.dgv||{}};   /* dgv：老師重設過的診斷時間 */ Teacher = false; gaStreak = 0; gaLoad();
    reloadSave(); loginUI(); $('#accOv').classList.remove('on'); $('#accPw').value = ''; Snd.win(); toast(`✅ ${Cloud.name} 登入成功，紀錄會自動保存`);
  } catch(e){ accMsg('登入失敗，請稍後再試'); }
}
/* 老師帳號（管理者建立）：存在 accounts/T_帳號，和學生一樣有自己的存檔、成績；商店有老師優惠 */
const staffId = u => 'T_' + String(u).trim();
async function staffLogin(){
  const u = $('#accSUser').value.trim(), pw = $('#accSPw').value;
  if(!u || !pw) return accMsg('請輸入老師帳號和密碼');
  if(!/^[A-Za-z0-9_-]{1,30}$/.test(u)) return accMsg('老師帳號只能用英文字母、數字');
  const db = await getDB(); if(!db) return accMsg(NOCONN);
  try {
    const id = staffId(u), doc = db.collection('accounts').doc(id); let d;
    if(NAS){ const j = await db.login({kind:'student', id, h: await pwHash(id, pw)}); if(!j.ok) return accMsg(/找不到/.test(j.error||'') ? '找不到這個老師帳號，請管理者先建立' : (j.error || '登入失敗')); d = j.data; }
    else { const snap = await doc.get(); if(!snap.exists) return accMsg('找不到這個老師帳號，請管理者先建立'); d = snap.data(); if(d.pw !== await pwHash(id, pw)) return accMsg('密碼不正確'); }
    if(!d || d.role !== 'teacher') return accMsg('這不是老師帳號');
    clearTimeout(cloudTimer); SAVE = migrateSave(d.save && !Array.isArray(d.save) ? JSON.parse(JSON.stringify(d.save)) : {});
    Cloud = {doc, name:`${d.name || u} 老師`, acc:{cls:'教師', seat:'', email:d.email||''}, dgv:d.dgv||{}, teacher:true, user:u}; Teacher = false; Dev = false; gaStreak = 0; gaLoad();
    reloadSave(); loginUI(); $('#accOv').classList.remove('on'); $('#accSPw').value = ''; Snd.win(); toast(`✅ ${Cloud.name} 登入成功，紀錄會自動保存`);
  } catch(e){ accMsg('登入失敗，請稍後再試'); }
}
/* 管理者（原本的「老師登入」）：建立老師、學生名單與資料 */
async function teacherLogin(){
  const tu = $('#accTUser').value.trim(), pw = $('#accTPw').value; if(!tu || !pw) return accMsg('請輸入管理者帳號和密碼');
  const db = await getDB(); if(!db) return accMsg(NOCONN);
  try {
    const h = await pwHash('teacher:' + tu, pw);
    if(NAS){ const j = await db.login({kind:'teacher', user:tu, h, setup: pw.length >= 4}); if(!j.ok) return accMsg(j.error || '登入失敗'); if(j.first) toast('✅ 管理者帳號密碼設定完成，請記得到後台更改密碼'); }
    else { const doc = db.doc('school/teacher'), snap = await doc.get();
    if(!snap.exists){   // 第一次：由遊戲擁有者設定老師密碼
      if(!NAS){ const u = await window.claude.use('user'); if(!(u && await u.isOwner())) return accMsg('老師密碼尚未設定，請遊戲擁有者先登入設定'); }   // NAS 版：第一位登入的老師設定密碼
      if(pw.length < 4) return accMsg('第一次使用，請設定老師帳號密碼（密碼至少 4 碼）');
      await doc.set({user:tu, pw:h, t:Date.now()}); accMsg('已設定老師帳號密碼', true);
    } else if(snap.data().user !== tu || snap.data().pw !== h) return accMsg('管理者帳號或密碼不正確'); }
    if(Cloud){ clearTimeout(cloudTimer); cloudSave(); Cloud = null; SAVE = {}; reloadSave(); }
    Teacher = tu; loginUI(); $('#accTPw').value = ''; $('#accOv').classList.remove('on'); Snd.win(); toast('✅ 管理者登入成功'); openAdmin();
  } catch(e){ accMsg(NAS ? '登入失敗：' + (e && e.message || e) : '登入失敗：只有遊戲擁有者能設定老師密碼'); }
}
async function devLogin(){   // 開發人員帳號：可觀看開場、結局動畫與製作人員名單（只存密碼雜湊）
  const du = $('#accDUser').value.trim(), pw = $('#accDPw').value; if(!du || !pw) return accMsg('請輸入開發人員帳號和密碼');
  if(du !== 'admin' || await pwHash('dev:admin', pw) !== DEV_HASH) return accMsg('開發人員帳號或密碼不正確');
  if(Cloud){ clearTimeout(cloudTimer); cloudSave(); Cloud = null; SAVE = {}; reloadSave(); }
  Dev = true; Teacher = false; loginUI(); $('#accDPw').value = ''; $('#accOv').classList.remove('on'); Snd.win(); toast('✅ 開發人員登入'); openDev();
}
function doLogout(){ clearTimeout(cloudTimer); if(Cloud) cloudSave(); if(NAS && DB && DB.logout) setTimeout(()=>DB.logout(), 1500); Cloud = null; Teacher = false; Dev = false; $('#devOv').classList.remove('on'); SAVE = {}; reloadSave(); loginUI(); toast('已登出，現在是訪客模式（紀錄不會保存）'); }
/* 老師：帳號密碼管理 */
/* 開發人員：預覽每位角色的開場、結局動畫與製作人員名單 */
function openDev(){ if(!Dev) return; const sel = $('#devChar');
  if(!sel.options.length) sel.innerHTML = CHARS.filter(c=>typeof STORY!=='undefined' && STORY.heroes[c.id]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  document.querySelectorAll('[data-pv]').forEach(b=>b.onclick = ()=>{ const id = sel.value, k = b.dataset.pv; $('#devOv').classList.remove('on');
    if(k==='intro') playIntro(id); else if(k==='credits') playCredits(); else playEnding(id, k==='true', Music.cur || 2); });
  $('#devClose').onclick = ()=>$('#devOv').classList.remove('on');
  $('#devOv').classList.add('on'); }
function playCredits(){ playEnding($('#devChar').value, false, Music.cur || 2); setTimeout(()=>$('#endOv').click(), 50); }
/* 挑戰模式星等獎狀：突破關數達標就頒發，學生登入時會同步到雲端，老師在帳號管理列印 */
const CERT_TIERS = [[8,1],[15,2],[22,3],[30,4],[40,5]];   // 舊版：[每分鐘答對題數, 星等]
const CERT_TIERS2 = [[40,1],[70,2],[100,3],[140,4],[190,5]];   // 新版：[每分鐘有效打字量（鍵）, 星等]；有效打字量＝打字量 × 正確率 × 限時加成
const CERT_TF = {30:.9, 60:1, 90:1.05, 120:1.1};   // 限時越長越難維持速度，加成越多
const STAR_NAME = ['','一星','二星','三星','四星','五星'];
const certAcc = rec => { const w = rec.words||0, n = w + (rec.typos||0) + (rec.skips||0); return n ? w / n : 0; };
const certEff = rec => Math.round((rec.units||0) * 60 / (rec.time||60) * certAcc(rec) * (CERT_TF[rec.time||60]||1));
const CERT_CAP = {1:2, 2:3, 3:4, 4:5};   // 獎狀星等上限看題目程度：句子 5 星、詞語（英文單字）4 星、單字（英文大小寫）3 星、注音（英文字母）2 星
const certStars = rec => { if(rec && rec.sv===2 && rec.units!=null){ const s = CERT_TIERS2.reduce((s,[r,st])=>certEff(rec)>=r ? st : s, 0); return rec.lv && CERT_CAP[rec.lv] ? Math.min(s, CERT_CAP[rec.lv]) : s; } const rate = (rec.words||0) * 60 / (rec.time||60); return CERT_TIERS.reduce((s,[r,st])=>rate>=r ? st : s, 0); };   // 新版紀錄：看打字量＋正確率＋時間
/* 挑戰模式（限時計分）：沒有血量，答錯扣分，時間到結算；排行榜分「難度」三組 */
const CH_PEN = 30, CH_QD_NAME = {easy:'簡單', normal:'普通', hard:'困難'};
const CH_SPU = {easy:[1.0,3], normal:[.6,2], hard:[.35,1]};   // 挑戰模式每題限時（慢／中／快）：[每個按鍵幾秒, 再加幾秒]
const CH_SV = 2;   // 挑戰模式計分版本：2＝依打字量計分（2026-12-01 起）。舊版（只算題數）的紀錄由 chConv 換算後列入排行，分數後加 *
const chUnits = w => [...String(w)].reduce((s,c)=>s + (/[\u3400-\u9fff]/.test(c) ? 4 : /\s/.test(c) ? 0 : 1), 0);   // 打字量：一個國字約 4 個按鍵（注音＋聲調＋選字），英文字母、注音符號、標點各 1
const CH_AVGU = {zh:{easy:1, normal:9.9, hard:36}, en:{easy:1, normal:1, hard:5.1}, mixed:{easy:1, normal:7.3, hard:26.5}};   // 各難度每題平均打字量（由題庫算出），舊紀錄換算用
const LANG_KEY = {'中文':'zh', '英文':'en', '中英混打':'mixed'};
const chConv = (r, k) => { if(!r || typeof r!=='object') return null; if(r.sv===CH_SV) return r; if(!(r.words>=0)) return null; k = k || r.qd || 'normal';   /* 舊版（只算題數）紀錄：依題數 × 平均打字量 × 新倍率換算，標記 conv */
  const lg = LANG_KEY[r.lang] || 'zh', units = Math.min(Math.round((r.words||0) * ((CH_AVGU[lg]||CH_AVGU.zh)[k]||1)), Math.round(180 * (r.time||60) / 60)),   /* 上限：每分鐘 180 鍵，避免舊紀錄換算後灌水 */ mult = (CH_MULT.lang[lg]||1) * (CH_MULT.spd[r.diff]||1) * (CH_MULT.qd[k]||1);
  return Object.assign({}, r, {sv:CH_SV, qd:k, units, score:Math.max(0, Math.round(units * 10 * mult * 1.1) - (r.typos||0) * CH_PEN) + ((r.words||0) > 0 ? chBase(lg, k) : 0), conv:1}); };
const CH_BASE = {lang:{zh:0, en:1000, mixed:2000}, qd:{easy:0, normal:500, hard:2500}};   // 挑戰基本分：中英混打比中文多 2000、比英文多 1000；困難比普通多 2000、普通比簡單多 500（答對至少 1 題才給）
const chBase = (lg, qd) => (CH_BASE.lang[lg]||0) + (CH_BASE.qd[qd]||0);
const CH_KIND = {zy:1, zi:1.2, ci:1.4, ju:1.7};   // 題型倍率：句子＞詞語（英文單字）＞單字＞注音（英文字母）
const chKind = g => { const w = String(g && g.w || ''), n = (w.match(/[\u3400-\u9fff]/g)||[]).length, L = (w.match(/[A-Za-z]/g)||[]).length;
  if(n) return n===1 ? 'zi' : (g.t==='s' || n>=5 || /[，。！？、；：,.!?]/.test(w)) ? 'ju' : 'ci';
  if(L) return L===1 ? 'zy' : (g.t==='s' || /\s/.test(w.trim())) ? 'ju' : 'ci'; return 'zy'; };
const chKindMult = g => CH_KIND[chKind(g)] || 1;
const chSc = r => (r.score||0).toLocaleString() + (r.conv ? '*' : '');   // * ＝ 舊紀錄換算
const chAll = b => b && typeof b==='object' ? Object.fromEntries(['easy','normal','hard'].map(k=>[k, b[k] && typeof b[k]==='object' ? chConv(b[k], k) : null]).filter(x=>x[1])) : {};   /* 只取三個難度；舊版留下的 round/score 欄位不影響（之前因此整筆被略過，全校排行看不到） */   // 舊版紀錄（關數制）不算
const chRankCmp = (a,b) => (b.score||0)-(a.score||0) || (b.combo||0)-(a.combo||0);
const certBest = list => (list||[]).slice().sort((a,b)=>b.stars-a.stars || (b.score||0)-(a.score||0))[0] || null;
let admRows = [], admTeachers = [], admTRank = {};   // admTRank：老師的挑戰成績（school/trank）
/* 教師：排行榜管理（全校挑戰紀錄，可個別或全部清除） */
const clsOpts = (sel, withG) => { const cur = sel.value, cls = [...new Set(admRows.map(r=>String(r.cls)))].sort((a,b)=>a.localeCompare(b,'zh-Hant',{numeric:true})), gs = withG ? [...new Set(cls.map(clsGrade).filter(Boolean))].sort((a,b)=>a-b) : [];
  sel.innerHTML = '<option value="">全部班級</option>' + gs.map(g=>`<option value="g${g}" ${'g'+g===cur?'selected':''}>${GRADE_NAME[+g]||g}年級（整個年級）</option>`).join('') + cls.map(c=>`<option ${c===cur?'selected':''}>${esc(c)}</option>`).join(''); };
const clsPick = (v, cls) => !v || (v[0]==='g' ? clsGrade(cls)===v.slice(1) : String(cls)===v);   // 篩選值：空＝全部、g3＝三年級、301＝單一班級
function admRankList(){
  const sel = $('#admRankCls'); clsOpts(sel, true);
  const tr = {id:'__teacher', cls:'老師', seat:'', name:'👩‍🏫 ' + TEACHER_RANK_NAME, save:{tf_chbest:admTRank}};   // 老師的挑戰成績存在 school/trank，每個年級的排行榜都看得到，所以不分班級都列出來
  const box = $('#admRank'), rows = admRows.filter(r=>clsPick(sel.value, r.cls)).concat(admTeachers.map(r=>Object.assign({}, r, {seat:'', name:'👩‍🏫 ' + (r.name||'') + ' 老師'})), admTRank && Object.keys(admTRank).length ? [tr] : []).flatMap(r=>{ const all = chAll((r.save||{}).tf_chbest); return ['hard','normal','easy'].filter(k=>all[k]).map(k=>({r, k, b:all[k]})); }).sort((x,y)=>chRankCmp(x.b,y.b));
  box.innerHTML = rows.length ? '<div class="adm-row adm-h"><b><input type="checkbox" id="admRankAll" title="全選"></b><b>名次</b><b>班級</b><b>座號</b><b>姓名</b><b>難度</b><b>分數</b><b>最高連續</b><b></b></div>' + rows.map((x,i)=>`<div class="adm-row" data-id="${esc(x.r.id)}"><span><input type="checkbox" class="adm-rk-chk"></span><span>${i+1}</span><span>${esc(x.r.cls)}</span><span>${esc(x.r.seat)}</span><span>${esc(x.r.name||'')}</span><span>${CH_QD_NAME[x.k]}</span><span>${chSc(x.b)}</span><span>${x.b.combo||0} 題</span><span><button class="adm-rk-del">刪除這位</button></span></div>`).join('') : '<div class="adm-note">這裡還沒有挑戰紀錄</div>';
  box.querySelectorAll('.adm-rk-del').forEach(b=>b.onclick = async ()=>{ const id = b.closest('.adm-row').dataset.id; if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = '確定刪除？'; return; } await admClearRank([id]); });
  const all = $('#admRankAll'); if(all) all.onchange = ()=>box.querySelectorAll('.adm-rk-chk').forEach(c=>c.checked = all.checked);
}
function admRankDelSel(){ const ids = [...document.querySelectorAll('.adm-rk-chk:checked')].map(c=>c.closest('.adm-row').dataset.id); if(!ids.length) return admMsg('請先勾選要刪除的排行紀錄');
  const b = $('#admRankDelSel'); if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = `確定刪除 ${ids.length} 筆？再按一次`; setTimeout(()=>{ b.dataset.sure = ''; b.textContent = '🗑 刪除勾選'; }, 4000); return; }
  b.dataset.sure = ''; b.textContent = '🗑 刪除勾選'; admClearRank(ids); }
async function admClearRank(ids){
  const db = await getDB(); let n = 0;
  for(const id of new Set(ids)){
    if(id==='__teacher'){ try{ await db.doc('school/trank').set({chbest:{}, t:Date.now()}); admTRank = {}; tRank = null; if(Teacher){ chBest = {}; lsSet('tf_chbest', {}); chRecs = []; lsSet('tf_chrecs', []); } n++; }catch(e){ admMsg('老師排行紀錄刪除失敗：' + (e && e.message || e)); } continue; }
    const r = admRows.find(x=>x.id===id) || admTeachers.find(x=>x.id===id); if(!r) continue; const sv = Object.assign({}, r.save||{}); delete sv.tf_chbest; delete sv.tf_chrecs;
    try{ await db.collection('accounts').doc(id).update({save:sv}); r.save = sv; n++; }catch(e){} }
  rankRows = null; admMsg(`✓ 已清除 ${n} 筆排行紀錄`, true); admRankList();
}
function admRankClear(){ const b = $('#admRankClear'); if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = '確定清除全部？再按一次'; return; } b.dataset.sure = ''; b.textContent = '清除全部排行紀錄'; admClearRank(admRows.map(r=>r.id).concat(admTeachers.map(r=>r.id), ['__teacher'])); }
/* 教師：獎狀列印管理（依班級篩選，個別或整班列印） */
const certPrinted = r => { const c = certBest((r.save||{}).tf_certs); return !!(c && r.printed && r.printed===c.t); };   // 印好的是「目前最高那張」才算完成；拿到更高星等會變回未印
function admCertList(){
  const sel = $('#admCertCls'); clsOpts(sel);
  const rows = admCertRows(), box = $('#admCert');
  box.innerHTML = '<div class="adm-row adm-h"><b>座號</b><b>學生</b><b>最高星等</b><b>獎狀數</b><b>已印製</b><b></b></div>' + (rows.length ? rows.map(r=>{ const l = (r.save||{}).tf_certs||[], c = certBest(l), done = certPrinted(r);
    return `<div class="adm-row" data-id="${esc(r.id)}"><span>${esc(r.seat)}</span><span>${esc(r.cls)} 班 ${esc(r.seat)} 號 ${esc(r.name||'')}</span><span>${c ? '★'.repeat(c.stars) : '—'}</span><span>${l.length} 張</span><span>${c ? `<label class="adm-chk"><input type="checkbox" class="adm-pr-chk" ${done?'checked':''}>${done ? '<span class="adm-done">✓ 完成</span>' : '未印'}</label>` : ''}</span><span>${c ? '<button class="adm-cert">🖨 列印</button>' : '<small>還沒拿到獎狀</small>'}</span></div>`; }).join('') : '<div class="adm-note">沒有符合的學生</div>');
  box.querySelectorAll('.adm-cert').forEach(b=>b.onclick = ()=>printCerts([admRows.find(x=>x.id===b.closest('.adm-row').dataset.id)]));
  box.querySelectorAll('.adm-pr-chk').forEach(ch=>ch.onchange = async ()=>{ const r = admRows.find(x=>x.id===ch.closest('.adm-row').dataset.id), c = certBest((r.save||{}).tf_certs), v = ch.checked ? c.t : 0;
    try{ const db = await getDB(); await db.collection('accounts').doc(r.id).update({printed:v}); r.printed = v; admMsg(ch.checked ? `✓ ${r.cls} 班 ${r.seat} 號 已標記印製完成` : '已取消印製標記', true); }catch(e){ ch.checked = !ch.checked; admMsg('標記失敗，請稍後再試'); } admCertList(); });
}
function admCertRows(){ const cls = $('#admCertCls').value, todo = $('#admCertTodo').checked; return admRows.filter(r=>(!cls || String(r.cls)===cls) && (!todo || (certBest((r.save||{}).tf_certs) && !certPrinted(r)))); }

function certHTML(c, who){
  return `<div class="cert"><div class="cert-in"><div class="cert-h">獎　狀</div><div class="cert-stars">${'★'.repeat(c.stars)}${'☆'.repeat(5-c.stars)}</div>
  <div class="cert-who">${esc(who.cls)}　${who.name ? `<u>${esc(who.name)}</u>` : '＿＿＿＿＿＿'}　同學</div>
  <div class="cert-txt">參加《中英快打 TYPE &amp; FIGHT》挑戰模式，以「${esc(c.lang||'')}${c.lv ? '・' + lvName(c.lang==='英文' ? 'en' : 'zh', c.lv) : ''}」打字，${c.time||60} 秒內答對 <b>${c.words ?? c.round}</b> 題，${c.sv===2 && c.units!=null ? `打字量 <b>${c.units}</b> 鍵、正確率 <b>${Math.round(certAcc(c)*100)}%</b>，` : ''}最高連續答對 <b>${c.combo||0}</b> 題，總分 <b>${(c.score||0).toLocaleString()}</b> 分，表現優異，榮獲 <b>${STAR_NAME[c.stars]}</b> 獎狀。特頒此狀，以資鼓勵。</div>
  ${c.hero && charById(c.hero) ? `<img class="cert-hero" src="${imgFront(c.hero)}" alt="">` : ''}
  <div class="cert-meta">使用角色：${esc((charById(c.hero)||{}).name||'')}　難度：${CH_QD_NAME[c.qd]||'普通'}${c.lv ? '　題目：' + lvName(c.lang==='英文' ? 'en' : 'zh', c.lv) : ''}　速度：${({easy:'慢',normal:'中',hard:'快'})[c.diff]||'中'}　每關限時：${c.time||60} 秒</div>
  <div class="cert-foot"><span>指導老師：＿＿＿＿＿＿</span><span>${esc(c.date||'')}</span></div><div style="position:absolute;left:0;right:0;bottom:3mm;text-align:center;font-size:10px;color:#b09a70">中英快打 TYPE &amp; FIGHT ${TF_COPY}</div></div></div>`;
}
function printCerts(rows){   // 每位學生印最高星等那張
  const pages = rows.map(r=>{ const c = certBest((r.save||{}).tf_certs); return c ? certHTML(c, {cls:`${r.cls} 班 ${r.seat} 號`, name:r.name||''}) : ''; }).filter(Boolean);
  if(!pages.length) return admMsg('還沒有學生拿到獎狀');
  $('#printArea').innerHTML = pages.join(''); document.body.classList.add('printing');
  const imgs = [...$('#printArea').querySelectorAll('img')].map(im=>im.complete ? 0 : new Promise(r=>{ im.onload = im.onerror = r; }));
  Promise.race([Promise.all(imgs), new Promise(r=>setTimeout(r, 3000))]).then(()=>setTimeout(()=>{ try{ window.print(); }catch(e){ admMsg('瀏覽器不允許列印，請改用 Ctrl+P'); } }, 200));
}
// 預覽獎狀格式（範本資料，不會列印）
function certPreview(c, who){
  let ov = $('#certPrev'); if(!ov){ ov = document.createElement('div'); ov.id = 'certPrev'; ov.className = 'ov'; document.body.appendChild(ov); ov.onclick = ()=>ov.classList.remove('on');
    document.addEventListener('keydown', e=>{ if(ov.classList.contains('on') && (e.key==='Escape'||e.key==='Enter')){ e.preventDefault(); e.stopPropagation(); ov.classList.remove('on'); } }, true); }
  c = c || {sv:2, units:400, typos:2, skips:1, stars:3, words:25, combo:18, qd:'hard', score:12345, hero:flow.player||'fox', lang:'中英混打', diff:'hard', time:60, date:new Date().toLocaleDateString('zh-TW')};
  ov.innerHTML = `<div class="cert-pv">${certHTML(c, who || {cls:'501 班 1 號', name:'王小明'})}</div><div class="cert-pv-tip">範本預覽（每分鐘有效打字量 40／70／100／140／190 鍵 → 一～五星；有效打字量＝打字量 × 正確率，限時 90、120 秒另有加成；星等上限看題目：句子 5 星、詞語／英文單字 4 星、注音／字母 2 星）（點一下或按 Esc 關閉）　實際列印為 A4 橫式</div>`;
  ov.querySelector('.cert-pv').style.zoom = Math.min(innerWidth*.92/1123, innerHeight*.84/790);   // A4 橫式 297×209mm ≈ 1123×790px
  ov.classList.add('on');
}
window.addEventListener('afterprint', ()=>document.body.classList.remove('printing'));
async function openAdmin(){ if(!Teacher) return; $('#admOv').classList.add('on'); admList(); gaAdmLoad(); }
async function admList(){
  const db = await getDB(), box = $('#admList'); box.textContent = '讀取中…';
  try {
    const qs = await db.collection('accounts').get();
    const rows = qs.docs.map(d=>({id:d.id, ...d.data()})).sort((a,b)=>String(a.cls).localeCompare(String(b.cls),'zh-Hant',{numeric:true}) || a.seat-b.seat);
    try{ const ts = await db.doc('school/trank').get(); admTRank = ts.exists && ts.data() ? chAll(ts.data().chbest) : {}; }catch(e){ admTRank = {}; }
    admTeachers = rows.filter(r=>r.role==='teacher'); admRows = rows.filter(r=>r.role!=='teacher'); if(window.stAdmRender) stAdmRender();   // 老師帳號另外在「👩‍🏫 老師名單」管理
    admRankList(); admCertList(); if(window.dgAdmRender) dgAdmRender();
    if(!admRows.length){ $('#admStuBar').innerHTML = ''; box.textContent = '還沒有學生帳號，請在上方建立。'; return; }
    admStuRender();
  } catch(e){ box.textContent = '讀取失敗，請稍後再試'; }
}
/* 教師：學生名單依年級／班級／姓名篩選（班級第一碼＝年級，例如 301 → 三年級），只顯示選到的那一批 */
const GRADE_NAME = ['','一','二','三','四','五','六','七','八','九'];
const clsGrade = c => { c = String(c||''); return /^\d{3,4}$/.test(c) ? c.slice(0,-2) : ''; };
let admStuF = (()=>{ try{ return JSON.parse(localStorage.getItem('tf_admStuF')) || {}; }catch(e){ return {}; } })();
function admStuRender(){
  const db0 = getDB(), box = $('#admList'), bar = $('#admStuBar'), rows0 = admRows;
  const grades = [...new Set(rows0.map(r=>clsGrade(r.cls)))].sort((a,b)=>(a===''?99:+a)-(b===''?99:+b));
  if(admStuF.g===undefined || (admStuF.g!=='*' && !grades.includes(admStuF.g))) admStuF.g = grades.length > 1 ? grades[0] : '*';
  const inG = rows0.filter(r=>admStuF.g==='*' || clsGrade(r.cls)===admStuF.g);
  const clss = [...new Set(inG.map(r=>String(r.cls)))].sort((a,b)=>a.localeCompare(b,'zh-Hant',{numeric:true}));
  if(admStuF.c && !clss.includes(admStuF.c)) admStuF.c = '';
  const q = (admStuF.q||'').trim().toLowerCase();
  const rows = inG.filter(r=>(!admStuF.c || String(r.cls)===admStuF.c) && (!q || String(r.name||'').toLowerCase().includes(q) || String(r.email||'').toLowerCase().includes(q) || String(r.cls)+'-'+r.seat===q || String(r.seat)===q));
  try{ localStorage.setItem('tf_admStuF', JSON.stringify({g:admStuF.g, c:admStuF.c})); }catch(e){}
  const gb = (g, t, n) => `<button class="adm-gbtn${admStuF.g===g?' on':''}" data-g="${g}">${t}<small>${n}</small></button>`;
  bar.innerHTML = `<b>年級</b>${gb('*','全校',rows0.length)}${grades.map(g=>gb(g, g==='' ? '其他' : (GRADE_NAME[+g]||g)+'年級', rows0.filter(r=>clsGrade(r.cls)===g).length)).join('')}`
    + `<b>班級</b><select id="admStuCls" class="adm-sel"><option value="">全部班級</option>${clss.map(c=>`<option ${c===admStuF.c?'selected':''}>${esc(c)}</option>`).join('')}</select>`
    + `<input id="admStuQ" class="adm-stu-q" placeholder="🔍 搜尋姓名或座號" value="${esc(admStuF.q||'')}" autocomplete="off"><span class="adm-note">顯示 ${rows.length} 位</span>`;
  bar.querySelectorAll('.adm-gbtn').forEach(b=>b.onclick = ()=>{ admStuF.g = b.dataset.g; admStuF.c = ''; admStuRender(); });
  $('#admStuCls').onchange = e=>{ admStuF.c = e.target.value; admStuRender(); };
  const qi = $('#admStuQ'); qi.oninput = ()=>{ admStuF.q = qi.value; clearTimeout(qi._t); qi._t = setTimeout(()=>{ admStuRender(); const n = $('#admStuQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 200); };
  if(!rows.length){ box.innerHTML = '<div class="adm-note">沒有符合的學生</div>'; return; }
  box.innerHTML = '<div class="adm-row adm-h"><b>班級</b><b>座號</b><b>姓名</b><b>金幣</b><b>解鎖角色</b><b>故事進度</b><b>最後遊玩</b><b></b></div>' + rows.map(r=>{
    const sv = r.save || {}, un = (sv.tf_unlocked||[]).length, pg = sv.tf_progress ? `第 ${sv.tf_progress.chapter+1} 章` : '—';
    return `<div class="adm-row" data-id="${esc(r.id)}"><span>${esc(r.cls)}</span><span>${esc(r.seat)}</span><span>${esc(r.name||'—')}${r.email ? `<br><small style="opacity:.7">${esc(r.email)}</small>` : ''}</span><span>${sv.tf_coins||0}</span><span>${Math.max(6,un)} 位</span><span>${pg}</span><span>${r.t ? new Date(r.t).toLocaleDateString('zh-TW') : '—'}</span><span><input class="adm-pw" placeholder="新密碼"><button class="adm-reset">重設密碼</button><button class="adm-del">刪除</button></span></div>`;
  }).join('');
  box.querySelectorAll('.adm-reset').forEach(b=>b.onclick = async ()=>{ const db = await db0, row = b.closest('.adm-row'), id = row.dataset.id, pw = row.querySelector('.adm-pw').value.trim(); if(!pw) return admMsg('請先在旁邊輸入新密碼'); await db.collection('accounts').doc(id).update({pw: await pwHash(id, pw)}); admMsg(`✓ ${id} 的密碼已重設`, true); row.querySelector('.adm-pw').value = ''; });
  box.querySelectorAll('.adm-del').forEach(b=>b.onclick = async ()=>{ const db = await db0, row = b.closest('.adm-row'), id = row.dataset.id; if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = '確定刪除？'; return; } await db.collection('accounts').doc(id).delete(); admMsg(`✓ 已刪除 ${id}`, true); admList(); });
}
function admMsg(t, ok){ const el = $('#admMsg'); el.textContent = t; el.style.color = ok ? '#8f8' : '#ff8a8a'; }
/* 教師：批次匯入學生（班級、座號、姓名、密碼），可從 Excel 貼上或讀 CSV 檔 */
/* 名單自動辨識：欄位順序不拘（姓名／班級／座號／密碼），可用 Tab、逗號或空白分隔；「三年一班」會轉成 301 */
const CN_NUM = t => { t = String(t); if(/^\d+$/.test(t)) return +t; const d = {零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
  if(t==='十') return 10; const m = t.match(/^([一二三四五六七八九])?十([一二三四五六七八九])?$/); if(m) return (m[1] ? d[m[1]] : 1)*10 + (m[2] ? d[m[2]] : 0);
  return t.length===1 && t in d ? d[t] : NaN; };
function normCls(c){ c = String(c||'').trim().replace(/\s/g,''); const m = c.match(/^(.+?)年(?:級)?(.+?)班$/);
  if(m){ const g = CN_NUM(m[1]), k = CN_NUM(m[2]); if(g > 0 && k > 0) return `${g}${String(k).padStart(2,'0')}`; }
  return c.replace(/班$/,''); }
const rndPw = () => String(Math.floor(1000 + Math.random()*9000));
function parseRoster(txt){
  const rows = [], bad = []; let head = null;
  String(txt).replace(/^﻿/, '').split(/\r?\n/).forEach((line, i)=>{
    if(!line.trim()) return;
    const ws = !/\t|,|，/.test(line), f = line.split(ws ? /\s+/ : /\t|,|，/).map(x=>x.trim().replace(/^"|"$/g,'')).filter(x=>x!=='');   /* 有 Tab／逗號就照它分欄（英文名字中間的空白不會被拆開） */
    if(f.some(x=>/^(姓名|名字|班級|班別|座號|號碼|密碼|class|seat|name|password|google帳號|帳號|email|e-mail|信箱|電子郵件)$/i.test(x))){   // 標題列：照標題對欄位
      head = f.map(x=>/帳號|mail|信箱|電子郵件|google/i.test(x) ? 'email' : /姓名|名字|name/i.test(x) ? 'name' : /班/i.test(x)||/class/i.test(x) ? 'cls' : /座|號碼|seat/i.test(x) ? 'seat' : /密碼|password/i.test(x) ? 'pw' : ''); return; }
    let cls = '', seat = 0, name = '', pw = '', email = '';
    if(head){ head.forEach((k,j)=>{ const v = f[j] || ''; if(k==='cls') cls = v; else if(k==='seat') seat = parseInt(v,10); else if(k==='name') name = v; else if(k==='pw') pw = v; else if(k==='email') email = v; }); }
    else {   // 沒有標題：自動判斷每一格
      const rest = [];
      f.forEach(v=>{ if(!email && /@/.test(v)) email = v; else if(!cls && (/年.*班$/.test(v) || /^\d{3,4}班?$/.test(v))) cls = v; else if(!seat && /^\d{1,2}$/.test(v)) seat = +v; else rest.push(v); });
      if(ws){ if(rest.length > 1 && /^\d{3,}$/.test(rest[rest.length-1])) pw = rest.pop(); name = rest.join(' '); }   /* 只用空白分隔：數字結尾才當密碼，其餘都是姓名 */
      else rest.forEach(v=>{ if(!name && !/^\d+$/.test(v)) name = v; else if(!pw) pw = v; });
    }
    cls = normCls(cls);
    if(!cls || !seat || seat < 1 || seat > 99) { bad.push(i+1); return; }
    rows.push({cls, seat, name:name||'', pw, auto:!pw, email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? email.trim().toLowerCase() : ''});
  });
  rows.forEach(r=>{ if(r.auto) r.pw = rndPw(); });   // 沒給密碼：每人自動產生不同的 4 位數密碼
  return {rows, bad};
}
async function csvDown(name, rows){ const q = v=>{ v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v; };
  const b = new Blob(['\uFEFF' + rows.map(r=>r.map(q).join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'});
  const dl = window.claude && window.claude.use ? await window.claude.use('downloads').catch(()=>null) : null;
  if(dl){ try{ await dl.save({filename:name, data:b}); return true; }catch(e){ if(e && e.code==='declined') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; }
function admCsvTpl(){ csvDown('學生帳號範本.csv', [['班級','座號','姓名','密碼','Google帳號'],['501','1','王小明','1234','s50101@school.edu.tw'],['501','2','李小華','5678','s50102@school.edu.tw']]); }
function admCsvOut(){ if(!admRows.length) return admMsg('還沒有學生帳號可以匯出');
  const rows = [...admRows].sort((x,y)=>String(x.cls).localeCompare(String(y.cls),'zh-Hant',{numeric:true}) || (+x.seat)-(+y.seat));
  csvDown('學生名單.csv', [['班級','座號','姓名','密碼','Google帳號'], ...rows.map(r=>[r.cls, r.seat, r.name||'', '', r.email||''])]).then(ok=>ok && admMsg(`✓ 已匯出 ${rows.length} 位（密碼欄空白，要重新匯入請先填密碼）`, true)); }
let admImpRows = null;
function admImport(){   /* 先預覽，確認後才寫入 */
  const {rows, bad} = parseRoster($('#admImpTxt').value), pv = $('#admImpPv');
  if(!rows.length){ pv.innerHTML = ''; return admMsg('沒有可匯入的資料：每行至少要有 班級 和 座號（姓名、密碼可選）' + (bad.length ? `（第 ${bad.slice(0,8).join('、')} 行看不懂）` : '')); }
  if(rows.length > 500) return admMsg('一次最多匯入 500 位');
  admImpRows = rows; const ex = new Set(admRows.map(r=>accId(r.cls, r.seat)));
  pv.innerHTML = `<div class="imp-pv-h">預覽：共 ${rows.length} 位${bad.length ? `，第 ${bad.slice(0,8).join('、')} 行看不懂已略過` : ''}</div><table class="rk-tbl imp-tbl"><thead><tr><th>班級</th><th>座號</th><th>姓名</th><th>密碼</th><th>Google 帳號</th><th>狀態</th></tr></thead><tbody>`
    + rows.map(r=>{ const old = ex.has(accId(r.cls, r.seat)); return `<tr><td>${esc(r.cls)}</td><td>${r.seat}</td><td>${esc(r.name)}</td><td>${r.auto ? (old ? '（不變）' : `${r.pw} <small>自動</small>`) : '已填寫'}</td><td>${esc(r.email||'—')}</td><td>${old ? '已有帳號：更新姓名' + (r.auto ? '' : '和密碼') + '（紀錄保留）' : '新建'}</td></tr>`; }).join('')
    + `</tbody></table><div class="adm-form"><button class="btn-primary" id="admImpOk">✅ 確認匯入 ${rows.length} 位</button><button class="btn-sec" id="admImpNo">取消</button><span class="adm-note">沒填密碼的學生會自動產生不同的密碼，匯入後會下載一份密碼清單</span></div>`;
  $('#admImpOk').onclick = admImportGo; $('#admImpNo').onclick = ()=>{ pv.innerHTML = ''; admImpRows = null; };
}
async function admImportGo(){
  const rows = admImpRows; if(!rows) return; $('#admImpPv').innerHTML = ''; admImpRows = null;
  const db = await getDB(); if(!db) return admMsg(NOCONN);
  const upd = $('#admImpUpd').checked; let made = 0, up = 0, skip = 0; const bad = [], newPw = [];
  admMsg(`匯入中… 0／${rows.length}`, true);
  for(const [k, r] of rows.entries()){
    try{
      const id = accId(r.cls, r.seat), doc = db.collection('accounts').doc(id), snap = await doc.get();
      if(snap.exists){ if(upd){ const ch = {name:r.name || snap.data().name || ''}; if(r.email) ch.email = r.email; if(!r.auto) ch.pw = await pwHash(id, r.pw); await doc.update(ch); up++; } else skip++; }   /* 已有帳號：只改姓名（有填密碼才改密碼），存檔不動 */
      else { await doc.set({cls:r.cls, seat:r.seat, name:r.name, ...(r.email ? {email:r.email} : {}), pw: await pwHash(id, r.pw), save:{}, t:0}); made++; if(r.auto) newPw.push([r.cls, r.seat, r.name, r.pw]); }
    }catch(e){ bad.push(`${r.cls}-${r.seat}`); if(!bad.why) bad.why = e && e.message || String(e); }
    if(k % 10 === 9) admMsg(`匯入中… ${k+1}／${rows.length}`, true);
  }
  admMsg((bad.length ? '⚠ ' : '✓ ') + `新建 ${made} 位、更新 ${up} 位` + (skip ? `、略過已存在 ${skip} 位` : '') + (bad.length ? `；寫入失敗 ${bad.length} 位：${bad.slice(0,10).join('、')}（原因：${bad.why}）` : '') + (newPw.length ? '；已下載自動密碼清單，請發給學生' : ''), !bad.length);
  if(newPw.length) csvDown('學生帳號密碼清單.csv', [['班級','座號','姓名','密碼'], ...newPw]);
  $('#admImpTxt').value = ''; admList();
}
async function admCreate(){
  const c = $('#admCls').value.trim(), from = +$('#admFrom').value, to = +($('#admTo').value || from), pw = $('#admPw').value.trim();
  if(!c || !from || !pw) return admMsg('請填班級、座號和預設密碼');
  if(to < from || to - from > 60) return admMsg('座號範圍不正確（一次最多 60 位）');
  const db = await getDB(); let made = 0, skip = 0;
  for(let n = from; n <= to; n++){
    const id = accId(c, n), doc = db.collection('accounts').doc(id), snap = await doc.get();
    if(snap.exists){ skip++; continue; }
    await doc.set({cls:c, seat:n, pw: await pwHash(id, pw), save:{}, t:0}); made++;
  }
  admMsg(`✓ 建立 ${made} 個帳號` + (skip ? `（${skip} 個已存在，略過）` : ''), true); admList();
}
async function admTeacherPw(){   /* 老師可以同時改帳號和密碼（密碼雜湊和帳號綁在一起，所以一定要輸入新密碼） */
  const nu = ($('#admNewTU').value.trim() || (typeof Teacher==='string' ? Teacher : '')), pw = $('#admNewT').value.trim();
  if(!nu) return admMsg('請輸入老師帳號'); if(pw.length < 4) return admMsg('老師新密碼至少 4 碼');
  try { const db = await getDB(); await db.doc('school/teacher').set({user:nu, pw: await pwHash('teacher:' + nu, pw), t:Date.now()}); Teacher = nu; $('#admNewT').value = ''; $('#admNewTU').value = ''; admMsg(`✓ 老師帳號密碼已更新（帳號：${nu}），下次請用新的帳號密碼登入`, true); }
  catch(e){ admMsg(NAS ? '改密碼失敗：' + (e && e.message || e) : '只有遊戲擁有者能改老師密碼'); }
}

function loginUI(){ const b = $('#loginTxt'); if(b) b.textContent = Cloud ? `${Cloud.name}｜登出` : Teacher ? '管理者｜登出' : Dev ? '開發人員｜登出' : '登入保存紀錄'; const a = $('#adminBtn'); if(a){ a.style.display = Teacher || Dev ? '' : 'none'; a.textContent = Dev ? '🛠 動畫預覽' : '🔑 管理者後台'; } }
const tDisc = () => { const v = typeof GACC!=='undefined' && GACC && GACC.tdisc; return typeof v==='number' && v >= 0 && v <= 1 ? v : .5; };   // 老師商店折扣（管理者設定，預設 5 折）
const tPrice = p => Cloud && Cloud.teacher ? Math.max(0, Math.round(p * tDisc())) : p;
let coins = lsGet('tf_coins', 0), met = lsGet('tf_met', []);   // met：故事模式交手過的角色（商店上架條件）
const SHOP_PRICE = 300, LION_PRICE = 1000, MUSIC_PRICE = 100, MUSIC_FREE = [1,2];   // 角色、獅王、音樂都要到商店用金幣購買
let musicOwned = lsGet('tf_music', []), stageOwned = lsGet('tf_stages', []);   // 商店另外買的場地
const STAGE_PRICE = 150, stageOpen = id => isOpen(id) || stageOwned.includes(id);   // 解鎖角色就有他的場地，也可以只買場地
const musicOpen = n => Teacher || Dev || MUSIC_FREE.includes(n) || musicOwned.includes(n);   // 金幣：過關獲得，累積存檔（商店用）
const coinCalc = (score, acc, combo, last) => Math.round(20 + score/20 + Math.max(0, acc-60)/2 + combo*2) * (last ? 2 : 1);   // 基本20＋分數/20＋正確率超過60%的部分/2＋連擊×2，最終關加倍

setTimeout(()=>{ try{ const j = JSON.parse(sessionStorage.getItem('tf_patch') || 'null'); if(!j) return; sessionStorage.removeItem('tf_patch');   // 更新包套用結果
  if((j.errors||[]).length) toast('⚠ 更新包沒有套用：' + j.errors.join('；')); else toast('✓ 已自動套用更新：' + j.applied.join('、')); }catch(e){} }, 1500);
function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(()=>el.classList.remove('on'), 2600); }
const rand = n => Math.floor(Math.random()*n);
function mulberry(seed){ return ()=>{ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed>>>15, 1|seed); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }; }

/* ═════════════ 音效（WebAudio 合成） ═════════════ */
const Snd = {
  ctx:null,
  init(){ if(!this.ctx){ try{ this.ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(this.ctx && this.ctx.state==='suspended') this.ctx.resume(); },
  tone(f,d=.1,type='square',v=.12,f2=0,delay=0,vol=CFG.sfx/100){
    if(!this.ctx || !vol) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f,t);
    if(f2) o.frequency.exponentialRampToValueAtTime(f2, t+d);
    g.gain.setValueAtTime(v*vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+d);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t+d+.03);
  },
  noise(d=.2,v=.2){
    if(!this.ctx || !CFG.sfx) return;
    const n = Math.floor(this.ctx.sampleRate*d), buf = this.ctx.createBuffer(1,n,this.ctx.sampleRate), ch = buf.getChannelData(0);
    for(let i=0;i<n;i++) ch[i] = (Math.random()*2-1)*(1-i/n);
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = buf; g.gain.value = v*CFG.sfx/100; s.connect(g).connect(this.ctx.destination); s.start();
  },
  move(){ this.init(); this.tone(660,.05,'square',.14); },   /* 選單上下移動：清楚的「嗶」聲 */ cursor(){ this.init(); this.tone(700,.09,'square',.26); this.tone(1050,.08,'square',.18,0,.05); }, /* cursor：選角框移動，清楚的「嗶嗶」聲 */ rot(){ this.tone(820,.04,'square',.045); },
  land(){ this.tone(200,.09,'triangle',.2,90); }, key(){ this.tone(1300,.02,'square',.025); },
  typo(){ this.tone(150,.16,'sawtooth',.1,80); },
  crash(n){ this.noise(.22,.22); const notes=[523,659,784,1047,1319]; for(let i=0;i<Math.min(5,1+Math.floor(n/3));i++) this.tone(notes[i],.14,'square',.09,0,i*.06); },
  garbage(){ this.tone(140,.3,'sawtooth',.13,55); },
  super(){ [392,523,659,784,1047].forEach((f,i)=>this.tone(f,.18,'square',.1,0,i*.07)); this.noise(.5,.18); },
  select(){ this.tone(990,.05,'square',.06); },
  ok(){ this.tone(1180,.07,'square',.07); this.tone(1560,.09,'square',.06,0,.06); },
  win(){ [523,659,784,1047,784,1047].forEach((f,i)=>this.tone(f,.2,'square',.1,0,i*.13)); },
  lose(){ [392,330,262,196].forEach((f,i)=>this.tone(f,.28,'triangle',.14,0,i*.2)); },
  count(hi){ this.tone(hi?1046:523,.15,'square',.1); },
};

/* ═════════════ 背景音樂：30 首 OST 曲目（對應專案的 Suno 提詞文件） ═════════════
   每一首可以匯入真正的音樂檔；還沒匯入的曲目，會依該曲的 BPM 與調性自動合成「試聽版」。 */
const OST = [
  [1,'開場畫面_中英快打','遊戲開頭與標題畫面',144,'D',0,'motif'],
  [2,'主選單_萌獸集合','主選單、模式選擇、設定',112,'G',0,'calm'],
  [3,'角色選擇_十三位挑戰者','選角畫面',128,'A',0,'drive'],
  [4,'教學模式_跟著節拍打字','打字與規則教學',100,'C',0,'calm'],
  [5,'對戰登場_VS挑戰宣言','雙方登場、VS 轉場',150,'D',1,'jingle'],
  [6,'狐狸_霓虹夜市','狐狸主場：霓虹夜市',146,'E',0,'drive'],
  [7,'虎斑貓_雲紋武館','虎斑貓主場：雲紋武館',138,'D',1,'penta'],
  [8,'柯基_齒輪工坊','柯基主場：齒輪工坊',136,'Bb',0,'drive'],
  [9,'兔子_月光書院','兔子主場：月光書院',122,'F',0,'penta'],
  [10,'小熊貓_節拍街舞廣場','小熊貓主場：節拍街舞廣場',132,'E',1,'drive'],
  [11,'水獺_碧水河岸碼頭','水獺主場：碧水河岸碼頭',140,'A',0,'drive'],
  [12,'熊_蜂蜜森林營地','熊主場：蜂蜜森林營地',126,'G',0,'drive'],
  [13,'浣熊_翡翠數碼忍者屋頂','浣熊主場：翡翠數碼忍者屋頂',152,'F#',1,'drive'],
  [14,'松鼠_橡果樹屋平台','松鼠主場：橡果樹屋平台',148,'C',0,'drive'],
  [15,'柴犬_櫻花空手道場','柴犬主場：櫻花空手道場',142,'D',0,'penta'],
  [16,'老虎_烈焰冠軍拳擊館','老虎主場：烈焰冠軍拳擊館',156,'E',1,'drive'],
  [17,'企鵝_極光冰原競技場','企鵝主場：極光冰原競技場',146,'B',0,'drive'],
  [18,'獅王_雲上王座競技場','最終魔王獅王主場',148,'D',1,'motif'],
  [19,'獅王覺醒_黃金獅吼','獅王第二階段、覺醒',168,'D',1,'motif'],
  [20,'決勝回合_最後的連打','決勝回合、緊張局勢',174,'A',1,'drive'],
  [21,'計時挑戰_鍵盤極速賽','計時打字、速度挑戰',160,'F',0,'drive'],
  [22,'獎勵關卡_字母金幣雨','Bonus 關、獎勵小遊戲',150,'C',0,'drive'],
  [23,'回合勝利_漂亮一擊','單回合獲勝提示',144,'D',0,'jingle'],
  [24,'回合失敗_再來一次','單回合失敗提示',108,'D',1,'jingle'],
  [25,'成績結算_連擊成績單','分數與連擊結算',116,'Bb',0,'calm'],
  [26,'繼續挑戰_還要再戰嗎','Continue 與重新挑戰',124,'E',1,'calm'],
  [27,'遊戲結束_休息後再出發','Game Over 畫面',88,'G',0,'jingle'],
  [28,'全破慶祝_打字冠軍誕生','擊敗獅王後的全破',148,'D',0,'motif'],
  [29,'結局名單_萌獸們的下一場冒險','片尾名單、後日談',108,'G',0,'motif'],
  [30,'自由練習_今天也進步一點','自由打字練習',96,'F',0,'calm'],
  [31,'OP・指尖破夜','開頭動畫主題曲',150,'D',0,'motif'],
].map(([n,name,use,bpm,key,minor,style])=>({n,name,use,bpm,key,minor:!!minor,style}));
const STAGE_TRACK = {fox:6, cat:7, corgi:8, rabbit:9, panda:10, otter:11, bear:12, raccoon:13, squirrel:14, shiba:15, tiger:16, penguin:17, lion:18};
const pad2 = n => String(n).padStart(2,'0');
const NOTE = n => 440*Math.pow(2,(n-69)/12);
const KEYROOT = {C:60,'C#':61,Db:61,D:62,Eb:63,E:64,F:65,'F#':66,Gb:66,G:67,Ab:68,A:69,Bb:70,B:71};

/* 依曲目資料合成一段 4 小節循環（旋律＋貝斯＋鼓） */
function synthPattern(t){
  const rnd = mulberry(t.n*7919+13), root = KEYROOT[t.key] || 60;
  const sc = t.minor ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  const pent = t.minor ? [0,3,5,7,10] : [0,2,4,7,9];
  const prog = t.minor ? [0,5,2,6] : [0,5,3,4];                  // i–VI–III–VII ／ I–vi–IV–V
  const deg = d => root + sc[((d%7)+7)%7] + 12*Math.floor(d/7);
  const lead = [], bass = [];
  let cur = 4;
  for(let bar=0; bar<4; bar++){
    const ch = prog[bar];
    for(let s=0; s<8; s++){
      let note;
      if(t.style==='motif' && bar%2===0 && s<4) note = deg(7 + [0,1,4,2][s]);            // 1–2–5–3 動機
      else if(t.style==='penta'){ const k = Math.floor(rnd()*pent.length); note = root + 12 + pent[k]; }
      else {
        const chordTone = [ch, ch+2, ch+4][Math.floor(rnd()*3)];
        cur = s%2===0 ? chordTone + 7 : cur + (rnd()<.5 ? 1 : -1);
        note = deg(cur);
      }
      const rest = t.style==='calm' ? rnd()<.35 : rnd()<.12;
      lead.push(rest && s ? 0 : note);
    }
    bass.push(deg(ch) - 24);
  }
  const wave = {drive:'square', motif:'sawtooth', calm:'triangle', penta:'triangle', jingle:'square'}[t.style];
  return {lead, bass, wave, drums: t.style!=='calm', bpm:t.bpm};
}

// 已放進遊戲的正式配樂（其他曲目先用合成試聽版）
function soundHint(){}   // 不顯示額外提示畫面：音樂被擋時，在開場畫面第一次按鍵／點擊就開始播
const BGM_BUILTIN = {1:'audio/bgm01.mp3', 2:'audio/bgm02.mp3', 3:'audio/bgm03.mp3', 4:'audio/bgm04.mp3', 6:'audio/bgm06.mp3', 7:'audio/bgm07.mp3', 5:'audio/bgm05.mp3', 8:'audio/bgm08.mp3', 9:'audio/bgm09.mp3', 10:'audio/bgm10.mp3', 11:'audio/bgm11.mp3', 12:'audio/bgm12.mp3', 13:'audio/bgm13.mp3', 14:'audio/bgm14.mp3', 15:'audio/bgm15.mp3', 16:'audio/bgm16.mp3', 17:'audio/bgm17.mp3', 18:'audio/bgm18.mp3', 19:'audio/bgm19.mp3', 20:'audio/bgm20.mp3', 21:'audio/bgm21.mp3', 22:'audio/bgm22.mp3', 23:'audio/bgm23.mp3', 24:'audio/bgm24.mp3', 25:'audio/bgm25.mp3', 26:'audio/bgm26.mp3', 27:'audio/bgm27.mp3', 28:'audio/bgm28.mp3', 29:'audio/bgm29.mp3', 30:'audio/bgm30.mp3', 31:'audio/bgm31.mp3'};
const Music = {
  cur:0, el:null, url:null, timer:null, step:0, next:0, pat:null, once:false, files:{}, onchange:null,
  vol(){ return CFG.music ? CFG.bgm/100 : 0; },
  hasFile(n){ return !!this.files[n]; },
  /* 遊戲各畫面自動選歌 */
  context(n){ if(this.manual) return; if(!CFG.music){ this.stop(); return; } if(this.cur===n && (this.timer || (this.el && !this.el.paused))) return; this.play(n); },
  play(n, opts={}){
    this.stopSound(); this.cur = n;
    const t = OST.find(x=>x.n===n); if(!t || !CFG.bgm) { this.changed(); return; }
    const once = t.style==='jingle' && !opts.loop;
    if(this.files[n] || BGM_BUILTIN[n]){
      if(this.files[n]){ this.url = URL.createObjectURL(this.files[n].blob); this.el = new Audio(this.url); }
      else this.el = new Audio(asset(BGM_BUILTIN[n]));
      this.el.loop = !once; this.el.volume = CFG.bgm/100;
      this.el.onended = ()=>{ this.cur = 0; this.changed(); };
      const el = this.el;
      el.play().then(()=>{ this.blocked = false; soundHint(false); })
        .catch(()=>{ if(this.el===el){ this.blocked = true; soundHint(true); } });   // 瀏覽器擋自動播放：等使用者按一下再播
    } else {
      Snd.init(); if(!Snd.ctx){ this.changed(); return; }
      this.pat = synthPattern(t); this.once = once; this.step = 0; this.next = Snd.ctx.currentTime + .08;
      this.timer = setInterval(()=>this.sched(), 40);
    }
    this.changed();
  },
  stopSound(){
    clearInterval(this.timer); this.timer = null;
    if(this.el){ this.el.pause(); this.el.onended = null; this.el = null; }
    if(this.url){ URL.revokeObjectURL(this.url); this.url = null; }
  },
  stop(){ this.stopSound(); this.cur = 0; this.changed(); },
  playing(){ return !!(this.timer || (this.el && !this.el.paused)); },
  changed(){ if(this.onchange) this.onchange(); },
  apply(){ if(this.el) this.el.volume = CFG.bgm/100; if(!CFG.music || !CFG.bgm) this.stopSound(); },
  tone(f,d,type,v,at){
    const c = Snd.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at);
    g.gain.setValueAtTime(v*this.vol(), at); g.gain.exponentialRampToValueAtTime(0.0001, at+d);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at+d+.03);
  },
  drum(kind, at){
    const c = Snd.ctx, v = this.vol();
    if(kind==='k'){ const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130,at); o.frequency.exponentialRampToValueAtTime(45,at+.12);
      g.gain.setValueAtTime(.35*v,at); g.gain.exponentialRampToValueAtTime(.0001,at+.14); o.connect(g).connect(c.destination); o.start(at); o.stop(at+.16); return; }
    const len = kind==='s' ? .12 : .03, n = Math.floor(c.sampleRate*len), buf = c.createBuffer(1,n,c.sampleRate), ch = buf.getChannelData(0);
    for(let i=0;i<n;i++) ch[i] = (Math.random()*2-1)*(1-i/n);
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = kind==='s' ? 1200 : 6000;
    s.buffer = buf; g.gain.value = (kind==='s' ? .16 : .05)*v; s.connect(f).connect(g).connect(c.destination); s.start(at);
  },
  sched(){
    const c = Snd.ctx, P = this.pat, e8 = 60/P.bpm/2;
    while(this.next < c.currentTime + .25){
      const i = this.step % 32, at = this.next;
      if(this.once && this.step >= 32){ this.stop(); return; }
      if(P.lead[i]) this.tone(NOTE(P.lead[i]), e8*.92, P.wave, .045, at);
      if(i%2===0) this.tone(NOTE(P.bass[Math.floor(i/8)] + (i%4===2 ? 7 : 0)), e8*1.7, 'triangle', .12, at);
      if(P.drums){ if(i%4===0) this.drum('k',at); if(i%8===4) this.drum('s',at); if(i%2===1) this.drum('h',at); }
      this.next += e8; this.step++;
    }
  },
};
// 匯入的音樂存在瀏覽器 IndexedDB（每首一筆），下次開啟不用再匯入
function idb(){ return new Promise((ok,no)=>{ try{ const r = indexedDB.open('typefight',1); r.onupgradeneeded = ()=>r.result.createObjectStore('kv'); r.onsuccess = ()=>ok(r.result); r.onerror = ()=>no(r.error); }catch(e){ no(e); } }); }
async function idbSet(k,v){ const db = await idb(); return new Promise((ok,no)=>{ const tx = db.transaction('kv','readwrite'); v===undefined ? tx.objectStore('kv').delete(k) : tx.objectStore('kv').put(v,k); tx.oncomplete = ok; tx.onerror = ()=>no(tx.error); }); }
async function idbGet(k){ const db = await idb(); return new Promise((ok,no)=>{ const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = ()=>ok(r.result); r.onerror = ()=>no(r.error); }); }
async function loadBgmFiles(){ return;   // 不提供匯入功能：只播放遊戲內建的配樂
  try{ for(const t of OST){ const v = await idbGet('bgm_'+t.n); if(v && v.blob) Music.files[t.n] = v; } }catch(e){}
  if(cur==='jukeScreen') buildJuke();
}

/* ═════════════ 字庫 ═════════════ */
/* 程度：由簡單到難 */
const LV_NAME = {
  zh:['注音＋標點','單字','詞語','句子'],
  en:['小寫＋符號','大小寫交錯','英文單字','英文句子'],
  mixed:['注音／小寫','單字／大小寫','詞語／單字','中英句子'],
};
const LV_DESC = {
  zh:['注音符號和標點符號（注音可以直接按鍵盤上對應的鍵）','一次一個中文字，旁邊提示出自哪個詞','兩個字以上的詞語和成語','完整的短句，標點也要打'],
  en:["小寫字母和常用符號 , . ; / ' -",'大寫、小寫字母交錯出現，要分大小寫（大寫按 Shift）','完整的英文單字','完整的英文短句，大小寫和標點都要打對'],
};
const SPD_NAME = {easy:'慢', normal:'中', hard:'快'};
const SPD_DESC = {easy:'掉落較慢，電腦對手較弱', normal:'速度中等', hard:'掉落較快，電腦對手也更快'};
const lvName = (lang, lv) => (LV_NAME[lang] || LV_NAME.zh)[(lv||1)-1];
/* 程度①是「按鍵練習」：不經過輸入法、不用選字，直接看按了哪個鍵 */
const ZH_PUNCT_STROKE = {'，':'ctrl+,', '。':'ctrl+.', '？':'ctrl+?', '！':'ctrl+!', '：':'ctrl+:'};   // 中文標點＝英文標點的按鍵再加 Ctrl
const ZH_PUNCT_STROKE_BASE = {'，':',', '。':'.', '？':'Shift + /', '！':'Shift + 1', '：':'Shift + ;'};
function strokeOf(g){
  if(ZY2KEY[g.w]) return ZY2KEY[g.w];
  if(ZH_PUNCT_STROKE[g.w]) return ZH_PUNCT_STROKE[g.w];
  return g.w;
}
const CODE_CHAR = {Minus:['-','_'], Equal:['=','+'], Comma:[',','<'], Period:['.','>'], Slash:['/','?'], Semicolon:[';',':'], Quote:["'",'"'], Backquote:['`','~'], BracketLeft:['[','{'], BracketRight:[']','}'], Backslash:['\\','|'], Space:[' ',' ']};
function codeChar(code, shift){
  if(/^Key[A-Z]$/.test(code)){ const c = code[3]; return shift ? c : c.toLowerCase(); }
  if(/^Digit\d$/.test(code)){ const d = code[5]; return shift ? ')!@#$%^&*('[+d] : d; }
  const m = CODE_CHAR[code]; return m ? m[shift?1:0] : '';
}
const PUNCT_N = {'，':',','。':'.','？':'?','！':'!','：':':','；':';','、':','};
const PUNCT_HINT = {'，':'逗號','。':'句號','？':'問號','！':'驚嘆號','：':'冒號',',':'comma 逗號','.':'period 句號',';':'semicolon 分號','/':'slash 斜線',"'":'apostrophe 撇號','-':'hyphen 連字號'};
function normT(s, cs, keepTail){
  s = String(s).replace(/\s+/g,' ').replace(/^ /,'');   // 中文標點不再當成英文標點：中文題一定要打全形標點（Ctrl + 標點鍵）
  if(!keepTail) s = s.replace(/ $/,'');
  return cs ? s : s.toLowerCase();
}
const keysOf = g => g._k || (g._k = [g.w, ...(g.alt||[])].filter(Boolean).map(a=>normT(a, g.cs)));
/* 方塊寬度（格數）：一個字一格，詞語、句子會變寬 */
function cellsFor(x){
  const n = [...x.w].length; if(n <= 1) return 1;
  if(x.lang==='zh') return Math.min(COLS, n <= 4 ? n : Math.ceil(n/1.3));
  return Math.min(COLS, Math.max(1, Math.ceil(n/2.6)));
}
function buildBank(lang, lv, diff){
  lv = +lv || 2;
  const tiers = {easy:[0], normal:[0,1], hard:[1,2]}[diff] || [0,1];
  const langs = lang==='mixed' ? ['zh','en'] : [lang];
  const out = [], seen = new Set();
  const add = x => { const k = x.lang + '|' + normT(x.w, x.cs); if(seen.has(k)) return; seen.add(k); out.push(x); };
  const enAll = WORDS.en.flat(), exOf = ch => { const e = enAll.find(([w])=>w[0]===ch.toLowerCase()); return e ? e[0] : ''; };
  langs.forEach(l=>{
    if(l==='zh'){
      if(lv===1){
        [...ZHUYIN_SYMBOLS].forEach(z=>add({w:z, h:`按 ${(ZY2KEY[z]||'').toUpperCase()}`, lang:'zh', alt:[ZY2KEY[z]]}));
        [...ZH_PUNCT].forEach(p=>add({w:p, h:`${PUNCT_HINT[p]}（Ctrl + ${ZH_PUNCT_STROKE_BASE[p]}）`, lang:'zh'}));
      } else if(lv===2){
        // 單字：把詞拆成單字，提示顯示出自哪個詞（方便用注音選對字）
        tiers.forEach(t=>WORDS.zh[t].forEach(([w])=>[...w].forEach(ch=>{ if(/[㐀-鿿]/.test(ch)) add({w:ch, h:w, lang:'zh'}); })));
      } else if(lv===3){
        tiers.forEach(t=>WORDS.zh[t].forEach(([w,h,zo])=>add({w, h, lang:'zh', zo})));   /* zo：破音字注音（擴充包可用） */
      } else SENTENCES.zh.forEach(([w,h,zo])=>add({w, h, lang:'zh', zo}));   // zo：唐詩破音字的注音
    } else {
      const abc = 'abcdefghijklmnopqrstuvwxyz';
      if(lv===1){
        [...abc].forEach(ch=>add({w:ch, h:exOf(ch), lang:'en', cs:true}));
        [...EN_SYMBOLS].forEach(ch=>add({w:ch, h:PUNCT_HINT[ch]||'', lang:'en', cs:true}));
      } else if(lv===2){
        [...abc].forEach(ch=>{ add({w:ch, h:exOf(ch), lang:'en', cs:true}); add({w:ch.toUpperCase(), h:'Shift + '+ch.toUpperCase(), lang:'en', cs:true}); });
      } else if(lv===3){
        tiers.forEach(t=>WORDS.en[t].forEach(([w,h])=>add({w, h, lang:'en'})));
      } else SENTENCES.en.forEach(([w,h])=>add({w, h, lang:'en', cs:true}));
    }
  });
  return out;
}

/* ═════════════ 畫面切換 ═════════════ */
let cur = 'titleScreen', menuIdx = 0;
const MENU_N = () => document.querySelectorAll('.mbtn').length;
function show(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $('#'+id).classList.add('active'); cur = id; if(id!=='titleScreen') soundHint(false);
  const auto = {titleScreen:1, menuScreen:2, settingsScreen:2, onlineScreen:2, practiceScreen:4, selectScreen:3, chapterScreen:3}[id];
  if(auto && Snd.ctx) Music.context(auto);
  if(id==='settingsScreen' || id==='practiceScreen'){ const s = $('#'+id), r = s.querySelector(':scope > .row'); if(r && r._bi===undefined) r._bi = 1; formFocus(s, 0, false); }
  if(id === 'resultScreen') $('#resBg').src = $('#arenaBg').src;   // 結算畫面：用剛剛的場景虛化當背景
  if(id === 'menuScreen'){ $('#coinNum').textContent = coins.toLocaleString(); hlMenu(); $('#hiscore').textContent = `最高分 ${(records[0]?.score||0).toLocaleString()}`; }
}
function hlMenu(){ document.querySelectorAll('.mbtn').forEach((el,i)=>el.classList.toggle('sel', i===menuIdx)); }

/* ═════════════ 選角 ═════════════ */
let flow = {mode:'arcade', route:[], idx:0, player:null, lang:CFG.lang};
let pickId = null;

function buildSelect(){
  const g = $('#charsGrid'); g.innerHTML = '';
  CHARS.forEach(ch=>{
    const d = document.createElement('div');
    d.className = 'char-card' + (ch.boss ? ' boss' : '');
    d.dataset.id = ch.id;
    d.style.setProperty('--dl', `-${(Math.random()*2.6).toFixed(2)}s`);   // 每個角色擺動節奏錯開
    d.innerHTML = `<div class="boss-badge">${ch.boss ? 'BOSS' : ''}</div><img src="${imgFace(ch.id)}" alt="${ch.name}"><div class="c-name">${ch.name}</div><div class="lock">🔒</div>`;
    d.onclick = ()=>pickChar(ch.id);
    d.onmouseenter = ()=>{ if(isOpen(ch.id)) showBig(ch.id); };
    g.appendChild(d);
    const pre = new Image(); pre.src = imgAct(ch.id,'idle');
  });
  g.onmouseleave = ()=>{ if(pickId) showBig(pickId); };
}
/* 左側 1P 大圖：全身待機姿勢＋KOF 式呼吸擺動 */
let bigShown = null;
function showBig(id){
  if(bigShown === id) return; bigShown = id;
  const ch = charById(id), el = $('#bigP1');
  el.src = imgIdleFr(id,0); el.classList.remove('enter','go'); void el.offsetWidth; el.classList.add('enter');
  for(let i=1;i<(IDLE_N[id]||IDLE_FR);i++){ const im = new Image(); im.src = imgIdleFr(id,i); }   // 先載入其他格
  $('#selBg').src = imgStage(id);
  $('#prevName').textContent = `${ch.name} / ${ch.en}`;
  $('#prevType').textContent = `${ch.type}｜主場：${STAGE_NAME[id]}`;
  $('#prevAtk').textContent = `攻擊力 ×${ch.atk.toFixed(2)}`;
  $('#prevSpecial').textContent = `大絕招：${ch.special}`;
  drawPattern($('#prevPattern'), ch.pattern);
}
/* 選角大圖：六格待機動畫逐格循環（取代原本的 CSS 搖擺） */
const IDLE_FR = 6, IDLE_N = {fox:16, cat:16, rabbit:16, panda:16, corgi:16, otter:16, bear:16, squirrel:16, raccoon:16, lion:16, penguin:16, shiba:16, tiger:16};   // IDLE_N：有上傳 16 格選角準備動作的角色
const imgIdleFr = (id,i) => IDLE_N[id] ? asset(`img/idle16/${id}_${i}.webp?v=2`) : asset(`img/idle/${id}_${i}.webp?v=1`);
let bigT = 0;
let bigFr = 0;
setInterval(()=>{ const el = $('#bigP1'); if(!el || !bigShown || cur!=='selectScreen' || confirming) return; bigT += 50; if(bigT < (IDLE_N[bigShown] ? 90 : 140)) return; bigT = 0; bigFr = (bigFr+1) % (IDLE_N[bigShown]||IDLE_FR); el.src = imgIdleFr(bigShown, bigFr); }, 50);
/* 右側 CPU：剪影輪播＋問號 */
let p2Timer = null;
function startP2(mode){
  clearInterval(p2Timer);
  const tag = $('#p2Tag'), q = $('#qmark'), img = $('#bigP2');
  tag.textContent = mode==='online' ? '2P' : 'CPU';
  $('#p2Name').textContent = mode==='online' ? '等待連線' : '???';
  $('#p2Type').textContent = mode==='arcade' && flow.ch ? '無限連戰，每 5 關遇到金鬃獅王' : {story:'5 位隨機對手＋第 6 關搭檔', arcade:'隨機對手，最後是金鬃獅王', online:'進入大廳後與朋友連線'}[mode];
  q.classList.remove('hide'); img.classList.add('sil');
  const ids = CHARS.map(c=>c.id); let k = rand(ids.length);
  const tick = ()=>{ if(cur!=='selectScreen'){ clearInterval(p2Timer); return; } k = (k+1)%ids.length; if(ids[k]!==pickId) img.src = imgAct(ids[k],'idle'); };
  tick(); p2Timer = setInterval(tick, 170);
}
function openSelect(mode){
  flow.mode = mode; confirming = false;
  document.querySelectorAll('.char-card').forEach(c=>{ c.classList.remove('sel'); c.classList.toggle('locked', !isOpen(c.dataset.id)); });
  $('#fightBtn').textContent = mode==='online' ? '進入連線大廳 ▶' : '就用這位出戰！⚔️';
  $('#selTag').textContent = `${mode==='arcade' && flow.ch ? '挑戰模式' : {story:'故事模式', arcade:'街機模式', online:'網路對戰'}[mode]}｜${LANG_NAME[CFG.lang]}｜${mode==='story' ? '程度①→④' : lvName(CFG.lang, CFG.lv)}｜速度${SPD_NAME[CFG.diff]}`;
  const chSel = (mode==='arcade' && !!flow.ch) || mode==='practice'; $('#selectScreen').classList.toggle('ch-sel', chSel);   // 挑戰／練習模式：只選自己的角色和場地，不顯示 CPU
  if(mode==='arcade' && flow.ch){ $('#selTag').textContent = `挑戰模式｜${LANG_NAME[CFG.lang]}｜難度${CH_QD_NAME[CFG.qd]||'普通'}｜限時 ${CFG.chTime||60} 秒`;
    $('#chSelIc').textContent = '🏅'; $('#chSelT').textContent = '選一位你的代表角色'; $('#chSelP').textContent = '挑戰成功後，這位角色會畫在你的獎狀上！'; }
  if(mode==='practice'){ const P = CFG.practice; $('#selTag').textContent = `練習模式｜${LANG_NAME[P.lang]||''}｜程度${'①②③④'[(P.lv||1)-1]} ${['符號','單字','詞語','句子'][(P.lv||1)-1]}｜速度${SPD_NAME[P.speed]||'中'}｜${P.time ? P.time+' 秒挑戰' : '自由練習'}`;
    $('#chSelIc').textContent = ''; $('#chSelT').textContent = '選擇你的角色'; $('#chSelP').textContent = '沒有對手，選好場地就開始練習！'; }
  if(chSel) selStageShow();
  const cont = $('#continueBar');
  if(mode==='story' && progress){
    const h = charById(progress.hero);
    cont.innerHTML = `<img class="cont-face" src="${imgFace(h.id)}" alt="">已儲存的旅程：<b>${h.name}</b>　第 ${progress.chapter+1} / ${storyRoute(h.id).length} 關 <button class="btn-primary small" id="contBtn">繼續旅程 ▶</button>`;
    cont.style.display = 'flex';
    $('#contBtn').onclick = ()=>{ flow.player = progress.hero; flow.route = storyRoute(progress.hero); flow.idx = progress.chapter; showChapter(); };
  } else cont.style.display = 'none';
  setLang(CFG.lang);
  show('selectScreen');
  bigShown = null;
  const start = mode==='practice' && isOpen(CFG.practice.hero) ? CFG.practice.hero : pickId && isOpen(pickId) ? pickId : (progress && mode==='story' ? progress.hero : 'fox');
  pickChar(start, true);
  startP2(mode);
}
function setLang(l){ flow.lang = l; }
// 場地選擇畫面（練習／挑戰模式選完角色後）
let stageDone = false, stOpts = [], stSel = 0;
function openStagePick(){
  const [o,k] = selStageKey(), pr = flow.mode==='practice';
  stOpts = (pr ? [] : ['']).concat(CHARS.map(c=>c.id), dlcStageIds());   // 全部 13 個場地都列出，未解鎖的上鎖
  const cur = o[k] && stageOpen(o[k]) ? o[k] : (pr ? pickId : '');
  stSel = Math.max(0, stOpts.indexOf(cur));
  $('#stageGrid').innerHTML = stOpts.map((id,i)=> id ? `<div class="st-card ${stageOpen(id)?'':'lk'}" data-i="${i}"><img src="${imgStage(id)}" alt=""><span>${STAGE_NAME[id]||''}</span></div>`
    : `<div class="st-card auto" data-i="${i}">🎲<span>每關換場地</span></div>`).join('');
  $('#stageGrid').style.gridTemplateColumns = `repeat(${Math.max(5, Math.ceil(stOpts.length/3))},minmax(0,1fr))`;   /* 場地變多（擴充包）時加欄數，固定三排、不超出畫面 */
  $('#stageGrid').querySelectorAll('.st-card').forEach(c=>{ c.onclick = ()=>{ const i = +c.dataset.i; if(c.classList.contains('lk')){ Snd.typo(); toast('🔒 到遊戲商店解鎖這個場地（或解鎖這位角色）就能使用'); return; } if(stSel===i) stageGo(); else { stSel = i; Snd.cursor(); stageMark(); } }; });
  stageMark(); stMuShow(); $('#stageOv').classList.add('on');
}
// 場地畫面下方的背景音樂（挑戰：CFG.chMusic，0 = 跟著場地；練習：CFG.practice.music，0 = 預設）
// 目前模式自選的背景音樂（0 = 沒選）
function userMusic(){ const n = flow.mode==='practice' ? (CFG.practice||{}).music : flow.mode==='arcade' && flow.ch ? CFG.chMusic : 0; return n && musicOpen(n) ? n : 0; }
function stMuKey(){ return flow.mode==='practice' ? [CFG.practice,'music'] : [CFG,'chMusic']; }
function stMuShow(){ const [o,k] = stMuKey(); if(!chMusicOpts().includes(o[k]||0)) o[k] = 0; const t = o[k] && OST.find(x=>x.n===o[k]);
  $('#stMuV').textContent = t ? `♪ ${pad2(t.n)} ${t.name.replace(/_/g,' ')}` : (flow.mode==='practice' ? '🎵 預設音樂' : '🎲 跟著場地換音樂'); }
function stMuMove(d){ const [o,k] = stMuKey(), m = chMusicOpts(); o[k] = m[(m.indexOf(o[k]||0)+d+m.length)%m.length]; saveCfg(); Snd.select(); stMuShow(); Music.manual = false; Music.context(o[k] || 3); }   // 換音樂時馬上試聽
function stageMark(){ $('#stageGrid').querySelectorAll('.st-card').forEach(c=>c.classList.toggle('on', +c.dataset.i===stSel)); $('#stageGrid .st-card.on')?.scrollIntoView({block:'nearest'}); }
function stageGo(){ if(stOpts[stSel] && !stageOpen(stOpts[stSel])){ Snd.typo(); toast('🔒 這個場地還沒解鎖'); return; } const [o,k] = selStageKey(); o[k] = stOpts[stSel] || ''; saveCfg(); Snd.ok(); $('#stageOv').classList.remove('on'); stageDone = true; proceedFromSelect(); }
function stageBack(){ Snd.select(); $('#stageOv').classList.remove('on'); }
document.addEventListener('keydown', e=>{
  if(!$('#stageOv') || !$('#stageOv').classList.contains('on')) return;
  const mv = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key);
  if(mv){ const cards = [...$('#stageGrid').querySelectorAll('.st-card')], curC = cards.find(c=>+c.dataset.i===stSel) || cards[0]; const nx = curC ? gridNav(cards, curC, e.key) : null; if(nx && nx!==curC){ stSel = +nx.dataset.i; Snd.cursor(); stageMark(); } }   /* 照畫面位置移動場地選框 */
  else if(e.key==='Enter' && stOpts[stSel] && !stageOpen(stOpts[stSel])){ Snd.typo(); toast('🔒 這個場地還沒解鎖'); }
  else if(e.key==='Enter'){ stageGo(); } else if(e.key==='Escape'){ stageBack(); } else if(e.key==='q'||e.key==='Q'){ stMuMove(-1); } else if(e.key==='e'||e.key==='E'){ stMuMove(1); } else return;
  e.preventDefault(); e.stopPropagation();
}, true);
// 選角畫面右側的場地選擇（挑戰：CFG.chStage；練習：CFG.practice.stage；'' = 自動）
function selStageKey(){ return flow.mode==='practice' ? [CFG.practice,'stage'] : [CFG,'chStage']; }
function selStageShow(){ const [o,k] = selStageKey(); if(o[k] && !stageOpen(o[k])) o[k] = ''; $('#chSelStage').textContent = o[k] ? STAGE_NAME[o[k]] : (flow.mode==='practice' ? '跟著角色的場地' : '跟著對手換場地'); }
function selStageMove(d){ const [o,k] = selStageKey(), opts = chStageOpts(), i = opts.indexOf(o[k]||''); o[k] = opts[(i+d+opts.length)%opts.length]; saveCfg(); Snd.select(); selStageShow(); }
// 挑戰模式分數倍率：中英混打＋快速＋困難最高（約 ×2）
const CH_MULT = {lang:{zh:1.3, en:1, mixed:1.5}, spd:{easy:1, normal:1, hard:1}, qd:{easy:.6, normal:1, hard:1.5}};   // 難度倍率拉開：困難題目長、要選字，同樣時間一定拿最高分
function chMult(){ return Math.round((CH_MULT.lang[CFG.lang]||1) * (CH_MULT.spd[CFG.diff]||1) * (CH_MULT.qd[CFG.qd]||1) * 100) / 100; }
const DIFF_NAME = {easy:'簡單', normal:'普通', hard:'困難'}, LANG_NAME = {zh:'中文', en:'英文', mixed:'中英混打'};
function pickChar(id, silent){
  if(confirming) return;
  if(id==='lion' && !isOpen('lion')){ Snd.typo(); toast('🔒 打完獅王隱藏章的真結局後，到遊戲商店用金幣解鎖金鬃獅王！'); return; }
  if(!isOpen(id)){ Snd.typo(); toast('🔒 在故事中遇見後，到遊戲商店用金幣解鎖！'); return; }
  pickId = id; if(!silent) Snd.cursor();
  document.querySelectorAll('.char-card').forEach(c=>c.classList.toggle('sel', c.dataset.id===id));
  showBig(id); $('#bigN1').dataset.n = charById(id).name; $('#bigN1').textContent = ' ';   // 名稱顯示在大角色頭上
}
/* 方向鍵照畫面上格子的實際位置移動（第三排置中也不會亂跳） */
function gridNav(els, curEl, key){
  const c = el => { const r = el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2, h:r.height, w:r.width}; };
  const o = c(curEl), all = els.filter(el=>el!==curEl).map(el=>({el, ...c(el)}));
  if(key==='ArrowLeft' || key==='ArrowRight'){
    const sgn = key==='ArrowRight' ? 1 : -1, row = all.filter(p=>Math.abs(p.y-o.y) < o.h/2);
    const fwd = row.filter(p=>(p.x-o.x)*sgn > 5).sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x));
    if(fwd.length) return fwd[0].el;
    const wrap = row.sort((a,b)=>(a.x-b.x)*sgn); return wrap.length ? wrap[0].el : curEl;   // 到底就繞回這一排的另一端
  }
  const sgn = key==='ArrowDown' ? 1 : -1;
  let cand = all.filter(p=>(p.y-o.y)*sgn > o.h/2);
  if(!cand.length){ cand = all.filter(p=>(o.y-p.y)*sgn > o.h/2); if(!cand.length) return curEl; const far = Math.max(...cand.map(p=>Math.abs(p.y-o.y))); cand = cand.filter(p=>Math.abs(Math.abs(p.y-o.y)-far) < o.h/2); }   // 到底就繞到另一端那一排
  else { const near = Math.min(...cand.map(p=>Math.abs(p.y-o.y))); cand = cand.filter(p=>Math.abs(Math.abs(p.y-o.y)-near) < o.h/2); }
  return cand.sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0].el;
}
function drawPattern(cv, pat){
  const s = 9, ctx = cv.getContext('2d'); cv.width = 6*s; cv.height = pat.length*s;
  pat.forEach((row,r)=>[...row].forEach((c,k)=>{ ctx.fillStyle = PAL[c].b; ctx.fillRect(k*s,r*s,s-1,s-1); }));
}
/* 故事模式 v2.0：六關本篇（前 5 關隨機抽定、第 6 關固定搭檔）＋ 12 角全開後的第 7 關獅王隱藏章 */
const allOpen = () => Teacher || Dev || CHARS.filter(c=>!c.boss).every(c=>unlocked.includes(c.id));
let storyDone = lsGet('tf_story_done', []), trueDone = lsGet('tf_true', []);
function storyRoute(hero){
  const tail = allOpen() && hero!=='lion' ? ['lion'] : [];
  if(progress && progress.hero===hero && Array.isArray(progress.route)) return progress.route.slice(0,6).concat(tail);
  const st = typeof STORY!=='undefined' && STORY.heroes[hero], partner = st ? st.partner : null;
  const mix = a => a.sort(()=>Math.random()-.5);
  let pool = mix(CHARS.filter(c=>!c.boss && c.id!==hero && c.id!==partner && isOpen(c.id)).map(c=>c.id));
  if(pool.length < 6) pool = pool.concat(mix(CHARS.filter(c=>!c.boss && c.id!==hero && c.id!==partner && !pool.includes(c.id)).map(c=>c.id)));
  return pool.slice(0,5).concat(partner || pool[5], tail);
}
/* 劇情文字：角色台詞用對話框，旁白／戰後用敘述框 */
function storyHTML(lines, hero, opp){
  return lines.map(([who,t])=>{
    const id = (who==='主角'||who==='hero') ? hero.id : who==='對手' ? opp.id : who, ch = CHARS.find(c=>c.id===id);
    if(ch) return `<div class="say ${id===hero.id?'me':'opp'}">${id===hero.id?`<img src="${imgFace(id)}" alt="">`:''}<span><b>${ch.name}</b>「${esc(t)}」</span></div>`;
    if(who==='結局字幕') return `<div class="say cap">${esc(t)}</div>`;
    return `<div class="say nar">${who && !['旁白','戰後','畫面'].includes(who) ? `<b>${esc(who)}</b>　` : ''}${esc(t)}</div>`;
  }).join('');
}
function storyChapterLines(hero, opp){
  if(typeof STORY==='undefined') return null;
  const st = STORY.heroes[hero.id], i = flow.idx; let L = [];
  if(i===0) L = L.concat([['', st ? `《${st.title}》` : '《走下王座》']], hero.id==='lion' ? [] : STORY.prologue, st ? st.open : STORY.epilogue.slice(0,1));
  if(st && st.stages && i<5){ const g = st.stages[i], e = st.enc && st.enc[opp.id]; return L.concat([['', `第 ${i+1} 關・${g.title}`]], g.pre, e ? [['對手', e[0]]] : []); }   /* 獅王《走下王座》：關卡主題＋當前對手專屬對話 */
  if(st && st.stages && i===5) return L.concat(st.c6pre);
  if(i===6 && st) return L.concat(st.c7pre, STORY.lionTwist);
  if(i===5 && st && opp.id===st.partner) return L.concat(st.c6pre, isOpen(st.partner) ? [['hero','這次把新的發現也一起驗證。']] : []);
  const e = STORY.enc[opp.id]; if(e) L.push(['', e.pre]);
  if(st && i>0) L.push(['hero', st.hook]);
  return L;
}
function storyResultLines(win, opp, extra){
  if(typeof STORY==='undefined') return null;
  const st = STORY.heroes[flow.player], i = flow.idx;
  if(!win) return st && st.retry && i===5 ? st.retry : [['', '先休息一下。剛才那段輸入，你已經比前一次穩了。準備好就再來一場。']];
  if(st && st.stages && i<5){ const e = st.enc && st.enc[opp.id]; return st.stages[i].post.concat(e ? [['共同記錄', e[1]]] : [], i===4 ? [['', st.t5]] : [], extra||[]); }
  if(st && st.stages && i===5) return st.c6post.concat(extra||[]);
  let L;
  if(i===6 && st) L = st.c7post.concat(st.trueEnd);
  else if(i===5 && st) L = st.c6post.concat(st.end6, [['續章提示', allOpen() ? '雲上王座的道路已開啟。' : '留下的謎團，等待十二位夥伴共同開啟雲宮。']]);
  else { const e = STORY.enc[opp.id]; L = e ? [['', e.post]] : []; if(i===4 && st) L.push(['', st.t5]); if(!st && i===5) L = L.concat(STORY.epilogue); }
  return L.concat(extra||[]);
}
const STORY_TIME = 120;   // 每章限時（原 60 秒，配合目標字數加長）
const STORY_HP = 10;   // 故事模式血量：每打錯一個字扣 1，扣光就輸掉這一章
function storyHurt(b){ const m = b.match; if(!m || !m.practice || !m.practice.goal || m.over) return;
  if(m.practice.chal){ b.score = Math.max(0, b.score - CH_PEN); m.banner(b, `−${CH_PEN} 分`, '#ff7b7b'); m.pose(0, 'hurt', 300); return; }   // 挑戰模式：答錯扣分，不扣血
  m.hp = (m.hp ?? STORY_HP) - 1; m.pose(0, 'hurt', 400); }
function chGoal(lv){   // 挑戰模式：限時打字，每關限時可選（30～120 秒），目標字數依時間比例，關數越高目標越多
  const t = CFG.chTime || 60; return {time:t, goal:Math.max(3, Math.round(([22,14,10,7][lv-1] + (flow.idx%3)*2) * ({easy:.75, hard:1.25}[CFG.diff] || 1) * t/60))};
}
function storyGoal(){   // 每章目標：程度越高字越長，所以數量較少；同一程度內逐章增加
  const lv = storyLv(flow.idx), boss = charById(flow.route[flow.idx]).boss;
  const lvE = Math.max(lv, flow.lang!=='en' ? ({normal:3, hard:4}[CFG.qd] || 0) : 0), sent = flow.lang!=='en' && lvE===4;   /* 中文困難＝打句子／唐詩：用句子的通關標準 */
  if(sent) return {time:150, goal:Math.max(3, Math.round(((flow.lang==='zh' ? 6 : 8) + (flow.idx%2) + (boss ? 1 : 0)) * ({easy:.8, hard:1.2}[CFG.diff] || 1))), sent:true};
  const base = [60,36,24,15][lvE-1]   /* 原 [24,14,10,6]：關卡太短，加長到一章約 40～60 秒 */  + (flow.idx%2)*2 + (boss ? 2 : 0);
  return {time:STORY_TIME, goal:Math.max(3, Math.round(base * ({easy:.75, hard:1.25}[CFG.diff] || 1)))};
}
let confirming = false;
function startFromSelect(){
  if(!pickId || confirming) return;
  confirming = true;
  const el = $('#bigP1'); el.src = imgAct(pickId,'win'); el.classList.remove('enter','go'); void el.offsetWidth; el.classList.add('go');
  Snd.super();
  setTimeout(()=>{ confirming = false; el.classList.remove('go'); el.src = imgAct(pickId,'idle'); proceedFromSelect(); }, 750);
}
function proceedFromSelect(){
  flow.player = pickId; flow.idx = 0;
  if(flow.mode==='online'){ openLobby(); return; }
  if((flow.mode==='practice' || (flow.mode==='arcade' && flow.ch)) && !stageDone){ openStagePick(); return; }   // 練習／挑戰：選完角色再選場地
  stageDone = false;
  if(flow.mode==='practice'){ CFG.practice.hero = pickId; saveCfg(); maybeHowTo(launchPractice); return; }
  if(flow.mode==='story'){
    progress = null;   // 另開新旅程：重新抽前 5 關，並連同關卡一起存檔
    flow.route = storyRoute(pickId);
    if(allOpen() && storyDone.includes(pickId) && flow.route.length===7) flow.idx = 6;   // 本篇已通關：直接進隱藏章
    progress = {hero:pickId, chapter:flow.idx, route:flow.route.slice(0,6)}; lsSet('tf_progress', progress);
    showChapter();
  } else {
    // 街機：隨機 4 位對手＋最終頭目，分數累計、有接關次數
    const pool = CHARS.filter(c=>!c.boss && c.id!==pickId).map(c=>c.id).sort(()=>Math.random()-.5);
    flow.route = pool.slice(0,4).concat(pickId==='lion' ? [pool[4]] : ['lion']);
    flow.total = 0; flow.credits = 3; flow.over = false;
    if(flow.ch){   // 挑戰模式：無限連戰（先排 100 關），每第 5 關是獅王，沒有接關
      flow.route = []; for(let i=0;i<100;i++) flow.route.push((i%5===4 && pickId!=='lion') ? 'lion' : pool[i % pool.length]);
      flow.credits = 0;
    }
    showVS();
  }
}

/* ═════════════ 劇情卡（每一關開戰前） ═════════════ */
function showChapter(){
  const opp = charById(flow.route[flow.idx]), last = flow.idx === flow.route.length-1;
  $('#chapBg').src = imgStage(opp.id);
  $('#chapOpp').src = imgFront(opp.id);
  const hero = charById(flow.player), lv = Math.max(storyLv(flow.idx), flow.lang!=='en' ? ({normal:3, hard:4}[CFG.qd] || 0) : 0);
  $('#chapChip').textContent = (opp.boss ? 'FINAL BOSS｜' : '') + `第 ${flow.idx+1} 章 / 共 ${flow.route.length} 章`;
  $('#chapStage').textContent = STAGE_NAME[opp.id];
  $('#chapLv').innerHTML = `本章練習：<b>${'①②③④'[lv-1]} ${lvName(flow.lang, lv)}</b>　目標：${storyGoal().time} 秒內打對 <b>${storyGoal().goal}</b> ${storyGoal().sent ? '句' : '個'}${flow.idx>=2 ? '（不顯示提示鍵盤）' : ''}　❤ 血量 ${STORY_HP}（打錯一個字扣 1）` + (flow.idx && storyLv(flow.idx)!==storyLv(flow.idx-1) ? '<span class="lv-up">程度升級！</span>' : '');
  const sl = storyChapterLines(hero, opp);
  if(sl) $('#chapLine').innerHTML = storyHTML(sl, hero, opp); else
  $('#chapLine').innerHTML = `<div class="say opp"><b>${opp.name}</b>「${LINES[opp.id]}」</div><div class="say me"><img src="${imgFace(hero.id)}" alt=""><span><b>${hero.name}</b>「${HERO_GO[hero.id]}」</span></div>`;
  $('#chapRoute').innerHTML = flow.route.map((id,i)=>`${!i || storyLv(i)!==storyLv(i-1) ? `<span class="rt-lv">${'①②③④'[storyLv(i)-1]}</span>` : ''}<div class="rt ${i<flow.idx?'done':i===flow.idx?'now':''}"><img src="${imgFace(id)}" alt=""></div>`).join('');
  const hb = $('#chapHidden'); if(hb){ hb.style.display = allOpen() && flow.player!=='lion' && flow.idx<6 && flow.route.length===7 ? '' : 'none'; hb.onclick = ()=>{ flow.idx = 6; Snd.ok(); showChapter(); }; }
  $('#chapGo').textContent = last && opp.boss ? '挑戰金鬃獅王！（Enter）' : '開始對戰！（Enter）';
  show('chapterScreen');
  if(flow.mode==='story' && flow.idx===0 && flow.introFor!==flow.player){ flow.introFor = flow.player; playIntro(hero.id); }   // 每位角色的開場短動畫
}
function playIntro(id){
  const hero = charById(id), st = typeof STORY!=='undefined' && STORY.heroes[id], ov = $('#endOv');
  const cg = CG_ART.includes(id); $('#endBg').src = cg ? asset(`img/intro/${id}.webp?v=1`) : imgStage(id); $('#introHero').src = imgAct(id, 'special');
  $('#introName').textContent = hero.name; $('#introEn').textContent = hero.en;
  $('#introTitle').textContent = st ? `《${st.title}》` : ''; $('#introHook').textContent = st && st.hook ? `「${st.hook}」` : '';
  ov.className = 'end-ov on stage0' + (cg ? ' cg' : ''); Snd.ok();
  let done = false; const tok = ov._tok = (ov._tok||0)+1;
  const close = ()=>{ if(done || ov._tok!==tok) return; done = true; clearTimeout(t); ov.className = 'end-ov'; document.removeEventListener('keydown', key, true); };
  const key = e=>{ e.preventDefault(); e.stopPropagation(); close(); };
  const t = setTimeout(close, 5200);
  ov.onclick = close; setTimeout(()=>document.addEventListener('keydown', key, true), 400);
}
function chapterGo(){ Snd.ok(); maybeHowTo(launchMatch); }

/* ═════════════ 街機：VS 登場畫面 ═════════════ */
let vsTimer = null;
function showVS(){
  const opp = charById(flow.route[flow.idx]), hero = charById(flow.player), last = flow.idx === flow.route.length-1;
  $('#vsBg').src = imgStage(flow.ch && CFG.chStage && stageOpen(CFG.chStage) ? CFG.chStage : opp.id); $('#vsScreen').classList.toggle('chal', !!flow.ch);   // 挑戰模式：只顯示自己的角色
  $('#vsP1').src = imgAct(hero.id, 'idle'); $('#vsP2').src = imgAct(opp.id, 'idle');
  $('#vsN1').textContent = hero.name; $('#vsN2').textContent = opp.name + (opp.boss ? ' 👑' : '');
  $('#vsRound').textContent = flow.ch ? 'CHALLENGE' : last ? 'FINAL ROUND' : `ROUND ${flow.idx+1}`;
  $('#vsInfo').innerHTML = flow.ch ? `難度 <b>${CH_QD_NAME[CFG.qd]||'普通'}</b>　限時 <b>${CFG.chTime||60} 秒</b>　最佳 <b>${((chAll(chBest)[CFG.qd||'normal']||{}).score||0).toLocaleString()} 分</b>` : `總分 <b>${(flow.total||0).toLocaleString()}</b>　接關 <b>${'♥'.repeat(flow.credits)}${'♡'.repeat(Math.max(0,3-flow.credits))}</b>　${STAGE_NAME[opp.id]}`;
  const s = $('#vsScreen'); s.classList.remove('go'); show('vsScreen'); void s.offsetWidth; s.classList.add('go');
  Music.context(flow.ch ? 22 : 5); Snd.super();   // 挑戰模式的 VS 畫面播第 22 首
  clearTimeout(vsTimer); vsTimer = setTimeout(vsGo, 2800);
}
function vsGo(){ clearTimeout(vsTimer); if(cur!=='vsScreen') return; Snd.ok(); maybeHowTo(launchMatch); }

/* ═════════════ 難度 ═════════════ */
function levelFor(){
  const base = {easy:.1, normal:.38, hard:.68}[CFG.diff] ?? .38;
  const prog = flow.ch && flow.mode==='arcade' ? Math.min(1, flow.idx/10) : flow.route.length > 1 ? flow.idx/(flow.route.length-1) : 0;   // 挑戰模式：10 關內升到最難
  return Math.min(1, base + prog*.3);
}

/* ═════════════ 盤面 Board：文字方塊自動掉落、堆積 ═════════════ */
let uid = 0;
class Board {
  constructor(match, side, char, isCPU, remote){
    Object.assign(this, {match, side, char, isCPU, remote:!!remote});
    this.blocks = []; this.rebuild();
    this.falling = []; this.next = null; this.spawns = 0; this.spawnAcc = 0; this.lastG = null;
    this.pending = 0; this.dead = false; this.fx = []; this.fxOut = [];
    this.combo = 0; this.atkPts = 0; this.score = 0; this.typed = '';
    this.stat = {words:0, chars:0, typos:0, sent:0, maxChain:0, gems:0, keys:0, keysOk:0};
    this.ai = {typing:null, think:0};
  }
  /* 已堆積的方塊：blocks = [{g, c, w, r}]，grid 是每一格被哪個方塊佔住 */
  rebuild(){ this.grid = Array.from({length:ROWS}, ()=>Array(COLS).fill(null)); for(const p of this.blocks) for(let k=0;k<p.w;k++) if(this.grid[p.r]) this.grid[p.r][p.c+k] = p; }
  clearAll(){ this.blocks = []; this.falling = []; this.rebuild(); }
  colTop(c){ for(let r=0;r<ROWS;r++) if(this.grid[r][c]) return r; return ROWS; }
  rangeTop(c, w){ let t = ROWS; for(let k=0;k<w;k++) t = Math.min(t, this.colTop(c+k)); return t; }
  height(){ for(let r=0;r<ROWS;r++) if(this.grid[r].some(Boolean)) return ROWS-r; return 0; }
  /* 產生一顆新的文字方塊，從上方自動掉落（欄位由系統決定） */
  spawn(){
    if(!this.next) this.next = this.match.makeBlock(this);
    const g = this.next; this.next = this.match.makeBlock(this);
    const w = Math.min(COLS, g.cells || 1);
    let col = Math.min(g.col % COLS, COLS - w);
    const busy = k => this.falling.some(f=>f.y < 1.3 && k < f.c+f.w && f.c < k+w) || this.rangeTop(k,w) <= 0;
    if(busy(col)) for(let d=1; d<COLS; d++){ let hit = false; for(const k of [col+d, col-d]) if(k>=0 && k<=COLS-w && !busy(k)){ col = k; hit = true; break; } if(hit) break; }
    if(this.rangeTop(col,w) <= 0){ this.match.lose(this); return; }
    this.falling.push({c:col, w, y:-1, g});
    this.spawns++; this.lastG = g;
  }
  tick(dt){
    if(this.dead || this.remote) return;
    if(this.match.practice){ this.fillQueue(); return; }   // 練習模式：不掉方塊，一次顯示一個固定題目
    if(this.isCPU) this.aiTick(dt);
    this.spawnAcc += dt;
    const wait = this.falling.length ? this.match.spawnMs(this) : Math.min(this.match.spawnMs(this), 900);   // 畫面上沒有掉落中的方塊就快點補
    if(this.spawnAcc >= wait){ this.spawnAcc = 0; this.spawn(); if(this.dead) return; }
    this.falling.sort((a,b)=>b.y-a.y);
    for(const f of this.falling.slice()){
      f.y += this.match.fallSpeed(this, f.g) * dt / 1000;
      const target = this.rangeTop(f.c, f.w) - 1;
      if(f.y >= target){ this.land(f, target); if(this.dead) return; }
    }
  }
  land(f, r){
    this.falling = this.falling.filter(x=>x!==f);
    if(r < 0){ this.match.lose(this); return; }
    this.blocks.push({g:f.g, c:f.c, w:f.w, r}); this.rebuild();
    if(!this.isCPU && !this.remote) Snd.land();
    if(r === 0){ this.match.lose(this); return; }      // 堆到最上面 → 遊戲結束
    this.dropGarbage();
  }
  dropGarbage(){
    if(this.pending<=0) return;
    let budget = 6, k = 0; const off = this.spawns % COLS;
    while(this.pending > 0 && budget > 0){
      const g = Object.assign({id:++uid, c:'K', t:'g'}, this.match.pickWord(this)), w = g.cells;
      this.pending--; budget -= w;
      const c = Math.min((k*2+off) % COLS, COLS-w); k++;
      const top = this.rangeTop(c, w);
      if(top <= 1) continue;
      this.blocks.push({g, c, w, r:top-1}); this.rebuild();
    }
    if(!this.isCPU) Snd.garbage();
    this.match.pose(this.side, 'hurt', 650);
  }
  settle(){   // 打掉方塊後，上面的方塊往下掉
    const top = Array(COLS).fill(ROWS);
    for(const p of this.blocks.slice().sort((a,b)=>b.r-a.r)){
      let fl = ROWS; for(let k=0;k<p.w;k++) fl = Math.min(fl, top[p.c+k]);
      p.r = fl-1; for(let k=0;k<p.w;k++) top[p.c+k] = p.r;
    }
    this.rebuild();
  }
  fillQueue(){ this.pq = this.pq || []; while(this.pq.length < 5) this.pq.push(this.match.makeBlock(this)); }
  /* 畫面上所有可以打的字：堆積的、掉落中的（練習模式只有目前這一題） */
  targets(){
    if(this.match.practice){ this.fillQueue(); return [{g:this.pq[0], pr:true, size:1}]; }
    const out = this.blocks.filter(p=>p.g && p.g.w).map(p=>({g:p.g, p, r:p.r, c:p.c, size:1}));
    this.falling.forEach(f=>out.push({g:f.g, f, size:1}));
    return out;
  }
  allWords(){
    const s = [], add = g => { if(g && g.w) s.push(...keysOf(g)); };
    this.blocks.forEach(p=>add(p.g)); this.falling.forEach(f=>add(f.g)); if(this.next) add(this.next); (this.pq||[]).slice(0,3).forEach(add);
    return s;
  }
  hit(t){   // 打對一個字 → 打掉那一顆方塊
    if(t.pr){ this.pq.shift(); this.fillQueue(); prFlash(); }
    else if(t.f){ this.falling = this.falling.filter(x=>x!==t.f); this.boom(t.f.y, t.f.c + (t.f.w-1)/2, t.g.c); }
    else { this.boom(t.r, t.c + (t.p.w-1)/2, t.g.c); this.blocks = this.blocks.filter(x=>x!==t.p); this.settle(); }
    this.combo++; this.stat.maxChain = Math.max(this.stat.maxChain, this.combo); this.stat.gems++;
    const len = [...t.g.w].length, long = t.g.lang==='zh' ? len>=3 : len>=6;
    const chU = chUnits(t.g.w), chK = chKindMult(t.g); if(this.match.practice && this.match.practice.chal) this.stat.units = (this.stat.units||0) + chU;
    this.score += this.match.practice && this.match.practice.chal ? (this.match.net ? 100 : Math.round(chU * 10 * chK * chMult() * (1 + Math.min(this.combo, 20) * .02))) : Math.round(len * 10 * (1 + this.combo*.05) + (t.g.t==='s' ? 200 : 0));   // 挑戰模式：依打字量計分（每個按鍵 10 分 × 倍率，連續答對最多再加 40%）
    if(this.combo % 5 === 0) this.match.banner(this, `${this.combo} COMBO！`, '#ffd700');
    const units = t.g.lang==='zh' ? len : len/3;     // 字越多，攻擊越強
    this.atkPts += .42 * (1 + this.combo*.05) * this.char.atk * Math.max(1, units*.8);
    if(t.g.t==='s'){ this.atkPts += 4; this.match.banner(this, '★ 大絕招！', '#ffe680'); }
    if(!this.isCPU) Snd.crash(t.g.t==='s' ? 12 : 2);
    const send = Math.floor(this.atkPts);
    if(send > 0){ this.atkPts -= send; this.match.attack(this, send, t.g.t==='s'); }
    else this.match.pose(this.side, 'attack', 350);
    const m = this.match; if(m.practice && m.practice.goal && !this.isCPU) setTimeout(()=>{ if(M===m && !m.over) m.pose(1, 'hurt', 450); }, 140);   // 故事／挑戰：每打對一個字，對手都有被打到的反應
  }
  miss(){ if(this.combo >= 5) this.match.banner(this, 'COMBO 中斷', '#aaa'); this.combo = 0; }
  boom(r,c,col){ this.fx.push({r,c,col,t:0}); this.fxOut.push([r,c,col]); }

  /* ── 電腦對手：會挑最大的同色群或最快落地的字來打 ── */
  aiTick(dt){
    const L = this.match.level, A = this.ai;
    if(!A.typing){
      A.think += dt;
      if(A.think > 380){
        A.think = 0;
        const list = this.targets(); if(!list.length) return;
        const fall = list.filter(x=>x.f).sort((a,b)=>b.f.y-a.f.y), stack = list.filter(x=>!x.f).sort((a,b)=>a.r-b.r);
        let pick = fall[0] && fall[0].f.y > 2 ? fall[0] : (stack[0] || fall[0]);
        if(Math.random() < .25*(1-L)) pick = list[rand(list.length)];
        if(pick) A.typing = {g:pick.g, i:0, acc:0};
      }
    } else {
      const T = A.typing, cps = .6 + L*3, per = (T.g.lang==='zh' ? 2.6 : 1.5) * 1000 / cps;
      T.acc += dt;
      if(T.acc >= per){ T.acc = 0; T.i++; }
      this.typed = T.g.w.slice(0, T.i);
      if(T.i >= [...T.g.w].length){
        A.typing = null; this.typed = '';
        const t = this.targets().find(x=>x.g===T.g);
        if(t){ this.stat.words++; this.stat.chars += [...T.g.w].length; this.hit(t); }
      }
    }
  }
}

/* ═════════════ 對戰 Match ═════════════ */
let M = null;
class Match {
  constructor(p1, p2, opt){
    this.opt = opt; this.net = !!opt.net; this.level = opt.level; this.diff = opt.diff;
    this.practice = opt.practice || null;
    this.lv = +opt.lv || 2; this.keyMode = this.lv === 1 || (this.lv === 2 && opt.lang === 'en');   // 單一按鍵的程度：直接判斷按鍵
    this.bank = buildBank(opt.lang, this.lv, opt.wordDiff || opt.diff); this.seq = [];
    this.hardBank = buildBank(opt.lang, this.lv, 'hard');
    this.rng = mulberry(opt.seed ?? rand(1e9)); if(this.net) this.qrng = mulberry((opt.seed|0) + 7);   /* 網路對戰：兩邊題目順序相同 */
    this.b = [new Board(this,0,charById(p1),false,false), new Board(this,1,charById(p2),!this.net && !this.practice,this.net || !!this.practice)];
    this.running = false; this.over = false; this.t0 = 0; this.last = 0; this.poseT = [null,null]; this.snapT = 0;
  }
  other(b){ return this.b[1-b.side]; }
  /* 字越多，下一顆等越久、掉得越慢（打一個句子需要比較多時間） */
  lenOf(g){ return g && g.w ? [...g.w].length : 1; }
  spawnMs(b){
    const base = {easy:1900, normal:1400, hard:1000}[this.diff] ?? 1400, g = b.lastG, n = this.lenOf(g);
    const k = 1 + (n-1) * (g && g.lang==='zh' ? .75 : .22);
    return Math.max(480*k, base * k * Math.pow(.99, b.spawns));
  }
  fallSpeed(b, g){
    const base = {easy:1.3, normal:1.75, hard:2.3}[this.diff] ?? 1.75, n = this.lenOf(g);
    const k = 1 + (n-1) * (g && g.lang==='zh' ? .12 : .035);
    return Math.min(4.8, base * (1 + b.spawns*.004)) / k;
  }
  seqAt(i){
    while(this.seq.length <= i){
      const n = this.seq.length+1;
      this.seq.push({c:CLIST[Math.floor(this.rng()*4)], col:Math.floor(this.rng()*COLS), t: n%15===0 ? 's' : 'n'});
    }
    return this.seq[i];
  }
  makeBlock(board){
    board.si = (board.si||0);
    const s = this.seqAt(board.si++);
    return Object.assign({id:++uid, c:s.t==='s' ? 'S' : s.c, t:s.t, col:s.col}, this.pickWord(board, s.t==='s'));
  }
  pickWord(board, hard){
    const used = board.allWords();
    const okW = x => keysOf(x).every(l => !used.some(u => u===l || u.startsWith(l) || l.startsWith(u)));
    const bank = hard ? this.hardBank : this.bank;
    let x;
    if(!hard && bank.length){
      /* 難度：簡單只用一部分題目（常重複）、困難用全部題目；同一輪抽完才會重複 */
      const R = this.qrng ? n => Math.floor(this.qrng()*n) : rand, mix = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = R(i+1); [a[i],a[j]] = [a[j],a[i]]; } return a; };
      if(!this.qpool){ const r = {easy:.4, normal:.7, hard:1}[this.opt.qd || (flow.mode==='practice' ? CFG.practice.qd : CFG.qd)] || .7; this.qpool = mix(bank).slice(0, Math.max(Math.min(8, bank.length), Math.round(bank.length*r))); this.bag = []; }
      if(!this.bag.length) this.bag = mix(this.qpool);
      let i = this.bag.findIndex(okW); if(i < 0) i = 0;
      x = this.bag.splice(i, 1)[0];
    } else { const pool = bank.filter(okW), src = pool.length ? pool : bank; x = src[rand(src.length)]; }
    return {w:x.w, h:x.h, lang:x.lang, cs:x.cs, alt:x.alt, cells:cellsFor(x)};
  }
  attack(from, n, special){
    if(this.practice){ from.stat.sent += n; this.attackFx(from.side, n, special); return; }   // 被打反應統一在 hit() 處理
    const to = this.other(from);
    if(from.pending > 0){ const c = Math.min(from.pending, n); from.pending -= c; n -= c; }
    if(n <= 0){ this.pose(from.side,'attack',500); return; }
    from.stat.sent += n;
    if(this.net) netSend({t:'atk', n, sp:!!special});
    else to.pending += n;
    this.attackFx(from.side, n, special);
  }
  attackFx(side, n, special){
    const big = special || n >= 6;
    this.pose(side, big ? 'special' : 'attack', big ? 1300 : 600, true);
    this.floatDmg(side, `+${n}`);
    if(big) this.superFx(this.b[side]);
  }
  pose(side, p, ms, local){
    if(this.over && p!=='win' && p!=='lose') return;
    if(this.net && side===0 && !local && p!=='win' && p!=='lose') netSend({t:'pose', p, ms});
    const ch = this.b[side].char, el = $(side ? '#cpu2' : '#cpu1');
    el.src = imgAct(ch.id, p);
    el.classList.remove('pose-hit','pose-atk'); void el.offsetWidth;
    if(p==='hurt') el.classList.add('pose-hit');
    if(p==='attack'||p==='special') el.classList.add('pose-atk');
    clearTimeout(this.poseT[side]);
    if(ms) this.poseT[side] = setTimeout(()=>{ if(!this.over) el.src = imgAct(ch.id,'idle'); }, ms);
  }
  floatDmg(side, txt){
    const d = document.createElement('div'); d.className = 'dmg ' + (side ? 'from2' : 'from1'); d.textContent = txt;
    $('#arena').appendChild(d); setTimeout(()=>d.remove(), 900);
  }
  superFx(b){
    Snd.super();
    if(!CFG.reduced){ const f = $('#superFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    const t = $('#superText'); t.textContent = `${b.char.special}！`; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  }
  banner(b, txt, color, fromNet){
    if(this.net && b.side===0 && !fromNet) netSend({t:'ban', txt, color});
    const el = $(b.side ? '#ban2' : '#ban1');
    el.textContent = txt; el.style.color = color; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  }
  start(){
    this.b.forEach(b=>{ b.spawnAcc = this.spawnMs(b) - 400; if(!b.remote) b.next = this.makeBlock(b); });
    const inp = $('#typeIn'); inp.readOnly = this.keyMode;
    inp.placeholder = this.keyMode ? '直接按鍵盤上的鍵（不用選字）' : '打出方塊上的字！';
    countdown(()=>{ this.running = true; this.t0 = performance.now(); this.last = performance.now(); });
    const loop = now => {
      if(M !== this) return;
      const dt = Math.min(60, now - this.last); this.last = now;
      if(this.running && !this.over){
        this.b.forEach(b=>b.tick(dt));
        if(this.net && this.practice) netTick(this);   /* 網路對戰（故事模式畫面） */
        else if(this.practice && this.practice.goal){
          if(!this.tense && !userMusic() && (this.practice.time*1000 - (performance.now()-this.t0) <= 15000 || (this.hp ?? STORY_HP) <= 3)){ this.tense = true; Music.context(20); }   // 緊張時刻：第 20 首「決勝回合」
          if(false && this.practice.chal && !this.net){ const b0 = this.b[0], q0 = b0.pq && b0.pq[0], bar = $('#chBar i');   // 挑戰模式「速度」：每一題有時間限制，越快越短；超時跳下一題、連續答對歸零、扣分
            if(q0){ if(b0.qG !== q0){ b0.qG = q0; b0.qT = performance.now(); const sp = CH_SPU[CFG.diff] || CH_SPU.normal; b0.qLim = (chUnits(q0.w) * sp[0] + sp[1]) * 1000; }
              const left = b0.qLim - (performance.now() - b0.qT); if(bar){ const r = Math.max(0, left / b0.qLim); bar.style.width = (r * 100).toFixed(1) + '%'; bar.className = r < .3 ? 'low' : ''; }
              if(left <= 0){ b0.pq.shift(); b0.fillQueue(); b0.combo = 0; b0.stat.skips = (b0.stat.skips || 0) + 1; b0.score = Math.max(0, b0.score - CH_PEN); $('#typeIn').value = ''; prLast = ''; this.banner(b0, `⏰ 超時 −${CH_PEN}`, '#ff7b7b'); Snd.typo(); } } }
          const chal = this.practice.chal, dead = !chal && (this.hp ?? STORY_HP) <= 0, won = !chal && !dead && this.b[0].stat.words >= this.practice.goal, up = dead || performance.now()-this.t0 >= this.practice.time*1000;
          if(won || up){ this.over = true; this.running = false; won ? Snd.win() : Snd.lose(); Music.context(won||chal ? 23 : 24); this.pose(0, won||chal?'win':'lose', 0); this.pose(1, won?'lose':'win', 0);
            const kb = $('#ko1'); kb.textContent = won ? 'CLEAR!' : dead ? 'K.O.' : 'TIME UP'; kb.className = 'ko ' + (won||chal?'win':'lose') + ' on';
            setTimeout(()=>{ if(M===this) chal ? chFinish(this) : finishMatch(won, this); }, 2000); }
        }
        else if(this.practice && this.practice.time && performance.now()-this.t0 >= this.practice.time*1000){ this.over = true; this.running = false; Snd.win(); this.pose(0,'win',0); setTimeout(()=>{ if(M===this) finishPractice(this, true); }, 1200); }
        if(this.net && !this.practice){ this.snapT += dt; if(this.snapT > 90){ this.snapT = 0; netSend({t:'snap', s:snapOf(this.b[0])}); } }
      }
      this.b.forEach(b=>{ b.fx.forEach(f=>f.t+=dt); b.fx = b.fx.filter(f=>f.t<420); });
      render(this);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  lose(b, fromNet){
    if(this.over) return;
    if(this.practice){        // 練習模式：堆滿不會輸，清空畫面繼續
      b.clearAll(); b.spawnAcc = 0;
      this.overflow = (this.overflow||0) + 1; b.miss();
      this.banner(b, '堆滿了！清空再來', '#ff8aa0'); Snd.garbage(); this.pose(0,'hurt',700);
      return;
    }
    if(this.net && b.side===0 && !fromNet) netSend({t:'lose'});
    this.over = true; this.running = false; b.dead = true;
    const w = this.other(b);
    if(!w.remote) w.score += 1000;
    this.pose(w.side,'win',0); this.pose(b.side,'lose',0);
    const kb = $(b.side ? '#ko2' : '#ko1'), kw = $(w.side ? '#ko2' : '#ko1');
    kb.textContent = 'LOSE'; kb.className = 'ko lose on';
    kw.textContent = 'WIN!'; kw.className = 'ko win on';
    const youWin = w.side === 0;
    youWin ? Snd.win() : Snd.lose(); Music.context(youWin ? 23 : 24);   // 回合勝利／失敗短曲
    setTimeout(()=>{ if(M===this) finishMatch(youWin, this); }, 2400);
  }
}
/* 網路同步用：把盤面打包成小資料 */
const enc = g => g ? [g.c, g.t, g.cnt||0, g.w||'', g.h||'', g.cells||1] : 0;
const dec = a => a ? {id:++uid, c:a[0], t:a[1], cnt:a[2]||undefined, w:a[3]||undefined, h:a[4]||undefined, cells:a[5]||1, lang:/[㐀-鿿ㄅ-ㄩ，。？！：]/.test(a[3])?'zh':'en'} : null;
function snapOf(b){
  const fx = b.fxOut; b.fxOut = [];
  return {g:b.blocks.map(p=>[p.c, p.r, p.w, enc(p.g)]), f:b.falling.map(f=>[f.c, Math.round(f.y*100)/100, enc(f.g), f.w]),
          n:b.next ? enc(b.next) : null, pd:b.pending, ty:$('#typeIn').value, sc:b.score, fx};
}
function applySnap(b, s){
  b.blocks = (s.g||[]).map(([c,r,w,g])=>({c, r, w, g:dec(g)})); b.rebuild();
  b.falling = (s.f||[]).map(([c,y,g,w])=>({c, y, w:w||1, g:dec(g)}));
  b.next = s.n ? dec(s.n) : null;
  b.pending = s.pd; b.typed = s.ty || ''; b.score = s.sc || 0;
  (s.fx||[]).forEach(([r,c,col])=>b.fx.push({r,c,col,t:0}));
}

/* ═════════════ 繪製 ═════════════ */
let CS = 36;
function uiScale(){ document.documentElement.style.setProperty('--ui', Math.max(1, Math.min(2, innerWidth/1600, innerHeight/900)).toFixed(3)); }
uiScale(); addEventListener('resize', uiScale);
function layout(){
  const H = innerHeight, W = innerWidth;
  const pr = $('#battleScreen').classList.contains('practice');
  if(pr){
    const k = Math.max(26, Math.min((H - 46 - 190 - 100 - 40 - 80)/4.6, 72, (W*.8)/13.4));   // 鍵盤縮小，題目區放大
    $('#kbd').style.setProperty('--k', k+'px');
    // 角色放在鍵盤左邊的空位，不要蓋到鍵盤
    if($('#battleScreen').classList.contains('nokbd')) document.querySelectorAll('.fwrap').forEach(f=>{ f.style.removeProperty('width'); f.style.removeProperty('height'); });
    else requestAnimationFrame(()=>{ const kw = $('#kbdKeys').offsetWidth || 13.4*k; const fw = Math.max(110, (W - kw)/2 - 12); document.querySelectorAll('.fwrap').forEach(f=>{ f.style.setProperty('width', fw+'px', 'important'); f.style.setProperty('height', Math.min(H*.46, fw/0.9)+'px', 'important'); }); });   // 角色依鍵盤旁的空位縮放   // 左右角色同寬，大小才一致
  } else {
    document.querySelectorAll('.fwrap').forEach(f=>{ f.style.removeProperty('width'); f.style.removeProperty('height'); });
    const availH = H - 46 - 104 - 10;
    CS = Math.max(20, Math.floor(Math.min(availH/ROWS, (W*0.27)/COLS)));
  }
  const dpr = devicePixelRatio || 1;
  ['#cv1','#cv2'].forEach(s=>{
    const cv = $(s); cv.width = COLS*CS*dpr; cv.height = ROWS*CS*dpr;
    cv.style.width = COLS*CS+'px'; cv.style.height = ROWS*CS+'px';
    cv.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
  });
  ['#nx1','#nx2'].forEach(s=>{
    const cv = $(s), cs = Math.round(CS*.9); cv.width = cs*dpr; cv.height = cs*dpr;
    cv.style.width = cs+'px'; cv.style.height = cs+'px';
    cv.getContext('2d').setTransform(dpr,0,0,dpr,0,0); cv._cs = cs;
  });
  document.querySelectorAll('.side').forEach(e=>e.style.width = pr ? '' : (COLS*CS+8)+'px');
  if(pr) $('#typeIn').style.width = Math.min(innerWidth*.6, 820)+'px'; else $('#typeIn').style.width = '';
}
addEventListener('resize', ()=>{ if(cur==='battleScreen') layout(); });

function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function fitText(ctx, txt, maxW, fs){
  do { ctx.font = `900 ${fs}px "Noto Sans TC", sans-serif`; if(ctx.measureText(txt).width <= maxW) break; fs--; } while(fs > 7);
  return fs;
}
function drawGem(ctx, x, y, s, g, falling, cw){
  const P = PAL[g.c] || PAL.R, W = s * (cw || 1); ctx.save();
  if(g.t === 's'){
    const gr = ctx.createLinearGradient(x,y,x+W,y+s), tw = .5+.5*Math.sin(performance.now()/160);
    gr.addColorStop(0,'#fff8c8'); gr.addColorStop(.45,'#ffc21a'); gr.addColorStop(1,'#d97800');
    ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = 8 + tw*10;
    rr(ctx,x+1.5,y+1.5,W-3,s-3,s*.22); ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.font = `900 ${Math.floor(s*.85)}px sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('★', x+(cw>1 ? s/2 : W/2), y+s/2+1);
  } else {
    const isX = g.t === 'x', gr = ctx.createLinearGradient(x,y,x,y+s);
    gr.addColorStop(0, isX ? P.b : P.a); gr.addColorStop(1, isX ? P.d : P.b);
    rr(ctx, x+1.5, y+1.5, W-3, s-3, s*.2); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = falling ? 2.5 : 1.5; ctx.strokeStyle = falling ? '#fff' : P.d; ctx.stroke();
    if(isX){
      ctx.fillStyle='rgba(0,0,0,.25)'; for(let i=0;i<3;i++) ctx.fillRect(x+4, y+5+i*s*.28, s-8, 2);
      ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.font = `900 ${Math.floor(s*.55)}px "Noto Sans TC",sans-serif`;
      ctx.lineWidth=3; ctx.strokeStyle=P.d; ctx.strokeText(g.cnt, x+s/2, y+s/2+1); ctx.fillText(g.cnt, x+s/2, y+s/2+1);
      ctx.restore(); return;
    }
    ctx.fillStyle='rgba(255,255,255,.35)'; rr(ctx, x+s*.12, y+s*.08, W-s*.24, s*.18, s*.09); ctx.fill();
  }
  if(g.w){
    /* 注音輔助：中文字上方加一行小注音 */
    const zy = CFG.zy && typeof ZY !== 'undefined' && /[\u4e00-\u9fff]/.test(g.w) ? [...g.w].map(c=>ZY[c]||'').filter(Boolean).join(' ') : '';
    const one = [...g.w].length === 1, fs = fitText(ctx, g.w, W - s*.2, Math.floor(s*(one ? (g.lang==='zh' ? .6 : .64) : (g.lang==='zh' ? .52 : .5)) * (zy ? .8 : 1)));
    const ty = zy && !one ? y+s*.64 : y+s/2+1, tx = zy && one ? x+W*.4 : x+W/2;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    if(zy && one){ const zs = [...zy], zf = Math.floor(s*.17); ctx.font = `900 ${zf}px "Noto Sans TC",sans-serif`; ctx.lineWidth = Math.max(2, zf*.3); ctx.strokeStyle = P.d; ctx.lineJoin = 'round'; ctx.fillStyle = '#fff6b0';
      zs.forEach((z,i)=>{ const zy0 = y + s/2 + (i - (zs.length-1)/2) * zf * .95; ctx.strokeText(z, x+W*.82, zy0); ctx.fillText(z, x+W*.82, zy0); }); ctx.font = `900 ${fs}px "Noto Sans TC",sans-serif`; }
    else if(zy){ const zf = fitText(ctx, zy, W - s*.12, Math.floor(s*.24)); ctx.font = `900 ${zf}px "Noto Sans TC",sans-serif`; ctx.lineWidth = Math.max(2, zf*.3); ctx.strokeStyle = P.d; ctx.lineJoin = 'round'; ctx.strokeText(zy, x+W/2, y+s*.22); ctx.fillStyle = '#fff6b0'; ctx.fillText(zy, x+W/2, y+s*.22); ctx.font = `900 ${fs}px "Noto Sans TC",sans-serif`; }
    ctx.lineWidth = Math.max(2.5, fs*.3); ctx.strokeStyle = g.t==='s' ? '#8a4b00' : P.d; ctx.lineJoin = 'round'; ctx.strokeText(g.w, tx, ty);
    ctx.fillStyle = '#fff'; ctx.fillText(g.w, tx, ty);
  }
  ctx.restore();
}
function drawBoard(b, cv){
  const ctx = cv.getContext('2d'), s = CS, W = COLS*s, H = ROWS*s;
  ctx.clearRect(0,0,W,H);
  const bg = ctx.createLinearGradient(0,0,0,H); bg.addColorStop(0,'rgba(20,0,45,.92)'); bg.addColorStop(1,'rgba(45,5,80,.92)');
  ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle = 'rgba(160,110,255,.09)'; ctx.lineWidth = 1;
  for(let c=1;c<COLS;c++){ ctx.beginPath(); ctx.moveTo(c*s,0); ctx.lineTo(c*s,H); ctx.stroke(); }
  for(let r=1;r<ROWS;r++){ ctx.beginPath(); ctx.moveTo(0,r*s); ctx.lineTo(W,r*s); ctx.stroke(); }
  // 危險線：堆到第 2 列就閃紅
  ctx.strokeStyle = 'rgba(255,60,90,.55)'; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.moveTo(0,s); ctx.lineTo(W,s); ctx.stroke(); ctx.setLineDash([]);
  if(b.height() >= ROWS-2){ ctx.fillStyle = `rgba(255,0,60,${.12+.1*Math.sin(performance.now()/110)})`; ctx.fillRect(0,0,W,s*2); }
  b.blocks.forEach(p=>{ if(p.g) drawGem(ctx, p.c*s, p.r*s, s, p.g, false, p.w); });
  b.falling.forEach(f=>{ if(f.g) drawGem(ctx, f.c*s, f.y*s, s, f.g, true, f.w); });
  b.fx.forEach(f=>{
    const k = f.t/420, cx = f.c*s+s/2, cy = f.r*s+s/2, P = PAL[f.col] || PAL.R;
    ctx.save(); ctx.globalAlpha = 1-k;
    ctx.strokeStyle = P.a; ctx.lineWidth = 4*(1-k)+1; ctx.beginPath(); ctx.arc(cx,cy,s*.2+s*.7*k,0,7); ctx.stroke();
    ctx.fillStyle = '#fff'; for(let i=0;i<6;i++){ const a=i*1.047+f.r; ctx.fillRect(cx+Math.cos(a)*s*k, cy+Math.sin(a)*s*k, 3, 3); }
    ctx.restore();
  });
}
function drawNext(b, cv){
  const ctx = cv.getContext('2d'), s = cv._cs; ctx.clearRect(0,0,s,s);
  if(b.next){ const w = Math.min(b.next.cells||1, 4), u = s / w; drawGem(ctx, 0, (s-u)/2, u, b.next, false, w); }
}
let lastChips = '';
const esc = v => String(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(m){
  if(m.practice){ renderPractice(m); updateKbd(m); } else { drawBoard(m.b[0], $('#cv1')); drawBoard(m.b[1], $('#cv2')); }
  drawNext(m.b[0], $('#nx1')); drawNext(m.b[1], $('#nx2'));
  [0,1].forEach(i=>{
    const b = m.b[i], p = b.pending, el = $(i?'#pend2':'#pend1'), t = p ? `⚠ ${p}` : '';
    if(el.textContent !== t) el.textContent = t;
    const sc = b.score.toLocaleString(), se = $(i?'#sc2':'#sc1'); if(se.textContent !== sc) se.textContent = sc;
  });
  // 提示列：最快落地的字＋最大的同色群
  const me = m.b[0], list = me.targets();
  const show = list.filter(x=>x.f).sort((a,b)=>b.f.y-a.f.y).slice(0,4);
  const key = show.map(x=>x.g.id+':'+x.size).join(',') + (CFG.hint?'h':'');
  if(key !== lastChips){
    lastChips = key;
    $('#chips').innerHTML = show.length
      ? show.map(x=>`<span class="chip c${x.g.t==='s'?'S':x.g.c}"><b>${esc(x.g.w)}</b>${x.size>1?`<i>×${x.size}</i>`:''}${CFG.hint&&x.g.h?`<em>${esc(x.g.h)}</em>`:''}</span>`).join('')
      : '<span class="chip-empty">準備…文字方塊要掉下來了！</span>';
  }
  if(m.practice && m.t0){
    const el = (performance.now()-m.t0)/1000, t = m.net ? (m.practice.chal ? `⭐ 我 ${m.b[0].score.toLocaleString()} 分　對手 ${(m.opp.sc||0).toLocaleString()} 分` : `❤ 我 ${Math.max(0, m.hp)}/${NET_HP}　對手 ${Math.max(0, m.opp.hp)}/${NET_HP}`) + `　⏱ ${Math.max(0, Math.ceil(m.practice.time - el))} 秒` : m.practice.chal ? `✅ 答對 ${m.b[0].stat.words} 題　⏱ ${Math.max(0, Math.ceil(m.practice.time - el))} 秒　⭐ ${m.b[0].score.toLocaleString()} 分` : (m.practice.goal ? `🎯 ${Math.min(m.b[0].stat.words, m.practice.goal)}/${m.practice.goal}　` : '') + (m.practice.time ? `⏱ ${Math.max(0, Math.ceil(m.practice.time - el))} 秒` : `⏱ ${Math.floor(el)} 秒`) + (m.practice.goal ? `　❤ ${Math.max(0, m.hp ?? STORY_HP)}/${STORY_HP}` : '');
    if($('#n2').textContent !== t) $('#n2').textContent = t;
  }
  const o = m.b[1];
  let ct;
  if(m.net) ct = o.typed ? `<b>${esc(o.typed)}</b>` : '<span>…</span>';
  else { const T = o.ai.typing; ct = T ? `<b>${esc(T.g.w.slice(0,T.i))}</b><span>${esc(T.g.w.slice(T.i))}</span>` : '<span>…</span>'; }
  if($('#cpuType').innerHTML !== ct) $('#cpuType').innerHTML = ct;
}

/* ═════════════ 開局 / 倒數 / 結束 ═════════════ */
/* ═════════════ 練習模式：打字提示鍵盤 ═════════════ */
const KB_ROWS = [
  [['1','ㄅ'],['2','ㄉ'],['3','ˇ'],['4','ˋ'],['5','ㄓ'],['6','ˊ'],['7','˙'],['8','ㄚ'],['9','ㄞ'],['0','ㄢ'],['-','ㄦ']],
  [['q','ㄆ'],['w','ㄊ'],['e','ㄍ'],['r','ㄐ'],['t','ㄔ'],['y','ㄗ'],['u','ㄧ'],['i','ㄛ'],['o','ㄟ'],['p','ㄣ']],
  [['a','ㄇ'],['s','ㄋ'],['d','ㄎ'],['f','ㄑ'],['g','ㄕ'],['h','ㄘ'],['j','ㄨ'],['k','ㄜ'],['l','ㄠ'],[';','ㄤ'],["'",'']],
  [['shift','',1],['z','ㄈ'],['x','ㄌ'],['c','ㄏ'],['v','ㄒ'],['b','ㄖ'],['n','ㄙ'],['m','ㄩ'],[',','ㄝ'],['.','ㄡ'],['/','ㄥ'],['shift','',1]],
];
const ZY2KEY = {}; KB_ROWS.flat().forEach(([k,z])=>{ if(z) ZY2KEY[z]=k; });
const KEY2ZY_SHOW = {}; for(const z in ZY2KEY) KEY2ZY_SHOW[ZY2KEY[z]] = z;   // 按鍵模式時輸入框顯示注音，不顯示英文字母
const CODE2KEY = {Minus:'-', Semicolon:';', Quote:"'", Comma:',', Period:'.', Slash:'/', Space:' ', ShiftLeft:'shift', ShiftRight:'shift'};
const SHIFT_SYM = {'?':'/', '!':'1', ':':';', '"':"'", '&':'7', '(':'9', ')':'0', '_':'-'};
const ZH_PUNCT_KEYS = {'，':['ctrl',','], '。':['ctrl','.'], '？':['ctrl','shift','/'], '！':['ctrl','shift','1'], '：':['ctrl','shift',';']};
let kbdLast = '';
function buildKbd(){
  const lang = flow.mode==='practice' ? CFG.practice.lang : flow.lang;
  $('#kbdKeys').innerHTML = KB_ROWS.map((row,i)=>`<div class="kr" style="padding-left:calc(var(--k)*${[0,.5,.8,0][i]})">${row.map(([k,z,wide])=> wide
      ? `<div class="key wide" data-k="shift"><b>Shift</b></div>`
      : `<div class="key" data-k="${esc(k)}">${lang==='en' ? `<b>${k.toUpperCase()}</b><i>${z}</i>` : `<b>${z || k}</b><i>${z ? k.toUpperCase() : ''}</i>`}</div>`).join('')}</div>`).join('')
    + `<div class="kr"><div class="key wide" data-k="ctrl"><b>Ctrl</b></div><div class="key space" data-k=" " style="margin:0 calc(var(--k)*1.6)"><b>${lang==='en' ? 'SPACE' : '空白鍵（中文一聲）'}</b></div><div class="key wide" data-k="ctrl"><b>Ctrl</b></div></div>`;   // 最下排加左右 Ctrl，中文標點題會跟著亮
  $('#kbd').className = 'kbd ' + lang; $('#kbdTip').innerHTML = '';
}
function zyBox(z){ const t = (z.match(/[ˊˇˋ]/)||[''])[0], lt = /˙/.test(z), b = z.replace(/[ˊˇˋ˙]/g,'');   // 直排注音：聲調放在右側，輕聲點放在上方
  return `<i class="zy"><span class="zb">${lt ? '<em class="zl">˙</em>' : ''}${esc(b)}</span>${t ? `<span class="zt">${t}</span>` : ''}</i>`; }
function zyKeys(ch){
  let z = (typeof ZY !== 'undefined' && ZY[ch]) || ''; if(!z) return {z:'', keys:[]};
  const full = z; let tone = ' ';
  if(z[0]==='˙'){ tone = '7'; z = z.slice(1); }
  const last = z[z.length-1]; if('ˊˇˋ'.includes(last)){ tone = ZY2KEY[last]; z = z.slice(0,-1); }
  return {z:full, keys:[...z].map(s=>ZY2KEY[s]).filter(Boolean).concat(tone)};
}
/* 一個字元要按哪些鍵（依序） */
function keysForChar(ch, lang){
  if(/[㐀-鿿]/.test(ch)) return zyKeys(ch);
  if(ZY2KEY[ch]) return {z:'', keys:[ZY2KEY[ch]]};
  if(ZH_PUNCT_KEYS[ch]) return {z:'', keys:ZH_PUNCT_KEYS[ch], seq:false};
  if(/[A-Z]/.test(ch)) return {z:'', keys:['shift', ch.toLowerCase()], seq:false};
  if(SHIFT_SYM[ch]) return {z:'', keys:['shift', SHIFT_SYM[ch]], seq:false};
  return {z:'', keys:[ch.toLowerCase()]};
}
/* 練習模式：上方顯示固定題目，打完才換下一個 */
let prLast = '';
function prFlash(){ const el = $('#prCur'); if(!el) return; el.classList.remove('ok'); void el.offsetWidth; el.classList.add('ok'); }
function renderPractice(m){
  const b = m.b[0], q = b.pq || [], g = q[0], inp = $('#typeIn');
  const id = (g ? g.id : '') + '|' + inp.value + '|' + CFG.hint + '|' + CFG.zy;
  if(id === prLast) return; prLast = id;
  if(!g){ $('#prCur').innerHTML = ''; return; }
  const chars = [...g.w];
  let idx = 0;
  if(!m.keyMode){ const typed = normT(inp.value, g.cs, true), full = normT(g.w, g.cs); if(typed && full.startsWith(typed)) idx = [...typed].length; }
  const zyA = typeof zyRead === 'function' ? zyRead(chars, g.zo) : null;   // 詞語裡的破音字、輕聲（zhuyin.js 的 ZY_WORDS）
  const zyOf = (c, i) => { const z = (zyA && zyA[i]) || (g.zo && g.zo[c]) || (typeof ZY !== 'undefined' && ZY[c]); return CFG.zy && /[\u4e00-\u9fff]/.test(c) && z ? zyBox(z) : ''; };   // 注音輔助：注音直排在國字右邊
  $('#prCur').innerHTML = chars.map((c,i)=>`<span class="${i<idx?'d':(i===idx && chars.length>1)?'c':''}${c===' '?' sp':''}">${c===' ' ? '&nbsp;' : esc(c)}${zyOf(c, i)}</span>${c==='，' && chars.length > 12 && g.lang==='zh' ? '<br>' : ''}`).join('');   // 長句／唐詩：逗號後換行
  $('#prCur').className = 'pr-cur ' + (chars.length > 12 ? 'long' : chars.length > 4 ? 'mid' : '') + (g.lang==='en' ? ' en' : '');
  $('#prHint').textContent = CFG.hint && g.h && !(g.lang==='zh' && /^[\x00-\x7f]+$/.test(g.h)) ? g.h : '';   // 中文題不顯示英文翻譯
  $('#prNext').innerHTML = q.slice(1,4).map(x=>`<span>${esc(x.w)}</span>`).join('');
}
function practiceTarget(b){
  if(b.match.practice){ b.fillQueue(); return b.pq[0]; }
  const f = b.falling.filter(x=>x.g && x.g.w).sort((a,c)=>c.y-a.y)[0];
  if(f) return f.g;
  const p = b.blocks.filter(x=>x.g && x.g.w).sort((a,c)=>a.r-c.r)[0];
  return p ? p.g : null;
}
function updateKbd(m){
  const inp = $('#typeIn'), g = practiceTarget(m.b[0]), id = g ? g.id+':'+inp.value : '';
  if(id === kbdLast) return; kbdLast = id;
  document.querySelectorAll('#kbd .key').forEach(k=>{ k.classList.remove('hot'); k.removeAttribute('data-n'); });
  if(!g){ $('#kbdTip').innerHTML = '<span class="dim">等待下一個方塊…</span>'; return; }
  // 找出已經打對到第幾個字
  const chars = [...g.w], typed = normT(inp.value, g.cs, true), full = normT(g.w, g.cs);
  let idx = 0; if(typed && full.startsWith(typed)) idx = [...typed].length;
  idx = Math.min(idx, chars.length-1);
  const ch = chars[idx], r = keysForChar(ch, g.lang);
  const keys = r.keys, numbered = keys.length > 1 && r.seq !== false;
  keys.forEach((k,i)=>document.querySelectorAll(`#kbd .key[data-k="${CSS.escape(k)}"]`).forEach(el=>{
    el.classList.add('hot'); if(numbered) el.dataset.n = (el.dataset.n ? el.dataset.n+',' : '') + (i+1);
  }));
  const sub = r.z ? `<span class="zy">${esc(r.z)}</span>` : (keys[0]==='ctrl' ? `<span class="zy">Ctrl ＋${keys[1]==='shift' ? ' Shift ＋' : ''}</span>` : keys[0]==='shift' ? '<span class="zy">Shift ＋</span>' : '');
  const word = chars.length > 1
    ? `<span class="tw">${chars.map((c,i)=>`<span class="${i<idx?'d':i===idx?'c':''}">${c===' ' ? '␣' : esc(c)}</span>`).join('')}</span>`
    : `<b>${esc(g.w)}</b>`;
  // 上方已經顯示題目，這裡只說明要按哪些鍵
  const tip = r.z ? `「${esc(ch)}」的注音 <span class="zy">${esc(r.z)}</span>　依 1、2、3 的順序按`
    : keys[0]==='ctrl' ? `先按住 <span class="zy">Ctrl</span>${keys[1]==='shift' ? ' 和 <span class="zy">Shift</span>' : ''} 再按 <span class="zy">${esc(keys[keys.length-1].toUpperCase())}</span>`
    : keys[0]==='shift' ? `先按住 <span class="zy">Shift</span> 再按 <span class="zy">${esc(keys[1].toUpperCase())}</span>`
    : ch===' ' ? '按 <span class="zy">空白鍵</span>' : `按 <span class="zy">${esc((keys[0]||'').toUpperCase())}</span>`;
  $('#kbdTip').innerHTML = tip;
}
document.addEventListener('keydown', e=>{
  if(cur!=='battleScreen' || !$('#battleScreen').classList.contains('practice')) return;
  const k = CODE2KEY[e.code] || (e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : e.code.startsWith('Digit') ? e.code.slice(5) : null);
  const el = k && document.querySelector(`#kbd .key[data-k="${CSS.escape(k)}"]`);
  if(el){ el.classList.remove('press'); void el.offsetWidth; el.classList.add('press'); }
}, true);

function setupArena(p1, p2, stageId, tag, practice){
  COLS = practice ? 14 : 6; ROWS = practice ? 7 : 11;
  [p1,p2].forEach(c=>POSES.forEach(p=>{ const i = new Image(); i.src = imgAct(c.id,p); }));
  $('#arenaBg').src = imgStage(stageId);
  Music.context(STAGE_TRACK[stageId] || 6);
  $('#cpu1').src = imgAct(p1.id,'idle'); $('#cpu2').src = imgAct(p2.id,'idle');
  $('#n1').textContent = p1.name; $('#n2').textContent = p2.name + (p2.boss?' 👑':'');
  $('#face1').src = imgFace(p1.id); $('#face2').src = imgFace(p2.id);
  $('#roundTag').textContent = tag;
  $('#cpuType').dataset.who = flow.mode==='online' ? '對手 ▸' : 'CPU ▸';
  ['#ko1','#ko2'].forEach(s=>$(s).className='ko');
  $('#typeIn').value = ''; $('#typeIn').className = ''; lastVal = ''; lastChips = '';
  $('#pauseOv').classList.remove('on'); $('#battleScreen').classList.toggle('practice', !!practice); if(!practice) $('#battleScreen').classList.remove('story','nokbd');
  kbdLast = ''; prLast = ''; if(practice) buildKbd(); show('battleScreen'); layout();
}
function launchMatch(){
  const opp = flow.route[flow.idx], p1 = charById(flow.player), p2 = charById(opp);
  const story = flow.mode==='story', ch = flow.ch && flow.mode==='arcade', lv = story ? Math.max(storyLv(flow.idx), flow.lang!=='en' ? ({normal:3, hard:4}[CFG.qd] || 0) : 0) : ch ? {easy:1, normal:3, hard:4}[CFG.qd||'normal'] : CFG.lv; if(ch) flow.chLv = lv;   /* 中文、英文都一樣：簡單＝注音／字母①、普通＝詞語／單字③、困難＝句子④（獎狀星等上限看這個） */   /* 中文：難度普通＝詞語③、困難＝句子／唐詩④ */   // 挑戰模式：每 3 關字詞程度升一級；難度普通以上從 ② 開始（不出單一注音／字母）
  setupArena(p1, p2, ch && CFG.chStage && stageOpen(CFG.chStage) ? CFG.chStage : opp, story ? `第 ${flow.idx+1} 章｜${lvName(flow.lang, lv)}` : ch ? `挑戰模式｜難度${CH_QD_NAME[CFG.qd]||'普通'}｜${lvName(flow.lang, lv)}｜倍率 ×${chMult().toFixed(2)}` : `ARCADE ROUND ${flow.idx+1}｜總分 ${(flow.total||0).toLocaleString()}`, story || ch);
  if(ch && userMusic()){ Music.manual = false; Music.context(userMusic()); }   // 挑戰模式：自選背景音樂
  // 故事模式：和練習模式一樣整個畫面是文字＋鍵盤；限時內打掉目標數量就過關，程度③起不顯示提示鍵盤
  $('#battleScreen').classList.toggle('story', story || ch); $('#battleScreen').classList.toggle('chal', ch); $('#battleScreen').classList.toggle('nokbd', ch || (story && (CFG.qd||'normal')!=='easy')); layout();   // 故事模式：難度只有「簡單」顯示指導鍵盤；挑戰模式一律不顯示
  M = new Match(p1.id, p2.id, Object.assign({lang:flow.lang, lv, diff:CFG.diff, level:levelFor()}, story ? {wordDiff:CFG.diff, practice:storyGoal()} : ch ? {wordDiff:CFG.diff, practice:{time:CFG.chTime||60, goal:1e9, chal:true}} : {}));
  M.start();
  setTimeout(()=>$('#typeIn').focus(), 50);
}
function countdown(done){
  const el = $('#countdown'), seq = [['READY',false],['3',false],['2',false],['1',false],['FIGHT!',true]];
  let i = 0;
  const step = ()=>{
    if(i >= seq.length){ el.className = ''; done(); return; }
    const t = seq[i][0], cls = t==='READY' ? 'rd' : t.startsWith('FIGHT') ? 'ft' : 'nm';   // 倒數字：金色漸層＋深紫粗框（和開頭動畫「新的挑戰者」同風格）
    el.innerHTML = `<span class="cd ${cls}"><b class="bk">${t}</b><b class="fr">${t}</b></span>`; el.className = ''; void el.offsetWidth; el.className = 'on'; Snd.count(seq[i][1]);
    i++; setTimeout(step, i===1 ? 800 : 550);
  };
  step();
}
let contTimer = null;
function finishMatch(win, m){
  const me = m.b[0], secs = Math.max(1,(performance.now()-m.t0)/1000);
  const acc = me.stat.keys ? Math.round(me.stat.keysOk / me.stat.keys * 100) : 100;
  const cpm = Math.round(me.stat.chars / secs * 60);
  M = null; clearInterval(contTimer);
  const opp = charById(flow.route ? flow.route[flow.idx] : null);
  const last = flow.route && flow.idx === flow.route.length-1;
  let nextLabel = null, retryLabel = '再挑戰一次', title, sub = '', music = win ? 25 : 26, board = '';
  if(flow.mode==='online'){
    title = m.netRes==='draw' ? '🤝 平手！DRAW' : win ? '🏆 勝利！YOU WIN' : '💀 落敗… YOU LOSE';
    sub = win ? '每一次打對，都是進步的一步。' : '先求準確，再練速度。';
    if(m.opp){ const o = m.opp, ch = m.practice && m.practice.chal; board = `<div class="net-res"><span>${esc(me.char.name)}（你）<b>${ch ? me.score.toLocaleString()+' 分' : '❤ '+Math.max(0,m.hp)}</b>答對 ${me.stat.words} 題</span><i>VS</i><span>${esc(m.b[1].char.name)}<b>${ch ? (o.sc||0).toLocaleString()+' 分' : '❤ '+Math.max(0,o.hp)}</b>答對 ${o.w||0} 題</span></div>`; }
  } else if(flow.mode==='story'){
    let storyExtra = [];
    if(opp && !met.includes(opp.id)){ met.push(opp.id); lsSet('tf_met', met); }   // 交手過 → 商店上架
    // 故事模式：沒有分數排行，重點是對話與一路升級；輸了可以無限次重打這一章
    if(win){
      const st = typeof STORY!=='undefined' && STORY.heroes[flow.player], note = [];
      if(flow.idx===5){   // 第 6 關：本篇完成，解鎖搭檔；12 角全開時播「十二道光」
        if(!storyDone.includes(flow.player)){ storyDone.push(flow.player); lsSet('tf_story_done', storyDone); }
        if(st && !isOpen(st.partner)){ if(!met.includes(st.partner)){ met.push(st.partner); lsSet('tf_met', met); } note.push(`🛒 ${charById(st.partner).name} 已在遊戲商店上架，用金幣解鎖吧！`); }
      }
      if(flow.idx===5 && flow.player==='lion' && !trueDone.includes('lion')){ trueDone.push('lion'); lsSet('tf_true', trueDone); }   /* 獅王第 6 關＝本篇＋收尾事件＋真結局 */
      if(flow.idx===6){   // 第 7 關：真結局；第一次真結局解鎖獅王並播後日談
        if(!trueDone.includes(flow.player)){ trueDone.push(flow.player); lsSet('tf_true', trueDone); }
        if(!lionOpen && !met.includes('lion')){ met.push('lion'); lsSet('tf_met', met); note.push('👑 金鬃獅王已在遊戲商店上架！'); storyExtra = [['', '── 後日談・走下王座 ──']].concat(STORY.epilogue); }
      }
      if(last){ progress = null; lsSet('tf_progress', null);
        title = flow.idx===6 ? '🏆 真結局！雲上王座通關' : flow.player==='lion' ? '🏆 走下王座・真結局！' : '🏆 本篇完成！'; sub = note.concat(`${opp.name}：「${WIN_LINE[opp.id]}」`).join('　'); retryLabel = '重新出發'; music = flow.idx===6 ? 29 : 28; /* 真結局播第29首 */ }
      else { progress = {hero:flow.player, chapter:flow.idx+1, route:flow.route.slice(0,6)}; lsSet('tf_progress', progress);
        title = flow.idx===5 ? '🏆 本篇完成！' : `🎉 第 ${flow.idx+1} 章完成！`; sub = note.concat(`${opp.name}：「${WIN_LINE[opp.id]}」`).join('　');
        const nl = storyLv(flow.idx+1); if(nl !== storyLv(flow.idx)) sub += `　▶ 下一章開始練習：${lvName(flow.lang, nl)}！`;
        nextLabel = flow.idx===5 ? '隱藏章・雲上王座 ▶' : '下一章 ▶'; retryLabel = '再打一次這章'; }
    } else { title = (m.hp ?? STORY_HP) <= 0 ? `💔 血量用光了！第 ${flow.idx+1} 章重新開始` : `💀 第 ${flow.idx+1} 章：再試一次！`; sub = `${opp.name}：「還差一點點！先求準確，再練速度。」`; retryLabel = '▶ 接關（再挑戰這一章）'; }
    const sr = storyResultLines(win, opp, storyExtra); if(sr) board = `<div class="story-res">${storyHTML(sr, charById(flow.player), opp)}</div>`;
  } else {
    // 街機模式：分數累計、接關次數、排行榜
    if(win){
      flow.total += me.score;
      if(last){ title = '🏆 ALL CLEAR！全部打倒！'; music = 28; const r = arcadeRecord(); sub = `總分 ${flow.total.toLocaleString()}　${r.rank ? `排行榜第 ${r.rank} 名！` : ''}`; board = leaderboardHTML(r.entry); retryLabel = '再玩一次街機'; }
      else if(flow.ch){ title = `🔥 第 ${flow.idx+1} 關突破！`; sub = `本場 ${me.score.toLocaleString()} 分　總分 ${flow.total.toLocaleString()}　最佳紀錄：第 ${chBest.round||0} 關`; nextLabel = '下一關 ▶'; retryLabel = null; }
      else { title = `🏆 ROUND ${flow.idx+1} CLEAR！`; sub = `本場 ${me.score.toLocaleString()} 分　總分 ${flow.total.toLocaleString()}`; nextLabel = '下一戰 ▶'; retryLabel = null; }
    } else if(flow.ch){ flow.total += me.score; setTimeout(arcadeGameOver, 0); title = 'CHALLENGE OVER'; retryLabel = null; }   // 挑戰失敗：這一關打到的分數也算進總分
    else if(flow.credits > 0){
      title = 'CONTINUE?'; retryLabel = `接關（剩 ${flow.credits} 次）`; music = 26;
      let n = 10; sub = `總分 ${flow.total.toLocaleString()}　${n} 秒內按 Enter 接關`;
      contTimer = setInterval(()=>{ if(cur!=='resultScreen'){ clearInterval(contTimer); return; } n--; $('#resultSub').textContent = `總分 ${flow.total.toLocaleString()}　${n} 秒內按 Enter 接關`; if(n<=0){ clearInterval(contTimer); arcadeGameOver(); } }, 1000);
    } else { setTimeout(arcadeGameOver, 0); title = 'GAME OVER'; retryLabel = null; }
  }
  $('#resultTitle').textContent = title; $('#resultSub').textContent = sub; $('#resultWeak').innerHTML = board;
  $('#resultImg').src = imgAct(me.char.id, win ? 'win' : 'lose'); $('#resultImg').classList.toggle('win', !!win);   // 勝利：角色跳動慶祝
  gaWin(win);   // 突襲任務：記錄連續闖關次數
  const gain = win && flow.mode!=='online' ? coinCalc(me.score, acc, me.stat.maxChain, last) : 0;
  if(gain){ coins += gain; lsSet('tf_coins', coins); }
  $('#resultPanel').innerHTML = [
    ['本場分數', me.score.toLocaleString()], ['打掉的字', `${me.stat.words} 個`], ['按鍵正確率', `${acc}%`],
    ['打字速度', `${cpm} 字/分`], ['最高連擊', `${me.stat.maxChain} COMBO`], ['丟給對手', `${me.stat.sent} 顆`], ['對戰時間', `${Math.round(secs)} 秒`],
  ].map(([a,b])=>`<div class="stat-row"><span class="stat-l">${a}</span><span class="stat-v">${b}</span></div>`).join('')
    + (gain ? `<div class="stat-row coin-row"><span class="stat-l">💰 獲得金幣</span><span class="stat-v">+${gain}</span></div><div class="coin-total">持有金幣 ${coins.toLocaleString()}</div>` : '');
  $('#nextBtn').style.display = nextLabel ? '' : 'none'; if(nextLabel) $('#nextBtn').textContent = nextLabel;
  const rb = $('#retryBtn');
  if(flow.mode==='online'){
    rb.style.display = ''; rb.disabled = Net.role!=='host' || !Net.open;
    rb.textContent = Net.role==='host' ? '再戰一場' : '等待房主開始下一場…';
  } else { rb.disabled = false; rb.style.display = retryLabel ? '' : 'none'; if(retryLabel) rb.textContent = retryLabel; }
  $('#resMenu').textContent = flow.mode==='story' && !win ? '結束遊戲' : '主選單'; $('#resMenu').dataset.over = flow.mode==='story' && !win ? '1' : '';
  resFocus = 0;
  show('resultScreen');
  Music.context(music); resRender();
  if(flow.mode==='story' && win && (flow.idx===5 || flow.idx===6)) setTimeout(()=>flow.player==='lion' && flow.idx===5 ? playEnding('lion', false, music, ()=>playEnding('lion', 'finale', music, ()=>playEnding('lion', true, music))) : playEnding(flow.player, flow.idx===6, music), 600);   /* 獅王：本篇結局「夜市第一碗湯」→收尾事件→真結局 */   // 每位角色破關：結局動畫＋製作人員名單
}
/* ═════════════ 結局動畫與製作人員名單 ═════════════ */
const CG_ART = CHARS.map(c=>c.id);   // 已有專屬開場／結局插圖的角色（img/intro、img/ending）
const CREDITS = [['遊戲企劃','蔣育霖'],['程式設計','蔣育霖'],['角色設計','蔣育霖'],['美術場景','蔣育霖'],['故事劇本','蔣育霖'],['音樂音效','蔣育霖'],['字庫編寫','蔣育霖'],['測試','蔣育霖'],['製作人','蔣育霖']];
function playEnding(id, isTrue, backMusic, then){
  const hero = charById(id), st = typeof STORY!=='undefined' && STORY.heroes[id], ov = $('#endOv');
  const fin = isTrue==='finale' && st && st.finale; if(isTrue==='finale') isTrue = false;   /* 獅王：真結局收尾事件（新大會籌備）獨立一頁 */
  const lines = st ? (fin ? st.finale : isTrue ? st.trueEnd : st.end6) : [];
  const partner = st && charById(st.partner);
  const cg = CG_ART.includes(id); $('#endBg').src = cg ? asset(`img/ending/${id}${isTrue?'_true':''}.webp?v=1`) : imgStage(id); $('#endHero').src = imgAct(id, 'win');
  $('#endPartner').src = partner ? imgAct(partner.id, 'win') : ''; $('#endPartner').style.display = partner && !isTrue ? '' : 'none';
  $('#endTitle').textContent = `${hero.name}　${fin ? '新大會籌備' : isTrue ? 'TRUE ENDING' : 'ENDING'}`;
  $('#endSub').textContent = st ? `《${st.title}》` : '';
  $('#endText').innerHTML = storyHTML(lines, hero, hero);
  $('#endRoll').innerHTML = `<div class="cr-logo">中英快打<small>TYPE &amp; FIGHT</small></div><div class="cr-h">STAFF</div>`
    + CREDITS.map(([r,n])=>`<div class="cr-row"><span>${r}</span><b>${n}</b></div>`).join('')
    + `<div class="cr-h">特別感謝</div><div class="cr-row"><span>贊助</span><b>張育傑 教授</b></div>`
    + `<div class="cr-h">CAST</div>` + CHARS.map(c=>`<div class="cr-row"><span>${c.en}</span><b>${c.name}</b></div>`).join('')
    + `<div class="cr-end">THANK YOU FOR PLAYING!<small>蔣育霖 開發製作</small><small style="font-size:.6em;opacity:.8">${TF_COPY}</small></div>`;
  ov.className = 'end-ov on stage1' + (cg ? ' cg' : ''); Music.context(28);
  let done = false, t2; const tok = ov._tok = (ov._tok||0)+1;
  const close = ()=>{ if(done || ov._tok!==tok) return; done = true; clearTimeout(t1); clearTimeout(t2); ov.className = 'end-ov'; document.removeEventListener('keydown', key, true); if(then) setTimeout(then, 300); else Music.context(backMusic); };
  const credits = ()=>{ if(done || ov._tok!==tok) return; if(then){ close(); return; } ov.className = 'end-ov on stage2'; Music.context(29); clearTimeout(t1); t2 = setTimeout(close, 42000); };
  const key = e=>{ e.preventDefault(); e.stopPropagation(); if(ov.classList.contains('stage1')) credits(); else close(); };
  const t1 = setTimeout(credits, 4000 + lines.length*3500);
  ov.onclick = ()=>key({preventDefault(){}, stopPropagation(){}});
  setTimeout(()=>document.addEventListener('keydown', key, true), 400);
}
/* 結算畫面：方向鍵選按鈕、Enter 確定 */
let resFocus = 0;
const resBtns = () => ['#nextBtn','#retryBtn','#resMenu'].map(q=>$(q)).filter(b=>b.style.display!=='none' && !b.disabled);
function resRender(){ const bs = resBtns(); if(resFocus >= bs.length) resFocus = 0; ['#nextBtn','#retryBtn','#resMenu'].forEach(q=>$(q).classList.remove('kbtn')); if(bs[resFocus]) bs[resFocus].classList.add('kbtn'); }
/* 結束遊戲：播遊戲結束音樂、顯示 GAME OVER，再回主選單 */
function storyGameOver(){
  clearInterval(contTimer); progress = null; lsSet('tf_progress', null);
  $('#resultTitle').textContent = 'GAME OVER'; $('#resultSub').textContent = '休息一下，準備好再出發！';
  ['#nextBtn','#retryBtn','#resMenu'].forEach(q=>$(q).style.display='none');
  Music.context(27);
  setTimeout(()=>{ $('#resMenu').style.display = ''; if(cur==='resultScreen') show('menuScreen'); }, 5000);
}
function arcadeRecord(){
  const entry = {score:flow.total, hero:flow.player, round:flow.idx+1, date:new Date().toLocaleDateString('zh-TW'), t:Date.now()};
  records.push(entry); records.sort((a,b)=>b.score-a.score); records = records.slice(0,20); lsSet('tf_records', records);
  const i = records.indexOf(entry); return {entry, rank: i>=0 && i<10 ? i+1 : 0};
}
function leaderboardHTML(me){
  return `<h4>🏅 街機排行榜</h4><div class="lb">` + records.slice(0,5).map((r,i)=>`<div class="lb-row ${r===me?'me':''}"><b>${i+1}</b><img src="${imgFace(r.hero)}" alt=""><span>${(charById(r.hero)||{}).name||''}</span><em>${r.score.toLocaleString()}</em><small>${r.date||''}</small></div>`).join('') + `</div>`;
}
/* 成績排行榜：挑戰模式關數（相同比總分）；全校排行讀所有學生帳號的雲端紀錄 */
const rankCmp = (a,b) => (b.round||0)-(a.round||0) || (b.score||0)-(a.score||0);
const rankRow = (r,i,me) => `<div class="lb-row ${me?'me':''}"><b>${i+1}</b><img src="${imgFace(r.hero||'fox')}" alt=""><span>${esc(r.name||'')}</span><em>第 ${r.round||0} 關</em><small>${(r.score||0).toLocaleString()} 分</small></div>`;
async function openRank(){
  const ov = $('#rankOv'); ov.style.backgroundImage = `url("${imgStage('lion')}")`;   // 背景：之後有專屬底圖（img/rank.webp）再換
  ov.classList.add('on'); Snd.select();
  rankMode = CFG.qd || 'normal'; rankGrade = Cloud ? clsGrade(Cloud.acc.cls) : null; rankDraw();
}
let rankMode = 'normal', rankRows = null, rankGrade = null, tRank = null;
function rankFlip(d){ const ks = [...document.querySelectorAll('#rankGrades button')].map(b=>b.dataset.g), i = ks.indexOf(rankGrade); if(ks.length){ rankGrade = ks[(i + d + ks.length) % ks.length]; Snd.cursor(); rankDraw(); } }   // 排行榜左右翻頁：各年級 → 總排名
const chTop = all => { const l = ['hard','normal','easy'].filter(k=>all && all[k]).map(k=>Object.assign({qd:k}, all[k])).sort(chRankCmp); return l[0] || null; };   // 三種難度裡分數最高的那一筆（難度越高倍率越高，分數可直接比）
async function tRankSave(mode, rec){ try{ const db = await getDB(); if(!db) return; const ref = db.doc('school/trank'), sn = await ref.get(), d = (sn.exists && sn.data()) || {}, all = chAll(d.chbest), o = all[mode];
  if(o && chRankCmp(rec, o) >= 0) return; all[mode] = {sv:rec.sv, units:rec.units, typos:rec.typos, skips:rec.skips, lang:rec.lang, diff:rec.diff, time:rec.time, qd:mode, score:rec.score, combo:rec.combo, words:rec.words, hero:rec.hero, date:rec.date}; await ref.set({chbest:all, t:Date.now()}); rankRows = null; toast('🏆 老師成績已登上排行榜'); }catch(e){ toast('⚠️ 老師成績沒有存進排行榜（' + (e.message||e) + '）：請把 NAS 上的 api.php 換成最新版'); } }   // rankGrade：排行榜分年級比（班級第一碼），預設＝登入學生的年級
const rkFace = r => r.hero && charById(r.hero) ? `<img class="rk-face" src="${imgFace(r.hero)}" alt="" title="${esc(charById(r.hero).name||'')}">` : '<span class="rk-face rk-noface">👤</span>';   // 排行榜：拿到最高分時用的角色頭像（舊紀錄沒有角色就顯示 👤）
const chRankTable = (rows, meName) => `<table class="rk-tbl"><thead><tr><th>名次</th><th>班級</th><th>座號</th><th>姓名</th><th>分數</th><th>最高連續答對</th><th>難度</th></tr></thead><tbody>${rows.map((r,i,a)=>{ const n = i + 1; return r.teacher ? `<tr class="tch"><td class="rk">${n}</td><td></td><td></td><td class="nm">${rkFace(r)}${esc(r.sname)}</td><td class="sc">${chSc(r)}</td><td>${r.combo||0} 題</td><td class="qd">${CH_QD_NAME[r.qd]||''}</td></tr>` : `<tr class="${meName && r.name===meName ? 'me' : ''}${n<4 ? ' top' + n : ''}"><td class="rk">${n===1 ? '<span class="crown">👑</span>' : ''}${n}</td><td>${esc(r.cls ?? '')}</td><td>${esc(r.seat ?? '')}</td><td class="nm">${rkFace(r)}${esc(r.sname || '')}</td><td class="sc">${chSc(r)}</td><td>${r.combo||0} 題</td><td class="qd">${CH_QD_NAME[r.qd]||''}</td></tr>`; }).join('')}</tbody></table>`;   // 排行榜表格（老師列顯示「師」，不佔名次）：名次／班級／座號／姓名／分數
const chRecTable = rows => `<table class="rk-tbl rec"><thead><tr><th>日期</th><th>分數</th><th>最高連續</th><th>答對</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.date||'')}</td><td class="sc">${chSc(r)}</td><td>${r.combo||0} 題</td><td>${r.words||0} 題</td></tr>`).join('')}</tbody></table>`;
const chRankRow = (r,i,me) => `<div class="lb-row ${me?'me':''}"><b>${i+1}</b><img src="${imgFace(r.hero||'fox')}" alt=""><span>${esc(r.name||'')}</span><em>${chSc(r)} 分</em><small>連續 ${r.combo||0} 題</small></div>`;
async function rankDraw(){
  $('#rankTabs').innerHTML = '';   // 不再分難度頁籤：難度改成表格最後一欄備註
  const who = Cloud ? Cloud.name : Teacher ? TEACHER_RANK_NAME : '訪客', cb = certBest(certs), my = chTop(chAll(chBest)), mine = chRecs.filter(r=>r.qd).map(r=>chConv(r, r.qd)).filter(Boolean);
  $('#rankLocal').innerHTML = my ? `<div class="rank-best"><img src="${imgFace(my.hero||'fox')}" alt=""><div class="rb-n">${esc(who)}</div><div class="rb-r">${chSc(my)} 分</div><div class="rb-k">最高連續 ${my.combo||0} 題（${CH_QD_NAME[my.qd]||''}）</div><div class="rb-s">最高連續答對 ${my.combo||0} 題　答對 ${my.words||0} 題／${my.time||60} 秒　使用 ${esc((charById(my.hero)||{}).name||'')}</div>${cb ? `<div class="rb-c">🏅 ${'★'.repeat(cb.stars)} ${STAR_NAME[cb.stars]}獎狀</div>` : ''}</div>`
    + (mine.length ? '<h5>近期最好的幾場</h5>' + chRecTable(mine.slice(0,3)) : '')
    : `<div class="lb-empty">${Cloud ? '' : '訪客紀錄不會保存，請先登入<br>'}還沒有紀錄，去挑戰模式試試看！</div>`;
  const box = $('#rankCloud');
  if(!rankRows){ box.innerHTML = '<div class="lb-empty">讀取中…</div>';
    try { const db = await getDB(); if(!db) throw 0; const qs = await db.collection('accounts').get();
      try{ const ts = await db.doc('school/trank').get(); tRank = ts.exists && ts.data() ? chAll(ts.data().chbest) : null; }catch(e){ tRank = null; }
      rankRows = qs.docs.map(d=>{ const x = d.data(), t = x.cls==='教師', tt = ((x.save||{}).tf_chbest||{}).title, ts = tt ? `「${tt}」` : ''; return {all:chAll((x.save||{}).tf_chbest), cls:x.cls, seat:x.seat, sname:(t ? '👩‍🏫 ' + (x.name||'') + ' 老師' : x.name||'') + ts, name:t ? `${x.name||''} 老師` : `${x.cls} 班 ${x.seat} 號${x.name ? ' ' + x.name : ''}`, teacher:t}; });   // ts：成就稱號   // 老師帳號的 cls 是「教師」
      setTimeout(()=>{ rankRows = null; }, 30000);
    } catch(e){ box.innerHTML = '<div class="lb-empty">登入學生帳號後才看得到全校排行</div>'; return; } }
  const stu = rankRows.filter(r=>!r.teacher), tch = rankRows.filter(r=>r.teacher && chTop(r.all)), legacy = tRank && chTop(tRank), hasT = tch.length > 0 || !!legacy;
  const grades = [...new Set(stu.map(r=>clsGrade(r.cls)))].sort((a,b)=>(a===''?99:+a)-(b===''?99:+b)), gName = g => g==='' ? '其他' : (GRADE_NAME[+g]||g) + '年級';
  if(rankGrade==='T' && !hasT) rankGrade = null;
  if(rankGrade===null || (rankGrade!=='*' && rankGrade!=='T' && !grades.includes(rankGrade))) rankGrade = Cloud && Cloud.teacher && hasT ? 'T' : grades.find(g=>stu.some(r=>clsGrade(r.cls)===g && chTop(r.all))) ?? grades[0] ?? '';
  if(grades.length < 2 && rankGrade!=='T') rankGrade = '*';   // 只有一個年級：學生頁就是總排名
  const gt = $('#rankGrades'); gt.innerHTML = (grades.length > 1 ? grades.map(g=>`<button class="seg-btn ${g===rankGrade?'active':''}" data-g="${g}">${gName(g)}</button>`).join('') + `<button class="seg-btn ${rankGrade==='*'?'active':''}" data-g="*">🏆 總排名</button>` : `<button class="seg-btn ${rankGrade!=='T'?'active':''}" data-g="*">🏆 總排名</button>`) + (hasT ? `<button class="seg-btn ${rankGrade==='T'?'active':''}" data-g="T">👩‍🏫 教師榜</button>` : '');   // 先各年級，再總排名，最後教師榜
  gt.querySelectorAll('button').forEach(b=>b.onclick = ()=>{ rankGrade = b.dataset.g; Snd.select(); rankDraw(); });   // 按鈕列已隱藏（只拿來記住頁面順序），改用表格標題的 ◀ ▶ 左右切換
  const isT = rankGrade==='T', all = !isT && (grades.length < 2 || rankGrade==='*');
  const hT = isT ? '👩‍🏫 教師榜' : all ? '🏆 全校總排名' : `🏫 ${gName(rankGrade)}排行`, hh = $('#rankCloudH'), many = gt.querySelectorAll('button').length > 1;
  hh.innerHTML = many ? `<button class="rk-arw" data-d="-1">◀</button><span>${hT}</span><button class="rk-arw" data-d="1">▶</button>` : `<span>${hT}</span>`;
  hh.querySelectorAll('.rk-arw').forEach(b=>b.onclick = ()=>rankFlip(+b.dataset.d));
  const rows = (isT ? tch : stu.filter(r=>chTop(r.all) && (all || clsGrade(r.cls)===rankGrade))).map(r=>Object.assign({}, chTop(r.all), {name:r.name, cls:r.cls, seat:r.seat, sname:r.sname, teacher:r.teacher}));
  if(isT && legacy) rows.push(Object.assign({}, legacy, {teacher:true, cls:'', seat:'', sname:'👩‍🏫 ' + TEACHER_RANK_NAME, name:TEACHER_RANK_NAME}));   // 舊版管理者的挑戰成績（可在「排行榜管理」刪除）
  rows.sort(chRankCmp); rows.length = Math.min(rows.length, 20);
  if(isT){ box.innerHTML = rows.length ? chRankTable(rows.map(r=>Object.assign({}, r, {teacher:false, cls:'', seat:''})), Cloud && Cloud.name).replace(/<td class="nm">/g, '<td class="nm">') : '<div class="lb-empty">還沒有老師留下紀錄</div>'; return; }
  box.innerHTML = rows.length ? chRankTable(rows, Cloud && Cloud.name) : `<div class="lb-empty">${all ? '全校' : gName(rankGrade)}還沒有人留下紀錄</div>`;
}
function chFinish(m){
  const me = m.b[0], mode = CFG.qd || 'normal', acc = me.stat.keys ? Math.round(me.stat.keysOk / me.stat.keys * 100) : 100;
  const base = me.stat.words > 0 ? chBase(flow.lang, mode) : 0; me.score += base;   // 基本分
  const rec = {base, sv:CH_SV, lv:flow.chLv||0, units:me.stat.units||0, skips:me.stat.skips||0, score:me.score, words:me.stat.words, combo:me.stat.maxChain, typos:me.stat.typos, hero:flow.player, lang:LANG_NAME[flow.lang]||'', diff:CFG.diff, qd:mode, time:m.practice.time, date:new Date().toLocaleDateString('zh-TW'), t:Date.now()};
  M = null; flow.over = true; flow.total = rec.score;
  const all = chAll(chBest), old = all[mode], nb = !old || rec.score > (old.score||0) || (rec.score===(old.score||0) && rec.combo > (old.combo||0));
  if(nb){ all[mode] = rec; chBest = Object.assign({}, chBest, all); lsSet('tf_chbest', chBest); }   // 保留 tx（文本模式紀錄）
  chRecs = chRecs.filter(r=>r.qd); chRecs.push(Object.assign({name:Cloud ? Cloud.name : '訪客'}, rec)); chRecs.sort(chRankCmp); chRecs = chRecs.slice(0,30); lsSet('tf_chrecs', chRecs);
  const stars = certStars(rec); if(stars){ certs.push(Object.assign({stars}, rec)); certs = certs.slice(-30); lsSet('tf_certs', certs); }
  const gain = Math.max(5, Math.round(rec.words * 3 * (acc/100))); coins += gain; lsSet('tf_coins', coins);
  $('#resultImg').src = imgAct(me.char.id, 'win'); $('#resultImg').classList.add('win');
  $('#resultPanel').innerHTML = [['難度模式', `${CH_QD_NAME[mode]}（倍率 ×${chMult().toFixed(2)}）`], ['答對題數', `${rec.words} 題`], ['打字量', `${rec.units} 鍵`], ['答錯次數', `${rec.typos} 次（每次 −${CH_PEN} 分）`], ['基本分', `+${base.toLocaleString()}（${LANG_NAME[flow.lang]}＋${CH_QD_NAME[mode]}）`], ['最高連續答對', `${rec.combo} 題`], ['限時', `${rec.time} 秒`], ['總分', rec.score.toLocaleString()]]
    .map(([a,b])=>`<div class="stat-row"><span class="stat-l">${a}</span><span class="stat-v">${b}</span></div>`).join('') + `<div class="stat-row coin-row"><span class="stat-l">💰 獲得金幣</span><span class="stat-v">+${gain}</span></div><div class="coin-total">持有金幣 ${coins.toLocaleString()}</div>`;
  $('#resultTitle').textContent = '⏱ 時間到！';
  $('#resultSub').textContent = `${CH_QD_NAME[mode]}模式　總分 ${rec.score.toLocaleString()}　最高連續答對 ${rec.combo} 題` + (nb ? '　✨ 新的最佳紀錄！' : `　最佳紀錄 ${(old.score||0).toLocaleString()} 分`);
  const cap = rec.lv && CERT_CAP[rec.lv], capNote = cap && cap < 5 ? `<div style="font-size:.85em;opacity:.85;margin-top:4px">這次是「${lvName(flow.lang==='en' ? 'en' : 'zh', rec.lv)}」題目，獎狀最高 ${cap} 星；挑戰「困難」（句子）才能拿到五星</div>` : '';
  $('#resultWeak').innerHTML = stars ? `<div class="cert-get">🏅 獲得 <b>${'★'.repeat(stars)} ${STAR_NAME[stars]}獎狀</b>！${Cloud ? '老師可以幫你列印' : '登入學生帳號就能讓老師列印'}${capNote}</div>` : `<div class="cert-get">這次每分鐘有效打字量 ${certEff(rec)} 鍵，達到 ${CERT_TIERS2[0][0]} 鍵就能拿到一星獎狀，加油！</div>`;
  $('#nextBtn').style.display = 'none'; const rb = $('#retryBtn'); rb.disabled = false; rb.style.display = ''; rb.textContent = '再挑戰一次';
  $('#resMenu').textContent = '主選單'; $('#resMenu').dataset.over = ''; resFocus = 0;
  show('resultScreen'); Music.context(25); resRender();
}
// 挑戰模式結算（舊版關數制）：最佳紀錄、獎狀、排行（正常結束或中途離開都會記錄）
function chRecord(){
  const cleared = flow.idx, nb = chBest.round===undefined || cleared > (chBest.round||0) || (cleared===(chBest.round||0) && flow.total > (chBest.score||0)), stars = certStars(cleared);
  if(stars){ certs.push({stars, round:cleared, score:flow.total, hero:flow.player, lang:LANG_NAME[flow.lang]||'', diff:CFG.diff, time:CFG.chTime||60, date:new Date().toLocaleDateString('zh-TW'), t:Date.now()}); certs = certs.slice(-30); lsSet('tf_certs', certs); }
  /* 舊版關數制不再寫入 tf_chbest／tf_chrecs：會把新的分難度紀錄蓋掉，害全校排行看不到 */
  flow.over = true; return {cleared, nb, stars};
}
function arcadeGameOver(){
  if(cur!=='resultScreen' || flow.mode!=='arcade') return;
  clearInterval(contTimer);
  if(flow.ch){   // 挑戰模式結束：記錄最佳關數
    const {cleared, nb, stars} = chRecord();
    const certLine = stars ? `<div class="cert-get">🏅 獲得 <b>${'★'.repeat(stars)} ${STAR_NAME[stars]}獎狀</b>！${Cloud ? '老師可以幫你列印' : '登入學生帳號就能讓老師列印'}</div>` : `<div class="cert-get">突破 3 關就能拿到一星獎狀，加油！</div>`;
    $('#resultTitle').textContent = 'CHALLENGE OVER';
    $('#resultSub').textContent = `連續突破 ${cleared} 關　總分 ${flow.total.toLocaleString()}` + (nb ? '　✨ 新的最佳紀錄！' : `　最佳紀錄：第 ${chBest.round} 關`);
    $('#resultWeak').innerHTML = certLine;
    const rb = $('#retryBtn'); rb.style.display = ''; rb.textContent = '再挑戰一次'; flow.over = true;
    Music.context(27); return;
  }
  const r = arcadeRecord();
  $('#resultTitle').textContent = 'GAME OVER';
  $('#resultSub').textContent = `總分 ${flow.total.toLocaleString()}　打到第 ${flow.idx+1} 戰` + (r.rank ? `　排行榜第 ${r.rank} 名！` : '');
  $('#resultWeak').innerHTML = leaderboardHTML(r.entry);
  const rb = $('#retryBtn'); rb.style.display = ''; rb.textContent = '再玩一次街機'; flow.over = true;
  Music.context(27);
}

/* ═════════════ 玩家輸入 ═════════════ */
let composing = false, lastVal = '', prevOk = '', staleAns = null;
function countKeys(v, me, list){
  // 計算新打進去的字元，有沒有對上任何一個可打的字（中文以選字完成的字數計算）
  const a = [...lastVal], b = [...v]; let k = 0;
  while(k<a.length && k<b.length && a[k]===b[k]) k++;
  const added = b.length - k; lastVal = v;
  if(added <= 0) return;
  const ok = list.some(x=>x.g.w && keysOf(x.g).some(k=>k.startsWith(normT(v, x.g.cs))));
  me.stat.keys += added; if(ok) me.stat.keysOk += added;
}
function keyStroke(k){
  const inp = $('#typeIn'), me = M.b[0], list = me.targets().filter(x=>x.g && x.g.w);
  me.stat.keys++;
  /* 注音輸入法開著時，有些電腦回報的是注音符號（ㄆ），有些是大寫字母（Caps Lock 或輸入法造成的 Q）：都換回對應的按鍵再判斷 */
  if(ZY2KEY[k]) k = ZY2KEY[k];
  if(/^[A-Z]$/.test(k) && !list.some(x=>strokeOf(x.g) === k) && list.some(x=>strokeOf(x.g) === k.toLowerCase())) k = k.toLowerCase();
  const hits = list.filter(x=>strokeOf(x.g) === k);
  const zyShow = hits.length && ZY2KEY[hits[0].g.w] ? hits[0].g.w : (KEY2ZY_SHOW[k] && list.some(x=>ZY2KEY[x.g.w]) ? KEY2ZY_SHOW[k] : '');
  inp.value = zyShow || (k===' ' ? '␣' : k.startsWith('ctrl+') ? 'Ctrl+' + k.slice(5) : k);
  if(hits.length){
    const t = hits.sort((a,b)=>(b.f?b.f.y:-1)-(a.f?a.f.y:-1))[0];
    me.stat.keysOk++; me.stat.words++; me.stat.chars++;
    inp.className = 'ok'; Snd.ok(); me.hit(t);
  } else {
    const t = list.filter(x=>x.f||x.pr).sort((a,b)=>(b.f?b.f.y:99)-(a.f?a.f.y:99))[0];
    if(t){ const w = t.g.w; me.weak = me.weak||{}; me.weak[w] = me.weak[w] || {n:0, h:t.g.h}; me.weak[w].n++; }
    me.stat.typos++; me.miss(); storyHurt(me); Snd.typo(); inp.className = 'bad';
  }
  clearTimeout(keyStroke.t); keyStroke.t = setTimeout(()=>{ inp.value = ''; inp.className = ''; }, 220);
}
function tryWord(final){
  if(!M || !M.running) return;
  const inp = $('#typeIn');
  /* 輸入法還沒選字就判對時，輸入法會把上一題的字再送回框裡：把這段殘留的上一題答案去掉 */
  if(staleAns && performance.now() < staleAns.until && staleAns.w && inp.value.trim().startsWith(staleAns.w)){ inp.value = inp.value.trim().slice(staleAns.w.length); }
  const raw = inp.value.trim(); let v = raw;
  if(!v){ inp.className = ''; lastVal = ''; return; }
  const me = M.b[0], list = me.targets();
  if(!list.length){ inp.value = ''; inp.className = ''; lastVal = ''; return; }
  /* 中文題：輸入法還在組字時漏出來的注音符號、聲調、英文字母不算打錯，直接忽略 */
  if(list.every(x=>!x.g.w || x.g.lang==='zh' || /[\u4e00-\u9fff]/.test(x.g.w))){
    v = v.replace(/[\u3100-\u312f\u31a0-\u31bf\u02c7\u02c9-\u02cb\u02d9a-zA-Z0-9,.;\/'\-]/g, '').trim();   // 半形 , . ; / ' - 在注音鍵盤上是注音鍵，漏出來也不算錯
    v = v.replace(/([，。？！：])\1+/g, '$1');   // 輸入法和 Ctrl 快捷鍵同時打出標點時，重複的標點只算一個
    if(v !== raw && /([，。？！：])\1/.test(inp.value)) inp.value = inp.value.replace(/([，。？！：])\1+/g, '$1');
    if(!v){ inp.className = 'typing'; return; }
  }
  countKeys(raw, me, list);
  const hits = list.filter(x=>x.g.w && keysOf(x.g).includes(normT(v, x.g.cs)));
  if(hits.length){
    // 同一個字理論上只會有一個；保險起見優先打最低的掉落方塊或最大的群
    const t = hits.sort((a,b)=>(b.size-a.size) || ((b.f?b.f.y:99)-(a.f?a.f.y:99)))[0];
    me.stat.words++; me.stat.chars += [...t.g.w].length;
    lastVal = ''; prevOk = ''; inp.className = 'ok'; Snd.ok();
    if(t.g.lang==='zh' || /[\u4e00-\u9fff]/.test(t.g.w)){ staleAns = {w: inp.value.trim(), until: performance.now() + 2500}; inp.blur(); inp.value = ''; setTimeout(()=>{ inp.value = ''; if(M && M.running) inp.focus(); }, 0); }   // 中文：先讓輸入法結束組字再清空，避免上一題的字留在答案框
    else inp.value = '';
    me.hit(t);
    setTimeout(()=>{ if(inp.className==='ok') inp.className=''; }, 200);
    return;
  }
  const pre = (x, s) => x.g.w && keysOf(x.g).some(k=>k.startsWith(normT(s, x.g.cs)));
  if(list.some(x=>pre(x, v))){ inp.className = 'typing'; prevOk = v; if(!final) Snd.key(); return; }
  const tgt = prevOk ? list.find(x=>pre(x, prevOk)) : list.filter(x=>x.f).sort((a,b)=>b.f.y-a.f.y)[0];
  if(tgt){ const k = tgt.g.w; me.weak = me.weak||{}; me.weak[k] = me.weak[k] || {n:0, h:tgt.g.h}; me.weak[k].n++; }
  // 詞語、句子打錯時，保留前面打對的部分，只清掉打錯的字
  const keep = prevOk && tgt && [...tgt.g.w].length > 1 ? prevOk : '';
  prevOk = keep;
  me.stat.typos++; me.miss(); storyHurt(me); Snd.typo();
  inp.className = 'bad';
  setTimeout(()=>{ inp.value = keep; inp.className = keep ? 'typing' : ''; lastVal = keep; }, 260);
}
function setupInput(){
  const inp = $('#typeIn');
  inp.addEventListener('compositionstart', ()=>composing = true);
  inp.addEventListener('compositionend', ()=>{ composing = false; if(M && M.keyMode){ inp.value = ''; return; } setTimeout(()=>tryWord(true), 0); });
  inp.addEventListener('input', e=>{ if(M && M.keyMode) return; if(e.isComposing || composing) return; tryWord(false); });
  inp.addEventListener('keydown', e=>{
    // 程度①按鍵練習：直接判斷按了哪個鍵，不經過輸入法選字
    if(M && M.keyMode && M.running && e.ctrlKey && !e.altKey && !e.metaKey && !['Control','Shift'].includes(e.key)){   // 中文標點：Ctrl + 英文標點鍵
      const k = codeChar(e.code, e.shiftKey); if(k){ e.preventDefault(); keyStroke('ctrl+' + k); } return;
    }
    if(M && M.keyMode && M.running && e.key!=='Escape' && !e.ctrlKey && !e.altKey && !e.metaKey){
      if(['Shift','CapsLock','Tab','Enter','Backspace','Control','Alt','Meta'].includes(e.key)) return;
      let k = e.key; if(!k || k.length !== 1 || k==='Process' || e.keyCode===229) k = codeChar(e.code, e.shiftKey);
      e.preventDefault(); if(k) keyStroke(k); return;
    }
    // 中文標點（一般輸入）：Ctrl + 英文標點鍵 → 打出全形標點
    if(M && !M.keyMode && M.running && e.ctrlKey && !e.altKey && !e.metaKey && !e.isComposing && e.keyCode !== 229){ /* 輸入法組字中：標點交給輸入法打，避免打出兩個 */ const k = codeChar(e.code, e.shiftKey), zp = {',':'，', '.':'。', '?':'？', '!':'！', ':':'：'}[k];
      if(zp){ e.preventDefault(); const a0 = inp.selectionStart ?? inp.value.length, b0 = inp.selectionEnd ?? a0; inp.value = inp.value.slice(0,a0) + zp + inp.value.slice(b0); inp.selectionStart = inp.selectionEnd = a0 + 1; tryWord(false); return; } }
    if(e.isComposing || e.keyCode === 229) return;
    if(!M) return;
    if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); togglePause(); return; }
    if(!M.running) return;
    if(e.key === 'Enter'){ e.preventDefault(); if(inp.value.trim()){ tryWord(true); if(inp.value.trim() && inp.className!=='bad'){ inp.value=''; lastVal=''; inp.className=''; } } }
  });
  $('#battleScreen').addEventListener('mousedown', e=>{ if(e.target.tagName!=='BUTTON') setTimeout(()=>inp.focus(),0); });
}
function togglePause(){
  if(!M || M.over) return;
  const ov = $('#pauseOv');
  $('#pauseTitle').textContent = M.net ? '🌐 連線對戰中（不會暫停）' : '⏸ 暫停';
  const story = M.practice && M.practice.goal;
  $('#pauseEnd').style.display = M.practice && !story ? '' : 'none'; $('#pauseQuit').textContent = story ? '離開遊戲' : M.practice ? '離開練習' : '離開對戰';
  if(ov.classList.contains('on')){ ov.classList.remove('on'); if(!M.net){ M.running = true; M.last = performance.now(); } $('#typeIn').focus(); }
  else { if(!M.net) M.running = false; ov.classList.add('on'); $('#typeIn').blur(); ovFocus(ov, 0); }
}
/* 對話框（暫停／斷線）方向鍵選擇 */
let ovIdx = 0;
function ovBtns(ov){ return [...ov.querySelectorAll('button')].filter(b=>b.offsetParent!==null && b.style.display!=='none'); }
function ovFocus(ov, i){ const bs = ovBtns(ov); if(!bs.length) return; ovIdx = (i + bs.length) % bs.length; bs.forEach((b,k)=>b.classList.toggle('kf', k===ovIdx)); }
function ovKey(ov, e){
  const bs = ovBtns(ov); if(!bs.length) return false;
  if(!bs.some(b=>b.classList.contains('kf'))) ovFocus(ov, 0);
  if(['ArrowLeft','ArrowUp'].includes(e.key)){ e.preventDefault(); ovFocus(ov, ovIdx-1); Snd.move(); }
  else if(['ArrowRight','ArrowDown','Tab'].includes(e.key)){ e.preventDefault(); ovFocus(ov, ovIdx + (e.key==='Tab'&&e.shiftKey?-1:1)); Snd.move(); }
  else if(e.key==='Enter'||e.key===' '){ e.preventDefault(); ovBtns(ov)[ovIdx]?.click(); }
  else if(e.key==='Escape' && ov.id==='pauseOv' && document.activeElement!==$('#typeIn')){ e.preventDefault(); togglePause(); }
  return true;
}
document.querySelectorAll('#pauseOv button, #lostOv button').forEach(b=>b.addEventListener('mouseenter', ()=>{ const ov = b.closest('.ov'); ovFocus(ov, ovBtns(ov).indexOf(b)); }));
document.addEventListener('visibilitychange', ()=>{ if(document.hidden && M && M.running && !M.over && !M.net) togglePause(); });

/* ═════════════ 進入模式：先選難度＋打字語言 ═════════════ */
let mdRow = 0, mdMode = 'story';
function openModeSetup(mode){
  mdMode = mode; mdRow = 0;
  $('#modeTitle').textContent = {story:'📖 故事模式', arcade:'🕹️ 街機模式', online:'🌐 網路對戰模式'}[mode];
  $('#modeSub').textContent = {story:'六關羈絆旅程：前 5 關隨機相遇，第 6 關遇見搭檔；遇過的角色可到遊戲商店用金幣解鎖，12 位到齊後開啟獅王隱藏章', arcade:'連續打倒 5 位對手，分數一路累計，輸了可以接關 3 次，挑戰排行榜！', online:'開房間、輸入 4 位數房號，和同學即時對戰！兩人打同一組題目'}[mode];
  $('#mdNote').textContent = '';
  if(mode==='arcade' && flow.ch){ $('#modeTitle').textContent = '🔥 挑戰模式'; $('#modeSub').textContent = '限時計分挑戰：沒有血量、不限題數，打得越多、越難分數越高，答錯扣分，時間到看你的總分！獎狀看打字速度，星等上限看題目：困難（句子）最高五星、普通（詞語／英文單字）最高四星、簡單（注音／字母）最高二星。'; }
  mdRender(); $('#modeOv').classList.add('on');
}
function lvDesc(lang, lv){ return lang==='mixed' ? `中文：${LV_DESC.zh[lv-1]}　英文：${LV_DESC.en[lv-1]}` : LV_DESC[lang][lv-1]; }
const mdRows = () => mdMode==='arcade' && flow.ch ? [0,3,4,5] : mdMode==='story' ? [0,3,4] : mdMode==='online' ? [0,1,3,4,8,5] : [0,1,3,4];   // 速度選項已取消   // 故事、挑戰模式不選程度（自動升級）
const QD_DESC = {easy:'題目範圍小，常常重複出現，適合剛開始練習', normal:'題目範圍中等，偶爾重複', hard:'用上全部題目，整輪出完才會重複'};
function mdRender(){
  const st = mdMode==='story';
  document.querySelector('.md-row[data-row="1"]').style.display = st ? 'none' : '';
  $('#mdLvDesc').style.display = st ? 'none' : '';
  $('#mdStoryNote').style.display = st ? '' : 'none';
  document.querySelectorAll('#mdLang .seg-btn').forEach(b=>b.classList.toggle('active', b.dataset.v===CFG.lang));
  document.querySelectorAll('#mdLv .seg-btn').forEach((b,i)=>{ b.classList.toggle('active', +b.dataset.v===CFG.lv); b.innerHTML = `<small>${i+1}</small>${lvName(CFG.lang, i+1)}`; });
  document.querySelectorAll('#mdDiff .seg-btn').forEach(b=>b.classList.toggle('active', b.dataset.v===CFG.diff));
  document.querySelectorAll('.md-row').forEach(r=>r.classList.toggle('focus', +r.dataset.row===mdRow));
  $('#mdLvDesc').textContent = lvDesc(CFG.lang, CFG.lv);
  $('#mdDiffDesc').textContent = SPD_DESC[CFG.diff];
  if(flow.ch && mdMode==='arcade') $('#mdNote').innerHTML = `🔥 限時 ${CFG.chTime||60} 秒，依打字量計分（國字 40 分、字母／注音／標點 10 分；題型加成：句子 ×1.7、詞語／英文單字 ×1.4、單一國字 ×1.2，再乘倍率），答錯 −${CH_PEN}，時間到看總分（難度：${CFG.lang==='en' ? '簡單①字母、普通②、困難③' : '簡單①注音、普通③詞語、困難④句子／唐詩'}）　⭐ 分數倍率 <b style="color:#ffd23f;font-size:1.25em">×${chMult().toFixed(2)}</b>　🎁 基本分 <b style="color:#ffd23f;font-size:1.25em">+${chBase(CFG.lang, CFG.qd||'normal').toLocaleString()}</b>（中文 +0、英文 +1000、中英混打 +2000；簡單 +0、普通 +500、困難 +2500；答對 1 題以上才給）`;
  document.querySelectorAll('#mdQd .seg-btn').forEach(b=>b.classList.toggle('active', b.dataset.v===CFG.qd));
  document.querySelectorAll('#mdZy .seg-btn').forEach(b=>b.classList.toggle('active', (b.dataset.v==='1')===!!CFG.zy));
  $('#mdQdDesc').textContent = (QD_DESC[CFG.qd] || '') + (mdMode==='story' ? (CFG.qd==='easy' ? '，會顯示指導鍵盤' : '，不顯示指導鍵盤') : '');
  const chm = mdMode==='arcade' && flow.ch, onl = mdMode==='online'; document.querySelector('.md-row[data-row="5"]').style.display = chm || onl ? '' : 'none'; document.querySelector('.md-row[data-row="8"]').style.display = onl ? '' : 'none';
  document.querySelectorAll('#mdRule .seg-btn').forEach(b=>b.classList.toggle('active', b.dataset.v===(CFG.netRule||'hp'))); $('#mdTimeSub').textContent = onl ? '整場對戰的時間' : '整場挑戰的時間';
  if(onl) $('#mdNote').innerHTML = (CFG.netRule==='score' ? `⏱ 限時 ${CFG.chTime||60} 秒，答對 +100、答錯 −${CH_PEN}，時間到分數高的人贏` : `❤ 兩人各有 ${NET_HP} 滴血：對方每打對一題扣你的血（詞語扣 2、句子扣 3），自己打錯扣 1；先被打倒的人輸，時間到看誰的血多`) + '<br>連線對戰以開房間同學的設定為準'; ['6','7'].forEach(r=>document.querySelector(`.md-row[data-row="${r}"]`).style.display = 'none');   // 時間只有挑戰模式有；場地、音樂改在選完角色後選
  $('#modeOv').classList.toggle('ch', chm || onl);
  if(chm){ const so = chStageOpts(), mo = chMusicOpts(); if(!so.includes(CFG.chStage||'')) CFG.chStage = ''; if(!mo.includes(CFG.chMusic||0)) CFG.chMusic = 0;
    $('#mdStageV').textContent = CFG.chStage ? STAGE_NAME[CFG.chStage] : '🎲 跟著對手換場地';
    $('#mdMusicV').textContent = CFG.chMusic ? `♪ ${pad2(CFG.chMusic)} ${OST.find(t=>t.n===CFG.chMusic).name.replace(/_/g,' ')}` : '🎲 跟著場地換音樂'; }
  document.querySelectorAll('#mdTime .seg-btn').forEach(b=>b.classList.toggle('active', +b.dataset.v===(CFG.chTime||60)));
  if(chm){ document.querySelector('.md-row[data-row="1"]').style.display = 'none'; $('#mdLvDesc').style.display = 'none'; }   // 挑戰模式：不選程度
}
// 挑戰模式：可選商店解鎖的角色場地與音樂（空白／0 = 自動）
const chStageOpts = () => [''].concat(CHARS.filter(c=>stageOpen(c.id)).map(c=>c.id), dlcStageIds().filter(stageOpen));
const chMusicOpts = () => [0].concat(OST.filter(t=>musicOpen(t.n) && ![5,23,24,27].includes(t.n)).map(t=>t.n));   // 不含短音效（登場、勝負、Game Over）
function mdShift(d){
  if(mdRow===0){ const o = ['zh','en','mixed']; CFG.lang = o[(o.indexOf(CFG.lang)+d+3)%3]; }
  else if(mdRow===1){ CFG.lv = ((CFG.lv||1) - 1 + d + 4) % 4 + 1; }
  else if(mdRow===2){ const o = ['easy','normal','hard']; CFG.diff = o[(o.indexOf(CFG.diff)+d+3)%3]; }
  else if(mdRow===3){ const o = ['easy','normal','hard']; CFG.qd = o[(o.indexOf(CFG.qd)+d+3)%3]; }
  else if(mdRow===4) CFG.zy = !CFG.zy;
  else if(mdRow===6){ const o = chStageOpts(); CFG.chStage = o[(o.indexOf(CFG.chStage||'')+d+o.length)%o.length]; }
  else if(mdRow===8) CFG.netRule = (CFG.netRule||'hp')==='hp' ? 'score' : 'hp';
  else if(mdRow===7){ const o = chMusicOpts(); CFG.chMusic = o[(o.indexOf(CFG.chMusic||0)+d+o.length)%o.length]; }
  else { const o = [30,60,90,120]; CFG.chTime = o[(o.indexOf(CFG.chTime||60)+d+4)%4]; }
  saveCfg(); Snd.move(); mdRender();
}
function mdConfirm(){ $('#modeOv').classList.remove('on'); Snd.ok(); flow.lang = CFG.lang; openSelect(mdMode); }
function mdClose(){ $('#modeOv').classList.remove('on'); Snd.select(); }

/* ═════════════ 練習模式 ═════════════ */
function openPractice(){
  const P = CFG.practice;
  if(!isOpen(P.hero)) P.hero = 'fox';
  const seg = (sel, key, conv=(v=>v)) => document.querySelectorAll(sel+' .seg-btn').forEach(b=>{
    b.classList.toggle('active', String(P[key]) === b.dataset.v);
    b.onclick = ()=>{ P[key] = conv(b.dataset.v); saveCfg(); Snd.select(); document.querySelectorAll(sel+' .seg-btn').forEach(x=>x.classList.toggle('active', x===b)); };
  });
  if(!P.lv) P.lv = 1;
  const lvLabels = ()=>{ document.querySelectorAll('#prLv .seg-btn').forEach((b,i)=>b.innerHTML = `<small>${i+1}</small>${['符號','單字','詞語','句子'][i]}`); $('#prLvDesc').textContent = lvDesc(P.lang, P.lv); };
  seg('#prLang','lang'); seg('#prLv','lv', v=>+v); seg('#prTime','time', v=>+v); seg('#prSpeed','speed'); if(!P.qd) P.qd = 'normal'; seg('#prQd','qd'); if(P.kbd!=='off') P.kbd = 'on'; seg('#prKbd','kbd');
  document.querySelectorAll('#prLang .seg-btn, #prLv .seg-btn').forEach(b=>b.addEventListener('click', lvLabels));
  lvLabels();
  show('practiceScreen');
}
function launchPractice(){
  const P = CFG.practice, me = charById(P.hero) || CHARS[0];
  flow.mode = 'practice'; flow.player = me.id;
  setupArena(me, me, P.stage && stageOpen(P.stage) ? P.stage : me.id, P.time ? `練習 ${P.time} 秒挑戰` : '自由練習', true);
  $('#battleScreen').classList.add('practice'); $('#battleScreen').classList.remove('story','nokbd');
  if(P.kbd==='off'){ $('#battleScreen').classList.add('nokbd'); layout(); }   // 練習模式可關閉提示鍵盤
  $('#n2').textContent = P.time ? `⏱ ${P.time} 秒` : '⏱ 0 秒';
  Music.manual = false; Music.context(userMusic() || (P.time ? 21 : 30));   // 練習模式：計時播第 21 首、自由練習播第 30 首
  M = new Match(me.id, me.id, {lang:P.lang, lv:P.lv||1, diff:P.speed, wordDiff:P.speed, level:0, practice:{time:P.time}});
  M.start();
  setTimeout(()=>$('#typeIn').focus(), 50);
}
function finishPractice(m, timeUp){
  const me = m.b[0], secs = Math.max(1,(performance.now()-m.t0)/1000);
  const acc = me.stat.keys ? Math.round(me.stat.keysOk / me.stat.keys * 100) : 100;
  const cpm = Math.round(me.stat.chars / secs * 60), P = CFG.practice;
  M = null;
  const key = `${P.lang}-${P.time}`, best = lsGet('tf_prbest', {});
  const isBest = me.stat.words > 0 && cpm > (best[key]||0);
  if(isBest){ best[key] = cpm; lsSet('tf_prbest', best); }
  $('#resultTitle').textContent = timeUp ? '時間到！練習結束' : '練習結束！';
  $('#resultSub').textContent = isBest ? `✨ 新的個人最佳：${cpm} 字/分！` : `個人最佳：${best[key]||0} 字/分　繼續加油！`;
  $('#resultImg').src = imgAct(me.char.id, 'win'); $('#resultImg').classList.add('win');
  const lang = {zh:'中文', en:'英文', mixed:'中英混打'}[P.lang];
  $('#resultPanel').innerHTML = [
    ['練習內容', `${lang}｜${lvName(P.lang, P.lv||1)}｜速度${SPD_NAME[P.speed]||'中'}｜${P.time ? P.time+' 秒' : '自由練習'}`], ['打掉的字', `${me.stat.words} 個`], ['打字速度', `${cpm} 字/分`],
    ['按鍵正確率', `${acc}%`], ['最高連擊', `${me.stat.maxChain} COMBO`], ['練習時間', `${Math.round(secs)} 秒`],
  ].map(([a,b])=>`<div class="stat-row"><span class="stat-l">${a}</span><span class="stat-v">${b}</span></div>`).join('');
  const weak = Object.entries(me.weak||{}).sort((a,b)=>b[1].n-a[1].n).slice(0,12);
  $('#resultWeak').innerHTML = weak.length ? `<h4>📝 需要加強的字（打錯過的）</h4>` + weak.map(([w,o])=>`<span class="wk">${esc(w)}${o.h?`<em>${esc(o.h)}</em>`:''}${o.n>1?` ×${o.n}`:''}</span>`).join('') : (me.stat.words ? '<h4 style="color:#9f9">👍 這次沒有打錯的字！</h4>' : '');
  $('#nextBtn').style.display = 'none';
  const rb = $('#retryBtn'); rb.disabled = false; rb.textContent = '再練一次';
  show('resultScreen'); Music.context(25);
}

/* ═════════════ 玩法說明 ═════════════ */
let howtoSeen = false;
function maybeHowTo(next){
  if(howtoSeen || flow.mode==='story' || flow.ch){ next(); return; }   // 故事、挑戰模式是限時打字，不用掉落方塊的說明
  howtoSeen = true; const ov = $('#howtoOv'); ov.classList.add('on');
  $('#howtoGo').onclick = ()=>{ ov.classList.remove('on'); next(); };
  setTimeout(()=>$('#howtoGo').focus(), 50);
}

/* ═════════════ 設定 ═════════════ */
function setupSettings(){
  const seg = (sel, key, conv=(v=>v), after) => document.querySelectorAll(sel+' .seg-btn').forEach(b=>{
    b.classList.toggle('active', String(CFG[key]) === b.dataset.v);
    b.onclick = ()=>{ CFG[key] = conv(b.dataset.v); saveCfg(); Snd.select();
      document.querySelectorAll(sel+' .seg-btn').forEach(x=>x.classList.toggle('active', x===b)); after && after(); };
  });
  const bool = v=>v==='true';
  seg('#hintCtrl','hint', bool);
  seg('#musicCtrl','music', bool, ()=>{ Music.apply(); if(CFG.music) Music.context(2); });
  const slider = (id, key, after) => { const sv = $(id), val = $(id+'Val'); sv.value = CFG[key]; val.textContent = CFG[key];
    sv.oninput = ()=>{ CFG[key] = +sv.value; val.textContent = sv.value; saveCfg(); after && after(); }; };
  slider('#sfxVol','sfx'); $('#sfxVol').onchange = ()=>Snd.ok();
  slider('#bgmVol','bgm', ()=>Music.apply());
  $('#bgmVol').onchange = ()=>{ if(CFG.music && !Music.playing()) Music.context(2); };
  $('#openJuke').onclick = openJuke;
  $('#loginBtn').onclick = e=>{ e.stopPropagation(); Snd.select(); (Cloud || Teacher || Dev) ? doLogout() : openLogin(); }; loginUI();
  $('#adminBtn').onclick = e=>{ e.stopPropagation(); Snd.select(); Dev ? openDev() : openAdmin(); };
  document.querySelectorAll('.acc-tab').forEach(b=>b.onclick = ()=>{ accTab(b.dataset.t); accMsg('', true); });
  $('#accGo').onclick = studentLogin; $('#accSGo').onclick = staffLogin; $('#accTGo').onclick = teacherLogin; $('#accDGo').onclick = devLogin; $('#accClose').onclick = ()=>$('#accOv').classList.remove('on');
  $('#gaSave').onclick = gaAdmSave; $('#gaPv').onclick = ()=>{ GACC.rule = $('#gaRule').value.trim(); const rn = $('#gaMode').value==='random' || ($('#gaMode').value==='auto' && !gaRule(GACC.rule, '301', 5)); gaOpen(rn ? gaRandom() : gaRule(GACC.rule, '301', 5) || GA_DEMO, null, !rn, rn); }; $('#gaRule').oninput = gaRuleEx;
  $('#admCreate').onclick = admCreate; $('#admImpGo').onclick = admImport; $('#admCsvTpl').onclick = admCsvTpl; $('#admCsvOut').onclick = admCsvOut;
  $('#admImpFile').onchange = e=>{ const f = e.target.files[0]; if(!f) return; const rd = new FileReader(); rd.onload = ()=>{ let t = rd.result; if(/\uFFFD/.test(t)){ const r2 = new FileReader(); r2.onload = ()=>{ $('#admImpTxt').value = r2.result; }; r2.readAsText(f, 'big5'); return; } $('#admImpTxt').value = t; admMsg('已讀入檔案，確認內容後按「批次匯入」', true); }; rd.readAsText(f, 'utf-8'); e.target.value = ''; }; $('#admTSet').onclick = admTeacherPw; $('#admClose').onclick = ()=>$('#admOv').classList.remove('on'); $('#admPrintAll').onclick = ()=>printCerts(admCertRows()); $('#admCertPv').onclick = ()=>certPreview(); $('#admCertTodo').onchange = admCertList; $('#admRankCls').onchange = admRankList; $('#admRankDelSel').onclick = admRankDelSel;
  document.querySelectorAll('.adm-tab').forEach(b=>b.onclick = ()=>{ document.querySelectorAll('.adm-tab').forEach(x=>x.classList.toggle('on', x===b)); document.querySelectorAll('.adm-sec').forEach(x=>x.style.display = x.dataset.sec===b.dataset.at ? '' : 'none'); admMsg('', true); });
  $('#admCertCls').onchange = admCertList; $('#admRankClear').onclick = admRankClear;
  $('#rankClose').onclick = ()=>$('#rankOv').classList.remove('on');
  /* 焦點不在視窗內時（例如按過難度分頁後），Esc／Enter／方向鍵也要有效 */
  document.addEventListener('keydown', e=>{
    const r = $('#rankOv');
    if(r.classList.contains('on') && !r.contains(e.target)){ e.preventDefault(); e.stopPropagation();
      if(e.key==='Escape'||e.key==='Enter') r.classList.remove('on');
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight') rankFlip(e.key==='ArrowRight' ? 1 : -1);   // ←→ 切換年級／總排名
      return; }
    ['accOv','admOv'].forEach(id=>{ const o = $('#'+id); if(o.classList.contains('on') && !o.contains(e.target) && e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); o.classList.remove('on'); } });
  }, true);
  $('#rankOv').addEventListener('keydown', e=>{ e.stopPropagation(); if(e.key==='Escape'||e.key==='Enter'){ e.preventDefault(); $('#rankOv').classList.remove('on'); } });
  ['accOv','admOv'].forEach(id=>$('#'+id).addEventListener('keydown', e=>{ e.stopPropagation(); if(e.key==='Escape') $('#'+id).classList.remove('on'); else if(e.key==='Enter' && id==='accOv'){ { const t = $('#accOv').dataset.tab; t==='teacher' ? teacherLogin() : t==='staff' ? staffLogin() : t==='dev' ? devLogin() : studentLogin(); } } }));
  $('#openSettings').onclick = e=>{ e.stopPropagation(); Snd.select(); show('settingsScreen'); };
  $('#openShop').onclick = e=>{ e.stopPropagation(); Snd.ok(); openShop(); }; $('#shopBack').onclick = ()=>show('menuScreen');
  $('#resetStory').onclick = ()=>{ progress = null; lionOpen = false; lsSet('tf_progress', null); lsSet('tf_lion', false); unlocked = START_CHARS.slice(); storyDone = []; trueDone = []; met = []; lsSet('tf_met', []); lsSet('tf_unlocked', unlocked); lsSet('tf_story_done', []); lsSet('tf_true', []); lsSet('tf_lights', false); $('#resetStory').textContent = '✓ 已重置'; setTimeout(()=>$('#resetStory').textContent='重置故事進度', 1500); };
}

/* ═════════════ 設定／練習設定畫面：方向鍵操作 ═════════════
   ↑↓ 選項目　←→ 切換選項、調音量、換角色、換按鈕　Enter 按下按鈕 */
const formIdx = {};
function formRows(scr){
  const rows = [...scr.querySelectorAll('.set-row')];
  const bottom = [...scr.querySelectorAll(':scope > .row, :scope > .btn-back')];
  return rows.concat(bottom);
}
function formButtons(row){
  if(row.classList.contains('btn-back')) return [row];
  return [...row.querySelectorAll('button.btn-sec, button.btn-primary, button.btn-back')].filter(b=>b.offsetParent!==null);
}
function formFocus(scr, i, scroll=true){
  const rows = formRows(scr); if(!rows.length) return;
  formIdx[scr.id] = i = (i + rows.length) % rows.length;
  rows.forEach((r,k)=>r.classList.toggle('kfocus', k===i));
  scr.querySelectorAll('.kf').forEach(b=>b.classList.remove('kf'));
  const bs = formButtons(rows[i]); const r = rows[i];
  if(bs.length){ const j = Math.min(r._bi||0, bs.length-1); bs[j].classList.add('kf'); }
  if(scroll) rows[i].scrollIntoView({block:'nearest'});
}
function formKey(scr, e){
  const rows = formRows(scr); if(!rows.length) return false;
  if(formIdx[scr.id] === undefined || !rows.some(r=>r.classList.contains('kfocus'))) formFocus(scr, formIdx[scr.id] ?? 0, false);
  const i = formIdx[scr.id], row = rows[i];
  if(e.key==='ArrowDown' || e.key==='ArrowUp'){ e.preventDefault(); formFocus(scr, i + (e.key==='ArrowDown'?1:-1)); Snd.move(); return true; }
  if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
    e.preventDefault(); const d = e.key==='ArrowRight' ? 1 : -1;
    const seg = [...row.querySelectorAll('.seg-btn')];
    if(seg.length){ const a = Math.max(0, seg.findIndex(b=>b.classList.contains('active'))); seg[Math.min(seg.length-1, Math.max(0, a+d))].click(); return true; }
    const rg = row.querySelector('input[type=range]');
    if(rg){ rg.value = Math.max(0, Math.min(100, +rg.value + d*5)); rg.dispatchEvent(new Event('input')); rg.dispatchEvent(new Event('change')); Snd.move(); return true; }
    const chars = [...row.querySelectorAll('.pr-chars > div:not(.lk)')];
    if(chars.length){ const a = Math.max(0, chars.findIndex(c=>c.classList.contains('on'))); const n = chars[Math.min(chars.length-1, Math.max(0, a+d))]; n.click(); n.scrollIntoView({block:'nearest'}); return true; }
    const bs = formButtons(row);
    if(bs.length > 1){ row._bi = Math.min(bs.length-1, Math.max(0, (row._bi||0) + d)); formFocus(scr, i, false); Snd.move(); return true; }
    return true;
  }
  if(e.key==='Enter' || e.key===' '){
    const bs = formButtons(row);
    if(bs.length){ e.preventDefault(); bs[Math.min(row._bi||0, bs.length-1)].click(); return true; }
    if(e.key===' '){ e.preventDefault(); return true; }
  }
  return false;
}

/* ═════════════ 角色商店：金幣解鎖故事中交手過的角色 ═════════════ */
function buildShop(){
  $('#shopCoins').textContent = coins.toLocaleString();
  const price = id => tPrice(id==='lion' ? LION_PRICE : SHOP_PRICE);
  const chars = CHARS.filter(c=>!START_CHARS.includes(c.id)).map(c=>{
    const own = isOpen(c.id), seen = met.includes(c.id), pr = price(c.id);
    const btn = own ? '<button disabled>✓ 已解鎖</button>' : seen ? `<button data-buy="${c.id}" ${coins<pr?'disabled':''}>💰 ${pr} 解鎖</button>` : '<button disabled>未上架</button>';
    const ds = own ? '可在所有模式使用' : seen ? (c.id==='lion' ? '真結局後上架' : '故事中遇見過') : (c.id==='lion' ? '打完真結局後上架' : '在故事中遇見後上架');
    return `<div class="shop-card ${own?'owned':''} ${!own&&!seen?'unmet':''}"><img src="${imgFace(c.id)}" alt=""><div class="nm">${own||seen ? c.name : '？？？'}</div><div class="ds">${ds}</div>${btn}</div>`;
  }).join('');
  const mPr = t => tPrice(t.price || MUSIC_PRICE), sPr = id => tPrice((window.DLC_PRICE && DLC_PRICE[id]) || STAGE_PRICE);   /* 擴充包商品可以自訂價格 */
  const songs = OST.filter(t=>!MUSIC_FREE.includes(t.n)).map(t=>{
    const own = musicOpen(t.n);
    return `<div class="shop-card music ${own?'owned':''}"><div class="mu-no">${t.dlc ? '📦 DLC' : '♪ ' + pad2(t.n)}</div><div class="nm">${t.name.replace(/_/g,' ')}</div><div class="ds">${t.use}</div>${own ? '<button disabled>✓ 已解鎖</button>' : `<button data-song="${t.n}" ${coins<mPr(t)?'disabled':''}>💰 ${mPr(t)} 解鎖</button>`}</div>`;
  }).join('');
  const stages = CHARS.filter(c=>!START_CHARS.includes(c.id)).map(c=>c.id).concat(dlcStageIds()).map(id=>{ const own = stageOpen(id), dl = !charById(id);
    return `<div class="shop-card stage ${own?'owned':''}"><img class="st-img" src="${imgStage(id)}" alt=""><div class="nm">${STAGE_NAME[id]||''}</div><div class="ds">${own ? '練習、挑戰模式可選用' : dl ? '📦 擴充包場地' : '解鎖角色也會一起得到'}</div>${own ? '<button disabled>✓ 已解鎖</button>' : `<button data-stage="${id}" ${coins<sPr(id)?'disabled':''}>💰 ${sPr(id)} 解鎖</button>`}</div>`; }).join('');
  $('#shopGrid').innerHTML = `<h3 class="shop-sec">🐾 角色</h3>${chars}<h3 class="shop-sec">🏟️ 場地（練習、挑戰模式可選用）</h3>${stages}<h3 class="shop-sec">🎵 音樂（解鎖後可在音樂鑑賞聆聽）</h3>${songs}`;
  document.querySelectorAll('[data-stage]').forEach(b=>b.onclick = ()=>{
    const id = b.dataset.stage; if(coins < sPr(id) || stageOpen(id)) return;
    coins -= sPr(id); lsSet('tf_coins', coins); stageOwned.push(id); lsSet('tf_stages', stageOwned); Snd.win(); toast(`🏟️ 已解鎖 ${STAGE_NAME[id]}`); buildShop();
  });
  document.querySelectorAll('[data-buy]').forEach(b=>b.onclick = ()=>{
    const id = b.dataset.buy, pr = price(id); if(coins < pr || isOpen(id)) return;
    coins -= pr; lsSet('tf_coins', coins);
    if(id==='lion'){ lionOpen = true; lsSet('tf_lion', true); toast('👑 金鬃獅王加入了！'); }
    else { unlocked.push(id); lsSet('tf_unlocked', unlocked); toast(`🔓 ${charById(id).name} 加入了！`);
      if(allOpen() && !lsGet('tf_lights', false)){ lsSet('tf_lights', true); setTimeout(()=>toast('✨ 十二道光！隱藏章・雲上王座已開啟'), 1800); } }
    Snd.win(); buildShop();
  });
  document.querySelectorAll('[data-song]').forEach(b=>b.onclick = ()=>{
    const n = +b.dataset.song, t = OST.find(x=>x.n===n); if(!t || coins < mPr(t) || musicOpen(n)) return;
    coins -= mPr(t); lsSet('tf_coins', coins); musicOwned.push(n); lsSet('tf_music', musicOwned); Snd.win(); toast(`🎵 已解鎖 ${t.dlc ? t.name : pad2(n)}`); buildShop();
  });
}
function openShop(){ show('shopScreen'); buildShop(); }

/* ═════════════ 音樂鑑賞（聆聽 BGM、匯入配樂） ═════════════ */
let jkSel = 0;
function openJuke(){ Music.manual = true; Music.stop(); show('jukeScreen'); buildJuke(); clearInterval(jkTick); jkTick = setInterval(()=>{ if(cur==='jukeScreen') jpTime(); }, 250); }
function closeJuke(){ clearInterval(jkTick); Music.manual = false; Music.stop(); show('settingsScreen'); Music.context(2); }
function buildJuke(){
  $('#jkList').innerHTML = OST.map((t,i)=>!musicOpen(t.n) ? `<div class="jk-row locked ${i===jkSel?'sel':''}" data-i="${i}"><b class="jk-no">${pad2(t.n)}</b><div class="jk-name">🔒 ？？？<small>到遊戲商店用 ${MUSIC_PRICE} 金幣解鎖</small></div></div>` : `<div class="jk-row ${i===jkSel?'sel':''} ${Music.cur===t.n && Music.playing()?'on':''}" data-i="${i}">
    <b class="jk-no">${pad2(t.n)}</b>
    <div class="jk-name">${t.name}<small>${t.use}｜${t.bpm} BPM</small></div>
    <span class="jk-src ${Music.hasFile(t.n)||BGM_BUILTIN[t.n]?'file':''}">${Music.hasFile(t.n) ? '🎵 '+esc(Music.files[t.n].name) : BGM_BUILTIN[t.n] ? '🎵 正式配樂' : '內建試聽版'}</span>
    <button class="jk-btn jk-play">${Music.cur===t.n && Music.playing() ? '暫停' : '▶ 播放'}</button>
  </div>`).join('');
  $('#jkList').querySelectorAll('.jk-row').forEach(row=>{
    const i = +row.dataset.i, t = OST[i];
    row.onclick = e=>{ if(e.target.closest('label,.jk-del')) return; jkSel = i; if(!musicOpen(t.n)){ Snd.typo(); toast('🔒 到遊戲商店用金幣解鎖這首音樂'); return; } jukeToggle(t.n); };
  });
  const t = OST.find(x=>x.n===Music.cur);
  jpRender();
  $('#jkNow').textContent = t && Music.playing() ? `♪ 播放中：${pad2(t.n)}_${t.name}（${Music.hasFile(t.n)?'匯入的音樂':BGM_BUILTIN[t.n]?'正式配樂':'內建試聽版'}）` : '選一首曲子來聽聽看';
}
function jukeToggle(n){
  if(Music.cur===n && Music.el){ if(Music.el.paused) Music.el.play().catch(()=>{}); else Music.el.pause(); buildJuke(); return; }   /* 真正的暫停／繼續 */
  if(Music.cur===n && Music.playing()){ Music.stop(); buildJuke(); return; }
  jukePlay(n);
}
/* 音樂播放器：封面、進度條、上一首／下一首、單曲重複、隨機播放、音量 */
let jkRepeat = true, jkShuffle = false, jkTick = null;
const jkOpen = () => OST.filter(t=>musicOpen(t.n));
const fmtT = s => isFinite(s) && s > 0 ? `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}` : '0:00';
function jukePlay(n){ Snd.init(); Music.play(n, {loop:true}); jkHook(); jkSel = Math.max(0, OST.findIndex(t=>t.n===n)); buildJuke(); document.querySelector('.jk-row.sel')?.scrollIntoView({block:'nearest'}); }
function jkHook(){ const el = Music.el; if(!el) return; el.loop = jkRepeat; el.onended = ()=>{ if(cur==='jukeScreen') jukeStep(1); else { Music.cur = 0; Music.changed(); } }; }
function jukeStep(d){
  const L = jkOpen(); if(!L.length) return; const ref = Music.cur || (OST[jkSel]||{}).n; let i = L.findIndex(t=>t.n===ref);
  if(jkShuffle && L.length > 1){ let j; do { j = Math.floor(Math.random()*L.length); } while(j===i); i = j; } else i = (i + d + L.length) % L.length;
  Snd.cursor(); jukePlay(L[i].n);
}
function jpTime(){ const el = Music.el, d = el && el.duration, c = el ? el.currentTime : 0;
  $('#jpCurT').textContent = fmtT(c); $('#jpDur').textContent = el ? fmtT(d) : (Music.timer ? '試聽' : '0:00'); $('#jpFill').style.width = el && d ? (c/d*100) + '%' : (Music.timer ? '100%' : '0'); }
function jpRender(){
  if(!$('#jpTitle')) return;
  const n = Music.cur || (OST[jkSel]||{}).n, t = OST.find(x=>x.n===n), open = t && musicOpen(t.n), on = Music.playing(), ch = CHARS[((n||1)-1) % CHARS.length];
  $('#jpCover').src = imgStage(ch.id); $('#jpCoverBox').classList.toggle('spin', on);
  $('#jpTitle').textContent = !t ? '選一首曲子來聽聽看' : open ? `${pad2(t.n)}　${t.name}` : `${pad2(t.n)}　🔒 ？？？`;
  $('#jpSub').textContent = !t ? '' : open ? `${t.use}｜${t.bpm} BPM｜${Music.hasFile(t.n)?'匯入的音樂':BGM_BUILTIN[t.n]?'正式配樂':'內建試聽版'}` : `到遊戲商店用 ${MUSIC_PRICE} 金幣解鎖`;
  $('#jpPlay').textContent = on ? '❚❚' : '▶';
  $('#jpRep').classList.toggle('off', !jkRepeat); $('#jpShuf').classList.toggle('off', !jkShuffle);
  $('#jpVol').value = CFG.bgm; $('#jpVolN').textContent = CFG.bgm;
  $('#jpCount').textContent = `已解鎖 ${jkOpen().length}／${OST.length} 首`;
  jpTime();
}
function jpInit(){
  if(!$('#jpPlay')) return;
  $('#jpPlay').onclick = ()=>{ const t = Music.cur ? OST.find(x=>x.n===Music.cur) : OST[jkSel]; if(t && musicOpen(t.n)) jukeToggle(t.n); else { const L = jkOpen(); if(L.length) jukePlay(L[0].n); } };
  $('#jpPrev').onclick = ()=>jukeStep(-1); $('#jpNext').onclick = ()=>jukeStep(1);
  $('#jpRep').onclick = ()=>{ jkRepeat = !jkRepeat; if(Music.el) Music.el.loop = jkRepeat; Snd.cursor(); jpRender(); toast(jkRepeat ? '🔂 單曲重複' : '▶ 播完自動下一首'); };
  $('#jpShuf').onclick = ()=>{ jkShuffle = !jkShuffle; Snd.cursor(); jpRender(); toast(jkShuffle ? '🔀 隨機播放：開' : '🔀 隨機播放：關'); };
  $('#jpVol').oninput = e=>{ CFG.bgm = +e.target.value; saveCfg(); if(Music.el) Music.el.volume = CFG.bgm/100; const b = $('#bgmVol'); if(b) b.value = CFG.bgm; $('#jpVolN').textContent = CFG.bgm; };
  $('#jpProg').onclick = e=>{ const el = Music.el; if(!el || !el.duration) return; const r = e.currentTarget.getBoundingClientRect(); el.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)) * el.duration; jpTime(); };
}
function importTrack(n, f){
  Music.files[n] = {blob:f, name:f.name};
  idbSet('bgm_'+n, {blob:f, name:f.name}).catch(()=>toast('⚠️ 這個瀏覽器無法記住音樂，下次需要重新匯入'));
  if(Music.cur===n && Music.playing()) Music.play(n, {loop:true});
  buildJuke(); toast(`✅ 已匯入 ${pad2(n)}：${f.name}`);
}
function importBatch(files){
  let ok = 0, miss = [];
  [...files].forEach(f=>{ const m = f.name.match(/^\s*(\d{1,2})/), n = m ? +m[1] : 0;
    if(OST.find(t=>t.n===n)){ importTrack(n, f); ok++; } else miss.push(f.name); });
  buildJuke();
  toast(`已匯入 ${ok} 首` + (miss.length ? `；${miss.length} 個檔名開頭沒有曲目編號，請改用單首「匯入」` : ''));
}
Music.onchange = ()=>{ if(cur==='jukeScreen') buildJuke(); };

/* ═════════════ 網路對戰：4 位數房號（學校伺服器配對）＋WebRTC 點對點；連不上時改由伺服器轉送；沒有伺服器時可手動交換邀請碼 ═════════════ */
const Net = {pc:null, ch:null, role:null, open:false, started:false, code:'', relay:false, rx:0, out:[], timers:[], lastRx:0, gen:0};
const NET_HP = 20, netDmg = lv => [1,1,2,3][(lv||1)-1] || 1;   // 打倒對方：血量 20；對方每打對一題扣血（字越長扣越多），自己打錯扣 1
function netSend(o){ if(Net.ch && Net.ch.readyState==='open') Net.ch.send(JSON.stringify(o)); else if(Net.relay && Net.code){ Net.out.push(o); netFlush(); } }
function netStatus(t){ $('#onStatus').textContent = t; }
const roomApi = (a, q, body) => fetch(`api.php?op=room&a=${a}&${q||''}`, body===undefined ? {cache:'no-store'} : {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}).then(r=>r.json());
const netSide = () => Net.role==='host' ? 0 : 1;
function netTimer(fn, ms, every){ const g = Net.gen, f = ()=>{ if(g===Net.gen) fn(); }; Net.timers.push(every ? setInterval(f, ms) : setTimeout(f, ms)); }
function netClose(){
  if(Net.code && Net.role==='host') roomApi('close', 'code='+Net.code).catch(()=>{});
  Net.gen++; Net.timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); Net.timers = [];
  Net.open = false; Net.started = false; Net.role = null; Net.code = ''; Net.relay = false; Net.rx = 0; Net.out = []; Net.flushing = false;
  try{ if(Net.ch){ Net.ch.onclose = null; Net.ch.close(); } }catch(e){}
  try{ if(Net.pc){ Net.pc.onconnectionstatechange = null; Net.pc.close(); } }catch(e){}
  Net.ch = null; Net.pc = null;
}
const NET_RULE = {hp:'打倒對方（血量制）', score:'限時比分數'};
async function openLobby(){
  netClose();
  ['#offerOut','#answerIn','#offerIn','#answerOut','#roomIn'].forEach(s=>$(s).value='');
  $('#roomCode').textContent = '- - - -'; $('#roomCode').classList.remove('on');
  $('#lobbyHero').textContent = `${charById(flow.player).name}，準備迎戰！`;
  $('#onRuleTxt').textContent = `${NET_RULE[CFG.netRule||'hp']}｜${LANG_NAME[CFG.lang]}｜${CFG.chTime||60} 秒`;
  netStatus('一位同學按「開房間」，把房號告訴另一位同學輸入。');
  show('onlineScreen');
  await getDB().catch(()=>{});
  $('#onRoom').classList.toggle('off', !NASROOM); $('#onManual').open = !NASROOM;
  if(!NASROOM) netStatus(window.RTCPeerConnection ? '⚠️ 這個版本沒有連到學校伺服器，不能用房號。請用下方「邀請碼」方式連線。' : '⚠️ 這個瀏覽器不支援連線對戰，請改用 Chrome 或 Edge 開啟。');
}
function netPeer(role){
  netClose();
  if(!window.RTCPeerConnection) throw new Error('這個瀏覽器（或網頁環境）不支援點對點連線，請改用單機版並以 Chrome 或 Edge 開啟。');
  Net.role = role;
  const pc = Net.pc = new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pc.onconnectionstatechange = ()=>{
    const s = pc.connectionState;
    if(s==='connected') netStatus('✅ 連線成功！準備開始對戰…');
    if((s==='failed' || s==='disconnected') && !Net.relay) netLost();
  };
  pc.ondatachannel = e=>netChannel(e.channel);
  return pc;
}
function netOpened(){ if(Net.open) return; Net.open = true; Net.lastRx = performance.now(); netStatus('✅ 同學已連線，正在準備對戰…'); netSend({t:'hello', ch:flow.player}); }
function netChannel(ch){
  Net.ch = ch;
  ch.onopen = ()=>{ if(Net.relay) netSend({t:'hello', ch:flow.player}); else netOpened(); };
  ch.onmessage = e=>{ try{ netMsg(JSON.parse(e.data)); }catch(err){ console.error(err); } };
  ch.onclose = ()=>{ if(!Net.relay) netLost(); };
}
/* 點對點連不上（學校網路常會擋）：改由學校伺服器轉送訊息 */
function netRelay(){
  if(Net.relay || !Net.code) return;
  Net.relay = true; Net.lastRx = performance.now();
  const side = netSide(); let busy = false;
  netTimer(async ()=>{
    if(busy) return; busy = true;
    try{ const r = await roomApi('rx', `code=${Net.code}&side=${side}&after=${Net.rx}`);
      if(r.error){ if(Net.open) netLost(); return; }
      (r.m||[]).forEach(([n, m])=>{ if(n > Net.rx){ Net.rx = n; Net.lastRx = performance.now(); try{ netMsg(m); }catch(e){ console.error(e); } } });
    }catch(e){} finally{ busy = false; }
    if(Net.open && performance.now() - Net.lastRx > 12000) netLost();
  }, 350, true);
  netTimer(()=>{ if(Net.open && !(Net.ch && Net.ch.readyState==='open')) netSend({t:'hb'}); }, 2500, true);
  netOpened();
}
function netFlush(){
  if(Net.flushing) return; Net.flushing = true;
  setTimeout(async ()=>{
    const m = Net.out.splice(0, 40), code = Net.code, side = netSide();
    try{ if(m.length && code) await roomApi('tx', `code=${code}&side=${side}`, {m}); }catch(e){}
    Net.flushing = false; if(Net.out.length) netFlush();
  }, 60);
}
function netLost(){
  const wasOpen = Net.open; Net.open = false;
  if(M && M.net && !M.over){
    M.over = true; M.running = false; M = null;
    $('#lostOv').classList.add('on'); ovFocus($('#lostOv'), 0);
  } else if(cur==='onlineScreen' && wasOpen) netStatus('⚠️ 連線中斷，請重新開房間。');
  if(cur==='resultScreen' && flow.mode==='online'){ $('#retryBtn').disabled = true; $('#retryBtn').textContent = '對手已離線'; }
}
addEventListener('pagehide', ()=>{ netSend({t:'bye'}); if(Net.code && Net.role==='host') navigator.sendBeacon && navigator.sendBeacon(`api.php?op=room&a=close&code=${Net.code}`); });
const encSig = d => btoa(JSON.stringify({v:1, type:d.type, sdp:d.sdp}));
function decSig(v, type){
  let d; try{ d = JSON.parse(atob(v.trim())); }catch(e){ d = null; }
  if(!d || d.v!==1 || d.type!==type || typeof d.sdp!=='string') throw new Error(`代碼格式不正確，請貼上完整的${type==='offer'?'邀請碼':'回覆碼'}。`);
  return {type:d.type, sdp:d.sdp};
}
function waitIce(pc, ms){
  return new Promise(ok=>{
    if(pc.iceGatheringState==='complete') return ok();
    const t = setTimeout(ok, ms || 8000);
    pc.addEventListener('icegatheringstatechange', ()=>{ if(pc.iceGatheringState==='complete'){ clearTimeout(t); ok(); } });
  });
}
const netInfo = () => ({ch:flow.player, rule:CFG.netRule||'hp', lang:CFG.lang, time:CFG.chTime||60});
/* 房主：開房間 → 等同學輸入房號 */
async function netRoomNew(){
  const btn = $('#roomNew'); if(btn.disabled) return; btn.disabled = true;
  try{
    netClose(); await getDB().catch(()=>{});
    if(!NASROOM) throw new Error('沒有連到學校伺服器，請用下方「邀請碼」方式連線。');
    netStatus('正在開房間，請稍候…');
    let offer = '';
    if(window.RTCPeerConnection){ try{ const pc = netPeer('host'); netChannel(pc.createDataChannel('typefight')); await pc.setLocalDescription(await pc.createOffer()); await waitIce(pc, 2500); if(pc.localDescription.sdp.includes('a=candidate')) offer = encSig(pc.localDescription); }catch(e){ offer = ''; } }
    Net.role = 'host';
    const r = await roomApi('new', '', {offer, info:netInfo()});
    if(!r.code) throw new Error(r.error || '開房間失敗，請再試一次');
    Net.code = r.code; $('#roomCode').textContent = r.code; $('#roomCode').classList.add('on'); Snd.ok();
    netStatus(`🏠 房號 ${r.code}：請同學在「加入同學的房間」輸入這 4 個數字，等待加入中…`);
    let done = false;
    netTimer(async ()=>{
      if(done || cur!=='onlineScreen') return;
      try{ const g = await roomApi('get', 'code='+Net.code); if(!g.joined || done) return; done = true;
        Net.peerChar = g.ginfo && charById(g.ginfo.ch) ? g.ginfo.ch : 'cat';
        netStatus(`🙋 ${charById(Net.peerChar).name} 加入了！正在連線…`);
        if(g.answer && Net.pc){ try{ await Net.pc.setRemoteDescription(decSig(g.answer, 'answer')); netTimer(()=>{ if(!Net.open) netRelay(); }, 6000); }catch(e){ netRelay(); } }
        else netRelay();
      }catch(e){}
    }, 1000, true);
  }catch(e){ netStatus('⚠️ '+e.message); }
  finally{ btn.disabled = false; }
}
/* 加入：輸入房號 */
async function netRoomJoin(){
  const code = $('#roomIn').value.replace(/\D/g,''), btn = $('#roomJoin');
  if(code.length!==4){ netStatus('⚠️ 房號是 4 個數字，請再確認一次。'); $('#roomIn').focus(); return; }
  if(btn.disabled) return; btn.disabled = true;
  try{
    netClose(); await getDB().catch(()=>{});
    if(!NASROOM) throw new Error('沒有連到學校伺服器，請用下方「邀請碼」方式連線。');
    netStatus('正在尋找房間…');
    const r = await roomApi('get', 'code='+code);
    if(r.error) throw new Error(r.error);
    if(r.joined) throw new Error('這個房間已經有同學加入了');
    let answer = '';
    if(r.offer && window.RTCPeerConnection){ try{ const pc = netPeer('guest'); await pc.setRemoteDescription(decSig(r.offer, 'offer')); await pc.setLocalDescription(await pc.createAnswer()); await waitIce(pc, 2500); if(pc.localDescription.sdp.includes('a=candidate')) answer = encSig(pc.localDescription); }catch(e){ answer = ''; } }
    Net.role = 'guest'; Net.code = code;
    const j = await roomApi('join', 'code='+code, {answer, info:netInfo()});
    if(j.error) throw new Error(j.error);
    const hi = r.info || {};
    netStatus(`✅ 已加入房間 ${code}（${NET_RULE[hi.rule]||NET_RULE.hp}），正在連線…`); Snd.ok();
    netTimer(()=>{ if(!Net.open) netRelay(); }, answer ? 6000 : 10);
  }catch(e){ Net.code = ''; netStatus('⚠️ '+e.message); }
  finally{ btn.disabled = false; }
}
async function netCreate(){
  try{
    const pc = netPeer('host'); netChannel(pc.createDataChannel('typefight'));
    netStatus('正在建立邀請碼，請稍候…');
    await pc.setLocalDescription(await pc.createOffer()); await waitIce(pc);
    if(!pc.localDescription.sdp.includes('a=candidate')) throw new Error('沒有取得連線位址。這個網頁環境可能封鎖點對點連線，請改用單機版。');
    $('#offerOut').value = encSig(pc.localDescription);
    netStatus('📨 邀請碼已產生：請複製給朋友，再把朋友的回覆碼貼回來。');
  }catch(e){ netStatus('⚠️ '+e.message); }
}
async function netJoin(){
  try{
    const offer = decSig($('#offerIn').value, 'offer'), pc = netPeer('guest');
    netStatus('正在產生回覆碼…');
    await pc.setRemoteDescription(offer); await pc.setLocalDescription(await pc.createAnswer()); await waitIce(pc);
    if(!pc.localDescription.sdp.includes('a=candidate')) throw new Error('沒有取得連線位址。這個網頁環境可能封鎖點對點連線，請改用單機版。');
    $('#answerOut').value = encSig(pc.localDescription);
    netStatus('📨 回覆碼已產生：請複製給房主，並保持這個畫面開著。');
  }catch(e){ netStatus('⚠️ '+e.message); }
}
async function netAccept(){
  try{
    if(Net.role!=='host' || !Net.pc) throw new Error('請先按「建立邀請碼」。');
    await Net.pc.setRemoteDescription(decSig($('#answerIn').value, 'answer'));
    netStatus('正在連接朋友…');
    setTimeout(()=>{ if(!Net.open && cur==='onlineScreen') netStatus('⚠️ 尚未連上。學校網路可能阻擋點對點連線，可試試同一個 Wi-Fi，或重新建立邀請碼。'); }, 15000);
  }catch(e){ netStatus('⚠️ '+e.message); }
}
function netStartRound(){
  const st = {t:'start', seed:rand(1e9), lang:flow.lang, lv:CFG.lv, diff:CFG.diff, qd:CFG.qd, rule:CFG.netRule||'hp', time:CFG.chTime||60, host:flow.player, guest:Net.peerChar};
  netSend(st); netLaunch(st);
}
function netLaunch(st){
  const me = Net.role==='host' ? st.host : st.guest, op = Net.role==='host' ? st.guest : st.host;
  const p1 = charById(me), p2 = charById(op), score = st.rule==='score', lv = Math.max(1, Math.min(4, st.lv|0 || 2));
  flow.mode = 'online'; flow.ch = false; flow.lang = ['zh','en','mixed'].includes(st.lang) ? st.lang : 'zh';
  $('#lostOv').classList.remove('on');
  setupArena(p1, p2, Net.role==='host' ? me : op, `網路對戰｜${score ? '限時比分數' : '打倒對方'}｜${lvName(flow.lang, lv)}`, true);
  $('#battleScreen').classList.add('story'); $('#battleScreen').classList.remove('chal'); $('#battleScreen').classList.toggle('nokbd', st.qd!=='easy'); layout();   // 和故事模式一樣：難度「簡單」才顯示指導鍵盤
  M = new Match(me, op, {lang:flow.lang, lv, diff:st.diff, wordDiff:st.diff, qd:st.qd, level:0, net:true, seed:st.seed, practice:{time:Math.max(30, Math.min(120, st.time|0 || 60)), goal:1e9, chal:score, net:score ? 'score' : 'hp'}});
  M.hp = NET_HP; M.opp = {w:0, sc:0, hp:NET_HP};
  M.start(); Net.started = true;
  setTimeout(()=>$('#typeIn').focus(), 50);
}
/* 對戰中每 0.4 秒互傳自己的成績；血量由各自計算（自己打錯 −1、對方打對 −扣血量） */
function netState(m, s){
  const o = m.opp, dw = Math.max(0, (s.w|0) - o.w);
  if(dw && !m.over){ m.attackFx(1, dw * (m.practice.chal ? 100 : netDmg(m.lv)), false); if(!m.practice.chal){ m.hp -= dw * netDmg(m.lv); m.pose(0, 'hurt', 400, true); } }
  o.w = s.w|0; o.sc = s.sc|0; o.hp = typeof s.hp==='number' ? s.hp : o.hp;
  m.b[1].score = o.sc; m.b[1].typed = String(s.tx||'').slice(0, 40);
}
function netTick(m){
  const me = m.b[0], el = performance.now() - m.t0;
  m.stT = (m.stT||0) + 1; if(performance.now() - (m.stLast||0) > 400){ m.stLast = performance.now(); netSend({t:'st', w:me.stat.words, sc:me.score, hp:m.hp, tx:$('#typeIn').value.slice(0, 40)}); }
  if(!m.practice.chal && m.hp <= 0){ netSend({t:'st', w:me.stat.words, sc:me.score, hp:m.hp}); netSend({t:'ko'}); netEnd(m, 'lose', 'K.O.'); return; }
  if(el >= m.practice.time*1000){ m.running = false; m.myFin = {w:me.stat.words, sc:me.score, hp:m.hp}; netSend(Object.assign({t:'fin'}, m.myFin)); netTimer(()=>netDecide(m), 4000); netDecide(m); }
}
function netDecide(m){
  if(m.over || M!==m || !m.myFin) return;
  const a = m.myFin, b = m.oppFin || m.opp, sc = m.practice.chal;
  const d = sc ? a.sc - b.sc || a.w - b.w : a.hp - b.hp || a.w - b.w;
  netEnd(m, d > 0 ? 'win' : d < 0 ? 'lose' : 'draw', 'TIME UP');
}
function netEnd(m, res, why){
  if(m.over) return;
  m.over = true; m.running = false; m.netRes = res;
  const win = res==='win';
  win ? Snd.win() : Snd.lose(); Music.context(win ? 23 : 24);
  m.pose(0, win ? 'win' : res==='lose' ? 'lose' : 'idle', 0); m.pose(1, win ? 'lose' : res==='lose' ? 'win' : 'idle', 0);
  const k1 = $('#ko1'), k2 = $('#ko2');
  k1.textContent = res==='draw' ? 'DRAW' : win ? 'WIN!' : why==='K.O.' ? 'K.O.' : 'LOSE'; k1.className = 'ko ' + (win||res==='draw' ? 'win' : 'lose') + ' on';
  k2.textContent = res==='draw' ? 'DRAW' : win ? 'LOSE' : 'WIN!'; k2.className = 'ko ' + (win ? 'lose' : 'win') + ' on';
  setTimeout(()=>{ if(M===m) finishMatch(win, m); }, 2200);
}
function netMsg(m){
  if(!m || typeof m!=='object') return;
  if(m.t==='hb') return;
  if(m.t==='hello'){
    Net.peerChar = charById(m.ch) ? m.ch : 'cat';
    if(!Net.open && Net.relay) netOpened();
    if(Net.role==='host' && !Net.started) netStartRound();
    return;
  }
  if(m.t==='start' && Net.role==='guest'){ if(charById(m.host) && charById(m.guest)) netLaunch(m); return; }
  if(m.t==='bye'){ netLost(); netClose(); return; }
  if(!M || !M.net) return;
  if(M.practice){
    if(m.t==='st') netState(M, m);
    else if(m.t==='ko' && !M.over) netEnd(M, 'win', 'K.O.');
    else if(m.t==='fin'){ netState(M, m); M.oppFin = {w:m.w|0, sc:m.sc|0, hp:+m.hp||0}; netDecide(M); }
    else if(m.t==='pose' && POSES.includes(m.p)) M.pose(1, m.p, m.ms, true);
    else if(m.t==='ban') M.banner(M.b[1], String(m.txt).slice(0,20), m.color, true);
    return;
  }
  if(m.t==='snap') applySnap(M.b[1], m.s);
  else if(m.t==='atk'){ M.b[0].pending += Math.max(0, Math.min(60, m.n|0)); M.attackFx(1, m.n|0, !!m.sp); }
  else if(m.t==='pose' && POSES.includes(m.p)) M.pose(1, m.p, m.ms, true);
  else if(m.t==='ban') M.banner(M.b[1], String(m.txt).slice(0,20), m.color, true);
  else if(m.t==='lose') M.lose(M.b[1], true);
}
async function copyField(sel){
  const el = $(sel); if(!el.value){ toast('請先產生代碼'); return; }
  try{ await navigator.clipboard.writeText(el.value); toast('✅ 已複製，請傳給對方'); }
  catch(e){ el.select(); toast('請按 Ctrl＋C 複製'); }
}

/* ═════════════ 導覽與按鍵 ═════════════ */
function setupNav(){
  const go = m => { Snd.select();
    if(m==='story'){ flow.ch = false; openModeSetup('story'); }
    else if(m==='arcade'){ flow.ch = false; openModeSetup('arcade'); }
    else if(m==='challenge'){ if(window.openChMenu) openChMenu(); else { flow.ch = true; openModeSetup('arcade'); } }
    else if(m==='practice'){ flow.ch = false; openPractice(); }
    else if(m==='online'){ flow.ch = false; openModeSetup('online'); }
    else if(m==='settings') show('settingsScreen');
    else if(m==='shop') openShop();
    else if(m==='rank') openRank();
    else if(m==='diag' && window.openDiag) openDiag();   // 打字診斷（diag.js）
  };
  let entering = false;
  const enterMenu = ()=>{
    // 開場音樂被瀏覽器擋住時：第一次按鍵／點擊先開始播開場音樂，再按一次才進選單
    if(cur==='titleScreen' && Music.blocked && Music.el && CFG.music){
      Snd.init(); Music.blocked = false; soundHint(false); Music.el.play().catch(()=>{}); return;
    }
    if(entering) return; entering = true;
    Snd.init(); Snd.ok();
    const p = $('#pressBlink'); p.classList.add('go');
    setTimeout(()=>{ p.classList.remove('go'); entering = false; show('menuScreen'); }, CFG.reduced ? 0 : 560);
  };
  $('#titleScreen').onclick = enterMenu;
  document.querySelectorAll('.mbtn').forEach((el,i)=>{
    el.onclick = ()=>{ menuIdx = i; hlMenu(); go(el.dataset.m); };
    el.onmouseenter = ()=>{ if(menuIdx!==i){ menuIdx = i; hlMenu(); Snd.move(); } };
  });
  document.querySelectorAll('[data-back]').forEach(b=>b.onclick = ()=>{ Snd.select(); show(b.dataset.back); });
  document.querySelectorAll('.mode-btn').forEach(b=>b.onclick = ()=>{ setLang(b.dataset.mode); Snd.select(); });
  $('#selBack').onclick = ()=>{ if(flow.mode==='practice'){ openPractice(); return; } show('menuScreen'); openModeSetup(flow.mode); };
  $('#chStPrev').onclick = ()=>selStageMove(-1); $('#chStNext').onclick = ()=>selStageMove(1); $('#stGo').onclick = stageGo; $('#stMuL').onclick = ()=>stMuMove(-1); $('#stMuR').onclick = ()=>stMuMove(1); $('#stBack').onclick = stageBack;
  $('#fightBtn').onclick = startFromSelect;
  $('#chapGo').onclick = chapterGo;
  jpInit(); $('#jkBack').onclick = closeJuke; $('#jkStop').onclick = ()=>{ Music.stop(); };

  $('#mdGo').onclick = mdConfirm; $('#mdBack').onclick = mdClose;
  document.querySelectorAll('#mdLang .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.lang = b.dataset.v; mdRow = 0; saveCfg(); Snd.select(); mdRender(); });
  document.querySelectorAll('#mdLv .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.lv = +b.dataset.v; mdRow = 1; saveCfg(); Snd.select(); mdRender(); });
  document.querySelectorAll('#mdDiff .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.diff = b.dataset.v; mdRow = 2; saveCfg(); Snd.select(); mdRender(); });
  document.querySelectorAll('#mdQd .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.qd = b.dataset.v; mdRow = 3; saveCfg(); Snd.select(); mdRender(); });
  document.querySelectorAll('#mdZy .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.zy = b.dataset.v==='1'; mdRow = 4; saveCfg(); Snd.select(); mdRender(); });
  document.querySelectorAll('#mdStage .seg-btn').forEach(b=>b.onclick = ()=>{ mdRow = 6; mdShift(+b.dataset.d); });
  document.querySelectorAll('#mdMusic .seg-btn').forEach(b=>b.onclick = ()=>{ mdRow = 7; mdShift(+b.dataset.d); });
  document.querySelectorAll('#mdRule .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.netRule = b.dataset.v; mdRow = 8; saveCfg(); Snd.select(); mdRender(); });
  $('#roomNew').onclick = netRoomNew; $('#roomJoin').onclick = netRoomJoin; $('#roomIn').onkeydown = e=>{ if(e.key==='Enter'){ e.preventDefault(); netRoomJoin(); } };
  document.querySelectorAll('#mdTime .seg-btn').forEach(b=>b.onclick = ()=>{ CFG.chTime = +b.dataset.v; mdRow = 5; saveCfg(); Snd.select(); mdRender(); });
  $('#prGo').onclick = ()=>{ Snd.ok(); openSelect('practice'); };   // 練習模式：設定好再到選角畫面選角色和場地
  $('#pauseEnd').onclick = ()=>{ $('#pauseOv').classList.remove('on'); if(M && M.practice){ const m = M; m.over = true; finishPractice(m, false); } };
  $('#chapBack').onclick = ()=>openSelect(flow.mode);
  $('#nextBtn').onclick = ()=>{ clearInterval(contTimer); const go = ()=>{ flow.idx++; flow.mode==='arcade' ? showVS() : showChapter(); }; if(!gaCheck(go)) go(); };   // 連續闖關達標：先跳出突襲任務
  $('#retryBtn').onclick = ()=>{
    if(flow.mode==='practice'){ launchPractice(); return; }
    if(flow.mode==='online'){ if(Net.role==='host' && Net.open) netStartRound(); return; }
    clearInterval(contTimer);
    if(flow.mode==='arcade'){
      if(flow.over || $('#retryBtn').textContent==='再玩一次街機'){ flow.over = false; openSelect('arcade'); return; }
      flow.credits--; showVS(); return;                 // 接關：從同一戰重新開始，總分保留
    }
    if($('#retryBtn').textContent==='重新出發') openSelect(flow.mode); else showChapter();
  };
  $('#resMenu').onclick = ()=>{ if($('#resMenu').dataset.over==='1'){ $('#resMenu').dataset.over = ''; storyGameOver(); return; } clearInterval(contTimer); if(flow.mode==='arcade' && !flow.over && $('#resultTitle').textContent==='CONTINUE?') arcadeGameOver(); if(flow.mode==='online') netClose(); show('menuScreen'); };
  $('#vsScreen').onclick = vsGo;
  $('#pauseResume').onclick = togglePause;
  $('#pauseQuit').onclick = ()=>{ $('#pauseOv').classList.remove('on'); const net = M && M.net; M = null; if(net) netClose(); show('menuScreen'); };
  $('#pauseHelp').onclick = ()=>{ $('#howtoOv').classList.add('on'); $('#howtoGo').onclick = ()=>$('#howtoOv').classList.remove('on'); };
  $('#lostBack').onclick = ()=>{ $('#lostOv').classList.remove('on'); netClose(); show('menuScreen'); };
  $('#netCreate').onclick = netCreate; $('#netJoin').onclick = netJoin; $('#netAccept').onclick = netAccept;
  $('#copyOffer').onclick = ()=>copyField('#offerOut'); $('#copyAnswer').onclick = ()=>copyField('#answerOut');
  $('#lobbyBack').onclick = ()=>{ netClose(); openSelect('online'); };

  document.addEventListener('keydown', e=>{
    Snd.init();
    if(e.isComposing || e.keyCode===229) return;
    if($('#howtoOv').classList.contains('on')){ if(e.key==='Enter'){ e.preventDefault(); $('#howtoGo').click(); } return; }
    if($('#pauseOv').classList.contains('on') && !$('#howtoOv').classList.contains('on')){ ovKey($('#pauseOv'), e); return; }
    if($('#lostOv').classList.contains('on')){ ovKey($('#lostOv'), e); return; }
    if($('#modeOv').classList.contains('on')){
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){ e.preventDefault(); const rs = mdRows(), i = Math.max(0, rs.indexOf(mdRow)); mdRow = rs[(i + (e.key==='ArrowDown'?1:rs.length-1)) % rs.length]; Snd.move(); mdRender(); }
      else if(e.key==='ArrowLeft'){ e.preventDefault(); mdShift(-1); }
      else if(e.key==='ArrowRight'){ e.preventDefault(); mdShift(1); }
      else if(e.key==='Enter'){ e.preventDefault(); mdConfirm(); }
      else if(e.key==='Escape'){ e.preventDefault(); mdClose(); }
      return;
    }
    const inText = ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName) && document.activeElement.type!=='range';
    switch(cur){
      case 'titleScreen': if(e.key==='Enter'||e.key===' '){ e.preventDefault(); enterMenu(); } break;
      case 'menuScreen':
        if(e.key==='ArrowDown'){ e.preventDefault(); menuIdx=(menuIdx+1)%MENU_N(); hlMenu(); Snd.move(); }
        else if(e.key==='ArrowUp'){ e.preventDefault(); menuIdx=(menuIdx+MENU_N()-1)%MENU_N(); hlMenu(); Snd.move(); }
        else if(e.key==='Enter'){ e.preventDefault(); go(document.querySelectorAll('.mbtn')[menuIdx].dataset.m); }
        else if(e.key==='Escape') show('titleScreen');
        break;
      case 'selectScreen':
        if(e.key==='Escape') $('#selBack').click();
        else if(e.key==='Enter' && pickId){ e.preventDefault(); startFromSelect(); }
        else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault();
          const cards = [...document.querySelectorAll('#charsGrid .char-card')].filter(c=>isOpen(c.dataset.id));
          const curEl = cards.find(c=>c.dataset.id===pickId);
          const nx = curEl ? gridNav(cards, curEl, e.key) : cards[0];
          if(nx && nx !== curEl){ pickChar(nx.dataset.id, true); Snd.cursor(); }   // 照畫面上的位置移動選角框，並播放移動音效
        }
        break;
      case 'practiceScreen':
        if(formKey($('#practiceScreen'), e)) break;
        if(e.key==='Enter'){ e.preventDefault(); Snd.ok(); openSelect('practice'); } else if(e.key==='Escape') show('menuScreen'); break;
      case 'vsScreen': if(e.key==='Enter'||e.key===' '){ e.preventDefault(); vsGo(); } else if(e.key==='Escape'){ clearTimeout(vsTimer); openSelect('arcade'); } break;
      case 'chapterScreen':
        if(e.key==='Enter'){ e.preventDefault(); chapterGo(); } else if(e.key==='Escape') $('#chapBack').click(); break;
      case 'settingsScreen': if(e.key==='Escape' && !inText){ show('menuScreen'); break; } formKey($('#settingsScreen'), e); break;
      case 'jukeScreen':
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); jkSel = (jkSel + (e.key==='ArrowDown'?1:-1) + OST.length) % OST.length; buildJuke(); document.querySelector('.jk-row.sel')?.scrollIntoView({block:'nearest'}); }
        else if(e.key==='Enter'){ e.preventDefault(); if(musicOpen(OST[jkSel].n)) jukeToggle(OST[jkSel].n); else { Snd.typo(); toast('🔒 到遊戲商店用金幣解鎖這首音樂'); } }
        else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ e.preventDefault(); jukeStep(e.key==='ArrowRight' ? 1 : -1); }
        else if(e.key==='Escape') closeJuke();
        break;
      case 'onlineScreen': if(e.key==='Escape' && !inText) $('#lobbyBack').click(); break;
      case 'shopScreen': if(e.key==='Escape') show('menuScreen'); break;
      case 'resultScreen':
        if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){ e.preventDefault(); const n = resBtns().length; if(n){ resFocus = (resFocus + (e.key==='ArrowLeft'||e.key==='ArrowUp' ? n-1 : 1)) % n; Snd.cursor(); resRender(); } }
        else if(e.key==='Enter'){ e.preventDefault(); const b = resBtns()[resFocus]; if(b) b.click(); }
        else if(e.key==='Escape') $('#resMenu').click();
        break;
    }
  });
}

/* ═════════════ 啟動 ═════════════ */
document.querySelectorAll('img[data-src]').forEach(el=>el.src = asset(el.dataset.src));
$('#menuFill').style.backgroundImage = `url("${asset('img/menu.webp')}")`;
$('#titleFill').style.backgroundImage = `url("${asset('img/title.webp')}")`;
buildSelect(); setupSettings(); setupInput(); setupNav();
if(!window.OP_PENDING) Music.context(1);   // 開場畫面音樂（有 OP 時，等 OP 結束才播）
loadBgmFiles();

/* ═════════════ 電腦版（exe）：右上角「離開遊戲」，確認後先保存再關閉 ═════════════ */
fetch('__app', {cache:'no-store'}).then(r=>r.ok ? r.json() : null).then(j=>{
  if(!j || !j.exe) return;
  try { window.focus(); document.body.tabIndex = -1; document.body.focus(); } catch(e){}   /* 電腦版：開啟時讓鍵盤直接作用在遊戲上 */
  const b = document.createElement('button'); b.className = 'login-btn quit-btn'; b.id = 'quitBtn'; b.innerHTML = '⏻ <span>離開遊戲</span>'; b.onclick = quitAsk;
  const tr = $('.menu-tr'); if(tr) tr.appendChild(b);
  const sv = document.createElement('button'); sv.className = 'login-btn'; sv.id = 'srvBtn'; sv.title = '學校伺服器設定（需要老師密碼）'; sv.textContent = '🏫'; sv.onclick = ()=>{ location.href = 'exe-setup.html'; };   /* 電腦版：設定學校 NAS 網址 */
  if(tr) tr.insertBefore(sv, b);
  if(j.nas && !j.nasOk) setTimeout(()=>toast('連不到學校 NAS，這次的紀錄會先存在這台電腦'), 1500);
}).catch(()=>{});
/* 網頁版（NAS／瀏覽器）：不自動切全螢幕，只有按右上角 ⛶ 才切換 */
if(location.port!=='37621' && document.documentElement.requestFullscreen && window.self===window.top){
  const fb = document.createElement('button'); fb.className = 'login-btn'; fb.id = 'fsBtn'; fb.title = '全螢幕開關'; fb.textContent = '⛶';
  fb.onclick = e=>{ e.stopPropagation(); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); else document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{}); };
  const tr0 = $('.menu-tr'); if(tr0) tr0.appendChild(fb);
}
/* Backspace＝返回上一頁（跟 Esc 一樣），在輸入框裡打字時除外 */
addEventListener('keydown', e=>{
  if(e.key!=='Backspace' || e.ctrlKey || e.altKey || e.metaKey || !e.isTrusted) return;
  const a = document.activeElement; if(a && (a.isContentEditable || a.tagName==='TEXTAREA' || (a.tagName==='INPUT' && /^(text|password|search|email|number|tel|url)$/.test(a.type)))) return;
  e.preventDefault(); e.stopImmediatePropagation();
  (a || document.body).dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', code:'Escape', keyCode:27, which:27, bubbles:true, cancelable:true}));
}, true);
/* NAS 版第一次安裝：設定還沒完成（PHP、資料夾權限、老師帳號）就自動打開安裝精靈 setup.html */
if(!window.claude && /^https?:$/.test(location.protocol) && location.port!=='37621' && !/[?&]skip=1/.test(location.search)) (async()=>{ try{
  const s = await fetch('setup.html', {method:'HEAD', cache:'no-store'}); if(!s.ok) return;
  let need = false; try{ const j = await (await fetch('api.php?op=diag', {cache:'no-store'})).json(); need = !j.ok || !j.write || !j.teacher; }catch(e){ need = true; }
  if(need) location.replace('setup.html');
}catch(e){} })();
function quitAsk(){
  Snd.ok(); let ov = $('#quitOv');
  if(!ov){
    ov = document.createElement('div'); ov.id = 'quitOv'; ov.className = 'acc-ov';
    ov.innerHTML = '<div class="acc-box quit-box"><h3>離開遊戲？</h3><p>紀錄會先保存，再關閉遊戲。</p><div class="row"><button class="btn-back" id="quitNo">取消（Esc）</button><button class="btn-primary" id="quitYes">離開遊戲（Enter）</button></div></div>';
    document.body.appendChild(ov);
    $('#quitNo').onclick = ()=>{ ov.classList.remove('on'); };
    $('#quitYes').onclick = async ()=>{ const y = $('#quitYes'); if(y.disabled) return; y.disabled = true; y.textContent = '保存中…';
      try { clearTimeout(cloudTimer); if(Cloud) await Cloud.doc.update({save:SAVE, t:Date.now()}); } catch(e){}
      try { saveCfg(); } catch(e){}
      fetch('__quit', {method:'POST'}).catch(()=>{}); setTimeout(()=>{ try { window.close(); } catch(e){} }, 800); };
    document.addEventListener('keydown', e=>{ if(!ov.classList.contains('on')) return; e.preventDefault(); e.stopPropagation();
      if(e.key==='Escape') $('#quitNo').click(); else if(e.key==='Enter') $('#quitYes').click(); }, true);
  }
  $('#quitYes').disabled = false; $('#quitYes').textContent = '離開遊戲（Enter）'; ov.classList.add('on');
}
/* ⚡ 突襲任務：Google 帳號登入特訓（故事／挑戰模式連續闖關後跳出；只練打帳號，不要求密碼、不會真的登入、不傳出任何資料）
   設定存在 school/gacc {on, n, rule}；學生帳號 = 名單上的 email，沒有就用老師的規則（{班級}{座號}{座號2}{座號3}）產生 */
const GA_DEF = {on:true, n:3, rule:'', mode:'auto'}, GA_DEMO = 's30105@school.edu.tw', GA_T = 40;
let GACC = {...GA_DEF}, gaStreak = 0;
async function gaLoad(){ try{ const db = await getDB(); if(!db) return; const s = await db.doc('school/gacc').get(); GACC = {...GA_DEF, ...((s.exists && s.data()) || {})}; }catch(e){} }
const gaRule = (rule, cls, seat) => String(rule||'').replace(/\{班級\}/g, cls).replace(/\{座號3\}/g, String(seat).padStart(3,'0')).replace(/\{座號2\}/g, String(seat).padStart(2,'0')).replace(/\{座號\}/g, seat).trim().toLowerCase();
const gaValid = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e||'');
function gaEmail(){ if(Cloud && Cloud.acc){ const a = Cloud.acc; return String(a.email || (GACC.rule ? gaRule(GACC.rule, a.cls, a.seat) : '')).trim().toLowerCase(); } return ''; }
/* 隨機練習帳號：英文單字＋4 位數字＠網域（網域取老師帳號規則裡的，沒有就用 gmail.com） */
const GA_WORDS = ['tiger','panda','otter','rabbit','fox','bear','corgi','shiba','penguin','lion','squirrel','raccoon','star','apple','rocket','cookie','happy','super','lucky','sunny'];
function gaRandom(){ const m = String(GACC.rule||'').match(/@([^\s@{}]+\.[^\s@{}]+)$/); return GA_WORDS[Math.random()*GA_WORDS.length|0] + String(Math.random()*10000|0).padStart(4,'0') + '@' + (m ? m[1].toLowerCase() : 'gmail.com'); }
function gaPick(mode){   // 回傳 [帳號, 是否隨機]；auto＝有真實帳號用真的，沒有就隨機；real＝只用真實帳號；random＝每次隨機
  const md = mode || GACC.mode || 'auto', real = gaEmail();
  if(md==='random') return [gaRandom(), true];
  if(gaValid(real)) return [real, false];
  if(md==='real') return Teacher || Dev ? [GA_DEMO, false] : null;   // 老師／開發人員用示範帳號測試
  return [gaRandom(), true]; }
function gaWin(win){ if(flow.mode==='story' || (flow.mode==='arcade' && flow.ch)) gaStreak = win ? gaStreak + 1 : 0; }
function gaCheck(then){   // true＝跳出突襲任務，結束後才繼續 then
  if(GACC.on===false || (Cloud && Cloud.teacher) || gaStreak < Math.max(1, +GACC.n || 3)) return false;   // 老師帳號不做帳號特訓
  const pk = gaPick(); if(!pk) return false;
  gaStreak = 0; gaOpen(pk[0], then, !Cloud && !pk[1], pk[1]); return true; }
function gaOpen(email, then, demo, rnd){
  const ov = $('#gaOv'), inp = $('#gaIn'), st = lsGet('tf_gacc', {}) || {}, ok = +st.ok || 0, [u, dm] = email.split('@');
  let tries = 0, left = GA_T, done = false, lvl = demo || rnd ? 0 : ok < 2 ? 0 : ok < 4 ? 1 : 2;   // 熟練度：答對越多次提示越少（完整→部分遮住→只給 @網域）
  const hint = l => l===0 ? email : l===1 ? u.slice(0,2) + '•'.repeat(Math.max(3, u.length-2)) + '@' + dm : '•••••••@' + dm;
  const show = ()=>{ $('#gaHint').innerHTML = `提示：<b>${esc(hint(lvl))}</b>` + (lvl ? '<small>記不起來？打錯一次就會顯示完整帳號</small>' : ''); };
  const msg = (t, good)=>{ const el = $('#gaMsg'); el.textContent = t; el.className = 'ga-msg' + (good ? ' good' : t ? ' bad' : ''); };
  $('#gaSub').textContent = rnd ? `連續闖關 ${Math.max(1,+GACC.n||3)} 次！${GA_T} 秒內照著打出這個練習帳號，熟悉帳號的打法（@、英文、數字）！` : demo && !Cloud ? `老師預覽：學生連續闖關 ${Math.max(1,+GACC.n||3)} 次後會突然跳出（這是示範帳號）` : `連續闖關 ${Math.max(1,+GACC.n||3)} 次！${GA_T} 秒內打出你的 Google 帳號，練熟了登入就不怕！`;
  $('#gaLv').textContent = rnd ? '🎲 隨機練習帳號（每次都不一樣）' : demo ? '' : `已練成 ${ok} 次`; show(); msg(''); inp.value = ''; inp.disabled = false;
  ov.classList.add('on'); Snd.super(); setTimeout(()=>inp.focus(), 80);
  const bar = $('#gaBar'), tm = setInterval(()=>{ left -= .1; bar.style.width = Math.max(0, left/GA_T*100) + '%'; bar.classList.toggle('low', left < 10); if(left <= 0) finish(false, `⏰ 時間到！正確帳號是 ${email}`); }, 100);
  function finish(good, t){ if(done) return; done = true; clearInterval(tm); inp.disabled = true;
    if(good && !demo){ if(!rnd){ st.ok = ok + 1; st.t = Date.now(); lsSet('tf_gacc', st); } const g = 20 + (lvl===2 && !tries ? 10 : 0); coins += g; lsSet('tf_coins', coins); t += `　💰 +${g} 金幣`; }
    msg(t, good); good ? Snd.win() : Snd.typo(); setTimeout(close, good ? 1800 : 2600); }
  function close(){ ov.classList.remove('on'); ov.onkeydown = null; $('#gaNext').onclick = $('#gaSkip').onclick = null; if(then) then(); }
  function go(){ if(done) return; const v = inp.value.trim().toLowerCase(); if(!v) return msg('請先輸入帳號');
    if(/[^\x20-\x7e]/.test(v)) return msg('請先切換成英文輸入法再打（帳號只有英文、數字和符號）');
    if(v===email) return finish(true, '✅ 帳號正確，登入成功！');
    tries++; Snd.typo(); lvl = 0; show();
    if(tries >= 3) return finish(false, `再多練習幾次就會記住了！正確帳號是 ${email}`);
    msg(!v.includes('@') ? '別忘了打 @ 和後面的學校網域喔！再試一次' : `帳號不對，看看提示再試一次（還有 ${3-tries} 次機會）`); inp.select(); }
  $('#gaNext').onclick = go; $('#gaSkip').onclick = ()=>{ if(done) return; done = true; clearInterval(tm); close(); };
  ov.onkeydown = e=>{ e.stopPropagation(); if(e.key==='Enter'){ e.preventDefault(); go(); } else if(e.key==='Escape'){ e.preventDefault(); $('#gaSkip').click(); } };
}
/* 教師管理：🎯 帳號特訓設定 */
function gaRuleEx(){ const r = $('#gaRule').value.trim(); $('#gaRuleEx').textContent = r ? `例：301 班 5 號 → ${gaRule(r, '301', 5)}` : ''; }
async function gaAdmLoad(){ await gaLoad(); $('#gaOn').checked = GACC.on!==false; $('#gaN').value = String(GACC.n||3); $('#gaRule').value = GACC.rule||''; $('#gaMode').value = GACC.mode||'auto'; gaRuleEx(); }
async function gaAdmSave(){ const rule = $('#gaRule').value.trim();
  if(rule && !/@/.test(rule)) return admMsg('帳號規則要包含 @ 和學校網域，例如 s{班級}{座號2}@xxx.edu.tw');
  const db = await getDB(); if(!db) return admMsg(NOCONN);
  try{ GACC = {...GACC, on:$('#gaOn').checked, n:+$('#gaN').value || 3, rule, mode:$('#gaMode').value || 'auto'}; await db.doc('school/gacc').set({...GACC, t:Date.now()}); admMsg('✓ 帳號特訓設定已儲存', true); }
  catch(e){ admMsg('儲存失敗：' + (e && e.message || e)); } }
