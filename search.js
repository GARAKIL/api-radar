const searchAliases={
  deepseek:["дипсик","дипсик","深度求索"],qwen:["кунвэнь","цяньвэнь","通义千问","千问"],
  siliconflow:["силиконфлоу","硅基流动"],modelscope:["魔搭","моделскоп"],
  gemini:["джемини","гемини"],openrouter:["опенроутер","опен маршрутизатор"],
  groq:["грок"],cloudflare:["клаудфлер"],glm:["чатглм","智谱"]
};
const searchFacets={
  free:"бесплатно бесплатный free zero",
  trial:"пробный тестовый бонус trial credits",
  community:"сообщество community неподтвержденный",
  china:"китай китайский china chinese 中国",
  global:"глобальный международный global",
  "Текст":"текст text chat чат llm",
  "Изображения":"изображения картинки image vision фото",
  "Аудио":"аудио audio speech голос речь",
  "Эмбеддинги":"эмбеддинги embeddings embedding vectors векторы"
};
function normalizeSearch(value){
  return String(value??"").normalize("NFKC").toLocaleLowerCase("ru")
    .replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu," ").trim();
}
function searchWords(value){return normalizeSearch(value).split(/\s+/).filter(Boolean);}
function nearWord(a,b){
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){
    const diff=[];
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);
    return diff.length<=1||(diff.length===2&&diff[1]===diff[0]+1&&
      a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]);
  }
  let i=0,j=0,skip=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue;}
    if(++skip>1)return false;
    if(a.length>b.length)i++;else j++;
  }
  return true;
}
const catalogSearchIndex=new WeakMap();
function indexProvider(p){
  if(catalogSearchIndex.has(p))return catalogSearchIndex.get(p);
  const name=normalizeSearch(p.name);
  const models=normalizeSearch([...(p.models||[]),...(p.offer?.rows||[]).map(r=>r[0]),p.example].join(" "));
  const alias=normalizeSearch(Object.entries(searchAliases)
    .filter(([key])=>(name+" "+models).includes(key)).flatMap(([,v])=>v).join(" "));
  const facets=[p.type,p.region,...(p.tags||[])].map(key=>searchFacets[key]||"");
  const other=normalizeSearch([...(p.aliases||[]),...facets,p.focus,p.summary,p.searchTerms,p.source,p.evidence,
    p.modelsSource,p.termsSource,p.start,...(p.tags||[])].join(" "));
  const fields=[name,models,alias,other];
  const result={name,fields,tokens:fields.map(searchWords)};
  catalogSearchIndex.set(p,result);return result;
}
function catalogSearchScore(p,query){
  const q=normalizeSearch(query),words=searchWords(q);
  if(!words.length)return 0;
  const {name,fields,tokens}=indexProvider(p);
  let score=name===q?100:name.startsWith(q)?60:0;
  for(const word of words){
    let best=0;
    for(let i=0;i<fields.length;i++){
      const rank=[40,30,25,10][i];
      if(tokens[i].includes(word))best=Math.max(best,rank);
      else if(tokens[i].some(t=>t.startsWith(word)))best=Math.max(best,rank-2);
      else if(fields[i].includes(word))best=Math.max(best,rank-5);
      else if(tokens[i].some(t=>nearWord(word,t)))best=Math.max(best,rank-15);
    }
    if(best<=0)return -1;
    score+=best;
  }
  return score;
}
