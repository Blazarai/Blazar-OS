
(function(){
  "use strict";
  var $ = function(s, r){ return (r||document).querySelector(s); };

  /* ---------- storage (browser-local only) ---------- */
  var mem = {};
  var store = {
    get: function(k, fallback){
      try {
        var v = window.localStorage.getItem("blazaros." + k);
        return v === null ? fallback : JSON.parse(v);
      } catch(e){ return (k in mem) ? mem[k] : fallback; }
    },
    set: function(k, v){
      mem[k] = v;
      try { window.localStorage.setItem("blazaros." + k, JSON.stringify(v)); } catch(e){}
    },
    clearAll: function(){
      mem = {};
      try {
        var keys = [];
        for (var i = 0; i < window.localStorage.length; i++){
          var k = window.localStorage.key(i);
          if (k && k.indexOf("blazaros.") === 0) keys.push(k);
        }
        keys.forEach(function(k){ window.localStorage.removeItem(k); });
      } catch(e){}
    }
  };

  /* ---------- seeded daily randomness ---------- */
  function seedFrom(str){
    var h = 2166136261;
    for (var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed){
    var a = seed;
    return function(){
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var now0 = new Date();
  var dayKey = now0.getFullYear() + "-" + (now0.getMonth()+1) + "-" + now0.getDate();
  var dayRand = rng(seedFrom("blazar-" + dayKey));

  /* ---------- languages ---------- */
  var LANGUAGES = [
    { id:"zh-CN", name:"简体中文" },
    { id:"zh-TW", name:"繁體中文" },
    { id:"en",    name:"English" },
    { id:"ja",    name:"日本語" },
    { id:"de",    name:"Deutsch" },
    { id:"ru",    name:"Русский" },
    { id:"es",    name:"Español" },
    { id:"ko",    name:"한국어" }
  ];
  var I18N = {
  "zh-CN": {
    app_todo:"待办", app_notes:"笔记", app_sites:"常用网站", app_news:"每日新闻", app_memory:"记忆星图", app_toolbox:"工具箱", app_settings:"设置", app_sponsor:"预留星球",
    hint_todo:"星球任务", hint_notes:"航行日志", hint_sites:"飞船港口", hint_news:"LLM 生成", hint_memory:"即将接入", hint_toolbox:"即将接入", hint_settings:"飞船控制台",
    openApp:"打开{name}", sponsorAria:"预留星球说明", desktopApps:"桌面应用", startMenu:"开始菜单", openWindows:"已打开的窗口",
    searchAria:"搜索或输入网址", searchGo:"出发", engineChoose:"选择搜索引擎，当前 {name}", engineTitle:"搜索引擎：{name}（点击切换）",
    engineMenu:"选择搜索引擎", searchPlaceholder:"用 {name} 搜索，或输入网址…", baidu:"百度", selectMenu:"选择",
    signalLabel:"今日宇宙信号", greetNight:"夜深了，船长。", greetMorning:"早上好，船长。", greetLateMorning:"上午好，船长。",
    greetNoon:"中午好，船长。", greetAfternoon:"下午好，船长。", greetEvening:"晚上好，船长。", clockAria:"当前时间 {time}",
    menuSubtitle:"像素宇宙桌面 · 原型", menuFoot:"数据只存本地浏览器，不上传。",
    minimize:"最小化", close:"关闭", switchWindow:"切换到{name}窗口",
    todoPlaceholder:"写下一件要做的事…", todoAria:"新待办", add:"添加",
    todoEmpty:"轨道很干净，还没有待办。<br/>写下第一件小事吧。", markDone:"标记完成", deleteTodo:"删除这条待办",
    todoCount:"还剩 {left} 件 · 共 {total} 件", clearDone:"清除已完成",
    notePlaceholder:"航行日志：随手记点什么…\n打字即自动保存，只存在这台浏览器里。", noteAria:"笔记",
    savedLocal:"已保存到本地", savedLocalOk:"已保存到本地 ✓", saving:"保存中…", chars:"{n} 字",
    siteName:"名称", siteUrl:"网址，如 example.com", siteNameAria:"网站名称", siteUrlAria:"网站网址",
    sitesNote:"点星球港口在新标签打开；✕ 删除。列表只存在本地浏览器。", sitesEmpty:"港口空空如也，在下面添加你的常用网站。",
    deleteSite:"删除 {name}",
    soonBadge:"即将接入",
    memoryIntro:"把你的 Agent 记忆变成一张像素宇宙星图：偏好是星核，项目是星球，过期记忆沉进黑洞。",
    memoryFeat1:"粘贴或拖入 MEMORY.md，本地生成星图", memoryFeat2:"记忆健康分：冲突 / 过期 / 重复一目了然", memoryFeat3:"下载分享卡，嵌入 GitHub README",
    memoryNote:"原型阶段这里只是入口占位，星图本体还没有接进来。",
    toolboxIntro:"飞船上的仪器舱：一排打开就能用的像素小工具，全部在浏览器里运行。",
    toolboxFeat1:"图片转像素画、像素文字生成", toolboxFeat2:"像素头像、像素二维码", toolboxFeat3:"图片压缩与格式互转",
    toolboxNote:"原型阶段这里只是入口占位，工具还没有接进来。",
    sponsorBadge:"预留位", sponsorP1:"桌面角落这颗小星球是<b>预留位置</b>。",
    sponsorP2:"现在是原型占位，不挡时钟、不挡图标，点开只看这段说明，不会跳转到任何页面。",
    newsNote:"以下内容由你在设置里所选的 LLM 生成，不是实时抓取的新闻源。模型可能没有实时联网，结果仅供参考，重要信息请核对原始来源。",
    newsFetch:"获取今日新闻", newsGotoSettings:"去设置填写 API", newsRefresh:"刷新重新获取",
    newsModel:"模型：{model}", newsFetchedAt:"获取于 {time}", newsCacheNote:"今日缓存，点「刷新重新获取」可更新",
    newsGuideTitle:"还没配置 LLM API，暂时没有今日新闻。",
    newsGuideBody:"到「设置」填入 API 地址、API Key 和模型名，<br/>再回来点「获取今日新闻」。",
    newsConfigured:"API 已配置（模型：{model}）。点下面按钮，生成今天的新闻摘要。",
    newsNeedKey:"请先到「设置」填写 API Key。",
    newsBadEndpointTitle:"API 地址不对",
    newsBadEndpoint:"请检查设置里的 API 地址，应为 https://…/v1/chat/completions 这类 OpenAI 兼容接口地址。",
    newsRequesting:"正在向 LLM 请求", newsRequestDirect:"请求直达 {host}，Key 不经过任何自有服务器。",
    newsSuccess:"已获取并缓存到本地，今天重复打开直接显示这份。",
    newsRefreshFail:"刷新失败，仍显示今日缓存。{detail}",
    newsNoFake:"没有生成新闻，也没有用假内容充数。修正配置后可重试。",
    newsFailTitle:"获取失败",
    newsInterfaceError:"接口返回 {status}{msg}。{hint}",
    hintAuth:"多半是 API Key 错误或无权限，请检查 Key 是否填对、是否过期。",
    hintNotFound:"请检查 API 地址和模型名是否正确，该地址下可能没有这个模型。",
    hintRate:"请求太频繁或额度不足，稍后再试，或检查账户额度。",
    hintGeneric:"请检查 API 地址、Key 和模型名后重试。",
    newsEmptyContent:"接口返回了空内容。请确认模型名正确，或换一个模型再试。",
    newsTimeout:"请求超过 60 秒没返回。请检查网络和 API 地址，或换一个响应更快的模型。",
    newsNetwork:"浏览器没能连上该 API。常见原因：地址写错、网络不通，或该 API 不允许浏览器跨域（CORS）直连。请检查地址；若服务商不开放跨域，需要换一个允许浏览器直连的 OpenAI 兼容接口。",
    newsUnknown:"未知错误，请检查 API 地址、Key 和模型名后重试。",
    newsSystem:"你是 Blazar OS 的每日新闻助手，输出简洁、克制、诚实的简体中文摘要。",
    newsPrompt:"今天是{date}。请用简体中文生成一份简洁的每日新闻摘要。\n格式要求：纯文本，分【科技/AI】【世界】【财经】【生活】四个小节，每节 2-3 条，每条以「·」开头、只写一两句，不要 Markdown 表格，不要长篇大论，不要编造链接。\n诚实要求：如果你有实时联网能力，请基于今天的最新信息；如果你没有实时联网、无法确认今天发生的具体事件，请在开头用一句话明确说明这一点，不要编造具体事件、数字、人名或股价，改为给出各领域今日值得关注的主题与趋势观察，并标明这不是已确认的实时新闻。",
    settingsGeneral:"通用", language:"语言 / Language", languageDesc:"整个桌面的显示语言，立即生效",
    theme:"主题", themeDesc:"桌面外观：黑或白", themeDark:"■ 黑", themeLight:"□ 白",
    signalRow:"今日宇宙信号", signalDesc:"每天自动换一句",
    llmTitle:"LLM API · 每日新闻",
    llmDesc:"填入你自己的 OpenAI 兼容接口，「每日新闻」会用它生成当天摘要。Key 只存这台浏览器的本地存储，不上传到任何自有服务器；请求从浏览器直达你填的 API 地址。",
    apiEndpoint:"API 地址", endpointDesc:"完整地址如 https://api.openai.com/v1/chat/completions；只填到 /v1 也可以，会自动补全。",
    apiKey:"API Key", keyDesc:"只保存在本地。共用电脑上用完请点「清除 Key」。",
    modelName:"模型名", modelDesc:"接口支持的模型名称，如 gpt-4o-mini",
    configActions:"配置操作", configActionsDesc:"保存配置，或打开每日新闻",
    saveConfig:"保存配置", clearKey:"清除 Key", openNews:"打开每日新闻",
    privacyTitle:"隐私",
    privacyBody:"待办、笔记、常用网站、主题、语言、搜索引擎选择、LLM 配置和当日新闻缓存只保存在这台浏览器的本地存储里，不上传自有服务器，不需要账号。清掉浏览器数据，它们就一起消失。新闻请求只发往你填写的 API 地址。",
    localData:"本地数据", localDataDesc:"清空这台浏览器里保存的全部 Blazar OS 数据",
    clearAll:"清空全部", confirmClear:"再点一次确认清空", cleared:"已清空 ✓",
    settingsFoot:"Blazar OS 原型 · 长得像 OS 的像素宇宙新标签页。正式版将打包为浏览器插件，桌面每天自动换星图与信号。",
    savedWithKey:"已保存到本地 ✓ 现在可以打开「每日新闻」获取摘要。",
    savedNoKey:"已保存到本地 ✓ 还没填 Key，填好后才能获取新闻。",
    keyCleared:"Key 已从本地清除 ✓ 地址和模型名保留。"
  },
  "zh-TW": {
    app_todo:"待辦", app_notes:"筆記", app_sites:"常用網站", app_news:"每日新聞", app_memory:"記憶星圖", app_toolbox:"工具箱", app_settings:"設定", app_sponsor:"預留星球",
    hint_todo:"星球任務", hint_notes:"航行日誌", hint_sites:"飛船港口", hint_news:"LLM 生成", hint_memory:"即將接入", hint_toolbox:"即將接入", hint_settings:"飛船控制台",
    openApp:"打開{name}", sponsorAria:"預留星球說明", desktopApps:"桌面應用", startMenu:"開始選單", openWindows:"已打開的視窗",
    searchAria:"搜尋或輸入網址", searchGo:"出發", engineChoose:"選擇搜尋引擎，目前 {name}", engineTitle:"搜尋引擎：{name}（點擊切換）",
    engineMenu:"選擇搜尋引擎", searchPlaceholder:"用 {name} 搜尋，或輸入網址…", baidu:"百度", selectMenu:"選擇",
    signalLabel:"今日宇宙訊號", greetNight:"夜深了，船長。", greetMorning:"早安，船長。", greetLateMorning:"上午好，船長。",
    greetNoon:"午安，船長。", greetAfternoon:"下午好，船長。", greetEvening:"晚安，船長。", clockAria:"目前時間 {time}",
    menuSubtitle:"像素宇宙桌面 · 原型", menuFoot:"資料只存本機瀏覽器，不上傳。",
    minimize:"最小化", close:"關閉", switchWindow:"切換到{name}視窗",
    todoPlaceholder:"寫下一件要做的事…", todoAria:"新待辦", add:"新增",
    todoEmpty:"軌道很乾淨，還沒有待辦。<br/>寫下第一件小事吧。", markDone:"標記完成", deleteTodo:"刪除這條待辦",
    todoCount:"還剩 {left} 件 · 共 {total} 件", clearDone:"清除已完成",
    notePlaceholder:"航行日誌：隨手記點什麼…\n打字即自動儲存，只存在這台瀏覽器裡。", noteAria:"筆記",
    savedLocal:"已儲存到本機", savedLocalOk:"已儲存到本機 ✓", saving:"儲存中…", chars:"{n} 字",
    siteName:"名稱", siteUrl:"網址，如 example.com", siteNameAria:"網站名稱", siteUrlAria:"網站網址",
    sitesNote:"點星球港口在新分頁打開；✕ 刪除。列表只存在本機瀏覽器。", sitesEmpty:"港口空空如也，在下面新增你的常用網站。",
    deleteSite:"刪除 {name}",
    soonBadge:"即將接入",
    memoryIntro:"把你的 Agent 記憶變成一張像素宇宙星圖：偏好是星核，專案是星球，過期記憶沉進黑洞。",
    memoryFeat1:"貼上或拖入 MEMORY.md，本機生成星圖", memoryFeat2:"記憶健康分：衝突 / 過期 / 重複一目了然", memoryFeat3:"下載分享卡，嵌入 GitHub README",
    memoryNote:"原型階段這裡只是入口佔位，星圖本體還沒有接進來。",
    toolboxIntro:"飛船上的儀器艙：一排打開就能用的像素小工具，全部在瀏覽器裡運行。",
    toolboxFeat1:"圖片轉像素畫、像素文字生成", toolboxFeat2:"像素頭像、像素 QR Code", toolboxFeat3:"圖片壓縮與格式互轉",
    toolboxNote:"原型階段這裡只是入口佔位，工具還沒有接進來。",
    sponsorBadge:"預留位", sponsorP1:"桌面角落這顆小星球是<b>預留位置</b>。",
    sponsorP2:"現在是原型佔位，不擋時鐘、不擋圖示，點開只看這段說明，不會跳轉到任何頁面。",
    newsNote:"以下內容由你在設定裡所選的 LLM 生成，不是即時抓取的新聞源。模型可能沒有即時連網，結果僅供參考，重要資訊請核對原始來源。",
    newsFetch:"取得今日新聞", newsGotoSettings:"去設定填寫 API", newsRefresh:"重新取得",
    newsModel:"模型：{model}", newsFetchedAt:"取得於 {time}", newsCacheNote:"今日快取，點「重新取得」可更新",
    newsGuideTitle:"還沒設定 LLM API，暫時沒有今日新聞。",
    newsGuideBody:"到「設定」填入 API 地址、API Key 和模型名，<br/>再回來點「取得今日新聞」。",
    newsConfigured:"API 已設定（模型：{model}）。點下面按鈕，生成今天的新聞摘要。",
    newsNeedKey:"請先到「設定」填寫 API Key。",
    newsBadEndpointTitle:"API 地址不對",
    newsBadEndpoint:"請檢查設定裡的 API 地址，應為 https://…/v1/chat/completions 這類 OpenAI 相容介面地址。",
    newsRequesting:"正在向 LLM 請求", newsRequestDirect:"請求直達 {host}，Key 不經過任何自有伺服器。",
    newsSuccess:"已取得並快取到本機，今天重複打開直接顯示這份。",
    newsRefreshFail:"重新取得失敗，仍顯示今日快取。{detail}",
    newsNoFake:"沒有生成新聞，也沒有用假內容充數。修正設定後可重試。",
    newsFailTitle:"取得失敗",
    newsInterfaceError:"介面回傳 {status}{msg}。{hint}",
    hintAuth:"多半是 API Key 錯誤或無權限，請檢查 Key 是否填對、是否過期。",
    hintNotFound:"請檢查 API 地址和模型名是否正確，該地址下可能沒有這個模型。",
    hintRate:"請求太頻繁或額度不足，稍後再試，或檢查帳戶額度。",
    hintGeneric:"請檢查 API 地址、Key 和模型名後重試。",
    newsEmptyContent:"介面回傳了空內容。請確認模型名正確，或換一個模型再試。",
    newsTimeout:"請求超過 60 秒沒回傳。請檢查網路和 API 地址，或換一個回應更快的模型。",
    newsNetwork:"瀏覽器沒能連上該 API。常見原因：地址寫錯、網路不通，或該 API 不允許瀏覽器跨域（CORS）直連。請檢查地址；若服務商不開放跨域，需要換一個允許瀏覽器直連的 OpenAI 相容介面。",
    newsUnknown:"未知錯誤，請檢查 API 地址、Key 和模型名後重試。",
    newsSystem:"你是 Blazar OS 的每日新聞助手，輸出簡潔、克制、誠實的繁體中文摘要。",
    newsPrompt:"今天是{date}。請用繁體中文生成一份簡潔的每日新聞摘要。\n格式要求：純文字，分【科技/AI】【世界】【財經】【生活】四個小節，每節 2-3 條，每條以「·」開頭、只寫一兩句，不要 Markdown 表格，不要長篇大論，不要編造連結。\n誠實要求：如果你有即時連網能力，請基於今天的最新資訊；如果你沒有即時連網、無法確認今天發生的具體事件，請在開頭用一句話明確說明這一點，不要編造具體事件、數字、人名或股價，改為給出各領域今日值得關注的主題與趨勢觀察，並標明這不是已確認的即時新聞。",
    settingsGeneral:"通用", language:"語言 / Language", languageDesc:"整個桌面的顯示語言，立即生效",
    theme:"主題", themeDesc:"桌面外觀：黑或白", themeDark:"■ 黑", themeLight:"□ 白",
    signalRow:"今日宇宙訊號", signalDesc:"每天自動換一句",
    llmTitle:"LLM API · 每日新聞",
    llmDesc:"填入你自己的 OpenAI 相容介面，「每日新聞」會用它生成當天摘要。Key 只存這台瀏覽器的本機儲存，不上傳到任何自有伺服器；請求從瀏覽器直達你填的 API 地址。",
    apiEndpoint:"API 地址", endpointDesc:"完整地址如 https://api.openai.com/v1/chat/completions；只填到 /v1 也可以，會自動補全。",
    apiKey:"API Key", keyDesc:"只儲存在本機。共用電腦上用完請點「清除 Key」。",
    modelName:"模型名", modelDesc:"介面支援的模型名稱，如 gpt-4o-mini",
    configActions:"設定操作", configActionsDesc:"儲存設定，或打開每日新聞",
    saveConfig:"儲存設定", clearKey:"清除 Key", openNews:"打開每日新聞",
    privacyTitle:"隱私",
    privacyBody:"待辦、筆記、常用網站、主題、語言、搜尋引擎選擇、LLM 設定和當日新聞快取只儲存在這台瀏覽器的本機儲存裡，不上傳自有伺服器，不需要帳號。清掉瀏覽器資料，它們就一起消失。新聞請求只發往你填寫的 API 地址。",
    localData:"本機資料", localDataDesc:"清空這台瀏覽器裡儲存的全部 Blazar OS 資料",
    clearAll:"清空全部", confirmClear:"再點一次確認清空", cleared:"已清空 ✓",
    settingsFoot:"Blazar OS 原型 · 長得像 OS 的像素宇宙新分頁。正式版將打包為瀏覽器插件，桌面每天自動換星圖與訊號。",
    savedWithKey:"已儲存到本機 ✓ 現在可以打開「每日新聞」取得摘要。",
    savedNoKey:"已儲存到本機 ✓ 還沒填 Key，填好後才能取得新聞。",
    keyCleared:"Key 已從本機清除 ✓ 地址和模型名保留。"
  }
  };
  I18N.en = {
    app_todo:"To-do", app_notes:"Notes", app_sites:"Websites", app_news:"Daily News", app_memory:"Memory Map", app_toolbox:"Toolbox", app_settings:"Settings", app_sponsor:"Reserved Planet",
    hint_todo:"Planet tasks", hint_notes:"Ship's log", hint_sites:"Spaceport", hint_news:"By your LLM", hint_memory:"Coming soon", hint_toolbox:"Coming soon", hint_settings:"Control deck",
    openApp:"Open {name}", sponsorAria:"About the reserved planet", desktopApps:"Desktop apps", startMenu:"Start menu", openWindows:"Open windows",
    searchAria:"Search or enter a URL", searchGo:"Go", engineChoose:"Choose search engine, current: {name}", engineTitle:"Search engine: {name} (click to change)",
    engineMenu:"Choose search engine", searchPlaceholder:"Search with {name}, or enter a URL…", baidu:"Baidu", selectMenu:"Select",
    signalLabel:"Today's cosmic signal", greetNight:"It's late, Captain.", greetMorning:"Good morning, Captain.", greetLateMorning:"Good morning, Captain.",
    greetNoon:"Good midday, Captain.", greetAfternoon:"Good afternoon, Captain.", greetEvening:"Good evening, Captain.", clockAria:"Current time {time}",
    menuSubtitle:"Pixel universe desktop · Prototype", menuFoot:"Data stays in this browser. Nothing is uploaded.",
    minimize:"Minimize", close:"Close", switchWindow:"Switch to the {name} window",
    todoPlaceholder:"Write down something to do…", todoAria:"New to-do", add:"Add",
    todoEmpty:"Your orbit is clear — no to-dos yet.<br/>Write down the first small thing.", markDone:"Mark as done", deleteTodo:"Delete this to-do",
    todoCount:"{left} left · {total} total", clearDone:"Clear completed",
    notePlaceholder:"Ship's log: jot anything down…\nSaves as you type, only in this browser.", noteAria:"Notes",
    savedLocal:"Saved locally", savedLocalOk:"Saved locally ✓", saving:"Saving…", chars:"{n} characters",
    siteName:"Name", siteUrl:"URL, e.g. example.com", siteNameAria:"Website name", siteUrlAria:"Website URL",
    sitesNote:"Click a planet port to open it in a new tab; ✕ removes it. The list stays in this browser.", sitesEmpty:"The port is empty. Add your favourite websites below.",
    deleteSite:"Remove {name}",
    soonBadge:"Coming soon",
    memoryIntro:"Turn your agent's memory into a pixel universe map: preferences are the core, projects are planets, stale memories sink into a black hole.",
    memoryFeat1:"Paste or drop MEMORY.md; the map is built locally", memoryFeat2:"Memory health score: conflicts, staleness and duplicates at a glance", memoryFeat3:"Download a share card and embed it in your GitHub README",
    memoryNote:"In this prototype this is only an entry placeholder — the map itself isn't connected yet.",
    toolboxIntro:"The ship's instrument bay: a row of pixel tools that run entirely in your browser.",
    toolboxFeat1:"Photo-to-pixel-art and pixel text generator", toolboxFeat2:"Pixel avatars and pixel QR codes", toolboxFeat3:"Image compression and format conversion",
    toolboxNote:"In this prototype this is only an entry placeholder — the tools aren't connected yet.",
    sponsorBadge:"Reserved", sponsorP1:"The little planet in the corner of the desktop is a <b>reserved spot</b>.",
    sponsorP2:"For now it's a prototype placeholder. It doesn't cover the clock or icons, and clicking it only shows this note — it never navigates anywhere.",
    newsNote:"The text below is generated by the LLM you configured in Settings, not fetched from a live news source. The model may not have real-time web access, so treat it as a reference and check original sources for anything important.",
    newsFetch:"Get today's news", newsGotoSettings:"Set up the API in Settings", newsRefresh:"Refresh",
    newsModel:"Model: {model}", newsFetchedAt:"Fetched at {time}", newsCacheNote:"Cached for today — Refresh to update",
    newsGuideTitle:"No LLM API configured yet, so there's no news for today.",
    newsGuideBody:"Add an API endpoint, API key and model name in Settings,<br/>then come back and tap “Get today's news”.",
    newsConfigured:"API configured (model: {model}). Tap the button below to generate today's news summary.",
    newsNeedKey:"Please add your API key in Settings first.",
    newsBadEndpointTitle:"That API endpoint doesn't look right",
    newsBadEndpoint:"Check the API endpoint in Settings. It should be an OpenAI-compatible address like https://…/v1/chat/completions.",
    newsRequesting:"Asking your LLM", newsRequestDirect:"The request goes straight to {host}; your key never passes through our servers.",
    newsSuccess:"Fetched and cached locally. Reopening today shows this copy.",
    newsRefreshFail:"Refresh failed; still showing today's cache. {detail}",
    newsNoFake:"No news was generated, and nothing fake was substituted. Fix the configuration and try again.",
    newsFailTitle:"Fetch failed",
    newsInterfaceError:"The API returned {status}{msg}. {hint}",
    hintAuth:"This is usually a wrong or unauthorized API key. Check that the key is correct and hasn't expired.",
    hintNotFound:"Check the API endpoint and model name — that endpoint may not offer this model.",
    hintRate:"Too many requests, or you're out of quota. Try again later or check your account balance.",
    hintGeneric:"Check the API endpoint, key and model name, then try again.",
    newsEmptyContent:"The API returned empty content. Check the model name, or try a different model.",
    newsTimeout:"No response within 60 seconds. Check your network and API endpoint, or try a faster model.",
    newsNetwork:"The browser couldn't reach that API. Common causes: a wrong address, no network, or the API doesn't allow direct browser calls (CORS). Check the address; if the provider blocks cross-origin calls, use an OpenAI-compatible endpoint that allows browser access.",
    newsUnknown:"Unknown error. Check the API endpoint, key and model name, then try again.",
    newsSystem:"You are the daily news assistant in Blazar OS. Write concise, restrained and honest summaries in English.",
    newsPrompt:"Today is {date}. Write a concise daily news summary in English.\nFormat: plain text with four sections — [Tech/AI] [World] [Business] [Life] — 2–3 items each, every item starting with “·” and only one or two sentences. No Markdown tables, no long essays, no invented links.\nHonesty: if you have real-time web access, base this on today's latest information. If you don't and can't confirm specific events today, say so clearly in one sentence at the start; don't invent events, numbers, names or prices. Instead, give topics and trends worth watching in each area today, and note that this is not confirmed live news.",
    settingsGeneral:"General", language:"Language", languageDesc:"Display language for the whole desktop, applied instantly",
    theme:"Theme", themeDesc:"Desktop appearance: black or white", themeDark:"■ Black", themeLight:"□ White",
    signalRow:"Today's cosmic signal", signalDesc:"A new line every day",
    llmTitle:"LLM API · Daily News",
    llmDesc:"Enter your own OpenAI-compatible API and Daily News will use it to generate today's summary. Your key is stored only in this browser and never uploaded to our servers; requests go straight from your browser to the API endpoint you enter.",
    apiEndpoint:"API endpoint", endpointDesc:"Full address like https://api.openai.com/v1/chat/completions; ending at /v1 also works and is completed automatically.",
    apiKey:"API Key", keyDesc:"Stored locally only. On a shared computer, tap “Clear key” when you're done.",
    modelName:"Model", modelDesc:"A model name your API supports, e.g. gpt-4o-mini",
    configActions:"Actions", configActionsDesc:"Save the configuration, or open Daily News",
    saveConfig:"Save", clearKey:"Clear key", openNews:"Open Daily News",
    privacyTitle:"Privacy",
    privacyBody:"Your to-dos, notes, websites, theme, language, search engine choice, LLM configuration and today's news cache are stored only in this browser's local storage. Nothing is uploaded to our servers and no account is needed. Clearing your browser data removes them too. News requests go only to the API endpoint you entered.",
    localData:"Local data", localDataDesc:"Erase all Blazar OS data saved in this browser",
    clearAll:"Clear all", confirmClear:"Tap again to confirm", cleared:"Cleared ✓",
    settingsFoot:"Blazar OS prototype · a pixel universe new-tab page that looks like an OS. The full version will ship as a browser extension, with a fresh star map and signal every day.",
    savedWithKey:"Saved locally ✓ You can now open Daily News to get a summary.",
    savedNoKey:"Saved locally ✓ No key yet — add one to fetch news.",
    keyCleared:"Key cleared from this browser ✓ Endpoint and model kept."
  };
  I18N.ja = {
    app_todo:"ToDo", app_notes:"メモ", app_sites:"よく使うサイト", app_news:"今日のニュース", app_memory:"記憶星図", app_toolbox:"ツールボックス", app_settings:"設定", app_sponsor:"予備の惑星",
    hint_todo:"惑星タスク", hint_notes:"航行日誌", hint_sites:"宇宙港", hint_news:"LLM 生成", hint_memory:"近日接続", hint_toolbox:"近日接続", hint_settings:"操縦席",
    openApp:"{name}を開く", sponsorAria:"予備の惑星について", desktopApps:"デスクトップアプリ", startMenu:"スタートメニュー", openWindows:"開いているウィンドウ",
    searchAria:"検索またはURLを入力", searchGo:"出発", engineChoose:"検索エンジンを選択、現在 {name}", engineTitle:"検索エンジン：{name}（クリックで切替）",
    engineMenu:"検索エンジンを選択", searchPlaceholder:"{name} で検索、またはURLを入力…", baidu:"百度", selectMenu:"選択",
    signalLabel:"今日の宇宙信号", greetNight:"夜更けです、船長。", greetMorning:"おはようございます、船長。", greetLateMorning:"午前中ですね、船長。",
    greetNoon:"お昼ですね、船長。", greetAfternoon:"午後ですね、船長。", greetEvening:"こんばんは、船長。", clockAria:"現在時刻 {time}",
    menuSubtitle:"ピクセル宇宙デスクトップ · プロトタイプ", menuFoot:"データはこのブラウザ内にのみ保存され、アップロードされません。",
    minimize:"最小化", close:"閉じる", switchWindow:"{name}ウィンドウに切り替え",
    todoPlaceholder:"やることを書く…", todoAria:"新しいToDo", add:"追加",
    todoEmpty:"軌道はきれいです。ToDoはまだありません。<br/>最初の小さなことを書きましょう。", markDone:"完了にする", deleteTodo:"このToDoを削除",
    todoCount:"残り {left} 件 · 全 {total} 件", clearDone:"完了済みを削除",
    notePlaceholder:"航行日誌：気軽にメモ…\n入力すると自動保存され、このブラウザ内にのみ残ります。", noteAria:"メモ",
    savedLocal:"ローカルに保存済み", savedLocalOk:"ローカルに保存済み ✓", saving:"保存中…", chars:"{n} 文字",
    siteName:"名前", siteUrl:"URL（例：example.com）", siteNameAria:"サイト名", siteUrlAria:"サイトURL",
    sitesNote:"惑星ポートをクリックすると新しいタブで開きます。✕ で削除。リストはこのブラウザ内にのみ保存されます。", sitesEmpty:"港は空です。下によく使うサイトを追加してください。",
    deleteSite:"{name} を削除",
    soonBadge:"近日接続",
    memoryIntro:"Agent の記憶をピクセル宇宙の星図に：好みは星核、プロジェクトは惑星、古い記憶はブラックホールへ。",
    memoryFeat1:"MEMORY.md を貼るかドロップすると、ローカルで星図を生成", memoryFeat2:"記憶の健康スコア：競合・期限切れ・重複がひと目で", memoryFeat3:"共有カードをダウンロードして GitHub README に埋め込み",
    memoryNote:"プロトタイプでは入口のプレースホルダーです。星図本体はまだ接続されていません。",
    toolboxIntro:"船内の計器室：ブラウザだけで動くピクセルツールの列です。",
    toolboxFeat1:"写真のピクセル画化、ピクセル文字生成", toolboxFeat2:"ピクセルアバター、ピクセルQRコード", toolboxFeat3:"画像圧縮と形式変換",
    toolboxNote:"プロトタイプでは入口のプレースホルダーです。ツールはまだ接続されていません。",
    sponsorBadge:"予備", sponsorP1:"デスクトップの隅の小さな惑星は<b>予備スペース</b>です。",
    sponsorP2:"今はプロトタイプのプレースホルダーです。時計やアイコンを隠さず、クリックしてもこの説明が出るだけで、どこにも移動しません。",
    newsNote:"以下は設定で選んだ LLM が生成したもので、リアルタイムのニュース源から取得したものではありません。モデルにリアルタイムのネット接続がない場合があります。参考として扱い、重要な情報は元の情報源で確認してください。",
    newsFetch:"今日のニュースを取得", newsGotoSettings:"設定でAPIを入力", newsRefresh:"再取得",
    newsModel:"モデル：{model}", newsFetchedAt:"取得時刻 {time}", newsCacheNote:"今日のキャッシュ。「再取得」で更新できます",
    newsGuideTitle:"LLM API がまだ設定されていないため、今日のニュースはありません。",
    newsGuideBody:"「設定」でAPIアドレス、API Key、モデル名を入力し、<br/>戻って「今日のニュースを取得」を押してください。",
    newsConfigured:"API 設定済み（モデル：{model}）。下のボタンで今日のニュース要約を生成します。",
    newsNeedKey:"まず「設定」でAPI Keyを入力してください。",
    newsBadEndpointTitle:"APIアドレスが正しくありません",
    newsBadEndpoint:"設定のAPIアドレスを確認してください。https://…/v1/chat/completions のような OpenAI 互換アドレスが必要です。",
    newsRequesting:"LLMにリクエスト中", newsRequestDirect:"リクエストは {host} へ直接送信され、Key が当方のサーバーを通ることはありません。",
    newsSuccess:"取得してローカルにキャッシュしました。今日は開き直してもこの内容が表示されます。",
    newsRefreshFail:"再取得に失敗しました。今日のキャッシュを表示しています。{detail}",
    newsNoFake:"ニュースは生成されず、偽の内容で埋めることもしていません。設定を直して再試行してください。",
    newsFailTitle:"取得に失敗",
    newsInterfaceError:"API が {status} を返しました{msg}。{hint}",
    hintAuth:"API Key が間違っているか権限がない可能性が高いです。Key が正しいか、期限切れでないか確認してください。",
    hintNotFound:"APIアドレスとモデル名を確認してください。そのアドレスではこのモデルが使えない場合があります。",
    hintRate:"リクエストが多すぎるか、残高不足です。しばらく待つか、アカウントの残高を確認してください。",
    hintGeneric:"APIアドレス、Key、モデル名を確認して再試行してください。",
    newsEmptyContent:"API が空の内容を返しました。モデル名を確認するか、別のモデルを試してください。",
    newsTimeout:"60秒以内に応答がありませんでした。ネットワークとAPIアドレスを確認するか、より速いモデルを試してください。",
    newsNetwork:"ブラウザからそのAPIに接続できませんでした。よくある原因：アドレスの誤り、ネットワーク不通、またはAPIがブラウザからの直接呼び出し（CORS）を許可していないこと。アドレスを確認し、提供元がクロスオリジンを許可していない場合は、ブラウザ直連可能な OpenAI 互換APIに替えてください。",
    newsUnknown:"不明なエラーです。APIアドレス、Key、モデル名を確認して再試行してください。",
    newsSystem:"あなたは Blazar OS の今日のニュース担当です。簡潔で控えめ、正直な日本語の要約を出力してください。",
    newsPrompt:"今日は{date}です。簡潔な今日のニュース要約を日本語で生成してください。\n形式：プレーンテキストで【テクノロジー/AI】【世界】【経済】【生活】の4節、各節2〜3項目、各項目は「·」で始め1〜2文のみ。Markdown表は不可、長文不可、リンクの捏造不可。\n正直さ：リアルタイムのネット接続がある場合は今日の最新情報に基づいてください。ない場合や今日の具体的な出来事を確認できない場合は、冒頭でその旨を一文で明記し、出来事・数字・人名・株価を捏造せず、各分野で今日注目すべきテーマと動向を示し、確認済みの速報ではないと明記してください。",
    settingsGeneral:"一般", language:"言語 / Language", languageDesc:"デスクトップ全体の表示言語。すぐに反映されます",
    theme:"テーマ", themeDesc:"デスクトップの外観：黒または白", themeDark:"■ 黒", themeLight:"□ 白",
    signalRow:"今日の宇宙信号", signalDesc:"毎日自動で変わります",
    llmTitle:"LLM API · 今日のニュース",
    llmDesc:"自分の OpenAI 互換APIを入力すると、「今日のニュース」がそれで当日の要約を生成します。Key はこのブラウザのローカルストレージにのみ保存され、当方のサーバーにはアップロードされません。リクエストはブラウザから入力したAPIアドレスへ直接送られます。",
    apiEndpoint:"APIアドレス", endpointDesc:"https://api.openai.com/v1/chat/completions のような完全なアドレス。/v1 まででも自動で補完されます。",
    apiKey:"API Key", keyDesc:"ローカルにのみ保存されます。共有パソコンでは使い終わったら「Keyを削除」を押してください。",
    modelName:"モデル名", modelDesc:"APIが対応するモデル名（例：gpt-4o-mini）",
    configActions:"操作", configActionsDesc:"設定を保存するか、今日のニュースを開く",
    saveConfig:"設定を保存", clearKey:"Keyを削除", openNews:"今日のニュースを開く",
    privacyTitle:"プライバシー",
    privacyBody:"ToDo、メモ、よく使うサイト、テーマ、言語、検索エンジンの選択、LLM設定、当日のニュースキャッシュは、このブラウザのローカルストレージにのみ保存されます。当方のサーバーにはアップロードされず、アカウントも不要です。ブラウザのデータを消すと一緒に消えます。ニュースのリクエストは入力したAPIアドレスにのみ送られます。",
    localData:"ローカルデータ", localDataDesc:"このブラウザに保存された Blazar OS のデータをすべて消去",
    clearAll:"すべて消去", confirmClear:"もう一度押して確認", cleared:"消去済み ✓",
    settingsFoot:"Blazar OS プロトタイプ · OSのようなピクセル宇宙の新しいタブページ。正式版はブラウザ拡張として配布され、星図と信号が毎日変わります。",
    savedWithKey:"ローカルに保存済み ✓ 「今日のニュース」を開いて要約を取得できます。",
    savedNoKey:"ローカルに保存済み ✓ Keyがまだありません。入力するとニュースを取得できます。",
    keyCleared:"Keyをローカルから削除しました ✓ アドレスとモデル名は保持されます。"
  };
  I18N.de = {
    app_todo:"Aufgaben", app_notes:"Notizen", app_sites:"Websites", app_news:"Nachrichten", app_memory:"Gedächtnis", app_toolbox:"Werkzeuge", app_settings:"Einstellungen", app_sponsor:"Reservierter Planet",
    hint_todo:"Planetenaufgaben", hint_notes:"Logbuch", hint_sites:"Raumhafen", hint_news:"Von deinem LLM", hint_memory:"Demnächst", hint_toolbox:"Demnächst", hint_settings:"Steuerdeck",
    openApp:"{name} öffnen", sponsorAria:"Über den reservierten Planeten", desktopApps:"Desktop-Apps", startMenu:"Startmenü", openWindows:"Geöffnete Fenster",
    searchAria:"Suchen oder URL eingeben", searchGo:"Los", engineChoose:"Suchmaschine wählen, aktuell: {name}", engineTitle:"Suchmaschine: {name} (Klick zum Ändern)",
    engineMenu:"Suchmaschine wählen", searchPlaceholder:"Mit {name} suchen oder URL eingeben…", baidu:"Baidu", selectMenu:"Auswählen",
    signalLabel:"Kosmischer Impuls des Tages", greetNight:"Es ist spät, Captain.", greetMorning:"Guten Morgen, Captain.", greetLateMorning:"Guten Vormittag, Captain.",
    greetNoon:"Guten Mittag, Captain.", greetAfternoon:"Guten Nachmittag, Captain.", greetEvening:"Guten Abend, Captain.", clockAria:"Aktuelle Zeit {time}",
    menuSubtitle:"Pixel-Universum-Desktop · Prototyp", menuFoot:"Daten bleiben in diesem Browser. Nichts wird hochgeladen.",
    minimize:"Minimieren", close:"Schließen", switchWindow:"Zum Fenster „{name}“ wechseln",
    todoPlaceholder:"Etwas zu erledigen aufschreiben…", todoAria:"Neue Aufgabe", add:"Hinzufügen",
    todoEmpty:"Deine Umlaufbahn ist frei – noch keine Aufgaben.<br/>Schreib die erste Kleinigkeit auf.", markDone:"Als erledigt markieren", deleteTodo:"Diese Aufgabe löschen",
    todoCount:"{left} offen · {total} insgesamt", clearDone:"Erledigte löschen",
    notePlaceholder:"Logbuch: einfach losschreiben…\nWird beim Tippen gespeichert, nur in diesem Browser.", noteAria:"Notizen",
    savedLocal:"Lokal gespeichert", savedLocalOk:"Lokal gespeichert ✓", saving:"Speichern…", chars:"{n} Zeichen",
    siteName:"Name", siteUrl:"URL, z. B. example.com", siteNameAria:"Name der Website", siteUrlAria:"URL der Website",
    sitesNote:"Klick auf einen Planetenhafen öffnet ihn in einem neuen Tab; ✕ entfernt ihn. Die Liste bleibt in diesem Browser.", sitesEmpty:"Der Hafen ist leer. Füge unten deine Lieblingswebsites hinzu.",
    deleteSite:"{name} entfernen",
    soonBadge:"Demnächst",
    memoryIntro:"Verwandle das Gedächtnis deines Agenten in eine Pixel-Universumskarte: Vorlieben sind der Kern, Projekte sind Planeten, veraltete Erinnerungen sinken in ein Schwarzes Loch.",
    memoryFeat1:"MEMORY.md einfügen oder ablegen; die Karte entsteht lokal", memoryFeat2:"Gesundheitswert des Gedächtnisses: Konflikte, Veraltetes und Duplikate auf einen Blick", memoryFeat3:"Share-Karte herunterladen und in die GitHub-README einbetten",
    memoryNote:"In diesem Prototyp ist das nur ein Platzhalter – die Karte selbst ist noch nicht angebunden.",
    toolboxIntro:"Der Instrumentenraum des Schiffs: eine Reihe von Pixel-Werkzeugen, die komplett im Browser laufen.",
    toolboxFeat1:"Foto zu Pixel-Art und Pixel-Textgenerator", toolboxFeat2:"Pixel-Avatare und Pixel-QR-Codes", toolboxFeat3:"Bildkomprimierung und Formatumwandlung",
    toolboxNote:"In diesem Prototyp ist das nur ein Platzhalter – die Werkzeuge sind noch nicht angebunden.",
    sponsorBadge:"Reserviert", sponsorP1:"Der kleine Planet in der Ecke des Desktops ist ein <b>reservierter Platz</b>.",
    sponsorP2:"Im Moment ist er ein Prototyp-Platzhalter. Er verdeckt weder Uhr noch Symbole, und ein Klick zeigt nur diesen Hinweis – er führt nirgendwohin.",
    newsNote:"Der folgende Text wird vom LLM erzeugt, das du in den Einstellungen hinterlegt hast, nicht von einer Live-Nachrichtenquelle abgerufen. Das Modell hat möglicherweise keinen Echtzeit-Zugang ins Netz; nimm ihn als Orientierung und prüfe Wichtiges an der Originalquelle.",
    newsFetch:"Nachrichten von heute holen", newsGotoSettings:"API in den Einstellungen einrichten", newsRefresh:"Aktualisieren",
    newsModel:"Modell: {model}", newsFetchedAt:"Abgerufen um {time}", newsCacheNote:"Für heute zwischengespeichert – „Aktualisieren“ lädt neu",
    newsGuideTitle:"Noch keine LLM-API eingerichtet, also gibt es heute keine Nachrichten.",
    newsGuideBody:"Trage in den Einstellungen API-Adresse, API-Key und Modellname ein<br/>und tippe dann hier auf „Nachrichten von heute holen“.",
    newsConfigured:"API eingerichtet (Modell: {model}). Tippe unten, um die Nachrichtenzusammenfassung von heute zu erzeugen.",
    newsNeedKey:"Bitte trage zuerst deinen API-Key in den Einstellungen ein.",
    newsBadEndpointTitle:"Diese API-Adresse sieht falsch aus",
    newsBadEndpoint:"Prüfe die API-Adresse in den Einstellungen. Es sollte eine OpenAI-kompatible Adresse wie https://…/v1/chat/completions sein.",
    newsRequesting:"Frage dein LLM", newsRequestDirect:"Die Anfrage geht direkt an {host}; dein Key läuft nie über unsere Server.",
    newsSuccess:"Abgerufen und lokal zwischengespeichert. Heute wird beim erneuten Öffnen diese Kopie gezeigt.",
    newsRefreshFail:"Aktualisieren fehlgeschlagen; es wird weiterhin der heutige Zwischenspeicher gezeigt. {detail}",
    newsNoFake:"Es wurden keine Nachrichten erzeugt und nichts Erfundenes eingesetzt. Korrigiere die Konfiguration und versuch es erneut.",
    newsFailTitle:"Abruf fehlgeschlagen",
    newsInterfaceError:"Die API hat {status} zurückgegeben{msg}. {hint}",
    hintAuth:"Das ist meist ein falscher oder nicht berechtigter API-Key. Prüfe, ob der Key stimmt und nicht abgelaufen ist.",
    hintNotFound:"Prüfe API-Adresse und Modellname – diese Adresse bietet dieses Modell möglicherweise nicht an.",
    hintRate:"Zu viele Anfragen oder kein Guthaben mehr. Versuch es später erneut oder prüfe dein Konto.",
    hintGeneric:"Prüfe API-Adresse, Key und Modellname und versuch es erneut.",
    newsEmptyContent:"Die API hat leeren Inhalt zurückgegeben. Prüfe den Modellnamen oder versuch ein anderes Modell.",
    newsTimeout:"Keine Antwort innerhalb von 60 Sekunden. Prüfe Netzwerk und API-Adresse oder versuch ein schnelleres Modell.",
    newsNetwork:"Der Browser konnte diese API nicht erreichen. Häufige Ursachen: falsche Adresse, kein Netzwerk oder die API erlaubt keine direkten Browser-Aufrufe (CORS). Prüfe die Adresse; wenn der Anbieter Cross-Origin-Aufrufe blockiert, nutze eine OpenAI-kompatible Adresse, die Browserzugriff erlaubt.",
    newsUnknown:"Unbekannter Fehler. Prüfe API-Adresse, Key und Modellname und versuch es erneut.",
    newsSystem:"Du bist der Tagesnachrichten-Assistent in Blazar OS. Schreibe knappe, zurückhaltende und ehrliche Zusammenfassungen auf Deutsch.",
    newsPrompt:"Heute ist {date}. Schreibe eine knappe Tagesnachrichten-Zusammenfassung auf Deutsch.\nFormat: Klartext mit vier Abschnitten – 【Technik/AI】【Welt】【Wirtschaft】【Leben】 – je 2–3 Punkte, jeder Punkt beginnt mit „·“ und hat nur ein bis zwei Sätze. Keine Markdown-Tabellen, keine langen Texte, keine erfundenen Links.\nEhrlichkeit: Wenn du Echtzeit-Zugang ins Netz hast, stütze dich auf die neuesten Informationen von heute. Wenn nicht und du konkrete Ereignisse von heute nicht bestätigen kannst, sage das am Anfang klar in einem Satz; erfinde keine Ereignisse, Zahlen, Namen oder Kurse. Nenne stattdessen Themen und Trends, die heute in jedem Bereich Beachtung verdienen, und vermerke, dass dies keine bestätigten Live-Nachrichten sind.",
    settingsGeneral:"Allgemein", language:"Sprache / Language", languageDesc:"Anzeigesprache für den ganzen Desktop, sofort wirksam",
    theme:"Design", themeDesc:"Desktop-Aussehen: Schwarz oder Weiß", themeDark:"■ Schwarz", themeLight:"□ Weiß",
    signalRow:"Kosmischer Impuls des Tages", signalDesc:"Jeden Tag eine neue Zeile",
    llmTitle:"LLM-API · Tagesnachrichten",
    llmDesc:"Trage deine eigene OpenAI-kompatible API ein; die Tagesnachrichten erzeugen damit die Zusammenfassung von heute. Dein Key wird nur in diesem Browser gespeichert und nie auf unsere Server hochgeladen; Anfragen gehen direkt aus deinem Browser an die eingetragene API-Adresse.",
    apiEndpoint:"API-Adresse", endpointDesc:"Vollständige Adresse wie https://api.openai.com/v1/chat/completions; ein Ende bei /v1 geht auch und wird automatisch ergänzt.",
    apiKey:"API-Key", keyDesc:"Nur lokal gespeichert. An einem gemeinsam genutzten Computer danach auf „Key löschen“ tippen.",
    modelName:"Modellname", modelDesc:"Ein Modellname, den deine API unterstützt, z. B. gpt-4o-mini",
    configActions:"Aktionen", configActionsDesc:"Konfiguration speichern oder Tagesnachrichten öffnen",
    saveConfig:"Speichern", clearKey:"Key löschen", openNews:"Tagesnachrichten öffnen",
    privacyTitle:"Datenschutz",
    privacyBody:"Deine Aufgaben, Notizen, Websites, Design, Sprache, Suchmaschinenwahl, LLM-Konfiguration und der Nachrichten-Zwischenspeicher von heute liegen nur im lokalen Speicher dieses Browsers. Nichts wird auf unsere Server hochgeladen, kein Konto nötig. Wenn du die Browserdaten löschst, verschwinden sie mit. Nachrichtenanfragen gehen nur an die API-Adresse, die du eingetragen hast.",
    localData:"Lokale Daten", localDataDesc:"Alle in diesem Browser gespeicherten Blazar-OS-Daten löschen",
    clearAll:"Alles löschen", confirmClear:"Zum Bestätigen erneut tippen", cleared:"Gelöscht ✓",
    settingsFoot:"Blazar-OS-Prototyp · eine Pixel-Universum-Startseite, die wie ein OS aussieht. Die fertige Version kommt als Browser-Erweiterung, mit neuer Sternkarte und neuem Impuls an jedem Tag.",
    savedWithKey:"Lokal gespeichert ✓ Du kannst jetzt die Tagesnachrichten öffnen und eine Zusammenfassung holen.",
    savedNoKey:"Lokal gespeichert ✓ Noch kein Key – trage einen ein, um Nachrichten zu holen.",
    keyCleared:"Key aus diesem Browser gelöscht ✓ Adresse und Modell bleiben."
  };
  I18N.ru = {
    app_todo:"Задачи", app_notes:"Заметки", app_sites:"Сайты", app_news:"Новости дня", app_memory:"Карта памяти", app_toolbox:"Инструменты", app_settings:"Настройки", app_sponsor:"Запасная планета",
    hint_todo:"Задачи планеты", hint_notes:"Бортовой журнал", hint_sites:"Космопорт", hint_news:"От вашей LLM", hint_memory:"Скоро", hint_toolbox:"Скоро", hint_settings:"Пульт управления",
    openApp:"Открыть: {name}", sponsorAria:"О запасной планете", desktopApps:"Приложения на рабочем столе", startMenu:"Меню «Пуск»", openWindows:"Открытые окна",
    searchAria:"Поиск или ввод адреса", searchGo:"Вперёд", engineChoose:"Выбрать поисковую систему, сейчас: {name}", engineTitle:"Поисковая система: {name} (нажмите, чтобы сменить)",
    engineMenu:"Выбрать поисковую систему", searchPlaceholder:"Поиск через {name} или ввод адреса…", baidu:"Baidu", selectMenu:"Выбрать",
    signalLabel:"Космический сигнал дня", greetNight:"Уже поздно, капитан.", greetMorning:"Доброе утро, капитан.", greetLateMorning:"Доброе утро, капитан.",
    greetNoon:"Добрый день, капитан.", greetAfternoon:"Добрый день, капитан.", greetEvening:"Добрый вечер, капитан.", clockAria:"Текущее время {time}",
    menuSubtitle:"Пиксельный рабочий стол вселенной · Прототип", menuFoot:"Данные хранятся только в этом браузере и никуда не отправляются.",
    minimize:"Свернуть", close:"Закрыть", switchWindow:"Перейти к окну «{name}»",
    todoPlaceholder:"Запишите, что нужно сделать…", todoAria:"Новая задача", add:"Добавить",
    todoEmpty:"Орбита чиста — задач пока нет.<br/>Запишите первую мелочь.", markDone:"Отметить выполненной", deleteTodo:"Удалить эту задачу",
    todoCount:"Осталось: {left} · всего: {total}", clearDone:"Убрать выполненные",
    notePlaceholder:"Бортовой журнал: пишите что угодно…\nСохраняется при вводе, только в этом браузере.", noteAria:"Заметки",
    savedLocal:"Сохранено локально", savedLocalOk:"Сохранено локально ✓", saving:"Сохранение…", chars:"Символов: {n}",
    siteName:"Название", siteUrl:"Адрес, напр. example.com", siteNameAria:"Название сайта", siteUrlAria:"Адрес сайта",
    sitesNote:"Нажмите на планету-порт, чтобы открыть сайт в новой вкладке; ✕ удаляет. Список хранится только в этом браузере.", sitesEmpty:"Порт пуст. Добавьте свои сайты ниже.",
    deleteSite:"Удалить {name}",
    soonBadge:"Скоро",
    memoryIntro:"Превратите память агента в пиксельную карту вселенной: предпочтения — ядро, проекты — планеты, устаревшие воспоминания тонут в чёрной дыре.",
    memoryFeat1:"Вставьте или перетащите MEMORY.md — карта строится локально", memoryFeat2:"Оценка здоровья памяти: конфликты, устаревание и дубли с первого взгляда", memoryFeat3:"Скачайте карточку для шаринга и вставьте в GitHub README",
    memoryNote:"В прототипе это только заглушка входа — сама карта ещё не подключена.",
    toolboxIntro:"Приборный отсек корабля: ряд пиксельных инструментов, работающих целиком в браузере.",
    toolboxFeat1:"Фото в пиксель-арт и генератор пиксельного текста", toolboxFeat2:"Пиксельные аватары и пиксельные QR-коды", toolboxFeat3:"Сжатие изображений и конвертация форматов",
    toolboxNote:"В прототипе это только заглушка входа — инструменты ещё не подключены.",
    sponsorBadge:"Запасное место", sponsorP1:"Маленькая планета в углу рабочего стола — <b>запасное место</b>.",
    sponsorP2:"Пока это заглушка прототипа. Она не закрывает часы и значки, а нажатие показывает только эту справку и никуда не ведёт.",
    newsNote:"Текст ниже генерирует LLM, которую вы указали в настройках, а не живой новостной источник. У модели может не быть доступа к сети в реальном времени, поэтому относитесь к тексту как к ориентиру и проверяйте важное по первоисточникам.",
    newsFetch:"Получить новости дня", newsGotoSettings:"Настроить API в настройках", newsRefresh:"Обновить",
    newsModel:"Модель: {model}", newsFetchedAt:"Получено в {time}", newsCacheNote:"Кэш на сегодня — «Обновить» загрузит заново",
    newsGuideTitle:"LLM API ещё не настроена, поэтому новостей на сегодня нет.",
    newsGuideBody:"Укажите в «Настройках» адрес API, ключ API и имя модели,<br/>затем вернитесь и нажмите «Получить новости дня».",
    newsConfigured:"API настроена (модель: {model}). Нажмите кнопку ниже, чтобы сгенерировать сводку новостей на сегодня.",
    newsNeedKey:"Сначала укажите ключ API в «Настройках».",
    newsBadEndpointTitle:"Адрес API выглядит неверно",
    newsBadEndpoint:"Проверьте адрес API в настройках. Это должен быть OpenAI-совместимый адрес вида https://…/v1/chat/completions.",
    newsRequesting:"Запрашиваем вашу LLM", newsRequestDirect:"Запрос идёт напрямую на {host}; ключ никогда не проходит через наши серверы.",
    newsSuccess:"Получено и сохранено локально. Сегодня при повторном открытии покажется эта копия.",
    newsRefreshFail:"Обновить не удалось; по-прежнему показан сегодняшний кэш. {detail}",
    newsNoFake:"Новости не сгенерированы, и ничего выдуманного не подставлено. Исправьте настройки и попробуйте снова.",
    newsFailTitle:"Не удалось получить",
    newsInterfaceError:"API вернул {status}{msg}. {hint}",
    hintAuth:"Обычно это неверный ключ API или нет прав. Проверьте, что ключ правильный и не истёк.",
    hintNotFound:"Проверьте адрес API и имя модели — на этом адресе такой модели может не быть.",
    hintRate:"Слишком много запросов или закончился лимит. Попробуйте позже или проверьте баланс аккаунта.",
    hintGeneric:"Проверьте адрес API, ключ и имя модели и попробуйте снова.",
    newsEmptyContent:"API вернул пустой ответ. Проверьте имя модели или попробуйте другую модель.",
    newsTimeout:"Нет ответа в течение 60 секунд. Проверьте сеть и адрес API или попробуйте более быструю модель.",
    newsNetwork:"Браузер не смог подключиться к этому API. Частые причины: неверный адрес, нет сети или API не разрешает прямые вызовы из браузера (CORS). Проверьте адрес; если провайдер блокирует кросс-доменные вызовы, используйте OpenAI-совместимый адрес, разрешающий доступ из браузера.",
    newsUnknown:"Неизвестная ошибка. Проверьте адрес API, ключ и имя модели и попробуйте снова.",
    newsSystem:"Вы — ассистент новостей дня в Blazar OS. Пишите краткие, сдержанные и честные сводки на русском языке.",
    newsPrompt:"Сегодня {date}. Напишите краткую сводку новостей дня на русском языке.\nФормат: обычный текст, четыре раздела — 【Технологии/AI】【Мир】【Финансы】【Жизнь】 — по 2–3 пункта, каждый пункт начинается с «·» и занимает одно-два предложения. Без таблиц Markdown, без длинных рассуждений, без выдуманных ссылок.\nЧестность: если у вас есть доступ к сети в реальном времени, опирайтесь на сегодняшнюю свежую информацию. Если нет и вы не можете подтвердить конкретные события сегодняшнего дня, прямо скажите об этом одним предложением в начале; не выдумывайте события, цифры, имена и котировки. Вместо этого дайте темы и тенденции, за которыми стоит следить сегодня в каждой области, и отметьте, что это не подтверждённые живые новости.",
    settingsGeneral:"Общие", language:"Язык / Language", languageDesc:"Язык всего рабочего стола, применяется сразу",
    theme:"Тема", themeDesc:"Вид рабочего стола: чёрный или белый", themeDark:"■ Чёрная", themeLight:"□ Белая",
    signalRow:"Космический сигнал дня", signalDesc:"Новая строка каждый день",
    llmTitle:"LLM API · Новости дня",
    llmDesc:"Укажите свой OpenAI-совместимый API, и «Новости дня» будут генерировать с его помощью сводку на сегодня. Ключ хранится только в этом браузере и никогда не отправляется на наши серверы; запросы идут прямо из браузера на указанный вами адрес API.",
    apiEndpoint:"Адрес API", endpointDesc:"Полный адрес вида https://api.openai.com/v1/chat/completions; окончание на /v1 тоже подойдёт и дополнится автоматически.",
    apiKey:"Ключ API", keyDesc:"Хранится только локально. На общем компьютере после работы нажмите «Удалить ключ».",
    modelName:"Имя модели", modelDesc:"Имя модели, которую поддерживает ваш API, напр. gpt-4o-mini",
    configActions:"Действия", configActionsDesc:"Сохранить настройки или открыть новости дня",
    saveConfig:"Сохранить", clearKey:"Удалить ключ", openNews:"Открыть новости дня",
    privacyTitle:"Конфиденциальность",
    privacyBody:"Ваши задачи, заметки, сайты, тема, язык, выбор поисковой системы, настройки LLM и сегодняшний кэш новостей хранятся только в локальном хранилище этого браузера. Ничего не отправляется на наши серверы, аккаунт не нужен. Очистка данных браузера удалит и их. Запросы новостей идут только на указанный вами адрес API.",
    localData:"Локальные данные", localDataDesc:"Стереть все данные Blazar OS, сохранённые в этом браузере",
    clearAll:"Стереть всё", confirmClear:"Нажмите ещё раз для подтверждения", cleared:"Стерто ✓",
    settingsFoot:"Прототип Blazar OS · пиксельная вселенная на новой вкладке, выглядящая как ОС. Полная версия выйдет как расширение браузера, с новой звёздной картой и сигналом каждый день.",
    savedWithKey:"Сохранено локально ✓ Теперь можно открыть «Новости дня» и получить сводку.",
    savedNoKey:"Сохранено локально ✓ Ключа пока нет — добавьте его, чтобы получать новости.",
    keyCleared:"Ключ удалён из этого браузера ✓ Адрес и модель сохранены."
  };
  I18N.es = {
    app_todo:"Tareas", app_notes:"Notas", app_sites:"Sitios web", app_news:"Noticias del día", app_memory:"Mapa de memoria", app_toolbox:"Herramientas", app_settings:"Ajustes", app_sponsor:"Planeta reservado",
    hint_todo:"Tareas del planeta", hint_notes:"Diario de a bordo", hint_sites:"Puerto espacial", hint_news:"De tu LLM", hint_memory:"Muy pronto", hint_toolbox:"Muy pronto", hint_settings:"Puente de mando",
    openApp:"Abrir {name}", sponsorAria:"Sobre el planeta reservado", desktopApps:"Apps del escritorio", startMenu:"Menú Inicio", openWindows:"Ventanas abiertas",
    searchAria:"Buscar o escribir una URL", searchGo:"Ir", engineChoose:"Elegir buscador, actual: {name}", engineTitle:"Buscador: {name} (clic para cambiar)",
    engineMenu:"Elegir buscador", searchPlaceholder:"Busca con {name} o escribe una URL…", baidu:"Baidu", selectMenu:"Seleccionar",
    signalLabel:"Señal cósmica de hoy", greetNight:"Es tarde, capitán.", greetMorning:"Buenos días, capitán.", greetLateMorning:"Buenos días, capitán.",
    greetNoon:"Buen mediodía, capitán.", greetAfternoon:"Buenas tardes, capitán.", greetEvening:"Buenas noches, capitán.", clockAria:"Hora actual {time}",
    menuSubtitle:"Escritorio de universo pixel · Prototipo", menuFoot:"Los datos se quedan en este navegador. Nada se sube.",
    minimize:"Minimizar", close:"Cerrar", switchWindow:"Cambiar a la ventana de {name}",
    todoPlaceholder:"Escribe algo por hacer…", todoAria:"Nueva tarea", add:"Añadir",
    todoEmpty:"Tu órbita está despejada: aún no hay tareas.<br/>Escribe la primera cosa pequeña.", markDone:"Marcar como hecha", deleteTodo:"Eliminar esta tarea",
    todoCount:"Quedan {left} · {total} en total", clearDone:"Borrar completadas",
    notePlaceholder:"Diario de a bordo: anota lo que sea…\nSe guarda al escribir, solo en este navegador.", noteAria:"Notas",
    savedLocal:"Guardado localmente", savedLocalOk:"Guardado localmente ✓", saving:"Guardando…", chars:"{n} caracteres",
    siteName:"Nombre", siteUrl:"URL, p. ej. example.com", siteNameAria:"Nombre del sitio", siteUrlAria:"URL del sitio",
    sitesNote:"Haz clic en un puerto planeta para abrirlo en una pestaña nueva; ✕ lo elimina. La lista se queda en este navegador.", sitesEmpty:"El puerto está vacío. Añade tus sitios favoritos abajo.",
    deleteSite:"Eliminar {name}",
    soonBadge:"Muy pronto",
    memoryIntro:"Convierte la memoria de tu agente en un mapa de universo pixel: las preferencias son el núcleo, los proyectos son planetas y los recuerdos caducados se hunden en un agujero negro.",
    memoryFeat1:"Pega o suelta MEMORY.md; el mapa se genera localmente", memoryFeat2:"Puntuación de salud de la memoria: conflictos, caducidad y duplicados de un vistazo", memoryFeat3:"Descarga una tarjeta para compartir e insértala en tu README de GitHub",
    memoryNote:"En este prototipo es solo un marcador de entrada: el mapa en sí aún no está conectado.",
    toolboxIntro:"La bahía de instrumentos de la nave: una fila de herramientas pixel que funcionan por completo en tu navegador.",
    toolboxFeat1:"Foto a pixel art y generador de texto pixel", toolboxFeat2:"Avatares pixel y códigos QR pixel", toolboxFeat3:"Compresión de imágenes y conversión de formatos",
    toolboxNote:"En este prototipo es solo un marcador de entrada: las herramientas aún no están conectadas.",
    sponsorBadge:"Reservado", sponsorP1:"El planetita de la esquina del escritorio es un <b>espacio reservado</b>.",
    sponsorP2:"Por ahora es un marcador del prototipo. No tapa el reloj ni los iconos, y al hacer clic solo muestra esta nota: nunca navega a ningún sitio.",
    newsNote:"El texto siguiente lo genera el LLM que configuraste en Ajustes, no se obtiene de una fuente de noticias en vivo. El modelo puede no tener acceso a internet en tiempo real, así que tómalo como referencia y verifica lo importante en las fuentes originales.",
    newsFetch:"Obtener las noticias de hoy", newsGotoSettings:"Configurar la API en Ajustes", newsRefresh:"Actualizar",
    newsModel:"Modelo: {model}", newsFetchedAt:"Obtenido a las {time}", newsCacheNote:"En caché por hoy: Actualizar para renovar",
    newsGuideTitle:"Aún no hay ninguna API de LLM configurada, así que hoy no hay noticias.",
    newsGuideBody:"Añade en Ajustes la dirección de la API, la clave API y el nombre del modelo,<br/>y vuelve para tocar «Obtener las noticias de hoy».",
    newsConfigured:"API configurada (modelo: {model}). Toca el botón de abajo para generar el resumen de noticias de hoy.",
    newsNeedKey:"Primero añade tu clave API en Ajustes.",
    newsBadEndpointTitle:"Esa dirección de API no parece correcta",
    newsBadEndpoint:"Revisa la dirección de la API en Ajustes. Debe ser una dirección compatible con OpenAI, como https://…/v1/chat/completions.",
    newsRequesting:"Preguntando a tu LLM", newsRequestDirect:"La petición va directa a {host}; tu clave nunca pasa por nuestros servidores.",
    newsSuccess:"Obtenido y guardado en caché local. Al reabrir hoy se mostrará esta copia.",
    newsRefreshFail:"La actualización falló; se sigue mostrando la caché de hoy. {detail}",
    newsNoFake:"No se generaron noticias y no se sustituyó nada inventado. Corrige la configuración e inténtalo de nuevo.",
    newsFailTitle:"Error al obtener",
    newsInterfaceError:"La API devolvió {status}{msg}. {hint}",
    hintAuth:"Suele ser una clave API incorrecta o sin permisos. Comprueba que la clave sea correcta y no haya caducado.",
    hintNotFound:"Revisa la dirección de la API y el nombre del modelo: esa dirección puede no ofrecer este modelo.",
    hintRate:"Demasiadas peticiones o sin saldo. Inténtalo más tarde o revisa tu cuenta.",
    hintGeneric:"Revisa la dirección de la API, la clave y el nombre del modelo, e inténtalo de nuevo.",
    newsEmptyContent:"La API devolvió contenido vacío. Comprueba el nombre del modelo o prueba otro modelo.",
    newsTimeout:"Sin respuesta en 60 segundos. Revisa tu red y la dirección de la API, o prueba un modelo más rápido.",
    newsNetwork:"El navegador no pudo llegar a esa API. Causas frecuentes: dirección incorrecta, sin red o la API no permite llamadas directas desde el navegador (CORS). Revisa la dirección; si el proveedor bloquea las llamadas entre orígenes, usa una dirección compatible con OpenAI que permita acceso desde el navegador.",
    newsUnknown:"Error desconocido. Revisa la dirección de la API, la clave y el nombre del modelo, e inténtalo de nuevo.",
    newsSystem:"Eres el asistente de noticias del día en Blazar OS. Escribe resúmenes concisos, sobrios y honestos en español.",
    newsPrompt:"Hoy es {date}. Escribe un resumen conciso de las noticias del día en español.\nFormato: texto plano con cuatro secciones — 【Tecnología/AI】【Mundo】【Finanzas】【Vida】 — de 2 a 3 puntos cada una, cada punto empieza con «·» y ocupa una o dos frases. Sin tablas Markdown, sin textos largos, sin enlaces inventados.\nHonestidad: si tienes acceso a internet en tiempo real, básate en la información más reciente de hoy. Si no lo tienes y no puedes confirmar hechos concretos de hoy, dilo claramente en una frase al principio; no inventes hechos, cifras, nombres ni cotizaciones. En su lugar, ofrece temas y tendencias a seguir hoy en cada área, e indica que no son noticias en vivo confirmadas.",
    settingsGeneral:"General", language:"Idioma / Language", languageDesc:"Idioma de todo el escritorio, se aplica al instante",
    theme:"Tema", themeDesc:"Aspecto del escritorio: negro o blanco", themeDark:"■ Negro", themeLight:"□ Blanco",
    signalRow:"Señal cósmica de hoy", signalDesc:"Una frase nueva cada día",
    llmTitle:"API LLM · Noticias del día",
    llmDesc:"Introduce tu propia API compatible con OpenAI y Noticias del día la usará para generar el resumen de hoy. Tu clave se guarda solo en este navegador y nunca se sube a nuestros servidores; las peticiones van directas desde tu navegador a la dirección de API que escribas.",
    apiEndpoint:"Dirección de la API", endpointDesc:"Dirección completa como https://api.openai.com/v1/chat/completions; terminar en /v1 también vale y se completa automáticamente.",
    apiKey:"Clave API", keyDesc:"Se guarda solo localmente. En un ordenador compartido, toca «Borrar clave» al terminar.",
    modelName:"Nombre del modelo", modelDesc:"Un modelo que tu API admita, p. ej. gpt-4o-mini",
    configActions:"Acciones", configActionsDesc:"Guardar la configuración o abrir Noticias del día",
    saveConfig:"Guardar", clearKey:"Borrar clave", openNews:"Abrir Noticias del día",
    privacyTitle:"Privacidad",
    privacyBody:"Tus tareas, notas, sitios web, tema, idioma, buscador elegido, configuración LLM y la caché de noticias de hoy se guardan solo en el almacenamiento local de este navegador. Nada se sube a nuestros servidores y no hace falta ninguna cuenta. Al borrar los datos del navegador también desaparecen. Las peticiones de noticias van solo a la dirección de API que escribiste.",
    localData:"Datos locales", localDataDesc:"Borrar todos los datos de Blazar OS guardados en este navegador",
    clearAll:"Borrar todo", confirmClear:"Toca otra vez para confirmar", cleared:"Borrado ✓",
    settingsFoot:"Prototipo de Blazar OS · una página de nueva pestaña de universo pixel con aspecto de sistema operativo. La versión completa llegará como extensión del navegador, con mapa estelar y señal nuevos cada día.",
    savedWithKey:"Guardado localmente ✓ Ya puedes abrir Noticias del día para obtener un resumen.",
    savedNoKey:"Guardado localmente ✓ Aún no hay clave: añade una para obtener noticias.",
    keyCleared:"Clave borrada de este navegador ✓ Se conservan la dirección y el modelo."
  };
  I18N.ko = {
    app_todo:"할 일", app_notes:"메모", app_sites:"자주 가는 사이트", app_news:"오늘의 뉴스", app_memory:"기억 성도", app_toolbox:"도구상자", app_settings:"설정", app_sponsor:"예비 행성",
    hint_todo:"행성 임무", hint_notes:"항해 일지", hint_sites:"우주항", hint_news:"LLM 생성", hint_memory:"곧 연결", hint_toolbox:"곧 연결", hint_settings:"조종석",
    openApp:"{name} 열기", sponsorAria:"예비 행성 안내", desktopApps:"바탕화면 앱", startMenu:"시작 메뉴", openWindows:"열린 창",
    searchAria:"검색 또는 주소 입력", searchGo:"출발", engineChoose:"검색 엔진 선택, 현재 {name}", engineTitle:"검색 엔진: {name}(클릭하여 변경)",
    engineMenu:"검색 엔진 선택", searchPlaceholder:"{name}(으)로 검색하거나 주소 입력…", baidu:"바이두", selectMenu:"선택",
    signalLabel:"오늘의 우주 신호", greetNight:"늦은 밤입니다, 선장님.", greetMorning:"좋은 아침입니다, 선장님.", greetLateMorning:"좋은 오전입니다, 선장님.",
    greetNoon:"좋은 점심입니다, 선장님.", greetAfternoon:"좋은 오후입니다, 선장님.", greetEvening:"좋은 저녁입니다, 선장님.", clockAria:"현재 시간 {time}",
    menuSubtitle:"픽셀 우주 바탕화면 · 프로토타입", menuFoot:"데이터는 이 브라우저에만 저장되며 업로드되지 않습니다.",
    minimize:"최소화", close:"닫기", switchWindow:"{name} 창으로 전환",
    todoPlaceholder:"할 일을 적어 보세요…", todoAria:"새 할 일", add:"추가",
    todoEmpty:"궤도가 깨끗합니다. 아직 할 일이 없어요.<br/>첫 번째 작은 일을 적어 보세요.", markDone:"완료로 표시", deleteTodo:"이 할 일 삭제",
    todoCount:"{left}개 남음 · 총 {total}개", clearDone:"완료 항목 지우기",
    notePlaceholder:"항해 일지: 무엇이든 적어 보세요…\n입력하면 자동 저장되며, 이 브라우저에만 남습니다.", noteAria:"메모",
    savedLocal:"로컬에 저장됨", savedLocalOk:"로컬에 저장됨 ✓", saving:"저장 중…", chars:"{n}자",
    siteName:"이름", siteUrl:"주소, 예: example.com", siteNameAria:"사이트 이름", siteUrlAria:"사이트 주소",
    sitesNote:"행성 항구를 클릭하면 새 탭에서 열립니다. ✕는 삭제입니다. 목록은 이 브라우저에만 저장됩니다.", sitesEmpty:"항구가 비어 있습니다. 아래에 자주 가는 사이트를 추가하세요.",
    deleteSite:"{name} 삭제",
    soonBadge:"곧 연결",
    memoryIntro:"에이전트의 기억을 픽셀 우주 성도로 바꿉니다. 취향은 성핵, 프로젝트는 행성, 오래된 기억은 블랙홀로 가라앉습니다.",
    memoryFeat1:"MEMORY.md를 붙여넣거나 끌어다 놓으면 로컬에서 성도 생성", memoryFeat2:"기억 건강 점수: 충돌·만료·중복을 한눈에", memoryFeat3:"공유 카드를 내려받아 GitHub README에 삽입",
    memoryNote:"프로토타입에서는 입구 자리 표시일 뿐, 성도 본체는 아직 연결되지 않았습니다.",
    toolboxIntro:"우주선의 계기실: 브라우저에서만 동작하는 픽셀 도구 모음입니다.",
    toolboxFeat1:"사진 픽셀아트 변환, 픽셀 글자 생성", toolboxFeat2:"픽셀 아바타, 픽셀 QR 코드", toolboxFeat3:"이미지 압축과 형식 변환",
    toolboxNote:"프로토타입에서는 입구 자리 표시일 뿐, 도구는 아직 연결되지 않았습니다.",
    sponsorBadge:"예비", sponsorP1:"바탕화면 구석의 작은 행성은 <b>예비 자리</b>입니다.",
    sponsorP2:"지금은 프로토타입 자리 표시입니다. 시계나 아이콘을 가리지 않으며, 클릭하면 이 안내만 보이고 어디로도 이동하지 않습니다.",
    newsNote:"아래 내용은 설정에서 지정한 LLM이 생성한 것으로, 실시간 뉴스 출처에서 가져온 것이 아닙니다. 모델에 실시간 인터넷 연결이 없을 수 있으니 참고용으로 보고, 중요한 정보는 원본 출처에서 확인하세요.",
    newsFetch:"오늘의 뉴스 가져오기", newsGotoSettings:"설정에서 API 입력", newsRefresh:"새로 가져오기",
    newsModel:"모델: {model}", newsFetchedAt:"{time}에 가져옴", newsCacheNote:"오늘 캐시 — ‘새로 가져오기’로 업데이트",
    newsGuideTitle:"LLM API가 아직 설정되지 않아 오늘의 뉴스가 없습니다.",
    newsGuideBody:"‘설정’에서 API 주소, API Key, 모델명을 입력한 뒤<br/>돌아와 ‘오늘의 뉴스 가져오기’를 눌러 주세요.",
    newsConfigured:"API 설정 완료(모델: {model}). 아래 버튼을 눌러 오늘의 뉴스 요약을 생성하세요.",
    newsNeedKey:"먼저 ‘설정’에서 API Key를 입력해 주세요.",
    newsBadEndpointTitle:"API 주소가 올바르지 않습니다",
    newsBadEndpoint:"설정의 API 주소를 확인하세요. https://…/v1/chat/completions 같은 OpenAI 호환 주소여야 합니다.",
    newsRequesting:"LLM에 요청 중", newsRequestDirect:"요청은 {host}(으)로 직접 전송되며, Key가 저희 서버를 거치지 않습니다.",
    newsSuccess:"가져와서 로컬에 캐시했습니다. 오늘 다시 열면 이 내용이 표시됩니다.",
    newsRefreshFail:"새로 가져오기에 실패해 오늘 캐시를 계속 표시합니다. {detail}",
    newsNoFake:"뉴스가 생성되지 않았고, 가짜 내용으로 채우지도 않았습니다. 설정을 고친 뒤 다시 시도하세요.",
    newsFailTitle:"가져오기 실패",
    newsInterfaceError:"API가 {status}를 반환했습니다{msg}. {hint}",
    hintAuth:"대개 API Key가 틀렸거나 권한이 없는 경우입니다. Key가 맞는지, 만료되지 않았는지 확인하세요.",
    hintNotFound:"API 주소와 모델명을 확인하세요. 그 주소에서는 이 모델을 제공하지 않을 수 있습니다.",
    hintRate:"요청이 너무 많거나 잔액이 부족합니다. 잠시 후 다시 시도하거나 계정 잔액을 확인하세요.",
    hintGeneric:"API 주소, Key, 모델명을 확인한 뒤 다시 시도하세요.",
    newsEmptyContent:"API가 빈 내용을 반환했습니다. 모델명을 확인하거나 다른 모델을 시도하세요.",
    newsTimeout:"60초 안에 응답이 없습니다. 네트워크와 API 주소를 확인하거나 더 빠른 모델을 시도하세요.",
    newsNetwork:"브라우저가 해당 API에 연결하지 못했습니다. 흔한 원인: 주소 오류, 네트워크 불가, 또는 API가 브라우저 직접 호출(CORS)을 허용하지 않는 경우입니다. 주소를 확인하고, 제공업체가 교차 출처 호출을 막는다면 브라우저 직접 연결을 허용하는 OpenAI 호환 API로 바꾸세요.",
    newsUnknown:"알 수 없는 오류입니다. API 주소, Key, 모델명을 확인한 뒤 다시 시도하세요.",
    newsSystem:"당신은 Blazar OS의 오늘의 뉴스 도우미입니다. 간결하고 절제되며 정직한 한국어 요약을 출력하세요.",
    newsPrompt:"오늘은 {date}입니다. 간결한 오늘의 뉴스 요약을 한국어로 생성해 주세요.\n형식: 일반 텍스트로 【기술/AI】【세계】【경제】【생활】 네 개 절, 각 절 2~3개 항목, 각 항목은 ‘·’로 시작해 한두 문장만. Markdown 표 금지, 장문 금지, 링크 지어내기 금지.\n정직함: 실시간 인터넷 연결이 있으면 오늘의 최신 정보를 바탕으로 하세요. 없거나 오늘의 구체적인 사건을 확인할 수 없으면, 시작 부분에 그 사실을 한 문장으로 분명히 밝히고 사건·숫자·인명·주가를 지어내지 마세요. 대신 각 분야에서 오늘 주목할 주제와 흐름을 제시하고, 확인된 실시간 뉴스가 아님을 밝히세요.",
    settingsGeneral:"일반", language:"언어 / Language", languageDesc:"바탕화면 전체의 표시 언어, 즉시 적용",
    theme:"테마", themeDesc:"바탕화면 모양: 검정 또는 흰색", themeDark:"■ 검정", themeLight:"□ 흰색",
    signalRow:"오늘의 우주 신호", signalDesc:"매일 자동으로 바뀝니다",
    llmTitle:"LLM API · 오늘의 뉴스",
    llmDesc:"자신의 OpenAI 호환 API를 입력하면 ‘오늘의 뉴스’가 그것으로 오늘 요약을 생성합니다. Key는 이 브라우저의 로컬 저장소에만 저장되며 저희 서버에 업로드되지 않습니다. 요청은 브라우저에서 입력한 API 주소로 직접 전송됩니다.",
    apiEndpoint:"API 주소", endpointDesc:"https://api.openai.com/v1/chat/completions 같은 전체 주소. /v1까지만 입력해도 자동으로 완성됩니다.",
    apiKey:"API Key", keyDesc:"로컬에만 저장됩니다. 공용 컴퓨터에서는 사용 후 ‘Key 지우기’를 눌러 주세요.",
    modelName:"모델명", modelDesc:"API가 지원하는 모델명, 예: gpt-4o-mini",
    configActions:"작업", configActionsDesc:"설정 저장 또는 오늘의 뉴스 열기",
    saveConfig:"설정 저장", clearKey:"Key 지우기", openNews:"오늘의 뉴스 열기",
    privacyTitle:"개인정보",
    privacyBody:"할 일, 메모, 자주 가는 사이트, 테마, 언어, 검색 엔진 선택, LLM 설정, 오늘 뉴스 캐시는 이 브라우저의 로컬 저장소에만 저장됩니다. 저희 서버에 업로드되지 않으며 계정도 필요 없습니다. 브라우저 데이터를 지우면 함께 사라집니다. 뉴스 요청은 입력한 API 주소로만 전송됩니다.",
    localData:"로컬 데이터", localDataDesc:"이 브라우저에 저장된 Blazar OS 데이터 모두 지우기",
    clearAll:"모두 지우기", confirmClear:"한 번 더 눌러 확인", cleared:"지워짐 ✓",
    settingsFoot:"Blazar OS 프로토타입 · OS처럼 보이는 픽셀 우주 새 탭 페이지. 정식판은 브라우저 확장으로 제공되며, 성도와 신호가 매일 바뀝니다.",
    savedWithKey:"로컬에 저장됨 ✓ 이제 ‘오늘의 뉴스’를 열어 요약을 가져올 수 있습니다.",
    savedNoKey:"로컬에 저장됨 ✓ 아직 Key가 없습니다. 입력하면 뉴스를 가져올 수 있습니다.",
    keyCleared:"Key를 로컬에서 지웠습니다 ✓ 주소와 모델명은 유지됩니다."
  };

  /* ---------- backup strings (all 8 languages) ---------- */
  var BACKUP_I18N = {
  "zh-CN": {
    backupTitle:"备份", exportBackup:"导出备份",
    exportDesc:"把待办、笔记、常用网站、语言、主题、搜索引擎、LLM 地址与模型和当日新闻缓存下载成一个 JSON 文件，换电脑或浏览器时可导入恢复。",
    includeKey:"包含 API Key",
    includeKeyDesc:"默认不导出 Key。打开后 Key 会写进备份文件——含 Key 的文件不要分享给任何人。",
    importBackup:"导入备份", importDesc:"选择之前导出的备份文件，确认后覆盖当前数据。", importBtn:"选择文件",
    exportedOk:"备份文件已下载 ✓", exportedKeyOk:"备份文件已下载 ✓ 文件含 API Key，请妥善保管，不要分享。",
    importedOk:"导入成功，数据已恢复 ✓",
    backupInvalid:"这不是有效的 Blazar OS 备份文件，现有数据没有改动。",
    importConfirmTitle:"确认导入备份？",
    importConfirmBody:"导入将覆盖当前的待办、笔记、常用网站和设置，此操作无法撤销。",
    importSummary:"备份导出于 {date} · 待办 {todos} 件 · 常用网站 {sites} 个",
    importKeyNote:"这份备份包含 API Key，将一并恢复。",
    importNoKeyNote:"这份备份不含 API Key，当前的 Key 会保留。",
    importEndpointNote:"LLM 接口：{host} · 模型：{model}",
    importEndpointWarn:"注意：这会把 LLM 接口改到上面的地址；你当前的 API Key 会保留，之后获取新闻时会发送到该地址。只导入你信任的备份。",
    cancel:"取消", confirmImport:"覆盖导入"
  },
  "zh-TW": {
    backupTitle:"備份", exportBackup:"匯出備份",
    exportDesc:"把待辦、筆記、常用網站、語言、主題、搜尋引擎、LLM 地址與模型和當日新聞快取下載成一個 JSON 檔案，換電腦或瀏覽器時可匯入還原。",
    includeKey:"包含 API Key",
    includeKeyDesc:"預設不匯出 Key。打開後 Key 會寫進備份檔案——含 Key 的檔案不要分享給任何人。",
    importBackup:"匯入備份", importDesc:"選擇之前匯出的備份檔案，確認後覆蓋目前資料。", importBtn:"選擇檔案",
    exportedOk:"備份檔案已下載 ✓", exportedKeyOk:"備份檔案已下載 ✓ 檔案含 API Key，請妥善保管，不要分享。",
    importedOk:"匯入成功，資料已還原 ✓",
    backupInvalid:"這不是有效的 Blazar OS 備份檔案，現有資料沒有改動。",
    importConfirmTitle:"確認匯入備份？",
    importConfirmBody:"匯入將覆蓋目前的待辦、筆記、常用網站和設定，此操作無法復原。",
    importSummary:"備份匯出於 {date} · 待辦 {todos} 件 · 常用網站 {sites} 個",
    importKeyNote:"這份備份包含 API Key，將一併還原。",
    importNoKeyNote:"這份備份不含 API Key，目前的 Key 會保留。",
    importEndpointNote:"LLM 接口：{host} · 模型：{model}",
    importEndpointWarn:"注意：這會把 LLM 接口改到上面的地址；你目前的 API Key 會保留，之後取得新聞時會傳送到該地址。只匯入你信任的備份。",
    cancel:"取消", confirmImport:"覆蓋匯入"
  },
  "en": {
    backupTitle:"Backup", exportBackup:"Export backup",
    exportDesc:"Download your to-dos, notes, websites, language, theme, search engine, LLM endpoint and model, and today's news cache as one JSON file to restore on another computer or browser.",
    includeKey:"Include API key",
    includeKeyDesc:"The key is left out by default. Turn this on to write it into the backup file — never share a file that contains your key.",
    importBackup:"Import backup", importDesc:"Pick a backup file you exported earlier; after you confirm, it replaces your current data.", importBtn:"Choose file",
    exportedOk:"Backup file downloaded ✓", exportedKeyOk:"Backup file downloaded ✓ It contains your API key — keep it safe and don't share it.",
    importedOk:"Import complete — your data has been restored ✓",
    backupInvalid:"That isn't a valid Blazar OS backup file. Your current data was not changed.",
    importConfirmTitle:"Import this backup?",
    importConfirmBody:"Importing will overwrite your current to-dos, notes, websites and settings. This can't be undone.",
    importSummary:"Exported {date} · {todos} to-dos · {sites} websites",
    importKeyNote:"This backup contains an API key, which will also be restored.",
    importNoKeyNote:"This backup has no API key, so your current key will be kept.",
    importEndpointNote:"LLM endpoint: {host} · Model: {model}",
    importEndpointWarn:"Note: this changes your LLM endpoint to the address above. Your current API key is kept and will be sent to that address when fetching news. Only import backups you trust.",
    cancel:"Cancel", confirmImport:"Overwrite & import"
  },
  "ja": {
    backupTitle:"バックアップ", exportBackup:"バックアップを書き出す",
    exportDesc:"ToDo、メモ、よく使うサイト、言語、テーマ、検索エンジン、LLMアドレスとモデル、当日のニュースキャッシュを1つのJSONファイルとしてダウンロードし、別のパソコンやブラウザで復元できます。",
    includeKey:"API Keyを含める",
    includeKeyDesc:"Keyはデフォルトでは含まれません。オンにするとバックアップファイルに書き込まれます。Keyを含むファイルは誰にも共有しないでください。",
    importBackup:"バックアップを読み込む", importDesc:"以前書き出したバックアップファイルを選ぶと、確認後に現在のデータを置き換えます。", importBtn:"ファイルを選ぶ",
    exportedOk:"バックアップファイルをダウンロードしました ✓", exportedKeyOk:"バックアップファイルをダウンロードしました ✓ API Keyが含まれています。大切に保管し、共有しないでください。",
    importedOk:"読み込み完了。データを復元しました ✓",
    backupInvalid:"有効な Blazar OS バックアップファイルではありません。現在のデータは変更されていません。",
    importConfirmTitle:"このバックアップを読み込みますか？",
    importConfirmBody:"読み込むと現在のToDo、メモ、よく使うサイト、設定が上書きされます。この操作は取り消せません。",
    importSummary:"書き出し日時 {date} · ToDo {todos} 件 · サイト {sites} 件",
    importKeyNote:"このバックアップにはAPI Keyが含まれており、あわせて復元されます。",
    importNoKeyNote:"このバックアップにAPI Keyは含まれていないため、現在のKeyが保持されます。",
    importEndpointNote:"LLMアドレス：{host} · モデル：{model}",
    importEndpointWarn:"注意：LLMアドレスが上記のアドレスに変更されます。現在のAPI Keyは保持され、ニュース取得時にそのアドレスへ送信されます。信頼できるバックアップだけを読み込んでください。",
    cancel:"キャンセル", confirmImport:"上書きして読み込む"
  },
  "de": {
    backupTitle:"Sicherung", exportBackup:"Sicherung exportieren",
    exportDesc:"Lade deine Aufgaben, Notizen, Websites, Sprache, Design, Suchmaschine, LLM-Adresse und Modell sowie den Nachrichten-Zwischenspeicher von heute als eine JSON-Datei herunter, um sie auf einem anderen Computer oder Browser wiederherzustellen.",
    includeKey:"API-Key einschließen",
    includeKeyDesc:"Der Key bleibt standardmäßig draußen. Schalte dies ein, um ihn in die Sicherungsdatei zu schreiben – teile eine Datei mit deinem Key niemals mit jemandem.",
    importBackup:"Sicherung importieren", importDesc:"Wähle eine früher exportierte Sicherungsdatei; nach deiner Bestätigung ersetzt sie deine aktuellen Daten.", importBtn:"Datei wählen",
    exportedOk:"Sicherungsdatei heruntergeladen ✓", exportedKeyOk:"Sicherungsdatei heruntergeladen ✓ Sie enthält deinen API-Key – bewahre sie sicher auf und teile sie nicht.",
    importedOk:"Import abgeschlossen – deine Daten wurden wiederhergestellt ✓",
    backupInvalid:"Das ist keine gültige Blazar-OS-Sicherungsdatei. Deine aktuellen Daten wurden nicht verändert.",
    importConfirmTitle:"Diese Sicherung importieren?",
    importConfirmBody:"Der Import überschreibt deine aktuellen Aufgaben, Notizen, Websites und Einstellungen. Das lässt sich nicht rückgängig machen.",
    importSummary:"Exportiert am {date} · {todos} Aufgaben · {sites} Websites",
    importKeyNote:"Diese Sicherung enthält einen API-Key, der ebenfalls wiederhergestellt wird.",
    importNoKeyNote:"Diese Sicherung enthält keinen API-Key, dein aktueller Key bleibt erhalten.",
    importEndpointNote:"LLM-Adresse: {host} · Modell: {model}",
    importEndpointWarn:"Achtung: Dies ändert deine LLM-Adresse zu der oben genannten. Dein aktueller API-Key bleibt erhalten und wird beim Abrufen der Nachrichten an diese Adresse gesendet. Importiere nur Sicherungen, denen du vertraust.",
    cancel:"Abbrechen", confirmImport:"Überschreiben & importieren"
  },
  "ru": {
    backupTitle:"Резервная копия", exportBackup:"Экспортировать копию",
    exportDesc:"Скачайте задачи, заметки, сайты, язык, тему, поисковую систему, адрес и модель LLM и сегодняшний кэш новостей одним JSON-файлом, чтобы восстановить их на другом компьютере или в другом браузере.",
    includeKey:"Включить ключ API",
    includeKeyDesc:"По умолчанию ключ не включается. Включите, чтобы записать его в файл копии, — никогда не делитесь файлом, содержащим ваш ключ.",
    importBackup:"Импортировать копию", importDesc:"Выберите ранее экспортированный файл копии; после подтверждения он заменит ваши текущие данные.", importBtn:"Выбрать файл",
    exportedOk:"Файл копии скачан ✓", exportedKeyOk:"Файл копии скачан ✓ В нём есть ваш ключ API — храните его в безопасности и не делитесь им.",
    importedOk:"Импорт завершён — данные восстановлены ✓",
    backupInvalid:"Это не действительный файл резервной копии Blazar OS. Ваши текущие данные не изменены.",
    importConfirmTitle:"Импортировать эту копию?",
    importConfirmBody:"Импорт перезапишет ваши текущие задачи, заметки, сайты и настройки. Это действие нельзя отменить.",
    importSummary:"Экспортировано: {date} · задач: {todos} · сайтов: {sites}",
    importKeyNote:"Эта копия содержит ключ API, он тоже будет восстановлен.",
    importNoKeyNote:"В этой копии нет ключа API, поэтому ваш текущий ключ сохранится.",
    importEndpointNote:"Адрес LLM: {host} · Модель: {model}",
    importEndpointWarn:"Внимание: адрес LLM изменится на указанный выше. Ваш текущий ключ API сохранится и будет отправляться на этот адрес при получении новостей. Импортируйте только копии, которым доверяете.",
    cancel:"Отмена", confirmImport:"Перезаписать и импортировать"
  },
  "es": {
    backupTitle:"Copia de seguridad", exportBackup:"Exportar copia",
    exportDesc:"Descarga tus tareas, notas, sitios web, idioma, tema, buscador, dirección y modelo LLM y la caché de noticias de hoy en un solo archivo JSON para restaurarlos en otro ordenador o navegador.",
    includeKey:"Incluir la clave API",
    includeKeyDesc:"La clave queda fuera por defecto. Activa esto para escribirla en el archivo de copia: nunca compartas un archivo que contenga tu clave.",
    importBackup:"Importar copia", importDesc:"Elige un archivo de copia exportado antes; tras tu confirmación, reemplazará tus datos actuales.", importBtn:"Elegir archivo",
    exportedOk:"Archivo de copia descargado ✓", exportedKeyOk:"Archivo de copia descargado ✓ Contiene tu clave API: guárdalo bien y no lo compartas.",
    importedOk:"Importación completa: tus datos se han restaurado ✓",
    backupInvalid:"Ese no es un archivo de copia válido de Blazar OS. Tus datos actuales no se han modificado.",
    importConfirmTitle:"¿Importar esta copia?",
    importConfirmBody:"La importación sobrescribirá tus tareas, notas, sitios web y ajustes actuales. Esto no se puede deshacer.",
    importSummary:"Exportada el {date} · {todos} tareas · {sites} sitios web",
    importKeyNote:"Esta copia contiene una clave API, que también se restaurará.",
    importNoKeyNote:"Esta copia no contiene ninguna clave API, así que se conservará tu clave actual.",
    importEndpointNote:"Dirección LLM: {host} · Modelo: {model}",
    importEndpointWarn:"Atención: esto cambia tu dirección LLM a la indicada arriba. Tu clave API actual se conserva y se enviará a esa dirección al obtener las noticias. Importa solo copias en las que confíes.",
    cancel:"Cancelar", confirmImport:"Sobrescribir e importar"
  },
  "ko": {
    backupTitle:"백업", exportBackup:"백업 내보내기",
    exportDesc:"할 일, 메모, 자주 가는 사이트, 언어, 테마, 검색 엔진, LLM 주소와 모델, 오늘 뉴스 캐시를 하나의 JSON 파일로 내려받아 다른 컴퓨터나 브라우저에서 복원할 수 있습니다.",
    includeKey:"API Key 포함",
    includeKeyDesc:"Key는 기본적으로 제외됩니다. 켜면 백업 파일에 기록됩니다. Key가 든 파일은 누구와도 공유하지 마세요.",
    importBackup:"백업 가져오기", importDesc:"이전에 내보낸 백업 파일을 선택하면, 확인 후 현재 데이터를 교체합니다.", importBtn:"파일 선택",
    exportedOk:"백업 파일을 내려받았습니다 ✓", exportedKeyOk:"백업 파일을 내려받았습니다 ✓ API Key가 들어 있으니 안전하게 보관하고 공유하지 마세요.",
    importedOk:"가져오기 완료 — 데이터가 복원되었습니다 ✓",
    backupInvalid:"유효한 Blazar OS 백업 파일이 아닙니다. 현재 데이터는 변경되지 않았습니다.",
    importConfirmTitle:"이 백업을 가져올까요?",
    importConfirmBody:"가져오면 현재 할 일, 메모, 자주 가는 사이트, 설정이 덮어써집니다. 이 작업은 되돌릴 수 없습니다.",
    importSummary:"내보낸 날짜 {date} · 할 일 {todos}개 · 사이트 {sites}개",
    importKeyNote:"이 백업에는 API Key가 들어 있어 함께 복원됩니다.",
    importNoKeyNote:"이 백업에는 API Key가 없어 현재 Key가 유지됩니다.",
    importEndpointNote:"LLM 주소: {host} · 모델: {model}",
    importEndpointWarn:"주의: LLM 주소가 위 주소로 변경됩니다. 현재 API Key는 유지되며 뉴스를 가져올 때 그 주소로 전송됩니다. 신뢰할 수 있는 백업만 가져오세요.",
    cancel:"취소", confirmImport:"덮어쓰고 가져오기"
  }
  };
  Object.keys(BACKUP_I18N).forEach(function(code){
    if (I18N[code]) Object.assign(I18N[code], BACKUP_I18N[code]);
  });

  var lang = store.get("language", "zh-CN");
  if (!I18N[lang]) lang = "zh-CN";
  function t(key, params){
    var s = (I18N[lang] && I18N[lang][key]) || I18N["zh-CN"][key] || key;
    if (params) Object.keys(params).forEach(function(k){
      s = s.split("{" + k + "}").join(String(params[k]));
    });
    return s;
  }
  function langName(id){
    for (var i = 0; i < LANGUAGES.length; i++) if (LANGUAGES[i].id === id) return LANGUAGES[i].name;
    return id;
  }
  function appName(id){ return t("app_" + id); }
  function appHint(id){ return t("hint_" + id); }
  function localeDate(d, withWeekday){
    try {
      return new Intl.DateTimeFormat(lang, withWeekday
        ? { year:"numeric", month:"long", day:"numeric", weekday:"long" }
        : { year:"numeric", month:"long", day:"numeric" }).format(d);
    } catch(e){
      return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    }
  }

  /* ---------- daily signal ---------- */
  var SIGNALS = [
    "星核稳定，喷流指向右上。",
    "今日宜出发，不宜原地打转。",
    "一颗小行星路过，带走了昨天的烦恼。",
    "信号强度良好，适合联系远方的人。",
    "黑洞在远处安静地转，别去打扰它。",
    "你的轨道今天很干净。",
    "有颗星星为你多亮了一格像素。",
    "喷流加速中，先把手头的事做完。",
    "宇宙背景辐射里藏着一句晚安。",
    "今日航向：先难后易。",
    "一颗彗星排队等着许愿。",
    "星图已更新，旧路线自动失效。",
    "引力正常，心情可以失重一会儿。",
    "远处有新星诞生，值得庆祝一下。",
    "今天的星光适合读一页书。",
    "飞船电量充足，胆子也可以大一点。",
    "陨石雨已绕行，安心赶路。",
    "你的名字在星图上闪了一下。",
    "信号延迟 3 秒，好消息在路上。",
    "今日宜整理轨道，删掉没用的东西。",
    "一颗卫星说：它看见你努力了。",
    "星核温度刚好，适合开始新项目。",
    "宇宙很大，但你的桌面刚刚好。",
    "喷流尾迹里有一行小字：慢慢来。",
    "今天适合把待办清到只剩星星。",
    "月亮值班中，太阳去休息了。",
    "有光从 4 年外赶来，刚好到你这里。",
    "轨道交汇日，适合见老朋友。",
    "星尘浓度适宜，灵感容易着陆。",
    "今日航速：稳。方向：对。",
    "黑洞退潮，露出一小片新大陆。",
    "你的飞船在星图上留下了好看的尾迹。",
    "信号已加密，内容是：你做得不错。",
    "一颗行星转身，露出没见过的那面。",
    "今日宜抬头，不宜低头刷太久。",
    "星核说：出发的人运气不会差。"
  ];
  var SIGNALS_I18N = {
    "zh-TW": ["星核穩定，噴流指向右上。","今日宜出發，不宜原地打轉。","你的軌道今天很乾淨。","訊號強度良好，適合聯絡遠方的人。","今日航向：先難後易。","星圖已更新，舊路線自動失效。","有光從 4 年外趕來，剛好到你這裡。","星塵濃度適宜，靈感容易著陸。","今日宜抬頭，不宜低頭刷太久。","星核說：出發的人運氣不會差。","引力正常，心情可以失重一會兒。","宇宙很大，但你的桌面剛剛好。"],
    "en": ["The core is stable; the jets point up and to the right.","Today favours setting out, not going in circles.","Your orbit is clean today.","Signal strength is good — a fine day to reach someone far away.","Today's heading: hard things first.","The star map has updated; old routes have expired.","Light from four years away arrives right where you are.","Stardust levels are just right for ideas to land.","Look up today; don't stare down too long.","The core says: people who set out get lucky.","Gravity is normal; your mood may float for a while.","The universe is vast, but your desktop is just right."],
    "ja": ["星核は安定し、ジェットは右上を向いています。","今日は出発に向き、堂々巡りには向きません。","今日のあなたの軌道はきれいです。","信号は良好。遠くの人に連絡するのに良い日です。","今日の進路：難しいことから先に。","星図が更新され、古いルートは失効しました。","4年前の光が、ちょうどあなたのもとに届きます。","星屑の濃度がちょうどよく、ひらめきが着陸しやすい日です。","今日は見上げる日。長く下を向きすぎないで。","星核曰く：出発する人に運は味方します。","重力は正常。気分は少し無重力でも大丈夫です。","宇宙は広いけれど、あなたのデスクトップはちょうどいい。"],
    "de": ["Der Kern ist stabil; die Jets zeigen nach rechts oben.","Heute ist gut zum Aufbrechen, nicht zum Kreisen.","Deine Umlaufbahn ist heute sauber.","Die Signalstärke ist gut – ein guter Tag, um jemanden Fernes zu erreichen.","Heutiger Kurs: erst das Schwere.","Die Sternkarte ist aktualisiert; alte Routen sind verfallen.","Licht von vor vier Jahren kommt genau bei dir an.","Die Sternstaubdichte stimmt – Ideen können landen.","Schau heute nach oben; starr nicht zu lange nach unten.","Der Kern sagt: Wer aufbricht, hat Glück.","Die Schwerkraft ist normal; deine Stimmung darf kurz schweben.","Das Universum ist riesig, aber dein Desktop ist genau richtig."],
    "ru": ["Ядро стабильно, джеты направлены вправо вверх.","Сегодня хорошо отправляться в путь, а не ходить по кругу.","Ваша орбита сегодня чиста.","Сигнал хороший — подходящий день связаться с кем-то далёким.","Курс на сегодня: сначала трудное.","Звёздная карта обновлена; старые маршруты недействительны.","Свет четырёхлетней давности прибывает прямо к вам.","Плотность звёздной пыли в норме — идеям легко приземлиться.","Сегодня смотрите вверх и не глядите вниз слишком долго.","Ядро говорит: тем, кто отправляется, везёт.","Гравитация в норме; настроению можно немного побыть в невесомости.","Вселенная огромна, а ваш рабочий стол — в самый раз."],
    "es": ["El núcleo está estable; los chorros apuntan arriba a la derecha.","Hoy favorece partir, no dar vueltas.","Tu órbita está limpia hoy.","La señal es buena: buen día para contactar a alguien lejano.","Rumbo de hoy: primero lo difícil.","El mapa estelar se actualizó; las rutas viejas caducaron.","Luz de hace cuatro años llega justo donde estás.","El polvo estelar está en su punto para que aterricen ideas.","Hoy mira hacia arriba; no mires abajo demasiado tiempo.","El núcleo dice: a quien parte, la suerte lo acompaña.","La gravedad es normal; tu ánimo puede flotar un rato.","El universo es enorme, pero tu escritorio es justo el adecuado."],
    "ko": ["성핵은 안정적이고 제트는 오른쪽 위를 향합니다.","오늘은 출발하기 좋고, 제자리 돌기에는 좋지 않습니다.","오늘 당신의 궤도는 깨끗합니다.","신호가 좋습니다. 멀리 있는 사람에게 연락하기 좋은 날입니다.","오늘의 항로: 어려운 것부터.","성도가 업데이트되어 옛 경로는 만료되었습니다.","4년 전의 빛이 지금 당신에게 도착합니다.","성진 농도가 적당해 영감이 착륙하기 쉽습니다.","오늘은 올려다보는 날. 너무 오래 내려다보지 마세요.","성핵이 말합니다: 출발하는 사람에게 운이 따릅니다.","중력은 정상입니다. 기분은 잠시 무중력이어도 좋습니다.","우주는 크지만, 당신의 바탕화면은 딱 맞습니다."]
  };
  var signalIdx = Math.floor(dayRand() * SIGNALS.length);
  function currentSignal(){
    var arr = (lang === "zh-CN") ? SIGNALS : (SIGNALS_I18N[lang] || SIGNALS);
    return arr[signalIdx % arr.length];
  }
  function renderSignal(){
    var s = currentSignal();
    $("#signal").innerHTML = "<b>" + esc(t("signalLabel")) + "</b>　" + esc(s);
    $("#traySignal").textContent = "✦ " + s;
    $("#traySignal").title = s;
  }

  /* ---------- theme ---------- */
  var theme = store.get("theme", "dark");
  function applyTheme(nextTheme){
    theme = nextTheme;
    document.documentElement.setAttribute("data-theme", nextTheme);
    store.set("theme", nextTheme);
    drawStars();
    document.querySelectorAll(".theme-select-btn .sel-label").forEach(function(el){
      el.textContent = t(nextTheme === "light" ? "themeLight" : "themeDark");
    });
  }

  /* ---------- starfield (re-seeded daily) ---------- */
  var starCanvas = $("#stars"), starCtx = starCanvas.getContext("2d");
  var starPts = [];
  function buildStars(){
    var r = rng(seedFrom("stars-" + dayKey));
    starPts = [];
    var n = Math.min(260, Math.floor(window.innerWidth * window.innerHeight / 9000));
    for (var i = 0; i < n; i++){
      starPts.push({
        x: r(), y: r(),
        s: r() < 0.12 ? 3 : (r() < 0.4 ? 2 : 1),
        a: 0.25 + r() * 0.75,
        tw: r() * Math.PI * 2
      });
    }
  }
  function drawStars(t){
    var w = window.innerWidth, h = window.innerHeight;
    if (starCanvas.width !== w || starCanvas.height !== h){
      starCanvas.width = w; starCanvas.height = h; buildStars();
    }
    var light = theme === "light";
    starCtx.clearRect(0, 0, w, h);
    starCtx.fillStyle = light ? "#0a0a0a" : "#f4f4f0";
    for (var i = 0; i < starPts.length; i++){
      var p = starPts[i];
      var tw = t ? (0.72 + 0.28 * Math.sin(t / 900 + p.tw)) : 1;
      starCtx.globalAlpha = (light ? p.a * 0.55 : p.a) * tw;
      starCtx.fillRect(Math.floor(p.x * w), Math.floor(p.y * h), p.s, p.s);
      if (p.s === 3){
        starCtx.globalAlpha *= 0.5;
        starCtx.fillRect(Math.floor(p.x * w) - 3, Math.floor(p.y * h) + 1, 9, 1);
        starCtx.fillRect(Math.floor(p.x * w) + 1, Math.floor(p.y * h) - 3, 1, 9);
      }
    }
    starCtx.globalAlpha = 1;
  }
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function starLoop(t){ drawStars(t); if (!reduced) requestAnimationFrame(starLoop); }

  /* ---------- pixel art: blazar core + jets ---------- */
  function coreSVG(color){
    // grid 40x30, core bottom-left, three stepped jets to upper-right
    var cells = [];
    function px(x, y, s, o){ cells.push('<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" opacity="' + o + '"/>'); }
    // core cluster
    var core = [[3,25,2.2,1],[5.4,24.2,1.5,1],[2,23.4,1.4,.9],[4.2,27.2,1.4,.9],[6.6,26,1,.85],[1,25.6,1,.7],[3.4,22.2,1,.8],[7.4,24.4,.9,.6],[5.6,28.2,.9,.7],[2.2,28.2,.9,.55],[0.6,27.4,.7,.45]];
    core.forEach(function(c){ px(c[0], c[1], c[2], c[3]); });
    // jets: three diagonal stepped lines, fading + thinning
    var jets = [
      { dx: 1.55, dy: -1.0, len: 21, off: 0 },
      { dx: 1.25, dy: -1.12, len: 17, off: 2.2 },
      { dx: 1.85, dy: -0.82, len: 15, off: -1.6 }
    ];
    jets.forEach(function(j){
      for (var i = 0; i < j.len; i++){
        var x = 6 + j.dx * i + (i % 3 === 2 ? 0.6 : 0);
        var y = 24 + j.dy * i + j.off * (i / j.len);
        var s = i < 4 ? 1.6 : (i < 10 ? 1.15 : 0.8);
        var o = Math.max(0.12, 0.95 - i * 0.045);
        if (i % 5 !== 4 || i < 6) px(x.toFixed(2), y.toFixed(2), s, o.toFixed(2));
      }
    });
    return '<svg viewBox="0 0 40 30" fill="' + color + '" aria-hidden="true">' + cells.join("") + "</svg>";
  }
  function paintCores(){
    var c = theme === "light" ? "#0a0a0a" : "#f4f4f0";
    $("#coreArt").innerHTML = coreSVG(c);
    document.querySelectorAll(".core-mini").forEach(function(el){ el.innerHTML = coreSVG(c); });
  }

  /* ---------- pixel planets ---------- */
  function planetSVG(app){
    var N = 16, cells = [], cx = 7.5, cy = 7.5, R = app.ring ? 5.2 : 6.4;
    var r = rng(seedFrom("planet-" + app.id));
    var craters = [];
    for (var i = 0; i < 5; i++) craters.push([3 + r() * 10, 3 + r() * 10, 0.8 + r() * 1.3]);
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++){
      var d = Math.hypot(x - cx, y - cy);
      var fill = null;
      if (d <= R){
        var lit = (cx - x) + (cy - y); // light from upper-left
        fill = lit > 4 ? app.hi : (lit < -4 ? app.lo : app.mid);
        for (var k = 0; k < craters.length; k++){
          if (Math.hypot(x - craters[k][0], y - craters[k][1]) < craters[k][2]) fill = app.lo;
        }
        if (app.bands && (y === 6 || y === 10)) fill = app.lo;
        if (app.bands && y === 8) fill = app.hi;
      }
      if (app.ring){
        var ringD = Math.abs((x - cx) * 0.32 + (y - cy));
        if (Math.abs(x - cx) > R - 1 && Math.abs(x - cx) <= 7.6 && ringD < 0.85) fill = app.hi;
      }
      if (app.moon && Math.hypot(x - 13, y - 3) <= 1.6) fill = "#c9c9c0";
      if (fill) cells.push('<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + fill + '"/>');
    }
    return '<svg class="planet" viewBox="0 0 16 16" aria-hidden="true">' + cells.join("") + "</svg>";
  }

  /* ---------- apps ---------- */
  var APPS = [
    { id:"todo",  hi:"#b8f0d0", mid:"#4fae7d", lo:"#256b47" },
    { id:"notes",  hi:"#ffe9a8", mid:"#e0b64f", lo:"#96702a", bands:true },
    { id:"sites",  hi:"#bcd8ff", mid:"#5b8fd6", lo:"#2f558f", ring:true },
    { id:"news",  hi:"#a8f0ff", mid:"#3fa7c4", lo:"#1f5f78", moon:true },
    { id:"memory",  hi:"#e3c8ff", mid:"#9a6fd0", lo:"#5b3d8a", moon:true },
    { id:"toolbox",  hi:"#ffc4b8", mid:"#d97a5f", lo:"#8f4630", bands:true },
    { id:"settings", hi:"#f4f4f0", mid:"#a8a8a0", lo:"#55554f", ring:true }
  ];
  var SPONSOR = { id:"sponsor", hi:"#ffe9a8", mid:"#c9a13f", lo:"#7d611f", ring:true };
  function appById(id){
    if (id === "sponsor") return SPONSOR;
    for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i];
    return null;
  }

  /* ---------- clock / date / greeting ---------- */
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function tick(){
    var d = new Date();
    $("#clock").innerHTML =
      pad(d.getHours()) + '<span class="colon">:</span>' + pad(d.getMinutes()) +
      '<span class="sec">' + pad(d.getSeconds()) + "</span>";
    $("#clock").setAttribute("aria-label", t("clockAria", { time: pad(d.getHours()) + ":" + pad(d.getMinutes()) }));
    $("#dateLine").textContent = localeDate(d, true);
    var h = d.getHours();
    $("#greet").textContent = t(
      h < 5 ? "greetNight" : h < 9 ? "greetMorning" : h < 12 ? "greetLateMorning" :
      h < 14 ? "greetNoon" : h < 18 ? "greetAfternoon" : h < 23 ? "greetEvening" : "greetNight");
    $("#trayClock").textContent = pad(h) + ":" + pad(d.getMinutes());
  }
  renderSignal();

  /* ---------- search + engine picker ---------- */
  var ENGINES = [
    { id:"google",     name:"Google",     glyph:"G",  bg:"#ffffff", fg:"#4285f4",
      url:"https://www.google.com/search?q=" },
    { id:"bing",       name:"Bing",       glyph:"B",  bg:"#0c8484", fg:"#ffffff",
      url:"https://www.bing.com/search?q=" },
    { id:"duckduckgo", name:"DuckDuckGo", glyph:"D",  bg:"#de5833", fg:"#ffffff",
      url:"https://duckduckgo.com/?q=" },
    { id:"baidu",      name:"百度",        glyph:"百", bg:"#306eff", fg:"#ffffff",
      url:"https://www.baidu.com/s?wd=" }
  ];
  function engineById(id){
    for (var i = 0; i < ENGINES.length; i++) if (ENGINES[i].id === id) return ENGINES[i];
    return ENGINES[0];
  }
  var engine = engineById(store.get("searchEngine", "google"));
  var engineBtn = $("#engineBtn"), engineMenu = $("#engineMenu"), engineGlyph = $("#engineGlyph");

  function engineName(en){ return en.id === "baidu" ? t("baidu") : en.name; }
  function applyEngine(id, save){
    engine = engineById(id);
    if (save) store.set("searchEngine", engine.id);
    engineGlyph.textContent = engine.glyph;
    engineGlyph.style.background = engine.bg;
    engineGlyph.style.color = engine.fg;
    engineBtn.setAttribute("aria-label", t("engineChoose", { name: engineName(engine) }));
    engineBtn.title = t("engineTitle", { name: engineName(engine) });
    $("#searchInput").placeholder = t("searchPlaceholder", { name: engineName(engine) });
    engineMenu.setAttribute("aria-label", t("engineMenu"));
    engineMenu.querySelectorAll(".engine-item").forEach(function(item){
      var en = engineById(item.getAttribute("data-engine"));
      var lab = item.querySelector(".engine-label");
      if (lab) lab.textContent = engineName(en);
      var selected = item.getAttribute("data-engine") === engine.id;
      item.setAttribute("aria-checked", selected ? "true" : "false");
      item.querySelector(".check").textContent = selected ? "✓" : "";
    });
  }
  ENGINES.forEach(function(en){
    var item = document.createElement("button");
    item.type = "button";
    item.className = "engine-item";
    item.setAttribute("role", "menuitemradio");
    item.setAttribute("data-engine", en.id);
    item.setAttribute("aria-checked", "false");
    var g = document.createElement("span");
    g.className = "engine-glyph px";
    g.setAttribute("aria-hidden", "true");
    g.textContent = en.glyph;
    g.style.background = en.bg;
    g.style.color = en.fg;
    var label = document.createElement("span");
    label.className = "engine-label";
    label.textContent = engineName(en);
    var check = document.createElement("span");
    check.className = "check";
    check.setAttribute("aria-hidden", "true");
    item.appendChild(g); item.appendChild(label); item.appendChild(check);
    item.addEventListener("click", function(){
      applyEngine(en.id, true);
      closeEngineMenu();
      $("#searchInput").focus();
    });
    engineMenu.appendChild(item);
  });
  function positionEngineMenu(){
    var rect = engineBtn.getBoundingClientRect();
    var w = engineMenu.offsetWidth, h = engineMenu.offsetHeight;
    var left = Math.max(8, Math.min(rect.left, window.innerWidth - w - 8));
    var top = rect.bottom + 8;
    if (top + h > window.innerHeight - 8) top = Math.max(8, rect.top - h - 8);
    engineMenu.style.left = left + "px";
    engineMenu.style.top = top + "px";
  }
  function openEngineMenu(){
    closeMenu();
    engineMenu.hidden = false;
    engineBtn.setAttribute("aria-expanded", "true");
    positionEngineMenu();
    var current = engineMenu.querySelector('[data-engine="' + engine.id + '"]');
    if (current) current.focus();
  }
  function closeEngineMenu(){
    engineMenu.hidden = true;
    engineBtn.setAttribute("aria-expanded", "false");
  }
  engineBtn.addEventListener("click", function(e){
    e.stopPropagation();
    if (engineMenu.hidden) openEngineMenu(); else closeEngineMenu();
  });
  engineMenu.addEventListener("keydown", function(e){
    var items = Array.prototype.slice.call(engineMenu.querySelectorAll(".engine-item"));
    var idx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp"){
      e.preventDefault();
      var next = e.key === "ArrowDown"
        ? items[(idx + 1) % items.length]
        : items[(idx - 1 + items.length) % items.length];
      next.focus();
    } else if (e.key === "Home"){ e.preventDefault(); items[0].focus(); }
    else if (e.key === "End"){ e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === "Tab"){ closeEngineMenu(); }
  });
  applyEngine(engine.id, false);

  $("#searchForm").addEventListener("submit", function(e){
    e.preventDefault();
    var q = $("#searchInput").value.trim();
    if (!q) return;
    var url;
    if (/^https?:\/\//i.test(q)) url = q;
    else if (/^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(q)) url = "https://" + q;
    else url = engine.url + encodeURIComponent(q);
    window.open(url, "_blank", "noopener");
  });

  /* ---------- desktop icons + sponsor ---------- */
  var iconsEl = $("#icons");
  function buildIcons(){
    iconsEl.innerHTML = "";
    iconsEl.setAttribute("aria-label", t("desktopApps"));
    APPS.forEach(function(app){
      var b = document.createElement("button");
      b.type = "button"; b.className = "icon";
      b.setAttribute("aria-label", t("openApp", { name: appName(app.id) }));
      b.innerHTML = planetSVG(app) + "<span>" + esc(appName(app.id)) + "</span>";
      b.addEventListener("click", function(){ openApp(app.id); });
      iconsEl.appendChild(b);
    });
    $("#sponsor").setAttribute("aria-label", t("sponsorAria"));
  }
  buildIcons();
  $("#sponsor .planet-slot").innerHTML = planetSVG(SPONSOR);
  $("#sponsor").addEventListener("click", function(){ openApp("sponsor"); });

  /* ---------- window manager ---------- */
  var layer = $("#winLayer"), chipsEl = $("#chips");
  var wins = {}; // id -> {el, chip}
  var zTop = 10, cascade = 0;

  function openApp(id){
    closeMenu();
    closeEngineMenu();
    closeSelectMenu();
    if (wins[id]){
      wins[id].el.style.display = "";
      focusWin(id);
      return;
    }
    var app = appById(id);
    var el = document.createElement("section");
    el.className = "win" + (id === "settings" ? " xwide" : (id === "sites" || id === "news") ? " wide" : "");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", appName(id));
    var desk = $("#desktop").getBoundingClientRect();
    var off = (cascade++ % 5) * 34;
    el.style.left = Math.max(12, Math.min(desk.width - 460, desk.width / 2 - 210 + off)) + "px";
    el.style.top = Math.max(12, desk.height / 2 - 240 + off) + "px";
    el.innerHTML =
      '<div class="win-bar">' + planetSVG(app) +
        "<h2>" + esc(appName(id)) + "</h2>" +
        '<button type="button" class="win-btn" data-act="min" aria-label="' + esc(t("minimize")) + '">–</button>' +
        '<button type="button" class="win-btn" data-act="close" aria-label="' + esc(t("close")) + '">✕</button>' +
      "</div>" +
      '<div class="win-body"></div>';
    layer.appendChild(el);

    var chip = document.createElement("button");
    chip.type = "button"; chip.className = "chip";
    chip.innerHTML = planetSVG(app) + '<span class="chip-label">' + esc(appName(id)) + "</span>";
    chip.setAttribute("aria-label", t("switchWindow", { name: appName(id) }));
    chip.addEventListener("click", function(){
      if (el.style.display === "none"){ el.style.display = ""; focusWin(id); }
      else if (el.classList.contains("is-top")){ el.style.display = "none"; refreshChips(); }
      else focusWin(id);
    });
    chipsEl.appendChild(chip);

    wins[id] = { el: el, chip: chip };
    buildContent(id, el.querySelector(".win-body"));

    el.addEventListener("pointerdown", function(){ focusWin(id); });
    el.querySelector('[data-act="close"]').addEventListener("click", function(){ closeWin(id); });
    el.querySelector('[data-act="min"]').addEventListener("click", function(){
      el.style.display = "none"; refreshChips();
    });
    makeDraggable(el, el.querySelector(".win-bar"));
    focusWin(id);
  }
  function closeWin(id){
    if (!wins[id]) return;
    wins[id].el.remove(); wins[id].chip.remove();
    delete wins[id];
    refreshChips();
  }
  function focusWin(id){
    Object.keys(wins).forEach(function(k){ wins[k].el.classList.remove("is-top"); });
    if (wins[id]){
      wins[id].el.style.zIndex = ++zTop;
      wins[id].el.classList.add("is-top");
    }
    refreshChips();
  }
  function refreshChips(){
    Object.keys(wins).forEach(function(k){
      var w = wins[k];
      w.chip.classList.toggle("active", w.el.style.display !== "none" && w.el.classList.contains("is-top"));
    });
  }
  function makeDraggable(el, bar){
    bar.addEventListener("pointerdown", function(e){
      if (e.target.closest(".win-btn")) return;
      if (window.innerWidth <= 720) return;
      var desk = $("#desktop").getBoundingClientRect();
      var rect = el.getBoundingClientRect();
      var dx = e.clientX - rect.left, dy = e.clientY - rect.top;
      bar.setPointerCapture(e.pointerId);
      function move(ev){
        var x = ev.clientX - dx, y = ev.clientY - dy;
        x = Math.max(-rect.width + 90, Math.min(desk.width - 90, x));
        y = Math.max(0, Math.min(desk.height - 44, y));
        el.style.left = x + "px"; el.style.top = y + "px";
      }
      function up(){
        bar.removeEventListener("pointermove", move);
        bar.removeEventListener("pointerup", up);
        bar.removeEventListener("pointercancel", up);
      }
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
      bar.addEventListener("pointercancel", up);
    });
  }

  /* ---------- window contents ---------- */
  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c];
    });
  }

  function buildContent(id, body){
    if (id === "todo") return buildTodo(body);
    if (id === "notes") return buildNotes(body);
    if (id === "sites") return buildSites(body);
    if (id === "news") return buildNews(body);
    if (id === "memory") return buildSoon(body, {
      badge: t("soonBadge"), art: "memory", intro: t("memoryIntro"),
      feats: [t("memoryFeat1"), t("memoryFeat2"), t("memoryFeat3")], note: t("memoryNote")
    });
    if (id === "toolbox") return buildSoon(body, {
      badge: t("soonBadge"), art: "toolbox", intro: t("toolboxIntro"),
      feats: [t("toolboxFeat1"), t("toolboxFeat2"), t("toolboxFeat3")], note: t("toolboxNote")
    });
    if (id === "settings") return buildSettings(body);
    if (id === "sponsor"){
      body.innerHTML =
        '<span class="soon-badge">' + esc(t("sponsorBadge")) + "</span>" +
        "<p>" + t("sponsorP1") + "</p>" +
        '<p class="muted">' + esc(t("sponsorP2")) + "</p>";
      return;
    }
  }

  function buildTodo(body){
    var todos = store.get("todos", []);
    body.innerHTML =
      '<form class="row-form"><input class="txt" type="text" placeholder="' + esc(t("todoPlaceholder")) + '" aria-label="' + esc(t("todoAria")) + '" maxlength="120" />' +
      '<button class="btn" type="submit">' + esc(t("add")) + "</button></form>" +
      '<ul class="todo-list"></ul>' +
      '<div class="win-foot"><span class="count"></span>' +
      '<button type="button" class="link-btn clear-done">' + esc(t("clearDone")) + "</button></div>";
    var list = body.querySelector(".todo-list"), count = body.querySelector(".count");
    function save(){ store.set("todos", todos); }
    function render(){
      list.innerHTML = "";
      if (!todos.length){
        list.innerHTML = '<li class="empty" style="border:0">' + t("todoEmpty") + "</li>";
      }
      todos.forEach(function(item, i){
        var li = document.createElement("li");
        if (item.done) li.className = "done";
        li.innerHTML =
          '<label><input type="checkbox" ' + (item.done ? "checked" : "") + ' aria-label="' + esc(t("markDone")) + '" />' +
          '<span class="t">' + esc(item.text) + "</span></label>" +
          '<button type="button" class="del" aria-label="' + esc(t("deleteTodo")) + '">✕</button>';
        li.querySelector("input").addEventListener("change", function(e){
          todos[i].done = e.target.checked; save(); render();
        });
        li.querySelector(".del").addEventListener("click", function(){
          todos.splice(i, 1); save(); render();
        });
        list.appendChild(li);
      });
      var left = todos.filter(function(item){ return !item.done; }).length;
      count.textContent = todos.length ? t("todoCount", { left: left, total: todos.length }) : "";
      body.querySelector(".clear-done").style.visibility =
        todos.some(function(item){ return item.done; }) ? "visible" : "hidden";
    }
    body.querySelector("form").addEventListener("submit", function(e){
      e.preventDefault();
      var input = body.querySelector(".txt");
      var v = input.value.trim();
      if (!v) return;
      todos.unshift({ text: v, done: false });
      input.value = ""; save(); render(); input.focus();
    });
    body.querySelector(".clear-done").addEventListener("click", function(){
      todos = todos.filter(function(item){ return !item.done; });
      save(); render();
    });
    render();
  }

  function buildNotes(body){
    body.innerHTML =
      '<textarea id="noteArea" aria-label="' + esc(t("noteAria")) + '"></textarea>' +
      '<div class="win-foot"><span class="saved muted">' + esc(t("savedLocal")) + '</span><span class="chars"></span></div>';
    body.querySelector("#noteArea").placeholder = t("notePlaceholder");
    var ta = body.querySelector("#noteArea");
    var saved = body.querySelector(".saved"), chars = body.querySelector(".chars");
    ta.value = store.get("notes", "");
    function meta(){ chars.textContent = t("chars", { n: ta.value.length }); }
    meta();
    var timer = null;
    ta.addEventListener("input", function(){
      store.set("notes", ta.value);
      saved.textContent = t("saving"); meta();
      clearTimeout(timer);
      timer = setTimeout(function(){ saved.textContent = t("savedLocalOk"); }, 350);
    });
  }

  var DEFAULT_SITES = [
    { name: "GitHub", url: "https://github.com" },
    { name: "YouTube", url: "https://www.youtube.com" },
    { name: "X", url: "https://x.com" },
    { name: "Google", url: "https://www.google.com" },
    { name: "Bilibili", url: "https://www.bilibili.com" },
    { name: "ChatGPT", url: "https://chatgpt.com" }
  ];
  function buildSites(body){
    var sites = store.get("sites", null);
    if (!Array.isArray(sites)) sites = DEFAULT_SITES.slice();
    body.innerHTML =
      '<div class="site-grid"></div>' +
      '<form class="site-form">' +
        '<input class="txt s-name" type="text" placeholder="' + esc(t("siteName")) + '" aria-label="' + esc(t("siteNameAria")) + '" maxlength="24" />' +
        '<input class="txt s-url" type="text" placeholder="' + esc(t("siteUrl")) + '" aria-label="' + esc(t("siteUrlAria")) + '" />' +
        '<button class="btn" type="submit">' + esc(t("add")) + "</button>" +
      "</form>" +
      '<p class="muted small" style="margin:12px 0 0">' + esc(t("sitesNote")) + "</p>";
    var grid = body.querySelector(".site-grid");
    function save(){ store.set("sites", sites); }
    function render(){
      grid.innerHTML = "";
      if (!sites.length){
        grid.innerHTML = '<p class="empty" style="grid-column:1/-1">' + esc(t("sitesEmpty")) + "</p>";
      }
      sites.forEach(function(s, i){
        var a = document.createElement("a");
        a.className = "site"; a.href = s.url; a.target = "_blank"; a.rel = "noopener";
        a.innerHTML =
          '<span class="glyph px">' + esc((s.name || "?").slice(0, 1).toUpperCase()) + "</span>" +
          '<span class="sname">' + esc(s.name) + "</span>" +
          '<button type="button" class="del" aria-label="' + esc(t("deleteSite", { name: s.name })) + '">✕</button>';
        a.querySelector(".del").addEventListener("click", function(e){
          e.preventDefault(); e.stopPropagation();
          sites.splice(i, 1); save(); render();
        });
        grid.appendChild(a);
      });
    }
    body.querySelector("form").addEventListener("submit", function(e){
      e.preventDefault();
      var name = body.querySelector(".s-name").value.trim();
      var url = body.querySelector(".s-url").value.trim();
      if (!url) return;
      if (!/^https?:\/\//i.test(url)) url = "https://" + url;
      if (!name){
        try { name = new URL(url).hostname.replace(/^www\./, ""); } catch(err){ name = url; }
      }
      sites.push({ name: name, url: url });
      body.querySelector(".s-name").value = "";
      body.querySelector(".s-url").value = "";
      save(); render();
    });
    render();
  }

  function buildSoon(body, cfg){
    var app = appById(cfg.art);
    body.innerHTML =
      '<span class="soon-badge">' + esc(cfg.badge) + "</span>" +
      '<span class="mini-art" style="width:96px;height:96px">' + planetSVG(app) + "</span>" +
      "<p>" + esc(cfg.intro) + "</p>" +
      '<ul class="feat">' + cfg.feats.map(function(f){ return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
      '<p class="muted small" style="margin-top:14px">' + esc(cfg.note) + "</p>";
    var svg = body.querySelector(".mini-art svg");
    svg.style.width = "96px"; svg.style.height = "96px";
  }

  /* ---------- LLM API config + daily news ---------- */
  var LLM_DEFAULTS = {
    endpoint: "https://api.openai.com/v1/chat/completions",
    key: "",
    model: "gpt-4o-mini"
  };
  function llmConfig(){
    var c = store.get("llm", null) || {};
    return {
      endpoint: (typeof c.endpoint === "string" && c.endpoint.trim()) ? c.endpoint.trim() : LLM_DEFAULTS.endpoint,
      key: (typeof c.key === "string") ? c.key.trim() : "",
      model: (typeof c.model === "string" && c.model.trim()) ? c.model.trim() : LLM_DEFAULTS.model
    };
  }
  function saveLlmConfig(c){ store.set("llm", c); }
  function localDateKey(d){
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function normalizeEndpoint(raw){
    var url = String(raw || "").trim();
    if (!url) return "";
    if (/\/chat\/completions\/?$/i.test(url)) return url.replace(/\/$/, "");
    if (/\/v1\/?$/i.test(url)) return url.replace(/\/$/, "") + "/chat/completions";
    return url;
  }

  function renderNewsText(container, text){
    container.innerHTML = "";
    String(text || "").split(/\n+/).forEach(function(raw){
      var line = raw.trim();
      if (!line) return;
      var sec = line.match(/^【(.+?)】\s*(.*)$/) || line.match(/^#{1,4}\s*(.+?)\s*$/);
      if (sec){
        var h = document.createElement("div");
        h.className = "sec";
        h.textContent = "【" + sec[1].replace(/[【】]/g, "") + "】";
        container.appendChild(h);
        if (sec[2]){
          var p0 = document.createElement("p");
          p0.className = "item";
          p0.textContent = sec[2].replace(/^[-·•*]\s*/, "");
          container.appendChild(p0);
        }
        return;
      }
      var p = document.createElement("p");
      if (/^[-·•*]\s*/.test(line) || /^\d+[.、)]\s*/.test(line)){
        p.className = "item";
        p.textContent = line.replace(/^[-·•*]\s*/, "").replace(/^\d+[.、)]\s*/, "");
      } else {
        p.className = "para";
        p.textContent = line.replace(/\*\*/g, "");
      }
      container.appendChild(p);
    });
    if (!container.children.length){
      var empty = document.createElement("p");
      empty.className = "para";
      empty.textContent = String(text || "");
      container.appendChild(empty);
    }
  }

  function buildNews(body){
    var today = new Date();
    var todayKey = localDateKey(today);
    var dateText = localeDate(today, true);
    body.innerHTML =
      '<p class="news-date">' + esc(dateText) + "</p>" +
      '<p class="news-note">' + esc(t("newsNote")) + "</p>" +
      '<div class="news-slot"></div>' +
      '<p class="status-line" role="status"></p>' +
      '<div class="btn-row">' +
        '<button type="button" class="btn fetch-btn">' + esc(t("newsFetch")) + "</button>" +
        '<button type="button" class="btn ghost goto-settings" hidden>' + esc(t("newsGotoSettings")) + "</button>" +
      "</div>";
    var slot = body.querySelector(".news-slot");
    var status = body.querySelector(".status-line");
    var fetchBtn = body.querySelector(".fetch-btn");
    var gotoBtn = body.querySelector(".goto-settings");
    gotoBtn.addEventListener("click", function(){ openApp("settings"); });

    function cachedNews(){
      var c = store.get("newsCache", null);
      return (c && c.date === todayKey && typeof c.text === "string" && c.text.trim()) ? c : null;
    }
    function showCache(c){
      slot.innerHTML = '<div class="news-body"></div><p class="news-meta"></p>';
      renderNewsText(slot.querySelector(".news-body"), c.text);
      var when = c.fetchedAt ? new Date(c.fetchedAt) : null;
      slot.querySelector(".news-meta").textContent =
        t("newsModel", { model: c.model || "—" }) +
        (when && !isNaN(when) ? " · " + t("newsFetchedAt", { time: pad(when.getHours()) + ":" + pad(when.getMinutes()) }) : "") +
        " · " + t("newsCacheNote");
      fetchBtn.textContent = t("newsRefresh");
    }
    function showGuide(){
      slot.innerHTML =
        '<div class="news-empty">' + planetSVG(appById("news")) +
        "<p>" + esc(t("newsGuideTitle")) + "</p>" +
        '<p class="muted small">' + t("newsGuideBody") + "</p></div>";
      var svg = slot.querySelector(".planet");
      if (svg){ svg.style.width = "64px"; svg.style.height = "64px"; }
    }
    function showError(title, detail){
      var box = document.createElement("div");
      box.className = "news-error";
      var b = document.createElement("b"); b.textContent = title;
      var p = document.createElement("p"); p.textContent = detail;
      box.appendChild(b); box.appendChild(p);
      slot.innerHTML = "";
      slot.appendChild(box);
    }
    function refreshIdle(){
      var cfg = llmConfig();
      var c = cachedNews();
      gotoBtn.hidden = !!cfg.key;
      if (c) showCache(c);
      else if (!cfg.key) showGuide();
      else {
        slot.innerHTML = '<p class="muted">' + esc(t("newsConfigured", { model: cfg.model })) + "</p>";
        fetchBtn.textContent = t("newsFetch");
      }
    }

    var fetching = false;
    fetchBtn.addEventListener("click", function(){
      if (fetching) return;
      var cfg = llmConfig();
      if (!cfg.key){
        status.className = "status-line err";
        status.textContent = t("newsNeedKey");
        gotoBtn.hidden = false;
        if (!cachedNews()) showGuide();
        return;
      }
      var endpoint = normalizeEndpoint(cfg.endpoint);
      var parsed = null;
      try { parsed = new URL(endpoint); } catch(e){}
      if (!parsed || (parsed.protocol !== "https:" && parsed.protocol !== "http:")){
        showError(t("newsBadEndpointTitle"), t("newsBadEndpoint"));
        return;
      }
      fetching = true;
      fetchBtn.disabled = true;
      fetchBtn.innerHTML = esc(t("newsRequesting")) + '<span class="loading-dots"></span>';
      status.className = "status-line";
      status.textContent = t("newsRequestDirect", { host: parsed.host });

      var prompt = t("newsPrompt", { date: dateText });
      var controller = ("AbortController" in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function(){ controller.abort(); }, 60000) : null;

      fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + cfg.key
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: [
            { role: "system", content: t("newsSystem") },
            { role: "user", content: prompt }
          ],
          temperature: 0.3
        }),
        signal: controller ? controller.signal : undefined
      }).then(function(res){
        return res.text().then(function(raw){
          var data = null;
          try { data = JSON.parse(raw); } catch(e){}
          if (!res.ok){
            var msg = (data && data.error && (data.error.message || data.error.code)) || raw.slice(0, 200);
            var hint = t(
              (res.status === 401 || res.status === 403) ? "hintAuth" :
              (res.status === 404) ? "hintNotFound" :
              (res.status === 429) ? "hintRate" : "hintGeneric");
            throw new Error(t("newsInterfaceError", {
              status: res.status, msg: msg ? "：" + msg : "", hint: hint
            }));
          }
          var choice = data && data.choices && data.choices[0];
          var content = choice && choice.message ? choice.message.content : "";
          if (Array.isArray(content)){
            content = content.map(function(part){
              return (part && (part.text || part.content)) || "";
            }).join("");
          }
          if (!content || !String(content).trim()){
            throw new Error(t("newsEmptyContent"));
          }
          return String(content).trim();
        });
      }).then(function(text){
        var entry = { date: todayKey, text: text, model: cfg.model, fetchedAt: Date.now() };
        store.set("newsCache", entry);
        showCache(entry);
        status.className = "status-line ok";
        status.textContent = t("newsSuccess");
      }).catch(function(err){
        var detail;
        if (err && err.name === "AbortError"){
          detail = t("newsTimeout");
        } else if (err instanceof TypeError){
          detail = t("newsNetwork");
        } else {
          detail = (err && err.message) ? err.message : t("newsUnknown");
        }
        var c = cachedNews();
        if (c){
          showCache(c);
          status.className = "status-line err";
          status.textContent = t("newsRefreshFail", { detail: detail });
        } else {
          showError(t("newsFailTitle"), detail);
          status.className = "status-line err";
          status.textContent = t("newsNoFake");
        }
      }).then(function(){
        if (timer) clearTimeout(timer);
        fetching = false;
        fetchBtn.disabled = false;
        if (fetchBtn.disabled === false && fetching === false){
          fetchBtn.textContent = cachedNews() ? t("newsRefresh") : t("newsFetch");
        }
      });
    });

    refreshIdle();
  }

  /* ---------- generic pixel select menu (language / theme) ---------- */
  var selectMenu = $("#selectMenu"), selectBtn = null, selectOnPick = null;
  function positionSelectMenu(){
    if (!selectBtn) return;
    var rect = selectBtn.getBoundingClientRect();
    var w = Math.min(window.innerWidth - 16, Math.max(216, rect.width));
    selectMenu.style.width = w + "px";
    var h = selectMenu.offsetHeight;
    var left = Math.max(8, Math.min(rect.right - w, window.innerWidth - w - 8));
    var top = rect.bottom + 6;
    if (top + h > window.innerHeight - 8) top = Math.max(8, rect.top - h - 6);
    selectMenu.style.left = left + "px";
    selectMenu.style.top = top + "px";
  }
  function openSelectMenu(btn, items, currentId, onPick, ariaLabel){
    closeMenu();
    closeEngineMenu();
    selectBtn = btn;
    selectOnPick = onPick;
    selectMenu.innerHTML = "";
    selectMenu.setAttribute("aria-label", ariaLabel || t("selectMenu"));
    items.forEach(function(it){
      var item = document.createElement("button");
      item.type = "button";
      item.className = "select-item";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("data-value", it.id);
      item.setAttribute("aria-checked", it.id === currentId ? "true" : "false");
      var lab = document.createElement("span");
      lab.textContent = it.label;
      var check = document.createElement("span");
      check.className = "check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = it.id === currentId ? "✓" : "";
      item.appendChild(lab); item.appendChild(check);
      item.addEventListener("click", function(){
        var pick = selectOnPick, anchor = selectBtn;
        closeSelectMenu();
        if (pick) pick(it.id);
        if (anchor && anchor.isConnected && document.activeElement === document.body) anchor.focus();
      });
      selectMenu.appendChild(item);
    });
    selectMenu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    positionSelectMenu();
    var current = selectMenu.querySelector('[data-value="' + currentId + '"]');
    if (current) current.focus();
  }
  function closeSelectMenu(){
    if (selectMenu.hidden) return;
    selectMenu.hidden = true;
    if (selectBtn) selectBtn.setAttribute("aria-expanded", "false");
    selectOnPick = null;
  }
  selectMenu.addEventListener("keydown", function(e){
    var items = Array.prototype.slice.call(selectMenu.querySelectorAll(".select-item"));
    var idx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp"){
      e.preventDefault();
      var next = e.key === "ArrowDown"
        ? items[(idx + 1) % items.length]
        : items[(idx - 1 + items.length) % items.length];
      next.focus();
    } else if (e.key === "Home"){ e.preventDefault(); items[0].focus(); }
    else if (e.key === "End"){ e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === "Tab"){ closeSelectMenu(); }
  });

  /* ---------- apply language to the whole desktop ---------- */
  function applyLanguage(newLang, save, opts){
    if (!I18N[newLang]) return;
    opts = opts || {};
    closeSelectMenu();
    closeEngineMenu();
    // keep any half-typed LLM config when the settings window is rebuilt
    if (!opts.skipPersist && typeof wins !== "undefined" && wins.settings){
      var ep = wins.settings.el.querySelector("#llmEndpoint");
      var ky = wins.settings.el.querySelector("#llmKey");
      var md = wins.settings.el.querySelector("#llmModel");
      if (ep && ky && md){
        saveLlmConfig({
          endpoint: ep.value.trim() || LLM_DEFAULTS.endpoint,
          key: ky.value.trim(),
          model: md.value.trim() || LLM_DEFAULTS.model
        });
      }
    }
    lang = newLang;
    if (save) store.set("language", lang);
    document.documentElement.setAttribute("lang", lang);
    tick();
    renderSignal();
    buildIcons();
    $("#searchInput").setAttribute("aria-label", t("searchAria"));
    $("#searchBtn").textContent = t("searchGo");
    $("#startBtn").setAttribute("aria-label", t("startMenu"));
    $("#chips").setAttribute("aria-label", t("openWindows"));
    $("#startMenu").setAttribute("aria-label", t("startMenu"));
    applyEngine(engine.id, false);
    if (!$("#startMenu").hidden) buildMenu();
    Object.keys(wins).forEach(function(id){
      var w = wins[id];
      w.el.setAttribute("aria-label", appName(id));
      w.el.querySelector(".win-bar h2").textContent = appName(id);
      w.el.querySelector('[data-act="min"]').setAttribute("aria-label", t("minimize"));
      w.el.querySelector('[data-act="close"]').setAttribute("aria-label", t("close"));
      var chipLab = w.chip.querySelector(".chip-label");
      if (chipLab) chipLab.textContent = appName(id);
      w.chip.setAttribute("aria-label", t("switchWindow", { name: appName(id) }));
      buildContent(id, w.el.querySelector(".win-body"));
    });
    if (opts.focusLang && wins.settings){
      var lb = wins.settings.el.querySelector(".lang-select-btn");
      if (lb) lb.focus();
    }
  }

  /* ---------- backup export / import ---------- */
  var BACKUP_VERSION = 1;
  function isPlainObj(v){ return !!v && typeof v === "object" && !Array.isArray(v); }

  function collectBackup(includeKey){
    var cfg = llmConfig();
    var todos = store.get("todos", []);
    if (!Array.isArray(todos)) todos = [];
    var notes = store.get("notes", "");
    if (typeof notes !== "string") notes = "";
    var sites = store.get("sites", null);
    if (!Array.isArray(sites)) sites = DEFAULT_SITES;
    var cache = store.get("newsCache", null);
    if (!(cache && cache.date === localDateKey(new Date()) && typeof cache.text === "string")){
      cache = null;
    }
    var llm = { endpoint: cfg.endpoint, model: cfg.model };
    var withKey = !!(includeKey && cfg.key);
    if (withKey) llm.key = cfg.key;
    return {
      withKey: withKey,
      payload: {
        app: "blazar-os",
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        data: {
          todos: todos.map(function(item){
            return { text: String(item && item.text || ""), done: !!(item && item.done) };
          }),
          notes: notes,
          sites: sites.map(function(s){
            return { name: String(s && s.name || ""), url: String(s && s.url || "") };
          }),
          language: lang,
          theme: theme,
          searchEngine: engine.id,
          llm: llm,
          newsCache: cache
        }
      }
    };
  }

  function downloadBackup(includeKey){
    var backup = collectBackup(includeKey);
    var blob = new Blob([JSON.stringify(backup.payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "blazar-os-backup-" + localDateKey(new Date()) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    return backup.withKey;
  }

  /* Returns a normalized data object, or null if this is not a valid
     Blazar OS backup. Nothing is written until the user confirms. */
  function validateBackup(obj){
    if (!isPlainObj(obj) || obj.app !== "blazar-os") return null;
    if (typeof obj.version !== "number" || obj.version < 1 || obj.version > BACKUP_VERSION) return null;
    var d = obj.data;
    if (!isPlainObj(d)) return null;
    var out = { exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : "" };
    var i, item;

    if (d.todos === undefined) out.todos = [];
    else {
      if (!Array.isArray(d.todos) || d.todos.length > 10000) return null;
      out.todos = [];
      for (i = 0; i < d.todos.length; i++){
        item = d.todos[i];
        if (!isPlainObj(item) || typeof item.text !== "string") return null;
        if (item.done !== undefined && typeof item.done !== "boolean") return null;
        out.todos.push({ text: item.text.slice(0, 1000), done: !!item.done });
      }
    }

    if (d.notes === undefined) out.notes = "";
    else {
      if (typeof d.notes !== "string" || d.notes.length > 1000000) return null;
      out.notes = d.notes;
    }

    if (d.sites === undefined){
      out.sites = DEFAULT_SITES.map(function(s){ return { name: s.name, url: s.url }; });
    } else {
      if (!Array.isArray(d.sites) || d.sites.length > 1000) return null;
      out.sites = [];
      for (i = 0; i < d.sites.length; i++){
        item = d.sites[i];
        if (!isPlainObj(item) || typeof item.name !== "string" || typeof item.url !== "string") return null;
        var parsed = null;
        try { parsed = new URL(item.url); } catch(e){}
        if (!parsed || (parsed.protocol !== "https:" && parsed.protocol !== "http:")) return null;
        out.sites.push({ name: item.name.slice(0, 100), url: item.url });
      }
    }

    if (d.language === undefined) out.language = lang;
    else if (typeof d.language === "string" && I18N[d.language]) out.language = d.language;
    else return null;

    if (d.theme === undefined) out.theme = theme;
    else if (d.theme === "dark" || d.theme === "light") out.theme = d.theme;
    else return null;

    if (d.searchEngine === undefined) out.searchEngine = engine.id;
    else if (ENGINES.some(function(en){ return en.id === d.searchEngine; })) out.searchEngine = d.searchEngine;
    else return null;

    var cfg = llmConfig();
    if (d.llm === undefined) out.llm = { endpoint: cfg.endpoint, model: cfg.model };
    else {
      if (!isPlainObj(d.llm)) return null;
      if (d.llm.endpoint !== undefined && typeof d.llm.endpoint !== "string") return null;
      if (d.llm.model !== undefined && typeof d.llm.model !== "string") return null;
      if (d.llm.key !== undefined && typeof d.llm.key !== "string") return null;
      if (typeof d.llm.endpoint === "string" && d.llm.endpoint.trim()){
        // a backup must not silently point the retained API key at a
        // plaintext or non-URL endpoint (localhost http stays allowed)
        var ep = null;
        try { ep = new URL(d.llm.endpoint.trim()); } catch(e){}
        var localHost = ep && (ep.hostname === "localhost" || ep.hostname === "127.0.0.1" || ep.hostname === "[::1]");
        if (!ep || (ep.protocol !== "https:" && !(ep.protocol === "http:" && localHost))) return null;
      }
      out.llm = {
        endpoint: (d.llm.endpoint && d.llm.endpoint.trim()) ? d.llm.endpoint.trim() : cfg.endpoint,
        model: (d.llm.model && d.llm.model.trim()) ? d.llm.model.trim() : cfg.model
      };
      if (typeof d.llm.key === "string" && d.llm.key) out.llm.key = d.llm.key;
    }

    if (d.newsCache === undefined || d.newsCache === null) out.newsCache = null;
    else {
      var c = d.newsCache;
      if (!isPlainObj(c) || typeof c.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(c.date) ||
          typeof c.text !== "string" || c.text.length > 100000) return null;
      if (c.model !== undefined && typeof c.model !== "string") return null;
      if (c.fetchedAt !== undefined && typeof c.fetchedAt !== "number") return null;
      out.newsCache = {
        date: c.date, text: c.text,
        model: c.model || "", fetchedAt: c.fetchedAt || 0
      };
    }
    return out;
  }

  function applyBackup(data){
    var cur = llmConfig();
    store.set("todos", data.todos);
    store.set("notes", data.notes);
    store.set("sites", data.sites);
    store.set("language", data.language);
    store.set("theme", data.theme);
    store.set("searchEngine", data.searchEngine);
    store.set("newsCache", data.newsCache);
    saveLlmConfig({
      endpoint: data.llm.endpoint,
      model: data.llm.model,
      key: ("key" in data.llm) ? data.llm.key : cur.key
    });
    applyTheme(data.theme);
    paintCores();
    applyEngine(data.searchEngine, false);
    // rebuilds every open window (incl. settings) in the restored language;
    // skipPersist so the old settings form can't overwrite the restored LLM config
    applyLanguage(data.language, false, { skipPersist: true });
    if (wins.settings){
      var st = wins.settings.el.querySelector(".backup-status");
      if (st){ st.className = "status-line backup-status ok"; st.textContent = t("importedOk"); }
      var ib = wins.settings.el.querySelector(".import-backup");
      if (ib) ib.focus();
    }
  }

  function showImportConfirm(data, returnFocus){
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    var dateText = "—";
    if (data.exportedAt){
      var dt = new Date(data.exportedAt);
      if (!isNaN(dt)){
        try { dateText = dt.toLocaleString(lang); }
        catch(e){ dateText = data.exportedAt; }
      }
    }
    var epHost = data.llm.endpoint;
    try { epHost = new URL(data.llm.endpoint).host; } catch(e){}
    var endpointChanged = data.llm.endpoint !== llmConfig().endpoint;
    overlay.innerHTML =
      '<div class="modal" role="alertdialog" aria-modal="true" aria-label="' + esc(t("importConfirmTitle")) + '">' +
        "<h3>" + esc(t("importConfirmTitle")) + "</h3>" +
        "<p>" + esc(t("importConfirmBody")) + "</p>" +
        '<p class="muted small">' + esc(t("importSummary", {
          date: dateText, todos: data.todos.length, sites: data.sites.length })) + "</p>" +
        '<p class="muted small">' + esc(t("importEndpointNote", {
          host: epHost, model: data.llm.model })) + "</p>" +
        (endpointChanged && !("key" in data.llm)
          ? '<p class="warn small">' + esc(t("importEndpointWarn")) + "</p>" : "") +
        '<p class="muted small">' + esc(t(("key" in data.llm) ? "importKeyNote" : "importNoKeyNote")) + "</p>" +
        '<div class="modal-actions">' +
          '<button type="button" class="btn ghost modal-cancel">' + esc(t("cancel")) + "</button>" +
          '<button type="button" class="btn solid-danger modal-confirm">' + esc(t("confirmImport")) + "</button>" +
        "</div>" +
      "</div>";
    document.body.appendChild(overlay);
    var cancelBtn = overlay.querySelector(".modal-cancel");
    var confirmBtn = overlay.querySelector(".modal-confirm");
    function close(refocus){
      overlay.remove();
      if (refocus && returnFocus && returnFocus.isConnected) returnFocus.focus();
    }
    cancelBtn.addEventListener("click", function(){ close(true); });
    confirmBtn.addEventListener("click", function(){ close(false); applyBackup(data); });
    overlay.addEventListener("click", function(e){ if (e.target === overlay) close(true); });
    overlay.addEventListener("keydown", function(e){
      if (e.key === "Escape"){ e.stopPropagation(); close(true); }
      else if (e.key === "Tab"){
        e.preventDefault();
        (document.activeElement === cancelBtn ? confirmBtn : cancelBtn).focus();
      }
    });
    cancelBtn.focus();
  }

  function buildSettings(body){
    function row(labelHtml, desc, controlHtml){
      return '<div class="set-item"><div class="set-info">' + labelHtml +
        (desc ? '<span class="desc">' + esc(desc) + "</span>" : "") +
        '</div><div class="set-control">' + controlHtml + "</div></div>";
    }
    function lab(text, forId){
      return forId
        ? '<label class="lab" for="' + forId + '">' + esc(text) + "</label>"
        : '<span class="lab">' + esc(text) + "</span>";
    }
    function selectBtn(cls, labelText, valueText){
      return '<button type="button" class="select-btn ' + cls + '" aria-haspopup="menu" aria-expanded="false" aria-label="' +
        esc(labelText) + '"><span class="sel-label">' + esc(valueText) +
        '</span><span class="caret" aria-hidden="true">▾</span></button>';
    }
    body.innerHTML =
      '<h3 class="set-group-title">' + esc(t("settingsGeneral")) + "</h3>" +
      '<div class="set-card">' +
        row(lab(t("language")), t("languageDesc"),
            selectBtn("lang-select-btn", t("language"), langName(lang))) +
        row(lab(t("theme")), t("themeDesc"),
            selectBtn("theme-select-btn", t("theme"), t(theme === "light" ? "themeLight" : "themeDark"))) +
        row(lab(t("signalRow")), t("signalDesc"),
            '<span class="muted small set-signal-val">✦ ' + esc(currentSignal()) + "</span>") +
      "</div>" +
      '<h3 class="set-group-title">' + esc(t("llmTitle")) + "</h3>" +
      '<p class="set-note" style="margin:0 0 8px">' + esc(t("llmDesc")) + "</p>" +
      '<div class="set-card">' +
        row(lab(t("apiEndpoint"), "llmEndpoint"), t("endpointDesc"),
            '<input class="txt" id="llmEndpoint" type="url" aria-label="' + esc(t("apiEndpoint")) + '" autocomplete="off" spellcheck="false" />') +
        row(lab(t("apiKey"), "llmKey"), t("keyDesc"),
            '<input class="txt" id="llmKey" type="password" aria-label="' + esc(t("apiKey")) + '" autocomplete="off" placeholder="sk-…" />') +
        row(lab(t("modelName"), "llmModel"), t("modelDesc"),
            '<input class="txt" id="llmModel" type="text" aria-label="' + esc(t("modelName")) + '" autocomplete="off" spellcheck="false" />') +
        row(lab(t("configActions")), t("configActionsDesc"),
            '<span class="set-control set-actions">' +
              '<button type="button" class="btn save-llm">' + esc(t("saveConfig")) + "</button>" +
              '<button type="button" class="btn ghost danger clear-key">' + esc(t("clearKey")) + "</button>" +
              '<button type="button" class="btn ghost open-news">' + esc(t("openNews")) + "</button>" +
            "</span>") +
      "</div>" +
      '<p class="status-line llm-status" role="status"></p>' +
      '<h3 class="set-group-title">' + esc(t("backupTitle")) + "</h3>" +
      '<div class="set-card">' +
        row(lab(t("exportBackup")), t("exportDesc"),
            '<span class="set-control set-actions">' +
              '<button type="button" class="btn export-backup">' + esc(t("exportBackup")) + "</button>" +
            "</span>") +
        row(lab(t("includeKey")), t("includeKeyDesc"),
            '<button type="button" class="switch include-key" role="switch" aria-checked="false" aria-label="' +
              esc(t("includeKey")) + '"><span class="knob" aria-hidden="true"></span></button>') +
        row(lab(t("importBackup")), t("importDesc"),
            '<span class="set-control set-actions">' +
              '<button type="button" class="btn ghost import-backup">' + esc(t("importBtn")) + "</button>" +
              '<input type="file" class="import-file" accept=".json,application/json" hidden aria-label="' +
                esc(t("importBackup")) + '" />' +
            "</span>") +
      "</div>" +
      '<p class="status-line backup-status" role="status"></p>' +
      '<h3 class="set-group-title">' + esc(t("privacyTitle")) + "</h3>" +
      '<div class="set-card">' +
        '<div class="set-item"><div class="set-info">' + lab(t("privacyTitle")) +
          '<span class="desc set-privacy-body">' + esc(t("privacyBody")) + "</span></div></div>" +
        row(lab(t("localData")), t("localDataDesc"),
            '<button type="button" class="btn ghost danger reset">' + esc(t("clearAll")) + "</button>") +
      "</div>" +
      '<p class="set-note" style="margin-top:14px">' + esc(t("settingsFoot")) + "</p>";

    var langBtn = body.querySelector(".lang-select-btn");
    langBtn.addEventListener("click", function(e){
      e.stopPropagation();
      if (!selectMenu.hidden && selectBtn === langBtn){ closeSelectMenu(); return; }
      openSelectMenu(langBtn,
        LANGUAGES.map(function(l){ return { id: l.id, label: l.name }; }),
        lang,
        function(id){ applyLanguage(id, true, { focusLang: true }); },
        t("language"));
    });
    var themeBtn = body.querySelector(".theme-select-btn");
    themeBtn.addEventListener("click", function(e){
      e.stopPropagation();
      if (!selectMenu.hidden && selectBtn === themeBtn){ closeSelectMenu(); return; }
      openSelectMenu(themeBtn,
        [{ id: "dark", label: t("themeDark") }, { id: "light", label: t("themeLight") }],
        theme,
        function(id){
          applyTheme(id);
          paintCores();
          themeBtn.querySelector(".sel-label").textContent =
            t(id === "light" ? "themeLight" : "themeDark");
        },
        t("theme"));
    });

    var epInput = body.querySelector("#llmEndpoint");
    var keyInput = body.querySelector("#llmKey");
    var modelInput = body.querySelector("#llmModel");
    var llmStatus = body.querySelector(".llm-status");
    var cfg0 = llmConfig();
    epInput.value = cfg0.endpoint;
    keyInput.value = cfg0.key;
    modelInput.value = cfg0.model;
    function persistLlm(showMsg){
      saveLlmConfig({
        endpoint: epInput.value.trim() || LLM_DEFAULTS.endpoint,
        key: keyInput.value.trim(),
        model: modelInput.value.trim() || LLM_DEFAULTS.model
      });
      if (showMsg){
        llmStatus.className = "status-line llm-status ok";
        llmStatus.textContent = keyInput.value.trim() ? t("savedWithKey") : t("savedNoKey");
      }
    }
    var llmTimer = null;
    [epInput, keyInput, modelInput].forEach(function(input){
      input.addEventListener("input", function(){
        clearTimeout(llmTimer);
        llmTimer = setTimeout(function(){ persistLlm(true); }, 450);
      });
    });
    body.querySelector(".save-llm").addEventListener("click", function(){ persistLlm(true); });
    body.querySelector(".clear-key").addEventListener("click", function(){
      keyInput.value = "";
      persistLlm(false);
      llmStatus.className = "status-line llm-status ok";
      llmStatus.textContent = t("keyCleared");
    });
    body.querySelector(".open-news").addEventListener("click", function(){
      persistLlm(false);
      openApp("news");
    });

    var backupStatus = body.querySelector(".backup-status");
    var includeKeyBtn = body.querySelector(".include-key");
    var includeKey = false;
    includeKeyBtn.addEventListener("click", function(){
      includeKey = !includeKey;
      includeKeyBtn.setAttribute("aria-checked", includeKey ? "true" : "false");
    });
    body.querySelector(".export-backup").addEventListener("click", function(){
      persistLlm(false);
      var withKey = downloadBackup(includeKey);
      backupStatus.className = "status-line backup-status ok";
      backupStatus.textContent = t(withKey ? "exportedKeyOk" : "exportedOk");
    });
    var importBtn = body.querySelector(".import-backup");
    var importFile = body.querySelector(".import-file");
    importBtn.addEventListener("click", function(){ importFile.click(); });
    importFile.addEventListener("change", function(){
      var file = importFile.files && importFile.files[0];
      importFile.value = "";
      if (!file) return;
      function invalid(){
        backupStatus.className = "status-line backup-status err";
        backupStatus.textContent = t("backupInvalid");
      }
      if (file.size > 5 * 1024 * 1024){ invalid(); return; }
      function handle(text){
        var data = null;
        try { data = validateBackup(JSON.parse(text)); } catch(e){}
        if (!data){ invalid(); return; }
        backupStatus.className = "status-line backup-status";
        backupStatus.textContent = "";
        showImportConfirm(data, importBtn);
      }
      if (file.text){
        file.text().then(handle, invalid);
      } else {
        var reader = new FileReader();
        reader.onload = function(){ handle(String(reader.result || "")); };
        reader.onerror = invalid;
        reader.readAsText(file);
      }
    });
    var resetBtn = body.querySelector(".reset"), armed = false, armTimer = null;
    resetBtn.addEventListener("click", function(){
      if (!armed){
        armed = true;
        resetBtn.textContent = t("confirmClear");
        armTimer = setTimeout(function(){ armed = false; resetBtn.textContent = t("clearAll"); }, 3000);
        return;
      }
      clearTimeout(armTimer);
      store.clearAll();
      Object.keys(wins).slice().forEach(function(k){ if (k !== "settings") closeWin(k); });
      applyTheme("dark"); paintCores();
      applyEngine("google", false);
      applyLanguage("zh-CN", false, { skipPersist: true });
      if (wins.settings){
        var st = wins.settings.el.querySelector(".llm-status");
        if (st){ st.className = "status-line llm-status ok"; st.textContent = t("cleared"); }
      }
    });
  }

  /* ---------- start menu ---------- */
  var menu = $("#startMenu"), startBtn = $("#startBtn");
  function buildMenu(){
    var html =
      '<div class="menu-head"><span class="core-mini" aria-hidden="true"></span>' +
      '<span><span class="t1 px">BLAZAR OS</span><div class="t2">' + esc(t("menuSubtitle")) + "</div></span></div>";
    APPS.forEach(function(app){
      html += '<button type="button" class="menu-item" role="menuitem" data-app="' + app.id + '">' +
        planetSVG(app) + "<span>" + esc(appName(app.id)) + '</span><span class="hint">' + esc(appHint(app.id)) + "</span></button>";
    });
    html += '<div class="menu-foot">✦ ' + esc(currentSignal()) + "<br/>" + esc(t("menuFoot")) + "</div>";
    menu.innerHTML = html;
    menu.querySelectorAll("[data-app]").forEach(function(b){
      b.addEventListener("click", function(){ openApp(b.getAttribute("data-app")); });
    });
    paintCores();
  }
  function closeMenu(){
    menu.hidden = true;
    startBtn.setAttribute("aria-expanded", "false");
  }
  startBtn.addEventListener("click", function(e){
    e.stopPropagation();
    if (menu.hidden){
      closeEngineMenu();
      closeSelectMenu();
      buildMenu();
      menu.hidden = false;
      startBtn.setAttribute("aria-expanded", "true");
    } else closeMenu();
  });
  document.addEventListener("click", function(e){
    if (!menu.hidden && !menu.contains(e.target)) closeMenu();
    if (!engineMenu.hidden && !engineMenu.contains(e.target) && !engineBtn.contains(e.target)){
      closeEngineMenu();
    }
    if (!selectMenu.hidden && !selectMenu.contains(e.target) &&
        !(selectBtn && selectBtn.contains(e.target))){
      closeSelectMenu();
    }
  });
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape"){
      if (!selectMenu.hidden){
        var anchor = selectBtn;
        closeSelectMenu();
        if (anchor && anchor.isConnected) anchor.focus();
        return;
      }
      if (!engineMenu.hidden){ closeEngineMenu(); engineBtn.focus(); return; }
      if (!menu.hidden){ closeMenu(); return; }
      var top = null;
      Object.keys(wins).forEach(function(k){
        if (wins[k].el.classList.contains("is-top") && wins[k].el.style.display !== "none") top = k;
      });
      if (top) closeWin(top);
    }
  });

  /* ---------- boot ---------- */
  applyTheme(theme);
  paintCores();
  applyLanguage(lang, false);
  tick();
  setInterval(tick, 1000);
  buildStars();
  if (reduced) drawStars(0); else requestAnimationFrame(starLoop);
  window.addEventListener("resize", function(){
    buildStars();
    if (reduced) drawStars(0);
    if (!engineMenu.hidden) positionEngineMenu();
    if (!selectMenu.hidden) positionSelectMenu();
  });
})();
