const providers = [
  {name:"Voyage AI",type:"trial",region:"global",tags:["Эмбеддинги"],focus:"Эмбеддинги и ранжирование",limit:"До 200 млн токенов для ряда моделей на аккаунт",example:"voyage-4",summary:"Для указанных моделей Voyage предоставляет начальный объём бесплатных токенов.",caution:"После исчерпания объёма использование оплачивается. Для отдельных моделей лимит составляет 50 млн токенов.",docs:"https://docs.voyageai.com/docs/pricing",start:"https://dash.voyageai.com/",evidence:"Таблица бесплатных токенов по моделям",reviewed:"2026-12-19"},
  {name:"Jina AI",type:"trial",region:"global",tags:["Эмбеддинги","Текст"],focus:"Чтение страниц и эмбеддинги",limit:"10 млн токенов в бесплатном пакете Toy Experiment",example:"Jina Reader",summary:"Jina публикует бесплатный пакет для некоммерческих экспериментов.",caution:"Бесплатный пакет ограничен некоммерческим использованием по условиям Jina.",docs:"https://jina.ai/reader/",start:"https://jina.ai/",evidence:"Таблица тарифов Jina Reader",reviewed:"2026-12-19"},
  {name:"Google Gemini",type:"free",tags:["Текст","Изображения"],focus:"Мультимодальные модели",limit:"Квоты зависят от модели и проекта",example:"Часть моделей Gemini",summary:"У Google есть бесплатный уровень Gemini Developer API для отдельных моделей.",caution:"Часть моделей доступна только платно. Условия обработки данных бесплатного уровня отличаются.",docs:"https://ai.google.dev/gemini-api/docs/pricing",start:"https://aistudio.google.com/",evidence:"Таблица цен Gemini Developer API",reviewed:"2026-12-19"},
  {name:"Groq",type:"free",tags:["Текст","Аудио"],focus:"Текст и распознавание речи",limit:"Лимиты зависят от модели",example:"openai/gpt-oss-120b",summary:"В документации Groq опубликованы лимиты бесплатного плана по моделям.",caution:"Точные квоты организации смотрите в своей консоли. Лимиты моделей различаются.",docs:"https://console.groq.com/docs/rate-limits",start:"https://console.groq.com/",evidence:"Таблица Free Plan Limits",reviewed:"2026-12-19"},
  {name:"OpenRouter",type:"free",tags:["Текст","Разные модели"],focus:"Выбор моделей",limit:"Для :free без покупки кредитов — до 20 запросов в минуту и 50 в день",example:"openrouter/free",summary:"Варианты с суффиксом :free доступны без покупки кредитов.",caution:"Один ключ открывает доступ и к платным моделям. Выбирайте бесплатный вариант явно. Лимиты могут меняться.",docs:"https://openrouter.ai/collections/free-models/",start:"https://openrouter.ai/keys",evidence:"FAQ коллекции Free Models",reviewed:"2026-12-19"},
  {name:"Cloudflare Workers AI",type:"free",tags:["Текст","Изображения"],focus:"Модели на платформе Workers",limit:"10 000 Neurons в день на бесплатном плане",example:"Модели Workers AI",summary:"Workers Free включает дневную квоту Workers AI.",caution:"Некоторые модели требуют платного доступа. На платном плане превышение квоты тарифицируется.",docs:"https://developers.cloudflare.com/workers-ai/platform/pricing/",start:"https://dash.cloudflare.com/",evidence:"Официальная страница Pricing",reviewed:"2026-12-19"},
  {name:"SambaNova",type:"free",tags:["Текст"],focus:"Текстовые модели",limit:"Квоты зависят от модели",example:"gpt-oss-120b",summary:"SambaCloud описывает бесплатный уровень для аккаунта без способа оплаты.",caution:"Модели Preview предназначены для экспериментов и могут быть удалены.",docs:"https://docs.sambanova.ai/docs/en/models/rate-limits",start:"https://cloud.sambanova.ai/",evidence:"Политика Free Tier",reviewed:"2026-12-19"},
  {name:"Cohere",type:"trial",tags:["Текст","Эмбеддинги"],focus:"Пробный доступ",limit:"Пробный ключ ограничен по использованию",example:"Trial key",summary:"Cohere выдаёт бесплатные пробные ключи с ограничениями.",caution:"Production keys платные. Проверьте условия использования перед запуском продукта.",docs:"https://docs.cohere.com/docs/rate-limits",start:"https://dashboard.cohere.com/api-keys",evidence:"Описание типов ключей",reviewed:"2026-12-19"}
];

providers.forEach(p=>p.region="global");
providers.unshift(
  {name:"SiliconFlow 硅基流动",region:"china",type:"free",tags:["Текст","Изображения","Аудио","Эмбеддинги"],focus:"Китайская площадка моделей",limit:"Бесплатны отдельные модели, включая BAAI/bge-m3",example:"BAAI/bge-m3 · SenseVoiceSmall · Kolors",summary:"На странице цен есть модели с нулевой ценой для текста, изображений и аудио.",caution:"Многие модели платные. Проверяйте цену конкретного ID и регион регистрации.",docs:"https://www.siliconflow.cn/pricing",start:"https://cloud.siliconflow.cn/",evidence:"Официальная таблица цен и FAQ",reviewed:"2026-12-19"},
  {name:"ModelScope 魔搭",region:"china",type:"free",tags:["Текст","Изображения"],focus:"API-Inference",limit:"Баллы 魔粒 можно получать за вход; расход зависит от модели",example:"Qwen · DeepSeek · GLM",summary:"ModelScope описывает бесплатные баллы для API-Inference.",caution:"Нужны аккаунт и доступ к выбранной модели. Баллы имеют срок действия, правила меняются.",docs:"https://modelscope.cn/posts/435591",start:"https://modelscope.cn/",evidence:"Официальное объявление системы 魔粒",reviewed:"2026-12-19"},
  {name:"Tencent TokenHub 腾讯云",region:"china",type:"trial",tags:["Текст","Изображения"],focus:"Пробные пакеты",limit:"Объём и срок пакета видны в консоли",example:"DeepSeek Flash",summary:"Tencent описывает бесплатные пакеты для новых пользователей.",caution:"Требуется подтверждение личности. После окончания пакета платный режим может тарифицироваться.",docs:"https://cloud.tencent.com/document/product/1823/130058",start:"https://console.cloud.tencent.com/tokenhub/models",evidence:"Официальное руководство TokenHub",reviewed:"2026-12-19"},
  {name:"A6API",region:"china",type:"unknown",tags:["Текст"],focus:"Китайская площадка по ссылке пользователя",limit:"Бесплатный доступ не подтверждён",example:"Каталог моделей на сайте",summary:"Площадка по адресу a6api.cc. Публичных условий бесплатного доступа подтвердить не удалось.",caution:"Не считайте площадку бесплатной. Проверьте условия в консоли перед использованием. Домен a6api.co имеет отдельные условия.",docs:"https://a6api.cc/",start:"https://a6api.cc/#/console/dashboard",evidence:"Публичная страница, условия не найдены",reviewed:"2026-12-19"}
);

providers.push(
  {name:"Alibaba Cloud Model Studio",region:"china",type:"trial",tags:["Текст","Эмбеддинги"],focus:"Qwen и другие модели",limit:"Пробная квота новых пользователей в регионе Пекин",example:"Qwen-Coder · Qwen",summary:"Для отдельных моделей выдаётся временная квота. Доступ зависит от региона и подтверждения личности.",caution:"После исчерпания возможна автоматическая оплата. Включите Free Quota Only в консоли заранее, если доступно.",docs:"https://help.aliyun.com/en/model-studio/new-free-quota",start:"https://bailian.console.aliyun.com/",evidence:"Правила бесплатной квоты Model Studio",reviewed:"2026-12-19"},
  {name:"NVIDIA API Catalog",region:"global",type:"trial",tags:["Текст","Изображения"],focus:"Разработка и эксперименты",limit:"Бесплатные серверные предложения для разработки",example:"Nemotron",summary:"NVIDIA отмечает отдельные серверные предложения как Free Endpoint.",caution:"Условия зависят от модели. Для промышленного использования изучите условия лицензии и предложения.",docs:"https://build.nvidia.com/",start:"https://build.nvidia.com/",evidence:"Каталог NVIDIA API",reviewed:"2026-12-19"}
);

providers.push(
{"name":"Volcengine Ark 火山方舟","region":"china","type":"trial","tags":["Текст","Изображения","Аудио"],"focus":"Модели Doubao и другие","limit":"В документации указаны пробные квоты по моделям","example":"Doubao","summary":"Volcengine выдаёт новым пользователям квоту на онлайн-инференс отдельных моделей.","caution":"Квота зависит от модели и аккаунта. Дополнительные услуги могут оплачиваться отдельно.","docs":"https://docs.volcengine.com/docs/ark/free-inference-quota?lang=en","start":"https://www.volcengine.com/product/ark","evidence":"Правила бесплатной квоты Ark","reviewed":"2026-12-19"},
{"name":"Baidu Qianfan AI Search 百度千帆","region":"china","type":"free","tags":["Текст","Поиск"],"focus":"Поиск с генерацией ответа","limit":"100 запросов в день для описанного поискового API","example":"AI Search Web Summary","summary":"Документация высокопроизводительного поиска указывает дневную бесплатную квоту.","caution":"Это отдельный поисковый продукт. Сверх квоты возможна оплата.","docs":"https://cloud.baidu.com/doc/qianfan-api/s/emwbl4sab","start":"https://cloud.baidu.com/product/qianfan.html","evidence":"Описание AI Search Web Summary","reviewed":"2026-12-19"},
{"name":"Zhipu AI 智谱AI","region":"china","type":"unknown","tags":["Текст"],"focus":"Семейство GLM","limit":"Текущая квота требует сверки в кабинете","example":"GLM-4.7-Flash","summary":"В январском объявлении Zhipu представила бесплатную версию GLM-4.7-Flash.","caution":"Объявление о выпуске не подтверждает текущий тариф или доступность модели.","docs":"https://docs.bigmodel.cn/cn/update/new-releases","start":"https://open.bigmodel.cn/","evidence":"Архив официальных объявлений","reviewed":"2026-12-19"}
);

providers.push({name:"iFlytek Spark 讯飞星火",region:"china",type:"trial",tags:["Текст"],focus:"Модели Spark",limit:"На странице пакетов указан личный бесплатный пакет",example:"Spark",summary:"iFlytek описывает бесплатный пакет для личной разработки.",caution:"Проверьте версию пакета и возможность получения в консоли. Условия могут меняться.",docs:"https://www.xfyun.cn/activities/discount",start:"https://spark.xfyun.cn/sparkapi",evidence:"Страница пакетов Spark",reviewed:"2026-12-19"});

providers.push(
 {name:"OpenCode Console",region:"global",type:"trial",tags:["Текст"],focus:"Временные бесплатные модели",limit:"Список бесплатных моделей меняется",example:"Big Pickle · MiMo-V2.6-Flash Free",summary:"OpenCode публикует временные бесплатные модели в Console.",caution:"Часть моделей ограничена по регионам. Проверяйте условия и цену выбранной модели.",docs:"https://opencode.ai/docs/console/models/",start:"https://opencode.ai/",evidence:"Официальный список моделей Console",reviewed:"2026-12-19"},
 {name:"AI Horde",region:"global",type:"free",tags:["Текст","Изображения"],focus:"Добровольная сеть генерации",limit:"Очередь зависит от доступных исполнителей",example:"Текстовые и графические модели",summary:"Добровольная сеть предлагает бесплатную генерацию текста и изображений.",caution:"Анонимный доступ имеет низкий приоритет. Исполнители могут видеть запросы.",docs:"https://oai.aihorde.net/docs",start:"https://aihorde.net/",evidence:"Документация AI Horde",reviewed:"2026-12-19"},
 {name:"Cerebras Inference",region:"global",type:"trial",tags:["Текст"],focus:"Пробные кредиты",limit:"$5 на 30 дней после добавления платёжного метода",example:"gpt-oss-120b · qwen-3.8-27b",summary:"Cerebras описывает временные пробные кредиты для новых аккаунтов.",caution:"Требуется проверенный платёжный метод. После окончания кредитов нужен платный баланс.",docs:"https://inference-docs.cerebras.ai/support/rate-limits",start:"https://cloud.cerebras.ai/",evidence:"Правила Free Trial",reviewed:"2026-12-19"}
);

providers.push(...[
  {
    "name": "OpenMinds 公益站",
    "start": "https://openminds.one/",
    "region": "china",
    "type": "free",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Ежедневная квота Codex, сумма не опубликована",
    "example": "Codex (GPT)",
    "summary": "На главной странице OpenMinds заявлена ежедневная бесплатная квота Codex.",
    "caution": "Размер квоты и бесплатный доступ через API на главной не указаны. Проверьте условия в кабинете.",
    "docs": "https://openminds.one/",
    "evidence": "Главная страница OpenMinds",
    "reviewed": "2026-12-19",
    "scope": "coding-tool"
  },
  {
    "name": "Xingchi 星驰",
    "start": "https://xingchiapi.com/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "ChatflowsAI",
    "start": "https://ai.chatflowsai.com/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "OmniAI",
    "start": "https://sub.omniai.cc/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "Apifuli AI福利站",
    "start": "https://apifuli.com/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "Apikey Casa",
    "start": "https://apikey.casa/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "Qingxiang AI 轻享AI",
    "start": "https://gogo.aiqingxiang.xyz/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "AGI Duduplus",
    "start": "https://api.duduplus.cv/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "KEY RUO",
    "start": "https://api.keyruo.com/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  },
  {
    "name": "JarvisAI",
    "start": "https://jarvisai.to/",
    "region": "china",
    "type": "unknown",
    "tags": ["Текст","Код"],
    "focus": "Сторонний шлюз AI",
    "limit": "Бесплатная квота не подтверждена",
    "example": "Модели зависят от площадки",
    "summary": "Площадка упомянута в публичном списке сторонних шлюзов.",
    "caution": "Независимый источник не подтверждает бесплатность или доступность. Проверьте правила обработки данных и условия в кабинете.",
    "docs": "https://www.opendock.net/plugins/magpie-plugin-xingchi",
    "evidence": "Каталог стороннего проекта",
    "reviewed": null
  }
]);
providers.push(
  {name:"Nebius Token Factory",region:"global",type:"trial",tags:["Текст","Код"],focus:"Инференс открытых моделей",limit:"$25 кредитов Token Factory по AI Builder Program",example:"Открытые текстовые модели",summary:"В программе для разработчиков заявлены $25 на инференс после регистрации и подтверждения почты.",caution:"Программа предназначена для обучения и экспериментов. Для промышленной нагрузки действуют отдельные условия.",docs:"https://dev.nebius.com/builders",start:"https://dev.nebius.com/builders",evidence:"AI Builder Program",reviewed:"2026-12-19",creditUsd:25,creditLabel:"$25 · программа разработчиков"},
  {name:"OpenScale Startup Program",region:"global",type:"trial",tags:["Текст","Код"],focus:"API моделей для кодинга",limit:"$50 стартовых кредитов после одобрения",example:"DeepSeek · GLM",summary:"Одобренным стартапам OpenScale предлагает $50 на старте. Дополнительные бонусы зависят от пополнений.",caution:"Нужно подать заявку. Максимальные суммы включают бонусы за платные пополнения.",docs:"https://openscale.so/startups",start:"https://openscale.so/startups",evidence:"Условия Startup Program",reviewed:"2026-12-19",creditUsd:50,creditLabel:"$50 · одобренные стартапы"},
  {name:"Together AI Startup Accelerator",region:"global",type:"trial",tags:["Текст","Код"],focus:"Инференс и обучение моделей",limit:"До $15 000 для уровня Build",example:"Открытые модели",summary:"Together предлагает отбор в акселератор с кредитами на платформу. Размер зависит от уровня и финансирования.",caution:"Кредиты выдаются после отбора. Уровни Build, Scale и Grow имеют разные пределы.",docs:"https://www.together.ai/startup-accelerator",start:"https://www.together.ai/startup-accelerator",evidence:"Program tiers & benefits",reviewed:"2026-12-19",creditUsd:15000,creditLabel:"До $15 000 · отбор, уровень Build",creditMax:true},
  {name:"bf16.ai Open-Source Grants",region:"global",type:"trial",tags:["Текст","Код"],focus:"Гранты сопровождающим open source",limit:"$50 API-кредитов после рассмотрения",example:"DeepSeek",summary:"bf16.ai предлагает грант авторам активных открытых проектов, включая инструменты для кодинга.",caution:"Нужны публичный OSI-проект и атрибуция. Кредиты предназначены для разработки, CI и демонстраций.",docs:"https://bf16.ai/open-source",start:"https://bf16.ai/open-source",evidence:"Open-Source Inference Grants",reviewed:"2026-12-19",creditUsd:50,creditLabel:"$50 · грант open source"}
);
providers.find(p=>p.name==="OpenRouter").creditProgram={usd:5000,max:true,label:"До $5 000 · отбор стартапов",source:"https://openrouter.ai/startup-program",note:"Нужны подходящий стартап, рекомендация партнёра и корпоративная почта. Одобрение не гарантировано."};
for(const p of providers){
  if(["Google Gemini","Groq","OpenRouter","SiliconFlow 硅基流动","OpenCode Console","Alibaba Cloud Model Studio"].includes(p.name)&&!p.tags.includes("Код"))p.tags.push("Код");
}
