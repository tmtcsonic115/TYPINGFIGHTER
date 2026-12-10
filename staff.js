/* ════════════════════════════════════════════════════════════
   中英快打 管理者後台 → 👩‍🏫 老師名單   staff.js
   ・老師帳號存在 accounts/T_帳號：{role:'teacher', cls:'教師', name, user, pw, save}
     （cls 寫「教師」：排行榜靠這個把老師放進「教師榜」，舊版 api.php 也不用改）
   ・老師登入後和學生一樣玩、保存紀錄；商店享有老師優惠（折扣存在 school/gacc 的 tdisc）
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const DISC = [[0,'免費'],[.1,'1 折'],[.3,'3 折'],[.5,'5 折'],[.7,'7 折'],[.8,'8 折'],[1,'原價（沒有優惠）']];
const css = `.st-t{width:100%;border-collapse:collapse;font-size:15px}.st-t th,.st-t td{border-bottom:1px solid rgba(255,255,255,.1);padding:6px 8px;text-align:left}
.st-t th{color:#ffd23f}.st-t button{font-family:inherit;font-size:13px;padding:3px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#eee;cursor:pointer;margin:1px}
.st-t input{font-family:inherit;font-size:13px;width:7em;padding:3px 6px;border-radius:6px;border:1px solid #7b3fd0}`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

const tabs = document.querySelector('#admOv .acc-tabs'), sec0 = document.querySelector('#admOv .adm-sec[data-sec="acc"]');
if(!tabs || !sec0) return;
const tb = document.createElement('button'); tb.className = 'adm-tab'; tb.dataset.at = 'staff'; tb.textContent = '👩‍🏫 老師名單';
tabs.insertBefore(tb, tabs.children[1] || null);
const box = document.createElement('div'); box.className = 'adm-sec'; box.dataset.sec = 'staff'; box.style.display = 'none';
box.innerHTML = `<div class="adm-note">老師用「🍎 老師登入」，輸入這裡建立的帳號密碼。老師帳號和學生一樣可以玩、保存紀錄、做打字診斷，成績列在排行榜的「👩‍🏫 教師榜」；商店買東西有老師優惠。老師帳號不能進管理者後台。</div>
  <div class="adm-form"><b>新增老師</b><input id="stUser" placeholder="帳號（英文或數字）" autocomplete="off"><input id="stName" placeholder="姓名（例如 王小美）" autocomplete="off"><input id="stPw" placeholder="密碼（至少 4 碼）" autocomplete="off"><button class="btn-primary" id="stAdd">建立</button></div>
  <div class="adm-imp"><b>📋 一次貼上多位老師</b><span class="adm-note">每行一位：帳號、姓名、密碼（用空白、Tab 或逗號隔開，可以直接從 Excel 複製）。已經有的帳號會更新姓名和密碼，紀錄保留。</span>
    <textarea id="stImp" rows="3" placeholder="wang01	王小美	1234&#10;lin02	林大明	5678"></textarea><div class="adm-form"><button class="btn-sec" id="stImpGo">📥 匯入</button></div></div>
  <div class="adm-form"><b>老師商店優惠</b><select id="stDisc" class="adm-sel">${DISC.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select><button class="btn-sec" id="stDiscSave">💾 儲存</button><span class="adm-note">角色、音樂、場地都照這個折扣</span></div>
  <div id="stList"></div>`;
sec0.parentNode.insertBefore(box, sec0.nextSibling);
tb.onclick = ()=>{ document.querySelectorAll('#admOv .adm-tab').forEach(x=>x.classList.toggle('on', x===tb)); document.querySelectorAll('#admOv .adm-sec').forEach(x=>x.style.display = x.dataset.sec==='staff' ? '' : 'none'); admMsg('', true); render(); loadDisc(); };

const okUser = u => /^[A-Za-z0-9_-]{1,30}$/.test(u);
async function put(u, name, pw, update){
  const db = await getDB(), id = staffId(u), doc = db.collection('accounts').doc(id), snap = await doc.get();
  if(snap.exists){
    if(!update) return 'exists';
    const d = snap.data(); if(d.role !== 'teacher') return 'notT';
    const ch = {name}; if(pw) ch.pw = await pwHash(id, pw); await doc.update(ch); return 'upd';
  }
  await doc.set({role:'teacher', cls:'教師', seat:'', user:u, name, pw: await pwHash(id, pw), save:{}, t:0}); return 'new';
}
async function add(){
  const u = $('#stUser').value.trim(), n = $('#stName').value.trim(), pw = $('#stPw').value.trim();
  if(!okUser(u)) return admMsg('老師帳號請用英文字母或數字（最多 30 個字）');
  if(!n) return admMsg('請填老師姓名'); if(pw.length < 4) return admMsg('密碼至少 4 碼');
  try{ const r = await put(u, n, pw, false); if(r==='exists') return admMsg(`帳號 ${u} 已經有了；要改密碼請在下面清單按「改密碼」`);
    admMsg(`✓ 已建立老師帳號 ${u}（${n}）`, true); $('#stUser').value = $('#stName').value = $('#stPw').value = ''; admList(); }
  catch(e){ admMsg('建立失敗：' + (e && e.message || e)); }
}
async function imp(){
  const lines = $('#stImp').value.split(/\r?\n/).map(l=>l.trim()).filter(Boolean); if(!lines.length) return admMsg('請先貼上老師名單');
  let n = 0, u2 = 0; const bad = [];
  for(const l of lines){ const [u, name, pw] = l.split(/[\t,，、\s]+/);
    if(/帳號|account/i.test(u||'')) continue;   // 標題列
    if(!okUser(u||'') || !name || !pw || pw.length < 4){ bad.push(l); continue; }
    try{ const r = await put(u, name, pw, true); if(r==='new') n++; else if(r==='upd') u2++; else bad.push(l); }catch(e){ bad.push(l); } }
  admMsg(`✓ 新增 ${n} 位、更新 ${u2} 位老師` + (bad.length ? `；這幾行沒有匯入（帳號要英文數字、密碼至少 4 碼）：${bad.join('／')}` : ''), !bad.length);
  if(n || u2){ $('#stImp').value = ''; admList(); }
}
function render(){
  const el = $('#stList'); if(!el) return; const rows = (typeof admTeachers!=='undefined' ? admTeachers : []).slice().sort((a,b)=>String(a.user||a.id).localeCompare(String(b.user||b.id)));
  if(!rows.length){ el.innerHTML = '<div class="adm-note">還沒有老師帳號</div>'; return; }
  el.innerHTML = `<table class="st-t"><thead><tr><th>帳號</th><th>姓名</th><th>挑戰最佳</th><th>金幣</th><th></th></tr></thead><tbody>${rows.map(r=>{ const sv = r.save||{}, b = chTop(chAll(sv.tf_chbest));
    return `<tr data-id="${esc(r.id)}"><td>${esc(r.user || String(r.id).slice(2))}</td><td><input class="st-n" value="${esc(r.name||'')}"></td><td>${b ? chSc(b) + ' 分' : '—'}</td><td>${(+sv.tf_coins||0).toLocaleString()}</td>
      <td><button data-a="name">存姓名</button><input class="st-p" placeholder="新密碼"><button data-a="pw">改密碼</button><button data-a="del">刪除</button></td></tr>`; }).join('')}</tbody></table>`;
  el.querySelectorAll('button[data-a]').forEach(b=>b.onclick = async ()=>{ const tr = b.closest('tr'), id = tr.dataset.id, db = await getDB(), doc = db.collection('accounts').doc(id);
    try{
      if(b.dataset.a==='name'){ const n = tr.querySelector('.st-n').value.trim(); if(!n) return admMsg('姓名不能空白'); await doc.update({name:n}); admMsg('✓ 已更新姓名', true); admList(); }
      else if(b.dataset.a==='pw'){ const p = tr.querySelector('.st-p').value.trim(); if(p.length < 4) return admMsg('新密碼至少 4 碼'); await doc.update({pw: await pwHash(id, p)}); tr.querySelector('.st-p').value = ''; admMsg('✓ 已更改密碼', true); }
      else if(b.dataset.a==='del'){ if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = '確定刪除？'; setTimeout(()=>{ b.dataset.sure = ''; b.textContent = '刪除'; }, 3000); return; } await doc.delete(); admMsg('✓ 已刪除老師帳號（他的紀錄也一起刪除）', true); admList(); }
    }catch(e){ admMsg('失敗：' + (e && e.message || e)); } });
}
async function loadDisc(){ try{ const db = await getDB(); const s = await db.doc('school/gacc').get(); const d = (s.exists && s.data()) || {}; $('#stDisc').value = String(typeof d.tdisc==='number' ? d.tdisc : .5); }catch(e){} }
async function saveDisc(){ const v = +$('#stDisc').value;
  try{ const db = await getDB(); const s = await db.doc('school/gacc').get(); const d = (s.exists && s.data()) || {}; await db.doc('school/gacc').set({...d, tdisc:v, t:Date.now()}); if(typeof GACC!=='undefined' && GACC) GACC.tdisc = v;
    admMsg(`✓ 老師商店優惠改成「${(DISC.find(x=>x[0]===v)||[0,''])[1]}」`, true); }catch(e){ admMsg('儲存失敗：' + (e && e.message || e)); } }
$('#stAdd').onclick = add; $('#stImpGo').onclick = imp; $('#stDiscSave').onclick = saveDisc;
window.stAdmRender = render;
})();
/* 商店：老師登入時顯示優惠 */
(function(){ const o = window.buildShop; if(typeof o!=='function') return;
  window.buildShop = function(){ const r = o.apply(this, arguments); const el = document.querySelector('#shopScreen .shop-coins');
    if(el){ let t = el.querySelector('.st-disc'); if(!t){ t = document.createElement('b'); t.className = 'st-disc'; t.style.cssText = 'margin-left:12px;color:#6dff9a'; el.appendChild(t); }
      const v = tDisc(); t.textContent = Cloud && Cloud.teacher && v < 1 ? `👩‍🏫 老師優惠：${v===0 ? '全部免費' : Math.round(v*10) + ' 折'}` : ''; }
    return r; }; })();
