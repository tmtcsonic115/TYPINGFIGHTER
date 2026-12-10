/* ════════════════════════════════════════════════════════════
   中英快打 打字能力診斷（前測／後測）  diag.js
   ・中打、英打兩段（中英混打已拿掉），每段分幾個小關，固定題目、固定時間（約 4 分鐘）
   ・題目寫死在這個檔案裡：前測、後測用同一份題目，結果才能比較（不受擴充包影響）
   ・紀錄存在學生存檔 tf_diag；管理者在「管理者後台 → 🩺 打字診斷」設定施測階段、看全班報表、匯出 CSV
   ・施測階段存在 school/gacc 的 diag 欄位（'pre' 前測／'post' 後測／'free' 只開放練習）
   ・老師「重設」某位學生的前測或後測：在帳號上寫 dgv:{pre:時間}，之前的那次就不算
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const IT = {"zy": ["ㄎ", "ㄈ", "ㄞ", "ㄥ", "ㄖ", "ㄘ", "ㄉ", "ㄤ", "ㄧ", "ㄅ", "ㄋ", "ㄌ", "ㄑ", "ㄛ", "ㄡ", "ㄢ", "ㄙ", "ㄊ", "ㄨ", "ㄔ", "ㄦ", "ㄣ", "ㄕ", "ㄏ", "ㄓ", "ㄟ", "ㄍ", "ㄗ", "ㄩ", "ㄝ", "ㄇ", "ㄐ", "ㄒ", "ㄆ", "ㄜ", "ㄠ", "ㄚ"], "zi": [["家", "回家"], ["好", "你好"], ["人", "大人"], ["山", "高山"], ["中", "中午"], ["石", "石頭"], ["我", "我們"], ["你", "你好"], ["小", "小鳥"], ["雨", "下雨"], ["耳", "耳朵"], ["日", "日記"], ["羊", "小羊"], ["牛", "牛奶"], ["左", "左手"], ["馬", "馬上"], ["書", "書本"], ["心", "開心"], ["生", "學生"], ["他", "他們"], ["月", "月亮"], ["口", "門口"], ["魚", "小魚"], ["火", "火車"], ["木", "木頭"], ["手", "手機"], ["女", "女生"], ["水", "喝水"], ["天", "天空"], ["花", "花園"], ["田", "田地"], ["鳥", "小鳥"], ["右", "右手"], ["大", "大人"], ["下", "下課"], ["白", "白色"], ["子", "兔子"], ["草", "小草"], ["目", "目標"], ["上", "上學"]], "ci": [["英雄", "hero"], ["運動", "sports"], ["老虎", "tiger"], ["手機", "phone"], ["熊貓", "panda"], ["老師", "teacher"], ["獅子", "lion"], ["森林", "forest"], ["同學", "classmate"], ["小狗", "puppy"], ["天空", "sky"], ["太陽", "sun"], ["星星", "star"], ["夢想", "dream"], ["動物", "animal"], ["快樂", "happy"], ["香蕉", "banana"], ["大海", "sea"], ["黃色", "yellow"], ["兔子", "rabbit"], ["練習", "practice"], ["西瓜", "watermelon"], ["紅色", "red"], ["快速", "fast"], ["力量", "power"], ["音樂", "music"], ["狐狸", "fox"], ["書本", "book"], ["奶茶", "milk tea"], ["努力", "effort"], ["飛機", "airplane"], ["學校", "school"], ["綠色", "green"], ["電腦", "computer"], ["月亮", "moon"], ["朋友", "friend"], ["小貓", "kitten"], ["蘋果", "apple"], ["打字", "typing"], ["火車", "train"], ["藍色", "blue"], ["花園", "garden"]], "ju": [["一起去夜市吧！", "Let us go to the night market!"], ["蘋果很好吃。", "Apples are tasty."], ["請把門關上。", "Please close the door."], ["天空好藍。", "The sky is so blue."], ["下課去打球。", "Play ball after class."], ["勇敢面對挑戰！", "Face challenges bravely!"], ["媽媽在煮飯。", "Mom is cooking."], ["謝謝你的幫忙。", "Thanks for your help."], ["今天天氣很好。", "The weather is nice today."], ["我會努力練習。", "I will practice hard."], ["你叫什麼名字？", "What is your name?"], ["請多多指教。", "Nice to meet you."], ["小狗跑得很快。", "The puppy runs fast."], ["我住在臺北。", "I live in Taipei."], ["我們一起加油！", "Let us go together!"], ["我愛打字。", "I love typing."], ["春天花開了。", "Flowers bloom in spring."], ["下雨記得帶傘。", "Bring an umbrella when it rains."], ["我喜歡看書。", "I like reading."], ["你好嗎？", "How are you?"], ["熊貓愛吃竹子。", "Pandas love bamboo."], ["我想喝奶茶。", "I want milk tea."], ["學打字很有趣！", "Typing is fun!"], ["星星一閃一閃。", "The stars twinkle."], ["我們是好朋友。", "We are good friends."], ["老師早安。", "Good morning, teacher."], ["今天要考試。", "We have a test today."], ["月亮好圓。", "The moon is so round."]], "lc": ["z", "b", "t", "d", "y", "v", "k", "q", "f", ",", "m", "u", "c", "h", ".", "x", "o", "l", "e", "r", "p", "i", "g", "j", "w", "s", "n", "a"], "uc": [["Linda", "人名"], ["Jack", "人名"], ["Dog", "狗"], ["Yes", "是的"], ["Tom", "人名"], ["Monday", "星期一"], ["Peter", "人名"], ["Bob", "人名"], ["Kim", "人名"], ["Mike", "人名"], ["Ann", "人名"], ["Ben", "人名"], ["Wow", "哇"], ["Mary", "人名"], ["Helen", "人名"], ["Gary", "人名"], ["Max", "人名"], ["Sam", "人名"], ["Amy", "人名"], ["Kevin", "人名"], ["Lucy", "人名"], ["Japan", "日本"], ["Taiwan", "臺灣"], ["Leo", "人名"], ["Hello", "哈囉"], ["Cat", "貓"], ["Eva", "人名"], ["Mom", "媽媽"], ["June", "六月"], ["Nick", "人名"], ["Zoe", "人名"], ["Tina", "人名"], ["Ivy", "人名"], ["May", "五月"], ["Friday", "星期五"], ["Okay", "好的"], ["Taipei", "臺北"], ["Good", "好"], ["Dad", "爸爸"], ["Sunday", "星期日"]], "word": [["jump", "跳"], ["tree", "樹"], ["type", "打字"], ["snow", "雪"], ["win", "贏"], ["rain", "雨"], ["fish", "魚"], ["sun", "太陽"], ["blue", "藍色"], ["kick", "踢"], ["lion", "獅子"], ["run", "跑"], ["bear", "熊"], ["pen", "筆"], ["book", "書"], ["star", "星星"], ["sky", "天空"], ["red", "紅色"], ["gem", "寶石"], ["wind", "風"], ["bird", "鳥"], ["fire", "火"], ["milk", "牛奶"], ["moon", "月亮"], ["cat", "貓"], ["sing", "唱歌"], ["read", "閱讀"], ["dog", "狗"], ["hero", "英雄"], ["cake", "蛋糕"], ["fox", "狐狸"]], "sent": [["He runs fast.", "他跑得很快。"], ["How are you?", "你好嗎？"], ["I love my dog.", "我愛我的狗。"], ["It is raining.", "正在下雨。"], ["Never give up!", "永不放棄！"], ["I am happy.", "我很快樂。"], ["See you soon.", "待會見。"], ["Keep it up!", "繼續加油！"], ["Good morning!", "早安！"], ["Thank you!", "謝謝你！"], ["Open the door.", "打開門。"], ["Let us play.", "我們來玩吧。"], ["I can do it!", "我做得到！"], ["I like cats.", "我喜歡貓。"], ["What is this?", "這是什麼？"], ["Read a book.", "讀一本書。"]], "mw": [["紅色", "red"], ["力量", "power"], ["fox", "狐狸"], ["lion", "獅子"], ["快樂", "happy"], ["熊貓", "panda"], ["sing", "唱歌"], ["gem", "寶石"], ["同學", "classmate"], ["蘋果", "apple"], ["wind", "風"], ["book", "書"], ["動物", "animal"], ["小狗", "puppy"], ["dog", "狗"], ["bear", "熊"], ["朋友", "friend"], ["老虎", "tiger"], ["jump", "跳"], ["run", "跑"], ["兔子", "rabbit"], ["音樂", "music"], ["red", "紅色"], ["cake", "蛋糕"], ["火車", "train"], ["小貓", "kitten"], ["cat", "貓"], ["hero", "英雄"], ["打字", "typing"], ["奶茶", "milk tea"], ["milk", "牛奶"], ["pen", "筆"], ["星星", "star"], ["英雄", "hero"], ["sun", "太陽"], ["fish", "魚"], ["森林", "forest"], ["練習", "practice"], ["rain", "雨"], ["fire", "火"]]};
/* 中英混合句子（自編，國小程度） */
const MIX_SENT = [
  ['我有一隻 dog。','I have a dog.'], ['我愛 apple。','I love apples.'], ['天空是 blue。','The sky is blue.'], ['老師說 hello！','Teacher says hello!'],
  ['我喝 milk。','I drink milk.'], ['小貓叫 Kitty。','The cat is Kitty.'], ['我看到 moon。','I see the moon.'], ['他是我的 friend。','He is my friend.'],
  ['我會說 hi！','I can say hi!'], ['這是 book。','This is a book.'], ['我喜歡 red。','I like red.'], ['熊貓吃 bamboo。','Pandas eat bamboo.'],
  ['早安，good morning！','Good morning!'], ['我們去 play。','Let us play.'], ['下雨了，rain！','It is raining!'], ['謝謝，thank you！','Thank you!'],
];
const pair = a => a.map(x => Array.isArray(x) ? {w:x[0], h:x[1]} : {w:x, h:''});
/* 每個小關：id、名稱、對應練習模式的程度、時間（秒）、key＝按鍵模式（不經輸入法）、門檻[尚可, 熟練]（每分鐘有效打字量） */
const SECS = [
  {id:'zh', name:'中打', en:'CHINESE', icon:'🀄', ime:'請先切換到「注音輸入法」', lang:'zh', stages:[
    {id:'zy', name:'注音鍵位', short:'注音鍵位', lv:1, time:20, key:true, th:[12,30], items:pair(IT.zy), tip:'看到注音符號就按鍵盤上對應的鍵（不用選字）'},
    {id:'zi', name:'單字', short:'單字', lv:2, time:25, th:[10,24], items:pair(IT.zi), tip:'打出這個字（下面是它出自的詞，幫你選對字）'},
    {id:'ci', name:'詞語', short:'詞語', lv:3, time:25, th:[12,28], items:pair(IT.ci), tip:'打出整個詞語'},
    {id:'ju', name:'句子', short:'句子', lv:4, time:30, th:[12,28], items:pair(IT.ju), tip:'打出整句（標點符號可打可不打）'}]},
  {id:'en', name:'英打', en:'ENGLISH', icon:'🔤', ime:'請切換到「英文輸入」（注音輸入法按一下 Shift）', lang:'en', stages:[
    {id:'lc', name:'小寫字母', short:'小寫鍵位', lv:1, time:20, key:true, th:[12,30], items:pair(IT.lc), tip:'看到字母就按對應的鍵'},
    {id:'uc', name:'大寫開頭單字', short:'大小寫', lv:2, time:20, cs:true, th:[10,24], items:pair(IT.uc), tip:'第一個字母要大寫（按住 Shift），後面小寫'},
    {id:'wd', name:'英文單字', short:'單字', lv:3, time:25, th:[15,35], items:pair(IT.word), tip:'打出整個單字'},
    {id:'se', name:'英文句子', short:'句子', lv:4, time:30, th:[15,35], items:pair(IT.sent), tip:'單字之間要打空白；大小寫、標點可打可不打'}]},
];
const DG_STARS = [[8,1],[16,2],[26,3],[40,4],[60,5]];   // 國小標準：每分鐘有效打字量（國字 1 字＝4 鍵；約每分鐘 2／4／6.5／10／15 個國字）
const RATE = ['待加強','尚可','熟練'], RATE_C = ['#ff7b7b','#ffd23f','#6dff9a'];
const PH_NAME = {pre:'前測', post:'後測', free:'練習診斷'};
const isHan = c => /[㐀-鿿]/.test(c);
const langOf = w => /[㐀-鿿]/.test(w) ? (/[A-Za-z]/.test(w) ? 'mx' : 'zh') : 'en';
const mixN = w => [...String(w)].filter(isHan).length + (String(w).match(/[A-Za-z]+/g)||[]).length;   // 混打字數：一個國字或一個英文單字算 1 字
const units = w => typeof chUnits==='function' ? chUnits(w) : [...String(w)].reduce((s,c)=>s + (isHan(c) ? 4 : /\s/.test(c) ? 0 : 1), 0);
const ZH_P = {',':'，', '.':'。', '?':'？', '!':'！', ':':'：'};
const ZH_P_STROKE = {'，':'ctrl+,', '。':'ctrl+.', '？':'ctrl+?', '！':'ctrl+!', '：':'ctrl+:'};

/* ── 比對：中文、混打去掉空白；英文只合併空白；不分大小寫的就轉小寫 ── */
function nz(s, st, g){
  s = String(s);
  const L = langOf(g.w);
  if(L==='en') s = (st.id==='se' ? s.replace(/[.,!?;:'"]/g,'') : s).replace(/\s+/g,' ').replace(/^ /,'');   // 英文句子：標點可打可不打
  else s = s.replace(/[\s，。？！：；、,.?!:;'"]/g,'');   // 國小版：中文、混打的標點和空白可打可不打
  return st.cs && L==='en' ? s : s.toLowerCase();
}
function clean(raw, g){   /* 輸入法組字時漏出來的注音、聲調（中文題也去掉英文字母、數字和注音鍵上的半形符號），不算打錯 */
  const L = langOf(g.w);
  if(L==='zh') return raw.replace(/[㄀-ㄯㆠ-ㆿˇˉ-ˋ˙a-zA-Z0-9,.;\/'\-]/g,'').replace(/([，。？！：])\1+/g,'$1');
  if(L==='mx') return raw.replace(/[㄀-ㄯㆠ-ㆿˇˉ-ˋ˙]/g,'').replace(/([，。？！：])\1+/g,'$1');
  return raw;
}
function keyOf(g){   /* 按鍵模式：這題要按的鍵 */
  if(ZY2KEY[g.w]) return ZY2KEY[g.w];
  if(ZH_P_STROKE[g.w]) return ZH_P_STROKE[g.w];
  return g.w;
}

/* ═════════════ 畫面 ═════════════ */
const css = `
#diagScreen{background:#140428 center/cover no-repeat;overflow:hidden}
#diagScreen::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(30,6,60,.55),rgba(10,0,25,.92))}
#diagScreen>*{position:relative}
#diagScreen>.dg-card{position:absolute}
.dg-box{width:min(1100px,95vw);max-height:94vh;overflow:auto;padding:18px 26px 22px;display:flex;flex-direction:column;gap:12px}
.dg-box .h-title{margin-bottom:2px;font-size:clamp(26px,3.4vw,40px)}
.dg-sub{text-align:center;color:#e8dcff;font-size:17px;line-height:1.6}
.dg-ph{display:inline-block;padding:3px 14px;border-radius:14px;font-weight:900;background:#ffd23f;color:#3a0d55;margin:0 4px}
.dg-ph.free{background:#8a6ad8;color:#fff}
.dg-secs{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.dg-sec{flex:1 1 280px;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 16px;color:#fff}
.dg-sec h4{margin:0 0 6px;font-size:21px;color:#ffd23f}
.dg-sec li{font-size:15px;color:#dcd0ff;line-height:1.7}
.dg-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.dg-note{text-align:center;color:#bfb0e8;font-size:14px}
/* 測驗中 */
.dg-run{width:min(1100px,96vw);padding:16px 26px 20px;display:flex;flex-direction:column;gap:12px}
.dg-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.dg-badge{font-weight:900;font-size:20px;color:#3a0d55;background:linear-gradient(180deg,#ffe766,#ffb000);border-radius:12px;padding:4px 14px}
.dg-stname{font-weight:900;font-size:22px;color:#fff}
.dg-dots{display:flex;gap:6px;margin-left:auto}
.dg-dots i{width:14px;height:14px;border-radius:50%;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.35)}
.dg-dots i.done{background:#6dff9a;border-color:#6dff9a}.dg-dots i.now{background:#ffd23f;border-color:#fff;box-shadow:0 0 10px #ffd23f}
.dg-time{font:900 26px monospace;color:#ffd23f;min-width:64px;text-align:right}
.dg-bar{height:12px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden}
.dg-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#40f0ff,#6dff9a);transform-origin:left}
.dg-bar.low i{background:linear-gradient(90deg,#ff7b7b,#ffb000)}
.dg-tip{color:#cbb8ff;font-size:16px;text-align:center}
.dg-target{background:rgba(10,0,30,.75);border:3px solid #7B2FBE;border-radius:18px;padding:22px 16px 16px;text-align:center;min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.dg-cur{font-size:clamp(44px,6.5vw,84px);font-weight:900;color:#fff;letter-spacing:4px;text-shadow:0 0 18px rgba(64,240,255,.5);word-break:break-all;line-height:1.15}
.dg-cur .ok{color:#6dff9a}
.dg-cur.dgk{font-size:clamp(70px,10vw,130px)}
.dg-hint{font-size:20px;color:#bfb0e8;min-height:26px}
.dg-next{font-size:18px;color:rgba(255,255,255,.4)}
#dgIn{font-family:inherit;font-size:clamp(26px,3vw,38px);font-weight:900;text-align:center;padding:12px 16px;border-radius:14px;border:3px solid #7B2FBE;background:#fff;color:#2a0a3e;outline:none;width:100%;box-sizing:border-box}
#dgIn.ok{border-color:#2ecc71;background:#eaffef}#dgIn.bad{border-color:#ff4d4d;background:#ffecec;animation:dgShake .2s}
@keyframes dgShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.dg-foot{display:flex;justify-content:space-between;color:#bfb0e8;font-size:15px}
.dg-warn{color:#ffb000;font-weight:900;text-align:center;min-height:22px;font-size:17px}
.dg-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,0,25,.93);z-index:5}
.dg-card>div{text-align:center;color:#fff}
.dg-card b{display:block;font-size:clamp(34px,5vw,60px);color:#ffd23f;text-shadow:0 0 18px rgba(255,210,63,.6)}
.dg-card span{font-size:22px;color:#e8dcff}
/* 結果 */
.dg-res{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
@media (max-width:900px){.dg-res{grid-template-columns:1fr}}
.dg-rc{background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 14px;color:#fff;display:flex;flex-direction:column;gap:7px}
.dg-rc h4{margin:0;font-size:22px;color:#ffd23f;display:flex;justify-content:space-between;align-items:center}
.dg-star{color:#ffd23f;letter-spacing:2px;font-size:20px}.dg-star s{color:rgba(255,255,255,.2);text-decoration:none}
.dg-big{font-size:34px;font-weight:900;line-height:1.1}.dg-big small{font-size:15px;color:#cbb8ff;font-weight:700;margin-left:4px}
.dg-meta{font-size:14px;color:#cbb8ff}
.dg-sk{display:grid;grid-template-columns:5.5em 1fr 3.6em;gap:6px;align-items:center;font-size:14px}
.dg-sk .bar{height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}.dg-sk .bar i{display:block;height:100%}
.dg-sk em{font-style:normal;font-weight:900;text-align:right}
.dg-weak{display:flex;flex-wrap:wrap;gap:5px;align-items:center;font-size:14px;color:#cbb8ff}
.dg-weak b{background:rgba(255,123,123,.18);border:1px solid #ff7b7b;color:#fff;border-radius:7px;padding:1px 8px;font-size:16px}
.dg-rec{background:rgba(109,255,154,.1);border-left:4px solid #6dff9a;border-radius:6px;padding:6px 10px;font-size:15px;line-height:1.5}
.dg-cmp{font-size:14px;border-top:1px dashed rgba(255,255,255,.2);padding-top:6px;color:#e8dcff}
.dg-up{color:#6dff9a;font-weight:900}.dg-down{color:#ff7b7b;font-weight:900}
.dg-hist{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.dg-hist button{font-family:inherit;font-size:14px;font-weight:700;padding:5px 12px;border-radius:12px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#ddd;cursor:pointer}
.dg-hist button.on{background:#ffd23f;color:#3a0d55;border-color:#fff}
/* 教師報表 */
.dg-adm-t{width:100%;border-collapse:collapse;font-size:14px}
.dg-adm-t th,.dg-adm-t td{border-bottom:1px solid rgba(255,255,255,.1);padding:5px 6px;text-align:center;vertical-align:middle}
.dg-adm-t th{color:#ffd23f;position:sticky;top:0;background:#2a0750}
.dg-adm-t td.nm{text-align:left;white-space:nowrap}
.dg-adm-t .avg td{background:rgba(255,210,63,.1);font-weight:900}
.dg-adm-t button{font-family:inherit;font-size:12px;padding:2px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#eee;cursor:pointer;margin:1px}
.dg-cell small{display:block;color:#bfb0e8;font-size:11px}
#dgPv{position:fixed;inset:0;z-index:10050;background:rgba(5,0,15,.86);display:none;align-items:center;justify-content:center}
#dgPv.on{display:flex}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const scr = document.createElement('div'); scr.id = 'diagScreen'; scr.className = 'screen';
document.body.appendChild(scr);
const pv = document.createElement('div'); pv.id = 'dgPv'; document.body.appendChild(pv);
/* 畫面放大：依視窗大小把整個面板等比例放大（大螢幕、投影時字才夠大） */
function fit(){ const el = scr.firstElementChild; if(!el || !scr.classList.contains('active')) return; el.style.zoom = 1; const w = el.offsetWidth, h = el.offsetHeight; if(!w || !h) return;
  const z = Math.max(1, Math.min(innerWidth * .96 / w, innerHeight * .95 / h, 1.8)); el.style.zoom = z.toFixed(3); }
new MutationObserver(()=>requestAnimationFrame(fit)).observe(scr, {childList:true, attributes:true, attributeFilter:['class']});
addEventListener('resize', fit);
pv.onclick = e => { if(e.target===pv || e.target.closest('[data-pvclose]')) pv.classList.remove('on'); };

/* ═════════════ 施測階段、紀錄 ═════════════ */
let PHASE = 'pre';
async function loadPhase(){
  try{ const db = await getDB(); if(!db) return PHASE; const s = await db.doc('school/gacc').get(); const d = s.exists && s.data(); PHASE = d && ['pre','post','free'].includes(d.diag) ? d.diag : 'pre'; }catch(e){}
  return PHASE;
}
const myVoid = () => (Cloud && Cloud.dgv) || {};
const allRecs = () => { const a = lsGet('tf_diag', []); return Array.isArray(a) ? a : []; };
/* 某階段的正式紀錄：第一次、且沒有被老師重設 */
function official(list, ph, dgv){ dgv = dgv || {}; return (list||[]).filter(r=>r && r.ph===ph && !(dgv[ph] && r.t <= dgv[ph])).sort((a,b)=>a.t-b.t)[0] || null; }
function saveRec(rec){
  const list = allRecs(); list.push(rec);
  const keep = list.filter(r=>r.ph!=='free'), fr = list.filter(r=>r.ph==='free').slice(-8);   // 練習診斷只留最近 8 次
  lsSet('tf_diag', keep.concat(fr).sort((a,b)=>a.t-b.t));
}

/* ═════════════ 計分 ═════════════ */
function stAcc(s){ const n = (s.n||0) + (s.ty||0) + (s.sk||0); return n ? (s.n||0) / n : 0; }
function stEff(s){ return s.t ? Math.round((s.u||0) * 60 / s.t * stAcc(s)) : 0; }
function stRate(stage, s){ const e = stEff(s); let r = e >= stage.th[1] ? 2 : e >= stage.th[0] ? 1 : 0; if(r > 0 && stAcc(s) < .7) r--; return r; }
function summarize(rec){
  const out = {};
  SECS.forEach(sec=>{
    const ss = rec.s[sec.id]; if(!ss) return;
    let U = 0, T = 0, N = 0, TY = 0, SK = 0, han = 0, hanT = 0, ch = 0, chT = 0, mc = 0;
    const weak = {}, rates = {};
    sec.stages.forEach(stg=>{
      const s = ss[stg.id]; if(!s) return;
      U += s.u||0; T += s.t||0; N += s.n||0; TY += s.ty||0; SK += s.sk||0;
      rates[stg.id] = stRate(stg, s);
      if(sec.id==='zh' && !stg.key){ han += s.hc||0; hanT += s.t; }
      if(sec.id==='en' && !stg.key){ ch += s.cc||0; chT += s.t; }
      mc += s.mc||0;
      for(const k in (s.w||{})) weak[k] = (weak[k]||0) + s.w[k];
    });
    const acc = (N+TY+SK) ? N/(N+TY+SK) : 0, eff = T ? Math.round(U*60/T*acc) : 0;
    const stars = DG_STARS.reduce((a,[r,x])=>eff>=r ? x : a, 0);
    const o = {eff, acc:Math.round(acc*100), stars, rates};
    if(sec.id==='zh') o.cpm = hanT ? Math.round(han*60/hanT) : 0;                 // 每分鐘打對幾個國字
    if(sec.id==='en') o.wpm = chT ? Math.round(ch/5*60/chT) : 0;                  // WPM：每 5 個字元算 1 個字
    if(sec.id==='mx'){ const s = ss.mw || {}; o.cpm = Math.round(mc*60/(T||1)); if(s.swN && s.saN) o.swc = Math.round((s.swMs/s.swN - s.saMs/s.saN)/100)/10; }   // 換語言多花幾秒
    o.weak = Object.entries(weak).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,n])=>[k,n]);
    const first0 = sec.stages.find(g=>rates[g.id]===0), first1 = sec.stages.find(g=>rates[g.id]===1);
    o.rec = first0 ? first0.id : first1 ? first1.id : '';
    out[sec.id] = o;
  });
  return out;
}
const starHTML = n => `<span class="dg-star">${'★'.repeat(n)}<s>${'★'.repeat(5-n)}</s></span>`;
const headline = (id, m) => id==='zh' ? `${m.cpm}<small>字／分</small>` : id==='en' ? `${m.wpm}<small>WPM（字／分）</small>` : `${m.cpm}<small>字／分</small>`;
const headTxt = (id, m) => !m ? '—' : id==='en' ? `${m.wpm} WPM` : `${m.cpm} 字/分`;
function recText(sec, m){
  const g = sec.stages.find(x=>x.id===m.rec);
  const lv = n => `練習模式「${LANG_NAME[sec.lang]}・程度${'①②③④'[n-1]} ${lvName(sec.lang, n)}」`;
  if(!g) return `各項都很熟練！可以挑戰「挑戰模式」的困難難度，或到「挑戰模式 → 文本模式」練長篇文章。`;
  const why = m.rates[g.id]===0 ? `「${g.short}」還需要加強` : `「${g.short}」再練熟一點會更快`;
  return `${why}，建議從 ${lv(g.lv)} 開始練習。`;
}
function resultHTML(rec, base){
  const S = rec.sum || summarize(rec), B = base && (base.sum || summarize(base));
  const d = new Date(rec.t);
  return `<div class="dg-sub"><span class="dg-ph ${rec.ph==='free'?'free':''}">${PH_NAME[rec.ph]||''}</span>${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}${rec.who ? '　' + esc(rec.who) : ''}</div>
  <div class="dg-res">${SECS.map(sec=>{ const m = S[sec.id]; if(!m) return '';
    const sk = sec.stages.map(g=>{ const s = rec.s[sec.id][g.id] || {}, e = stEff(s), r = m.rates[g.id], pct = Math.min(100, Math.round(e / (g.th[1]*1.25) * 100));
      return `<span>${g.short}</span><span class="bar"><i style="width:${Math.max(3,pct)}%;background:${RATE_C[r]}"></i></span><em style="color:${RATE_C[r]}">${RATE[r]}</em>`; }).join('');
    const weak = m.weak.length ? `<div class="dg-weak">容易打錯：${m.weak.map(([k,n])=>`<b title="錯 ${n} 次">${esc(k===' ' ? '空白' : k)}</b>`).join('')}</div>` : '<div class="dg-weak">沒有特別容易打錯的字 👍</div>';
    const sw = sec.id==='mx' && m.swc!=null ? `<div class="dg-meta">換語言時平均${m.swc > 0.3 ? `<b style="color:#ffb000">多花 ${m.swc} 秒</b>才開始打（練習用 Shift 快速切換）` : '<b style="color:#6dff9a">切換很順</b>'}</div>` : '';
    let cmp = '';
    if(B && B[sec.id]){ const b = B[sec.id], dv = m.eff - b.eff, pc = b.eff ? Math.round(dv / b.eff * 100) : 0;
      cmp = `<div class="dg-cmp">和${PH_NAME[base.ph]}比：${headTxt(sec.id, b)} → ${headTxt(sec.id, m)}，有效打字量 <span class="${dv>=0?'dg-up':'dg-down'}">${dv>=0?'▲':'▼'} ${Math.abs(dv)}（${dv>=0?'+':''}${pc}%）</span></div>`; }
    return `<div class="dg-rc"><h4><span>${sec.icon} ${sec.name}</span>${starHTML(m.stars)}</h4>
      <div class="dg-big">${headline(sec.id, m)}</div>
      <div class="dg-meta">正確率 ${m.acc}%　有效打字量 ${m.eff} 鍵／分</div>${sw}
      <div class="dg-sk">${sk}</div>${weak}
      <div class="dg-rec">💡 ${recText(sec, m)}</div>${cmp}</div>`; }).join('')}</div>`;
}

/* ═════════════ 測驗流程 ═════════════ */
let R = null;   // 進行中的測驗
let composing = false, stale = null, lockT = 0;
function bg(){ scr.style.backgroundImage = `url("${typeof imgStage==='function' ? imgStage('rabbit') : ''}")`; }

async function openDiag(){
  bg(); await loadPhase(); R = null; renderIntro();
  show('diagScreen'); try{ Music.context(4); }catch(e){}
}
window.openDiag = openDiag;
function introPhase(){
  if(!Cloud) return {ph:'free', note:'目前是訪客，結果不會保存。要列入前測／後測請先「登入保存紀錄」。'};
  if(Cloud.local) return {ph:'free', note:(window.TF_NOLOGIN ? '免登入版：結果會存在這個瀏覽器，' : '單機版：結果會存在這台電腦，') + '可以隨時再做一次看看進步多少。'};
  if(PHASE==='free') return {ph:'free', note:'老師目前只開放練習診斷，這次結果不會列入前測／後測。'};
  const done = official(allRecs(), PHASE, myVoid());
  if(done) return {ph:'free', note:`你已經完成${PH_NAME[PHASE]}了，這次是練習診斷，不會改變${PH_NAME[PHASE]}成績。`};
  if(PHASE==='post' && !official(allRecs(), 'pre', myVoid())) return {ph:'post', note:'這次是後測（你沒有前測紀錄，老師報表會只顯示後測）。'};
  return {ph:PHASE, note:`這次是正式的${PH_NAME[PHASE]}，請認真做、不要看鍵盤，結果會給老師參考。`};
}
function renderIntro(){
  const ip = introPhase(), recs = allRecs();
  scr.innerHTML = `<div class="dg-box panel"><div class="checker"></div>
    <div class="h-title">🩺 打字能力診斷</div>
    <div class="dg-sub">本次：<span class="dg-ph ${ip.ph==='free'?'free':''}">${PH_NAME[ip.ph]}</span>　${esc(ip.note)}</div>
    <div class="dg-sub">共兩段（中打、英打）、約 4 分鐘。每一關有固定時間，時間到自動進下一關；打錯會變紅，改對就好。<br>中文的標點符號可打可不打；不會的題目可以按 <b>Tab</b> 跳過（會算錯一次）。中途按 Esc 離開，這次不會留下紀錄。</div>
    <div class="dg-secs">${SECS.map(sec=>`<div class="dg-sec"><h4>${sec.icon} ${sec.name}</h4><ul style="margin:0;padding-left:20px">${sec.stages.map(g=>`<li>${g.name}　${g.time} 秒</li>`).join('')}</ul></div>`).join('')}</div>
    <div class="dg-row">${recs.length ? '<button class="btn-sec" id="dgHist">📋 我的診斷紀錄</button>' : ''}<button class="btn-back" id="dgBack">◀ 返回</button><button class="btn-primary" id="dgGo">開始診斷！（Enter）</button></div>
  </div>`;
  $('#dgGo').onclick = ()=>{ Snd.ok(); start(ip.ph); };
  $('#dgBack').onclick = ()=>{ Snd.select(); show('menuScreen'); };
  if($('#dgHist')) $('#dgHist').onclick = ()=>{ Snd.select(); renderHistory(); };
}
function renderHistory(sel){
  const recs = allRecs().slice().sort((a,b)=>b.t-a.t); if(!recs.length) return renderIntro();
  const r = recs.find(x=>x.t===sel) || recs[0], v = myVoid();
  const base = r.ph==='pre' ? null : official(recs, 'pre', v) || (r.ph==='free' ? null : null);
  scr.innerHTML = `<div class="dg-box panel"><div class="checker"></div><div class="h-title">📋 我的診斷紀錄</div>
    <div class="dg-hist">${recs.map(x=>{ const d = new Date(x.t), vd = x.ph!=='free' && v[x.ph] && x.t <= v[x.ph]; return `<button data-t="${x.t}" class="${x===r?'on':''}">${PH_NAME[x.ph]}${vd?'（已重設）':''} ${d.getMonth()+1}/${d.getDate()}</button>`; }).join('')}</div>
    ${resultHTML(r, base && base!==r ? base : null)}
    <div class="dg-row"><button class="btn-back" id="dgBack">◀ 返回</button></div></div>`;
  scr.querySelectorAll('.dg-hist button').forEach(b=>b.onclick = ()=>{ Snd.select(); renderHistory(+b.dataset.t); });
  $('#dgBack').onclick = ()=>{ Snd.select(); renderIntro(); };
}

function start(ph){
  R = {ph, si:0, gi:-1, s:{}, phase:'secIntro', t0:Date.now()};
  scr.innerHTML = `<div class="dg-run panel" id="dgRun"><div class="checker"></div>
    <div class="dg-top"><span class="dg-badge" id="dgSecB"></span><span class="dg-stname" id="dgStN"></span><span class="dg-dots" id="dgDots"></span><span class="dg-time" id="dgTime"></span></div>
    <div class="dg-bar" id="dgBar"><i id="dgBarI"></i></div>
    <div class="dg-tip" id="dgTip"></div>
    <div class="dg-target"><div class="dg-cur" id="dgCur"></div><div class="dg-hint" id="dgHint"></div><div class="dg-next" id="dgNext"></div></div>
    <div class="dg-warn" id="dgWarn"></div>
    <input id="dgIn" autocomplete="off" autocapitalize="none" spellcheck="false">
    <div class="dg-foot"><span>Tab 跳過　Esc 離開</span><span id="dgCnt"></span></div>
  </div><div class="dg-card" id="dgCard" style="display:none"><div id="dgCardIn"></div></div>`;
  bindInput(); secIntro();
}
const SEC = () => SECS[R.si], STG = () => SEC().stages[R.gi];
function card(html, btn){
  const c = $('#dgCard'); $('#dgCardIn').innerHTML = html + (btn ? `<div style="margin-top:22px"><button class="btn-primary" id="dgCardGo">${btn}</button></div>` : ''); c.style.display = 'flex';
  if(btn) $('#dgCardGo').onclick = ()=>cardGo();
}
function cardGo(){ if(R && R.phase==='secIntro'){ Snd.ok(); $('#dgCard').style.display = 'none'; R.gi = -1; nextStage(); } }
function secIntro(){
  const sec = SEC(); R.phase = 'secIntro'; R.s[sec.id] = R.s[sec.id] || {};
  $('#dgSecB').textContent = `${sec.icon} ${sec.name}`; $('#dgStN').textContent = ''; $('#dgTime').textContent = ''; $('#dgTip').textContent = ''; $('#dgCur').textContent = ''; $('#dgHint').textContent = ''; $('#dgNext').textContent = ''; $('#dgCnt').textContent = '';
  dots();
  card(`<span>第 ${R.si+1} 段（共 ${SECS.length} 段）</span><b>${sec.icon} ${sec.name}</b><span>${sec.stages.map(g=>`${g.name} ${g.time}秒`).join('　→　')}</span><div style="margin-top:16px;font-size:24px;color:#ffd23f;font-weight:900">⌨️ ${sec.ime}</div>`, '準備好了，開始！（Enter）');
  $('#dgIn').blur();
}
function dots(){ const sec = SEC(); $('#dgDots').innerHTML = sec.stages.map((g,i)=>`<i class="${i < R.gi ? 'done' : i===R.gi ? 'now' : ''}" title="${g.name}"></i>`).join(''); }
function nextStage(){
  R.gi++; const sec = SEC();
  if(R.gi >= sec.stages.length){   // 這一段結束
    R.si++; if(R.si >= SECS.length) return finish();
    return secIntro();
  }
  const g = STG(); R.phase = 'card';
  R.cur = {u:0, n:0, ty:0, sk:0, hc:0, cc:0, mc:0, w:{}, t:g.time, swN:0, swMs:0, saN:0, saMs:0};
  R.idx = 0; R.typed = '';
  $('#dgStN').textContent = `第 ${R.gi+1} 關：${g.name}`; $('#dgTip').textContent = g.tip; dots();
  $('#dgTime').textContent = g.time; $('#dgBarI').style.transform = 'scaleX(1)'; $('#dgBar').classList.remove('low');
  $('#dgCur').textContent = ''; $('#dgHint').textContent = ''; $('#dgNext').textContent = ''; $('#dgWarn').textContent = ''; $('#dgCnt').textContent = '';
  card(`<span>${SEC().icon} ${SEC().name}・第 ${R.gi+1} 關</span><b>${g.name}</b><span>${g.time} 秒　${g.tip}</span>`);
  Snd.count(false);
  setTimeout(()=>{ if(!R || R.phase!=='card' || R.quitAsk) return; $('#dgCard').style.display = 'none'; begin(); }, 1700);
}
function begin(){
  const g = STG(), inp = $('#dgIn');
  R.phase = 'run'; R.err = false; R.left = g.time * 1000; R.last = performance.now(); R.paused = false;
  inp.value = ''; inp.className = ''; inp.readOnly = !!g.key; inp.placeholder = g.key ? '直接按鍵（不用選字）' : '在這裡打字';
  showItem(); Snd.count(true);
  setTimeout(()=>inp.focus(), 30);
  cancelAnimationFrame(R.raf); R.raf = requestAnimationFrame(tick);
}
function tick(now){
  if(!R || R.phase!=='run') return;
  if(!R.paused){ R.left -= now - R.last; }
  R.last = now;
  const g = STG(), left = Math.max(0, R.left);
  $('#dgTime').textContent = Math.ceil(left/1000); $('#dgBarI').style.transform = `scaleX(${left/(g.time*1000)})`; $('#dgBar').classList.toggle('low', left < 5000);
  if(left <= 0){ endStage(); return; }
  R.raf = requestAnimationFrame(tick);
}
const item = (k=0) => { const it = STG().items; return it[(R.idx + k) % it.length]; };
function showItem(){
  const g = STG(), it = item(), nx = item(1);
  const cur = $('#dgCur'); cur.className = 'dg-cur' + (g.key ? ' dgk' : '');
  cur.textContent = it.w;
  $('#dgHint').textContent = g.id==='zi' ? `（${it.h}）` : g.key ? '' : it.h || '';
  $('#dgNext').textContent = g.key ? '' : '下一題：' + nx.w;
  $('#dgCnt').textContent = `答對 ${R.cur.n} 題`;
  R.shown = performance.now(); R.first = 0;
  const L = langOf(it.w), pl = R.idx > 0 ? langOf(item(-1).w) : L; R.sw = R.idx > 0 && L!==pl;
}
function paintTyped(){   // 長句子：打對的部分變綠
  const g = STG(); if(g.key) return; const it = item(), cur = $('#dgCur');
  const p = R.okLen || 0; if(!p){ cur.textContent = it.w; return; }
  const a = [...it.w]; let n = 0, i = 0;
  for(; i < a.length && n < p; i++){ if(langOf(it.w)==='en' || nz(a[i], g, it)) n++; }   // 不用打的空白、標點不算
  cur.innerHTML = `<span class="ok">${esc(a.slice(0,i).join(''))}</span>${esc(a.slice(i).join(''))}`;
}
function markFirst(){ if(R && R.phase==='run' && !R.first) R.first = performance.now(); }
function hit(){
  const g = STG(), it = item(), s = R.cur;
  s.n++; s.u += units(it.w); s.hc += [...it.w].filter(isHan).length; s.cc += it.w.length; s.mc += mixN(it.w);
  if(g.id==='mw' && R.first){ const ms = R.first - R.shown; if(R.sw){ s.swN++; s.swMs += ms; } else { s.saN++; s.saMs += ms; } }
  Snd.ok(); R.idx++; R.okLen = 0; showItem();
}
function miss(want){
  const s = R.cur; s.ty++; if(want) s.w[want] = (s.w[want]||0) + 1;
  Snd.typo(); const inp = $('#dgIn'); inp.className = 'bad'; clearTimeout(miss.t); if(!(R && R.err)) miss.t = setTimeout(()=>{ if(inp.className==='bad') inp.className = ''; }, 260);
}
function skip(){
  if(!R || R.phase!=='run') return; const s = R.cur, it = item(), g = STG();
  s.sk++; const want = g.key ? it.w : [...it.w][R.okLen||0]; if(want && !/\s/.test(want)) s.w[want] = (s.w[want]||0) + 1;
  Snd.typo(); R.idx++; R.okLen = 0; R.err = false; $('#dgWarn').textContent = ''; const inp = $('#dgIn'); inp.value = ''; inp.className = ''; showItem();
}
function endStage(){
  const g = STG(), s = R.cur;
  if(!g.key && R.okLen){ const it = item(), part = [...nz(it.w, g, it)].slice(0, R.okLen).join(''); s.u += units(part); s.hc += [...part].filter(isHan).length; s.cc += part.length; s.mc += mixN(part); }   // 時間到：打對一半的句子也算
  R.s[SEC().id][g.id] = s; R.phase = 'between'; $('#dgIn').value = ''; $('#dgIn').blur();
  nextStage();
}
function finish(){
  R.phase = 'done'; cancelAnimationFrame(R.raf);
  const rec = {t:Date.now(), ph:R.ph, v:2, dur:Math.round((Date.now()-R.t0)/1000), s:R.s};
  rec.sum = summarize(rec);
  const base = rec.ph==='post' ? official(allRecs(), 'pre', myVoid()) : rec.ph==='free' ? (official(allRecs(), 'post', myVoid()) || official(allRecs(), 'pre', myVoid())) : null;
  if(Cloud) saveRec(rec);
  if(window.achAdd){ let w = 0; SECS.forEach(sec=>sec.stages.forEach(g=>{ const x = R.s[sec.id] && R.s[sec.id][g.id]; if(x) w += x.n||0; })); achAdd({words:w, games:1}); setTimeout(()=>window.achCheck && achCheck(), 1500); }   // 成就
  Snd.win();
  scr.innerHTML = `<div class="dg-box panel"><div class="checker"></div><div class="h-title">🩺 診斷結果</div>
    ${resultHTML(rec, base)}
    <div class="dg-note">${Cloud ? (rec.ph==='free' ? '✓ 已存成練習診斷紀錄' : `✓ ${PH_NAME[rec.ph]}紀錄已保存，老師可以在管理者後台看到`) : '訪客模式：這次結果沒有保存'}</div>
    <div class="dg-row"><button class="btn-sec" id="dgAgain">🔁 再診斷一次</button><button class="btn-primary" id="dgMenu">回主選單（Enter）</button></div></div>`;
  $('#dgAgain').onclick = ()=>{ Snd.select(); openDiag(); };
  $('#dgMenu').onclick = ()=>{ Snd.select(); R = null; show('menuScreen'); };
}
function quitAsk(){
  if(!R || !['run','card','secIntro'].includes(R.phase)) return;
  R.paused = true; const was = R.phase;
  const c = $('#dgCard'); c.style.display = 'flex';
  $('#dgCardIn').innerHTML = `<b>要離開診斷嗎？</b><span>中途離開，這次不會留下紀錄。</span><div style="margin-top:22px;display:flex;gap:14px;justify-content:center"><button class="btn-primary" id="dgStay">繼續作答（Enter）</button><button class="btn-back" id="dgLeave">離開（Esc）</button></div>`;
  R.quitAsk = was;
  $('#dgStay').onclick = stay; $('#dgLeave').onclick = leave;
}
function stay(){ if(!R) return; const was = R.quitAsk; R.quitAsk = null;
  if(was==='run'){ $('#dgCard').style.display = 'none'; R.paused = false; R.last = performance.now(); $('#dgIn').focus(); }
  else if(was==='secIntro') secIntro();
  else { $('#dgCard').style.display = 'none'; begin(); }
}
function leave(){ if(R){ cancelAnimationFrame(R.raf); } R = null; Snd.select(); openDiag(); }

/* ── 輸入 ── */
function evalText(final){
  if(!R || R.phase!=='run' || R.paused) return;
  const g = STG(); if(g.key) return;
  const inp = $('#dgIn'), it = item();
  if(stale && performance.now() < stale.until && stale.w && inp.value.trim().startsWith(stale.w)) inp.value = inp.value.trim().slice(stale.w.length);
  const raw = inp.value; let v = clean(raw, it);
  const L = langOf(it.w);
  if(L==='en' && /[㐀-鿿㄀-ㄯ]/.test(raw)){ $('#dgWarn').textContent = '⚠ 現在是中文輸入，請按 Shift 切換成英文'; inp.value = ''; return; }
  if(L==='zh' && /[a-zA-Z]{2,}/.test(raw) && !composing){ $('#dgWarn').textContent = '⚠ 看起來是英文輸入，請按 Shift 切換回注音'; }
  if(!nz(v, g, it)){ inp.className = ''; R.err = false; if(L==='en') $('#dgWarn').textContent = ''; return; }
  const tgt = nz(it.w, g, it), vv = nz(v, g, it);
  if(vv===tgt){
    $('#dgWarn').textContent = '';
    if(L!=='en'){ stale = {w:inp.value.trim(), until:performance.now()+2500}; inp.blur(); inp.value = ''; setTimeout(()=>{ inp.value = ''; if(R && R.phase==='run') inp.focus(); }, 0); }
    else inp.value = '';
    inp.className = 'ok'; setTimeout(()=>{ if(inp.className==='ok') inp.className = ''; }, 200);
    R.err = false; $('#dgWarn').textContent = ''; hit(); return;
  }
  if(tgt.startsWith(vv)){ inp.className = ''; R.err = false; R.okLen = [...vv].length; paintTyped(); if(!final) Snd.key(); return; }
  /* 打錯：記下應該打的那個字，保留前面打對的部分 */
  let p = 0; const a = [...tgt], b = [...vv]; while(p < a.length && p < b.length && a[p]===b[p]) p++;
  if(L==='en'){   // 英文：一次打錯只算一次，輸入框變紅、等學生按 Backspace 改掉（不自動擦，打字快的人後面打的字才不會被吃掉）
    if(!R.err){ R.err = true; const want = a[p] && a[p]!==' ' ? a[p] : ''; miss((want||'').toLowerCase()); }
    inp.className = 'bad'; R.okLen = p; paintTyped(); $('#dgWarn').textContent = '打錯了：按 Backspace 把紅色的部分刪掉再繼續'; return;
  }
  if(performance.now() < lockT) return; lockT = performance.now() + 250;
  const want = a[p] && a[p]!==' ' ? a[p] : ''; miss(L==='en' ? (want||'').toLowerCase() : want);
  let keep = ''; for(let i = raw.length; i > 0; i--){ const q = nz(clean(raw.slice(0,i), it), g, it); if(q && tgt.startsWith(q)){ keep = raw.slice(0,i); break; } }
  R.okLen = keep ? [...nz(clean(keep, it), g, it)].length : 0; paintTyped();
  setTimeout(()=>{ if(R && R.phase==='run'){ inp.value = keep; } }, 260);
}
function keyStage(e){
  const inp = $('#dgIn'), g = STG(), it = item(); let k;
  if(e.ctrlKey && !e.altKey && !e.metaKey){ if(['Control','Shift'].includes(e.key)) return; const c = codeChar(e.code, e.shiftKey); if(!c) return; e.preventDefault(); k = 'ctrl+' + c; }
  else {
    if(['Shift','CapsLock','Enter','Backspace','Control','Alt','Meta'].includes(e.key)) return;
    k = e.key; if(!k || k.length!==1 || k==='Process' || e.keyCode===229) k = codeChar(e.code, e.shiftKey);
    e.preventDefault(); if(!k) return;
    if(ZY2KEY[k]) k = ZY2KEY[k];
  }
  markFirst();
  let want = keyOf(it);
  if(!g.cs && /^[A-Z]$/.test(k) && want===k.toLowerCase()) k = k.toLowerCase();   // 小寫關：Caps Lock 不算錯
  inp.value = KEY2ZY_SHOW[k] && ZY2KEY[it.w] ? KEY2ZY_SHOW[k] : k.startsWith('ctrl+') ? 'Ctrl+' + k.slice(5) : k===' ' ? '␣' : k;
  if(k===want){ inp.className = 'ok'; hit(); }
  else { miss(it.w); }
  clearTimeout(keyStage.t); keyStage.t = setTimeout(()=>{ inp.value = ''; if(inp.className==='ok') inp.className = ''; }, 200);
}
function bindInput(){
  const inp = $('#dgIn');
  inp.addEventListener('compositionstart', ()=>{ composing = true; markFirst(); });
  inp.addEventListener('compositionend', ()=>{ composing = false; if(R && R.phase==='run' && STG().key){ inp.value = ''; return; } setTimeout(()=>evalText(true), 0); });
  inp.addEventListener('input', e=>{ if(!R || R.phase!=='run' || STG().key) return; if(e.isComposing || composing) return; evalText(false); });
  inp.addEventListener('keydown', e=>{
    if(!R) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); quitAsk(); return; }
    if(R.phase!=='run' || R.paused) return;
    if(e.key==='Tab'){ e.preventDefault(); skip(); return; }
    const g = STG();
    if(g.key){ if(e.isComposing) return; keyStage(e); return; }
    if(e.isComposing || e.keyCode===229){ markFirst(); return; }
    if(!['Shift','Control','Alt','Meta','CapsLock'].includes(e.key)) markFirst();
    if(e.ctrlKey && !e.altKey && !e.metaKey){ const c = codeChar(e.code, e.shiftKey), zp = ZH_P[c];
      if(zp && langOf(item().w)!=='en'){ e.preventDefault(); const a0 = inp.selectionStart ?? inp.value.length, b0 = inp.selectionEnd ?? a0; inp.value = inp.value.slice(0,a0) + zp + inp.value.slice(b0); inp.selectionStart = inp.selectionEnd = a0 + 1; evalText(false); return; } }
    if(e.key==='Enter'){ e.preventDefault(); evalText(true); }
  });
  $('#dgRun').addEventListener('mousedown', e=>{ if(e.target.tagName!=='BUTTON') setTimeout(()=>{ if(R && R.phase==='run') inp.focus(); }, 0); });
}
/* 畫面上的按鍵（不在輸入框時） */
document.addEventListener('keydown', e=>{
  if(cur!=='diagScreen' || e.isComposing || e.keyCode===229) return;
  if(!e.isTrusted && R && R.phase!=='done') return;   // 遊戲把 Backspace 轉成 Esc：作答中不要因為按 Backspace 跳出「要離開嗎」
  if(document.activeElement && document.activeElement.id==='dgIn' && R && R.phase==='run') return;
  if(R && R.quitAsk){ if(e.key==='Enter'){ e.preventDefault(); stay(); } else if(e.key==='Escape'){ e.preventDefault(); leave(); } return; }
  if(R && R.phase==='secIntro'){ if(e.key==='Enter'){ e.preventDefault(); cardGo(); } else if(e.key==='Escape'){ e.preventDefault(); quitAsk(); } return; }
  if(R && (R.phase==='card' || R.phase==='run')){ if(e.key==='Escape'){ e.preventDefault(); quitAsk(); } return; }
  if(R && R.phase==='done'){ if(e.key==='Enter'){ e.preventDefault(); $('#dgMenu').click(); } else if(e.key==='Escape'){ e.preventDefault(); $('#dgMenu').click(); } return; }
  if(!R){ if(e.key==='Enter' && $('#dgGo')){ e.preventDefault(); $('#dgGo').click(); } else if(e.key==='Escape'){ e.preventDefault(); $('#dgBack').click(); } }
});

/* ═════════════ 教師管理：🩺 打字診斷 ═════════════ */
const tabs = document.querySelector('#admOv .acc-tabs'), sec0 = document.querySelector('#admOv .adm-sec[data-sec="ga"]');
if(tabs && sec0){
  const tb = document.createElement('button'); tb.className = 'adm-tab'; tb.dataset.at = 'diag'; tb.textContent = '🩺 打字診斷'; tabs.appendChild(tb);
  const box = document.createElement('div'); box.className = 'adm-sec'; box.dataset.sec = 'diag'; box.style.display = 'none';
  box.innerHTML = `<div class="adm-note">學生從主選單「🩺 打字診斷」作答（中打、英打兩段，約 4 分鐘）。每位學生的前測、後測各記第一次；之後再做都算「練習診斷」，不影響報表。學生缺考或中途出狀況，可以按「重設」讓他重做（學生要重新登入）。</div>
    <div class="adm-form"><b>目前施測階段</b><select id="dgPh" class="adm-sel"><option value="pre">前測</option><option value="post">後測</option><option value="free">只開放練習（不列入）</option></select><button class="btn-primary" id="dgPhSave">💾 儲存</button>
      <b>班級</b><select id="dgCls" class="adm-sel"></select><button class="btn-sec" id="dgCsv">⬇ 匯出 CSV（Excel）</button></div>
    <div id="dgAdm" style="max-height:52vh;overflow:auto"></div>`;
  sec0.parentNode.insertBefore(box, sec0.nextSibling);
  tb.onclick = ()=>{ document.querySelectorAll('#admOv .adm-tab').forEach(x=>x.classList.toggle('on', x===tb)); document.querySelectorAll('#admOv .adm-sec').forEach(x=>x.style.display = x.dataset.sec==='diag' ? '' : 'none'); admRender(); };
  $('#dgPhSave').onclick = phSave; $('#dgCls').onchange = admRender; $('#dgCsv').onclick = csvOut;
}
async function phSave(){
  const v = $('#dgPh').value;
  try{ const db = await getDB(); const s = await db.doc('school/gacc').get(); const d = (s.exists && s.data()) || {};
    await db.doc('school/gacc').set({...d, diag:v, t:Date.now()}); PHASE = v; if(typeof GACC!=='undefined' && GACC) GACC.diag = v;
    admMsg(`✓ 施測階段已改成「${PH_NAME[v]==='練習診斷' ? '只開放練習' : PH_NAME[v]}」`, true); }
  catch(e){ admMsg('儲存失敗：' + (e && e.message || e)); }
}
function rowRecs(r){ const l = ((r.save||{}).tf_diag) || [], v = r.dgv || {}; return {pre:official(l, 'pre', v), post:official(l, 'post', v), n:l.length}; }
const sumOf = rec => rec ? (rec.sum || summarize(rec)) : null;
function cell(a, b, id){
  const A = a && a[id], B = b && b[id];
  if(!A && !B) return '<td>—</td><td>—</td><td>—</td>';
  const f = m => m ? `${headTxt(id, m)} ${'★'.repeat(m.stars)}<small>正確 ${m.acc}%</small>` : '—';
  if(!B) return `<td class="dg-cell">${f(A)}</td><td class="dg-cell">—</td><td>—</td>`;
  if(!A) return `<td class="dg-cell">—</td><td class="dg-cell">${f(B)}</td><td>—</td>`;
  const dv = B.eff - A.eff, pc = A.eff ? Math.round(dv / A.eff * 100) : 0;
  return `<td class="dg-cell">${f(A)}</td><td class="dg-cell">${f(B)}</td><td class="${dv>=0?'dg-up':'dg-down'}">${dv>=0?'+':''}${pc}%</td>`;
}
function admRows2(){ const c = $('#dgCls') ? $('#dgCls').value : ''; return (typeof admRows!=='undefined' ? admRows : []).filter(r=>!c || String(r.cls)===c); }
async function admRender(){
  const sel = $('#dgCls'); if(!sel) return; clsOpts(sel);
  await loadPhase(); $('#dgPh').value = PHASE;
  const rows = admRows2(), box = $('#dgAdm');
  if(!rows.length){ box.innerHTML = '<div class="adm-note">沒有學生帳號</div>'; return; }
  const agg = {pre:{zh:[],en:[]}, post:{zh:[],en:[]}};
  const body = rows.map(r=>{ const x = rowRecs(r), A = sumOf(x.pre), B = sumOf(x.post);
    ['zh','en'].forEach(k=>{ if(A && A[k]) agg.pre[k].push(A[k]); if(B && B[k]) agg.post[k].push(B[k]); });
    return `<tr data-id="${esc(r.id)}"><td>${esc(r.seat)}</td><td class="nm">${esc(r.cls)} 班 ${esc(r.seat)} 號 ${esc(r.name||'')}</td>${cell(A,B,'zh')}${cell(A,B,'en')}
      <td>${x.pre||x.post ? '<button data-a="pv">👁 詳細</button>' : ''}${x.pre ? '<button data-a="vpre">重設前測</button>' : ''}${x.post ? '<button data-a="vpost">重設後測</button>' : ''}</td></tr>`; }).join('');
  const avg = (l, id) => { if(!l.length) return null; const m = {eff:0, acc:0, stars:0, cpm:0, wpm:0}; l.forEach(x=>{ for(const k in m) m[k] += x[k]||0; }); for(const k in m) m[k] = Math.round(m[k]/l.length); m.stars = Math.round(m.stars); return m; };
  const av = {pre:{}, post:{}}; ['zh','en'].forEach(k=>{ av.pre[k] = avg(agg.pre[k]); av.post[k] = avg(agg.post[k]); });
  const padA = id => cell(av.pre, av.post, id);
  box.innerHTML = `<table class="dg-adm-t"><thead><tr><th rowspan="2">座號</th><th rowspan="2">學生</th><th colspan="3">🀄 中打</th><th colspan="3">🔤 英打</th><th rowspan="2"></th></tr>
    <tr>${'<th>前測</th><th>後測</th><th>進步</th>'.repeat(2)}</tr></thead><tbody>
    <tr class="avg"><td></td><td class="nm">平均（前測 ${agg.pre.zh.length} 人／後測 ${agg.post.zh.length} 人）</td>${padA('zh')}${padA('en')}<td></td></tr>${body}</tbody></table>
    <div class="adm-note">中打：每分鐘打對的字數；英打：WPM（每分鐘字數，5 個字元算 1 字）。★ 依國小標準換算（有效打字量＝打字量 × 正確率；中打約每分鐘 2／4／6.5／10／15 字為一～五星）。進步％以有效打字量計算。</div>`;
  box.querySelectorAll('button[data-a]').forEach(b=>b.onclick = ()=>{ const r = admRows.find(x=>x.id===b.closest('tr').dataset.id); if(!r) return;
    if(b.dataset.a==='pv') preview(r); else voidRec(r, b.dataset.a==='vpre' ? 'pre' : 'post', b); });
}
function preview(r){
  const x = rowRecs(r), who = `${r.cls} 班 ${r.seat} 號 ${r.name||''}`;
  const a = x.pre ? Object.assign({}, x.pre, {who}) : null, b = x.post ? Object.assign({}, x.post, {who}) : null;
  pv.innerHTML = `<div class="dg-box panel" style="max-height:92vh"><div class="checker"></div><div class="h-title">🩺 ${esc(who)}</div>
    ${b ? resultHTML(b, a) : ''}${a ? (b ? '<div class="dg-note" style="margin-top:6px">▼ 前測</div>' : '') + resultHTML(a, null) : ''}
    <div class="dg-row"><button class="btn-sec" data-pvclose>關閉</button></div></div>`;
  pv.classList.add('on');
}
async function voidRec(r, ph, b){
  if(b.dataset.sure!=='1'){ b.dataset.sure = '1'; b.textContent = `確定重設${PH_NAME[ph]}？`; setTimeout(()=>{ b.dataset.sure = ''; b.textContent = `重設${PH_NAME[ph]}`; }, 3000); return; }
  const dgv = Object.assign({}, r.dgv || {}, {[ph]:Date.now()});
  try{ const db = await getDB(); await db.collection('accounts').doc(r.id).update({dgv}); r.dgv = dgv; admMsg(`✓ 已重設 ${r.cls} 班 ${r.seat} 號的${PH_NAME[ph]}，學生重新登入後就能再做一次`, true); admRender(); }
  catch(e){ admMsg('重設失敗：' + (e && e.message || e)); }
}
function csvOut(){
  const rows = admRows2(); if(!rows.length) return admMsg('沒有學生');
  const cols = [];   // [欄名, (前後測摘要)=>值]
  ['pre','post'].forEach(ph=>SECS.forEach(sec=>{
    const P = PH_NAME[ph] + '_' + sec.name, M = S => S[ph] && S[ph][sec.id];
    cols.push([P + (sec.id==='en' ? '_WPM' : '_字每分'), S=>{ const m = M(S); return m && (sec.id==='en' ? m.wpm : m.cpm); }]);
    cols.push([P + '_正確率%', S=>{ const m = M(S); return m && m.acc; }], [P + '_有效打字量', S=>{ const m = M(S); return m && m.eff; }], [P + '_星等', S=>{ const m = M(S); return m && m.stars; }]);
    sec.stages.forEach(g=>cols.push([P + '_' + g.short, S=>{ const m = M(S); return m && RATE[m.rates[g.id]]; }]));
    if(sec.id==='mx') cols.push([P + '_換語言多花秒數', S=>{ const m = M(S); return m && m.swc; }]);
    cols.push([P + '_容易打錯', S=>{ const m = M(S); return m && m.weak.map(x=>x[0]).join(' '); }]);
  }));
  const dt = rec => { if(!rec) return ''; const d = new Date(rec.t); return `${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`; };
  const out = [['班級','座號','姓名','前測日期','後測日期'].concat(cols.map(c=>c[0]))];
  rows.forEach(r=>{ const x = rowRecs(r), S = {pre:sumOf(x.pre), post:sumOf(x.post)};
    out.push([r.cls, r.seat, r.name||'', dt(x.pre), dt(x.post)].concat(cols.map(c=>{ const v = c[1](S); return v==null ? '' : v; }))); });
  csvDown(`打字診斷_${$('#dgCls').value || '全校'}.csv`, out);
}
window.dgAdmRender = ()=>{ if($('#dgAdm') && document.querySelector('#admOv .adm-tab.on[data-at="diag"]')) admRender(); };
window.DIAG = {SECS, summarize, official};
})();
