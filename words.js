// ════════════════════════════════════════════════════════════
// 中英快打 字庫（老師改版時在這裡加字）
//
// 格式：['要打的字', '對照提示'],   ← 每個字一行，最後要有逗號
//   中文字：WORDS.zh；英文字：WORDS.en
//   每種語言分三級，遊戲依「難度」取用：
//     簡單＝第1級　普通＝第1＋2級　困難＝第2＋3級
//     （金色大絕招方塊會從較難的級別挑）
//
// 遊戲的「程度」由簡單到難（開始遊戲時選）：
//   中文：①注音符號＋標點　②單字（自動從下面的詞拆字）　③詞語（WORDS.zh）　④句子（SENTENCES.zh）
//   英文：①小寫字母＋符號　②大小寫交錯　③英文單字（WORDS.en）　④英文句子（SENTENCES.en）
//   「速度」選簡單／普通／困難時，詞語和單字分別取用第1級／第1＋2級／第2＋3級。
// 注意：同一級裡不要放重複的字；改完存檔後重新整理網頁即可。
// ════════════════════════════════════════════════════════════
const WORDS = {
  zh: [
    [ // 第1級：兩字詞
      ['打字','typing'],['快速','fast'],['勝利','victory'],['英雄','hero'],['戰鬥','battle'],['力量','power'],
      ['冒險','adventure'],['鍵盤','keyboard'],['練習','practice'],['臺灣','Taiwan'],['夢想','dream'],['努力','effort'],
      ['閃電','lightning'],['智慧','wisdom'],['天空','sky'],['星星','star'],['勇氣','courage'],['朋友','friend'],
      ['學校','school'],['老師','teacher'],['同學','classmate'],['快樂','happy'],['音樂','music'],['運動','sports'],
      ['蘋果','apple'],['香蕉','banana'],['西瓜','watermelon'],['太陽','sun'],['月亮','moon'],['大海','sea'],
      ['森林','forest'],['花園','garden'],['火車','train'],['飛機','airplane'],['電腦','computer'],['手機','phone'],
      ['書本','book'],['鉛筆','pencil'],['顏色','color'],['紅色','red'],['藍色','blue'],['綠色','green'],
      ['黃色','yellow'],['動物','animal'],['老虎','tiger'],['獅子','lion'],['兔子','rabbit'],['狐狸','fox'],
      ['熊貓','panda'],['企鵝','penguin'],['松鼠','squirrel'],['小狗','puppy'],['小貓','kitten'],['珍珠','pearl'],
      ['奶茶','milk tea'],['夜市','night market'],['寶石','gem'],['方塊','block'],['爆炸','explode'],['連擊','combo'],
      ['冠軍','champion'],['加油','go for it'],['謝謝','thank you'],['早安','good morning'],['晚安','good night'],
      ['春天','spring'],['夏天','summer'],['秋天','autumn'],['冬天','winter'],['彩虹','rainbow'],['河流','river'],
    ],
    [ // 第2級：三、四字詞
      ['好朋友','good friend'],['打字高手','typing master'],['一起加油','let us go'],['認真學習','study hard'],
      ['團隊合作','teamwork'],['保護森林','protect forests'],['美麗彩虹','beautiful rainbow'],['迎接挑戰','face the challenge'],
      ['小小勇士','little warrior'],['天天進步','improve daily'],['動物朋友','animal friends'],['珍珠奶茶','bubble tea'],
      ['櫻花盛開','cherry blossoms'],['充滿希望','full of hope'],['快樂成長','grow happily'],['電腦教室','computer lab'],
      ['中英快打','Type & Fight'],['夜市小吃','night snacks'],['鍵盤高手','keyboard master'],['閃電連擊','lightning combo'],
      ['彩色寶石','colorful gems'],['森林探險','forest adventure'],['月光書院','moonlight academy'],['霓虹夜市','neon night market'],
      ['冰雪世界','ice world'],['蜂蜜蛋糕','honey cake'],['天空之城','sky city'],['勇敢的心','brave heart'],
      ['圖書館','library'],['游泳池','swimming pool'],['腳踏車','bicycle'],['巧克力','chocolate'],
    ],
    [ // 第3級：成語
      ['一心一意','wholeheartedly'],['全力以赴','give it all'],['熟能生巧','practice makes perfect'],['學無止境','never stop learning'],
      ['再接再厲','keep it up'],['日積月累','day by day'],['百發百中','never miss'],['勇往直前','forge ahead'],
      ['堅持到底','never give up'],['精益求精','keep improving'],['腳踏實地','down to earth'],['專心一致','stay focused'],
      ['有始有終','finish what you start'],['自強不息','always strive'],['齊心協力','work together'],['眼明手快','quick and sharp'],
      ['一鼓作氣','in one go'],['突飛猛進','rapid progress'],['循序漸進','step by step'],['迎刃而解','easily solved'],
    ],
  ],
  en: [
    [ // 第1級：3～5 個字母
      ['cat','貓'],['dog','狗'],['fox','狐狸'],['sun','太陽'],['sky','天空'],['star','星星'],['moon','月亮'],
      ['book','書'],['pen','筆'],['red','紅色'],['blue','藍色'],['green','綠色'],['apple','蘋果'],['happy','快樂'],
      ['music','音樂'],['power','力量'],['speed','速度'],['brave','勇敢'],['magic','魔法'],['tiger','老虎'],
      ['ninja','忍者'],['flame','火焰'],['storm','風暴'],['sword','劍'],['combo','連擊'],['guard','防禦'],
      ['punch','出拳'],['dodge','閃避'],['skill','技能'],['jump','跳'],['run','跑'],['kick','踢'],['win','贏'],
      ['hero','英雄'],['gem','寶石'],['block','方塊'],['smile','微笑'],['water','水'],['fire','火'],['tree','樹'],
      ['bird','鳥'],['fish','魚'],['milk','牛奶'],['cake','蛋糕'],['rain','雨'],['snow','雪'],['wind','風'],
      ['cloud','雲'],['train','火車'],['plane','飛機'],['panda','熊貓'],['lion','獅子'],['bear','熊'],
      ['otter','水獺'],['robot','機器人'],['dream','夢想'],['light','光'],['night','夜晚'],['dance','跳舞'],
      ['sing','唱歌'],['read','閱讀'],['write','寫'],['type','打字'],['fight','戰鬥'],['quick','快速'],['lucky','幸運'],
    ],
    [ // 第2級：6～8 個字母
      ['rabbit','兔子'],['forest','森林'],['orange','橘子'],['battle','戰鬥'],['typing','打字'],['school','學校'],
      ['friend','朋友'],['sunrise','日出'],['garden','花園'],['winter','冬天'],['summer','夏天'],['planet','星球'],
      ['energy','能量'],['flower','花'],['dragon','龍'],['wonder','奇蹟'],['silver','銀色'],['keyboard','鍵盤'],
      ['monster','怪獸'],['rainbow','彩虹'],['captain','隊長'],['picture','圖畫'],['morning','早上'],['kitchen','廚房'],
      ['chicken','雞'],['balloon','氣球'],['dolphin','海豚'],['library','圖書館'],['science','科學'],['computer','電腦'],
      ['bicycle','腳踏車'],['lantern','燈籠'],['penguin','企鵝'],['teacher','老師'],['family','家人'],['squirrel','松鼠'],
    ],
    [ // 第3級：9 個字母以上
      ['adventure','冒險'],['challenge','挑戰'],['beautiful','美麗'],['butterfly','蝴蝶'],['knowledge','知識'],
      ['discovery','發現'],['celebrate','慶祝'],['wonderful','很棒的'],['chocolate','巧克力'],['happiness','幸福'],
      ['important','重要的'],['education','教育'],['different','不同的'],['spaceship','太空船'],['strawberry','草莓'],
      ['basketball','籃球'],['playground','遊樂場'],['friendship','友誼'],['champion','冠軍'],['dinosaur','恐龍'],
    ],
  ],
};

// 英文字母方塊：依難度使用的字母
const LETTERS = {
  easy:   'asdfghjkleirotn',                       // 基本列＋常用字母
  normal: 'abcdefghijklmnopqrstuvwxyz',            // 26 個字母
  hard:   'abcdefghijklmnopqrstuvwxyz0123456789',  // 字母＋數字
};

// ① 注音符號與標點（中文程度①）
const ZHUYIN_SYMBOLS = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ';
const ZH_PUNCT = '，。？！：';
// ① 英文符號（英文程度①，和小寫字母一起出現）
const EN_SYMBOLS = ",.;/'-";

// ④ 句子：['句子', '對照提示'],   ← 句子盡量短（中文 10 字內、英文 22 個字元內），太長方塊會放不下
const SENTENCES = {
  zh: [
    ['我愛打字。','I love typing.'],['今天天氣很好。','The weather is nice today.'],['我們一起加油！','Let us go together!'],
    ['老師早安。','Good morning, teacher.'],['你好嗎？','How are you?'],['我喜歡看書。','I like reading.'],
    ['小狗跑得很快。','The puppy runs fast.'],['天空好藍。','The sky is so blue.'],['謝謝你的幫忙。','Thanks for your help.'],
    ['我們是好朋友。','We are good friends.'],['蘋果很好吃。','Apples are tasty.'],['請多多指教。','Nice to meet you.'],
    ['下課去打球。','Play ball after class.'],['媽媽在煮飯。','Mom is cooking.'],['我會努力練習。','I will practice hard.'],
    ['熊貓愛吃竹子。','Pandas love bamboo.'],['月亮好圓。','The moon is so round.'],['學打字很有趣！','Typing is fun!'],
    ['早睡早起身體好。','Early to bed is healthy.'],['春天花開了。','Flowers bloom in spring.'],['你叫什麼名字？','What is your name?'],
    ['我住在臺北。','I live in Taipei.'],['一起去夜市吧！','Let us go to the night market!'],['大象的鼻子很長。','Elephants have long noses.'],
    ['今天要考試。','We have a test today.'],['請把門關上。','Please close the door.'],['我想喝奶茶。','I want milk tea.'],
    ['星星一閃一閃。','The stars twinkle.'],['下雨記得帶傘。','Bring an umbrella when it rains.'],['勇敢面對挑戰！','Face challenges bravely!'],
    // 唐詩（難度「困難」會出現）
    ['床前明月光，疑是地上霜。','唐詩・靜夜思 李白'],
    ['舉頭望明月，低頭思故鄉。','唐詩・靜夜思 李白'],
    ['春眠不覺曉，處處聞啼鳥。','唐詩・春曉 孟浩然'],
    ['夜來風雨聲，花落知多少。','唐詩・春曉 孟浩然'],
    ['白日依山盡，黃河入海流。','唐詩・登鸛雀樓 王之渙'],
    ['欲窮千里目，更上一層樓。','唐詩・登鸛雀樓 王之渙'],
    ['鋤禾日當午，汗滴禾下土。','唐詩・憫農 李紳'],
    ['誰知盤中飧，粒粒皆辛苦。','唐詩・憫農 李紳'],
    ['紅豆生南國，春來發幾枝。','唐詩・相思 王維'],
    ['願君多採擷，此物最相思。','唐詩・相思 王維'],
    ['千山鳥飛絕，萬徑人蹤滅。','唐詩・江雪 柳宗元'],
    ['孤舟蓑笠翁，獨釣寒江雪。','唐詩・江雪 柳宗元'],
    ['空山不見人，但聞人語響。','唐詩・鹿柴 王維'],
    ['返景入深林，復照青苔上。','唐詩・鹿柴 王維'],
    ['慈母手中線，遊子身上衣。','唐詩・遊子吟 孟郊'],
    ['臨行密密縫，意恐遲遲歸。','唐詩・遊子吟 孟郊'],
    ['朝辭白帝彩雲間，千里江陵一日還。','唐詩・早發白帝城 李白',{還:'ㄏㄨㄢˊ'}],
    ['兩岸猿聲啼不住，輕舟已過萬重山。','唐詩・早發白帝城 李白',{重:'ㄔㄨㄥˊ'}],
    ['月落烏啼霜滿天，江楓漁火對愁眠。','唐詩・楓橋夜泊 張繼'],
    ['姑蘇城外寒山寺，夜半鐘聲到客船。','唐詩・楓橋夜泊 張繼'],
    ['故人西辭黃鶴樓，煙花三月下揚州。','唐詩・黃鶴樓送孟浩然之廣陵 李白'],
    ['孤帆遠影碧空盡，唯見長江天際流。','唐詩・黃鶴樓送孟浩然之廣陵 李白',{長:'ㄔㄤˊ'}],
    ['清明時節雨紛紛，路上行人欲斷魂。','唐詩・清明 杜牧'],
    ['借問酒家何處有，牧童遙指杏花村。','唐詩・清明 杜牧'],
    ['遠上寒山石徑斜，白雲深處有人家。','唐詩・山行 杜牧',{斜:'ㄒㄧㄚˊ'}],
    ['停車坐愛楓林晚，霜葉紅於二月花。','唐詩・山行 杜牧'],
    ['葡萄美酒夜光杯，欲飲琵琶馬上催。','唐詩・涼州詞 王翰'],
    ['醉臥沙場君莫笑，古來征戰幾人回。','唐詩・涼州詞 王翰'],
    ['秦時明月漢時關，萬里長征人未還。','唐詩・出塞 王昌齡',{長:'ㄔㄤˊ',還:'ㄏㄨㄢˊ'}],
    ['但使龍城飛將在，不教胡馬度陰山。','唐詩・出塞 王昌齡',{教:'ㄐㄧㄠ'}],
    ['獨在異鄉為異客，每逢佳節倍思親。','唐詩・九月九日憶山東兄弟 王維',{為:'ㄨㄟˊ'}],
    ['遙知兄弟登高處，遍插茱萸少一人。','唐詩・九月九日憶山東兄弟 王維'],
    ['日照香爐生紫煙，遙看瀑布掛前川。','唐詩・望廬山瀑布 李白',{看:'ㄎㄢˋ'}],
    ['飛流直下三千尺，疑是銀河落九天。','唐詩・望廬山瀑布 李白'],
    ['兩個黃鸝鳴翠柳，一行白鷺上青天。','唐詩・絕句 杜甫',{行:'ㄏㄤˊ'}],
    ['窗含西嶺千秋雪，門泊東吳萬里船。','唐詩・絕句 杜甫'],
  ],
  en: [
    ['I like cats.','我喜歡貓。'],['The sun is hot.','太陽很熱。'],['I can type fast.','我可以打很快。'],['Good morning!','早安！'],
    ['How are you?','你好嗎？'],['I love my dog.','我愛我的狗。'],['Let us play.','我們來玩吧。'],['It is a red apple.','這是紅蘋果。'],
    ['See you soon.','待會見。'],['Thank you!','謝謝你！'],['I am happy.','我很快樂。'],['We are friends.','我們是朋友。'],
    ['The sky is blue.','天空是藍的。'],['Open the door.','打開門。'],['I can do it!','我做得到！'],['Read a book.','讀一本書。'],
    ['She likes music.','她喜歡音樂。'],['He runs fast.','他跑得很快。'],['Pandas eat bamboo.','熊貓吃竹子。'],['What is this?','這是什麼？'],
    ['I live in Taipei.','我住在臺北。'],['Time to go home.','該回家了。'],['Keep it up!','繼續加油！'],['Nice to meet you.','很高興認識你。'],
    ['Wash your hands.','洗洗你的手。'],['It is raining.','正在下雨。'],['Practice every day.','每天練習。'],['Where is my pen?','我的筆在哪裡？'],
    ['The cat is cute.','這隻貓很可愛。'],['Never give up!','永不放棄！'],
  ],
};
