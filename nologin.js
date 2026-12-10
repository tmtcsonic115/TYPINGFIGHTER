/* ════════════════════════════════════════════════════════════
   中英快打 GitHub 免登入版   nologin.js（只放在免登入版的 index.html）
   ・不用登入：一打開就是「本機玩家」，所有紀錄（金幣、角色、挑戰、診斷、文本成績）自動存在這台電腦
   ・紀錄存在這台電腦這個瀏覽器的 localStorage（換電腦、換瀏覽器或清除瀏覽器資料就會不見）
      ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
window.TF_STANDALONE = true; window.TF_NOLOGIN = true;
const KEY = 'tf_local_save';
let d = null; try{ d = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){}
const doc = {
  update(o){ try{ localStorage.setItem(KEY, JSON.stringify({save:o.save || SAVE, t:o.t || Date.now()})); }catch(e){ return Promise.reject(e); } return Promise.resolve(); },
  get(){ return Promise.resolve({exists:true, data:()=>JSON.parse(localStorage.getItem(KEY) || '{}')}); }
};
SAVE = migrateSave(d && d.save && !Array.isArray(d.save) ? d.save : {});
Cloud = {doc, name:'本機玩家', acc:{cls:'本機', seat:'', email:''}, dgv:{}, local:true};
reloadSave(); try{ loginUI(); }catch(e){}
addEventListener('pagehide', ()=>{ try{ clearTimeout(cloudTimer); doc.update({save:SAVE}); }catch(e){} });
addEventListener('beforeunload', ()=>{ try{ clearTimeout(cloudTimer); doc.update({save:SAVE}); }catch(e){} });

/* 免登入版不需要登入／學校伺服器：藏起登入按鈕 */
const st = document.createElement('style');
st.textContent = '#loginBtn,#srvBtn{display:none!important}' +
  '.menu-stage .mbtn{height:9.78%}.menu-stage .mbtn b{font-size:var(--fs,3.1cqw)}' +   // 少了排行榜：剩 5 個按鈕，放大回原本的大小
  '#textScreen .tx-rank{display:none!important}';   // 文本模式不顯示排行
document.head.appendChild(st);
/* 免登入版不需要排行榜：拿掉主選單的「成績排行榜」，其他 5 個按鈕重新排列 */
const rk = document.querySelector('.mbtn[data-m="rank"]'); if(rk) rk.remove();
const POS = ['29.76%','40.81%','51.86%','62.91%','73.96%'];
document.querySelectorAll('.mbtn').forEach((b, i)=>{ if(POS[i]) b.style.setProperty('--t', POS[i]); });
window.openRank = function(){};
const tr = document.querySelector('.menu-tr');
/* 網頁版不加「離開遊戲」：關掉分頁就好（紀錄會自動保存） */
})();
