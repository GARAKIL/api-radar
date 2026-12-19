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
    checked:"2026-12-19",source:"https://openrouter.ai/openrouter/free",
    note:"Бесплатный маршрутизатор выбирает модель автоматически. Список доступных моделей меняется.",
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
