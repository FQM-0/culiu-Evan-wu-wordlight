/* =========================================================
   词光 Wordlight · script.js
   纯前端应用：账号、学习数据、题库与 AI 配置均保存在本机浏览器
   ========================================================= */
(function () {
  'use strict';

  /* =====================================================
     1. 常量与词库
     ===================================================== */
  const STORAGE = {
    users: 'ciguang.users.v1',
    session: 'ciguang.session.v1',
    profiles: 'ciguang.profiles.v1'
  };

  const LANGUAGES = {
    en: {
      name: '英语', native: 'English', short: 'EN', tileClass: '', speech: 'en-US',
      color: '#2447E8', soft: '#E5EAFF',
      sample: 'A little progress every day.', sampleZh: '每天进步一点点。'
    },
    ja: {
      name: '日语', native: '日本語', short: '日', tileClass: 'zh', speech: 'ja-JP',
      color: '#DE5838', soft: '#FFE4DC',
      sample: '継続は力なり。', sampleZh: '坚持就是力量。'
    },
    ko: {
      name: '韩语', native: '한국어', short: '한', tileClass: 'zh', speech: 'ko-KR',
      color: '#0E9473', soft: '#DFF6EC',
      sample: '천 리 길도 한 걸음부터.', sampleZh: '千里之行，始于足下。'
    },
    es: {
      name: '西班牙语', native: 'Español', short: 'ES', tileClass: '', speech: 'es-ES',
      color: '#B8780E', soft: '#FFF1C9',
      sample: 'Poco a poco se anda lejos.', sampleZh: '一步一步，方能远行。'
    },
    fr: {
      name: '法语', native: 'Français', short: 'FR', tileClass: '', speech: 'fr-FR',
      color: '#CF4B85', soft: '#FFE3EF',
      sample: 'Petit à petit, l’oiseau fait son nid.', sampleZh: '一点一点，小鸟筑成巢。'
    },
    de: {
      name: '德语', native: 'Deutsch', short: 'DE', tileClass: '', speech: 'de-DE',
      color: '#6C4FD8', soft: '#ECE6FF',
      sample: 'Übung macht den Meister.', sampleZh: '熟能生巧。'
    }
  };
  const LANG_CODES = Object.keys(LANGUAGES);

  const TOPICS = [
    { id: 'all', name: '全部' },
    { id: 'daily', name: '日常' },
    { id: 'travel', name: '旅行' },
    { id: 'food', name: '美食' },
    { id: 'emotion', name: '情绪' },
    { id: 'work', name: '职场' },
    { id: 'nature', name: '自然' }
  ];
  const TOPIC_NAMES = {};
  TOPICS.forEach(function (t) { TOPIC_NAMES[t.id] = t.name; });

  const TYPE_META = {
    meaning: { label: '看词选义', glyph: '义', choice: true },
    reverse: { label: '看义选词', glyph: '译', choice: true },
    cloze: { label: '例句填空', glyph: '填', choice: true },
    listen: { label: '听音辨词', glyph: '听', choice: true },
    spell: { label: '拼写挑战', glyph: '拼', choice: false }
  };
  const TYPE_ORDER = ['meaning', 'reverse', 'cloze', 'listen', 'spell'];
  const DIFFICULTY_META = {
    easy: { label: '入门', level: 1 },
    mid: { label: '进阶', level: 2 },
    hard: { label: '挑战', level: 3 }
  };
  const AI_PRESETS = {
    deepseek: { name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    qwen: { name: '通义千问', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
    zhipu: { name: '智谱 GLM', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
    openai: { name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    openrouter: { name: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' },
    custom: { name: '自定义', baseUrl: '', model: '' }
  };

  const LEXICON = {
    en: {
      words: [
        { id: 'en-01', word: 'serendipity', phonetic: '/ˌserənˈdɪpəti/', pos: 'n.', meaning: '意外发现美好事物的运气；机缘巧合', example: 'Finding this tiny café was pure serendipity.', exampleZh: '发现这家小咖啡馆纯属机缘巧合。', tip: 'serene（平静）+ dip（掉下）→ 平静散步时，好运突然掉进怀里。', topic: 'daily', level: 3 },
        { id: 'en-02', word: 'routine', phonetic: '/ruːˈtiːn/', pos: 'n.', meaning: '日常惯例；固定流程', example: 'A short morning routine helps me start the day calmly.', exampleZh: '短短的晨间惯例帮我平静地开启一天。', tip: '读音像「路听」：每天走同一条路、听同一首歌，就是 routine。', topic: 'daily', level: 1 },
        { id: 'en-03', word: 'tidy', phonetic: '/ˈtaɪdi/', pos: 'adj.', meaning: '整洁的；整齐的', example: 'I like to keep my desk tidy when I study.', exampleZh: '学习时我喜欢让书桌保持整洁。', tip: 'tidy 和 tidy up 是一家：随手收一收，桌面就 tidy。', topic: 'daily', level: 2 },
        { id: 'en-04', word: 'wanderlust', phonetic: '/ˈwɒndəlʌst/', pos: 'n.', meaning: '漫游癖；强烈的旅行渴望', example: 'One look at the map gave me instant wanderlust.', exampleZh: '看一眼地图，我立刻就想出发去旅行。', tip: 'wander（漫游）+ lust（渴望）→ 一颗总想往外跑的心。', topic: 'travel', level: 2 },
        { id: 'en-05', word: 'itinerary', phonetic: '/aɪˈtɪnərəri/', pos: 'n.', meaning: '行程单；旅行计划', example: 'Our itinerary includes three days in Kyoto.', exampleZh: '我们的行程单上有三天在京都。', tip: '发音像「爱听旅程」：出发前最爱反复看的那张表，就是 itinerary。', topic: 'travel', level: 3 },
        { id: 'en-06', word: 'luggage', phonetic: '/ˈlʌɡɪdʒ/', pos: 'n.', meaning: '行李', example: 'Please keep your luggage with you at all times.', exampleZh: '请随时看管好你的行李。', tip: 'lug 像「拉」：一路拉着走的箱子，就是 luggage。', topic: 'travel', level: 1 },
        { id: 'en-07', word: 'craving', phonetic: '/ˈkreɪvɪŋ/', pos: 'n.', meaning: '强烈的渴望；嘴馋', example: 'I always get a craving for noodles at midnight.', exampleZh: '一到半夜我就特别想吃面。', tip: 'crave（渴望）+ ing → 嘴巴里的「馋虫」在敲门。', topic: 'food', level: 2 },
        { id: 'en-08', word: 'savor', phonetic: '/ˈseɪvər/', pos: 'v.', meaning: '细细品味；尽情享受', example: 'Slow down and savor every bite of the cake.', exampleZh: '慢一点，细细品味蛋糕的每一口。', tip: 'savor 像 save：把好味道「存」在嘴里多留一会儿。', topic: 'food', level: 2 },
        { id: 'en-09', word: 'brunch', phonetic: '/brʌntʃ/', pos: 'n.', meaning: '早午餐', example: 'We had brunch in a sunny courtyard on Sunday.', exampleZh: '周日我们在一家阳光庭院里吃了早午餐。', tip: 'breakfast + lunch = brunch，早餐和午餐的「合体」。', topic: 'food', level: 1 },
        { id: 'en-10', word: 'overwhelmed', phonetic: '/ˌəʊvəˈwelmd/', pos: 'adj.', meaning: '不堪重负的；被情绪淹没的', example: 'I felt overwhelmed by all the messages waiting for me.', exampleZh: '看到一堆等回复的消息，我有点招架不住。', tip: 'over（超过）+ whelm（淹没）→ 被事情淹过头顶的感觉。', topic: 'emotion', level: 3 },
        { id: 'en-11', word: 'content', phonetic: '/kənˈtent/', pos: 'adj.', meaning: '满足的；心满意足的', example: 'She felt content just watching the rain with a cup of tea.', exampleZh: '端着一杯茶看雨，她就觉得很满足。', tip: 'content 也是「内容」：心里装得满满当当、不多不少，就是满足。', topic: 'emotion', level: 2 },
        { id: 'en-12', word: 'relieved', phonetic: '/rɪˈliːvd/', pos: 'adj.', meaning: '如释重负的；宽慰的', example: 'I was so relieved when the exam finally ended.', exampleZh: '考试终于结束的那一刻，我如释重负。', tip: 're（重新）+ lieve（轻）→ 心里的石头被重新搬轻了。', topic: 'emotion', level: 1 },
        { id: 'en-13', word: 'deadline', phonetic: '/ˈdedlaɪn/', pos: 'n.', meaning: '截止日期；最后期限', example: 'The deadline for the project is next Friday.', exampleZh: '这个项目的截止日期是下周五。', tip: 'dead + line：越线就「完蛋」的那条线，就是 deadline。', topic: 'work', level: 1 },
        { id: 'en-14', word: 'brainstorm', phonetic: '/ˈbreɪnstɔːm/', pos: 'v.', meaning: '头脑风暴；集思广益', example: 'Let\'s brainstorm a few ideas before choosing one.', exampleZh: '先集思广益想几个点子，再决定选哪个。', tip: 'brain（大脑）+ storm（风暴）→ 让想法在脑子里刮一场风暴。', topic: 'work', level: 1 },
        { id: 'en-15', word: 'delegate', phonetic: '/ˈdelɪɡeɪt/', pos: 'v.', meaning: '委派；把任务交给别人', example: 'A good leader knows how to delegate small tasks.', exampleZh: '好的领导者懂得把小事分派出去。', tip: 'delegate 像「递了给他」：把任务递到别人手里。', topic: 'work', level: 3 },
        { id: 'en-16', word: 'breeze', phonetic: '/briːz/', pos: 'n.', meaning: '微风；轻风', example: 'A cool breeze came in through the open window.', exampleZh: '一阵凉凉的微风从敞开的窗户吹进来。', tip: 'breeze 读音轻飘飘的，像风从耳边溜过去。', topic: 'nature', level: 1 },
        { id: 'en-17', word: 'petrichor', phonetic: '/ˈpetrɪkɔːr/', pos: 'n.', meaning: '雨后泥土的清香', example: 'I opened the window to enjoy the petrichor after the rain.', exampleZh: '雨后我打开窗，贪恋那股泥土的清香。', tip: 'petro（石头）+ ichor（神明的气息）→ 雨水打在石头上飘起的味道。', topic: 'nature', level: 3 },
        { id: 'en-18', word: 'bloom', phonetic: '/bluːm/', pos: 'v.', meaning: '开花；绽放', example: 'The cherry trees bloom along the river every spring.', exampleZh: '每年春天，河边的樱花树都会盛开。', tip: 'bloom 和 flower 是一家：花开了，心情也跟着 bloom。', topic: 'nature', level: 2 }
      ]
    },
    ja: {
      words: [
        { id: 'ja-01', word: '木漏れ日', phonetic: 'こもれび', pos: 'n.', meaning: '从树叶缝隙洒下的阳光', example: '縁側で木漏れ日を眺めながらお茶を飲むのが好きです。', exampleZh: '我喜欢在檐廊下一边看叶隙间的阳光，一边喝茶。', tip: '木（树）+ 漏れ（漏下）+ 日（阳光）→ 树缝里漏下来的阳光。', topic: 'daily', level: 3 },
        { id: 'ja-02', word: '挨拶', phonetic: 'あいさつ', pos: 'n.', meaning: '打招呼；问候', example: '朝、近所の人に元気に挨拶しました。', exampleZh: '早上我精神饱满地和邻居打了招呼。', tip: 'あいさつ 是日语里最划算的魔法：一张口，关系就热起来。', topic: 'daily', level: 1 },
        { id: 'ja-03', word: '片付ける', phonetic: 'かたづける', pos: 'v.', meaning: '收拾；整理', example: '使ったものはすぐに片付けると気持ちがいいです。', exampleZh: '用过的东西马上收拾好，心情会很舒畅。', tip: '片（かた）+ 付ける → 把散落的一片片都归位，就是收拾。', topic: 'daily', level: 2 },
        { id: 'ja-04', word: '旅', phonetic: 'たび', pos: 'n.', meaning: '旅行；旅程', example: 'たまには一人で遠くへ旅をしたくなります。', exampleZh: '偶尔会想一个人去远方旅行。', tip: '「旅」字自带风尘味，读作 たび，轻快又好记。', topic: 'travel', level: 1 },
        { id: 'ja-05', word: '景色', phonetic: 'けしき', pos: 'n.', meaning: '景色；风景', example: '山の上から見た景色に思わず声が出ました。', exampleZh: '从山顶看到的景色让我忍不住惊叹出声。', tip: '景 + 色：眼睛看到的颜色，就是 景色。', topic: 'travel', level: 1 },
        { id: 'ja-06', word: '道に迷う', phonetic: 'みちにまよう', pos: 'v.', meaning: '迷路', example: '古い町並みで道に迷うのも旅の楽しみの一つです。', exampleZh: '在古老街道上迷路，也是旅行乐趣之一。', tip: '道（路）+ 迷う（迷）→ 在路上迷了方向，就是迷路。', topic: 'travel', level: 3 },
        { id: 'ja-07', word: '食欲', phonetic: 'しょくよく', pos: 'n.', meaning: '食欲', example: '暑くても食欲が落ちないのは元気な証拠です。', exampleZh: '即使天热胃口也不减，是身体健康的证明。', tip: '食 + 欲：想吃东西的欲望，就是 食欲。', topic: 'food', level: 1 },
        { id: 'ja-08', word: '甘い', phonetic: 'あまい', pos: 'adj.', meaning: '甜的', example: 'このケーキは甘いのに、いくらでも食べられます。', exampleZh: '这块蛋糕明明很甜，却怎么吃都吃得下。', tip: '甘い 是甜，甘やかす 是宠溺：太甜了，就变成宠。', topic: 'food', level: 1 },
        { id: 'ja-09', word: '香り', phonetic: 'かおり', pos: 'n.', meaning: '香气；香味', example: '台所からコーヒーの香りが漂ってきました。', exampleZh: '厨房里飘来了咖啡的香气。', tip: '香 字加个 り，读作 かおり，像香气轻轻绕一圈。', topic: 'food', level: 2 },
        { id: 'ja-10', word: '懐かしい', phonetic: 'なつかしい', pos: 'adj.', meaning: '令人怀念的', example: 'この歌はいつ聞いても懐かしい気持ちになります。', exampleZh: '这首歌无论什么时候听，都会让我心生怀念。', tip: '懐（怀抱）+ かしい → 想再把那段时光抱回怀里，就是怀念。', topic: 'emotion', level: 2 },
        { id: 'ja-11', word: '緊張', phonetic: 'きんちょう', pos: 'n.', meaning: '紧张', example: '発表の前はいつもより緊張して、手が震えます。', exampleZh: '上台发表前我总是格外紧张，手都会抖。', tip: '緊 + 張：神经绷得紧紧的、张开了，就是 緊張。', topic: 'emotion', level: 1 },
        { id: 'ja-12', word: '嬉しい', phonetic: 'うれしい', pos: 'adj.', meaning: '高兴的；开心的', example: '友達から手紙が届いて、とても嬉しいです。', exampleZh: '收到朋友寄来的信，我非常开心。', tip: '嬉しい 比 楽しい 更「心里一暖」：是收到惊喜时的高兴。', topic: 'emotion', level: 1 },
        { id: 'ja-13', word: '会議', phonetic: 'かいぎ', pos: 'n.', meaning: '会议', example: '午後の会議は三時から始まります。', exampleZh: '下午的会议三点开始。', tip: '会（聚在一起）+ 議（讨论）→ 聚在一起讨论，就是 会議。', topic: 'work', level: 1 },
        { id: 'ja-14', word: '締め切り', phonetic: 'しめきり', pos: 'n.', meaning: '截止日期', example: 'レポートの締め切りは金曜日まで延びました。', exampleZh: '报告的截止日期延长到了周五。', tip: '締める（系紧）+ 切る（切断）→ 把时间系紧、一刀切下。', topic: 'work', level: 2 },
        { id: 'ja-15', word: '工夫', phonetic: 'くふう', pos: 'n.', meaning: '动脑筋；想办法改进', example: '時間を工夫して、毎日少しずつ勉強しています。', exampleZh: '我在想办法安排时间，每天学一点。', tip: '工 + 夫：连工夫都花上了，就是想方设法地改进。', topic: 'work', level: 3 },
        { id: 'ja-16', word: '夕焼け', phonetic: 'ゆうやけ', pos: 'n.', meaning: '晚霞', example: '今日の夕焼けは息をのむほどきれいでした。', exampleZh: '今天的晚霞美得让人屏住呼吸。', tip: '夕（傍晚）+ 焼け（烧起来）→ 傍晚的天空像被点着了，就是晚霞。', topic: 'nature', level: 2 },
        { id: 'ja-17', word: '紅葉', phonetic: 'もみじ', pos: 'n.', meaning: '红叶；枫叶', example: '秋になると、この山は紅葉でいっぱいになります。', exampleZh: '一到秋天，这座山就满是红叶。', tip: '紅 + 葉，读作 もみじ，像红叶在风里「揉来揉去」。', topic: 'nature', level: 1 },
        { id: 'ja-18', word: '吹雪', phonetic: 'ふぶき', pos: 'n.', meaning: '暴风雪', example: '吹雪の日は、家で温かいスープを飲むに限ります。', exampleZh: '暴风雪的日子，最适合在家喝热汤。', tip: '吹（风狂吹）+ 雪 → 风雪一起扑面而来，就是 吹雪。', topic: 'nature', level: 3 }
      ]
    },
    ko: {
      words: [
        { id: 'ko-01', word: '설레다', phonetic: 'seolleda', pos: 'v.', meaning: '心动；激动期待', example: '첫 여행을 앞두고 마음이 설레다.', exampleZh: '第一次旅行前，心一直怦怦跳。', tip: '설레다 的收音像心跳：期待的事还没发生，心先轻轻晃起来。', topic: 'daily', level: 2 },
        { id: 'ko-02', word: '정리하다', phonetic: 'jeongrihada', pos: 'v.', meaning: '整理；收拾', example: '주말마다 방을 정리하다 보면 기분이 좋아진다.', exampleZh: '每个周末整理房间的时候，心情会变好。', tip: '정리（整理）+ 하다（做）→ 做整理，就是整理。', topic: 'daily', level: 1 },
        { id: 'ko-03', word: '약속', phonetic: 'yaksok', pos: 'n.', meaning: '约定；约会', example: '친구와 토요일에 만나기로 약속을 했어요.', exampleZh: '我和朋友约好周六见面。', tip: '약속 既是约定也是约会：说好了的事，就要记在心上。', topic: 'daily', level: 1 },
        { id: 'ko-04', word: '여행', phonetic: 'yeohaeng', pos: 'n.', meaning: '旅行', example: '다음 달에 가족과 함께 제주도로 여행을 갈 거예요.', exampleZh: '下个月我要和家人一起去济州岛旅行。', tip: '여행 两个字自带海风味，念起来像出发。', topic: 'travel', level: 1 },
        { id: 'ko-05', word: '짐', phonetic: 'jim', pos: 'n.', meaning: '行李；东西', example: '출발하기 전에 짐을 미리 싸 두었어요.', exampleZh: '出发前我提前把行李收拾好了。', tip: '짐 很短，却装着沉甸甸的行李；把 ㅁ 想成一只小箱子。', topic: 'travel', level: 1 },
        { id: 'ko-06', word: '길을 잃다', phonetic: 'gireul ilta', pos: 'v.', meaning: '迷路', example: '골목이 비슷해서 길을 잃다가 현지인에게 길을 물었어요.', exampleZh: '巷子太像了，我迷了路，只好向当地人问路。', tip: '길（路）+ 잃다（丢失）→ 把路弄丢了，就是迷路。', topic: 'travel', level: 3 },
        { id: 'ko-07', word: '맛집', phonetic: 'matjip', pos: 'n.', meaning: '美食店；好吃的店', example: '이번 주말에 친구가 추천한 맛집에 가려고 해요.', exampleZh: '这周末我打算去朋友推荐的美食店。', tip: '맛（味道）+ 집（店）→ 味道好的店，就是 맛집，吃货必备词。', topic: 'food', level: 1 },
        { id: 'ko-08', word: '매콤하다', phonetic: 'maekomhada', pos: 'adj.', meaning: '香辣的；微辣的', example: '매콤하다는 말이 딱 어울리는 김치찌개였어요.', exampleZh: '用「香辣」来形容这锅泡菜汤再合适不过了。', tip: '매（辣）+ 콤（有点）+ 하다 → 辣得刚刚好，就是 매콤하다。', topic: 'food', level: 2 },
        { id: 'ko-09', word: '식욕', phonetic: 'sigyok', pos: 'n.', meaning: '食欲', example: '더운 날씨에도 식욕이 왕성해서 걱정이에요.', exampleZh: '大热天胃口还这么好，真让人发愁。', tip: '식（吃）+ 욕（欲望）→ 想吃东西的欲望，就是 식욕。', topic: 'food', level: 2 },
        { id: 'ko-10', word: '반갑다', phonetic: 'bangapda', pos: 'adj.', meaning: '高兴见到；亲切', example: '오랜만에 친구를 만나서 정말 반갑다.', exampleZh: '好久没见朋友，见到他真的很高兴。', tip: '반갑다 是见面时的「哎呀，是你！」——只有见到人时才这么说。', topic: 'emotion', level: 1 },
        { id: 'ko-11', word: '서운하다', phonetic: 'seounhada', pos: 'adj.', meaning: '有点失落；舍不得', example: '친구가 약속을 잊어버려서 조금 서운하다.', exampleZh: '朋友忘了约定，我有点小失落。', tip: '서운하다 不是大生气，是心里轻轻酸了一下的小委屈。', topic: 'emotion', level: 2 },
        { id: 'ko-12', word: '벅차다', phonetic: 'beokchada', pos: 'adj.', meaning: '激动得满满当当；心潮澎湃', example: '오랜 꿈을 이루고 나니 감격에 벅차다.', exampleZh: '实现了多年的梦想，激动得心里满满当当。', tip: '벅차다：情绪太满了，胸口像被什么撑满，装不下。', topic: 'emotion', level: 3 },
        { id: 'ko-13', word: '회의', phonetic: 'hoeui', pos: 'n.', meaning: '会议', example: '오늘 오후 회의는 세 시에 시작해요.', exampleZh: '今天下午的会议三点开始。', tip: '회의 和中文「会议」读音很像，一听就能对上号。', topic: 'work', level: 1 },
        { id: 'ko-14', word: '마감', phonetic: 'magam', pos: 'n.', meaning: '截止；收尾', example: '보고서 마감이 내일까지라서 오늘은 야근이에요.', exampleZh: '报告明天截止，所以今天要加班。', tip: '마감：把最后一道口子「封上」，就是截止、收尾。', topic: 'work', level: 2 },
        { id: 'ko-15', word: '야근', phonetic: 'yageun', pos: 'n.', meaning: '加班（夜班）', example: '바쁜 시기에는 야근이 잦아서 몸이 힘들어요.', exampleZh: '忙起来的时候经常加班，身体很累。', tip: '야（夜）+ 근（勤）→ 夜里继续上班，就是 야근。', topic: 'work', level: 2 },
        { id: 'ko-16', word: '하늘', phonetic: 'haneul', pos: 'n.', meaning: '天空', example: '오늘 하늘은 구름 한 점 없이 맑아요.', exampleZh: '今天的天空万里无云，格外晴朗。', tip: '하늘 读起来很轻，像抬头时呼出的一口气。', topic: 'nature', level: 1 },
        { id: 'ko-17', word: '노을', phonetic: 'noeul', pos: 'n.', meaning: '晚霞；落日余晖', example: '바다 위로 노을이 번지면 모든 게 조용해져요.', exampleZh: '晚霞在海面上晕开时，一切都安静下来。', tip: '노을 只有两个音节，却装着一整片橘红色的黄昏。', topic: 'nature', level: 2 },
        { id: 'ko-18', word: '눈꽃', phonetic: 'nunkkot', pos: 'n.', meaning: '雪花；雾凇', example: '아침에 산에 올라가면 나무마다 눈꽃이 피어 있어요.', exampleZh: '早上爬上山，每棵树上都开满了雪花。', tip: '눈（雪）+ 꽃（花）→ 雪开出的花，就是 눈꽃。', topic: 'nature', level: 3 }
      ]
    },
    es: {
      words: [
        { id: 'es-01', word: 'sobremesa', phonetic: '/soβɾeˈmesa/', pos: 'n.', meaning: '饭后闲聊的悠闲时光', example: 'La sobremesa del domingo duró hasta la hora de la cena.', exampleZh: '周日饭后闲聊一直延续到晚饭时间。', tip: 'sobre（在…之上）+ mesa（桌子）→ 吃完饭还赖在桌边聊天。', topic: 'daily', level: 3 },
        { id: 'es-02', word: 'rutina', phonetic: '/ruˈtina/', pos: 'n.', meaning: '日常；例行公事', example: 'Mi rutina de la mañana empieza con un café.', exampleZh: '我的晨间日常从一杯咖啡开始。', tip: 'rutina 和英语 routine 是表亲，读音更轻快。', topic: 'daily', level: 1 },
        { id: 'es-03', word: 'ordenar', phonetic: '/oɾdeˈnaɾ/', pos: 'v.', meaning: '整理；收拾', example: 'Me gusta ordenar mi cuarto los domingos.', exampleZh: '我喜欢周日整理自己的房间。', tip: 'ordenar 既是「整理」也是「命令」：让东西听指挥，房间就整齐了。', topic: 'daily', level: 2 },
        { id: 'es-04', word: 'viaje', phonetic: '/ˈbjaxe/', pos: 'n.', meaning: '旅行', example: 'Nuestro viaje a la costa fue inolvidable.', exampleZh: '我们的海岸之旅令人难忘。', tip: 'viaje 里的 v 发 b 的音，读作「比亚赫」，像出发时带起的风。', topic: 'travel', level: 1 },
        { id: 'es-05', word: 'equipaje', phonetic: '/ekiˈpaxe/', pos: 'n.', meaning: '行李', example: 'Perdí mi equipaje en el aeropuerto.', exampleZh: '我在机场把行李弄丢了。', tip: 'equipaje 和 viaje 押韵，行李总是跟着旅行走。', topic: 'travel', level: 2 },
        { id: 'es-06', word: 'mapa', phonetic: '/ˈmapa/', pos: 'n.', meaning: '地图', example: 'Abrimos el mapa para encontrar el museo.', exampleZh: '我们打开地图找博物馆。', tip: 'mapa 是少数以 -a 结尾却配 el 的词：el mapa，因为源自希腊语。', topic: 'travel', level: 1 },
        { id: 'es-07', word: 'antojo', phonetic: '/anˈtoxo/', pos: 'n.', meaning: '嘴馋；突然想吃的东西', example: 'Tengo antojo de churros con chocolate.', exampleZh: '我突然特别想吃吉事果配巧克力。', tip: 'antojo 是「突然冒出来的馋念」，和英语 craving 是好朋友。', topic: 'food', level: 2 },
        { id: 'es-08', word: 'sabroso', phonetic: '/saˈβɾoso/', pos: 'adj.', meaning: '美味的；可口的', example: 'El arroz con leche de mi abuela es muy sabroso.', exampleZh: '我奶奶做的牛奶甜饭非常美味。', tip: 'sabor（味道）+ oso（满是…的）→ 满是味道的，就是 sabroso。', topic: 'food', level: 2 },
        { id: 'es-09', word: 'desayuno', phonetic: '/desaˈʝuno/', pos: 'n.', meaning: '早餐', example: 'Tomamos el desayuno en una terraza frente al mar.', exampleZh: '我们在海边的露台吃早餐。', tip: 'des-（去除）+ ayuno（禁食）→ 结束一夜空腹的那一餐，就是早餐。', topic: 'food', level: 1 },
        { id: 'es-10', word: 'ilusión', phonetic: '/iluˈsjon/', pos: 'n.', meaning: '期待；憧憬', example: 'Los niños esperan la Navidad con mucha ilusión.', exampleZh: '孩子们满怀期待地等着圣诞节。', tip: 'ilusión 不是幻想，是带着甜味的期待，比 ilusión óptica（错觉）温暖得多。', topic: 'emotion', level: 3 },
        { id: 'es-11', word: 'tranquilo', phonetic: '/tɾaŋˈkilo/', pos: 'adj.', meaning: '平静的；安宁的', example: 'Me siento tranquilo cuando escucho el mar.', exampleZh: '听着海声，我感到很平静。', tip: 'tranquilo 像一句慢慢说出的「放轻松」，读起来就让人 calm。', topic: 'emotion', level: 1 },
        { id: 'es-12', word: 'orgulloso', phonetic: '/oɾɣuˈʝoso/', pos: 'adj.', meaning: '自豪的；骄傲的', example: 'Estoy muy orgulloso de mi hermana.', exampleZh: '我为我姐姐感到非常自豪。', tip: 'orgullo（骄傲）+ oso → 心里满满都是骄傲。', topic: 'emotion', level: 2 },
        { id: 'es-13', word: 'reunión', phonetic: '/reuˈnjon/', pos: 'n.', meaning: '会议', example: 'La reunión empieza a las diez en punto.', exampleZh: '会议十点整开始。', tip: 'reunión 和英语 reunion 同源：把大家重新聚到一起，就是会议。', topic: 'work', level: 1 },
        { id: 'es-14', word: 'plazo', phonetic: '/ˈplaθo/', pos: 'n.', meaning: '期限；截止日期', example: 'El plazo para entregar el trabajo termina el viernes.', exampleZh: '交作业的期限到周五为止。', tip: 'plazo 像英语 plus：多给一点时间，就有了期限。', topic: 'work', level: 2 },
        { id: 'es-15', word: 'presupuesto', phonetic: '/pɾesuˈpwesto/', pos: 'n.', meaning: '预算', example: 'El proyecto tiene un presupuesto bastante ajustado.', exampleZh: '这个项目的预算相当紧。', tip: 'presupuesto 和「预先设想」同源：先算好要花多少，就是预算。', topic: 'work', level: 3 },
        { id: 'es-16', word: 'brisa', phonetic: '/ˈbɾisa/', pos: 'n.', meaning: '微风', example: 'Una brisa suave entraba por la ventana.', exampleZh: '一阵柔和的微风从窗口吹进来。', tip: 'brisa 和英语 breeze 是远房亲戚，都轻得像风拂过。', topic: 'nature', level: 1 },
        { id: 'es-17', word: 'amanecer', phonetic: '/amaneˈθeɾ/', pos: 'n.', meaning: '黎明；日出', example: 'Nos despertamos temprano para ver el amanecer.', exampleZh: '我们早早醒来去看日出。', tip: 'a + mañana（早晨）+ ecer → 变成早晨的那一刻，就是 amanecer。', topic: 'nature', level: 2 },
        { id: 'es-18', word: 'atardecer', phonetic: '/ataɾdeˈθeɾ/', pos: 'n.', meaning: '黄昏；日落', example: 'El atardecer tiñó el cielo de naranja.', exampleZh: '黄昏把天空染成了橘色。', tip: 'a + tarde（下午）+ ecer → 变成傍晚的那一刻，就是 atardecer。', topic: 'nature', level: 3 }
      ]
    },
    fr: {
      words: [
        { id: 'fr-01', word: 'flâner', phonetic: '/flɑne/', pos: 'v.', meaning: '闲逛；悠然漫步', example: 'J\'aime flâner dans les petites rues de Paris.', exampleZh: '我喜欢在巴黎的小巷里悠闲漫步。', tip: 'flâner 的精髓是「不赶时间」：读的时候把音拖长一点，就像在闲逛。', topic: 'daily', level: 2 },
        { id: 'fr-02', word: 'rangement', phonetic: '/ʁɑ̃ʒmɑ̃/', pos: 'n.', meaning: '整理；收纳', example: 'Le rangement de ma chambre peut attendre demain.', exampleZh: '整理房间可以等到明天再说。', tip: 'ranger（整理）+ ment → 把东西排好队，就是 rangement。', topic: 'daily', level: 2 },
        { id: 'fr-03', word: 'bonjour', phonetic: '/bɔ̃ʒuʁ/', pos: 'n.', meaning: '你好；日安', example: 'Un bonjour sincère peut illuminer la journée de quelqu\'un.', exampleZh: '一句真诚的你好，能点亮别人的一整天。', tip: 'bon（好）+ jour（日）→ 祝你今天好，就是 bonjour。', topic: 'daily', level: 1 },
        { id: 'fr-04', word: 'voyage', phonetic: '/vwajaʒ/', pos: 'n.', meaning: '旅行', example: 'Notre voyage en Provence était plein de parfums.', exampleZh: '我们的普罗旺斯之旅满是花香。', tip: 'voyage 和英语 voyage 长得一样，只是法语里读作「瓦亚日」。', topic: 'travel', level: 1 },
        { id: 'fr-05', word: 'billet', phonetic: '/bijɛ/', pos: 'n.', meaning: '票；车票', example: 'J\'ai réservé un billet de train pour Lyon.', exampleZh: '我订了一张去里昂的火车票。', tip: 'billet 像一张小纸条：最早的车票，真的就是一张字条。', topic: 'travel', level: 1 },
        { id: 'fr-06', word: 'bagages', phonetic: '/baɡaʒ/', pos: 'n.', meaning: '行李（复数）', example: 'Nos bagages étaient trop lourds pour le petit train.', exampleZh: '我们的行李对小火车来说太重了。', tip: 'bagages 常以复数出现：出门旅行，行李总不止一件。', topic: 'travel', level: 2 },
        { id: 'fr-07', word: 'gourmand', phonetic: '/ɡuʁmɑ̃/', pos: 'adj.', meaning: '爱美食的；贪吃的', example: 'Mon petit frère est très gourmand de chocolat.', exampleZh: '我弟弟特别贪吃巧克力。', tip: 'gourmand 是「爱吃」的可爱版；gourmet 更讲究品鉴，别混哦。', topic: 'food', level: 2 },
        { id: 'fr-08', word: 'miette', phonetic: '/mjɛt/', pos: 'n.', meaning: '面包屑；一点点', example: 'Il ne reste pas une miette de gâteau dans l\'assiette.', exampleZh: '盘子里连一点蛋糕屑都没剩。', tip: 'miette 既是一小粒面包屑，也是「一点点」：une miette de sel。', topic: 'food', level: 2 },
        { id: 'fr-09', word: 'petit-déjeuner', phonetic: '/pə.ti de.ʒœ.ne/', pos: 'n.', meaning: '早餐', example: 'On prend le petit-déjeuner sur le balcon le dimanche.', exampleZh: '周日我们在阳台上吃早餐。', tip: 'petit（小）+ déjeuner（午餐）→ 小小的午餐，就是早餐。', topic: 'food', level: 1 },
        { id: 'fr-10', word: 'nostalgie', phonetic: '/nɔstalʒi/', pos: 'n.', meaning: '怀旧；乡愁', example: 'Cette vieille chanson me remplit de nostalgie.', exampleZh: '这首老歌让我心里满是怀旧之情。', tip: 'nostalgie 和中文「怀旧」一样，都带着一点甜甜的酸。', topic: 'emotion', level: 3 },
        { id: 'fr-11', word: 'serein', phonetic: '/səʁɛ̃/', pos: 'adj.', meaning: '宁静的；安详的', example: 'Il est resté serein malgré la nouvelle.', exampleZh: '尽管听到那个消息，他依然很平静。', tip: 'serein 原指「晴朗无云」：心里没有乌云，就是平静。', topic: 'emotion', level: 3 },
        { id: 'fr-12', word: 'ravi', phonetic: '/ʁavi/', pos: 'adj.', meaning: '高兴的；欣喜的', example: 'Je suis ravi de te revoir après si longtemps.', exampleZh: '这么久之后再次见到你，我真高兴。', tip: 'ravi 像「啊，真好！」：比 content 更雀跃的开心。', topic: 'emotion', level: 1 },
        { id: 'fr-13', word: 'réunion', phonetic: '/ʁeynjɔ̃/', pos: 'n.', meaning: '会议', example: 'La réunion commence à neuf heures demain matin.', exampleZh: '会议明天早上九点开始。', tip: 'réunion 和英语 reunion 是双胞胎：重新聚在一起，就是开会。', topic: 'work', level: 1 },
        { id: 'fr-14', word: 'échéance', phonetic: '/eʃeɑ̃s/', pos: 'n.', meaning: '期限；到期日', example: 'La date d\'échéance du projet est fixée au 30 juin.', exampleZh: '项目的截止日期定在 6 月 30 日。', tip: 'échoir（到期）+ ance → 事情「落下来」的那一天，就是期限。', topic: 'work', level: 3 },
        { id: 'fr-15', word: 'embaucher', phonetic: '/ɑ̃boʃe/', pos: 'v.', meaning: '雇用；招聘', example: 'L\'entreprise veut embaucher deux personnes ce mois-ci.', exampleZh: '公司这个月想招两个人。', tip: 'embaucher 原意是把人「收进工坊」：收进来干活，就是雇用。', topic: 'work', level: 3 },
        { id: 'fr-16', word: 'éclosion', phonetic: '/eklɔzjɔ̃/', pos: 'n.', meaning: '绽放；开花', example: 'L\'éclosion des cerisiers annonce le printemps.', exampleZh: '樱花的绽放宣告着春天的到来。', tip: 'éclore（破壳、开花）+ ion → 花朵「啵」地一下打开，就是 éclosion。', topic: 'nature', level: 3 },
        { id: 'fr-17', word: 'arc-en-ciel', phonetic: '/aʁkɑ̃sjɛl/', pos: 'n.', meaning: '彩虹', example: 'Un arc-en-ciel est apparu après l\'averse.', exampleZh: '一阵阵雨过后，出现了一道彩虹。', tip: 'arc（拱）+ en（在）+ ciel（天空）→ 横跨天空的拱桥，就是彩虹。', topic: 'nature', level: 2 },
        { id: 'fr-18', word: 'brume', phonetic: '/bʁym/', pos: 'n.', meaning: '薄雾', example: 'La brume du matin couvrait doucement le lac.', exampleZh: '晨雾轻轻笼罩着湖面。', tip: 'brume 读作「布雨姆」，像一层湿湿软软的薄纱。', topic: 'nature', level: 2 }
      ]
    },
    de: {
      words: [
        { id: 'de-01', word: 'Fernweh', phonetic: '/ˈfɛʁnveː/', pos: 'n.', meaning: '对远方的向往；旅行瘾', example: 'Seit dem Winter habe ich starkes Fernweh nach den Bergen.', exampleZh: '入冬以来，我特别向往山里的远方。', tip: 'fern（远）+ Weh（痛）→ 想去远方想到心疼，就是 Fernweh。', topic: 'daily', level: 3 },
        { id: 'de-02', word: 'Gewohnheit', phonetic: '/ɡəˈvoːnhaɪt/', pos: 'n.', meaning: '习惯', example: 'Jeden Morgen eine Tasse Tee ist meine kleine Gewohnheit.', exampleZh: '每天早上喝一杯茶，是我的小习惯。', tip: 'gewohnt（习惯的）+ heit → 已经习以为常的事，就是 Gewohnheit。', topic: 'daily', level: 2 },
        { id: 'de-03', word: 'gemütlich', phonetic: '/ɡəˈmyːtlɪç/', pos: 'adj.', meaning: '舒适惬意的；悠闲的', example: 'Am Sonntag frühstücken wir ganz gemütlich auf dem Balkon.', exampleZh: '周日我们在阳台上惬意地吃早餐。', tip: 'ü 发「迂」：gemütlich 读起来软绵绵的，像窝进沙发里。', topic: 'daily', level: 1 },
        { id: 'de-04', word: 'Reise', phonetic: '/ˈʁaɪzə/', pos: 'n.', meaning: '旅行；旅程', example: 'Unsere Reise nach München dauert fünf Tage.', exampleZh: '我们的慕尼黑之行要五天。', tip: 'Reise 和英语 rise 同源：起身出发，就是旅行。', topic: 'travel', level: 1 },
        { id: 'de-05', word: 'Koffer', phonetic: '/ˈkɔfɐ/', pos: 'n.', meaning: '行李箱', example: 'Mein Koffer ist leider zu schwer für das Handgepäck.', exampleZh: '可惜我的行李箱太重，不能当随身行李。', tip: 'Koffer 读音像「扛夫」：出门时总得有人替你扛的箱子。', topic: 'travel', level: 1 },
        { id: 'de-06', word: 'Umweg', phonetic: '/ˈʊmveːk/', pos: 'n.', meaning: '绕路；弯路', example: 'Wegen der Baustelle mussten wir einen Umweg machen.', exampleZh: '因为施工，我们只好绕了一段路。', tip: 'um（绕过）+ Weg（路）→ 绕过一段路，就是 Umweg。', topic: 'travel', level: 3 },
        { id: 'de-07', word: 'Appetit', phonetic: '/apeˈtiːt/', pos: 'n.', meaning: '食欲；胃口', example: 'Bei diesem Duft bekomme ich sofort Appetit.', exampleZh: '闻到这个香味，我立刻有了食欲。', tip: 'Appetit 读作「阿佩提特」，和法语 appétit 是同一位亲戚。', topic: 'food', level: 1 },
        { id: 'de-08', word: 'lecker', phonetic: '/ˈlɛkɐ/', pos: 'adj.', meaning: '好吃的；美味的', example: 'Der Apfelkuchen von Oma ist wirklich lecker.', exampleZh: '奶奶做的苹果蛋糕真好吃。', tip: 'lecker 像「来一口」：尝一口就停不下来。', topic: 'food', level: 1 },
        { id: 'de-09', word: 'genießen', phonetic: '/ɡəˈniːsn̩/', pos: 'v.', meaning: '享受；细细品味', example: 'Wir genießen den warmen Kaffee in der Sonne.', exampleZh: '我们在阳光下享受温热的咖啡。', tip: 'genießen 和英语 enjoy 是表亲：带着享受去体验。', topic: 'food', level: 2 },
        { id: 'de-10', word: 'Vorfreude', phonetic: '/ˈfoːɐ̯fʁɔɪdə/', pos: 'n.', meaning: '期待中的喜悦', example: 'Die Vorfreude auf die Ferien ist manchmal schöner als die Ferien selbst.', exampleZh: '对假期的期待，有时比假期本身更美好。', tip: 'vor（提前）+ Freude（快乐）→ 还没发生就先尝到的甜。', topic: 'emotion', level: 3 },
        { id: 'de-11', word: 'müde', phonetic: '/ˈmyːdə/', pos: 'adj.', meaning: '疲惫的；困的', example: 'Nach dem langen Spaziergang bin ich wirklich müde.', exampleZh: '走了很久之后，我真的累了。', tip: 'müde 的两个音节都软软的，像打完一个大哈欠。', topic: 'emotion', level: 1 },
        { id: 'de-12', word: 'stolz', phonetic: '/ʃtɔlt͡s/', pos: 'adj.', meaning: '自豪的；骄傲的', example: 'Meine Eltern sind sehr stolz auf meinen Fortschritt.', exampleZh: '父母为我的进步感到非常自豪。', tip: 'stolz 像英语 stout：腰板挺得直直的，就是自豪。', topic: 'emotion', level: 2 },
        { id: 'de-13', word: 'Besprechung', phonetic: '/bəˈʃpʁɛçʊŋ/', pos: 'n.', meaning: '会议；讨论', example: 'Die Besprechung beginnt morgen um zehn Uhr.', exampleZh: '会议明天十点开始。', tip: 'be- + sprechen（说）+ ung → 大家坐下来一起说，就是会议。', topic: 'work', level: 2 },
        { id: 'de-14', word: 'Frist', phonetic: '/fʁɪst/', pos: 'n.', meaning: '期限；截止日', example: 'Die Frist für den Bericht läuft am Freitag ab.', exampleZh: '报告的期限周五截止。', tip: 'Frist 很短，却总让人心跳加速：它是最后那条线。', topic: 'work', level: 2 },
        { id: 'de-15', word: 'Feierabend', phonetic: '/ˈfaɪɐʔaːbn̩t/', pos: 'n.', meaning: '下班后的闲暇时光', example: 'Um sechs Uhr ist endlich Feierabend!', exampleZh: '六点终于下班啦！', tip: 'Feier（庆祝）+ Abend（傍晚）→ 下班那一刻，值得庆祝。', topic: 'work', level: 1 },
        { id: 'de-16', word: 'Sonnenuntergang', phonetic: '/ˈzɔnənʔʊntɐɡaŋ/', pos: 'n.', meaning: '日落', example: 'Der Sonnenuntergang färbte den Himmel orange.', exampleZh: '日落把天空染成了橘色。', tip: 'Sonne（太阳）+ Untergang（落下）→ 太阳落下去的时刻。', topic: 'nature', level: 2 },
        { id: 'de-17', word: 'Brise', phonetic: '/ˈbʁiːzə/', pos: 'n.', meaning: '微风；轻风', example: 'Eine kühle Brise wehte vom See herüber.', exampleZh: '一阵凉爽的微风从湖面吹来。', tip: 'Brise 和英语 breeze 是亲戚，都轻得像一口气。', topic: 'nature', level: 1 },
        { id: 'de-18', word: 'Schneeglöckchen', phonetic: '/ˈʃneːɡlœkçən/', pos: 'n.', meaning: '雪花莲', example: 'Im März blühen die ersten Schneeglöckchen im Garten.', exampleZh: '三月，花园里最早的雪花莲开了。', tip: 'Schnee（雪）+ Glöckchen（小铃铛）→ 雪里摇着的小铃铛。', topic: 'nature', level: 3 }
      ]
    }
  };

  /* ---- 双语故事阅读 ---- */
  const STORY_REWARD = { xp: 20, gems: 8, replayXp: 6 };
  const STORIES = {
    en: [
      {
        id: 'en-slow-morning', title: 'A Slow Morning', titleZh: '慢一点的早晨', level: '入门', minutes: 2,
        sentences: [
          { text: 'Mia wakes up before her alarm rings.', zh: '米娅在闹钟响之前就醒了。' },
          { text: 'She opens the window and takes a deep breath of fresh air.', zh: '她打开窗，深吸一口新鲜空气。' },
          { text: 'Instead of rushing, she makes tea and watches the sky turn gold.', zh: '她没有匆匆忙忙，而是泡了茶，看着天空慢慢变成金色。' },
          { text: 'A slow morning, she thinks, is the best way to start a day.', zh: '「慢一点的早晨，」她想，「是开启一天最好的方式。」' }
        ],
        questions: [
          { q: 'What does Mia do before her alarm rings?', options: ['She wakes up', 'She calls a friend', 'She cooks dinner', 'She goes to work'], answer: 'She wakes up', explain: '第一句说她先于闹钟醒来。' },
          { q: 'What does Mia make?', options: ['Tea', 'Coffee', 'Juice', 'Soup'], answer: 'Tea', explain: '第三句：she makes tea。' },
          { q: 'What is the main idea of the story?', options: ['Enjoying a calm start', 'Running to catch a bus', 'Cleaning the whole house', 'Planning a long trip'], answer: 'Enjoying a calm start', explain: '整篇都在讲不慌不忙地开始一天。' }
        ]
      },
      {
        id: 'en-lost-ticket', title: 'The Lost Ticket', titleZh: '消失的车票', level: '进阶', minutes: 2,
        sentences: [
          { text: 'Leo was ready to board the train when he noticed his ticket was gone.', zh: '利奥正准备上火车，却发现车票不见了。' },
          { text: 'He looked in every pocket, but found nothing.', zh: '他翻遍了每个口袋，却什么也没找到。' },
          { text: 'A kind stranger handed him a ticket and said, “You dropped this near the gate.”', zh: '一位好心的陌生人递给他一张票：「你在门口掉的。」' },
          { text: 'Leo smiled and thanked her, glad that small kindness still travels with us.', zh: '利奥笑着道谢，庆幸这份小小的善意依然在我们身边传递。' }
        ],
        questions: [
          { q: 'Where was Leo?', options: ['At a train station', 'At an airport', 'In a library', 'At a cinema'], answer: 'At a train station', explain: '第一句提到 board the train（上火车）。' },
          { q: 'Who gave Leo the ticket?', options: ['A stranger', 'His sister', 'The driver', 'A police officer'], answer: 'A stranger', explain: '第三句：a kind stranger。' },
          { q: 'How did Leo feel at the end?', options: ['Grateful', 'Angry', 'Bored', 'Afraid'], answer: 'Grateful', explain: '最后一句他笑着道谢，心里很感激。' }
        ]
      }
    ],
    ja: [
      {
        id: 'ja-asa-sanpo', title: '朝の散歩', titleZh: '早晨的散步', level: '入门', minutes: 2,
        sentences: [
          { text: '毎朝、私は近くの公園を散歩します。', zh: '每天早上，我都会在附近的公园散步。' },
          { text: '空気がきれいで、鳥の声も聞こえます。', zh: '空气很清新，还能听见鸟叫声。' },
          { text: '散歩のあとは、小さなパン屋さんでパンを買います。', zh: '散完步，我会去一家小面包店买面包。' },
          { text: 'この小さな習慣が、私の一日を明るくしてくれます。', zh: '这个小小的习惯，让我的每一天都明亮起来。' }
        ],
        questions: [
          { q: '毎朝、どこを散歩しますか。', options: ['近くの公園', '駅の前', '山の上', '海のそば'], answer: '近くの公園', explain: '第一句：近くの公園を散歩します。' },
          { q: '散歩のあと、何を買いますか。', options: ['パン', '牛乳', 'お茶', '花'], answer: 'パン', explain: '第三句：パンを買います。' },
          { q: '「小さな習慣」は何をしてくれますか。', options: ['一日を明るくしてくれる', '時間を長くしてくれる', '天気を変えてくれる', '友達を増やしてくれる'], answer: '一日を明るくしてくれる', explain: '最后一句：一日を明るくしてくれます。' }
        ]
      },
      {
        id: 'ja-ame-no-hi', title: '雨の日の傘', titleZh: '雨天里的伞', level: '进阶', minutes: 2,
        sentences: [
          { text: '午後、急に雨が降ってきました。', zh: '下午突然下起雨来。' },
          { text: '傘を持っていなかった私は、店の前で少し困っていました。', zh: '没带伞的我站在店门口有点发愁。' },
          { text: 'すると、知らないおばあさんが「一緒に入りませんか」と声をかけてくれました。', zh: '这时，一位不认识的老奶奶对我说：「要不要一起走？」' },
          { text: '雨の日なのに、心はとても温かくなりました。', zh: '明明是雨天，心里却变得很温暖。' }
        ],
        questions: [
          { q: '午後、天気はどうなりましたか。', options: ['雨が降ってきた', '晴れてきた', '雪が降ってきた', '風がやんだ'], answer: '雨が降ってきた', explain: '第一句：急に雨が降ってきました。' },
          { q: '私は何を持っていませんでしたか。', options: ['傘', '財布', 'かばん', 'スマホ'], answer: '傘', explain: '第二句：傘を持っていなかった。' },
          { q: 'だれが声をかけてくれましたか。', options: ['知らないおばあさん', '友達', '店員', '先生'], answer: '知らないおばあさん', explain: '第三句：知らないおばあさん。' }
        ]
      }
    ],
    ko: [
      {
        id: 'ko-achim-sanchaek', title: '아침 산책', titleZh: '早晨的散步', level: '入门', minutes: 2,
        sentences: [
          { text: '저는 매일 아침 동네 공원을 산책해요.', zh: '我每天早上都会在小区公园散步。' },
          { text: '나무 사이로 햇살이 들어오고, 새들이 노래를 불러요.', zh: '阳光从树叶间洒下来，小鸟在唱歌。' },
          { text: '산책을 마치면 작은 카페에 들러 따뜻한 차를 마셔요.', zh: '散完步，我会去一家小咖啡馆喝杯热茶。' },
          { text: '이 작은 시간이 하루를 조금 더 기분 좋게 만들어 줘요.', zh: '这段小小的时光，让一天的心情变得更好。' }
        ],
        questions: [
          { q: '저는 매일 아침 어디를 산책해요?', options: ['동네 공원', '바닷가', '학교 운동장', '시장'], answer: '동네 공원', explain: '第一句：동네 공원을 산책해요.' },
          { q: '산책 후에 무엇을 마셔요?', options: ['따뜻한 차', '차가운 커피', '주스', '우유'], answer: '따뜻한 차', explain: '第三句：따뜻한 차를 마셔요.' },
          { q: '이 작은 시간은 하루를 어떻게 만들어 줘요?', options: ['더 기분 좋게', '더 바쁘게', '더 길게', '더 조용하게'], answer: '더 기분 좋게', explain: '最后一句：조금 더 기분 좋게 만들어 줘요.' }
        ]
      },
      {
        id: 'ko-gireul-irheun-nal', title: '길을 잃은 날', titleZh: '迷路的那天', level: '进阶', minutes: 2,
        sentences: [
          { text: '지수는 오래된 골목에서 길을 잃었어요.', zh: '智秀在古老的巷子里迷路了。' },
          { text: '지도도 없고, 휴대폰 배터리도 없어서 조금 걱정했어요.', zh: '既没有地图，手机也没电了，她有点着急。' },
          { text: '그때 한 할머니가 손을 흔들며 이쪽으로 오라고 했어요.', zh: '这时一位奶奶挥着手，让她往这边走。' },
          { text: '덕분에 지수는 골목 끝에서 멋진 전통 찻집을 발견했어요.', zh: '多亏了奶奶，智秀在巷子尽头发现了一家很棒的传统茶馆。' }
        ],
        questions: [
          { q: '지수는 어디에서 길을 잃었어요?', options: ['오래된 골목', '지하철역', '큰 공원', '백화점'], answer: '오래된 골목', explain: '第一句：오래된 골목에서 길을 잃었어요.' },
          { q: '지수에게 무엇이 없었어요?', options: ['지도와 배터리', '우산과 신발', '돈과 가방', '친구와 약속'], answer: '지도와 배터리', explain: '第二句：지도도 없고, 휴대폰 배터리도 없어서.' },
          { q: '할머니는 무엇을 했어요?', options: ['손을 흔들며 이쪽으로 오라고 했어요', '차를 사 주었어요', '지도를 그려 주었어요', '전화를 빌려 주었어요'], answer: '손을 흔들며 이쪽으로 오라고 했어요', explain: '第三句：손을 흔들며 이쪽으로 오라고 했어요.' }
        ]
      }
    ],
    es: [
      {
        id: 'es-manana-tranquila', title: 'Una mañana tranquila', titleZh: '平静的早晨', level: '入门', minutes: 2,
        sentences: [
          { text: 'Sofía se despierta antes de que suene el despertador.', zh: '索菲亚在闹钟响之前就醒了。' },
          { text: 'Abre la ventana y respira el aire fresco de la mañana.', zh: '她打开窗，呼吸清晨的新鲜空气。' },
          { text: 'No tiene prisa: prepara un café y mira cómo cambia el color del cielo.', zh: '她不着急：泡了杯咖啡，看着天空慢慢变色。' },
          { text: '«Una mañana tranquila», piensa, «es la mejor forma de empezar el día».', zh: '「平静的早晨，」她想，「是开始一天最好的方式。」' }
        ],
        questions: [
          { q: '¿Cuándo se despierta Sofía?', options: ['Antes de que suene el despertador', 'Después del desayuno', 'A mediodía', 'Cuando llega al trabajo'], answer: 'Antes de que suene el despertador', explain: '第一句：antes de que suene el despertador。' },
          { q: '¿Qué prepara Sofía?', options: ['Un café', 'Una sopa', 'Un pastel', 'Un té'], answer: 'Un café', explain: '第三句：prepara un café。' },
          { q: '¿Cómo es la mañana de Sofía?', options: ['Tranquila', 'Estresante', 'Triste', 'Ruidoso'], answer: 'Tranquila', explain: '标题和最后一句都用了 tranquila（平静的）。' }
        ]
      },
      {
        id: 'es-billete-perdido', title: 'El billete perdido', titleZh: '丢失的车票', level: '进阶', minutes: 2,
        sentences: [
          { text: 'Leo estaba a punto de subir al tren cuando vio que su billete no estaba.', zh: '利奥正要上火车，却发现车票不见了。' },
          { text: 'Buscó en todos los bolsillos, pero no encontró nada.', zh: '他翻遍了所有口袋，却什么也没找到。' },
          { text: 'Una señora amable le dio un billete y dijo: «Se te cayó cerca de la puerta».', zh: '一位好心的女士把车票递给他，说：「你掉在门口附近了。」' },
          { text: 'Leo sonrió y le dio las gracias.', zh: '利奥笑着向她道谢。' }
        ],
        questions: [
          { q: '¿Qué perdió Leo?', options: ['Su billete', 'Su maleta', 'Su teléfono', 'Su llave'], answer: 'Su billete', explain: '标题和第一句都提到 billete（车票）。' },
          { q: '¿Quién le dio el billete?', options: ['Una señora amable', 'El revisor', 'Su amigo', 'Un niño'], answer: 'Una señora amable', explain: '第三句：Una señora amable le dio un billete。' },
          { q: '¿Qué hizo Leo al final?', options: ['Sonrió y dio las gracias', 'Se enfadó', 'Se fue corriendo', 'Lloró'], answer: 'Sonrió y dio las gracias', explain: '最后一句：Leo sonrió y le dio las gracias。' }
        ]
      }
    ],
    fr: [
      {
        id: 'fr-matin-doux', title: 'Un matin doux', titleZh: '温柔的早晨', level: '入门', minutes: 2,
        sentences: [
          { text: 'Camille se réveille avant son réveil.', zh: '卡米尔在闹钟响之前就醒了。' },
          { text: 'Elle ouvre la fenêtre et respire l’air frais du matin.', zh: '她打开窗，呼吸清晨的新鲜空气。' },
          { text: 'Sans se presser, elle prépare un thé et regarde le ciel changer de couleur.', zh: '她不慌不忙地泡了茶，看着天空变换颜色。' },
          { text: '« Un matin doux », pense-t-elle, « c’est la meilleure façon de commencer la journée ».', zh: '「温柔的早晨，」她想，「是开始一天最好的方式。」' }
        ],
        questions: [
          { q: 'Que fait Camille avant son réveil ?', options: ['Elle se réveille', 'Elle dort encore', 'Elle travaille', 'Elle téléphone'], answer: 'Elle se réveille', explain: '第一句：se réveille avant son réveil。' },
          { q: 'Que prépare-t-elle ?', options: ['Un thé', 'Un café', 'Un jus', 'Un gâteau'], answer: 'Un thé', explain: '第三句：elle prépare un thé。' },
          { q: 'Quel est le ton de l’histoire ?', options: ['Doux et calme', 'Triste et sombre', 'Stressant', 'Comique'], answer: 'Doux et calme', explain: '标题 Un matin doux 和整篇都传递出温柔平静的感觉。' }
        ]
      },
      {
        id: 'fr-ticket-perdu', title: 'Le ticket perdu', titleZh: '丢失的车票', level: '进阶', minutes: 2,
        sentences: [
          { text: 'Léo allait monter dans le train quand il a vu qu’il n’avait plus son billet.', zh: '莱奥正要上火车，却发现车票不见了。' },
          { text: 'Il a cherché dans toutes ses poches, mais il n’a rien trouvé.', zh: '他翻遍了所有口袋，却什么也没找到。' },
          { text: 'Une dame gentille lui a tendu un billet : « Vous l’avez fait tomber près de la porte. »', zh: '一位好心的女士把车票递给他：「您掉在门口附近了。」' },
          { text: 'Léo a souri et l’a remerciée.', zh: '莱奥笑着向她道谢。' }
        ],
        questions: [
          { q: 'Qu’est-ce que Léo a perdu ?', options: ['Son billet', 'Son sac', 'Son téléphone', 'Son manteau'], answer: 'Son billet', explain: '标题 Le ticket perdu 和第一句都提示了车票。' },
          { q: 'Qui lui a donné le billet ?', options: ['Une dame gentille', 'Le contrôleur', 'Son frère', 'Un enfant'], answer: 'Une dame gentille', explain: '第三句：Une dame gentille lui a tendu un billet。' },
          { q: 'Comment se termine l’histoire ?', options: ['Léo sourit et remercie la dame', 'Léo rate le train', 'Léo se fâche', 'Léo rentre chez lui'], answer: 'Léo sourit et remercie la dame', explain: '最后一句：Léo a souri et l’a remerciée。' }
        ]
      }
    ],
    de: [
      {
        id: 'de-langsamer-morgen', title: 'Ein langsamer Morgen', titleZh: '慢一点的早晨', level: '入门', minutes: 2,
        sentences: [
          { text: 'Mia wacht vor ihrem Wecker auf.', zh: '米娅在闹钟响之前就醒了。' },
          { text: 'Sie öffnet das Fenster und atmet die frische Morgenluft ein.', zh: '她打开窗，深吸清晨的新鲜空气。' },
          { text: 'Statt zu hetzen, kocht sie Tee und beobachtet, wie der Himmel golden wird.', zh: '她没有匆忙，而是泡了茶，看着天空变成金色。' },
          { text: '„Ein langsamer Morgen“, denkt sie, „ist der beste Start in den Tag.“', zh: '「慢一点的早晨，」她想，「是一天最好的开始。」' }
        ],
        questions: [
          { q: 'Wann wacht Mia auf?', options: ['Vor ihrem Wecker', 'Nach dem Frühstück', 'Um Mittag', 'Am Abend'], answer: 'Vor ihrem Wecker', explain: '第一句：vor ihrem Wecker（闹钟响之前）。' },
          { q: 'Was kocht Mia?', options: ['Tee', 'Kaffee', 'Suppe', 'Milch'], answer: 'Tee', explain: '第三句：kocht sie Tee。' },
          { q: 'Wie ist der Morgen?', options: ['Ruhig', 'Stressig', 'Traurig', 'Laut'], answer: 'Ruhig', explain: '标题 Ein langsamer Morgen 和全文都说明这个早晨很从容。' }
        ]
      },
      {
        id: 'de-verlorener-koffer', title: 'Der verlorene Koffer', titleZh: '丢失的行李箱', level: '进阶', minutes: 2,
        sentences: [
          { text: 'Paul stand am Bahnhof und suchte seinen Koffer.', zh: '保罗站在火车站找他的行李箱。' },
          { text: 'Er schaute überall, aber der Koffer war weg.', zh: '他四处张望，可行李箱不见了。' },
          { text: 'Eine freundliche Frau zeigte auf einen Koffer neben der Bank.', zh: '一位友善的女士指了指长椅旁的箱子。' },
          { text: 'Paul lachte erleichtert und bedankte sich herzlich bei ihr.', zh: '保罗松了口气，笑着向她连声道谢。' }
        ],
        questions: [
          { q: 'Wo stand Paul?', options: ['Am Bahnhof', 'Im Flugzeug', 'Zu Hause', 'In der Schule'], answer: 'Am Bahnhof', explain: '第一句：Paul stand am Bahnhof。' },
          { q: 'Wer half Paul?', options: ['Eine freundliche Frau', 'Ein alter Mann', 'Ein Polizist', 'Ein Kind'], answer: 'Eine freundliche Frau', explain: '第三句：Eine freundliche Frau zeigte auf einen Koffer。' },
          { q: 'Wie fühlte sich Paul am Ende?', options: ['Erleichtert', 'Wütend', 'Müde', 'Ängstlich'], answer: 'Erleichtert', explain: '最后一句：Paul lachte erleichtert（如释重负地笑了）。' }
        ]
      }
    ]
  };

  const MODE_META = {
    daily: { title: '今日闯关', icon: 'target', color: 'cobalt', tag: '8 题 · 约 3 分钟', desc: '新词 + 到期复习自动配比，看义、填空、听音混着来。' },
    quick: { title: '混合快练', icon: 'bolt', color: 'coral', tag: '10 题 · 约 4 分钟', desc: '题量加码、题型轮换，适合今天状态正好。' },
    timed: { title: '60 秒限时挑战', icon: 'stopwatch', color: 'sun', tag: '60 秒 · 答对即计分', desc: '倒计时 60 秒，看义、听音、填空连番上阵，看看你能答对多少题。' },
    spell: { title: '拼写挑战', icon: 'edit', color: 'lime', tag: '6 题 · 拼写专练', desc: '看释义和例句提示，把单词完整拼出来。' },
    listen: { title: '听音辨词', icon: 'volume', color: 'pink', tag: '6 题 · 磨耳朵', desc: '听发音选单词，让耳朵先认识它。' }
  };

  /* ---- 多邻国式玩法：任务 / 闯关 / 小铺 / 联赛 ---- */
  const TIMED_SECONDS = 60;
  const LEGEND_HEARTS = 3;
  const LEGEND_REWARD = { xp: 25, gems: 15 };
  const QUEST_TARGETS = { finish: 1, correct: 8, special: 2 };
  const QUEST_META = {
    finish: { title: '完成 1 轮练习', desc: '任意模式完整答完一轮就算', icon: 'bolt', gems: 10, xp: 10 },
    correct: { title: '答对 8 道题', desc: '今天累计答对 8 道题', icon: 'target', gems: 10, xp: 15 },
    special: { title: '拼写/听音答对 2 题', desc: '拼写、听音题答对 2 道即计数', icon: 'edit', gems: 10, xp: 15 }
  };
  const DAILY_CHEST_REWARD = { gems: 20, xp: 20 };
  const UNIT_CHEST_REWARD = { gems: 10, xp: 15 };
  const SHOP_PRICES = { shield: 20, boost: 30 };

  const PATH_UNITS = [
    { id: 'daily', short: '日常', label: 'DAILY', title: '日常 · 把日子过成词', desc: '从每天都会遇到的场景开始，先把高频词收入口袋。', color: '#2447E8', soft: '#E5EAFF' },
    { id: 'travel', short: '旅行', label: 'TRAVEL', title: '旅行 · 出发前先学会', desc: '行程、行李、迷路……旅途里最用得上的那几个词。', color: '#C2820C', soft: '#FFEFC3' },
    { id: 'food', short: '美食', label: 'FOOD', title: '美食 · 把味道说出来', desc: '嘴馋、香辣、细细品味，让好吃的词也有画面感。', color: '#DE5838', soft: '#FFE4DC' },
    { id: 'emotion', short: '情绪', label: 'EMOTION', title: '情绪 · 说出心里的天气', desc: '开心、失落、紧张、怀念，把细腻的感受讲清楚。', color: '#CF4B85', soft: '#FFE3EF' },
    { id: 'work', short: '职场', label: 'WORK', title: '职场 · 开会与截止日', desc: '会议、期限、加班和委派，办公室高频表达一次拿下。', color: '#0E9473', soft: '#DFF6EC' },
    { id: 'nature', short: '自然', label: 'NATURE', title: '自然 · 风、天空与花', desc: '晚霞、微风、初雪和花香，用词把风景留久一点。', color: '#5F8410', soft: '#EAF7CE' }
  ];
  const PATH_NODE_META = [
    { name: '词义初识', desc: '看词选义 · 看义选词 · 听音辨词', types: ['meaning', 'reverse', 'listen'] },
    { name: '学以致用', desc: '例句填空 · 拼写挑战 · 看词选义', types: ['cloze', 'spell', 'meaning'] },
    { name: '语境进阶', desc: '例句填空 · 听音辨词 · 看义选词', types: ['cloze', 'listen', 'reverse'] },
    { name: '单元终考', desc: '拼写挑战 · 例句填空 · 看词选义', types: ['spell', 'cloze', 'meaning'] }
  ];
  const PATH_MILESTONES = [
    { id: 'm12', stars: 12, gems: 15, xp: 20 },
    { id: 'm36', stars: 36, gems: 25, xp: 30 },
    { id: 'm72', stars: 72, gems: 40, xp: 50 }
  ];
  const PATH_NODES = [];
  PATH_UNITS.forEach(function (unit, unitIndex) {
    PATH_NODE_META.forEach(function (meta, nodeIndex) {
      PATH_NODES.push({
        id: unit.id + '-' + nodeIndex, topic: unit.id, unitIndex: unitIndex, nodeIndex: nodeIndex,
        order: PATH_NODES.length, name: meta.name, desc: meta.desc, types: meta.types, unit: unit
      });
    });
  });

  const LEAGUE_BOTS = [
    { name: '阿梨', color: '#2447E8', target: 130 },
    { name: 'Milo', color: '#DE5838', target: 185 },
    { name: '柚子', color: '#0E9473', target: 240 },
    { name: '南风', color: '#7A5AF8', target: 305 },
    { name: '七喜', color: '#CF4B85', target: 360 },
    { name: 'Luna', color: '#B8780E', target: 420 },
    { name: '阿澈', color: '#3D5A80', target: 480 },
    { name: '团子', color: '#5F8410', target: 545 },
    { name: '小满', color: '#C24E74', target: 620 }
  ];
  const LEAGUE_PROMOTE = 3;
  const LEAGUE_DEMOTE = 2;
  const LEAGUE_TIERS = [
    { id: 'bronze', name: '青铜联赛', short: '青铜', icon: 'shield', color: '#9A5F36', soft: '#F7E6D8', scale: 0.68, desc: '新手保护段位，不会降级。本周前 3 名就能晋级白银联赛。' },
    { id: 'silver', name: '白银联赛', short: '白银', icon: 'medal', color: '#5B6B85', soft: '#E9EEF6', scale: 0.85, desc: '稳步进阶的舞台。前 3 名晋级黄金联赛，后 2 名回到青铜联赛。' },
    { id: 'gold', name: '黄金联赛', short: '黄金', icon: 'trophy', color: '#B8780E', soft: '#FFF1C9', scale: 1.0, desc: '竞争开始升温。前 3 名晋级钻石联赛，后 2 名降至白银联赛。' },
    { id: 'diamond', name: '钻石联赛', short: '钻石', icon: 'gem', color: '#1B7E9C', soft: '#DDF4FB', scale: 1.22, desc: '高手云集的赛场。前 3 名晋级大师联赛，后 2 名降至黄金联赛。' },
    { id: 'master', name: '大师联赛', short: '大师', icon: 'crown', color: '#6C4FD8', soft: '#ECE6FF', scale: 1.45, desc: '最高段位。前 3 名守住领奖台，后 2 名降至钻石联赛。' }
  ];
  function leagueRewardForRank(rank) {
    if (rank === 1) return { gems: 40, xp: 30 };
    if (rank === 2) return { gems: 30, xp: 20 };
    if (rank === 3) return { gems: 20, xp: 15 };
    if (rank <= 6) return { gems: 10, xp: 10 };
    return { gems: 5, xp: 5 };
  }

  /* =====================================================
     2. 基础工具
     ===================================================== */
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function icon(name) {
    return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanStr(value, max) {
    if (value == null) return '';
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    let s = String(value).replace(/\s+/g, ' ').trim();
    if (max && s.length > max) s = s.slice(0, max).trim();
    return s;
  }

  let idCounter = 0;
  function uid(prefix) {
    idCounter += 1;
    return (prefix || 'id') + '_' + Date.now().toString(36) + idCounter.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function dayStr(offset) {
    const d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return ymd(d);
  }

  function dateFromDay(day) {
    const parts = String(day || '').split('-').map(Number);
    return new Date(parts[0] || 1970, (parts[1] || 1) - 1, parts[2] || 1);
  }

  function dayGap(fromDay, toDay) {
    return Math.round((dateFromDay(toDay).getTime() - dateFromDay(fromDay).getTime()) / 86400000);
  }

  function addDayStr(day, n) {
    const d = dateFromDay(day);
    d.setDate(d.getDate() + (n || 0));
    return ymd(d);
  }

  function weekStartStr() {
    const d = new Date();
    const day = d.getDay();
    d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
    return ymd(d);
  }

  function weekRangeLabel(weekStr) {
    const start = dateFromDay(weekStr || weekStartStr());
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 6);
    return (start.getMonth() + 1) + '月' + start.getDate() + '日 - ' + (end.getMonth() + 1) + '月' + end.getDate() + '日';
  }

  function weekShortLabel(weekStr) {
    const start = dateFromDay(weekStr || weekStartStr());
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 6);
    return (start.getMonth() + 1) + '.' + start.getDate() + ' - ' + (end.getMonth() + 1) + '.' + end.getDate();
  }

  function dateLabel() {
    const d = new Date();
    const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + wd;
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 5) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function truncate(str, n) {
    const s = String(str == null ? '' : str);
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function initialOf(name) {
    const arr = Array.from(String(name || '光').trim());
    return (arr[0] || '光').toUpperCase();
  }

  function langTile(code, size) {
    const L = LANGUAGES[code];
    if (!L) return '';
    return '<span class="lang-tile ' + (size === 'sm' ? 'sm ' : '') + (L.tileClass || '') + '" style="--lang-color:' + L.color + ';--lang-soft:' + L.soft + '">' + L.short + '</span>';
  }

  function wordLangClass(lang) {
    return (lang === 'ja' || lang === 'ko') ? 'zh' : '';
  }

  function typeBadge(type) {
    const meta = TYPE_META[type];
    if (!meta) return '';
    return '<span class="type-badge type-' + type + '"><span class="type-seal">' + meta.glyph + '</span>' + meta.label + '</span>';
  }

  function sourceMeta(pack) {
    if (pack.source === 'ai') return { label: 'AI 生成', cls: 'ai' };
    if (pack.source === 'seed') return { label: '热身题集', cls: 'seed' };
    if (pack.source === 'wrong') return { label: '自动收集', cls: 'wrong' };
    return { label: '灵感组题', cls: 'local' };
  }

  function mascotSvg() {
    return '<svg viewBox="0 0 200 210" aria-hidden="true">' +
      '<ellipse cx="100" cy="192" rx="54" ry="8" fill="#1C1A17" opacity=".13"/>' +
      '<g class="mascot-bob">' +
      '<path d="M100 8C106 30 114 38 136 44 114 50 106 58 100 80 94 58 86 50 64 44 86 38 94 30 100 8Z" fill="#C8F169" stroke="#1C1A17" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M100 66C150 66 175 100 175 136 175 168 143 186 100 186 57 186 25 168 25 136 25 100 50 66 100 66Z" fill="#FFD35C" stroke="#1C1A17" stroke-width="6"/>' +
      '<ellipse cx="76" cy="126" rx="7" ry="9" fill="#1C1A17"/><ellipse cx="124" cy="126" rx="7" ry="9" fill="#1C1A17"/>' +
      '<circle cx="73.5" cy="122.5" r="2.4" fill="#fff"/><circle cx="121.5" cy="122.5" r="2.4" fill="#fff"/>' +
      '<ellipse cx="59" cy="146" rx="10" ry="6" fill="#FF6B4A" opacity=".65"/><ellipse cx="141" cy="146" rx="10" ry="6" fill="#FF6B4A" opacity=".65"/>' +
      '<path d="M88 146c5 9 19 9 24 0" fill="none" stroke="#1C1A17" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M34 140c-14-4-20-12-22-20M166 140c14-4 20-12 22-20" fill="none" stroke="#1C1A17" stroke-width="6" stroke-linecap="round"/>' +
      '</g></svg>';
  }

  /* =====================================================
     3. 数据读写与状态
     ===================================================== */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function removeKey(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function createDailyQuests() {
    return {
      date: dayStr(),
      chestClaimed: false,
      items: [
        { id: 'finish', progress: 0, target: QUEST_TARGETS.finish, claimed: false },
        { id: 'correct', progress: 0, target: QUEST_TARGETS.correct, claimed: false },
        { id: 'special', progress: 0, target: QUEST_TARGETS.special, claimed: false }
      ]
    };
  }

  function createProfile() {
    return {
      language: null,
      goal: 20,
      xp: 0,
      gems: 60,
      shields: 0,
      boost: { left: 0 },
      streak: 0,
      lastStudyDate: null,
      today: { date: dayStr(), words: [], xp: 0, answered: 0, correct: 0 },
      history: {},
      quests: createDailyQuests(),
      path: {},
      stories: {},
      league: { tier: 0, week: weekStartStr(), lastResult: null, history: [], live: null },
      totalAnswered: 0,
      totalCorrect: 0,
      totalSessions: 0,
      perfectSessions: 0,
      maxCombo: 0,
      progress: {},
      packs: [],
      wrong: [],
      stats: { wrongCleared: 0, createdPacks: 0, questsClaimed: 0, chestsOpened: 0, shieldsUsed: 0, timedBest: 0, timedPlays: 0, storiesRead: 0, legendCleared: 0 },
      settings: {
        sound: true,
        ai: { provider: 'deepseek', baseUrl: AI_PRESETS.deepseek.baseUrl, model: AI_PRESETS.deepseek.model, apiKey: '' }
      },
      createdAt: Date.now()
    };
  }

  function normalizeProfile(raw) {
    const base = createProfile();
    const p = raw && typeof raw === 'object' ? raw : {};
    const merged = Object.assign({}, base, p);
    merged.today = Object.assign({}, base.today, p.today || {});
    if (!Array.isArray(merged.today.words)) merged.today.words = [];
    merged.gems = (typeof p.gems === 'number' && isFinite(p.gems)) ? Math.max(0, Math.floor(p.gems)) : base.gems;
    merged.shields = (typeof p.shields === 'number' && isFinite(p.shields)) ? Math.max(0, Math.min(3, Math.floor(p.shields))) : 0;
    merged.boost = { left: Math.max(0, Math.min(24, Math.round(Number(p.boost && p.boost.left) || 0))) };
    merged.history = p.history && typeof p.history === 'object' ? p.history : {};
    merged.quests = (p.quests && Array.isArray(p.quests.items)) ? p.quests : base.quests;
    merged.path = p.path && typeof p.path === 'object' ? p.path : {};
    merged.stories = p.stories && typeof p.stories === 'object' ? p.stories : {};
    const rawLeague = p.league && typeof p.league === 'object' ? p.league : {};
    const leagueTier = Math.max(0, Math.min(LEAGUE_TIERS.length - 1, Math.floor(Number(rawLeague.tier) || 0)));
    const rawLive = rawLeague.live && typeof rawLeague.live === 'object' ? rawLeague.live : null;
    merged.league = {
      tier: leagueTier,
      week: (typeof rawLeague.week === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawLeague.week)) ? rawLeague.week : weekStartStr(),
      lastResult: rawLeague.lastResult && typeof rawLeague.lastResult === 'object' ? rawLeague.lastResult : null,
      history: Array.isArray(rawLeague.history) ? rawLeague.history.slice(0, 12) : [],
      live: (rawLive && typeof rawLive.week === 'string' && rawLive.bots && typeof rawLive.bots === 'object') ? {
        week: rawLive.week,
        tier: Math.max(0, Math.min(LEAGUE_TIERS.length - 1, Math.floor(Number(rawLive.tier) || 0))),
        bots: rawLive.bots,
        updatedAt: Number(rawLive.updatedAt) || 0
      } : null
    };
    merged.settings = Object.assign({}, base.settings, p.settings || {});
    merged.settings.ai = Object.assign({}, base.settings.ai, (p.settings && p.settings.ai) || {});
    merged.stats = Object.assign({}, base.stats, p.stats || {});
    merged.progress = p.progress && typeof p.progress === 'object' ? p.progress : {};
    merged.packs = Array.isArray(p.packs) ? p.packs : [];
    merged.wrong = Array.isArray(p.wrong) ? p.wrong : [];
    return merged;
  }

  const state = {
    users: [],
    profiles: {},
    userId: null,
    user: null,
    view: 'home',
    authTab: 'login',
    authEmailDraft: '',
    onboarding: { lang: null, goal: 20 },
    library: { search: '', topic: 'all' },
    bank: { filter: 'all', search: '' },
    studio: {
      topic: 'all', customTopic: '', difficulty: 'mid', count: 8,
      types: ['meaning', 'reverse', 'cloze'], engine: 'ai',
      loading: false, loadingMsg: '', preview: null, error: null,
      _ticker: null, _token: 0
    },
    session: null,
    story: { id: null, phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null },
    modalResolve: null,
    streakNotice: null,
    leagueNotice: null
  };

  function saveUsers() { writeJSON(STORAGE.users, state.users); }
  function saveProfiles() { writeJSON(STORAGE.profiles, state.profiles); }
  function setSession(userId) { writeJSON(STORAGE.session, userId); }

  function currentLang() {
    return (state.user && state.user.language) || 'en';
  }

  function ensureDaily(user) {
    if (!user) return null;
    const today = dayStr();
    if (!user.today || user.today.date !== today) {
      user.today = { date: today, words: [], xp: 0, answered: 0, correct: 0 };
      user.quests = createDailyQuests();
    }
    if (!Array.isArray(user.today.words)) user.today.words = [];
    if (!user.quests || user.quests.date !== today || !Array.isArray(user.quests.items)) user.quests = createDailyQuests();
    user.quests.items.forEach(function (item) {
      if (QUEST_TARGETS[item.id] != null) {
        item.target = QUEST_TARGETS[item.id];
        item.progress = Math.min(item.target, Math.max(0, Number(item.progress) || 0));
      }
    });
    return user.today;
  }

  function ensureHistoryDay(user, day) {
    if (!user.history || typeof user.history !== 'object') user.history = {};
    const key = day || dayStr();
    let h = user.history[key];
    if (!h || typeof h !== 'object') { h = {}; user.history[key] = h; }
    h.xp = Number(h.xp) || 0;
    h.answered = Number(h.answered) || 0;
    h.correct = Number(h.correct) || 0;
    h.words = Number(h.words) || 0;
    h.goalMet = !!h.goalMet;
    return h;
  }

  function grantReward(user, xp, gems) {
    ensureDaily(user);
    const addXp = Math.max(0, Math.round(Number(xp) || 0));
    const addGems = Math.max(0, Math.round(Number(gems) || 0));
    if (addXp) {
      user.xp = (user.xp || 0) + addXp;
      user.today.xp = (user.today.xp || 0) + addXp;
      ensureHistoryDay(user).xp += addXp;
    }
    if (addGems) user.gems = Math.max(0, (user.gems || 0) + addGems);
  }

  function bumpQuest(user, id, amount) {
    ensureDaily(user);
    const item = user.quests.items.find(function (x) { return x.id === id; });
    if (!item) return;
    item.progress = Math.min(item.target, (item.progress || 0) + (amount || 1));
  }

  function questsAllClaimed(user) {
    ensureDaily(user);
    return user.quests.items.every(function (x) { return !!x.claimed; });
  }

  function getWeeklyXp(user) {
    if (!user) return 0;
    const start = weekStartStr();
    const today = dayStr();
    let total = 0;
    Object.keys(user.history || {}).forEach(function (d) {
      if (d >= start && d <= today) total += Number(user.history[d] && user.history[d].xp) || 0;
    });
    return total;
  }

  function reconcileStreak(user) {
    if (!user || !user.streak || !user.lastStudyDate) return null;
    const gap = dayGap(user.lastStudyDate, dayStr());
    if (gap <= 1) return null;
    const missed = gap - 1;
    const shields = user.shields || 0;
    if (shields >= missed) {
      user.shields = shields - missed;
      user.lastStudyDate = dayStr(-1);
      user.stats.shieldsUsed = (user.stats.shieldsUsed || 0) + missed;
      return { used: missed, streak: user.streak, remaining: user.shields };
    }
    user.streak = 0;
    return { used: 0, broken: true };
  }

  function ensureStreakReconciled(user) {
    const rec = reconcileStreak(user);
    if (!rec) return null;
    if (rec.used) {
      state.streakNotice = { type: 'ok', text: '连胜护盾生效，替你守住了 ' + rec.streak + ' 天连胜（消耗 ' + rec.used + ' 个护盾）。' };
    } else if (rec.broken) {
      state.streakNotice = { type: 'warn', text: '连胜中断了，没关系，从今天重新开始点亮吧。' };
    }
    return rec;
  }

  function flushStreakNotice() {
    if (!state.streakNotice) return;
    const notice = state.streakNotice;
    state.streakNotice = null;
    setTimeout(function () { toast(notice.text, notice.type); }, 60);
  }

  function effectiveStreak(user) {
    if (!user || !user.lastStudyDate) return 0;
    if (user.lastStudyDate === dayStr() || user.lastStudyDate === dayStr(-1)) return user.streak || 0;
    return 0;
  }

  function todayCountForLang(user, lang) {
    if (!user || !user.today || !Array.isArray(user.today.words)) return 0;
    return user.today.words.filter(function (key) {
      return key.indexOf(lang + '-') === 0 || key.indexOf(lang + ':') === 0;
    }).length;
  }

  function touchStreak(user) {
    const rec = reconcileStreak(user);
    if (rec && rec.used) toast('连胜护盾生效，替你守住了 ' + rec.streak + ' 天连胜！', 'ok');
    const today = dayStr();
    if (user.lastStudyDate === today) return;
    if (user.lastStudyDate === dayStr(-1)) user.streak = (user.streak || 0) + 1;
    else user.streak = 1;
    user.lastStudyDate = today;
  }

  /* ---- 闯关地图 ---- */
  function ensurePath(user, lang) {
    if (!user.path || typeof user.path !== 'object') user.path = {};
    let p = user.path[lang];
    if (!p || typeof p !== 'object') { p = {}; user.path[lang] = p; }
    if (!p.nodes || typeof p.nodes !== 'object') p.nodes = {};
    if (!p.chests || typeof p.chests !== 'object') p.chests = {};
    if (!p.legend || typeof p.legend !== 'object') p.legend = {};
    if (!p.milestones || typeof p.milestones !== 'object') p.milestones = {};
    return p;
  }

  function getLegendRec(user, lang, nodeId) {
    const p = ensurePath(user, lang);
    return p.legend[nodeId] || null;
  }

  function getMilestoneStates(user, lang) {
    const p = ensurePath(user, lang);
    const stars = getPathProgress(user, lang).stars;
    return PATH_MILESTONES.map(function (def) {
      const claimed = !!p.milestones[def.id];
      const unlocked = stars >= def.stars;
      return { def: def, claimed: claimed, unlocked: unlocked, canClaim: unlocked && !claimed };
    });
  }

  function getPathNodeDef(nodeId) {
    return PATH_NODES.find(function (n) { return n.id === nodeId; }) || null;
  }

  function getNodeRec(user, lang, nodeId) {
    const p = ensurePath(user, lang);
    return p.nodes[nodeId] || { stars: 0, best: 0, attempts: 0, completedAt: null };
  }

  function isPathNodeUnlocked(user, lang, nodeId) {
    const idx = PATH_NODES.findIndex(function (n) { return n.id === nodeId; });
    if (idx < 0) return false;
    if (idx === 0) return true;
    const prev = PATH_NODES[idx - 1];
    return (getNodeRec(user, lang, prev.id).stars || 0) >= 1;
  }

  function getPathProgress(user, lang) {
    const p = ensurePath(user, lang);
    let completed = 0;
    let stars = 0;
    let next = null;
    let chests = 0;
    PATH_NODES.forEach(function (n) {
      const rec = p.nodes[n.id];
      const s = Number(rec && rec.stars) || 0;
      if (s >= 1) completed += 1;
      stars += Math.min(3, Math.max(0, s));
      if (!next && s < 1) next = n;
    });
    PATH_UNITS.forEach(function (u) { if (p.chests[u.id]) chests += 1; });
    return { completed: completed, total: PATH_NODES.length, stars: stars, maxStars: PATH_NODES.length * 3, next: next, chests: chests };
  }

  function getUnitChestState(user, lang, topic) {
    const p = ensurePath(user, lang);
    const nodes = PATH_NODES.filter(function (n) { return n.topic === topic; });
    const ready = nodes.length > 0 && nodes.every(function (n) {
      return (Number(p.nodes[n.id] && p.nodes[n.id].stars) || 0) >= 1;
    });
    const claimed = !!p.chests[topic];
    return { ready: ready, claimed: claimed, canClaim: ready && !claimed };
  }

  function countThreeStarNodes(user) {
    let count = 0;
    Object.keys(user.path || {}).forEach(function (lang) {
      const nodes = (user.path[lang] && user.path[lang].nodes) || {};
      Object.keys(nodes).forEach(function (id) {
        if ((Number(nodes[id] && nodes[id].stars) || 0) >= 3) count += 1;
      });
    });
    return count;
  }

  /* ---- 本周联赛（本地离线模拟 · 段位升降级） ---- */
  function getLeagueTier(user) {
    const l = user && user.league;
    const idx = l ? Number(l.tier) || 0 : 0;
    return Math.max(0, Math.min(LEAGUE_TIERS.length - 1, idx));
  }

  function getWeekStatsFromHistory(user, ws) {
    const end = addDayStr(ws, 6);
    let xp = 0;
    let answered = 0;
    Object.keys(user.history || {}).forEach(function (d) {
      if (d >= ws && d <= end) {
        const h = user.history[d] || {};
        xp += Number(h.xp) || 0;
        answered += Number(h.answered) || 0;
      }
    });
    return { xp: xp, answered: answered };
  }

  function currentLeagueProgress(ws) {
    const dayIdx = Math.max(0, Math.min(6, dayGap(ws, dayStr())));
    const now = new Date();
    return Math.min(1, (dayIdx + Math.min(1, (now.getHours() + 1) / 24) + 0.35) / 7);
  }

  function buildLeagueBotRows(ws, tierIdx, progress, liveBots) {
    const tier = LEAGUE_TIERS[tierIdx] || LEAGUE_TIERS[0];
    return LEAGUE_BOTS.map(function (b) {
      const wobble = ((hashString(ws + '|' + tierIdx + '|' + b.name) % 25) - 12) / 100;
      const target = Math.max(40, Math.round(b.target * tier.scale * (1 + wobble)));
      const wave = ((hashString(ws + '#w' + tierIdx + '#' + b.name) % 9) - 4) / 100;
      const factor = Math.min(1, Math.max(0.03, progress * (1 + wave * 0.4)));
      const baseXp = Math.max(0, Math.round(target * factor));
      const liveXp = liveBots && Number(liveBots[b.name]) > 0 ? Math.min(target, Math.round(Number(liveBots[b.name]))) : 0;
      return {
        name: b.name, initial: Array.from(b.name)[0].toUpperCase(), color: b.color,
        xp: Math.max(baseXp, liveXp), baseXp: baseXp, target: target, isUser: false
      };
    });
  }

  function getLeagueRows(opts) {
    opts = opts || {};
    const user = state.user;
    if (!user) return [];
    const ws = opts.week || weekStartStr();
    const tierIdx = opts.tier != null ? opts.tier : getLeagueTier(user);
    const progress = opts.progress != null ? opts.progress : currentLeagueProgress(ws);
    let liveBots = opts.liveBots;
    if (liveBots === undefined) {
      const live = user.league && user.league.live;
      liveBots = (live && live.week === ws && live.tier === tierIdx) ? live.bots : null;
    }
    const rows = buildLeagueBotRows(ws, tierIdx, progress, liveBots);
    rows.push({
      name: user.name, initial: initialOf(user.name), color: '#1C1A17',
      xp: opts.userXp != null ? opts.userXp : getWeeklyXp(user), isUser: true
    });
    rows.sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (a.isUser) return -1;
      if (b.isUser) return 1;
      return a.name.localeCompare(b.name);
    });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return rows;
  }

  function ensureLeagueSettled(user) {
    if (!user) return null;
    if (!user.league || typeof user.league !== 'object') {
      user.league = { tier: 0, week: weekStartStr(), lastResult: null, history: [], live: null };
      return null;
    }
    if (!Array.isArray(user.league.history)) user.league.history = [];
    if (user.league.lastResult === undefined) user.league.lastResult = null;
    const cur = weekStartStr();
    const oldWeek = user.league.week;
    if (!oldWeek || oldWeek > cur) { user.league.week = cur; return null; }
    if (oldWeek === cur) return null;
    const tierBefore = getLeagueTier(user);
    const stats = getWeekStatsFromHistory(user, oldWeek);
    let result;
    if (stats.xp > 0 || stats.answered > 0) {
      const rows = getLeagueRows({ week: oldWeek, tier: tierBefore, progress: 1, userXp: stats.xp });
      const me = rows.find(function (r) { return r.isUser; });
      const rank = me ? me.rank : rows.length;
      const promoted = rank <= LEAGUE_PROMOTE && tierBefore < LEAGUE_TIERS.length - 1;
      const demoted = rank > rows.length - LEAGUE_DEMOTE && tierBefore > 0;
      const tierAfter = tierBefore + (promoted ? 1 : 0) - (demoted ? 1 : 0);
      const reward = leagueRewardForRank(rank);
      result = {
        week: oldWeek, rank: rank, xp: stats.xp, tierBefore: tierBefore, tierAfter: tierAfter,
        promoted: promoted, demoted: demoted, participated: true, reward: reward
      };
      user.league.tier = tierAfter;
      grantReward(user, reward.xp, reward.gems);
      user.league.history.unshift({
        week: oldWeek, rank: rank, xp: stats.xp, tierBefore: tierBefore, tierAfter: tierAfter,
        promoted: promoted, demoted: demoted, reward: reward, at: Date.now()
      });
      if (user.league.history.length > 12) user.league.history = user.league.history.slice(0, 12);
    } else {
      result = {
        week: oldWeek, rank: null, xp: 0, tierBefore: tierBefore, tierAfter: tierBefore,
        promoted: false, demoted: false, participated: false, reward: null
      };
    }
    user.league.week = cur;
    user.league.lastResult = result;
    user.league.live = null;
    return result;
  }

  function checkLeagueSettlement() {
    const user = state.user;
    if (!user) return null;
    const beforeWeek = user.league && user.league.week;
    const res = ensureLeagueSettled(user);
    if (!res) {
      if (user.league && user.league.week !== beforeWeek) saveProfiles();
      return null;
    }
    saveProfiles();
    if (res.participated) {
      const after = LEAGUE_TIERS[res.tierAfter];
      const move = res.promoted ? '晋级 ' + after.name : res.demoted ? '降至 ' + after.name : '保级成功';
      state.leagueNotice = '上周联赛结算：第 ' + res.rank + ' 名，' + move + '，奖励 +' + res.reward.gems + ' 宝石 · +' + res.reward.xp + ' XP 已到账。';
    }
    return res;
  }

  function flushLeagueNotice() {
    if (!state.leagueNotice) return;
    const text = state.leagueNotice;
    state.leagueNotice = null;
    setTimeout(function () { toast(text, 'ok'); }, 140);
  }

  /* ---- 排行榜实时刷新（离线模拟陪练每 4 秒活跃一次） ---- */
  const LEAGUE_LIVE_MS = 4000;
  let leagueTicker = null;
  let leagueLiveState = { userRank: null, xpByName: {} };

  function formatLeagueClock(ts) {
    const d = new Date(ts || Date.now());
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (n) { return String(n).padStart(2, '0'); }).join(':');
  }

  function ensureLeagueLive(user) {
    if (!user) return null;
    if (!user.league || typeof user.league !== 'object') {
      user.league = { tier: 0, week: weekStartStr(), lastResult: null, history: [], live: null };
    }
    const week = weekStartStr();
    const tier = getLeagueTier(user);
    let live = user.league.live;
    if (!live || typeof live !== 'object' || live.week !== week || live.tier !== tier || !live.bots || typeof live.bots !== 'object') {
      live = { week: week, tier: tier, bots: {}, updatedAt: Date.now() };
      user.league.live = live;
    }
    return live;
  }

  function stepLeagueLive(force) {
    const user = state.user;
    if (!user) return false;
    const live = ensureLeagueLive(user);
    const progress = currentLeagueProgress(live.week);
    const bots = buildLeagueBotRows(live.week, live.tier, progress, live.bots);
    const candidates = bots.filter(function (b) { return b.xp < b.target; });
    if (!candidates.length) return false;
    const picks = force ? 2 : (1 + (Math.random() < 0.5 ? 1 : 0));
    let changed = false;
    for (let i = 0; i < picks && candidates.length; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const bot = candidates.splice(idx, 1)[0];
      const currentXp = Math.max(bot.baseXp, Number(live.bots[bot.name]) || 0);
      const room = bot.target - currentXp;
      if (room <= 0) continue;
      const inc = Math.min(room, 1 + Math.floor(Math.random() * (force ? 7 : 5)));
      live.bots[bot.name] = currentXp + inc;
      changed = true;
    }
    if (changed) {
      live.updatedAt = Date.now();
      saveProfiles();
    }
    return changed;
  }

  function resetLeagueSnapshot() {
    if (!state.user) { leagueLiveState = { userRank: null, xpByName: {} }; return; }
    const rows = getLeagueRows();
    const me = rows.find(function (r) { return r.isUser; });
    const xpByName = {};
    rows.forEach(function (r) { xpByName[r.isUser ? '__me__' : r.name] = r.xp; });
    leagueLiveState = { userRank: me ? me.rank : null, xpByName: xpByName };
  }

  function refreshLeagueLiveUI() {
    const user = state.user;
    if (!user) return;
    const prev = leagueLiveState || { userRank: null, xpByName: {} };
    const rows = getLeagueRows();
    const me = rows.find(function (r) { return r.isUser; }) || { rank: rows.length, xp: 0 };
    const xpByName = {};
    const deltas = { bots: {}, me: 0, rankDelta: 0 };
    rows.forEach(function (r) {
      const key = r.isUser ? '__me__' : r.name;
      xpByName[key] = r.xp;
      const old = prev.xpByName ? prev.xpByName[key] : undefined;
      const d = old != null ? r.xp - old : 0;
      if (r.isUser) deltas.me = d > 0 ? d : 0;
      else if (d > 0) deltas.bots[r.name] = d;
    });
    if (prev.userRank != null && me.rank !== prev.userRank) deltas.rankDelta = me.rank - prev.userRank;

    const panel = $('#leaguePanel');
    if (panel) {
      const html = renderLeaguePanelHtml(deltas);
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      const fresh = tmp.firstElementChild;
      if (fresh) panel.innerHTML = fresh.innerHTML;
    }
    const modalLive = $('#leagueModalLive');
    if (modalLive) {
      const modal = $('.modal-card');
      const scrollTop = modal ? modal.scrollTop : 0;
      modalLive.innerHTML = renderLeagueModalLiveHtml(deltas);
      if (modal) modal.scrollTop = scrollTop;
    }
    const now = Date.now();
    $$('.league-updated').forEach(function (el) { el.textContent = '上次更新 ' + formatLeagueClock(now); });
    const chip = $('#leaguePanelLiveChip');
    if (chip) {
      chip.title = '实时刷新中 · 每 ' + (LEAGUE_LIVE_MS / 1000) + ' 秒自动更新 · 上次更新 ' + formatLeagueClock(now) + ' · 点击立即刷新';
      chip.classList.remove('flash');
      void chip.offsetWidth;
      chip.classList.add('flash');
    }
    leagueLiveState = { userRank: me.rank, xpByName: xpByName };
  }

  function manualLeagueRefresh() {
    if (!state.user) return;
    checkLeagueSettlement();
    flushLeagueNotice();
    stepLeagueLive(true);
    refreshLeagueLiveUI();
  }

  function leagueLiveRelevant() {
    if (!state.user) return false;
    if (document.visibilityState === 'hidden') return false;
    const app = $('#appShell');
    if (!app || app.classList.contains('hidden')) return false;
    const practice = $('#practiceScreen');
    if (practice && !practice.classList.contains('hidden')) return false;
    return !!($('#leaguePanel') || $('#leagueModalLive'));
  }

  function startLeagueTicker() {
    if (leagueTicker) return;
    leagueTicker = setInterval(function () {
      if (!leagueLiveRelevant()) return;
      checkLeagueSettlement();
      stepLeagueLive(false);
      refreshLeagueLiveUI();
    }, LEAGUE_LIVE_MS);
  }

  function stopLeagueTicker() {
    if (leagueTicker) { clearInterval(leagueTicker); leagueTicker = null; }
  }

  function levelInfo(xp) {
    const titles = ['词光新芽', '拾词学徒', '造句小能手', '词海冲浪者', '语言发光体', '词光大师'];
    const level = Math.floor((xp || 0) / 100) + 1;
    return {
      level: level,
      title: titles[Math.min(level - 1, titles.length - 1)],
      progress: (xp || 0) % 100,
      next: 100 - ((xp || 0) % 100)
    };
  }

  function ensureLangProgress(user, lang) {
    if (!user.progress[lang]) user.progress[lang] = {};
    return user.progress[lang];
  }

  function totalMastered(user) {
    let count = 0;
    Object.keys(user.progress || {}).forEach(function (lang) {
      const prog = user.progress[lang] || {};
      Object.keys(prog).forEach(function (id) { if ((prog[id].mastery || 0) >= 3) count += 1; });
    });
    return count;
  }

  function getWrongForLang(lang) {
    if (!state.user) return [];
    return state.user.wrong.filter(function (w) { return w.lang === lang; });
  }

  function getLangPacks() {
    if (!state.user) return [];
    return state.user.packs.filter(function (p) { return p.lang === state.user.language; });
  }

  /* =====================================================
     4. 账号（本地演示账号）
     ===================================================== */
  function randomSalt() {
    try {
      const arr = new Uint8Array(12);
      window.crypto.getRandomValues(arr);
      return Array.from(arr, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    } catch (e) {
      return Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
  }

  // 本地账号仅用于区分本机用户，不替代服务端认证。
  function hashPassword(password, salt) {
    let h1 = 0xdeadbeef ^ 0x9e3779b9;
    let h2 = 0x41c6ce57 ^ 0x85ebca6b;
    const str = salt + '::' + password;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'lh1$' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function showScreen(name) {
    $('#authScreen').classList.toggle('hidden', name !== 'auth');
    $('#onboardingScreen').classList.toggle('hidden', name !== 'onboarding');
    $('#appShell').classList.toggle('hidden', name !== 'app');
    if (name !== 'app') {
      $('#practiceScreen').classList.add('hidden');
      document.body.classList.remove('practice-open');
    }
    document.body.classList.remove('modal-open');
  }

  function renderAuthForm() {
    const tab = state.authTab;
    const title = $('#authTitle');
    const sub = $('#authSub');
    if (tab === 'login') {
      title.innerHTML = '欢迎回来，<br>继续发光。';
      sub.textContent = '登录后，昨天的进度还在这里等你。';
      $('#authFormWrap').innerHTML =
        '<form id="authForm" novalidate>' +
        '<div id="authError" class="auth-error hidden" role="alert"></div>' +
        '<div class="field"><label for="loginEmail">邮箱</label><div class="input-wrap">' + icon('mail').replace('class="icon"', 'class="icon field-ico"') +
        '<input id="loginEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" maxlength="80" value="' + esc(state.authEmailDraft) + '"></div></div>' +
        '<div class="field"><label for="loginPassword">密码</label><div class="input-wrap has-toggle">' + icon('lock').replace('class="icon"', 'class="icon field-ico"') +
        '<input id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="输入密码" maxlength="64">' +
        '<button type="button" class="input-action" data-toggle-pw="loginPassword" aria-label="显示密码">' + icon('eye') + '</button></div></div>' +
        '<button class="btn btn-primary auth-submit" id="loginSubmit" type="submit">登录，继续发光 ' + icon('arrow-right') + '</button>' +
        '</form>';
    } else {
      title.innerHTML = '认识一下吧，<br>新朋友。';
      sub.textContent = '30 秒创建本地账号，马上开始第一关。';
      $('#authFormWrap').innerHTML =
        '<form id="authForm" novalidate>' +
        '<div id="authError" class="auth-error hidden" role="alert"></div>' +
        '<div class="field"><label for="registerName">怎么称呼你</label><div class="input-wrap">' + icon('user').replace('class="icon"', 'class="icon field-ico"') +
        '<input id="registerName" name="nickname" type="text" autocomplete="nickname" placeholder="例如：小光 / Mia" maxlength="20"></div></div>' +
        '<div class="field"><label for="registerEmail">邮箱</label><div class="input-wrap">' + icon('mail').replace('class="icon"', 'class="icon field-ico"') +
        '<input id="registerEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" maxlength="80" value="' + esc(state.authEmailDraft) + '"></div></div>' +
        '<div class="field"><label for="registerPassword">设置密码</label><div class="input-wrap has-toggle">' + icon('lock').replace('class="icon"', 'class="icon field-ico"') +
        '<input id="registerPassword" name="password" type="password" autocomplete="new-password" placeholder="至少 6 位字符" maxlength="64">' +
        '<button type="button" class="input-action" data-toggle-pw="registerPassword" aria-label="显示密码">' + icon('eye') + '</button></div>' +
        '<div class="pw-strength" id="pwStrength" data-score="0"><div class="pw-bars"><i></i><i></i><i></i></div><span id="pwStrengthText">强度</span></div>' +
        '<p class="field-hint">至少 6 位字符，混合字母和数字更安全。</p></div>' +
        '<button class="btn btn-primary auth-submit" id="registerSubmit" type="submit">创建账号，点亮词光 ' + icon('arrow-right') + '</button>' +
        '</form>';
    }
    bindAuthForm();
  }

  function bindAuthForm() {
    const form = $('#authForm');
    if (!form) return;
    if (state.authTab === 'login') {
      form.addEventListener('submit', handleLogin);
    } else {
      form.addEventListener('submit', handleRegister);
      const pw = $('#registerPassword');
      const meter = $('#pwStrength');
      const txt = $('#pwStrengthText');
      pw.addEventListener('input', function () {
        const v = pw.value;
        let score = 0;
        if (v.length >= 6) score += 1;
        if (v.length >= 10) score += 1;
        if (/[A-Za-z]/.test(v) && /\d/.test(v)) score += 1;
        if (v.length < 6) score = Math.min(score, 1);
        score = Math.min(score, 3);
        meter.setAttribute('data-score', String(score));
        txt.textContent = ['强度', '偏弱', '不错', '很稳'][score];
      });
    }
    const nameInput = state.authTab === 'login' ? $('#loginEmail') : $('#registerName');
    if (nameInput && window.matchMedia && window.matchMedia('(min-width: 700px)').matches) {
      setTimeout(function () { try { nameInput.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 80);
    }
  }

  function switchAuthTab(tab) {
    if (tab !== 'login' && tab !== 'register') return;
    const emailEl = $('#loginEmail') || $('#registerEmail');
    if (emailEl) state.authEmailDraft = emailEl.value.trim();
    state.authTab = tab;
    $$('.auth-tab').forEach(function (b) {
      const active = b.getAttribute('data-auth-tab') === tab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderAuthForm();
  }

  function authError(message) {
    const el = $('#authError');
    if (!el) { toast(message, 'error'); return; }
    el.innerHTML = icon('x') + '<span>' + esc(message) + '</span>';
    el.classList.remove('hidden');
  }

  function setAuthBusy(btn, busy, busyText, normalHtml) {
    if (!btn) return;
    btn.disabled = busy;
    if (busy) btn.innerHTML = busyText;
    else btn.innerHTML = normalHtml;
  }

  function handleLogin(e) {
    e.preventDefault();
    const email = ($('#loginEmail').value || '').trim().toLowerCase();
    const password = $('#loginPassword').value || '';
    if (!email) return authError('先输入邮箱，小光才能找到你的进度。');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return authError('这个邮箱格式好像不太对，再检查一下？');
    if (!password) return authError('密码还没有填哦。');
    const user = state.users.find(function (u) { return u.email && u.email.toLowerCase() === email; });
    if (!user) return authError('没有找到这个邮箱对应的账号，检查一下或点「注册」。');
    const hashed = hashPassword(password, user.salt || '');
    if (hashed !== user.passwordHash) return authError('邮箱或密码不太对，再试一次吧。');
    const btn = $('#loginSubmit');
    setAuthBusy(btn, true, '正在点亮你的词光…', '');
    setTimeout(function () {
      loginAs(user);
      toast('欢迎回来，' + user.name + '！', 'ok');
    }, 260);
  }

  function handleRegister(e) {
    e.preventDefault();
    const name = ($('#registerName').value || '').trim();
    const email = ($('#registerEmail').value || '').trim().toLowerCase();
    const password = $('#registerPassword').value || '';
    if (!name) return authError('先告诉小光怎么称呼你吧。');
    if (name.length > 20) return authError('昵称最多 20 个字符，短一点更好记。');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return authError('这个邮箱格式好像不太对，例如 hello@example.com。');
    if (state.users.some(function (u) { return u.email && u.email.toLowerCase() === email; })) return authError('这个邮箱已经注册过啦，直接去「登录」吧。');
    if (password.length < 6) return authError('密码至少需要 6 位，保护好你的词光。');
    const salt = randomSalt();
    const user = {
      id: uid('u'),
      name: name,
      email: email,
      salt: salt,
      passwordHash: hashPassword(password, salt),
      createdAt: Date.now()
    };
    state.users.push(user);
    saveUsers();
    const profile = createProfile();
    state.profiles[user.id] = profile;
    saveProfiles();
    const btn = $('#registerSubmit');
    setAuthBusy(btn, true, '正在为你推开词光的大门…', '');
    setTimeout(function () {
      state.userId = user.id;
      state.user = hydrateProfile(user);
      state.profiles[user.id] = state.user;
      setSession(user.id);
      state.authEmailDraft = '';
      state.authTab = 'login';
      showOnboarding();
    }, 320);
  }

  function hydrateProfile(user) {
    if (!state.profiles[user.id]) state.profiles[user.id] = createProfile();
    const p = normalizeProfile(state.profiles[user.id]);
    p.name = user.name || '小光同学';
    p.email = user.email || '';
    p.isDemo = !!user.isDemo;
    return p;
  }

  function loginAs(user) {
    state.userId = user.id;
    state.user = hydrateProfile(user);
    state.profiles[user.id] = state.user;
    ensureDaily(state.user);
    saveProfiles();
    setSession(user.id);
    state.authEmailDraft = '';
    const p = state.user;
    if (!p.language || !LEXICON[p.language]) {
      showOnboarding();
    } else {
      ensureStarterPack(p, p.language);
      saveProfiles();
      enterApp('home');
    }
  }

  function enterDemo() {
    let demo = state.users.find(function (u) { return u.email === 'demo@ciguang.app'; });
    if (!demo) {
      const salt = randomSalt();
      demo = {
        id: uid('u'), name: '小光同学', email: 'demo@ciguang.app',
        salt: salt, passwordHash: hashPassword(uid('demo'), salt), createdAt: Date.now(), isDemo: true
      };
      state.users.push(demo);
      saveUsers();
    }
    if (!state.profiles[demo.id]) {
      const p = createProfile();
      p.language = 'en';
      p.goal = 20;
      ensureStarterPack(p, 'en');
      state.profiles[demo.id] = p;
      saveProfiles();
    }
    state.userId = demo.id;
    state.user = hydrateProfile(demo);
    state.profiles[demo.id] = state.user;
    ensureDaily(state.user);
    ensureStarterPack(state.user, state.user.language);
    saveProfiles();
    setSession(demo.id);
    state.authEmailDraft = '';
    enterApp('home');
    toast('已进入体验账号，随便逛逛吧 ✨', 'ok');
  }

  function logout() {
    cancelStudioLoading();
    state.studio.preview = null;
    state.studio.error = null;
    state.studio._token += 1;
    if (state.user) { ensureDaily(state.user); saveProfiles(); }
    removeKey(STORAGE.session);
    state.userId = null;
    state.user = null;
    state.session = null;
    state.authTab = 'login';
    state.authEmailDraft = '';
    state.onboarding = { lang: null, goal: 20 };
    state.bank = { filter: 'all', search: '' };
    state.library = { search: '', topic: 'all' };
    hideModal();
    stopLeagueTicker();
    window.speechSynthesis && window.speechSynthesis.cancel && window.speechSynthesis.cancel();
    renderAuth();
    window.scrollTo(0, 0);
  }

  function initAuth() {
    $('#authScreen').classList.remove('hidden');
    $('#onboardingScreen').classList.add('hidden');
    $('#appShell').classList.add('hidden');
    $('#practiceScreen').classList.add('hidden');
    renderAuthForm();
  }

  /* =====================================================
     5. 引导：选择语言
     ===================================================== */
  function showOnboarding() {
    state.onboarding = { lang: null, goal: 20 };
    showScreen('onboarding');
    renderOnboarding();
    window.scrollTo(0, 0);
  }

  function renderOnboarding() {
    const ob = state.onboarding;
    const container = $('#onboardingContent');
    container.innerHTML =
      '<div class="ob-head">' +
      '<span class="ob-step">STEP 2 / 2 · 选个起点</span>' +
      '<h1>你想先点亮<em>哪门语言</em>？</h1>' +
      '<p>别担心，之后随时可以切换，也可以把六门都收进你的词光星球。</p>' +
      '</div>' +
      '<div class="lang-grid" role="group" aria-label="选择学习语言">' +
      LANG_CODES.map(function (code) {
        const L = LANGUAGES[code];
        const selected = ob.lang === code;
        return '<button class="lang-card' + (selected ? ' selected' : '') + '" type="button" data-ob-lang="' + code + '" aria-pressed="' + (selected ? 'true' : 'false') + '" style="--lang-color:' + L.color + ';--lang-soft:' + L.soft + '">' +
          '<span class="lang-check">' + icon('check') + '</span>' +
          '<span class="lang-tile ' + (L.tileClass || '') + '">' + L.short + '</span>' +
          '<span class="lang-names"><strong>' + L.name + '</strong><small>' + L.native + '</small></span>' +
          '<span class="lang-sample"><b>' + esc(L.sample) + '</b>' + esc(L.sampleZh) + '</span>' +
          '</button>';
      }).join('') +
      '</div>' +
      '<div class="ob-goal">' +
      '<h3>每天想拾多少个词？</h3>' +
      '<p>小目标更容易坚持，之后可以在「我的」里随时调整。</p>' +
      '<div class="goal-options" role="group" aria-label="每日学习目标">' +
      [10, 20, 30].map(function (n) {
        const desc = n === 10 ? '轻轻松松' : n === 20 ? '刚刚好的节奏' : '沉浸式充电';
        return '<button class="goal-option' + (ob.goal === n ? ' selected' : '') + '" type="button" data-ob-goal="' + n + '" aria-pressed="' + (ob.goal === n ? 'true' : 'false') + '"><b>' + n + '</b><span>个词 / 天</span><small>' + desc + '</small></button>';
      }).join('') +
      '</div></div>' +
      '<div class="ob-actions">' +
      '<button class="btn btn-primary btn-lg" id="obSubmit" type="button"' + (ob.lang ? '' : ' disabled') + '>' + icon('spark') + ' 点亮我的词光 ' + icon('arrow-right') + '</button>' +
      '<p class="ob-hint" id="obHint">' + (ob.lang ? '就选 ' + LANGUAGES[ob.lang].name + ' 啦，小光会为你准备好第一套热身题。' : '先选一门语言，小光就为你准备第一套热身题。') + '</p>' +
      '</div>';

    $$('[data-ob-lang]', container).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.onboarding.lang = btn.getAttribute('data-ob-lang');
        renderOnboarding();
      });
    });
    $$('[data-ob-goal]', container).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.onboarding.goal = Number(btn.getAttribute('data-ob-goal')) || 20;
        renderOnboarding();
      });
    });
    const submit = $('#obSubmit');
    if (submit) submit.addEventListener('click', completeOnboarding);
  }

  function completeOnboarding() {
    const ob = state.onboarding;
    if (!ob.lang || !LANGUAGES[ob.lang]) {
      const hint = $('#obHint');
      if (hint) hint.textContent = '先选一门语言吧，小光在等你。';
      return;
    }
    const user = state.user;
    if (!user) return;
    user.language = ob.lang;
    user.goal = [10, 20, 30].includes(ob.goal) ? ob.goal : 20;
    ensureDaily(user);
    ensureStarterPack(user, ob.lang);
    saveProfiles();
    state.library = { search: '', topic: 'all' };
    state.bank = { filter: 'all', search: '' };
    state.studio.preview = null;
    state.studio.error = null;
    state.studio.topic = 'all';
    state.studio.customTopic = '';
    state.view = 'home';
    enterApp('home');
    toast(LANGUAGES[ob.lang].name + '已点亮，第一套热身题已放进题库', 'ok');
  }

  function ensureStarterPack(user, lang) {
    if (!user.packs) user.packs = [];
    if (!LEXICON[lang]) return;
    if (user.packs.some(function (p) { return p.starterFor === lang; })) return;
    const L = LANGUAGES[lang];
    const qs = buildLocalQuestions(lang, {
      types: ['meaning', 'reverse', 'cloze'], topic: 'all',
      difficulty: 'easy', count: 6, customTopic: ''
    });
    if (!qs.length) return;
    user.packs.unshift({
      id: uid('pack'),
      title: L.name + ' · 新朋友热身题',
      lang: lang,
      topic: 'all',
      customTopic: '',
      topicName: '综合热身',
      difficulty: 'easy',
      source: 'seed',
      engine: '词光精选',
      createdAt: Date.now(),
      attempts: 0, correctTotal: 0, answeredTotal: 0, lastPracticed: null, bestAccuracy: 0,
      starterFor: lang,
      questions: qs
    });
  }

  /* =====================================================
     6. 应用壳与导航
     ===================================================== */
  const VIEW_NAMES = { home: '今日学习', path: '闯关地图', practice: '开始练习', story: '故事阅读', bank: '题库', library: '词库', profile: '我的' };

  function enterApp(view) {
    state.view = view || 'home';
    state.story = { id: null, phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null };
    ensureDaily(state.user);
    const rec = ensureStreakReconciled(state.user);
    const leagueRec = checkLeagueSettlement();
    if (rec || leagueRec) saveProfiles();
    showScreen('app');
    closeLangMenu();
    hideModal();
    clearToasts();
    renderApp();
    flushStreakNotice();
    flushLeagueNotice();
    resetLeagueSnapshot();
    startLeagueTicker();
    window.scrollTo(0, 0);
  }

  function renderApp() {
    if (!state.user) return;
    ensureDaily(state.user);
    syncShell();
    renderPage();
  }

  function renderPage() {
    if (!state.user) return;
    if (state.view === 'home') renderHome();
    else if (state.view === 'path') renderPath();
    else if (state.view === 'practice') renderPracticeHub();
    else if (state.view === 'story') renderStory();
    else if (state.view === 'bank') renderBankPage();
    else if (state.view === 'library') renderLibrary();
    else if (state.view === 'profile') renderProfile();
    else renderHome();
  }

  function navigate(view) {
    if (!state.user) return;
    if (!VIEW_NAMES[view]) view = 'home';
    if (state.view === 'bank' && view !== 'bank') cancelStudioLoading();
    if (view !== 'story') state.story = { id: null, phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null };
    closeLangMenu();
    clearToasts();
    state.view = view;
    renderApp();
    window.scrollTo(0, 0);
  }

  function syncShell() {
    const user = state.user;
    if (!user) return;
    const lang = user.language || 'en';
    const L = LANGUAGES[lang] || LANGUAGES.en;

    $$('.side-link, .bottom-link').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === state.view);
    });
    const pageName = $('#topPageName');
    if (pageName) pageName.textContent = VIEW_NAMES[state.view] || '今日学习';

    const packs = getLangPacks();
    const badge = $('#sideBankBadge');
    if (badge) {
      if (packs.length > 0) { badge.hidden = false; badge.textContent = String(packs.length); }
      else { badge.hidden = true; }
    }

    const trigger = $('#langTrigger');
    if (trigger) trigger.innerHTML = langTile(lang, 'sm') + '<span>' + L.name + '</span>' + icon('chevron-down');
    const menu = $('#langMenu');
    if (menu) {
      menu.innerHTML = LANG_CODES.map(function (code) {
        const item = LANGUAGES[code];
        return '<button class="lang-option' + (code === lang ? ' active' : '') + '" role="menuitemradio" aria-checked="' + (code === lang ? 'true' : 'false') + '" data-lang-pick="' + code + '" type="button">' +
          langTile(code, 'sm') +
          '<span class="lo-info"><strong>' + item.name + '</strong><small>' + item.native + '</small></span>' +
          '<span class="tick">' + icon('check') + '</span></button>';
      }).join('');
    }

    const streak = effectiveStreak(user);
    const topStreak = $('#topStreak');
    if (topStreak) topStreak.textContent = String(streak);
    const chip = $('#topStreakChip');
    if (chip) chip.title = '连续学习 ' + streak + ' 天';

    const topAvatar = $('#topAvatar');
    if (topAvatar) { topAvatar.textContent = initialOf(user.name); topAvatar.setAttribute('aria-label', user.name + ' 的个人中心'); }

    const topGems = $('#topGems');
    if (topGems) topGems.textContent = String(user.gems || 0);
    const gemChip = $('#gemChip');
    if (gemChip) {
      gemChip.title = '词光小铺 · 宝石 ' + (user.gems || 0) + ' · 连胜护盾 ' + (user.shields || 0) + ' 个';
      gemChip.setAttribute('aria-label', '打开词光小铺，当前 ' + (user.gems || 0) + ' 宝石');
    }

    ensureDaily(user);
    const count = todayCountForLang(user, lang);
    const goal = user.goal || 20;
    const pct = Math.min(100, Math.round(count / goal * 100));
    const sideGoal = $('#sideGoal');
    if (sideGoal) {
      sideGoal.innerHTML = '<div class="sg-top"><span>今日目标</span><span class="sg-pct">' + pct + '%</span></div>' +
        '<div class="sg-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="sg-foot"><span>已拾 <b>' + count + '</b> / ' + goal + ' 词</span><span>' + streak + ' 天连击</span></div>';
    }
    const sideUser = $('#sideUser');
    if (sideUser) {
      const li = levelInfo(user.xp);
      sideUser.innerHTML = '<span class="avatar">' + esc(initialOf(user.name)) + '</span>' +
        '<span class="su-info"><strong>' + esc(user.name) + '</strong><small>Lv.' + li.level + ' · ' + li.title + '</small></span>';
    }
  }

  function toggleLangMenu() {
    const menu = $('#langMenu');
    const trigger = $('#langTrigger');
    if (!menu || !trigger) return;
    const open = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !open);
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeLangMenu() {
    const menu = $('#langMenu');
    const trigger = $('#langTrigger');
    if (menu) menu.classList.add('hidden');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function switchLanguage(code) {
    if (!state.user || !LANGUAGES[code]) { closeLangMenu(); return; }
    if (state.user.language === code) { closeLangMenu(); return; }
    cancelStudioLoading();
    state.studio._token += 1;
    state.studio.preview = null;
    state.studio.error = null;
    state.studio.topic = 'all';
    state.studio.customTopic = '';
    const user = state.user;
    user.language = code;
    ensureStarterPack(user, code);
    saveProfiles();
    state.library = { search: '', topic: 'all' };
    state.bank = { filter: 'all', search: '' };
    if (state.view === 'story') state.story = { id: null, phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null };
    closeLangMenu();
    clearToasts();
    renderApp();
    window.scrollTo(0, 0);
    toast('已切换到 ' + LANGUAGES[code].name + ' ' + LANGUAGES[code].native, 'ok');
  }

  /* =====================================================
     7. 题目工厂（本地词库）
     ===================================================== */
  function blankOut(example, word) {
    if (!example || !word) return null;
    const idx = example.toLowerCase().indexOf(word.toLowerCase());
    if (idx === -1) return null;
    return example.slice(0, idx) + '_____' + example.slice(idx + word.length);
  }

  function normalizeSpell(value) {
    let s = String(value == null ? '' : value);
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* ignore */ }
    return s.toLowerCase().replace(/ß/g, 'ss').replace(/[’‘`]/g, "'").replace(/\s+/g, '').trim();
  }

  function canSpeak() {
    return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  }

  function pickDistractors(pool, word, n, getText) {
    const seen = {};
    seen[getText(word)] = true;
    const out = [];
    const candidates = shuffle(pool.filter(function (w) { return w.id !== word.id; }));
    for (let i = 0; i < candidates.length && out.length < n; i++) {
      const w = candidates[i];
      const t = getText(w);
      if (seen[t]) continue;
      seen[t] = true;
      out.push(w);
    }
    return out;
  }

  function makeQuestion(word, type, lang) {
    if (!word || !TYPE_META[type]) return null;
    if (type === 'listen' && !canSpeak()) return null;
    const pool = LEXICON[lang].words;
    const base = {
      id: uid('q'), lang: lang, type: type,
      word: word.word, phonetic: word.phonetic, pos: word.pos, meaning: word.meaning,
      prompt: '', answer: '', options: [],
      example: word.example, exampleZh: word.exampleZh, tip: word.tip,
      topic: word.topic, sourceWordId: word.id
    };
    if (type === 'meaning') {
      const dist = pickDistractors(pool, word, 3, function (w) { return w.meaning; });
      base.prompt = word.word;
      base.answer = word.meaning;
      base.options = shuffle([word.meaning].concat(dist.map(function (w) { return w.meaning; })));
    } else if (type === 'reverse') {
      const dist = pickDistractors(pool, word, 3, function (w) { return w.word; });
      base.prompt = word.meaning;
      base.answer = word.word;
      base.options = shuffle([word.word].concat(dist.map(function (w) { return w.word; })));
    } else if (type === 'cloze') {
      const blanked = blankOut(word.example, word.word);
      if (!blanked) return null;
      const dist = pickDistractors(pool, word, 3, function (w) { return w.word; });
      base.prompt = blanked;
      base.answer = word.word;
      base.options = shuffle([word.word].concat(dist.map(function (w) { return w.word; })));
    } else if (type === 'listen') {
      const dist = pickDistractors(pool, word, 3, function (w) { return w.word; });
      base.prompt = '';
      base.answer = word.word;
      base.options = shuffle([word.word].concat(dist.map(function (w) { return w.word; })));
    } else if (type === 'spell') {
      base.prompt = word.meaning;
      base.answer = word.word;
      base.options = [];
    }
    return base;
  }

  function rankWords(lang, n) {
    const all = LEXICON[lang].words;
    const prog = (state.user && state.user.progress[lang]) || {};
    const now = Date.now();
    const arr = shuffle(all).map(function (w) {
      const p = prog[w.id];
      const m = p && typeof p.mastery === 'number' ? p.mastery : 0;
      const staleness = p && p.lastSeen ? Math.min(8, (now - p.lastSeen) / 86400000) : 0;
      const unseen = !p ? 0 : 0.6;
      return { w: w, score: m * 10 + staleness + unseen };
    });
    arr.sort(function (a, b) { return a.score - b.score; });
    return arr.map(function (x) { return x.w; }).slice(0, n || all.length);
  }

  function buildBalancedQuestions(lang, count, typePlan) {
    const ordered = rankWords(lang, LEXICON[lang].words.length);
    const qs = [];
    for (let i = 0; i < ordered.length && qs.length < count; i++) {
      const w = ordered[i];
      const want = typePlan[qs.length % typePlan.length];
      let q = makeQuestion(w, want, lang);
      if (!q) {
        const fallbacks = ['meaning', 'reverse', 'cloze', 'spell', 'listen'];
        for (let k = 0; k < fallbacks.length && !q; k++) {
          if (fallbacks[k] === want) continue;
          q = makeQuestion(w, fallbacks[k], lang);
        }
      }
      if (q) qs.push(q);
    }
    return qs;
  }

  function buildModeQuestions(mode, lang) {
    if (mode === 'daily') return buildBalancedQuestions(lang, 8, ['meaning', 'reverse', 'cloze', 'listen', 'spell', 'reverse', 'meaning', 'cloze']);
    if (mode === 'quick') return buildBalancedQuestions(lang, 10, ['meaning', 'spell', 'listen', 'reverse', 'cloze', 'meaning', 'listen', 'spell', 'reverse', 'cloze']);
    if (mode === 'spell') return buildBalancedQuestions(lang, 6, ['spell', 'spell', 'spell', 'spell', 'spell', 'spell']);
    if (mode === 'listen') {
      if (!canSpeak()) {
        toast('当前浏览器不支持语音朗读，已换成看义选词', 'warn');
        return buildBalancedQuestions(lang, 6, ['reverse', 'reverse', 'reverse', 'reverse', 'reverse', 'reverse']);
      }
      return buildBalancedQuestions(lang, 6, ['listen', 'listen', 'listen', 'listen', 'listen', 'listen']);
    }
    return [];
  }

  function buildTimedQuestions(lang) {
    const words = shuffle(LEXICON[lang].words);
    const types = canSpeak() ? ['meaning', 'reverse', 'cloze', 'listen'] : ['meaning', 'reverse', 'cloze'];
    const out = [];
    const limit = 48;
    for (let round = 0; round < 5 && out.length < limit; round++) {
      for (let i = 0; i < words.length && out.length < limit; i++) {
        const w = words[(i + round * 5) % words.length];
        const type = types[(i + round) % types.length];
        const q = makeQuestion(w, type, lang);
        if (q) out.push(q);
      }
    }
    return out;
  }

  function buildPathQuestions(node, lang) {
    const words = shuffle(LEXICON[lang].words.filter(function (w) { return w.topic === node.topic; }));
    if (!words.length) return [];
    const meta = PATH_NODE_META[node.nodeIndex] || PATH_NODE_META[0];
    let types = meta.types.slice();
    if (!canSpeak()) types = types.map(function (t) { return t === 'listen' ? 'cloze' : t; });
    const qs = [];
    const seen = {};
    const limit = 6;
    for (let round = 0; round < 3 && qs.length < limit; round++) {
      for (let i = 0; i < words.length && qs.length < limit; i++) {
        const w = words[i];
        const type = types[(i + round) % types.length];
        const key = w.id + '|' + type;
        if (seen[key]) continue;
        const q = makeQuestion(w, type, lang);
        if (q) { seen[key] = true; qs.push(q); }
      }
    }
    if (qs.length < limit) {
      const extras = ['meaning', 'reverse', 'cloze', 'spell'];
      for (let i = 0; i < words.length && qs.length < limit; i++) {
        for (let k = 0; k < extras.length && qs.length < limit; k++) {
          const key = words[i].id + '|' + extras[k];
          if (seen[key]) continue;
          const q = makeQuestion(words[i], extras[k], lang);
          if (q) { seen[key] = true; qs.push(q); }
        }
      }
    }
    return qs;
  }

  function buildLocalQuestions(lang, opts) {
    const targetLevel = (DIFFICULTY_META[opts.difficulty] || DIFFICULTY_META.mid).level;
    let useTypes = (opts.types || []).filter(function (t) { return !!TYPE_META[t]; });
    if (!useTypes.length) useTypes = ['meaning'];
    if (!canSpeak()) {
      useTypes = useTypes.filter(function (t) { return t !== 'listen'; });
      if (!useTypes.length) useTypes = ['reverse'];
    }
    const all = LEXICON[lang].words;
    const custom = (opts.customTopic || '').trim().toLowerCase();
    function matchesCustom(w) {
      if (!custom) return true;
      const hay = [w.word, w.meaning, w.exampleZh, w.tip, TOPIC_NAMES[w.topic] || ''].join(' ').toLowerCase();
      return hay.indexOf(custom) !== -1;
    }
    function priority(w) {
      let p = 0;
      if (custom) {
        if (!matchesCustom(w)) p += 1000;
      } else if (opts.topic && opts.topic !== 'all' && w.topic !== opts.topic) {
        p += 1000;
      }
      p += Math.abs((w.level || 1) - targetLevel) * 8;
      return p;
    }
    const ordered = shuffle(all).map(function (w) { return { w: w, p: priority(w) }; })
      .sort(function (a, b) { return a.p - b.p; })
      .map(function (x) { return x.w; });
    const qs = [];
    let typeStart = 0;
    for (let i = 0; i < ordered.length && qs.length < opts.count; i++) {
      const w = ordered[i];
      let q = null;
      for (let k = 0; k < useTypes.length && !q; k++) {
        const t = useTypes[(typeStart + k) % useTypes.length];
        q = makeQuestion(w, t, lang);
        if (q) typeStart = (typeStart + k + 1) % useTypes.length;
      }
      if (q) qs.push(q);
    }
    return qs;
  }

  /* =====================================================
     8. 首页
     ===================================================== */
  function getWordOfDay(lang) {
    const words = LEXICON[lang].words;
    const idx = hashString(dayStr() + '|' + lang) % words.length;
    return words[idx];
  }

  function shortMeaning(meaning) {
    const first = String(meaning || '').split('；')[0];
    return truncate(first, 12);
  }

  function highlightWord(text, word) {
    const safe = esc(text);
    const target = esc(word);
    const idx = safe.toLowerCase().indexOf(target.toLowerCase());
    if (idx === -1) return safe;
    return safe.slice(0, idx) + '<b>' + safe.slice(idx, idx + target.length) + '</b>' + safe.slice(idx + target.length);
  }

  function masteryBadge(m) {
    if (m >= 3) return { text: '已掌握', cls: 'done' };
    if (m >= 1) return { text: '学习中', cls: 'doing' };
    return { text: '新词', cls: 'new' };
  }

  function renderQuestPanel(user) {
    ensureDaily(user);
    const q = user.quests;
    const claimedCount = q.items.filter(function (x) { return x.claimed; }).length;
    const allClaimed = q.items.every(function (x) { return x.claimed; });
    const itemsHtml = q.items.map(function (item) {
      const meta = QUEST_META[item.id] || { title: item.id, desc: '', icon: 'spark', gems: 0, xp: 0 };
      const pct = Math.min(100, Math.round((Math.min(item.progress, item.target) / item.target) * 100));
      const done = item.progress >= item.target;
      let action;
      if (item.claimed) action = '<span class="quest-claimed">' + icon('check') + ' 已领</span>';
      else if (done) action = '<button class="btn btn-primary btn-claim" type="button" data-claim-quest="' + item.id + '">领取</button>';
      else action = '<span class="quest-count">' + Math.min(item.progress, item.target) + '/' + item.target + '</span>';
      return '<div class="quest-item' + (done ? ' done' : '') + (item.claimed ? ' claimed' : '') + '">' +
        '<span class="quest-ico q-' + item.id + '">' + icon(meta.icon) + '</span>' +
        '<div class="quest-info">' +
        '<div class="quest-title-row"><strong>' + meta.title + '</strong><span class="quest-reward">+' + meta.gems + ' 宝石 · +' + meta.xp + ' XP</span></div>' +
        '<div class="quest-bar"><i style="width:' + pct + '%"></i></div>' +
        '<small>' + meta.desc + '</small>' +
        '</div><div class="quest-action">' + action + '</div></div>';
    }).join('');
    const chestBtn = q.chestClaimed
      ? '<span class="qc-done">' + icon('check') + ' 已开箱</span>'
      : '<button class="btn btn-ink btn-sm qc-btn" type="button" data-claim-chest' + (allClaimed ? '' : ' disabled') + '>' + icon('gift') + ' 开启宝箱</button>';
    return '<section class="panel quests-panel">' +
      '<div class="panel-head"><div class="panel-title"><h2>今日任务</h2><small>每天 0 点刷新</small></div><span class="quest-chip">' + icon('gift') + ' ' + claimedCount + '/3 已领</span></div>' +
      '<div class="quest-list">' + itemsHtml + '</div>' +
      '<div class="quest-chest' + (allClaimed && !q.chestClaimed ? ' ready' : '') + (q.chestClaimed ? ' claimed' : '') + '">' +
      '<span class="qc-ico">' + icon(q.chestClaimed ? 'check' : 'gift') + '</span>' +
      '<div class="qc-text"><strong>' + (q.chestClaimed ? '今日宝箱已开启' : (allClaimed ? '今日宝箱可以打开啦！' : '今日宝箱')) + '</strong><small>' + (q.chestClaimed ? '明天再来集齐三个任务吧' : (allClaimed ? '三个任务都领完啦，快看看里面有什么' : '领完上面 3 个任务奖励即可开启 · 20 宝石 + 20 XP')) + '</small></div>' +
      chestBtn + '</div></section>';
  }

  function renderLeaguePanel() {
    checkLeagueSettlement();
    return renderLeaguePanelHtml(null);
  }

  function renderLeaguePanelHtml(deltas) {
    const user = state.user;
    const rows = getLeagueRows();
    const me = rows.find(function (r) { return r.isUser; }) || { rank: rows.length, xp: 0 };
    const top = rows.slice(0, 3);
    const tierIdx = getLeagueTier(user);
    const tier = LEAGUE_TIERS[tierIdx];
    const nextTier = LEAGUE_TIERS[tierIdx + 1] || null;
    const last = user.league && user.league.lastResult;
    const d = deltas || { bots: {}, me: 0, rankDelta: 0 };
    const topHtml = top.map(function (r, i) {
      const bumped = r.isUser ? d.me > 0 : (d.bots && d.bots[r.name] > 0);
      return '<div class="lm-row' + (r.isUser ? ' me' : '') + (bumped ? ' bump' : '') + '"><span class="lm-medal m' + (i + 1) + '">' + (i + 1) + '</span>' +
        '<span class="avatar-sm" style="background:' + r.color + '">' + esc(r.initial) + '</span>' +
        '<span class="lm-name">' + esc(r.name) + (r.isUser ? '<em>你</em>' : '') + '</span><b class="lm-xp">' + r.xp + ' XP</b></div>';
    }).join('');
    const lastHtml = last && last.participated
      ? '<div class="league-last-note ' + (last.promoted ? 'up' : last.demoted ? 'down' : 'stay') + '">' +
        icon(last.promoted ? 'spark' : last.demoted ? 'chevron-down' : 'check') +
        '<span>上周第 ' + last.rank + ' 名 · ' + (last.promoted ? '晋级 ' + LEAGUE_TIERS[last.tierAfter].name : last.demoted ? '降至 ' + LEAGUE_TIERS[last.tierAfter].name : '保级成功') + ' · +' + last.reward.gems + ' 宝石已到账</span></div>'
      : '';
    const shiftHtml = d.rankDelta
      ? (d.rankDelta < 0 ? '<em class="lr-shift up">↑' + Math.abs(d.rankDelta) + '</em>' : '<em class="lr-shift down">↓' + d.rankDelta + '</em>')
      : '';
    const footText = '每周一结算 · 前 3 名' + (nextTier ? '晋级 ' + nextTier.name : '守住领奖台') + (tierIdx > 0 ? ' · 后 2 名降级' : '') + ' · 其他伙伴为离线模拟';
    return '<section class="panel league-panel" id="leaguePanel">' +
      '<div class="panel-head"><div class="panel-title"><h2>本周联赛</h2><span class="league-tier-chip" style="--tier-color:' + tier.color + ';--tier-soft:' + tier.soft + '">' + icon(tier.icon) + ' ' + tier.name + '</span></div><button class="panel-link" type="button" data-open-league>完整榜单 ' + icon('arrow-right') + '</button></div>' +
      '<div class="league-main' + (d.rankDelta ? ' rank-changed' : '') + '"><div class="league-rank-box" style="--tier-soft:' + tier.soft + '"><span class="lr-label">我的本周排名</span><div class="lr-rank"><span>#</span>' + me.rank + shiftHtml + '</div><span class="lr-sub">' + me.xp + ' XP · 共 ' + rows.length + ' 人</span></div><div class="league-mini">' + topHtml + '</div></div>' +
      lastHtml +
      '<div class="league-foot">' + icon('crown') + '<span class="league-foot-text">' + footText + '</span><button class="league-live-chip" id="leaguePanelLiveChip" type="button" data-league-refresh title="点击立即刷新排行榜"><i class="live-dot"></i>实时刷新</button></div></section>';
  }

  function renderHome() {
    const user = state.user;
    const lang = user.language;
    const L = LANGUAGES[lang];
    const words = LEXICON[lang].words;
    const prog = user.progress[lang] || {};
    ensureDaily(user);
    const today = user.today;
    const goal = user.goal || 20;
    const todayCount = todayCountForLang(user, lang);
    const pct = Math.min(100, Math.round(todayCount / goal * 100));
    const streak = effectiveStreak(user);
    const acc = user.totalAnswered ? Math.round(user.totalCorrect / user.totalAnswered * 100) : 0;
    const mastered = words.filter(function (w) { return ((prog[w.id] && prog[w.id].mastery) || 0) >= 3; }).length;
    const wrongCount = getWrongForLang(lang).length;
    const planWords = rankWords(lang, 4);
    const wod = getWordOfDay(lang);
    const wclass = wordLangClass(lang);
    const r = 82;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - pct / 100);
    const doneToday = todayCount >= goal;
    const pathProg = getPathProgress(user, lang);
    const nextNode = pathProg.next;
    const nextLabel = nextNode ? (nextNode.unit.short + ' · 第 ' + (nextNode.nodeIndex + 1) + ' 关「' + nextNode.name + '」') : '';
    const boostLeft = (user.boost && user.boost.left) || 0;
    const questsHtml = renderQuestPanel(user);
    const leagueHtml = renderLeaguePanel();

    const planHtml = planWords.map(function (w, i) {
      const m = (prog[w.id] && prog[w.id].mastery) || 0;
      const badge = masteryBadge(m);
      return '<div class="plan-word">' +
        '<span class="pw-index">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="pw-main"><strong class="' + (wclass ? 'zh' : '') + '">' + esc(w.word) + '</strong><small>' + esc(w.meaning) + '</small></div>' +
        '<span class="pw-badge ' + badge.cls + '">' + badge.text + '</span>' +
        '<button class="speak-btn" type="button" data-speak="' + esc(w.word) + '" data-lang="' + lang + '" aria-label="朗读 ' + esc(w.word) + '">' + icon('volume') + '</button>' +
        '</div>';
    }).join('');

    $('#pageContent').innerHTML =
      '<div class="page-head">' +
      '<div><p class="eyebrow">' + dateLabel() + ' · ' + L.name + ' ' + L.native + '</p>' +
      '<h1>' + greeting() + '，' + esc(user.name) + '</h1>' +
      '<p class="sub">' + (doneToday ? '今天的目标已经达成啦，想不想趁热再多拾几个词？' : '今天也来捡 ' + goal + ' 个单词吧，它们会在你需要的时候发光。') + '</p></div>' +
      '<div class="head-actions"><button class="btn btn-ghost btn-sm" type="button" data-open-shop>' + icon('gem') + ' 词光小铺</button><button class="btn btn-ghost btn-sm" type="button" data-nav="bank">' + icon('spark') + ' 让 AI 出题</button></div>' +
      '</div>' +

      '<section class="home-hero">' +
      '<div class="hero-copy">' +
      '<p class="hero-greet"><span class="dot"></span>' + (doneToday ? '今日目标已达成，太棒了' : '今日目标 · 还差 ' + (goal - todayCount) + ' 个词') + ' · 连续学习 ' + streak + ' 天</p>' +
      '<h1>' + (doneToday ? '今天的词光，<em>已经点亮</em>。' : '把今天的 ' + goal + ' 个词，<em>变成你的</em>。') + '</h1>' +
      '<p class="hero-sub">' + (nextNode
        ? '下一关：' + esc(nextLabel) + '。一组 6 道小题，几分钟就能拿下，还能攒星星、开宝箱。'
        : (doneToday ? '所有单元都通关啦，今天的目标也完成了。要不要趁热再练一组？' : '所有单元都通关啦！去自由练习继续巩固，或者挑战更高的正确率吧。')) + '</p>' +
      '<div class="hero-actions">' +
      (nextNode
        ? '<button class="btn btn-lime" type="button" data-path-start="' + nextNode.id + '">继续闯关 ' + icon('arrow-right') + '</button>'
        : '<button class="btn btn-lime" type="button" data-nav="practice">自由练习 ' + icon('arrow-right') + '</button>') +
      '<button class="btn btn-outline-light" type="button" data-start="quick">' + icon('bolt') + ' 混合快练 10 题</button>' +
      '</div>' +
      '<div class="hero-tags">' +
      '<span class="hero-tag">' + icon('flag') + ' 闯关 ' + pathProg.completed + '/' + pathProg.total + '</span>' +
      '<span class="hero-tag">' + icon('flame') + ' 连续 ' + streak + ' 天</span>' +
      '<span class="hero-tag">' + icon('library') + ' ' + L.name + '已掌握 ' + mastered + '/' + words.length + '</span>' +
      (boostLeft > 0 ? '<span class="hero-tag boost">' + icon('bolt') + ' 双倍经验 · 剩 ' + boostLeft + ' 题</span>' : '') +
      '</div></div>' +
      '<div class="hero-visual" aria-hidden="true">' +
      '<div class="ring-wrap">' +
      '<svg class="ring-svg" viewBox="0 0 192 192"><circle class="ring-bg" cx="96" cy="96" r="' + r + '"></circle><circle class="ring-progress" cx="96" cy="96" r="' + r + '" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle></svg>' +
      '<div class="ring-center"><strong>' + todayCount + '<small>/' + goal + '</small></strong><span>今日已拾单词</span><b>' + pct + '%</b></div>' +
      '</div>' +
      '<div class="hero-mini-card hmc-1"><span class="hmc-pos">NEXT UP · ' + esc(wod.pos) + '</span><strong>' + esc(wod.word) + '</strong><small>' + esc(shortMeaning(wod.meaning)) + '</small></div>' +
      '<div class="hero-mini-card hmc-2">' + icon('bolt') + ' +10 XP / 题</div>' +
      '</div>' +
      '</section>' +

      '<div class="stats-row">' +
      '<div class="stat-card c-orange"><span class="stat-ico">' + icon('flame') + '</span><div><b>' + streak + '<small>天</small></b><span>连续学习</span></div></div>' +
      '<div class="stat-card c-blue"><span class="stat-ico">' + icon('library') + '</span><div><b>' + mastered + '<small>词</small></b><span>' + L.name + '已掌握</span></div></div>' +
      '<div class="stat-card c-lime"><span class="stat-ico">' + icon('bolt') + '</span><div><b>' + user.xp + '<small>XP</small></b><span>累计经验</span></div></div>' +
      '<div class="stat-card c-pink"><span class="stat-ico">' + icon('target') + '</span><div><b>' + acc + '<small>%</small></b><span>答题正确率</span></div></div>' +
      '</div>' +

      '<div class="home-grid quest-grid">' + questsHtml + leagueHtml + '</div>' +

      '<div class="home-grid">' +
      '<section class="panel">' +
      '<div class="panel-head"><div class="panel-title"><h2>今日词单</h2><small>小光帮你挑的</small></div><button class="panel-link" type="button" data-nav="library">进入词库 ' + icon('arrow-right') + '</button></div>' +
      '<div class="plan-list">' + planHtml + '</div>' +
      '</section>' +
      '<section class="panel">' +
      '<div class="panel-head"><div class="panel-title"><h2>换个花样练</h2></div><button class="panel-link" type="button" data-nav="practice">全部模式 ' + icon('arrow-right') + '</button></div>' +
      '<div class="mode-list">' +
      '<button class="mode-item" type="button" data-start="quick"><span class="mode-ico c-blue">' + icon('bolt') + '</span><span class="mode-info"><strong>混合快练</strong><small>10 题 · 题型轮番上阵</small></span><span class="mode-arrow">' + icon('arrow-right') + '</span></button>' +
      '<button class="mode-item" type="button" data-start="timed"><span class="mode-ico c-sun">' + icon('stopwatch') + '</span><span class="mode-info"><strong>60 秒限时挑战</strong><small>最高 ' + Math.max(0, Number(user.stats && user.stats.timedBest) || 0) + ' 题 · 看看今天能不能破纪录</small></span><span class="mode-arrow">' + icon('arrow-right') + '</span></button>' +
      '<button class="mode-item" type="button" data-start="spell"><span class="mode-ico c-orange">' + icon('edit') + '</span><span class="mode-info"><strong>拼写挑战</strong><small>6 题 · 会读不够，还要写得出</small></span><span class="mode-arrow">' + icon('arrow-right') + '</span></button>' +
      '<button class="mode-item" type="button" data-start="listen"><span class="mode-ico c-pink">' + icon('volume') + '</span><span class="mode-info"><strong>听音辨词</strong><small>6 题 · 磨耳朵，听见就认识</small></span><span class="mode-arrow">' + icon('arrow-right') + '</span></button>' +
      '<button class="mode-item" type="button" data-nav="story"><span class="mode-ico c-lime">' + icon('book') + '</span><span class="mode-info"><strong>双语故事阅读</strong><small>读一小段故事，再用 3 道题检验理解</small></span><span class="mode-arrow">' + icon('arrow-right') + '</span></button>' +
      '<button class="mode-item" type="button" data-start="wrong"><span class="mode-ico c-orange">' + icon('refresh') + '</span><span class="mode-info"><strong>错题回炉</strong><small>' + (wrongCount ? '现有 ' + wrongCount + ' 题 · 答对即移出' : '暂时没有错题，先去闯一关') + '</small></span><span class="mode-arrow">' + icon('arrow-right') + '</span></button>' +
      '</div>' +
      '</section>' +
      '</div>' +

      '<section class="word-banner">' +
      '<div class="wb-deco"></div>' +
      '<div class="wb-main">' +
      '<span class="wb-label">' + icon('spark') + ' 今日一词 · WORD OF THE DAY</span>' +
      '<div class="wb-word-row"><span class="wb-word ' + wclass + '">' + esc(wod.word) + '</span><span class="wb-phon">' + esc(wod.pos) + ' ' + esc(wod.phonetic) + '</span></div>' +
      '<p class="wb-mean">' + esc(wod.meaning) + '</p>' +
      '<p class="wb-ex">' + highlightWord(wod.example, wod.word) + '<br>' + esc(wod.exampleZh) + '</p>' +
      '</div>' +
      '<div class="wb-side"><button class="wb-speak" type="button" data-speak="' + esc(wod.word) + '" data-lang="' + lang + '" aria-label="朗读 ' + esc(wod.word) + '">' + icon('volume') + '</button><div class="wb-mascot">' + mascotSvg() + '</div></div>' +
      '</section>';

    $$('#pageContent [data-start]').forEach(function (btn) {
      btn.addEventListener('click', function () { startSession(btn.getAttribute('data-start')); });
    });
    $$('#pageContent [data-path-start]').forEach(function (btn) {
      btn.addEventListener('click', function () { startSession('path', { nodeId: btn.getAttribute('data-path-start') }); });
    });
    $$('#pageContent [data-claim-quest]').forEach(function (btn) {
      btn.addEventListener('click', function () { claimQuest(btn.getAttribute('data-claim-quest')); });
    });
    $$('#pageContent [data-claim-chest]').forEach(function (btn) {
      btn.addEventListener('click', function () { claimDailyChest(); });
    });
    resetLeagueSnapshot();
  }

  function claimQuest(id) {
    const user = state.user;
    if (!user) return;
    ensureDaily(user);
    const item = user.quests.items.find(function (x) { return x.id === id; });
    const meta = QUEST_META[id];
    if (!item || !meta) return;
    if (item.claimed) return;
    if (item.progress < item.target) { toast('这个任务还没完成，再练一会儿吧。', 'warn'); return; }
    item.claimed = true;
    grantReward(user, meta.xp, meta.gems);
    user.stats.questsClaimed = (user.stats.questsClaimed || 0) + 1;
    saveProfiles();
    syncShell();
    if (state.view === 'home') renderHome(); else renderApp();
    playSound('correct');
    burstConfetti(18);
    toast('任务奖励已领取：+' + meta.gems + ' 宝石 · +' + meta.xp + ' XP', 'ok');
  }

  function claimDailyChest() {
    const user = state.user;
    if (!user) return;
    ensureDaily(user);
    const q = user.quests;
    if (q.chestClaimed) return;
    if (!q.items.every(function (x) { return x.claimed; })) { toast('先把三个任务的奖励都领完，宝箱才会打开哦。', 'warn'); return; }
    q.chestClaimed = true;
    grantReward(user, DAILY_CHEST_REWARD.xp, DAILY_CHEST_REWARD.gems);
    user.stats.chestsOpened = (user.stats.chestsOpened || 0) + 1;
    saveProfiles();
    syncShell();
    if (state.view === 'home') renderHome(); else renderApp();
    playSound('complete');
    burstConfetti(60);
    toast('今日宝箱开启：+' + DAILY_CHEST_REWARD.gems + ' 宝石 · +' + DAILY_CHEST_REWARD.xp + ' XP', 'ok');
  }

  /* =====================================================
     9. 闯关地图
     ===================================================== */
  function renderPath() {
    const user = state.user;
    const lang = user.language;
    const L = LANGUAGES[lang];
    const prog = getPathProgress(user, lang);
    const allDone = prog.completed >= prog.total;

    const unitsHtml = PATH_UNITS.map(function (unit, unitIndex) {
      const words = LEXICON[lang].words.filter(function (w) { return w.topic === unit.id; });
      const nodes = PATH_NODES.filter(function (n) { return n.topic === unit.id; });
      const unitStars = nodes.reduce(function (sum, n) { return sum + Math.min(3, Math.max(0, getNodeRec(user, lang, n.id).stars || 0)); }, 0);
      const chest = getUnitChestState(user, lang, unit.id);
      const wordsHtml = words.map(function (w) {
        return '<span class="unit-word ' + wordLangClass(lang) + '">' + esc(w.word) + '</span>';
      }).join('');
      const nodesHtml = nodes.map(function (node, i) {
        const rec = getNodeRec(user, lang, node.id);
        const stars = Math.min(3, Math.max(0, rec.stars || 0));
        const completed = stars >= 1;
        const unlockedNode = isPathNodeUnlocked(user, lang, node.id);
        const current = unlockedNode && !completed;
        const cls = completed ? 'completed' : current ? 'current' : 'locked';
        const offset = i % 2 === 0 ? 'offset-l' : 'offset-r';
        const btnInner = completed ? icon('check') : current ? icon('bolt') : icon('lock');
        const starsHtml = [1, 2, 3].map(function (s) { return '<span class="node-star' + (s <= stars ? ' on' : '') + '">★</span>'; }).join('');
        const hint = completed ? '已通关 · 点击复习拿星' : current ? '从这里继续' : '完成前一关后解锁';
        const legendRec = getLegendRec(user, lang, node.id);
        const legendBtn = completed
          ? '<button class="node-legend' + (legendRec && legendRec.cleared ? ' cleared' : '') + '" type="button" data-legend-start="' + node.id + '">' + icon('crown') + (legendRec && legendRec.cleared ? ' 传奇已通关' : ' 传奇挑战') + '</button>'
          : '';
        return '<div class="path-node ' + cls + ' ' + offset + '">' +
          (current ? '<span class="node-go">START</span>' : '') +
          '<button class="node-btn" type="button" data-path-start="' + node.id + '"' + (unlockedNode ? '' : ' disabled') + ' aria-label="' + esc(unit.short + ' 第 ' + (node.nodeIndex + 1) + ' 关 ' + node.name) + '">' + btnInner + '</button>' +
          '<div class="node-label"><strong>第 ' + (node.nodeIndex + 1) + ' 关 · ' + node.name + '</strong><small>' + node.desc + '</small>' +
          '<span class="node-stars" aria-label="最佳 ' + stars + ' 星">' + starsHtml + '</span><span class="node-hint">' + hint + '</span>' + legendBtn + '</div></div>';
      }).join('');

      let chestHtml;
      if (chest.claimed) {
        chestHtml = '<div class="path-chest claimed"><button class="chest-btn" type="button" disabled aria-label="单元宝箱已领取">' + icon('check') + '</button><div class="chest-info"><strong>单元宝箱已领取</strong><small>+' + UNIT_CHEST_REWARD.gems + ' 宝石 · +' + UNIT_CHEST_REWARD.xp + ' XP 已入账</small></div></div>';
      } else if (chest.canClaim) {
        chestHtml = '<div class="path-chest ready"><button class="chest-btn" type="button" data-claim-unit-chest="' + unit.id + '" aria-label="领取' + unit.short + '单元宝箱">' + icon('gift') + '</button><div class="chest-info"><strong>单元宝箱待领取</strong><small>点击领取 ' + UNIT_CHEST_REWARD.gems + ' 宝石 + ' + UNIT_CHEST_REWARD.xp + ' XP</small></div></div>';
      } else {
        chestHtml = '<div class="path-chest locked"><button class="chest-btn" type="button" disabled aria-label="单元宝箱未解锁">' + icon('gift') + '</button><div class="chest-info"><strong>单元宝箱</strong><small>完成本单元全部 ' + nodes.length + ' 关即可开启</small></div></div>';
      }

      return '<section class="path-unit" style="--unit-color:' + unit.color + ';--unit-soft:' + unit.soft + '">' +
        '<div class="unit-head">' +
        '<div class="unit-label">UNIT ' + (unitIndex + 1) + ' · ' + unit.label + '</div>' +
        '<div class="unit-title-row"><h2>' + esc(unit.title) + '</h2><span class="unit-star-chip">' + icon('spark') + ' ' + unitStars + ' / ' + (nodes.length * 3) + ' 星</span></div>' +
        '<p class="unit-desc">' + esc(unit.desc) + '</p>' +
        '<div class="unit-words">' + wordsHtml + '</div>' +
        '</div>' +
        '<div class="path-nodes">' + nodesHtml + chestHtml + '</div>' +
        '</section>';
    }).join('');

    const finishHtml = allDone
      ? '<div class="path-finish"><div class="pf-mascot">' + mascotSvg() + '</div><div><h3>' + L.name + '闯关地图全部通关！</h3><p>' + PATH_NODES.length + ' 个关卡、' + (PATH_NODES.length * 3) + ' 颗星星都已经被你点亮。要不要回前面刷满三星、挑战传奇模式，或者去「练习」继续巩固？</p><div class="pf-actions"><button class="btn btn-primary btn-sm" type="button" data-nav="practice">' + icon('bolt') + ' 自由练习</button><button class="btn btn-ghost btn-sm" type="button" data-open-shop>' + icon('gem') + ' 去小铺逛逛</button></div></div></div>'
      : '';

    const msStates = getMilestoneStates(user, lang);
    const milestonesHtml = '<div class="path-milestones">' + msStates.map(function (m) {
      const def = m.def;
      let action;
      if (m.claimed) action = '<span class="ms-status done">' + icon('check') + ' 已领取</span>';
      else if (m.canClaim) action = '<button class="btn btn-ink btn-sm ms-btn" type="button" data-claim-milestone="' + def.id + '">' + icon('gift') + ' 领取</button>';
      else action = '<span class="ms-status">' + icon('lock') + ' 还差 ' + Math.max(0, def.stars - prog.stars) + ' 星</span>';
      return '<div class="milestone-card' + (m.unlocked ? ' unlocked' : '') + (m.claimed ? ' claimed' : '') + '">' +
        '<span class="ms-ico">' + icon(m.claimed ? 'check' : 'gem') + '</span>' +
        '<div class="ms-info"><strong>' + def.stars + ' 星里程碑</strong><small>+' + def.gems + ' 宝石 · +' + def.xp + ' XP</small></div>' +
        action + '</div>';
    }).join('') + '</div>';

    $('#pageContent').innerHTML =
      '<div class="page-head"><div><p class="eyebrow">LEARNING PATH · 像闯关一样学语言</p><h1>' + L.name + '闯关地图</h1>' +
      '<p class="sub">每个单元 3 个精选词、4 个小关卡（最后一关是单元终考）。收集星星、解锁单元宝箱与里程碑奖励，通关后还能挑战无提示的传奇红心模式。</p></div>' +
      '<div class="head-actions">' +
      (prog.next
        ? '<button class="btn btn-primary btn-sm" type="button" data-path-start="' + prog.next.id + '">' + icon('bolt') + ' 继续下一关</button>'
        : '<button class="btn btn-primary btn-sm" type="button" data-nav="practice">' + icon('bolt') + ' 自由练习</button>') +
      '<button class="btn btn-ghost btn-sm" type="button" data-open-shop>' + icon('gem') + ' 词光小铺</button>' +
      '</div></div>' +
      '<div class="path-summary">' +
      '<div class="ps-stats">' +
      '<div class="ps-item"><span class="ps-ico c-blue">' + icon('flag') + '</span><div><b>' + prog.completed + '<small>/' + prog.total + '</small></b><span>已通关卡</span></div></div>' +
      '<div class="ps-item"><span class="ps-ico c-sun">' + icon('spark') + '</span><div><b>' + prog.stars + '<small>/' + prog.maxStars + '</small></b><span>收集星星</span></div></div>' +
      '<div class="ps-item"><span class="ps-ico c-lime">' + icon('gift') + '</span><div><b>' + prog.chests + '<small>/' + PATH_UNITS.length + '</small></b><span>单元宝箱</span></div></div>' +
      '</div>' +
      '<div class="path-coach"><div class="pc-mascot">' + mascotSvg() + '</div><div class="pc-bubble">每天通关一小关，词汇量就会偷偷长大。通关后点「传奇挑战」，试试无提示守住 3 颗红心！</div></div>' +
      '</div>' +
      milestonesHtml +
      '<div class="path-wrap">' + unitsHtml + finishHtml + '</div>';

    $$('#pageContent [data-path-start]').forEach(function (btn) {
      btn.addEventListener('click', function () { startSession('path', { nodeId: btn.getAttribute('data-path-start') }); });
    });
    $$('#pageContent [data-legend-start]').forEach(function (btn) {
      btn.addEventListener('click', function () { startSession('legend', { nodeId: btn.getAttribute('data-legend-start') }); });
    });
    $$('#pageContent [data-claim-unit-chest]').forEach(function (btn) {
      btn.addEventListener('click', function () { claimUnitChest(btn.getAttribute('data-claim-unit-chest')); });
    });
    $$('#pageContent [data-claim-milestone]').forEach(function (btn) {
      btn.addEventListener('click', function () { claimMilestone(btn.getAttribute('data-claim-milestone')); });
    });
  }

  function claimUnitChest(topic) {
    const user = state.user;
    if (!user) return;
    const lang = user.language;
    const unit = PATH_UNITS.find(function (u) { return u.id === topic; });
    if (!unit) return;
    const chest = getUnitChestState(user, lang, topic);
    if (!chest.canClaim) return;
    ensurePath(user, lang).chests[topic] = true;
    grantReward(user, UNIT_CHEST_REWARD.xp, UNIT_CHEST_REWARD.gems);
    user.stats.chestsOpened = (user.stats.chestsOpened || 0) + 1;
    saveProfiles();
    syncShell();
    renderPath();
    playSound('complete');
    burstConfetti(50);
    toast(unit.short + '单元宝箱开启：+' + UNIT_CHEST_REWARD.gems + ' 宝石 · +' + UNIT_CHEST_REWARD.xp + ' XP', 'ok');
  }

  function claimMilestone(id) {
    const user = state.user;
    if (!user) return;
    const lang = user.language;
    const def = PATH_MILESTONES.find(function (m) { return m.id === id; });
    if (!def) return;
    const item = getMilestoneStates(user, lang).find(function (m) { return m.def.id === id; });
    if (!item || !item.canClaim) return;
    ensurePath(user, lang).milestones[id] = true;
    grantReward(user, def.xp, def.gems);
    user.stats.chestsOpened = (user.stats.chestsOpened || 0) + 1;
    saveProfiles();
    syncShell();
    renderPath();
    playSound('complete');
    burstConfetti(60);
    toast(def.stars + ' 星里程碑宝箱开启：+' + def.gems + ' 宝石 · +' + def.xp + ' XP', 'ok');
  }

  /* =====================================================
     10. 练习中心
     ===================================================== */
  function renderPracticeHub() {
    const user = state.user;
    const lang = user.language;
    const packs = getLangPacks();
    const wrongCount = getWrongForLang(lang).length;

    const cards = ['daily', 'quick', 'timed', 'spell', 'listen'].map(function (mode) {
      const m = MODE_META[mode];
      return '<button class="mode-card ' + m.color + '" type="button" data-start="' + mode + '">' +
        '<span class="mc-ico">' + icon(m.icon) + '</span>' +
        '<h3>' + m.title + '</h3><p>' + m.desc + '</p>' +
        '<span class="mc-foot"><span class="mc-tag">' + m.tag + '</span><span class="mc-arrow">' + icon('arrow-right') + '</span></span>' +
        '</button>';
    }).join('');

    const compact = [];
    if (wrongCount > 0) {
      compact.push('<button class="compact-pack" type="button" data-start="wrong">' +
        '<span class="cp-top"><span class="source-badge wrong">错题本</span><span class="source-badge" style="background:#F1EBDE;color:#55514A">' + wrongCount + ' 题</span></span>' +
        '<strong>错题回炉 · 再记一次就记住了</strong><small>答对即移出，专治「看着眼熟」</small>' +
        '<span class="cp-foot"><span style="font-size:11px;color:var(--ink-3)">自动收集</span><span class="cp-go">开始重练 ' + icon('arrow-right') + '</span></span></button>');
    }
    packs.slice(0, 3 - compact.length).forEach(function (p) {
      const src = sourceMeta(p);
      compact.push('<button class="compact-pack" type="button" data-pack-start="' + p.id + '">' +
        '<span class="cp-top"><span class="source-badge ' + src.cls + '">' + src.label + '</span><span class="source-badge" style="background:#F1EBDE;color:#55514A">' + (p.questions || []).length + ' 题</span></span>' +
        '<strong>' + esc(p.title) + '</strong><small>' + esc(p.topicName || '综合') + ' · ' + ((DIFFICULTY_META[p.difficulty] && DIFFICULTY_META[p.difficulty].label) || '进阶') + '</small>' +
        '<span class="cp-foot"><span style="font-size:11px;color:var(--ink-3)">' + (p.attempts ? '练过 ' + p.attempts + ' 次' : '还没练过') + '</span><span class="cp-go">开始练习 ' + icon('arrow-right') + '</span></span></button>');
    });

    $('#pageContent').innerHTML =
      '<div class="page-head"><div><p class="eyebrow">PRACTICE STUDIO · 换个花样记住它</p><h1>今天想怎么练？</h1>' +
      '<p class="sub">同一个词，用不同方式遇见几次，就真的很难忘掉了。选一个模式，马上开始。</p></div>' +
      '<div class="head-actions"><button class="btn btn-ghost btn-sm" type="button" data-nav="story">' + icon('book') + ' 读个故事换换脑子</button><button class="btn btn-ghost btn-sm" type="button" data-nav="bank">' + icon('spark') + ' 让 AI 出一套新题</button></div></div>' +
      '<div class="mode-grid">' + cards + '</div>' +
      '<div class="section-title-row"><h2>从题库挑一套</h2><button class="panel-link" type="button" data-nav="bank">管理题库 ' + icon('arrow-right') + '</button></div>' +
      '<div class="compact-pack-list">' + compact.join('') + '</div>' +
      '<div class="hub-note">' + icon('spark') + '<span>小提示：系统会优先安排你还没掌握、或者很久没见的词。答错的题会自动进入错题本，之后随时可以回炉重练。</span></div>';

    $$('#pageContent [data-start]').forEach(function (btn) {
      btn.addEventListener('click', function () { startSession(btn.getAttribute('data-start')); });
    });
    $$('#pageContent [data-pack-start]').forEach(function (btn) {
      btn.addEventListener('click', function () { startSession('pack', { packId: btn.getAttribute('data-pack-start') }); });
    });
  }

  /* =====================================================
     9.5 故事阅读
     ===================================================== */
  function getStories(lang) {
    return STORIES[lang] || [];
  }

  function getStoryRecord(user, lang, id) {
    const bucket = user.stories && user.stories[lang];
    return bucket && bucket[id] ? bucket[id] : null;
  }

  function renderStory() {
    const user = state.user;
    if (!user) return;
    const lang = user.language;
    const stories = getStories(lang);
    const st = state.story;
    if (st && st.id) {
      const story = stories.find(function (s) { return s.id === st.id; });
      if (story) { renderStoryReader(story); return; }
      state.story = { id: null, phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null };
    }
    const L = LANGUAGES[lang];
    const bucket = (user.stories && user.stories[lang]) || {};
    const readCount = stories.filter(function (s) { return bucket[s.id] && bucket[s.id].read; }).length;
    const cards = stories.map(function (story, idx) {
      const rec = bucket[story.id];
      const done = !!(rec && rec.read);
      const best = rec ? (Number(rec.best) || 0) : 0;
      const total = (story.questions || []).length;
      return '<button class="story-card' + (done ? ' done' : '') + '" type="button" data-story-open="' + story.id + '" style="--story-color:' + L.color + ';--story-soft:' + L.soft + '">' +
        '<span class="sc-cover"><span class="sc-num">STORY ' + String(idx + 1).padStart(2, '0') + '</span><span class="sc-glyph">' + icon('book') + '</span></span>' +
        '<span class="sc-body"><span class="sc-meta"><span class="sc-level">' + esc(story.level) + '</span><span class="sc-min">' + icon('clock') + ' ' + story.minutes + ' 分钟</span>' +
        (done ? '<span class="sc-done-tag">' + icon('check') + ' 已读 · ' + best + '/' + total + '</span>' : '<span class="sc-new-tag">未读</span>') + '</span>' +
        '<strong class="sc-title">' + esc(story.title) + '</strong><span class="sc-title-zh">' + esc(story.titleZh) + '</span>' +
        '<span class="sc-preview">' + esc(story.sentences[0].text) + '</span>' +
        '<span class="sc-foot">' + story.sentences.length + ' 句双语 · ' + total + ' 道理解题<span class="sc-go">开始阅读 ' + icon('arrow-right') + '</span></span></span></button>';
    }).join('');
    $('#pageContent').innerHTML =
      '<div class="page-head"><div><p class="eyebrow">STORY TIME · 用故事记住词</p><h1>' + L.name + '故事阅读</h1>' +
      '<p class="sub">读一小段有画面感的故事，逐句双语对照，再答 3 道理解题。第一次读完可得 ' + STORY_REWARD.xp + ' XP + ' + STORY_REWARD.gems + ' 宝石。</p></div>' +
      '<div class="head-actions"><span class="story-read-chip">' + icon('book') + ' 已读 ' + readCount + ' / ' + stories.length + ' 篇</span></div></div>' +
      '<div class="story-grid">' + cards + '</div>' +
      '<div class="hub-note">' + icon('spark') + '<span>小提示：点句子右侧的喇叭可以听整句朗读；读完故事再回头看看生词，记忆会更牢。切换语言后，这里也会换成对应语言的故事。</span></div>';
    $$('#pageContent [data-story-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.story = { id: btn.getAttribute('data-story-open'), phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null };
        window.scrollTo(0, 0);
        renderStory();
      });
    });
  }

  function completeStory() {
    const user = state.user;
    const st = state.story;
    if (!user || !st || !st.id) return;
    const lang = user.language;
    const story = getStories(lang).find(function (s) { return s.id === st.id; });
    if (!story) return;
    const total = story.questions.length;
    const correct = st.answers.filter(function (a) { return a && a.correct; }).length;
    if (!user.stories || typeof user.stories !== 'object') user.stories = {};
    if (!user.stories[lang] || typeof user.stories[lang] !== 'object') user.stories[lang] = {};
    const prev = user.stories[lang][story.id] || { read: false, best: 0, times: 0 };
    const first = !prev.read;
    const best = Math.max(Number(prev.best) || 0, correct);
    user.stories[lang][story.id] = { read: true, best: best, lastScore: correct, times: (prev.times || 0) + 1, completedAt: Date.now() };
    user.stats.storiesRead = (user.stats.storiesRead || 0) + 1;
    let xp = 0;
    let gems = 0;
    if (first) { xp = STORY_REWARD.xp; gems = STORY_REWARD.gems; }
    else if (correct >= Math.ceil(total * 0.6)) xp = STORY_REWARD.replayXp;
    if (xp || gems) grantReward(user, xp, gems);
    st.phase = 'done';
    st.finished = true;
    st.result = { correct: correct, total: total, first: first, xp: xp, gems: gems, best: best };
    saveProfiles();
    syncShell();
    playSound('complete');
    if (correct >= Math.ceil(total * 0.6)) burstConfetti(60);
    renderStory();
    window.scrollTo(0, 0);
  }

  function renderStoryReader(story) {
    const user = state.user;
    const st = state.story;
    const lang = user.language;
    const cls = wordLangClass(lang);
    const totalQ = story.questions.length;
    const rec = getStoryRecord(user, lang, story.id);
    const headHtml = '<div class="story-reader-head">' +
      '<button class="btn btn-ghost btn-sm story-back" type="button" data-story-back>' + icon('arrow-left') + ' 故事列表</button>' +
      '<div class="sr-tags"><span class="sc-level">' + esc(story.level) + '</span><span class="sc-min">' + icon('clock') + ' ' + story.minutes + ' 分钟</span>' +
      (rec && rec.read ? '<span class="sc-done-tag">' + icon('check') + ' 已读 · 最佳 ' + (rec.best || 0) + '/' + totalQ + '</span>' : '') + '</div></div>' +
      '<h1 class="story-title ' + cls + '">' + esc(story.title) + '</h1><p class="story-title-zh">' + esc(story.titleZh) + '</p>';

    let bodyHtml = '';
    if (st.phase === 'read') {
      const sentencesHtml = story.sentences.map(function (s, i) {
        return '<div class="story-sent"><span class="ss-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div class="ss-main"><p class="ss-text ' + cls + '">' + esc(s.text) + '</p>' +
          (st.showZh ? '<p class="ss-zh">' + esc(s.zh) + '</p>' : '') + '</div>' +
          '<button class="ss-speak" type="button" data-speak="' + esc(s.text) + '" data-lang="' + lang + '" aria-label="朗读句子">' + icon('volume') + '</button></div>';
      }).join('');
      bodyHtml = '<div class="story-toolbar"><span class="story-progress-hint">逐句对照阅读 · 共 ' + story.sentences.length + ' 句</span>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-story-toggle>' + icon('eye') + (st.showZh ? ' 隐藏中文' : ' 显示中文') + '</button></div>' +
        '<div class="story-passage">' + sentencesHtml + '</div>' +
        '<div class="story-cta-row"><button class="btn btn-primary btn-lg" type="button" data-story-start-quiz>' + icon('target') + ' 读完了，开始理解题 ' + icon('arrow-right') + '</button></div>' +
        '<p class="story-foot-note">答错也没关系，每题都会告诉你答案藏在哪一句。</p>';
    } else if (st.phase === 'quiz') {
      const q = story.questions[st.qIndex];
      const answered = st.selected != null;
      const optionsHtml = q.options.map(function (opt, i) {
        const isAnswer = opt === q.answer;
        const isSel = st.selected === opt;
        let c = '';
        let mark = '';
        if (answered) {
          if (isAnswer) { c = ' correct'; mark = icon('check'); }
          else if (isSel) { c = ' wrong'; mark = icon('x'); }
          else c = ' dim';
        }
        return '<button class="option-btn story-opt' + c + '" type="button" data-story-opt="' + esc(opt) + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="option-key">' + 'ABCD'[i] + '</span><span class="option-text' + (cls ? ' zh' : '') + '">' + esc(opt) + '</span><span class="option-mark">' + mark + '</span></button>';
      }).join('');
      const isCorrect = answered && st.selected === q.answer;
      const dots = story.questions.map(function (_, i) {
        const doneAns = st.answers[i];
        const stateCls = doneAns ? (doneAns.correct ? ' ok' : ' no') : (i === st.qIndex ? ' now' : '');
        return '<i class="' + stateCls + '"></i>';
      }).join('');
      bodyHtml = '<div class="story-quiz"><div class="sq-top"><span class="sq-badge">理解题 ' + (st.qIndex + 1) + ' / ' + totalQ + '</span><span class="sq-dots">' + dots + '</span></div>' +
        '<h2 class="sq-question ' + cls + '">' + esc(q.q) + '</h2>' +
        '<div class="story-options">' + optionsHtml + '</div>' +
        (answered ? '<div class="sq-feedback ' + (isCorrect ? 'correct' : 'wrong') + '"><strong>' + (isCorrect ? '答对啦！' : '差一点，正确答案是：' + esc(q.answer)) + '</strong><p>' + esc(q.explain) + '</p></div>' +
          '<div class="sq-actions"><button class="btn btn-primary" type="button" data-story-next>' + (st.qIndex + 1 >= totalQ ? '查看阅读成绩' : '下一题') + ' ' + icon('arrow-right') + '</button></div>' : '') +
        '</div>';
    } else {
      const res = st.result || { correct: 0, total: totalQ, first: false, xp: 0, gems: 0, best: 0 };
      const pct = Math.round(res.correct / totalQ * 100);
      const reviewHtml = story.questions.map(function (q, i) {
        const a = st.answers[i] || {};
        return '<div class="story-review-row"><span class="srr-ico ' + (a.correct ? 'ok' : 'no') + '">' + icon(a.correct ? 'check' : 'x') + '</span>' +
          '<div><strong>' + esc(q.q) + '</strong><small>正确答案：' + esc(q.answer) + ' · ' + esc(q.explain) + '</small></div></div>';
      }).join('');
      bodyHtml = '<div class="story-done"><div class="sd-score"><strong>' + res.correct + '<small>/' + totalQ + '</small></strong><span>理解题答对</span><b>' + pct + '%</b></div>' +
        '<div class="sd-info"><h2>' + (res.correct === totalQ ? '全对！这个故事被你读透了。' : res.correct >= Math.ceil(totalQ * 0.6) ? '读得不错，故事的意思抓住了。' : '再读一遍，下次一定更顺。') + '</h2>' +
        '<p>' + (res.first ? '首次读完奖励已到账：+' + res.xp + ' XP · +' + res.gems + ' 宝石。' : (res.xp ? '复习奖励：+' + res.xp + ' XP。' : '已经读过啦，再读一遍可以刷新最佳成绩。')) + ' 最佳成绩 ' + res.best + '/' + totalQ + '。</p>' +
        '<div class="sd-actions"><button class="btn btn-primary btn-sm" type="button" data-story-reread>' + icon('refresh') + ' 再读一遍</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-story-back>' + icon('book') + ' 返回故事列表</button>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-nav="practice">' + icon('bolt') + ' 去练习</button></div></div></div>' +
        '<div class="story-review">' + reviewHtml + '</div>';
    }

    $('#pageContent').innerHTML = '<div class="story-reader">' + headHtml + bodyHtml + '</div>';

    const back = $('[data-story-back]');
    if (back) back.addEventListener('click', function () {
      state.story = { id: null, phase: 'read', qIndex: 0, answers: [], selected: null, showZh: true, finished: false, result: null };
      window.scrollTo(0, 0);
      renderStory();
    });
    const toggle = $('[data-story-toggle]');
    if (toggle) toggle.addEventListener('click', function () {
      st.showZh = !st.showZh;
      renderStory();
    });
    const startQuiz = $('[data-story-start-quiz]');
    if (startQuiz) startQuiz.addEventListener('click', function () {
      st.phase = 'quiz';
      st.qIndex = 0;
      st.answers = [];
      st.selected = null;
      renderStory();
      window.scrollTo(0, 0);
    });
    $$('.story-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (st.selected != null) return;
        const q = story.questions[st.qIndex];
        const opt = btn.getAttribute('data-story-opt');
        const correct = opt === q.answer;
        st.selected = opt;
        st.answers[st.qIndex] = { selected: opt, correct: correct };
        playSound(correct ? 'correct' : 'wrong');
        if (correct) burstConfetti(12);
        renderStory();
      });
    });
    const nextBtn = $('[data-story-next]');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (st.qIndex + 1 >= story.questions.length) { completeStory(); return; }
      st.qIndex += 1;
      st.selected = null;
      renderStory();
      window.scrollTo(0, 0);
    });
    const reread = $('[data-story-reread]');
    if (reread) reread.addEventListener('click', function () {
      st.phase = 'read';
      st.qIndex = 0;
      st.answers = [];
      st.selected = null;
      st.finished = false;
      st.result = null;
      renderStory();
      window.scrollTo(0, 0);
    });
  }

  /* =====================================================
     10. 练习会话
     ===================================================== */
  const CORRECT_TITLES = ['答对了，就是这种感觉！', '漂亮，又拿下一个！', '稳稳的，这个词归你了！', '记忆正在长出来 ✨'];
  const WRONG_TITLES = ['差一点，记住它就是赚到。', '没关系，混个脸熟也是进步。', '这个词有点调皮，再看它一眼。', '现在错一次，考试就少错一次。'];

  function stopTimedTimer(s) {
    if (s && s.timerId) { clearInterval(s.timerId); s.timerId = null; }
  }

  function updateTimedUi(s) {
    if (!s || s.mode !== 'timed') return;
    const left = Math.max(0, s.timeLeft || 0);
    const clock = $('#timedClock');
    const bar = $('#timedBar');
    const chip = $('#timedChip');
    if (clock) clock.textContent = String(left);
    if (bar) {
      bar.style.width = (left / TIMED_SECONDS * 100).toFixed(1) + '%';
      bar.classList.toggle('danger', left <= 10);
    }
    if (chip) chip.classList.toggle('danger', left <= 10);
  }

  function startTimedTimer(s) {
    stopTimedTimer(s);
    s.timedEndAt = Date.now() + TIMED_SECONDS * 1000;
    s.timeLeft = TIMED_SECONDS;
    updateTimedUi(s);
    s.timerId = setInterval(function () {
      if (state.session !== s || s.finished) { stopTimedTimer(s); return; }
      const left = Math.ceil((s.timedEndAt - Date.now()) / 1000);
      s.timeLeft = Math.max(0, left);
      updateTimedUi(s);
      if (left <= 0) {
        s.timedExpired = true;
        stopTimedTimer(s);
        finishSession();
      }
    }, 200);
  }

  function renderHeartsChip(hearts) {
    let html = '';
    for (let i = 0; i < LEGEND_HEARTS; i++) {
      html += '<span class="heart' + (i < hearts ? ' on' : '') + '">' + icon('heart') + '</span>';
    }
    return '<div class="hearts-chip" aria-label="剩余红心 ' + hearts + ' 颗">' + html + '</div>';
  }

  function startSession(mode, opts) {
    if (!state.user) return false;
    clearToasts();
    opts = opts || {};
    const lang = state.user.language;
    let questions = [];
    let title = '';
    let packId = null;
    let pathInfo = null;
    let legendInfo = null;

    if (mode === 'pack') {
      const pack = state.user.packs.find(function (p) { return p.id === opts.packId; });
      if (!pack) { toast('这套题集好像不见了，回题库看看别的吧。', 'error'); return false; }
      if (pack.lang !== lang) { toast('这套题属于其他语言，先切换语言再练吧。', 'warn'); return false; }
      questions = (pack.questions || []).map(function (q) { return Object.assign({}, q, { options: (q.options || []).slice() }); });
      title = pack.title;
      packId = pack.id;
    } else if (mode === 'wrong') {
      const items = getWrongForLang(lang);
      if (!items.length) {
        toast('错题本空空如也，先去闯一关吧。', 'ok');
        return false;
      }
      questions = shuffle(items.map(function (w) {
        const copy = {};
        Object.keys(w).forEach(function (k) { if (k !== 'wrongCount' && k !== 'addedAt') copy[k] = w[k]; });
        copy.options = (w.options || []).slice();
        return copy;
      })).slice(0, 10);
      title = '错题回炉';
    } else if (mode === 'path') {
      const node = getPathNodeDef(opts.nodeId);
      if (!node) { toast('没有找到这一关，回闯关地图看看吧。', 'error'); return false; }
      if (!isPathNodeUnlocked(state.user, lang, node.id)) { toast('先完成前面的关卡，这一关才会解锁哦。', 'warn'); return false; }
      questions = buildPathQuestions(node, lang);
      if (!questions.length) { toast('这一关暂时没有可用题目，换一关试试吧。', 'warn'); return false; }
      title = node.unit.short + ' · 第 ' + (node.nodeIndex + 1) + ' 关 ' + node.name;
      pathInfo = { nodeId: node.id, topic: node.topic, nodeIndex: node.nodeIndex };
    } else if (mode === 'legend') {
      const node = getPathNodeDef(opts.nodeId);
      if (!node) { toast('没有找到这一关，回闯关地图看看吧。', 'error'); return false; }
      const rec = getNodeRec(state.user, lang, node.id);
      if ((Number(rec.stars) || 0) < 1) { toast('先通关这一关，才能开启传奇挑战哦。', 'warn'); return false; }
      questions = buildPathQuestions(node, lang);
      if (!questions.length) { toast('这一关暂时没有可用题目，换一关试试吧。', 'warn'); return false; }
      title = '传奇挑战 · ' + node.unit.short + ' · ' + node.name;
      legendInfo = { nodeId: node.id, topic: node.topic, nodeIndex: node.nodeIndex };
    } else if (mode === 'timed') {
      questions = buildTimedQuestions(lang);
      title = MODE_META.timed.title;
    } else {
      questions = buildModeQuestions(mode, lang);
      title = (mode === 'listen' && !canSpeak()) ? '看义选词' : ((MODE_META[mode] && MODE_META[mode].title) || '单词练习');
    }

    if (!questions.length) { toast('暂时没有可用的题目，换套题试试吧。', 'warn'); return false; }

    closeLangMenu();
    hideModal();
    state.session = {
      mode: mode, lang: lang, title: title, packId: packId, questions: questions,
      index: 0, answered: false, selected: null, correct: null, hintShown: false,
      combo: 0, maxCombo: 0, xp: 0, answers: [], startedAt: Date.now(),
      finalized: false, finished: false, inputValue: '', lastXp: 0, wrongRemoved: false,
      pathInfo: pathInfo, legendInfo: legendInfo,
      timed: mode === 'timed', timeLeft: TIMED_SECONDS, timedCorrect: 0, timedEndAt: 0, timerId: null, timedExpired: false,
      legend: mode === 'legend', hearts: mode === 'legend' ? LEGEND_HEARTS : null,
      returnView: state.view || 'home'
    };
    document.body.classList.add('practice-open');
    $('#practiceScreen').classList.remove('hidden');
    $('#practiceScreen').scrollTop = 0;
    window.scrollTo(0, 0);
    renderPractice();
    const s = state.session;
    if (s.mode === 'timed') startTimedTimer(s);
    const firstQ = questions[0];
    if (firstQ && firstQ.type === 'listen') {
      setTimeout(function () { if (state.session === s && s.index === 0 && !s.answered) speak(firstQ.word, s.lang); }, 300);
    }
    return true;
  }

  function renderPractice() {
    const s = state.session;
    if (!s) return;
    if (s.finished) { renderResult(); return; }
    const q = s.questions[s.index];
    const L = LANGUAGES[s.lang];
    const total = s.questions.length;
    const num = s.index + 1;
    const isTimed = s.mode === 'timed';
    const isLegend = s.mode === 'legend';
    const pct = isTimed ? ((s.timeLeft || 0) / TIMED_SECONDS * 100) : ((s.index + (s.answered ? 1 : 0)) / total) * 100;
    const comboText = s.combo >= 2 ? '连击 ×' + s.combo : (s.answered ? (s.correct ? '手感不错' : '下题再来') : '专注中');
    const hintType = q.type === 'spell' ? '提交拼写' : '作答';
    const ppCount = isTimed ? ('答对 ' + (s.timedCorrect || 0)) : (String(num).padStart(2, '0') + ' / ' + String(total).padStart(2, '0'));
    let statusChip;
    if (isTimed) {
      statusChip = '<div class="timed-chip" id="timedChip">' + icon('stopwatch') + '<b id="timedClock">' + (s.timeLeft || 0) + '</b><small>s</small></div>';
    } else if (isLegend) {
      statusChip = renderHeartsChip(s.hearts || 0);
    } else {
      statusChip = '<div class="combo-chip' + (s.combo >= 2 ? ' hot' : '') + '">' + icon('bolt') + ' ' + comboText + '</div>';
    }

    $('#practiceInner').innerHTML =
      '<div class="practice-top' + (isTimed ? ' timed' : '') + (isLegend ? ' legend' : '') + '">' +
      '<button class="practice-close" id="practiceClose" type="button" aria-label="结束本轮练习">' + icon('x') + '</button>' +
      '<div class="practice-progress-wrap"><div class="pp-row"><span class="pp-title">' + esc(s.title) + '</span><span class="pp-count"' + (isTimed ? ' id="timedScore"' : '') + '>' + ppCount + '</span></div>' +
      '<div class="progress-track' + (isTimed ? ' timed-track' : '') + '"><div class="progress-fill' + (isTimed ? ' timed-fill' : '') + '"' + (isTimed ? ' id="timedBar" style="width:' + pct.toFixed(1) + '%"' : ' style="width:' + pct.toFixed(1) + '%"') + '></div></div></div>' +
      statusChip +
      '</div>' +
      '<div class="q-card">' + renderQuestionBody(q, s, L) + '</div>' +
      '<p class="keyboard-hint">' + (isTimed ? '按 <kbd>1</kbd>–<kbd>4</kbd> 快速作答 · 答完会自动跳到下一题' : ('按 <kbd>1</kbd>–<kbd>4</kbd> 选择 · <kbd>Enter</kbd> ' + hintType + ' / 下一题')) + '</p>';

    bindPracticeEvents(q, s);
    if (isTimed) updateTimedUi(s);

    if (q.type === 'spell' && !s.answered) {
      const input = $('#spellInput');
      if (input && window.matchMedia('(min-width: 720px)').matches) {
        setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
      }
    }
  }

  function renderQuestionBody(q, s, L) {
    const cls = wordLangClass(s.lang);
    const metaHtml = '<div class="q-meta">' + typeBadge(q.type) + '<span class="q-lang">' + L.name + ' · ' + L.native + '</span>' +
      (s.legend && !s.answered ? '<span class="legend-tag">' + icon('heart') + ' 传奇模式 · 无提示</span>' : '') +
      (!s.answered && !s.legend ? '<button class="hint-btn" id="hintBtn" type="button">' + icon('spark') + ' 给点提示</button>' : '') + '</div>';
    let promptHtml = '';
    let bodyHtml = '';

    if (q.type === 'meaning') {
      promptHtml = '<div class="q-prompt"><div class="q-word-row"><h2 class="q-word ' + cls + '">' + esc(q.word) + '</h2>' +
        '<button class="q-speak" type="button" data-speak="' + esc(q.word) + '" data-lang="' + s.lang + '" aria-label="朗读单词">' + icon('volume') + '</button></div>' +
        '<div class="q-sub"><span class="q-phon">' + esc(q.pos || '') + ' ' + esc(q.phonetic || '') + '</span></div></div>';
      bodyHtml = '<div class="q-options">' + renderOptions(q, s) + '</div>';
    } else if (q.type === 'reverse') {
      promptHtml = '<div class="q-prompt"><span class="q-instruction">选出它对应的 ' + L.name + ' 单词</span><h2 class="q-meaning-big ' + cls + '">' + esc(q.meaning) + '</h2></div>';
      bodyHtml = '<div class="q-options">' + renderOptions(q, s) + '</div>';
    } else if (q.type === 'cloze') {
      const sentence = q.prompt || blankOut(q.example, q.word) || q.example || '';
      promptHtml = '<div class="q-prompt"><span class="q-instruction">选一个词，把句子补完整</span><p class="q-sentence ' + cls + '">' + formatBlank(sentence) + '</p></div>';
      bodyHtml = '<div class="q-options">' + renderOptions(q, s) + '</div>';
    } else if (q.type === 'listen') {
      promptHtml = '<div class="q-prompt"><div class="q-listen-box"><div class="listen-pulse"><button class="listen-btn" id="replayBtn" type="button" aria-label="播放单词发音">' + icon('volume') + '</button></div>' +
        '<div><p class="ql-title">听发音，选出你听到的单词</p><p class="ql-sub">没听清？可以再播几遍，听到为止。</p></div></div></div>';
      bodyHtml = '<div class="q-options">' + renderOptions(q, s) + '</div>';
    } else if (q.type === 'spell') {
      const inputCls = s.answered ? (s.correct ? ' correct' : ' wrong') : '';
      const val = s.answered ? (s.selected || '') : (s.inputValue || '');
      promptHtml = '<div class="q-prompt"><span class="q-instruction">看释义，拼出对应的 ' + L.name + ' 单词</span><h2 class="q-meaning-big ' + cls + '">' + esc(q.meaning) + '</h2></div>';
      bodyHtml = '<div class="spell-zone"><div class="spell-input-row">' +
        '<input class="spell-input' + inputCls + '" id="spellInput" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="在这里输入单词…" value="' + esc(val) + '"' + (s.answered ? ' disabled' : '') + ' aria-label="输入拼写答案">' +
        '<button class="btn btn-primary spell-submit" id="spellSubmit" type="button"' + (s.answered ? ' disabled' : '') + '>' + (s.answered ? '已提交' : '检查拼写') + '</button>' +
        '</div><div class="spell-letters" id="spellLetters">' + renderSpellBoxes(q.answer || q.word, s.hintShown) +
        '<span class="sl-hint-text">' + (s.answered ? '' : '首字母已为你点亮') + '</span></div></div>';
    }

    const hintHidden = s.answered ? '' :
      '<div class="q-hint hidden" id="qHint"><span class="qh-ico">' + icon('spark') + '</span><span id="qHintText"></span></div>';

    return metaHtml + promptHtml + bodyHtml + hintHidden + (s.answered ? renderFeedback(q, s) : '');
  }

  function formatBlank(text) {
    return esc(text || '').replace(/_{3,}/g, '<span class="blank-word">_____</span>');
  }

  function renderOptions(q, s) {
    const opts = q.options || [];
    return opts.map(function (opt, i) {
      const isAnswer = opt === q.answer;
      const selected = s.selected === opt;
      let cls = '';
      let mark = '';
      if (s.answered) {
        if (isAnswer) { cls = ' correct'; mark = icon('check'); }
        else if (selected) { cls = ' wrong'; mark = icon('x'); }
        else { cls = ' dim'; }
      }
      const textCls = q.type === 'meaning' ? '' : ' latin';
      return '<button class="option-btn' + cls + '" type="button" data-option="' + esc(opt) + '"' + (s.answered ? ' disabled' : '') + '>' +
        '<span class="option-key">' + (i < 4 ? 'ABCD'[i] : String(i + 1)) + '</span>' +
        '<span class="option-text' + textCls + '">' + esc(opt) + '</span>' +
        '<span class="option-mark">' + mark + '</span></button>';
    }).join('');
  }

  function renderSpellBoxes(answer, hintShown) {
    const chars = Array.from(String(answer || ''));
    let revealed = 0;
    const maxReveal = hintShown ? 2 : 1;
    return chars.map(function (ch) {
      if (/\s/.test(ch)) return '<span class="sl-box space"></span>';
      const isSep = ch === '-' || ch === "'" || ch === '’';
      if (isSep) return '<span class="sl-box revealed">' + esc(ch) + '</span>';
      let show = false;
      if (revealed < maxReveal) { show = true; revealed += 1; }
      return '<span class="sl-box' + (show ? ' revealed' : '') + '">' + esc(ch) + '</span>';
    }).join('');
  }

  function feedbackTitle(correct, s) {
    if (correct) return CORRECT_TITLES[(s.index + s.combo) % CORRECT_TITLES.length];
    return WRONG_TITLES[s.index % WRONG_TITLES.length];
  }

  function renderFeedback(q, s) {
    const correct = !!s.correct;
    const cls = wordLangClass(s.lang);
    return '<div class="q-feedback ' + (correct ? 'correct' : 'wrong') + '" id="qFeedback">' +
      '<div class="qf-head"><span class="qf-status">' + icon(correct ? 'check' : 'x') + '</span>' +
      '<h3 class="qf-title">' + feedbackTitle(correct, s) + '</h3>' +
      (correct ? '<span class="qf-xp">+' + (s.lastXp || 0) + ' XP</span>' : '') +
      (correct && s.boosted ? '<span class="qf-boost">' + icon('bolt') + ' 双倍</span>' : '') +
      (correct && s.combo >= 2 ? '<span class="qf-combo">连击 ×' + s.combo + '</span>' : '') +
      '</div>' +
      '<div class="qf-word-box">' +
      '<div class="qfw-top"><span class="qfw-word ' + cls + '">' + esc(q.word) + '</span>' +
      '<span class="qfw-phon">' + esc(q.pos || '') + ' ' + esc(q.phonetic || '') + '</span>' +
      '<button class="qfw-speak" type="button" data-speak="' + esc(q.word) + '" data-lang="' + s.lang + '" aria-label="朗读单词">' + icon('volume') + '</button></div>' +
      '<p class="qfw-mean">' + esc(q.meaning) + '</p>' +
      (q.example ? '<p class="qfw-ex">' + esc(q.example) + '</p>' : '') +
      (q.exampleZh ? '<p class="qfw-exZh">' + esc(q.exampleZh) + '</p>' : '') +
      (q.tip ? '<div class="qfw-tip">' + icon('spark') + '<span><b>小光记忆法：</b>' + esc(q.tip) + '</span></div>' : '') +
      '</div>' +
      (!correct && q.type === 'spell' ? '<p class="qf-note">' + icon('edit') + '<span>正确拼写：<b>' + esc(q.answer || q.word) + '</b>（你写的是：' + esc(s.selected || '（空）') + '）</span></p>' : '') +
      (s.wrongRemoved ? '<p class="qf-note">' + icon('check') + '<span>这道错题已经从错题本移出，又搞定一个！</span></p>' : '') +
      (s.legend ? '<p class="qf-note">' + icon('heart') + '<span>' + (s.hearts > 0 ? '传奇模式红心还剩 ' + s.hearts + ' 颗' : '红心用完了，本轮挑战结束。') + '</span></p>' : '') +
      (!correct && s.mode === 'wrong' ? '<p class="qf-note">' + icon('refresh') + '<span>没关系，它还会留在错题本里，等你再来一次。</span></p>' : '') +
      '<div class="q-next-row">' +
      (!correct && s.mode !== 'wrong' ? '<span class="q-skip-note">' + (s.mode === 'timed' ? '倒计时还在继续，答完会自动进入下一题' : '已自动收进错题本，之后可以回炉重练') + '</span>' : '') +
      '<button class="btn btn-primary q-next-btn" id="nextBtn" type="button">' + ((s.legend && s.hearts <= 0) ? '查看结果' : (s.index + 1 >= s.questions.length ? '查看成绩' : '下一题')) + ' ' + icon('arrow-right') + '</button>' +
      '</div></div>';
  }

  function getHintText(q, s) {
    if (q.type === 'meaning') {
      return '例句：' + (q.example || '这个词今天第一次和你见面，凭直觉选一个吧。');
    }
    if (q.type === 'reverse') {
      const first = Array.from(String(q.word || ''))[0] || '';
      const blanked = blankOut(q.example, q.word);
      return '首字母是「' + first + '」' + (blanked ? ' · 例句：' + blanked : '') + (q.exampleZh ? '（' + q.exampleZh + '）' : '');
    }
    if (q.type === 'cloze') {
      return q.exampleZh ? '句意：' + q.exampleZh : '联系上下文，想想哪个词最适合放进空格里。';
    }
    if (q.type === 'listen') {
      return '它的意思是：' + q.meaning + '。再听一遍，看看哪个读音最像？';
    }
    return q.exampleZh ? '例句翻译：' + q.exampleZh : '首字母已经亮起，数一数还差几个字符。';
  }

  function bindPracticeEvents(q, s) {
    const closeBtn = $('#practiceClose');
    if (closeBtn) closeBtn.addEventListener('click', closePractice);

    const hintBtn = $('#hintBtn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        if (s.hintShown) return;
        s.hintShown = true;
        const hint = $('#qHint');
        const hintText = $('#qHintText');
        if (hintText) hintText.textContent = getHintText(q, s);
        if (hint) hint.classList.remove('hidden');
        hintBtn.disabled = true;
        hintBtn.innerHTML = icon('spark') + ' 提示已显示';
        if (q.type === 'spell') {
          const letters = $('#spellLetters');
          if (letters) {
            letters.innerHTML = renderSpellBoxes(q.answer || q.word, true) + '<span class="sl-hint-text">前两个字符已亮起</span>';
          }
        }
      });
    }

    $$('.option-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (s.answered) return;
        answerQuestion(btn.getAttribute('data-option'));
      });
    });

    const spellInput = $('#spellInput');
    if (spellInput) {
      spellInput.addEventListener('input', function () { s.inputValue = spellInput.value; });
      spellInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          submitSpellAnswer();
        }
      });
    }
    const spellSubmit = $('#spellSubmit');
    if (spellSubmit) spellSubmit.addEventListener('click', submitSpellAnswer);

    const replayBtn = $('#replayBtn');
    if (replayBtn) replayBtn.addEventListener('click', function () { speak(q.word, s.lang); });

    const nextBtn = $('#nextBtn');
    if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
  }

  function submitSpellAnswer() {
    const s = state.session;
    if (!s || s.answered || s.finished) return;
    const input = $('#spellInput');
    const value = input ? input.value : (s.inputValue || '');
    s.inputValue = value;
    if (!value.trim()) {
      toast('先写下你的答案，再检查吧。', 'warn');
      if (input) { try { input.focus(); } catch (e) { /* ignore */ } }
      return;
    }
    answerQuestion(value.trim());
  }

  function answerQuestion(rawValue) {
    const s = state.session;
    if (!s || s.answered || s.finished) return;
    const q = s.questions[s.index];
    const user = state.user;
    if (!q || !user) return;

    const correct = q.type === 'spell'
      ? normalizeSpell(rawValue) === normalizeSpell(q.answer || q.word)
      : rawValue === q.answer;
    ensureDaily(user);
    s.answered = true;
    s.correct = correct;
    s.selected = rawValue;
    s.inputValue = rawValue;
    s.lastXp = 0;
    s.boosted = false;

    if (correct) {
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      const bonus = (q.type === 'spell' || q.type === 'listen') ? 2 : 0;
      let earned = 10 + Math.min(Math.max(s.combo - 1, 0), 5) * 2 + bonus;
      if (user.boost && user.boost.left > 0) {
        user.boost.left -= 1;
        s.boosted = true;
        earned *= 2;
      }
      s.lastXp = earned;
      s.xp += s.lastXp;
      s.timedCorrect = (s.timedCorrect || 0) + 1;
      bumpQuest(user, 'correct', 1);
      if (q.type === 'spell' || q.type === 'listen') bumpQuest(user, 'special', 1);
    } else {
      s.combo = 0;
      if (s.legend) s.hearts = Math.max(0, (s.hearts || 0) - 1);
    }

    const today = user.today;
    today.answered = (today.answered || 0) + 1;
    user.totalAnswered = (user.totalAnswered || 0) + 1;
    touchStreak(user);

    if (correct) {
      today.correct = (today.correct || 0) + 1;
      user.totalCorrect = (user.totalCorrect || 0) + 1;
      user.xp = (user.xp || 0) + s.lastXp;
      today.xp = (today.xp || 0) + s.lastXp;
    }
    const wkey = q.lang + ':' + String(q.word || '').toLowerCase();
    if (today.words.indexOf(wkey) === -1) today.words.push(wkey);
    const h = ensureHistoryDay(user);
    h.answered += 1;
    if (correct) { h.correct += 1; h.xp += s.lastXp; }
    h.words = today.words.length;
    h.goalMet = todayCountForLang(user, user.language) >= (user.goal || 20);

    let masteryBefore = null;
    let masteryAfter = null;
    if (q.sourceWordId && LEXICON[q.lang]) {
      const exists = LEXICON[q.lang].words.some(function (w) { return w.id === q.sourceWordId; });
      if (exists) {
        const lp = ensureLangProgress(user, q.lang);
        const old = lp[q.sourceWordId] || { mastery: 0, correct: 0, wrong: 0, lastSeen: 0 };
        masteryBefore = old.mastery || 0;
        const next = Object.assign({}, old, {
          correct: (old.correct || 0) + (correct ? 1 : 0),
          wrong: (old.wrong || 0) + (correct ? 0 : 1),
          lastSeen: Date.now()
        });
        next.mastery = correct ? Math.min(4, masteryBefore + 1 + (q.type === 'spell' ? 1 : 0)) : Math.max(0, masteryBefore - 1);
        masteryAfter = next.mastery;
        lp[q.sourceWordId] = next;
      }
    }

    s.wrongRemoved = false;
    if (!correct) {
      const key = wrongKey(q);
      const existing = user.wrong.find(function (w) { return wrongKey(w) === key; });
      const clean = stripQuestion(q);
      if (existing) {
        Object.assign(existing, clean, { wrongCount: (existing.wrongCount || 1) + 1, addedAt: Date.now() });
      } else {
        user.wrong.unshift(Object.assign(clean, { wrongCount: 1, addedAt: Date.now() }));
      }
    } else if (s.mode === 'wrong') {
      const before = user.wrong.length;
      const key = wrongKey(q);
      user.wrong = user.wrong.filter(function (w) { return wrongKey(w) !== key; });
      if (user.wrong.length < before) {
        s.wrongRemoved = true;
        user.stats.wrongCleared = (user.stats.wrongCleared || 0) + 1;
      }
    }

    s.answers.push({
      qid: q.id, type: q.type, word: q.word, meaning: q.meaning, correct: correct,
      xp: s.lastXp, selected: rawValue, masteryBefore: masteryBefore, masteryAfter: masteryAfter,
      wrongRemoved: s.wrongRemoved
    });
    saveProfiles();

    if (correct) {
      playSound('correct');
      burstConfetti(s.combo >= 3 ? 28 : 14);
    } else {
      playSound('wrong');
    }
    renderPractice();
    const feedbackEl = $('#qFeedback');
    if (feedbackEl) feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (correct && q.type !== 'listen') {
      setTimeout(function () { speak(q.word, s.lang); }, 320);
    }
    if (s.mode === 'timed') {
      const idx = s.index;
      setTimeout(function () {
        if (state.session !== s || s.finished) return;
        if (s.index !== idx || !s.answered) return;
        nextQuestion();
      }, correct ? 780 : 1150);
    }
  }

  function stripQuestion(q) {
    const copy = {};
    Object.keys(q || {}).forEach(function (k) { if (k !== 'wrongCount' && k !== 'addedAt') copy[k] = q[k]; });
    return copy;
  }

  function wrongKey(q) {
    return (q.lang || '') + '::' + (q.type || '') + '::' + String(q.word || '').toLowerCase();
  }

  function nextQuestion() {
    const s = state.session;
    if (!s || !s.answered || s.finished) return;
    if (s.legend && s.hearts <= 0) { finishSession(); return; }
    if (s.index + 1 >= s.questions.length) { finishSession(); return; }
    s.index += 1;
    s.answered = false;
    s.selected = null;
    s.correct = null;
    s.hintShown = false;
    s.inputValue = '';
    s.lastXp = 0;
    s.wrongRemoved = false;
    renderPractice();
    $('#practiceScreen').scrollTop = 0;
    window.scrollTo(0, 0);
    const q = s.questions[s.index];
    if (q && q.type === 'listen') {
      const idx = s.index;
      setTimeout(function () {
        if (state.session === s && s.index === idx && !s.answered) speak(q.word, s.lang);
      }, 300);
    }
  }

  function finalizeSession(s) {
    if (!s || s.finalized) return;
    s.finalized = true;
    const user = state.user;
    if (!user) return;
    if (!s.answers.length && s.mode !== 'timed') return;
    user.totalSessions = (user.totalSessions || 0) + 1;
    user.maxCombo = Math.max(user.maxCombo || 0, s.maxCombo || 0);
    const allAnswered = s.answers.length === s.questions.length;
    if (allAnswered && s.mode !== 'timed' && s.answers.every(function (a) { return a.correct; })) {
      user.perfectSessions = (user.perfectSessions || 0) + 1;
    }
    if (allAnswered || ((s.mode === 'timed' || s.mode === 'legend') && s.answers.length > 0)) bumpQuest(user, 'finish', 1);
    if (s.mode === 'pack' && s.packId) {
      const pack = user.packs.find(function (p) { return p.id === s.packId; });
      if (pack) {
        const c = s.answers.filter(function (a) { return a.correct; }).length;
        pack.attempts = (pack.attempts || 0) + 1;
        pack.correctTotal = (pack.correctTotal || 0) + c;
        pack.answeredTotal = (pack.answeredTotal || 0) + s.answers.length;
        pack.bestAccuracy = Math.max(pack.bestAccuracy || 0, c / s.answers.length);
        pack.lastPracticed = Date.now();
      }
    }
    if (s.mode === 'path' && s.pathInfo) {
      const info = s.pathInfo;
      const path = ensurePath(user, s.lang);
      const node = getPathNodeDef(info.nodeId);
      s.pathResult = { completed: false, stars: 0, best: 0, chestReady: false, nextName: null, firstClear: false };
      if (allAnswered && node) {
        const c = s.answers.filter(function (a) { return a.correct; }).length;
        const acc = c / s.answers.length;
        const earned = acc >= 0.83 ? 3 : acc >= 0.5 ? 2 : 1;
        const prev = path.nodes[info.nodeId] || { stars: 0, best: 0, attempts: 0, completedAt: null };
        const prevStars = Number(prev.stars) || 0;
        const best = Math.max(prevStars, earned);
        path.nodes[info.nodeId] = Object.assign({}, prev, {
          stars: best, best: best, attempts: (prev.attempts || 0) + 1, lastAt: Date.now(),
          completedAt: prev.completedAt || Date.now()
        });
        const nextDef = PATH_NODES[node.order + 1] || null;
        const chest = getUnitChestState(user, s.lang, node.topic);
        s.pathResult = {
          completed: true, stars: earned, best: best, firstClear: prevStars < 1, improved: best > prevStars,
          chestReady: chest.canClaim,
          nextName: nextDef ? (nextDef.unit.short + ' · 第 ' + (nextDef.nodeIndex + 1) + ' 关 ' + nextDef.name) : null
        };
      }
    }
    if (s.mode === 'legend' && s.legendInfo) {
      const info = s.legendInfo;
      const path = ensurePath(user, s.lang);
      const cleared = allAnswered && (s.hearts || 0) > 0;
      const prev = path.legend[info.nodeId] || { cleared: false, times: 0, clearedAt: null };
      let firstClear = false;
      if (cleared) {
        firstClear = !prev.cleared;
        path.legend[info.nodeId] = { cleared: true, times: (prev.times || 0) + 1, clearedAt: prev.clearedAt || Date.now() };
        user.stats.legendCleared = (user.stats.legendCleared || 0) + 1;
        if (firstClear) grantReward(user, LEGEND_REWARD.xp, LEGEND_REWARD.gems);
      }
      s.legendResult = { cleared: cleared, firstClear: firstClear, hearts: Math.max(0, s.hearts || 0), reward: firstClear ? LEGEND_REWARD : null };
    }
    if (s.mode === 'timed') {
      const score = s.timedCorrect || 0;
      const prevBest = Number(user.stats.timedBest) || 0;
      if (s.timedExpired || s.answers.length >= s.questions.length) {
        const best = Math.max(prevBest, score);
        user.stats.timedBest = best;
        user.stats.timedPlays = (user.stats.timedPlays || 0) + 1;
        s.timedResult = { score: score, best: best, prevBest: prevBest, isRecord: score > prevBest && score > 0 };
      } else {
        s.timedResult = { score: score, best: prevBest, prevBest: prevBest, isRecord: false, partial: true };
      }
    }
    saveProfiles();
  }

  function finishSession() {
    const s = state.session;
    if (!s || s.finished) return;
    stopTimedTimer(s);
    finalizeSession(s);
    s.finished = true;
    playSound('complete');
    renderResult();
    $('#practiceScreen').scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function closePractice() {
    const s = state.session;
    if (!s) { exitPractice('home'); return; }
    const back = s.returnView || 'home';
    const hadAnswers = s.answers.length > 0 && !s.finished;
    stopTimedTimer(s);
    if (!s.finished && s.answers.length > 0) finalizeSession(s);
    exitPractice(back);
    if (hadAnswers) toast('已结束本轮练习，答过的词都算数。', 'ok');
  }

  function exitPractice(view) {
    stopTimedTimer(state.session);
    state.session = null;
    $('#practiceScreen').classList.add('hidden');
    document.body.classList.remove('practice-open');
    if (view && VIEW_NAMES[view]) state.view = view;
    renderApp();
    window.scrollTo(0, 0);
  }

  function masteryGainTag(a, mode) {
    if (!a.correct) return mode === 'wrong' ? { text: '留在错题本', cls: 'wrong' } : { text: '已进错题本', cls: 'wrong' };
    if (a.wrongRemoved) return { text: '移出错题本', cls: 'up' };
    if (a.masteryAfter !== null && a.masteryAfter > a.masteryBefore) {
      if (a.masteryAfter >= 3 && a.masteryBefore < 3) return { text: '已掌握', cls: 'up' };
      return { text: '熟练 +' + (a.masteryAfter - a.masteryBefore), cls: 'up' };
    }
    return { text: '答对啦', cls: '' };
  }

  function renderResult() {
    const s = state.session;
    if (!s) return;
    const user = state.user;
    const lang = s.lang;
    const isTimed = s.mode === 'timed';
    const isLegend = s.mode === 'legend';
    const total = s.questions.length;
    const answered = s.answers.length;
    const correctCount = s.answers.filter(function (a) { return a.correct; }).length;
    const acc = answered ? Math.round(correctCount / answered * 100) : 0;
    const ringR = 52;
    const circ = 2 * Math.PI * ringR;
    const offset = circ * (1 - acc / 100);
    const pr = s.pathResult || null;
    const pathDone = s.mode === 'path' && pr && pr.completed;
    const timedRes = s.timedResult || null;
    const legendRes = s.legendResult || null;
    ensureDaily(user);
    const cls = wordLangClass(lang);
    const wrongCount = s.answers.filter(function (a) { return !a.correct; }).length;
    const remainingWrong = getWrongForLang(lang).length;
    const todayCount = todayCountForLang(user, lang);

    const rows = s.answers.map(function (a) {
      const tag = masteryGainTag(a, s.mode);
      return '<div class="result-row">' +
        '<span class="rr-ico ' + (a.correct ? 'ok' : 'no') + '">' + icon(a.correct ? 'check' : 'x') + '</span>' +
        '<span class="rr-word ' + cls + '">' + esc(a.word) + '</span>' +
        '<span class="rr-mean">' + esc(a.meaning) + '</span>' +
        '<span class="rr-tag ' + tag.cls + '">' + tag.text + '</span>' +
        '</div>';
    }).join('');

    let title = acc === 100 ? '全对！今天的你有点耀眼。'
      : acc >= 80 ? '太稳了，这组词被你拿下了！'
      : acc >= 50 ? '不错不错，记忆正在长出来。'
      : '别急，混个脸熟也是进步。';
    if (pathDone) {
      title = !pr.firstClear ? '复习完成，记忆又深了一点。'
        : pr.stars === 3 ? '三星通关！这一关被你拿下了。'
        : pr.stars === 2 ? '通关成功，离三星只差一点点！'
        : '通关成功，再熟悉一下会更稳。';
    }
    let sub = '本轮共 ' + total + ' 题，答对 ' + correctCount + ' 题' + (answered < total ? '（提前结束，已作答 ' + answered + ' 题）' : '') + '。';
    let extra = '';
    let actions;
    let closeAction = s.mode === 'path' ? 'path' : 'home';
    let closeLabel = s.mode === 'path' ? '关闭并回到闯关地图' : '关闭并回到今日';
    let eyebrow = s.mode === 'path' ? icon('flag') + ' LEVEL COMPLETE' : icon('spark') + ' SESSION COMPLETE';
    let tile1Val = '+' + (s.xp || 0);
    let tile1Label = '获得 XP';
    let tile2Val = '×' + (s.maxCombo || 0);
    let tile2Label = '最高连击';
    let tile3Val = todayCount + '/' + (user.goal || 20);
    let tile3Label = '今日已拾';
    let confettiCount = pathDone ? (pr.stars === 3 ? 95 : 50) : (acc >= 60 ? (acc === 100 ? 110 : 80) : 0);

    if (isTimed) {
      const score = timedRes ? timedRes.score : correctCount;
      const best = timedRes ? timedRes.best : Math.max(Number(user.stats.timedBest) || 0, score);
      title = score >= 18 ? '闪电手！60 秒答对 ' + score + ' 题！'
        : score >= 10 ? '漂亮，60 秒拿下 ' + score + ' 题！'
        : score >= 5 ? '手感在升温，60 秒答对 ' + score + ' 题。'
        : '热身完成，下一局一定更快！';
      sub = '60 秒挑战结束：答对 ' + correctCount + ' 题，答错 ' + wrongCount + ' 题，最高连击 ×' + (s.maxCombo || 0) + '。';
      eyebrow = icon('stopwatch') + ' TIMED CHALLENGE';
      tile1Val = '+' + (s.xp || 0); tile1Label = '获得 XP';
      tile2Val = String(score); tile2Label = '答对题数';
      tile3Val = String(best); tile3Label = '最佳纪录';
      extra = (score > 0 && timedRes && timedRes.isRecord ? '新纪录！最佳成绩刷新为 ' + best + ' 题。' : '最佳纪录 ' + best + ' 题，再开一局试试超过它。') +
        (wrongCount ? ' 本轮答错的 ' + wrongCount + ' 道题已收进错题本。' : ' 全部答对，手速和记忆都在线！');
      actions = '<button class="btn btn-primary" type="button" data-result="again">' + icon('stopwatch') + ' 再挑战一次</button>' +
        '<button class="btn btn-ghost" type="button" data-result="home">回到今日</button>' +
        '<button class="btn btn-ghost" type="button" data-result="practice">更多练习</button>';
      closeAction = 'home'; closeLabel = '关闭并回到今日';
      confettiCount = score >= 12 ? 95 : score >= 6 ? 55 : 0;
    } else if (isLegend) {
      const cleared = !!(legendRes && legendRes.cleared);
      const heartsLeft = legendRes ? legendRes.hearts : Math.max(0, s.hearts || 0);
      title = cleared ? (legendRes.firstClear ? '传奇通关！无提示 3 颗心全部守住。' : '传奇挑战再次通关，稳！') : '红心用完了，但你已经记住它们了。';
      sub = '传奇模式：无提示、3 颗红心，答错扣一颗心。本轮答对 ' + correctCount + ' 题，剩余红心 ' + heartsLeft + ' 颗。';
      eyebrow = icon('crown') + ' LEGEND CHALLENGE';
      tile2Val = String(heartsLeft); tile2Label = '剩余红心';
      extra = cleared
        ? (legendRes.firstClear ? '首次通关奖励已到账：+' + LEGEND_REWARD.gems + ' 宝石 · +' + LEGEND_REWARD.xp + ' XP。' : '再次通关传奇挑战，记忆越来越牢了。') + (wrongCount ? ' 本轮答错的 ' + wrongCount + ' 道题已收进错题本。' : ' 全程零失误，太强了！')
        : '最后一颗红心用完了。本轮答错的 ' + wrongCount + ' 道题已收进错题本，回炉后再来挑战吧。';
      actions = '<button class="btn btn-primary" type="button" data-result="again">' + icon('refresh') + ' 再战传奇</button>' +
        '<button class="btn btn-ghost" type="button" data-result="path">' + icon('flag') + ' 回到闯关地图</button>' +
        '<button class="btn btn-ghost" type="button" data-result="home">回到今日</button>';
      closeAction = 'path'; closeLabel = '关闭并回到闯关地图';
      confettiCount = cleared ? 95 : 0;
    } else if (pathDone) {
      const starsTxt = '★'.repeat(pr.stars) + '☆'.repeat(3 - pr.stars);
      extra = '本关获得 ' + starsTxt + '（最佳 ' + pr.best + ' 星，满分 3 星）';
      if (pr.firstClear && pr.nextName) extra += '，下一关「' + pr.nextName + '」已解锁';
      else if (!pr.nextName) extra += '，全部关卡都通关啦，太厉害了';
      extra += '。';
      if (pr.chestReady) extra += ' 本单元宝箱已可领取，去闯关地图抱走它吧！';
      else if (wrongCount > 0) extra += ' 本轮答错的 ' + wrongCount + ' 道题已收进错题本。';
    } else if (s.mode === 'wrong') {
      extra = remainingWrong === 0 ? '错题本已经清空啦，漂亮！' : '错题本还剩 ' + remainingWrong + ' 道，随时可以再回炉一次。';
    } else if (wrongCount > 0) {
      extra = '本轮答错的 ' + wrongCount + ' 道题已自动收进错题本，之后记得回炉重练。';
    } else if (todayCount >= (user.goal || 20)) {
      extra = '今日目标已达成！你今天已经拾起了 ' + todayCount + ' 个词。';
    } else {
      extra = '今日已拾 ' + todayCount + '/' + (user.goal || 20) + ' 个词，再练一组就离目标更近啦。';
    }

    const canAgain = !(s.mode === 'wrong' && remainingWrong === 0);
    if (!actions) {
      if (s.mode === 'path') {
        actions = '<button class="btn btn-primary" type="button" data-result="again">' + icon('refresh') + ' 再刷一次</button>' +
          '<button class="btn btn-ghost" type="button" data-result="path">' + icon('flag') + ' 回到闯关地图</button>' +
          '<button class="btn btn-ghost" type="button" data-result="home">回到今日</button>';
      } else if (canAgain) {
        actions = '<button class="btn btn-primary" type="button" data-result="again">' + icon('refresh') + ' 再来一组</button>' +
          '<button class="btn btn-ghost" type="button" data-result="home">回到今日</button>' +
          '<button class="btn btn-ghost" type="button" data-result="bank">去题库看看</button>';
      } else {
        actions = '<button class="btn btn-primary" type="button" data-result="home">回到今日</button>' +
          '<button class="btn btn-ghost" type="button" data-result="bank">去题库看看</button>';
      }
    }

    $('#practiceInner').innerHTML =
      '<div class="result-wrap"><div class="result-card">' +
      '<div class="result-top"><span class="result-top-label">' + esc(s.title).toUpperCase() + ' · COMPLETE</span><button class="result-close" type="button" data-result="' + closeAction + '" aria-label="' + closeLabel + '">' + icon('x') + '</button></div>' +
      '<span class="result-eyebrow">' + eyebrow + '</span>' +
      '<h2 class="result-title">' + title + '</h2>' +
      '<p class="result-sub">' + sub + '</p>' +
      '<div class="result-ring-row">' +
      '<div class="result-ring"><svg viewBox="0 0 126 126"><circle class="rr-bg" cx="63" cy="63" r="' + ringR + '"></circle><circle class="rr-progress" cx="63" cy="63" r="' + ringR + '" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle></svg>' +
      '<div class="result-ring-center"><strong>' + acc + '%</strong><span>本轮正确率</span></div></div>' +
      '<div class="result-tiles">' +
      '<div class="result-tile hl"><strong>' + tile1Val + '</strong><small>' + tile1Label + '</small></div>' +
      '<div class="result-tile"><strong>' + tile2Val + '</strong><small>' + tile2Label + '</small></div>' +
      '<div class="result-tile"><strong>' + tile3Val + '</strong><small>' + tile3Label + '</small></div>' +
      '</div></div>' +
      '<div class="result-list">' + (rows || '<div class="result-row"><span class="rr-mean">这一轮没有作答记录。</span></div>') + '</div>' +
      '<div class="result-actions">' + actions + '</div>' +
      '<p class="result-extra">' + extra + '</p>' +
      '</div></div>';

    $$('#practiceInner [data-result]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const action = btn.getAttribute('data-result');
        if (action === 'again') {
          const mode = s.mode;
          const packId = s.packId;
          const nodeId = s.pathInfo ? s.pathInfo.nodeId : (s.legendInfo ? s.legendInfo.nodeId : null);
          const ok = startSession(mode, { packId: packId, nodeId: nodeId });
          if (!ok) exitPractice((s.mode === 'path' || s.mode === 'legend') ? 'path' : 'home');
        } else if (action === 'home') {
          exitPractice('home');
        } else if (action === 'bank') {
          exitPractice('bank');
        } else if (action === 'path') {
          exitPractice('path');
        } else if (action === 'practice') {
          exitPractice('practice');
        }
      });
    });

    if (confettiCount) setTimeout(function () { burstConfetti(confettiCount); }, 160);
  }

  /* =====================================================
     11. 题库与出题工坊
     ===================================================== */
  const LOADING_MSGS = {
    ai: ['小光正在翻词典，挑一些好词…', '正在给干扰项「使坏」…', '正在检查每道题是否只有一个正确答案…', '快好了，正在排版你的新题集…'],
    local: ['小光正在词库里翻翻找找…', '正在把主题相关的词排到最前面…', '正在为你准备干扰项…', '马上就好，题集正在装订…']
  };

  function hasAiConfig() {
    const ai = state.user && state.user.settings && state.user.settings.ai;
    return !!(ai && ai.apiKey && ai.baseUrl && ai.model);
  }

  function topicDisplayName(st) {
    const custom = (st.customTopic || '').trim();
    if (custom) return custom;
    if (st.topic === 'all') return '综合';
    return TOPIC_NAMES[st.topic] || '综合';
  }

  function generateLabel() {
    const st = state.studio;
    return st.engine === 'ai' ? '让 AI 出 ' + st.count + ' 道题' : '灵感组题 · ' + st.count + ' 道';
  }

  function studioNoteText() {
    const st = state.studio;
    if (st.engine === 'ai') {
      return hasAiConfig()
        ? '用你配置的模型生成，先预览再入库，不满意可以换一组。'
        : '需要先配置 AI 接口 Key；也可以切到「灵感组题」免 Key 立刻出题。';
    }
    return '从内置精选词库智能组题，不用联网、不用 Key，点一下就有。';
  }

  function renderStudioSide() {
    const st = state.studio;
    const ai = (state.user.settings && state.user.settings.ai) || {};
    const has = hasAiConfig();
    const preset = AI_PRESETS[ai.provider] || AI_PRESETS.custom;
    const isAi = st.engine === 'ai';
    const statusText = isAi ? (has ? '已连接 · ' + preset.name : 'AI 接口尚未配置') : '灵感组题 · 免 Key 可用';
    const desc = isAi
      ? (has ? '出题时会从你的浏览器直接请求所填接口，Key 只保存在本机。' : '配置任意 OpenAI 兼容接口，就能让 AI 现场出题；不想填 Key 也可以直接用灵感组题。')
      : '从内置精选题库里按主题、难度和题型挑选组合，稳定又快速。';
    const modelTitle = isAi ? (has ? preset.name + ' · ' + ai.model : '还没有配置模型') : '词光精选词库 · 6 种语言';
    const modelSub = isAi ? (ai.baseUrl || '点击下方按钮填写接口地址与 Key') : '每组题都会优先挑选当前主题与难度的词';
    return '<span class="ss-label">ENGINE STATUS</span>' +
      '<div class="ss-status"><span class="ss-dot' + ((isAi && has) || !isAi ? ' on' : '') + '"></span>' + statusText + '</div>' +
      '<p class="ss-desc">' + desc + '</p>' +
      '<div class="ss-ai-card"><span class="ss-label">CURRENT MODEL</span><strong>' + esc(modelTitle) + '</strong><small>' + esc(modelSub) + '</small></div>' +
      '<button class="ss-btn" id="studioOpenAi" type="button">' + icon('key') + ' ' + (has ? '修改 AI 配置' : '配置 AI 接口') + '</button>' +
      '<div class="ss-tip">' + icon('spark') + '<span>' + (isAi ? '不同服务商对浏览器直连的支持不同：OpenRouter 通常允许直连，若请求失败可换服务商或改用灵感组题。' : '灵感组题生成的题集同样能存入题库、记录正确率，也能直接开始练习。') + '</span></div>';
  }

  function renderStudioError(err) {
    return '<div class="studio-error" role="alert"><div class="se-text"><strong>' + esc(err.title || '出题没有成功') + '</strong>' + esc(err.message || '') + '</div>' +
      '<div class="se-actions">' +
      (err.canOpenAI ? '<button class="se-btn" type="button" data-open-ai>配置 AI 接口</button>' : '') +
      (err.canUseLocal ? '<button class="se-btn" type="button" data-use-local>改用灵感组题</button>' : '') +
      '<button class="se-btn" type="button" data-dismiss-error>知道了</button>' +
      '</div></div>';
  }

  function previewPromptHtml(q) {
    const L = LANGUAGES[q.lang] || LANGUAGES.en;
    const cls = wordLangClass(q.lang);
    if (q.type === 'meaning') {
      return '<p class="pq-prompt"><span class="pq-word ' + cls + '">' + esc(q.word) + '</span><span class="pq-sub">' + esc(q.phonetic || '') + ' ' + esc(q.pos || '') + ' · 选出正确释义</span></p>';
    }
    if (q.type === 'reverse') {
      return '<p class="pq-prompt">' + esc(q.meaning) + '<span class="pq-sub">选出对应的 ' + L.name + ' 单词</span></p>';
    }
    if (q.type === 'cloze') {
      const sentence = q.prompt || blankOut(q.example, q.word) || q.example || '';
      return '<p class="pq-prompt">' + formatBlank(sentence) + '</p>';
    }
    if (q.type === 'listen') {
      return '<p class="pq-prompt">听发音，选出你听到的单词<span class="pq-sub">播放时会朗读目标单词</span></p>';
    }
    return '<p class="pq-prompt">' + esc(q.meaning) + '<span class="pq-sub">看释义拼写单词，共 ' + Array.from(String(q.answer || q.word)).length + ' 个字符</span></p>';
  }

  function renderPreviewQuestion(q, i) {
    const opts = q.type !== 'spell' && q.options && q.options.length
      ? '<div class="pq-options">' + q.options.map(function (o) {
        return '<span class="pq-opt' + (o === q.answer ? ' correct' : '') + '">' + esc(o) + '</span>';
      }).join('') + '</div>'
      : '';
    return '<div class="pq">' +
      '<div class="pq-head"><span class="pq-num">' + String(i + 1).padStart(2, '0') + '</span>' + typeBadge(q.type) +
      '<span class="pq-ans" title="' + esc(q.answer) + '">答案：' + esc(truncate(q.answer, 22)) + '</span></div>' +
      previewPromptHtml(q) + opts +
      (q.tip ? '<p class="pq-tip">记忆点：' + esc(truncate(q.tip, 58)) + '</p>' : '') +
      '</div>';
  }

  function renderPreview(pv) {
    const diff = (DIFFICULTY_META[pv.difficulty] || DIFFICULTY_META.mid).label;
    return '<section class="preview-panel" id="previewPanel">' +
      '<div class="preview-head"><div>' +
      '<span class="preview-label">' + icon('spark') + ' PREVIEW · 先预览，再入库</span>' +
      '<input class="preview-title-input" id="previewTitle" type="text" maxlength="40" value="' + esc(pv.title) + '" aria-label="题集名称">' +
      '<p class="preview-meta"><span>' + esc(LANGUAGES[pv.lang].name) + '</span><span>' + esc(pv.topicName || '综合') + '</span><span>' + diff + '</span><span>' + pv.questions.length + ' 题</span><span>' + esc(pv.engineLabel || '') + '</span></p>' +
      (pv.note ? '<p class="preview-note">' + icon('spark') + '<span>' + esc(pv.note) + '</span></p>' : '') +
      '</div><span class="preview-status">尚未存入题库</span></div>' +
      '<div class="preview-questions">' + pv.questions.map(renderPreviewQuestion).join('') + '</div>' +
      '<div class="preview-actions">' +
      '<button class="btn btn-primary" type="button" data-preview-action="save">' + icon('bank') + ' 存入题库</button>' +
      '<button class="btn btn-ink" type="button" data-preview-action="save-practice">' + icon('bolt') + ' 存入并开始练习</button>' +
      '<button class="btn btn-ghost" type="button" data-preview-action="regenerate">' + icon('refresh') + ' 换一组</button>' +
      '</div></section>';
  }

  function renderBankTabs() {
    const packs = getLangPacks();
    const aiCount = packs.filter(function (p) { return p.source === 'ai'; }).length;
    const mineCount = packs.length - aiCount;
    const wrongCount = getWrongForLang(state.user.language).length;
    const counts = {
      all: packs.length + (wrongCount > 0 ? 1 : 0),
      ai: aiCount,
      mine: mineCount,
      wrong: wrongCount
    };
    const tabs = [
      { id: 'all', label: '全部' }, { id: 'ai', label: 'AI 生成' },
      { id: 'mine', label: '我的题集' }, { id: 'wrong', label: '错题本' }
    ];
    return tabs.map(function (t) {
      return '<button class="bank-tab' + (state.bank.filter === t.id ? ' active' : '') + '" type="button" data-filter="' + t.id + '">' + t.label + '<em>' + counts[t.id] + '</em></button>';
    }).join('');
  }

  function renderWrongCard(wrongItems) {
    const cleared = (state.user.stats && state.user.stats.wrongCleared) || 0;
    return '<article class="pack-card">' +
      '<div class="pack-cover wrong"><span class="pc-glyph">' + icon('refresh') + '</span><span class="pc-count">' + wrongItems.length + ' 题</span></div>' +
      '<div class="pack-main">' +
      '<div class="pack-top"><h3 class="pack-title">错题本 · 再记一次就记住了</h3><span class="source-badge wrong">自动收集</span></div>' +
      '<p class="pack-meta"><i>' + icon('refresh') + ' 答对即移出</i><i>' + icon('flame') + ' 已消灭 ' + cleared + ' 道</i><i>' + icon('check') + ' 当前语言 ' + wrongItems.length + ' 道</i></p>' +
      '<div class="pack-actions">' +
      '<button class="btn btn-primary" type="button" data-action="wrong-start">' + icon('bolt') + ' 回炉重练</button>' +
      '<button class="btn btn-ghost" type="button" data-action="wrong-preview">预览错题</button>' +
      '<button class="pack-icon-btn danger" type="button" data-action="wrong-clear" title="清空错题本" aria-label="清空错题本">' + icon('trash') + '</button>' +
      '</div></div></article>';
  }

  function renderPackCard(pack) {
    const src = sourceMeta(pack);
    const coverCls = pack.source === 'ai' ? 'ai' : pack.source === 'seed' ? 'seed' : 'local';
    const glyph = pack.source === 'ai' ? icon('spark') : pack.source === 'seed' ? icon('library') : icon('edit');
    const qs = pack.questions || [];
    const acc = pack.answeredTotal ? Math.round((pack.correctTotal || 0) / pack.answeredTotal * 100) : null;
    const diff = (DIFFICULTY_META[pack.difficulty] || DIFFICULTY_META.mid).label;
    const progressText = acc === null ? '还没练过，等你来拆' : '正确率 ' + acc + '% · 练过 ' + (pack.attempts || 0) + ' 次';
    return '<article class="pack-card">' +
      '<div class="pack-cover ' + coverCls + '"><span class="pc-glyph">' + glyph + '</span><span class="pc-count">' + qs.length + ' 题</span></div>' +
      '<div class="pack-main">' +
      '<div class="pack-top"><h3 class="pack-title">' + esc(pack.title) + '</h3><span class="source-badge ' + src.cls + '">' + src.label + '</span></div>' +
      '<p class="pack-meta"><i>' + icon('library') + ' ' + esc(pack.topicName || '综合') + '</i><i>' + icon('target') + ' ' + diff + '</i><i>' + icon('check') + ' ' + progressText + '</i></p>' +
      '<div class="pack-actions">' +
      '<button class="btn btn-primary" type="button" data-action="pack-start" data-id="' + esc(pack.id) + '">' + icon('bolt') + ' 开始练习</button>' +
      '<button class="btn btn-ghost" type="button" data-action="pack-preview" data-id="' + esc(pack.id) + '">预览</button>' +
      '<button class="pack-icon-btn danger" type="button" data-action="pack-delete" data-id="' + esc(pack.id) + '" title="删除题集" aria-label="删除题集">' + icon('trash') + '</button>' +
      '</div></div></article>';
  }

  function emptyStateHtml(kind) {
    const q = state.bank.search.trim();
    if (q) {
      return '<div class="empty-state"><span class="es-ico">' + icon('search') + '</span><h3>没有找到匹配的题集</h3><p>换个关键词试试，或者清空搜索看看全部题集。</p><button class="btn btn-ghost btn-sm" type="button" data-bank-clear-search>清空搜索</button></div>';
    }
    if (kind === 'wrong') {
      return '<div class="empty-state"><span class="es-ico">' + icon('check') + '</span><h3>错题本干干净净</h3><p>目前没有答错的题。去闯几关，答错的题会自动收进来，等你回炉再记一次。</p><button class="btn btn-primary btn-sm" type="button" data-nav="practice">去练一组</button></div>';
    }
    if (kind === 'ai') {
      return '<div class="empty-state"><span class="es-ico">' + icon('spark') + '</span><h3>还没有 AI 生成的题集</h3><p>在上面的出题工坊里选好主题和题型，让 AI 为你出一套专属题，存入题库后会出现在这里。</p><button class="btn btn-primary btn-sm" type="button" data-bank-focus>去出题工坊</button></div>';
    }
    return '<div class="empty-state"><span class="es-ico">' + icon('bank') + '</span><h3>这里还没有题集</h3><p>去出题工坊生成一组题，或者切换其他筛选条件看看。</p><button class="btn btn-primary btn-sm" type="button" data-bank-focus>去出题工坊</button></div>';
  }

  function renderPackList() {
    const lang = state.user.language;
    const filter = state.bank.filter;
    const q = state.bank.search.trim().toLowerCase();
    let packs = getLangPacks();
    if (filter === 'ai') packs = packs.filter(function (p) { return p.source === 'ai'; });
    else if (filter === 'mine') packs = packs.filter(function (p) { return p.source !== 'ai'; });
    else if (filter === 'wrong') packs = [];

    if (q) {
      packs = packs.filter(function (p) {
        const hay = [p.title, p.topicName, p.engine, (p.questions || []).map(function (x) { return x.word; }).join(' ')].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }
    const wrongItems = getWrongForLang(lang).filter(function (w) {
      if (!q) return true;
      return [w.word, w.meaning, (TYPE_META[w.type] && TYPE_META[w.type].label) || ''].join(' ').toLowerCase().indexOf(q) !== -1;
    });

    let html = '';
    if (filter === 'wrong' || filter === 'all') {
      if (wrongItems.length > 0) html += renderWrongCard(wrongItems);
    }
    html += packs.map(renderPackCard).join('');

    if (!html) {
      return emptyStateHtml(filter === 'wrong' ? 'wrong' : filter === 'ai' ? 'ai' : 'all');
    }
    return html;
  }

  function refreshBankList() {
    const tabs = $('#bankTabs');
    const list = $('#packList');
    const summary = $('#bankSummary');
    if (tabs) tabs.innerHTML = renderBankTabs();
    if (summary) summary.innerHTML = '<b>' + getLangPacks().length + '</b> 套' + LANGUAGES[state.user.language].name + '题集';
    if (list) list.innerHTML = renderPackList();
    syncShell();
  }

  function startStudioTicker(engine) {
    stopStudioTicker();
    const msgs = LOADING_MSGS[engine] || LOADING_MSGS.local;
    let i = 0;
    state.studio._ticker = setInterval(function () {
      i = (i + 1) % msgs.length;
      state.studio.loadingMsg = msgs[i];
      const el = $('#studioLoadingText');
      if (el) el.textContent = msgs[i];
    }, 950);
  }

  function stopStudioTicker() {
    if (state.studio._ticker) clearInterval(state.studio._ticker);
    state.studio._ticker = null;
  }

  function cancelStudioLoading() {
    if (state.studio.loading) {
      state.studio.loading = false;
      state.studio.loadingMsg = '';
      state.studio._token += 1;
      stopStudioTicker();
    }
  }

  function syncStudioAll() {
    const st = state.studio;
    $$('.engine-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-engine') === st.engine); });
    const titleEl = $('#studioTitle');
    if (titleEl) titleEl.textContent = st.engine === 'ai' ? '让 AI 为你现出几道好题' : '让小光从词库里组一套好题';
    const labelEl = $('#generateLabel');
    if (labelEl) labelEl.textContent = generateLabel();
    const noteEl = $('#studioNote');
    if (noteEl) noteEl.textContent = studioNoteText();
    const side = $('#studioSide');
    if (side) side.innerHTML = renderStudioSide();
    if (st.error) {
      st.error = null;
      const errEl = $('.studio-error');
      if (errEl) errEl.remove();
    }
  }

  function renderBankPage() {
    syncShell();
    const user = state.user;
    const lang = user.language;
    const L = LANGUAGES[lang];
    const st = state.studio;
    const pv = st.preview;

    const topicChips = TOPICS.map(function (t) {
      const active = !st.customTopic.trim() && st.topic === t.id;
      return '<button class="sf-chip' + (active ? ' active' : '') + '" type="button" data-topic="' + t.id + '">' + (t.id === 'all' ? '综合' : t.name) + '</button>';
    }).join('');

    const diffBtns = Object.keys(DIFFICULTY_META).map(function (k) {
      return '<button class="' + (st.difficulty === k ? 'active' : '') + '" type="button" data-difficulty="' + k + '">' + DIFFICULTY_META[k].label + '</button>';
    }).join('');

    const countBtns = [5, 8, 10].map(function (n) {
      return '<button class="' + (st.count === n ? 'active' : '') + '" type="button" data-count="' + n + '">' + n + ' 题</button>';
    }).join('');

    const typeChips = TYPE_ORDER.map(function (t) {
      const active = st.types.indexOf(t) !== -1;
      return '<button class="sf-chip type-chip' + (active ? ' active' : '') + '" type="button" data-type="' + t + '" aria-pressed="' + (active ? 'true' : 'false') + '"><span class="seal">' + TYPE_META[t].glyph + '</span>' + TYPE_META[t].label + '</button>';
    }).join('');

    const generateBtnHtml = st.loading
      ? '<span class="spinner"></span> 小光正在出题…'
      : icon('spark') + ' <span id="generateLabel">' + generateLabel() + '</span>';

    $('#pageContent').innerHTML =
      '<div class="page-head">' +
      '<div><p class="eyebrow">QUESTION BANK · 你的专属题库</p><h1>题库与 AI 出题工坊</h1>' +
      '<p class="sub">告诉小光你想练什么主题，AI 现场出题；先预览，满意了再存进题库，随时开练。</p></div>' +
      '<div class="head-actions"><button class="btn btn-ghost btn-sm" id="bankAiConfig" type="button">' + icon('key') + ' AI 设置</button></div>' +
      '</div>' +

      '<section class="studio-card" id="studioCard">' +
      '<div class="studio-main">' +
      '<div class="studio-head"><div>' +
      '<span class="studio-eyebrow">' + icon('spark') + ' QUESTION STUDIO</span>' +
      '<h2 class="studio-title" id="studioTitle">' + (st.engine === 'ai' ? '让 AI 为你现出几道好题' : '让小光从词库里组一套好题') + '</h2>' +
      '<p class="studio-desc">选个主题和题型，剩下的交给小光。生成的题目会先给你预览，确认后一键存入题库。</p>' +
      '</div>' +
      '<div class="engine-switch" role="group" aria-label="出题引擎">' +
      '<button class="engine-btn' + (st.engine === 'ai' ? ' active' : '') + '" type="button" data-engine="ai">' + icon('spark') + ' AI 生成</button>' +
      '<button class="engine-btn' + (st.engine === 'local' ? ' active' : '') + '" type="button" data-engine="local">' + icon('bolt') + ' 灵感组题</button>' +
      '</div></div>' +
      '<div class="studio-form">' +
      '<div><div class="sf-label"><span>想练什么主题？</span><small>' + L.name + ' · ' + L.native + '</small></div>' +
      '<div class="sf-chips" id="topicChips">' + topicChips + '</div>' +
      '<input class="sf-input" id="customTopic" type="text" maxlength="30" placeholder="或输入自定义主题，例如：咖啡店点单 / 面试自我介绍" value="' + esc(st.customTopic) + '" aria-label="自定义主题" style="margin-top:8px"></div>' +
      '<div class="sf-row">' +
      '<div class="sf-group"><div class="sf-label"><span>难度</span></div><div class="sf-seg" id="diffSeg">' + diffBtns + '</div></div>' +
      '<div class="sf-group"><div class="sf-label"><span>题量</span></div><div class="sf-seg" id="countSeg">' + countBtns + '</div></div>' +
      '</div>' +
      '<div><div class="sf-label"><span>题型 <small>可多选，至少保留一种</small></span></div><div class="sf-chips" id="typeChips">' + typeChips + '</div></div>' +
      '<div class="studio-cta-row">' +
      '<button class="btn btn-lime" id="generateBtn" type="button"' + (st.loading ? ' disabled' : '') + '>' + generateBtnHtml + '</button>' +
      '<p class="studio-note" id="studioNote">' + studioNoteText() + '</p>' +
      '</div>' +
      '</div></div>' +

      '<aside class="studio-side" id="studioSide">' + renderStudioSide() + '</aside>' +
      (st.loading ? '<div class="studio-loading" id="studioLoading"><span class="spinner"></span><span id="studioLoadingText">' + esc(st.loadingMsg || LOADING_MSGS[st.engine][0]) + '</span></div>' : '') +
      (st.error ? renderStudioError(st.error) : '') +
      '</section>' +

      (pv && !st.loading ? renderPreview(pv) : '') +

      '<section class="bank-section" id="bankListSection">' +
      '<div class="section-title-row"><h2>我的题库</h2><span class="lib-summary" id="bankSummary"><b>' + getLangPacks().length + '</b> 套' + L.name + '题集</span></div>' +
      '<div class="bank-toolbar">' +
      '<div class="bank-tabs" id="bankTabs">' + renderBankTabs() + '</div>' +
      '<div class="bank-tools"><div class="search-box">' + icon('search') + '<input id="bankSearch" type="search" placeholder="搜索题集或单词…" value="' + esc(state.bank.search) + '" aria-label="搜索题库"></div></div>' +
      '</div>' +
      '<div class="pack-list" id="packList">' + renderPackList() + '</div>' +
      '</section>';

    bindBankEvents();
  }

  function bindBankEvents() {
    const card = $('#studioCard');
    if (!card) return;

    const aiBtn = $('#bankAiConfig');
    if (aiBtn) aiBtn.addEventListener('click', openAiSettings);

    // 主题
    const topicChips = $('#topicChips');
    if (topicChips) {
      topicChips.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-topic]');
        if (!btn || state.studio.loading) return;
        state.studio.topic = btn.getAttribute('data-topic');
        state.studio.customTopic = '';
        const customInput = $('#customTopic');
        if (customInput) customInput.value = '';
        syncTopicChips();
      });
    }
    const customInput = $('#customTopic');
    if (customInput) {
      customInput.addEventListener('input', function () {
        if (state.studio.loading) { customInput.value = state.studio.customTopic; return; }
        state.studio.customTopic = customInput.value;
        syncTopicChips();
      });
    }

    function syncTopicChips() {
      const customActive = !!state.studio.customTopic.trim();
      $$('#topicChips [data-topic]').forEach(function (b) {
        b.classList.toggle('active', !customActive && b.getAttribute('data-topic') === state.studio.topic);
      });
    }

    // 难度
    const diffSeg = $('#diffSeg');
    if (diffSeg) {
      diffSeg.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-difficulty]');
        if (!btn || state.studio.loading) return;
        state.studio.difficulty = btn.getAttribute('data-difficulty');
        $$('button', diffSeg).forEach(function (b) { b.classList.toggle('active', b === btn); });
      });
    }

    // 题量
    const countSeg = $('#countSeg');
    if (countSeg) {
      countSeg.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-count]');
        if (!btn || state.studio.loading) return;
        state.studio.count = Number(btn.getAttribute('data-count')) || 8;
        $$('button', countSeg).forEach(function (b) { b.classList.toggle('active', b === btn); });
        const label = $('#generateLabel');
        if (label) label.textContent = generateLabel();
      });
    }

    // 题型
    const typeChips = $('#typeChips');
    if (typeChips) {
      typeChips.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-type]');
        if (!btn || state.studio.loading) return;
        const t = btn.getAttribute('data-type');
        const idx = state.studio.types.indexOf(t);
        if (idx !== -1) {
          if (state.studio.types.length === 1) { toast('至少保留一种题型，不然小光不知道出什么啦。', 'warn'); return; }
          state.studio.types.splice(idx, 1);
        } else {
          state.studio.types.push(t);
          state.studio.types = TYPE_ORDER.filter(function (x) { return state.studio.types.indexOf(x) !== -1; });
        }
        const active = state.studio.types.indexOf(t) !== -1;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    // 引擎切换
    $$('.engine-btn', card).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.studio.loading) return;
        const next = btn.getAttribute('data-engine');
        if (next === state.studio.engine) return;
        state.studio.engine = next;
        syncStudioAll();
      });
    });

    // 侧栏 / 错误提示里的按钮（事件委托，内容会被替换）
    const side = $('#studioSide');
    if (side) {
      side.addEventListener('click', function (e) {
        if (e.target.closest('#studioOpenAi')) openAiSettings();
      });
    }
    card.addEventListener('click', function (e) {
      if (e.target.closest('[data-open-ai]')) { openAiSettings(); return; }
      if (e.target.closest('[data-use-local]')) {
        if (state.studio.loading) return;
        state.studio.engine = 'local';
        state.studio.error = null;
        syncStudioAll();
        handleGenerate();
        return;
      }
      if (e.target.closest('[data-dismiss-error]')) {
        state.studio.error = null;
        const errEl = $('.studio-error');
        if (errEl) errEl.remove();
      }
    });

    // 生成
    const genBtn = $('#generateBtn');
    if (genBtn) genBtn.addEventListener('click', handleGenerate);

    // 预览
    const previewPanel = $('#previewPanel');
    if (previewPanel) {
      const titleInput = $('#previewTitle');
      if (titleInput) titleInput.addEventListener('input', function () {
        if (state.studio.preview) state.studio.preview.title = titleInput.value;
      });
      previewPanel.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-preview-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-preview-action');
        if (action === 'save') {
          const pack = savePackFromPreview();
          if (!pack) return;
          state.bank.filter = 'all';
          state.bank.search = '';
          renderBankPage();
          toast('已存入题库：「' + pack.title + '」', 'ok');
          const bankEl = $('#bankListSection');
          if (bankEl) bankEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (action === 'save-practice') {
          const pack = savePackFromPreview();
          if (!pack) return;
          state.bank.filter = 'all';
          state.bank.search = '';
          syncShell();
          if (startSession('pack', { packId: pack.id })) {
            toast('已存入题库，开始练习这组题。', 'ok');
          }
        } else if (action === 'regenerate') {
          state.studio.preview = null;
          handleGenerate();
        }
      });
    }

    // 题库筛选 / 搜索
    const tabs = $('#bankTabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        state.bank.filter = btn.getAttribute('data-filter');
        refreshBankList();
      });
    }
    const search = $('#bankSearch');
    if (search) {
      search.addEventListener('input', function () {
        state.bank.search = search.value;
        refreshBankList();
      });
    }
    const list = $('#packList');
    if (list) {
      list.addEventListener('click', function (e) {
        if (e.target.closest('[data-nav]')) return;
        if (e.target.closest('[data-bank-focus]')) {
          const studio = $('#studioCard');
          if (studio) studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (e.target.closest('[data-bank-clear-search]')) {
          state.bank.search = '';
          const s = $('#bankSearch');
          if (s) s.value = '';
          refreshBankList();
          return;
        }
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');
        if (action === 'pack-start') startSession('pack', { packId: id });
        else if (action === 'pack-preview') openPackModal(id);
        else if (action === 'pack-delete') deletePack(id);
        else if (action === 'wrong-start') startSession('wrong');
        else if (action === 'wrong-preview') openWrongModal();
        else if (action === 'wrong-clear') clearWrongbook();
      });
    }
  }

  function savePackFromPreview() {
    const st = state.studio;
    const pv = st.preview;
    if (!pv) return null;
    const titleInput = $('#previewTitle');
    let title = titleInput ? titleInput.value.trim() : (pv.title || '');
    title = title.slice(0, 40) || pv.title || '我的题集';
    const pack = {
      id: uid('pack'),
      title: title,
      lang: pv.lang,
      topic: pv.topic || 'all',
      customTopic: pv.customTopic || '',
      topicName: pv.topicName || '综合',
      difficulty: pv.difficulty || 'mid',
      source: pv.source || 'local',
      engine: pv.engineLabel || (pv.source === 'ai' ? 'AI 生成' : '灵感组题'),
      createdAt: Date.now(),
      attempts: 0, correctTotal: 0, answeredTotal: 0, lastPracticed: null, bestAccuracy: 0,
      questions: pv.questions
    };
    state.user.packs.unshift(pack);
    state.user.stats.createdPacks = (state.user.stats.createdPacks || 0) + 1;
    saveProfiles();
    st.preview = null;
    st.error = null;
    state.bank.filter = 'all';
    state.bank.search = '';
    return pack;
  }

  function openPackModal(id) {
    const pack = state.user.packs.find(function (p) { return p.id === id; });
    if (!pack) { toast('这套题集好像不见了。', 'error'); return; }
    const qs = pack.questions || [];
    const src = sourceMeta(pack);
    const diff = (DIFFICULTY_META[pack.difficulty] || DIFFICULTY_META.mid).label;
    openModal(
      '<div class="modal-head"><div><h2 class="modal-title">' + esc(pack.title) + '</h2>' +
      '<p class="modal-sub">' + esc(LANGUAGES[pack.lang].name) + ' · ' + esc(pack.topicName || '综合') + ' · ' + diff + ' · 共 ' + qs.length + ' 题</p></div>' +
      '<button class="modal-close" type="button" data-modal-close aria-label="关闭">' + icon('x') + '</button></div>' +
      '<div class="pack-modal-meta"><span class="source-badge ' + src.cls + '">' + src.label + '</span><span class="source-badge" style="background:#F1EBDE;color:#55514A">' + esc(pack.engine || '') + '</span></div>' +
      '<div class="modal-questions">' + qs.map(renderPreviewQuestion).join('') + '</div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" type="button" data-modal-close>先不练</button>' +
      '<button class="btn btn-primary" id="modalStartPack" type="button">' + icon('bolt') + ' 开始练习</button></div>',
      { className: 'modal-lg', label: pack.title }
    );
    const startBtn = $('#modalStartPack');
    if (startBtn) startBtn.addEventListener('click', function () {
      closeModal();
      startSession('pack', { packId: pack.id });
    });
  }

  function openWrongModal() {
    const lang = state.user.language;
    const items = getWrongForLang(lang);
    if (!items.length) { toast('错题本现在空空的，先去闯一关吧。', 'ok'); return; }
    openModal(
      '<div class="modal-head"><div><h2 class="modal-title">错题本 · 再记一次就记住了</h2>' +
      '<p class="modal-sub">' + esc(LANGUAGES[lang].name) + ' · 共 ' + items.length + ' 道 · 回炉练习时答对就会移出</p></div>' +
      '<button class="modal-close" type="button" data-modal-close aria-label="关闭">' + icon('x') + '</button></div>' +
      '<div class="pack-modal-meta"><span class="source-badge wrong">自动收集</span><span class="source-badge" style="background:#F1EBDE;color:#55514A">答对即移出</span></div>' +
      '<div class="modal-questions">' + items.map(renderPreviewQuestion).join('') + '</div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" type="button" data-modal-close>先不练</button>' +
      '<button class="btn btn-primary" id="modalStartWrong" type="button">' + icon('bolt') + ' 回炉重练</button></div>',
      { className: 'modal-lg', label: '错题本预览' }
    );
    const startBtn = $('#modalStartWrong');
    if (startBtn) startBtn.addEventListener('click', function () {
      closeModal();
      startSession('wrong');
    });
  }

  function deletePack(id) {
    const pack = state.user.packs.find(function (p) { return p.id === id; });
    if (!pack) return;
    confirmDialog({
      title: '删除这套题集？',
      text: '「' + pack.title + '」会从题库里移除，已经获得的经验和单词熟练度不会消失。',
      confirmText: '删除题集', danger: true
    }).then(function (ok) {
      if (!ok) return;
      state.user.packs = state.user.packs.filter(function (p) { return p.id !== id; });
      saveProfiles();
      refreshBankList();
      toast('题集已删除。', 'ok');
    });
  }

  function clearWrongbook() {
    const lang = state.user.language;
    const n = getWrongForLang(lang).length;
    if (!n) return;
    confirmDialog({
      title: '清空当前语言的错题本？',
      text: '这 ' + n + ' 道错题记录会被清掉，清空后无法恢复。错题本平时会自动收集答错的题。',
      confirmText: '清空错题本', danger: true
    }).then(function (ok) {
      if (!ok) return;
      state.user.wrong = state.user.wrong.filter(function (w) { return w.lang !== lang; });
      saveProfiles();
      refreshBankList();
      toast('错题本已清空，轻装上阵。', 'ok');
    });
  }

  /* =====================================================
     12. AI 出题
     ===================================================== */
  function friendlyError(message, flags) {
    const e = new Error(message);
    e.friendly = true;
    e.canOpenAI = flags && flags.canOpenAI !== false;
    e.canUseLocal = flags && flags.canUseLocal !== false;
    return e;
  }

  const AI_TYPE_DESC = {
    meaning: '给外语单词，选中文释义；options 为 4 个中文释义，answer 是正确的中文释义，meaning 等于 answer',
    reverse: '给中文释义，选外语单词；options 为 4 个外语单词，answer 等于 word 且在 options 中',
    cloze: '给挖空例句，选正确单词；prompt 是含 "_____" 的例句，options 为 4 个外语单词，answer 等于 word 且在 options 中',
    listen: '听发音选单词；options 为 4 个外语单词，answer 等于 word 且在 options 中',
    spell: '看中文释义拼写单词；options 为 []，answer 等于 word'
  };

  function buildAiMessages(s) {
    const L = LANGUAGES[s.lang];
    const diff = DIFFICULTY_META[s.difficulty].label;
    const topicText = s.customTopic ? s.customTopic + '（自定义主题）' : (s.topic === 'all' ? '综合高频主题' : TOPIC_NAMES[s.topic]);
    const diffDesc = s.difficulty === 'easy' ? '常用基础词，例句简短' : s.difficulty === 'mid' ? '进阶高频词，表达自然' : '较有挑战的进阶词或地道表达';
    const typeText = s.types.map(function (t) { return t + '：' + AI_TYPE_DESC[t]; }).join('\n');
    const sys = '你是一位专业、风趣的多语种词汇老师，擅长为中文母语学习者设计准确、有画面感的单词题。你只输出合法 JSON，不输出任何解释、前后缀或 Markdown 代码块。';
    const user = '请为正在学习【' + L.name + '（' + L.native + '）】的中文母语者，生成 ' + s.count + ' 道单词练习题。\n' +
      '主题：' + topicText + '\n' +
      '难度：' + diff + '（' + diffDesc + '）\n' +
      '允许的题型（type 只能从下面选择）：\n' + typeText + '\n\n' +
      '严格要求：\n' +
      '1. 每题只考一个目标单词或固定短语（word），确保 ' + L.name + ' 拼写、变音符号、词性、中文释义和例句都准确自然；例句必须是地道的 ' + L.native + '。\n' +
      '2. 主题和难度要匹配；同一套题里尽量不要重复同一个 word。\n' +
      '3. 除 meaning 题外，answer 必须与 word 完全一致；meaning 题的 answer 必须是 options 里的一项，且 meaning 等于 answer。\n' +
      '4. 选择题的 options 不能重复，干扰项要合理但明确错误；reverse / cloze / listen 的 options 是 4 个同语言的外语单词，并包含正确答案 word。\n' +
      '5. cloze 题的 prompt 必须直接写出含 "_____"（5 个下划线）的挖空例句，example 写补全后的完整例句，且补全处就是 word（必要时保持词形一致）。\n' +
      '6. spell 题的 options 必须是空数组 []，answer 等于 word；prompt 留空。\n' +
      '7. meaning 题 prompt 留空；reverse / listen 题 prompt 留空。\n' +
      '8. 每题提供 phonetic（音标或读音）、pos（词性缩写）、meaning（中文释义）、example（完整例句）、exampleZh（例句中文翻译）、tip（25 字以内、有趣好记的中文记忆法或词源联想）。\n' +
      '9. 只输出如下结构的 JSON，不要代码块，不要额外文字：\n' +
      '{"title":"不超过 16 个字的题集名","questions":[{"type":"meaning","word":"...","phonetic":"...","pos":"n.","meaning":"...","prompt":"","options":["...","...","...","..."],"answer":"...","example":"...","exampleZh":"...","tip":"..."}]}';
    return [{ role: 'system', content: sys }, { role: 'user', content: user }];
  }

  function extractAiContent(data) {
    if (!data) return '';
    const choice = data.choices && data.choices[0];
    if (!choice) return '';
    const msg = choice.message || {};
    const content = msg.content;
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
      return content.map(function (part) {
        if (typeof part === 'string') return part;
        return (part && (part.text || part.content)) || '';
      }).join('');
    }
    if (typeof choice.text === 'string') return choice.text;
    return '';
  }

  function chatCompletionsUrl(baseUrl) {
    const base = String(baseUrl || '').trim().replace(/\/+$/, '');
    if (/\/chat\/completions$/i.test(base)) return base;
    return base + '/chat/completions';
  }

  async function callAiApi(messages) {
    const ai = state.user.settings.ai;
    const url = chatCompletionsUrl(ai.baseUrl);
    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, 60000);
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + ai.apiKey },
        body: JSON.stringify({ model: ai.model, messages: messages, temperature: 0.7, max_tokens: 3200, stream: false }),
        signal: ctrl.signal
      });
    } catch (err) {
      clearTimeout(timer);
      if (err && err.name === 'AbortError') throw friendlyError('等了 60 秒还没收到完整回复，可能模型太忙了。可以再试一次，或先把题量调小一点。');
      throw friendlyError('无法连接到所填接口。可能是接口地址有误、网络不通，或该服务商限制了浏览器跨域直连。可以检查 Base URL，换一个服务商，或直接用「灵感组题」。');
    }
    clearTimeout(timer);
    if (!res.ok) {
      let detail = '';
      try {
        const data = await res.json();
        detail = (data && data.error && (data.error.message || data.error)) || (data && (data.message || data.msg)) || '';
        if (typeof detail !== 'string') detail = '';
      } catch (e) { /* ignore */ }
      let hint;
      if (res.status === 401) hint = 'API Key 无效或已过期（401），请到「AI 设置」里检查一下。';
      else if (res.status === 403) hint = '接口拒绝了这次请求（403），请确认这个 Key 有权限调用所填模型。';
      else if (res.status === 404) hint = '找不到接口地址（404），请检查 Base URL 是否填到了 /v1 这一级，以及模型名称是否正确。';
      else if (res.status === 429) hint = '请求太频繁或额度不足（429），稍后再试，或先用灵感组题练起来。';
      else hint = '接口返回了 ' + res.status + ' 错误' + (detail ? '：' + String(detail).slice(0, 140) : '') + '。';
      throw friendlyError(hint);
    }
    let data;
    try { data = await res.json(); } catch (e) {
      throw friendlyError('接口返回的不是合法 JSON，可能是 Base URL 填错了。请检查后再试，或先用灵感组题。');
    }
    const content = extractAiContent(data);
    if (!content) throw friendlyError('模型没有返回题目内容，可能被额度或安全策略拦截了。再试一次，或换一个模型。');
    return content;
  }

  function parseAiJson(content) {
    let text = String(content || '').trim();
    if (!text) throw new Error('empty');
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/g, '').trim();
    try { return JSON.parse(text); } catch (e) { /* try slicing */ }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try { return JSON.parse(text.slice(firstBrace, lastBrace + 1)); } catch (e) { /* continue */ }
    }
    const firstBracket = text.indexOf('[');
    const lastBracket = text.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      try { return JSON.parse(text.slice(firstBracket, lastBracket + 1)); } catch (e) { /* continue */ }
    }
    throw new Error('parse');
  }

  function normalizeAiQuestions(rawList, snapshot) {
    const allowed = {};
    snapshot.types.forEach(function (t) { allowed[t] = true; });
    const out = [];
    const seen = {};
    rawList.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      const type = cleanStr(raw.type, 20).toLowerCase();
      if (!TYPE_META[type] || !allowed[type]) return;
      const word = cleanStr(raw.word || raw.target || raw.term, 60);
      let meaning = cleanStr(raw.meaning || raw.meaningZh || raw.translation, 160);
      if (!word || !meaning) return;
      let rawOptions = Array.isArray(raw.options) ? raw.options.map(function (o) { return cleanStr(o, 160); }).filter(Boolean) : [];
      rawOptions = rawOptions.filter(function (o, i, arr) { return arr.indexOf(o) === i; });
      let answer = cleanStr(raw.answer || raw.correctAnswer, 160);
      let options = [];

      if (type === 'spell') {
        answer = word;
        options = [];
      } else if (type === 'meaning') {
        if (!rawOptions.length) return;
        if (rawOptions.indexOf(answer) === -1) {
          if (rawOptions.indexOf(meaning) !== -1) answer = meaning;
          else return;
        }
        const others = rawOptions.filter(function (o) { return o !== answer; }).slice(0, 3);
        options = shuffle([answer].concat(others));
        if (options.length < 2) return;
        meaning = answer;
      } else if (type === 'reverse') {
        answer = word;
        const others = rawOptions.filter(function (o) { return o !== word; }).slice(0, 3);
        options = shuffle([word].concat(others));
        if (options.length < 2) return;
      } else if (type === 'cloze') {
        answer = word;
        let example = cleanStr(raw.example, 320);
        let prompt = cleanStr(raw.prompt, 320);
        if (!/_{3,}/.test(prompt)) {
          const blanked = example ? blankOut(example, word) : null;
          if (!blanked) return;
          prompt = blanked;
        }
        prompt = prompt.replace(/_+/g, '_____');
        if (!example || example.toLowerCase().indexOf(word.toLowerCase()) === -1) {
          example = prompt.replace(/_+/g, word);
        }
        raw.example = example;
        const others = rawOptions.filter(function (o) { return o !== word; }).slice(0, 3);
        options = shuffle([word].concat(others));
        if (options.length < 2) return;
        raw.prompt = prompt;
      } else if (type === 'listen') {
        answer = word;
        const others = rawOptions.filter(function (o) { return o !== word; }).slice(0, 3);
        options = shuffle([word].concat(others));
        if (options.length < 2) return;
      } else {
        return;
      }

      const key = type + '::' + word.toLowerCase() + '::' + (type === 'meaning' ? answer.toLowerCase() : '');
      if (seen[key]) return;
      seen[key] = true;

      let prompt = '';
      if (type === 'reverse' || type === 'spell') prompt = meaning;
      else if (type === 'cloze') prompt = cleanStr(raw.prompt, 320).replace(/_+/g, '_____');
      else if (type === 'meaning') prompt = word;

      const example = cleanStr(raw.example, 320);
      out.push({
        id: uid('q'),
        lang: snapshot.lang,
        type: type,
        word: word,
        phonetic: cleanStr(raw.phonetic || raw.ipa, 60),
        pos: cleanStr(raw.pos, 20),
        meaning: meaning,
        prompt: prompt,
        answer: answer,
        options: options,
        example: example,
        exampleZh: cleanStr(raw.exampleZh, 320),
        tip: cleanStr(raw.tip || raw.mnemonic, 160),
        sourceWordId: null
      });
    });
    return out;
  }

  function suggestedTitle(snapshot, engine) {
    const diff = (DIFFICULTY_META[snapshot.difficulty] || DIFFICULTY_META.mid).label;
    const topic = (snapshot.topicName || '').trim();
    const prefix = topic && topic !== '综合' && topic !== '综合热身' ? topic + ' · ' : '';
    let typeLabel = '混合闯关';
    if (snapshot.types.length === 1) {
      typeLabel = { spell: '拼写专练', listen: '听音专练', meaning: '看词选义', reverse: '看义选词', cloze: '例句填空' }[snapshot.types[0]] || '专项练习';
    }
    const suffix = engine === 'ai' ? 'AI 题集' : '灵感题集';
    return truncate(prefix + diff + typeLabel + ' · ' + suffix, 40);
  }

  function generateLocally(snapshot) {
    if (!snapshot.types.length) throw friendlyError('至少保留一种题型，小光才能出题。', { canOpenAI: false });
    const all = LEXICON[snapshot.lang].words;
    const custom = (snapshot.customTopic || '').trim();
    function topicMatches(w) {
      if (custom) {
        const hay = [w.word, w.meaning, w.exampleZh, w.tip, TOPIC_NAMES[w.topic] || ''].join(' ').toLowerCase();
        return hay.indexOf(custom.toLowerCase()) !== -1;
      }
      return snapshot.topic === 'all' ? true : w.topic === snapshot.topic;
    }
    const matched = all.filter(topicMatches);
    const effective = Object.assign({}, snapshot);
    let note = '';
    if (custom && matched.length === 0) {
      effective.customTopic = '';
      effective.topicName = snapshot.topic === 'all' ? '综合' : (TOPIC_NAMES[snapshot.topic] || '综合');
      const fallbackName = snapshot.topic === 'all' ? '综合' : '「' + (TOPIC_NAMES[snapshot.topic] || '综合') + '」';
      note = '内置词库里暂时没有找到「' + custom + '」相关词汇，这组题改为从' + fallbackName + '词库中挑选。想要任意主题，可以配置 AI 接口后用 AI 生成。';
    } else if ((custom || snapshot.topic !== 'all') && matched.length < snapshot.count) {
      const name = custom ? '「' + custom + '」' : '「' + (TOPIC_NAMES[snapshot.topic] || '') + '」';
      note = name + '主题下共有 ' + matched.length + ' 个精选词，已全部优先排入；其余 ' + (snapshot.count - matched.length) + ' 题从综合词库补充。';
    }
    const qs = buildLocalQuestions(snapshot.lang, {
      types: snapshot.types, topic: snapshot.topic, difficulty: snapshot.difficulty,
      count: snapshot.count, customTopic: effective.customTopic
    });
    if (!qs.length) throw friendlyError('这个组合暂时出不了题，换一个主题或题型试试吧。', { canOpenAI: false });
    return {
      title: suggestedTitle(effective, 'local'),
      lang: snapshot.lang, topic: snapshot.topic, customTopic: effective.customTopic,
      topicName: effective.topicName, difficulty: snapshot.difficulty,
      source: 'local', engineLabel: '灵感组题 · 词光精选', questions: qs, note: note
    };
  }

  async function generateWithAI(snapshot) {
    const content = await callAiApi(buildAiMessages(snapshot));
    let data;
    try { data = parseAiJson(content); } catch (e) {
      throw friendlyError('AI 返回的内容有点乱，没法解析成题目。再试一次，或换一个模型/服务商，也可以先用灵感组题。');
    }
    let rawList = null;
    if (Array.isArray(data)) rawList = data;
    else if (data && Array.isArray(data.questions)) rawList = data.questions;
    else if (data && Array.isArray(data.items)) rawList = data.items;
    if (!rawList) throw friendlyError('AI 返回的 JSON 里没有 questions 数组。再试一次，或换一个模型。');
    const questions = normalizeAiQuestions(rawList, snapshot);
    if (!questions.length) throw friendlyError('AI 返回了内容，但没有题目符合你选的题型和格式。可以再试一次，或适当多选几种题型。');
    let title = '';
    if (data && !Array.isArray(data) && typeof data.title === 'string') title = cleanStr(data.title, 40);
    const ai = state.user.settings.ai;
    const preset = AI_PRESETS[ai.provider] || AI_PRESETS.custom;
    return {
      title: title || suggestedTitle(snapshot, 'ai'),
      lang: snapshot.lang, topic: snapshot.topic, customTopic: snapshot.customTopic,
      topicName: snapshot.topicName, difficulty: snapshot.difficulty,
      source: 'ai', engineLabel: 'AI 生成 · ' + preset.name + ' · ' + ai.model,
      questions: questions.slice(0, snapshot.count), note: ''
    };
  }

  async function handleGenerate() {
    const st = state.studio;
    if (st.loading) return;
    const types = TYPE_ORDER.filter(function (t) { return st.types.indexOf(t) !== -1; });
    if (!types.length) { toast('至少保留一种题型，小光才能出题。', 'warn'); return; }
    if (st.engine === 'ai' && !hasAiConfig()) {
      st.error = {
        title: '还没有配置 AI 接口',
        message: '填入任意 OpenAI 兼容接口的 Base URL、模型名和 API Key，就能让 AI 现场出题；也可以直接切换到「灵感组题」，免 Key 立刻出题。',
        canOpenAI: true, canUseLocal: true
      };
      renderBankPage();
      return;
    }

    const snapshot = {
      engine: st.engine,
      lang: state.user.language,
      topic: st.topic,
      customTopic: (st.customTopic || '').trim(),
      topicName: topicDisplayName(st),
      difficulty: st.difficulty,
      count: st.count,
      types: types
    };
    const token = ++st._token;
    st.loading = true;
    st.error = null;
    st.loadingMsg = (LOADING_MSGS[snapshot.engine] || LOADING_MSGS.local)[0];
    renderBankPage();
    startStudioTicker(snapshot.engine);
    const studioEl = $('#studioCard');
    if (studioEl) studioEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    try {
      let result;
      if (snapshot.engine === 'ai') {
        result = await generateWithAI(snapshot);
      } else {
        await sleep(820);
        result = generateLocally(snapshot);
      }
      if (st._token !== token || state.view !== 'bank' || state.studio.engine !== snapshot.engine || state.user.language !== snapshot.lang) {
        return;
      }
      stopStudioTicker();
      st.loading = false;
      st.loadingMsg = '';
      st.error = null;
      st.preview = result;
      renderBankPage();
      toast('已生成 ' + result.questions.length + ' 道题，先预览再存入题库。', 'ok');
      const panel = $('#previewPanel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      if (st._token !== token || state.view !== 'bank' || state.user.language !== snapshot.lang) return;
      stopStudioTicker();
      st.loading = false;
      st.loadingMsg = '';
      st.error = {
        title: '这次没有成功出题',
        message: (err && err.friendly) ? err.message : '出题时遇到了一点意外：' + ((err && err.message) || '未知错误') + '。可以再试一次，或换用灵感组题。',
        canOpenAI: true, canUseLocal: true
      };
      renderBankPage();
      const studio = $('#studioCard');
      if (studio) studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* =====================================================
     13. 词库
     ===================================================== */
  function renderLibrary() {
    const user = state.user;
    const lang = user.language;
    const L = LANGUAGES[lang];
    $('#pageContent').innerHTML =
      '<div class="page-head"><div><p class="eyebrow">WORD LIBRARY · 你的词光收藏夹</p><h1>' + L.name + '词库</h1>' +
      '<p class="sub">每个词都有读音、例句和小光独家记忆法。点一点喇叭听听看，掌握了就把它收进口袋。</p></div>' +
      '<div class="head-actions"><button class="btn btn-ghost btn-sm" type="button" data-nav="practice">' + icon('bolt') + ' 去练一组</button></div></div>' +
      '<div class="library-toolbar">' +
      '<div class="lib-row"><div class="lib-search">' + icon('search') + '<input id="libSearch" type="search" placeholder="搜索单词、释义或例句…" value="' + esc(state.library.search) + '" aria-label="搜索词库"></div><div class="lib-summary" id="libSummary"></div></div>' +
      '<div class="lib-row"><div class="topic-chips" id="libTopics">' +
      TOPICS.map(function (t) {
        return '<button class="topic-chip' + (state.library.topic === t.id ? ' active' : '') + '" type="button" data-lib-topic="' + t.id + '">' + (t.id === 'all' ? '全部' : t.name) + '</button>';
      }).join('') +
      '</div></div></div>' +
      '<div class="word-grid" id="libraryList"></div>';

    renderLibraryList();

    const search = $('#libSearch');
    if (search) search.addEventListener('input', function () {
      state.library.search = search.value;
      renderLibraryList();
    });
    const topics = $('#libTopics');
    if (topics) topics.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-lib-topic]');
      if (!btn) return;
      state.library.topic = btn.getAttribute('data-lib-topic');
      $$('.topic-chip', topics).forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-lib-topic') === state.library.topic); });
      renderLibraryList();
    });
    const list = $('#libraryList');
    if (list) list.addEventListener('click', handleLibraryListClick);
  }

  function filteredLibraryWords() {
    const lang = state.user.language;
    const words = LEXICON[lang].words;
    const topic = state.library.topic;
    const q = state.library.search.trim().toLowerCase();
    return words.filter(function (w) {
      if (topic !== 'all' && w.topic !== topic) return false;
      if (!q) return true;
      return [w.word, w.meaning, w.example, w.exampleZh, w.tip, w.phonetic].join(' ').toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderLibraryList() {
    const user = state.user;
    const lang = user.language;
    const words = LEXICON[lang].words;
    const prog = user.progress[lang] || {};
    const list = filteredLibraryWords();
    const wclass = wordLangClass(lang);
    const masteredTotal = words.filter(function (w) { return ((prog[w.id] && prog[w.id].mastery) || 0) >= 3; }).length;
    const learningTotal = words.filter(function (w) { const m = (prog[w.id] && prog[w.id].mastery) || 0; return m >= 1 && m < 3; }).length;
    const newTotal = words.length - masteredTotal - learningTotal;
    const summary = $('#libSummary');
    if (summary) summary.innerHTML = '共 <b>' + words.length + '</b> 词 · 已掌握 <b>' + masteredTotal + '</b> · 学习中 <b>' + learningTotal + '</b> · 新词 <b>' + newTotal + '</b>';

    const container = $('#libraryList');
    if (!container) return;
    if (!list.length) {
      container.innerHTML = '<div class="empty-state"><span class="es-ico">' + icon('search') + '</span><h3>没有找到相关的词</h3><p>换个关键词，或者切换到「全部」主题看看整个词库。</p><button class="btn btn-ghost btn-sm" type="button" data-lib-reset>清空筛选</button></div>';
      return;
    }
    container.innerHTML = list.map(function (w) {
      const m = (prog[w.id] && prog[w.id].mastery) || 0;
      const badge = masteryBadge(m);
      const bars = [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < m ? 'on' : '') + '"></i>'; }).join('');
      return '<article class="word-card' + (m >= 3 ? ' mastered' : '') + '">' +
        '<div class="wc-head"><div><h3 class="wc-word ' + wclass + '">' + esc(w.word) + '</h3>' +
        '<div class="wc-phon"><span class="pos-chip">' + esc(w.pos) + '</span><span>' + esc(w.phonetic) + '</span></div></div>' +
        '<button class="speak-btn" type="button" data-speak="' + esc(w.word) + '" data-lang="' + lang + '" aria-label="朗读 ' + esc(w.word) + '">' + icon('volume') + '</button></div>' +
        '<p class="wc-mean">' + esc(w.meaning) + '</p>' +
        '<div class="wc-example"><p class="wc-en ' + (wclass ? '' : '') + '">' + esc(w.example) + '</p><p class="wc-zh">' + esc(w.exampleZh) + '</p></div>' +
        '<div class="wc-tip"><span class="tip-label">✦ 小光记忆法</span><p>' + esc(w.tip) + '</p></div>' +
        '<div class="wc-foot"><div class="meter" title="掌握度 ' + m + ' / 4"><span class="meter-bars">' + bars + '</span><span>' + badge.text + '</span></div>' +
        '<button class="btn-mini' + (m >= 3 ? ' is-done' : '') + '" type="button" data-mastery="' + w.id + '" data-set="' + (m >= 3 ? '0' : '3') + '">' + (m >= 3 ? '已掌握 · 重新学习' : '标记掌握') + '</button></div>' +
        '</article>';
    }).join('');
  }

  function handleLibraryListClick(e) {
    if (e.target.closest('[data-lib-reset]')) {
      state.library = { search: '', topic: 'all' };
      const input = $('#libSearch');
      if (input) input.value = '';
      const topics = $('#libTopics');
      if (topics) $$('.topic-chip', topics).forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-lib-topic') === 'all'); });
      renderLibraryList();
      return;
    }
    const btn = e.target.closest('[data-mastery]');
    if (!btn) return;
    const user = state.user;
    const lang = user.language;
    const id = btn.getAttribute('data-mastery');
    const word = LEXICON[lang].words.find(function (w) { return w.id === id; });
    if (!word) return;
    const setTo = Number(btn.getAttribute('data-set')) >= 3 ? 3 : 0;
    const prog = ensureLangProgress(user, lang);
    const old = prog[id] || { mastery: 0, correct: 0, wrong: 0, lastSeen: 0 };
    prog[id] = Object.assign({}, old, { mastery: setTo, lastSeen: Date.now() });
    saveProfiles();
    renderLibraryList();
    syncShell();
    toast(setTo ? '「' + word.word + '」已收进掌握口袋 ✨' : '「' + word.word + '」已移回学习中，再巩固一下。', 'ok');
  }

  /* =====================================================
     14. 个人中心
     ===================================================== */
  function getBadges(user) {
    const streak = effectiveStreak(user);
    const mastered = totalMastered(user);
    const stats = user.stats || {};
    const createdPacks = stats.createdPacks || 0;
    const wrongCleared = stats.wrongCleared || 0;
    const timedBest = Number(stats.timedBest) || 0;
    const storiesRead = Number(stats.storiesRead) || 0;
    const legendCleared = Number(stats.legendCleared) || 0;
    const chestsOpened = Number(stats.chestsOpened) || 0;
    const threeStar = countThreeStarNodes(user);
    return [
      { icon: 'spark', name: '初光乍现', desc: '完成第一轮练习', unlocked: (user.totalSessions || 0) >= 1 },
      { icon: 'flame', name: '连击小火苗', desc: '单轮最高连击 ≥ 3', unlocked: (user.maxCombo || 0) >= 3 },
      { icon: 'target', name: '全对一次', desc: '一轮练习全部答对', unlocked: (user.perfectSessions || 0) >= 1 },
      { icon: 'clock', name: '三日不断更', desc: '连续学习 3 天', unlocked: streak >= 3 },
      { icon: 'library', name: '十词收藏家', desc: '掌握 10 个单词', unlocked: mastered >= 10 },
      { icon: 'edit', name: '出题魔法师', desc: '在工坊存入一套题', unlocked: createdPacks >= 1 },
      { icon: 'refresh', name: '错题终结者', desc: '从错题本消灭 3 道题', unlocked: wrongCleared >= 3 },
      { icon: 'trophy', name: '七日连胜', desc: '连续学习 7 天', unlocked: streak >= 7 },
      { icon: 'book', name: '故事读者', desc: '读完 1 个双语故事', unlocked: storiesRead >= 1 },
      { icon: 'stopwatch', name: '限时闪电', desc: '60 秒挑战答对 8 题', unlocked: timedBest >= 8 },
      { icon: 'crown', name: '传奇挑战者', desc: '通关 1 次传奇红心挑战', unlocked: legendCleared >= 1 },
      { icon: 'spark', name: '三星猎人', desc: '累计 3 个关卡拿到三星', unlocked: threeStar >= 3 },
      { icon: 'gift', name: '宝箱收藏家', desc: '累计开启 3 个宝箱', unlocked: chestsOpened >= 3 },
      { icon: 'flame', name: '十日连胜', desc: '连续学习 10 天', unlocked: streak >= 10 }
    ];
  }

  function renderWeeklyPanel(user) {
    ensureDaily(user);
    const ws = weekStartStr();
    const today = dayStr();
    const labels = ['一', '二', '三', '四', '五', '六', '日'];
    const days = [];
    let maxXp = 20;
    for (let i = 0; i < 7; i++) {
      const d = addDayStr(ws, i);
      const hist = user.history && user.history[d] ? user.history[d] : null;
      const xp = hist ? (Number(hist.xp) || 0) : 0;
      if (xp > maxXp) maxXp = xp;
      days.push({ date: d, xp: xp, hist: hist, label: labels[i], isToday: d === today, isFuture: d > today });
    }
    const weeklyXp = getWeeklyXp(user);
    const activeDays = days.filter(function (d) { return d.xp > 0 || (d.hist && (Number(d.hist.answered) || 0) > 0); }).length;
    const chartHtml = days.map(function (d) {
      const h = d.xp > 0 ? Math.max(8, Math.round(d.xp / maxXp * 100)) : 0;
      return '<div class="wc-col' + (d.isToday ? ' today' : '') + (d.isFuture ? ' future' : '') + '" title="' + d.date + ' · ' + d.xp + ' XP"><span class="wc-val">' + (d.xp > 0 ? d.xp : '') + '</span><div class="wc-bar-wrap"><i class="wc-bar" style="height:' + h + '%"></i></div><span class="wc-day">' + d.label + '</span></div>';
    }).join('');
    return '<section class="panel weekly-panel">' +
      '<div class="panel-head"><div class="panel-title"><h2>本周报告</h2><small>' + weekRangeLabel() + '</small></div><button class="panel-link" type="button" data-open-shop>' + icon('gem') + ' 词光小铺</button></div>' +
      '<div class="weekly-body"><div class="weekly-chart">' + chartHtml + '</div>' +
      '<div class="weekly-side">' +
      '<div class="ws-item"><span>本周 XP</span><b>' + weeklyXp + '</b></div>' +
      '<div class="ws-item"><span>学习天数</span><b>' + activeDays + ' / 7</b></div>' +
      '<div class="ws-item"><span>连胜护盾</span><b>' + (user.shields || 0) + ' 个</b></div>' +
      '<div class="ws-item"><span>宝石余额</span><b>' + (user.gems || 0) + '</b></div>' +
      '</div></div></section>';
  }

  function renderProfile() {
    const user = state.user;
    const li = levelInfo(user.xp);
    const streak = effectiveStreak(user);
    const mastered = totalMastered(user);
    const acc = user.totalAnswered ? Math.round(user.totalCorrect / user.totalAnswered * 100) : 0;
    const badges = getBadges(user);
    const unlockedCount = badges.filter(function (b) { return b.unlocked; }).length;
    const ai = user.settings.ai || {};
    const hasAi = hasAiConfig();
    const preset = AI_PRESETS[ai.provider] || AI_PRESETS.custom;

    $('#pageContent').innerHTML =
      '<div class="page-head"><div><p class="eyebrow">MY WORDLIGHT · 你的词光档案</p><h1>我的词光</h1>' +
      '<p class="sub">每一次答对、每一个连击，都在这里攒成属于你自己的词光。</p></div></div>' +

      '<section class="profile-hero">' +
      '<div class="ph-avatar">' + esc(initialOf(user.name)) + '</div>' +
      '<div class="ph-main"><div class="ph-name-row"><h2 class="ph-name">' + esc(user.name) + '</h2><span class="ph-level">Lv.' + li.level + ' · ' + li.title + '</span></div>' +
      '<p class="ph-email">' + esc(user.email) + (user.isDemo ? ' · 体验账号' : '') + '</p>' +
      '<div class="xp-row"><div class="xp-track"><i style="width:' + li.progress + '%"></i></div><span class="xp-text">' + user.xp + ' XP · 距下一级还差 ' + li.next + ' XP</span></div></div>' +
      '<div class="ph-mascot">' + mascotSvg() + '</div>' +
      '</section>' +

      '<div class="stats-row">' +
      '<div class="stat-card c-orange"><span class="stat-ico">' + icon('flame') + '</span><div><b>' + streak + '<small>天</small></b><span>连续学习</span></div></div>' +
      '<div class="stat-card c-blue"><span class="stat-ico">' + icon('library') + '</span><div><b>' + mastered + '<small>词</small></b><span>已掌握词汇</span></div></div>' +
      '<div class="stat-card c-lime"><span class="stat-ico">' + icon('bolt') + '</span><div><b>' + (user.totalAnswered || 0) + '<small>题</small></b><span>累计答题</span></div></div>' +
      '<div class="stat-card c-pink"><span class="stat-ico">' + icon('target') + '</span><div><b>' + acc + '<small>%</small></b><span>答题正确率</span></div></div>' +
      '</div>' +
      renderWeeklyPanel(user) +

      '<div class="profile-grid">' +
      '<section class="panel"><div class="panel-head"><div class="panel-title"><h2>成就徽章</h2><small>' + unlockedCount + ' / ' + badges.length + ' 已点亮</small></div></div>' +
      '<div class="badge-grid">' +
      badges.map(function (b) {
        return '<div class="badge-card' + (b.unlocked ? ' unlocked' : '') + '"><span class="badge-ico">' + icon(b.unlocked ? b.icon : 'lock') + '</span><span class="badge-info"><strong>' + b.name + '</strong><small>' + b.desc + '</small></span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="panel"><div class="panel-head"><div class="panel-title"><h2>学习设置</h2></div></div>' +
      '<div class="setting-row"><div class="sr-info"><strong>学习语言</strong><small>切换后，首页、题库和词库都会跟着换</small></div>' +
      '<div class="sr-control"><div class="mini-lang-row">' +
      LANG_CODES.map(function (code) {
        const L = LANGUAGES[code];
        return '<button class="mini-lang' + (user.language === code ? ' active' : '') + '" type="button" data-switch-lang="' + code + '" title="' + L.name + '" aria-label="切换到' + L.name + '" aria-pressed="' + (user.language === code ? 'true' : 'false') + '">' + langTile(code, 'sm') + '</button>';
      }).join('') +
      '</div></div></div>' +
      '<div class="setting-row"><div class="sr-info"><strong>每日目标</strong><small>每天想拾多少个词？小目标更容易坚持</small></div>' +
      '<div class="sr-control"><div class="seg-sm" id="goalSeg">' +
      [10, 20, 30].map(function (n) { return '<button class="' + (user.goal === n ? 'active' : '') + '" type="button" data-goal="' + n + '">' + n + '</button>'; }).join('') +
      '</div></div></div>' +
      '<div class="setting-row"><div class="sr-info"><strong>音效反馈</strong><small>答对、答错和通关时的小小提示音</small></div>' +
      '<div class="sr-control"><button class="switch' + (user.settings.sound !== false ? ' on' : '') + '" id="soundSwitch" type="button" role="switch" aria-checked="' + (user.settings.sound !== false ? 'true' : 'false') + '" aria-label="音效反馈"></button></div></div>' +
      '<div class="setting-row"><div class="sr-info"><strong>AI 出题接口</strong><small>' + (hasAi ? '已配置 · ' + esc(preset.name) + ' · ' + esc(ai.model) : '未配置 · 配置后可用 AI 现场出题') + '</small></div>' +
      '<div class="sr-control"><button class="btn btn-ghost btn-sm" id="profileAiConfig" type="button">' + icon('key') + ' ' + (hasAi ? '修改配置' : '去配置') + '</button></div></div>' +
      '<button class="btn-logout" id="logoutBtn" type="button">' + icon('logout') + ' 退出登录</button>' +
      '</section>' +
      '</div>';

    $$('#pageContent [data-switch-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () { switchLanguage(btn.getAttribute('data-switch-lang')); });
    });
    const goalSeg = $('#goalSeg');
    if (goalSeg) goalSeg.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-goal]');
      if (!btn) return;
      const goal = Number(btn.getAttribute('data-goal')) || 20;
      user.goal = goal;
      ensureDaily(user);
      saveProfiles();
      renderProfile();
      syncShell();
      toast('每日目标已调整为 ' + goal + ' 个词。', 'ok');
    });
    const soundSwitch = $('#soundSwitch');
    if (soundSwitch) soundSwitch.addEventListener('click', function () {
      const next = user.settings.sound === false;
      user.settings.sound = next;
      saveProfiles();
      soundSwitch.classList.toggle('on', next);
      soundSwitch.setAttribute('aria-checked', next ? 'true' : 'false');
      if (next) playSound('correct');
      toast('音效反馈已' + (next ? '开启' : '关闭') + '。', 'ok');
    });
    const aiBtn = $('#profileAiConfig');
    if (aiBtn) aiBtn.addEventListener('click', openAiSettings);
    const logoutBtn = $('#logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
  }

  /* =====================================================
     15. 弹窗 / AI 设置
     ===================================================== */
  function hideModal() {
    const root = $('#modalRoot');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  function openModal(html, opts) {
    opts = opts || {};
    if (state.modalResolve) {
      const resolver = state.modalResolve;
      state.modalResolve = null;
      hideModal();
      resolver(false);
    }
    clearToasts();
    const root = $('#modalRoot');
    root.innerHTML = '<div class="modal-backdrop" data-modal-close></div>' +
      '<div class="modal-card ' + (opts.className || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.label || '对话框') + '">' + html + '</div>';
    root.classList.remove('hidden');
    document.body.classList.add('modal-open');
    const focusable = root.querySelector('.modal-card input:not([type="hidden"])') || root.querySelector('.modal-card button');
    if (focusable) setTimeout(function () { try { focusable.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
  }

  function closeModal() {
    const resolver = state.modalResolve;
    state.modalResolve = null;
    hideModal();
    if (resolver) resolver(false);
  }

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      let settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        state.modalResolve = null;
        hideModal();
        resolve(value);
      }
      openModal(
        '<div class="confirm-ico">' + icon(opts.danger ? 'trash' : 'spark') + '</div>' +
        '<h2 class="modal-title">' + esc(opts.title || '确认操作') + '</h2>' +
        '<p class="confirm-text">' + esc(opts.text || '') + '</p>' +
        '<div class="modal-actions"><button class="btn btn-ghost" type="button" data-modal-close>' + esc(opts.cancelText || '再想想') + '</button>' +
        '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" id="confirmOk" type="button">' + esc(opts.confirmText || '确定') + '</button></div>',
        { className: 'modal-sm', label: opts.title || '确认操作' }
      );
      state.modalResolve = finish;
      const okBtn = $('#confirmOk');
      if (okBtn) okBtn.addEventListener('click', function () { finish(true); });
    });
  }

  function renderShopBody() {
    const user = state.user;
    const gems = user.gems || 0;
    const shields = user.shields || 0;
    const boostLeft = (user.boost && user.boost.left) || 0;
    const shieldFull = shields >= 3;
    const shieldCan = !shieldFull && gems >= SHOP_PRICES.shield;
    const shieldLabel = shieldFull ? '已持满 3 个' : (gems < SHOP_PRICES.shield ? '宝石不足' : '购买 · ' + SHOP_PRICES.shield + ' 宝石');
    const boostFull = boostLeft >= 24;
    const boostCan = !boostFull && gems >= SHOP_PRICES.boost;
    const boostLabel = boostFull ? '已达上限 24 题' : (gems < SHOP_PRICES.boost ? '宝石不足' : (boostLeft > 0 ? '续上 8 题 · ' : '购买 · ') + SHOP_PRICES.boost + ' 宝石');
    return '<div class="shop-balance"><span class="sb-gems">' + icon('gem') + ' <b>' + gems + '</b> 宝石</span><span class="sb-extra">护盾 ' + shields + '/3 · 双倍剩余 ' + boostLeft + ' 题</span></div>' +
      '<div class="shop-list">' +
      '<div class="shop-item"><span class="si-ico shield">' + icon('shield') + '</span><div class="si-info"><div class="si-title-row"><strong>连胜护盾</strong><span class="si-owned">持有 ' + shields + ' / 3</span></div><p>错过学习的那一天会自动消耗 1 个，替你守住连胜。最多持有 3 个。</p></div><div class="si-action"><button class="btn btn-primary btn-sm shop-buy" type="button" data-buy="shield"' + (shieldCan ? '' : ' disabled') + '>' + shieldLabel + '</button></div></div>' +
      '<div class="shop-item"><span class="si-ico boost">' + icon('bolt') + '</span><div class="si-info"><div class="si-title-row"><strong>双倍经验卡</strong><span class="si-owned">' + (boostLeft > 0 ? '生效中 · 剩 ' + boostLeft + ' 题' : '未生效') + '</span></div><p>接下来 8 道答对的题，每题 XP 翻倍；可以继续购买叠加，最多 24 题。只对答对的题生效，不会浪费在错题上。</p></div><div class="si-action"><button class="btn btn-primary btn-sm shop-buy" type="button" data-buy="boost"' + (boostCan ? '' : ' disabled') + '>' + boostLabel + '</button></div></div>' +
      '</div>' +
      '<div class="shop-tip">' + icon('spark') + '<span>宝石怎么来？完成每日任务（最多 50 宝石/天）、开启每日宝箱（20 宝石）、领取每个单元的宝箱（10 宝石/个）。新朋友还会收到 60 宝石见面礼。</span></div>' +
      '<div class="shop-foot-note">宝石只保存在本机账号里，小铺不涉及任何真实支付。</div>';
  }

  function openShop() {
    if (!state.user) return;
    openModal(
      '<div class="modal-head"><div><h2 class="modal-title">词光小铺</h2><p class="modal-sub">用宝石给学习加一点小助攻。这里只消耗学习奖励，不涉及真实支付。</p></div>' +
      '<button class="modal-close" type="button" data-modal-close aria-label="关闭">' + icon('x') + '</button></div>' +
      '<div id="shopBody">' + renderShopBody() + '</div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" type="button" data-modal-close>继续学习</button></div>',
      { label: '词光小铺', className: 'modal-md' }
    );
    const body = $('#shopBody');
    if (body) body.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-buy]');
      if (!btn || btn.disabled) return;
      buyShopItem(btn.getAttribute('data-buy'));
    });
  }

  function buyShopItem(kind) {
    const user = state.user;
    if (!user) return;
    const gems = user.gems || 0;
    let msg = '';
    if (kind === 'shield') {
      if ((user.shields || 0) >= 3) return;
      if (gems < SHOP_PRICES.shield) { toast('宝石还不够，去做做今日任务吧。', 'warn'); return; }
      user.gems = gems - SHOP_PRICES.shield;
      user.shields = (user.shields || 0) + 1;
      msg = '已购买「连胜护盾」，当前持有 ' + user.shields + ' 个。';
    } else if (kind === 'boost') {
      const left = (user.boost && user.boost.left) || 0;
      if (left >= 24) return;
      if (gems < SHOP_PRICES.boost) { toast('宝石还不够，去做做今日任务吧。', 'warn'); return; }
      user.gems = gems - SHOP_PRICES.boost;
      user.boost = { left: Math.min(24, left + 8) };
      msg = '双倍经验卡已生效：接下来 ' + user.boost.left + ' 道答对的题，XP 翻倍！';
    } else {
      return;
    }
    saveProfiles();
    syncShell();
    const body = $('#shopBody');
    if (body) body.innerHTML = renderShopBody();
    playSound('correct');
    burstConfetti(16);
    toast(msg, 'ok');
  }

  function renderLeagueModalLiveHtml(deltas) {
    const user = state.user;
    if (!user) return '';
    const rows = getLeagueRows();
    const me = rows.find(function (r) { return r.isUser; }) || { rank: rows.length, xp: 0 };
    const tierIdx = getLeagueTier(user);
    const tier = LEAGUE_TIERS[tierIdx];
    const prevTier = LEAGUE_TIERS[tierIdx - 1] || null;
    const nextTier = LEAGUE_TIERS[tierIdx + 1] || null;
    const total = rows.length;
    const demoteStart = total - LEAGUE_DEMOTE + 1;
    const d = deltas || { bots: {}, me: 0, rankDelta: 0 };
    let rowsHtml = '';
    rows.forEach(function (r) {
      if (r.rank === LEAGUE_PROMOTE + 1) {
        rowsHtml += '<div class="league-zone promote">' + icon('crown') + '<span>' +
          (nextTier ? '晋级区 · 前 ' + LEAGUE_PROMOTE + ' 名下周升入 ' + nextTier.name : '领奖台区 · 已是最强段位，守住前 ' + LEAGUE_PROMOTE + ' 名') + '</span></div>';
      }
      if (tierIdx > 0 && r.rank === demoteStart) {
        rowsHtml += '<div class="league-zone demote">' + icon('chevron-down') + '<span>降级区 · 后 ' + LEAGUE_DEMOTE + ' 名下周降至 ' + prevTier.name + '</span></div>';
      }
      const xpDelta = r.isUser ? (d.me || 0) : (d.bots && d.bots[r.name] ? d.bots[r.name] : 0);
      const rankShift = r.isUser && d.rankDelta
        ? (d.rankDelta < 0 ? '<span class="league-rank-shift up">↑' + Math.abs(d.rankDelta) + '</span>' : '<span class="league-rank-shift down">↓' + d.rankDelta + '</span>')
        : '';
      rowsHtml += '<div class="league-row' + (r.isUser ? ' me' : '') + (r.rank <= LEAGUE_PROMOTE ? ' top' : '') + (xpDelta > 0 ? ' bump' : '') + '">' +
        '<span class="league-rank-num ' + (r.rank <= LEAGUE_PROMOTE ? 'r' + r.rank : '') + '">' + r.rank + '</span>' +
        '<span class="league-avatar" style="background:' + r.color + '">' + esc(r.initial) + '</span>' +
        '<span class="league-name">' + esc(r.name) + (r.isUser ? '<em>你</em>' : '') + '</span>' +
        rankShift +
        (r.isUser && r.rank <= LEAGUE_PROMOTE ? '<span class="league-move up">' + (nextTier ? '晋级' : '领奖台') + '</span>' : '') +
        (r.isUser && tierIdx > 0 && r.rank >= demoteStart ? '<span class="league-move down">降级</span>' : '') +
        (xpDelta > 0 ? '<span class="league-delta">+' + xpDelta + '</span>' : '') +
        '<b class="league-xp">' + r.xp + ' XP</b></div>';
    });

    const ladderHtml = LEAGUE_TIERS.map(function (t, i) {
      return '<span class="ltb-step' + (i === tierIdx ? ' now' : '') + (i < tierIdx ? ' passed' : '') + '">' +
        '<span class="ltb-dot">' + icon(t.icon) + '</span><small>' + t.short + '</small></span>';
    }).join('');

    const last = user.league && user.league.lastResult;
    let lastHtml = '';
    if (last) {
      const lastMove = !last.participated ? '未参赛 · 段位保持不变'
        : last.promoted ? '晋级 ' + LEAGUE_TIERS[last.tierAfter].name
        : last.demoted ? '降至 ' + LEAGUE_TIERS[last.tierAfter].name
        : '保级成功';
      lastHtml = '<div class="league-last-card ' + (!last.participated ? 'none' : last.promoted ? 'up' : last.demoted ? 'down' : 'stay') + '">' +
        '<span class="llc-ico">' + icon(last.participated ? (last.promoted ? 'spark' : last.demoted ? 'chevron-down' : 'check') : 'clock') + '</span>' +
        '<div><strong>' + weekShortLabel(last.week) + ' 结算' + (last.participated ? ' · 第 ' + last.rank + ' 名 · ' + lastMove : ' · ' + lastMove) + '</strong>' +
        '<small>' + (last.participated ? '上周获得 ' + last.xp + ' XP · 奖励 +' + last.reward.gems + ' 宝石 · +' + last.reward.xp + ' XP 已自动到账' : '上周没有学习记录，本周开始学习就能参与结算') + '</small></div></div>';
    }

    const rewardRanks = [
      { label: '第 1 名', reward: leagueRewardForRank(1) },
      { label: '第 2 名', reward: leagueRewardForRank(2) },
      { label: '第 3 名', reward: leagueRewardForRank(3) },
      { label: '第 4-6 名', reward: leagueRewardForRank(4) },
      { label: '第 7-10 名', reward: leagueRewardForRank(10) }
    ];
    const rewardsHtml = '<div class="league-reward-card"><div class="lrc-head"><strong>每周结算奖励</strong><small>每周一按上周排名自动发放，需上周至少答过 1 题</small></div>' +
      '<div class="lrc-grid">' + rewardRanks.map(function (x) {
        return '<div class="lrc-item"><b>' + x.label + '</b><span>' + icon('gem') + x.reward.gems + '</span><small>+' + x.reward.xp + ' XP</small></div>';
      }).join('') + '</div></div>';

    const history = (user.league && user.league.history) || [];
    const historyHtml = history.length
      ? '<div class="league-history"><div class="lh-title">' + icon('clock') + ' 最近联赛战绩</div>' +
        history.slice(0, 4).map(function (h) {
          const t = LEAGUE_TIERS[h.tierAfter] || tier;
          const move = h.promoted ? '<em class="up">晋级</em>' : h.demoted ? '<em class="down">降级</em>' : '<em>保级</em>';
          return '<div class="lh-row"><span class="lh-week">' + weekShortLabel(h.week) + '</span><span class="lh-rank">#' + h.rank + '</span><span class="lh-tier" style="--tier-color:' + t.color + ';--tier-soft:' + t.soft + '">' + t.short + '</span>' + move + '<b>+' + (h.reward ? h.reward.gems : 0) + ' 宝石</b></div>';
        }).join('') + '</div>'
      : '';

    return '<div class="league-tier-banner' + (d.rankDelta ? ' bump' : '') + '" style="--tier-color:' + tier.color + ';--tier-soft:' + tier.soft + '">' +
        '<div class="ltb-top"><span class="ltb-medal">' + icon(tier.icon) + '</span>' +
        '<div class="ltb-main"><div class="ltb-title"><strong>' + tier.name + '</strong><span class="ltb-rank' + (d.rankDelta || d.me > 0 ? ' bump' : '') + '">本周排名 #' + me.rank + ' · ' + me.xp + ' XP</span></div>' +
        '<p>' + tier.desc + '</p></div></div>' +
        '<div class="ltb-ladder" aria-label="段位进度">' + ladderHtml + '</div>' +
      '</div>' +
      lastHtml +
      '<div class="league-list">' + rowsHtml + '</div>' +
      rewardsHtml +
      historyHtml +
      '<div class="league-note">' + icon('spark') + '<span>榜单里的其他 ' + LEAGUE_BOTS.length + ' 位学习伙伴是离线模拟的陪练角色，每 4 秒会有少量活跃变化；你的 XP 来自真实答题、任务和宝箱，段位与奖励保存在本机账号中。</span></div>';
  }

  function openLeague() {
    if (!state.user) return;
    checkLeagueSettlement();
    flushLeagueNotice();
    const tierIdx = getLeagueTier(state.user);
    const tier = LEAGUE_TIERS[tierIdx];
    openModal(
      '<div class="modal-head"><div><h2 class="modal-title">本周联赛</h2><p class="modal-sub">' + weekRangeLabel() + ' · 按本周获得的 XP 排名 · 前 ' + LEAGUE_PROMOTE + ' 名晋级，后 ' + LEAGUE_DEMOTE + ' 名降级</p></div>' +
      '<button class="modal-close" type="button" data-modal-close aria-label="关闭">' + icon('x') + '</button></div>' +
      '<div class="league-live-bar">' +
        '<span class="league-live-indicator" style="--tier-color:' + tier.color + ';--tier-soft:' + tier.soft + '"><i class="live-dot"></i>实时刷新中 · 每 ' + (LEAGUE_LIVE_MS / 1000) + ' 秒自动更新</span>' +
        '<span class="league-updated">上次更新 ' + formatLeagueClock(Date.now()) + '</span>' +
        '<button class="league-refresh-btn" type="button" data-league-refresh>' + icon('refresh') + ' 立即刷新</button>' +
      '</div>' +
      '<div id="leagueModalLive">' + renderLeagueModalLiveHtml(null) + '</div>' +
      '<div class="modal-actions"><button class="btn btn-primary" type="button" data-modal-close>继续加油</button></div>',
      { label: '本周联赛', className: 'modal-md league-modal' }
    );
    resetLeagueSnapshot();
    startLeagueTicker();
  }

  function openAiSettings() {
    const ai = (state.user.settings && state.user.settings.ai) || {};
    let provider = AI_PRESETS[ai.provider] ? ai.provider : 'custom';
    const current = {
      provider: provider,
      baseUrl: ai.baseUrl != null ? ai.baseUrl : AI_PRESETS[provider].baseUrl,
      model: ai.model != null ? ai.model : AI_PRESETS[provider].model,
      apiKey: ai.apiKey || ''
    };

    openModal(
      '<div class="modal-head"><div><h2 class="modal-title">AI 出题设置</h2>' +
      '<p class="modal-sub">接入任意 OpenAI 兼容的 Chat Completions 接口。设置只保存在这台设备的浏览器里。</p></div>' +
      '<button class="modal-close" type="button" data-modal-close aria-label="关闭">' + icon('x') + '</button></div>' +
      '<div class="field"><label>服务商</label><div class="ai-presets" id="aiPresets">' +
      Object.keys(AI_PRESETS).map(function (id) {
        return '<button class="ai-preset' + (id === current.provider ? ' active' : '') + '" type="button" data-ai-provider="' + id + '">' + AI_PRESETS[id].name + '</button>';
      }).join('') +
      '</div></div>' +
      '<div id="aiSettingsError" class="auth-error hidden" role="alert"></div>' +
      '<div class="field"><label for="aiBaseUrl">接口地址 Base URL</label><div class="input-wrap no-icon">' +
      '<input id="aiBaseUrl" type="url" placeholder="https://api.example.com/v1" value="' + esc(current.baseUrl) + '" spellcheck="false" autocomplete="off">' +
      '</div><p class="field-hint">填到 /v1 即可，小光会自动拼接 /chat/completions；如果地址已经包含则不会重复。</p></div>' +
      '<div class="field"><label for="aiModel">模型名称</label><div class="input-wrap no-icon">' +
      '<input id="aiModel" type="text" placeholder="例如 deepseek-chat" value="' + esc(current.model) + '" spellcheck="false" autocomplete="off">' +
      '</div></div>' +
      '<div class="field"><label for="aiKey">API Key</label><div class="input-wrap has-toggle">' + icon('key').replace('class="icon"', 'class="icon field-ico"') +
      '<input id="aiKey" type="password" placeholder="粘贴你的 API Key" value="' + esc(current.apiKey) + '" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="input-action" data-toggle-pw="aiKey" aria-label="显示 API Key">' + icon('eye') + '</button>' +
      '</div><p class="field-hint">只保存在本机 localStorage，仅用于从浏览器直接请求上面的接口。</p></div>' +
      '<div class="ai-note">' + icon('lock') + '<span>词光是纯前端应用，没有自己的服务器，所以 Key 不会上传到我们这里；请不要在公共电脑上保存自己的 Key。若直接双击打开 HTML（file://），部分服务商的跨域策略可能拒绝浏览器直连，此时可改用本地服务器访问，或使用「灵感组题」。</span></div>' +
      '<div class="ai-modal-actions">' +
      '<button class="btn btn-primary" id="aiSave" type="button">保存设置</button>' +
      '<button class="btn btn-ghost" type="button" data-modal-close>取消</button>' +
      (current.apiKey ? '<button class="btn-link-danger" id="aiClear" type="button">清除配置</button>' : '') +
      '</div>',
      { label: 'AI 出题设置' }
    );

    const presetsEl = $('#aiPresets');
    const baseEl = $('#aiBaseUrl');
    const modelEl = $('#aiModel');
    const keyEl = $('#aiKey');
    const errEl = $('#aiSettingsError');
    function setErr(msg) {
      if (!errEl) return;
      errEl.innerHTML = icon('x') + '<span>' + esc(msg) + '</span>';
      errEl.classList.remove('hidden');
    }
    if (presetsEl) {
      presetsEl.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-ai-provider]');
        if (!btn) return;
        provider = btn.getAttribute('data-ai-provider');
        const preset = AI_PRESETS[provider] || AI_PRESETS.custom;
        $$('.ai-preset', presetsEl).forEach(function (b) { b.classList.toggle('active', b === btn); });
        if (provider === 'custom') {
          baseEl.value = '';
          modelEl.value = '';
          baseEl.focus();
        } else {
          baseEl.value = preset.baseUrl;
          modelEl.value = preset.model;
        }
        if (errEl) errEl.classList.add('hidden');
      });
    }
    const saveBtn = $('#aiSave');
    if (saveBtn) saveBtn.addEventListener('click', function () {
      const baseUrl = (baseEl.value || '').trim().replace(/\/+$/, '');
      const model = (modelEl.value || '').trim();
      const apiKey = (keyEl.value || '').trim();
      if (!/^https?:\/\//i.test(baseUrl)) { setErr('接口地址需要以 http:// 或 https:// 开头，例如 https://api.deepseek.com/v1。'); return; }
      if (!model) { setErr('请填写模型名称，例如 deepseek-chat。'); return; }
      if (!apiKey) { setErr('请填写 API Key，或点击「取消」保留当前配置。'); return; }
      state.user.settings.ai = { provider: provider, baseUrl: baseUrl, model: model, apiKey: apiKey };
      saveProfiles();
      hideModal();
      syncAfterSettingsChange();
      toast('AI 配置已保存，可以开始出题啦。', 'ok');
    });
    const clearBtn = $('#aiClear');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      const preset = AI_PRESETS[provider] || AI_PRESETS.custom;
      state.user.settings.ai = { provider: provider, baseUrl: preset.baseUrl, model: preset.model, apiKey: '' };
      saveProfiles();
      hideModal();
      syncAfterSettingsChange();
      toast('已清除 AI 配置，Key 不再保存在本机。', 'ok');
    });
  }

  function syncAfterSettingsChange() {
    if (state.view === 'bank') {
      state.studio.error = null;
      renderApp();
    } else if (state.view === 'profile') {
      renderApp();
    } else {
      syncShell();
    }
  }

  /* =====================================================
     16. 动效、声音与提示
     ===================================================== */
  let audioCtx = null;

  function playSound(kind) {
    if (!state.user || (state.user.settings && state.user.settings.sound === false)) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
      let notes;
      if (kind === 'correct') notes = [[660, 0, 0.09], [880, 0.085, 0.14]];
      else if (kind === 'wrong') notes = [[220, 0, 0.16], [175, 0.12, 0.18]];
      else notes = [[523.25, 0, 0.13], [659.25, 0.11, 0.13], [783.99, 0.22, 0.13], [1046.5, 0.33, 0.28]];
      const t0 = audioCtx.currentTime + 0.02;
      notes.forEach(function (n) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === 'wrong' ? 'triangle' : 'sine';
        osc.frequency.value = n[0];
        const start = t0 + n[1];
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(kind === 'wrong' ? 0.07 : 0.1, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n[2]);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + n[2] + 0.04);
      });
    } catch (e) { /* 声音失败不影响学习 */ }
  }

  function speak(text, lang) {
    if (!text || !canSpeak()) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = (LANGUAGES[lang] || LANGUAGES.en).speech;
      u.rate = 0.88;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function burstConfetti(count) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = $('#confettiRoot');
    if (!root) return;
    const colors = ['#2447E8', '#FF6B4A', '#C8F169', '#FFD35C', '#FFB7D5', '#9EE6C4', '#1C1A17', '#FFFDF8'];
    const total = count || 36;
    for (let i = 0; i < total; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = (Math.random() * 100) + 'vw';
      piece.style.background = colors[i % colors.length];
      piece.style.width = (6 + Math.random() * 5).toFixed(0) + 'px';
      piece.style.height = (10 + Math.random() * 8).toFixed(0) + 'px';
      piece.style.borderRadius = Math.random() > 0.62 ? '50%' : '2px';
      piece.style.setProperty('--x', (Math.random() * 260 - 130).toFixed(0) + 'px');
      piece.style.setProperty('--r', (Math.random() * 900 - 450).toFixed(0) + 'deg');
      piece.style.setProperty('--dur', (1.25 + Math.random() * 0.75).toFixed(2) + 's');
      piece.style.setProperty('--delay', (Math.random() * 0.15).toFixed(2) + 's');
      root.appendChild(piece);
      setTimeout(function () { piece.remove(); }, 2500);
    }
  }

  function clearToasts() {
    const root = $('#toastRoot');
    if (root) root.innerHTML = '';
  }

  function toast(message, type) {
    const root = $('#toastRoot');
    if (!root) return;
    const kind = type || 'ok';
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    const ico = kind === 'error' ? 'x' : kind === 'warn' ? 'spark' : 'check';
    el.innerHTML = icon(ico) + '<span>' + esc(message) + '</span>';
    root.appendChild(el);
    while (root.children.length > 3) root.firstElementChild.remove();
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { el.remove(); }, 260);
    }, 2600);
  }

  /* =====================================================
     17. 全局事件与启动
     ===================================================== */
  function bindGlobalEvents() {
    // 登录 / 注册 tab
    $$('.auth-tab').forEach(function (btn) {
      btn.addEventListener('click', function () { switchAuthTab(btn.getAttribute('data-auth-tab')); });
    });
    const demoBtn = $('#demoBtn');
    if (demoBtn) demoBtn.addEventListener('click', enterDemo);
    const onboardingLogout = $('#onboardingLogout');
    if (onboardingLogout) onboardingLogout.addEventListener('click', logout);

    // 语言菜单
    const langTrigger = $('#langTrigger');
    if (langTrigger) langTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleLangMenu();
    });
    const langMenu = $('#langMenu');
    if (langMenu) langMenu.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-lang-pick]');
      if (!btn) return;
      switchLanguage(btn.getAttribute('data-lang-pick'));
    });

    document.addEventListener('click', function (e) {
      // 关闭语言菜单
      if (!e.target.closest('.lang-switch')) closeLangMenu();

      // 页面跳转
      const navEl = e.target.closest('[data-nav]');
      if (navEl && state.user && !$('#appShell').classList.contains('hidden')) {
        e.preventDefault();
        navigate(navEl.getAttribute('data-nav'));
        return;
      }

      // 密码 / Key 显隐
      const toggle = e.target.closest('[data-toggle-pw]');
      if (toggle) {
        const input = $('#' + toggle.getAttribute('data-toggle-pw'));
        if (input) {
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          toggle.innerHTML = icon(show ? 'eye-off' : 'eye');
          toggle.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
        }
        return;
      }

      // 弹窗关闭
      if (e.target.closest('[data-modal-close]')) {
        closeModal();
        return;
      }

      // 排行榜立即刷新
      if (e.target.closest('[data-league-refresh]')) {
        e.preventDefault();
        manualLeagueRefresh();
        return;
      }

      // 小铺 / 联赛
      if (e.target.closest('[data-open-shop]')) {
        e.preventDefault();
        closeLangMenu();
        openShop();
        return;
      }
      if (e.target.closest('[data-open-league]')) {
        e.preventDefault();
        closeLangMenu();
        openLeague();
        return;
      }

      // 朗读
      const speakEl = e.target.closest('[data-speak]');
      if (speakEl) {
        e.preventDefault();
        speak(speakEl.getAttribute('data-speak'), speakEl.getAttribute('data-lang') || currentLang());
      }
    });

    // 键盘
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!$('#modalRoot').classList.contains('hidden')) { closeModal(); return; }
        if (!closeLangMenu) return;
        closeLangMenu();
        return;
      }
      const s = state.session;
      if (!s || s.finished || $('#practiceScreen').classList.contains('hidden')) return;
      if (!$('#modalRoot').classList.contains('hidden')) return;
      const q = s.questions[s.index];
      if (!q) return;
      const target = e.target;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (e.key === 'Enter') {
        if (isTyping) {
          if (q.type === 'spell' && !s.answered) {
            e.preventDefault();
            submitSpellAnswer();
          }
          return;
        }
        if (s.answered) { e.preventDefault(); nextQuestion(); }
        else if (q.type === 'spell') { e.preventDefault(); submitSpellAnswer(); }
        return;
      }
      if (!isTyping && !s.answered && q.type !== 'spell') {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && q.options && q.options[idx] != null) {
          e.preventDefault();
          answerQuestion(q.options[idx]);
        }
      }
    });
  }

  function renderAuth() {
    showScreen('auth');
    closeLangMenu();
    $$('.auth-tab').forEach(function (b) {
      const active = b.getAttribute('data-auth-tab') === state.authTab;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderAuthForm();
  }

  function init() {
    const users = readJSON(STORAGE.users, []);
    state.users = Array.isArray(users) ? users : [];
    const profiles = readJSON(STORAGE.profiles, {});
    state.profiles = profiles && typeof profiles === 'object' ? profiles : {};
    bindGlobalEvents();

    let sessionId = readJSON(STORAGE.session, null);
    if (sessionId && typeof sessionId === 'object') sessionId = sessionId.userId || null;
    const user = sessionId ? state.users.find(function (u) { return u.id === sessionId; }) : null;
    if (user) {
      state.userId = user.id;
      state.user = hydrateProfile(user);
      state.profiles[user.id] = state.user;
      ensureDaily(state.user);
      if (state.user.language && LEXICON[state.user.language]) {
        ensureStarterPack(state.user, state.user.language);
        ensurePath(state.user, state.user.language);
        saveProfiles();
        enterApp('home');
      } else {
        showOnboarding();
      }
    } else {
      renderAuth();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
