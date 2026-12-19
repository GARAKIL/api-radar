const documentedOffers={
  "SiliconFlow 硅基流动":{
    checked:"2026-12-19",source:"https://www.siliconflow.cn/pricing",
    note:"Нулевая цена указана для конкретных моделей. Версия Pro может тарифицироваться отдельно.",
    rows:[
      ["BAAI/bge-m3","Эмбеддинги","Бесплатно по таблице цен"],
      ["BAAI/bge-reranker-v2-m3","Ранжирование","Бесплатно по таблице цен"],
      ["PaddlePaddle/PaddleOCR-VL-1.5","OCR","Бесплатно по таблице цен"],
      ["Kwai-Kolors/Kolors","Изображения","Бесплатно по таблице цен"],
      ["FunAudioLLM/SenseVoiceSmall","Аудио","Бесплатно по таблице цен"],
      ["tencent/Hunyuan-MT-7B","Перевод","Бесплатно по таблице цен"]
    ]
  },
  "Groq":{
    checked:"2026-12-19",source:"https://console.groq.com/docs/rate-limits",
    note:"Лимиты Free Plan в документации. Квота конкретной организации может отличаться.",
    rows:[
      ["openai/gpt-oss-120b","Текст","10 запросов/мин · 100/день в таблице Free"],
      ["openai/gpt-oss-20b","Текст","10 запросов/мин · 100/день в таблице Free"],
      ["whisper-large-v3-turbo","Аудио","10 запросов/мин · 100/день в таблице Free"]
    ]
  },
  "OpenRouter":{
    checked:"2026-12-19",source:"https://openrouter.ai/collections/free-models/",
    note:"Маршрутизатор выбирает бесплатную модель автоматически. OpenRouter указывает для бесплатных вариантов 20 запросов/мин и 50/день без пополнения. Лимит аккаунта может отличаться.",
    rows:[["openrouter/free","Маршрутизатор","Нулевая цена входных и выходных токенов"]]
  },
  "ModelScope 魔搭":{
    checked:"2026-12-19",source:"https://modelscope.cn/posts/435591",
    note:"В официальном объявлении описаны баллы 魔粒 для API-Inference. Баллы имеют срок действия.",
    rows:[]
  },
  "Tencent TokenHub 腾讯云":{
    checked:"2026-12-19",source:"https://cloud.tencent.com/document/product/1823/130058",
    note:"Новые пользователи могут получить пробные пакеты. Для регистрации требуется подтверждение личности.",
    rows:[]
  }
};

documentedOffers["Google Gemini"]={
  checked:"2026-12-19",source:"https://ai.google.dev/gemini-api/docs/pricing",
  note:"В таблице цен для указанных моделей вход и выход на Free Tier бесплатны. Доступность зависит от проекта. Google может использовать данные бесплатного уровня для улучшения продуктов.",
  rows:[["gemini-3.5-flash-lite","Текст и мультимодальный ввод","Вход и выход Free Tier"],["gemini-3.1-flash-lite","Текст и мультимодальный ввод","Вход и выход Free Tier"]]
};
documentedOffers["Cloudflare Workers AI"]={
  checked:"2026-12-19",source:"https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/",
  note:"Workers Free включает 10 000 Neurons в сутки. Часть моделей требует платного плана. Список ниже приведён в официальном объявлении.",
  rows:[["@cf/zai-org/glm-4.7-flash","Текст","Workers Free по объявлению"],["@cf/google/gemma-4-26b-a4b-it","Текст","Workers Free по объявлению"],["@cf/nvidia/nemotron-3-120b-a12b","Текст","Workers Free по объявлению"]]
};
documentedOffers["SambaNova"]={
  checked:"2026-12-19",source:"https://docs.sambanova.ai/docs/en/models/rate-limits",
  note:"Free Tier применяется без привязанного способа оплаты. Модели Preview предназначены для экспериментов.",
  rows:[["gpt-oss-120b","Текст","20 запросов/мин · 20/день в таблице Free"],["gemma-4-31B-it","Текст","20 запросов/мин · 20/день в таблице Free"]]
};
documentedOffers["Alibaba Cloud Model Studio"]={
  checked:"2026-12-19",source:"https://help.aliyun.com/en/model-studio/qwen-coder",
  note:"Для Qwen-Coder указана квота новых пользователей в регионе Пекин на 90 дней. После окончания возможна оплата. Проверьте Free Quota Only.",
  rows:[["Qwen-Coder","Семейство моделей","До 1 млн токенов на модель по документации"]]
};
documentedOffers["NVIDIA API Catalog"]={
  checked:"2026-12-19",source:"https://build.nvidia.com/",
  note:"Каталог помечает некоторые предложения Free Endpoint для разработки. Доступ и условия зависят от модели.",
  rows:[]
};

const quotaOffers=[
 {provider:"OpenRouter",kind:"recurring",amount:50,unit:"requests",period:"day",scope:"Без покупки кредитов",source:"https://openrouter.ai/collections/free-models/",note:"20 запросов в минуту. 1 000 в день требуют покупки кредитов."},
 {provider:"Cloudflare Workers AI",kind:"recurring",amount:10000,unit:"neurons",period:"day",scope:"Workers Free",source:"https://developers.cloudflare.com/workers-ai/platform/pricing/",note:"Сброс в 00:00 UTC. Часть моделей платная."},
 {provider:"Alibaba Cloud Model Studio",kind:"trial",amount:1000000,unit:"tokens",period:"90days",scope:"Qwen-Coder, на модель",source:"https://help.aliyun.com/en/model-studio/qwen-coder",note:"Пекин, подтверждение личности. После квоты возможна оплата. Проверьте Free Quota Only."},
 {provider:"Groq",kind:"recurring",amount:100,unit:"requests",period:"day",scope:"Для отдельных моделей Free",source:"https://console.groq.com/docs/rate-limits",note:"Квоты зависят от модели и организации. В таблице есть также лимиты токенов."},
 {provider:"SambaNova",kind:"recurring",amount:20,unit:"requests",period:"day",scope:"Free Tier, отдельные модели",source:"https://docs.sambanova.ai/docs/en/models/rate-limits",note:"Без привязанного способа оплаты. Preview предназначен для экспериментов."},
 {provider:"ModelScope 魔搭",kind:"earned",amount:null,unit:"points",period:"unknown",scope:"Баллы 魔粒",source:"https://modelscope.cn/posts/435591",note:"Баллы получают за действия сообщества. Размер зависит от правил. Точный баланс смотрите в кабинете."},
 {provider:"Tencent TokenHub 腾讯云",kind:"trial",amount:null,unit:"tokens",period:"unknown",scope:"Пакет для новых пользователей",source:"https://cloud.tencent.com/document/product/1823/130058",note:"Объём и срок зависят от пакета в консоли. Требуется подтверждение личности."}
];

documentedOffers["Volcengine Ark 火山方舟"]={checked:"2026-12-19",source:"https://docs.volcengine.com/docs/ark/free-inference-quota?lang=en",note:"Квоты онлайн-инференса выдаются по моделям. Плагины, базы знаний и пакетный инференс не покрываются.",rows:[]};
documentedOffers["Baidu Qianfan AI Search 百度千帆"]={checked:"2026-12-19",source:"https://cloud.baidu.com/doc/qianfan-api/s/emwbl4sab",note:"Квота относится к высокопроизводительному поиску с генерацией. После квоты возможна оплата.",rows:[["AI Search Web Summary","Поиск","100 запросов в день по документации"]]};
quotaOffers.push({provider:"Volcengine Ark 火山方舟",kind:"trial",amount:null,unit:"tokens",period:"unknown",scope:"Новые пользователи",source:"https://docs.volcengine.com/docs/ark/free-inference-quota?lang=en",note:"Квоты зависят от модели. Размер и остаток смотрите в консоли."},{provider:"Baidu Qianfan AI Search 百度千帆",kind:"recurring",amount:100,unit:"requests",period:"day",scope:"AI Search Web Summary",source:"https://cloud.baidu.com/doc/qianfan-api/s/emwbl4sab",note:"Отдельный поисковый API. Сверх квоты возможна оплата."});

documentedOffers["iFlytek Spark 讯飞星火"]={checked:"2026-12-19",source:"https://www.xfyun.cn/activities/discount",note:"На странице пакетов Spark указан личный бесплатный пакет на год. Наличие пакета зависит от версии и аккаунта.",rows:[]};
quotaOffers.push({provider:"iFlytek Spark 讯飞星火",kind:"trial",amount:2000000,unit:"tokens",period:"year",scope:"Личный пакет Spark",source:"https://www.xfyun.cn/activities/discount",note:"На странице пакетов указаны 2 млн токенов на год. Проверьте условия конкретной версии."});

documentedOffers["OpenCode Console"]={checked:"2026-12-19",source:"https://opencode.ai/docs/console/models/",note:"Модели предложены бесплатно на ограниченное время. Региональные ограничения возможны.",rows:[["Big Pickle","Текст","Временно бесплатно"],["MiMo-V2.6-Flash Free","Текст","Временно бесплатно"],["DeepSeek V4.1 Flash 1214 Free","Текст","Временно бесплатно"]]};
documentedOffers["AI Horde"]={checked:"2026-12-19",source:"https://oai.aihorde.net/docs",note:"Добровольная сеть. Список моделей и время ожидания меняются.",rows:[]};
documentedOffers["Cerebras Inference"]={checked:"2026-12-19",source:"https://inference-docs.cerebras.ai/support/rate-limits",note:"Пробные $5 действуют 30 дней после добавления проверенного платёжного метода.",rows:[]};
quotaOffers.push({provider:"Cerebras Inference",kind:"trial",amount:5,unit:"usd",period:"30days",scope:"Free Trial",source:"https://inference-docs.cerebras.ai/console/account-billing",note:"Требуется проверенный платёжный метод. Кредиты сгорают через 30 дней."});

documentedOffers["Voyage AI"]={
  checked:"2026-12-19",source:"https://docs.voyageai.com/docs/pricing",
  note:"Начальные бесплатные токены предоставляются на аккаунт. После их исчерпания действует платный тариф.",
  rows:[
    ["voyage-4","Эмбеддинги","Первые 200 млн токенов"],
    ["voyage-4-lite","Эмбеддинги","Первые 200 млн токенов"],
    ["voyage-4-large","Эмбеддинги","Первые 200 млн токенов"],
    ["voyage-law-2","Эмбеддинги","Первые 50 млн токенов"],
    ["rerank-3","Ранжирование","Первые 200 млн токенов"]
  ]
};
documentedOffers["Jina AI"]={
  checked:"2026-12-19",source:"https://jina.ai/reader/",
  note:"Пакет Toy Experiment предназначен для некоммерческого использования.",
  rows:[["Jina Reader","Текст","10 млн токенов в бесплатном пакете"]]
};
documentedOffers["Cohere"]={
  checked:"2026-12-19",source:"https://docs.cohere.com/v1/docs/rate-limits",
  note:"Пробные ключи ограничены 1 000 вызовами в месяц. Производственные ключи платные.",
  rows:[]
};
quotaOffers.push(
  {provider:"Voyage AI",kind:"trial",amount:200000000,unit:"tokens",period:"unknown",scope:"voyage-4 и ряд моделей",source:"https://docs.voyageai.com/docs/pricing",note:"Начальный объём на аккаунт. После исчерпания действует платный тариф."},
  {provider:"Jina AI",kind:"trial",amount:10000000,unit:"tokens",period:"unknown",scope:"Toy Experiment",source:"https://jina.ai/reader/",note:"Бесплатный пакет для некоммерческого использования."}
);
quotaOffers.push(
  {provider:"Nebius Token Factory",kind:"trial",amount:25,unit:"usd",period:"unknown",scope:"AI Builder Program",source:"https://dev.nebius.com/builders",note:"Для обучения и экспериментов. Подтвердите почту и получите кредиты в программе."},
  {provider:"OpenScale Startup Program",kind:"trial",amount:50,unit:"usd",period:"unknown",scope:"Стартовый кредит",source:"https://openscale.so/startups",note:"После одобрения стартапа. Дополнительные бонусы требуют пополнения."},
  {provider:"bf16.ai Open-Source Grants",kind:"trial",amount:50,unit:"usd",period:"unknown",scope:"Грант open source",source:"https://bf16.ai/open-source",note:"Для активных открытых проектов после рассмотрения заявки и при указании атрибуции."},
  {provider:"Together AI Startup Accelerator",kind:"trial",amount:15000,unit:"usd",period:"unknown",scope:"До $15 000, уровень Build",source:"https://www.together.ai/startup-accelerator",note:"Отбор стартапов. Сумма зависит от уровня и финансирования."},
  {provider:"OpenRouter",kind:"trial",amount:5000,unit:"usd",period:"unknown",scope:"До $5 000, Startup Program",source:"https://openrouter.ai/startup-program",note:"Для подходящих стартапов с рекомендацией партнёра. Требуется одобрение."}
);
