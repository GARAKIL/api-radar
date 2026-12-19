const searchAliases={
  "deepseek":["дипсик","дипсик","深度求索"],"qwen":["кунвэнь","цяньвэнь","通义千问","千问"],
  "siliconflow":["силиконфлоу","硅基流动"],"modelscope":["魔搭","моделскоп"],
  "gemini":["джемини","гемини"],"openrouter":["опенроутер","опен маршрутизатор"],
  "groq":["грок"],"cloudflare":["клаудфлер"],"glm":["чатглм","智谱"],
  "text":["текст","文本"],"audio":["аудио","语音"],"embedding":["эмбеддинги","向量"]
};
function normalizeSearch(value){
  return String(value??"").normalize("NFKC").toLocaleLowerCase("ru").replace(/[^\p{L}\p{N}]+/gu," ").trim();
}
function searchWords(value){return normalizeSearch(value).split(/\s+/).filter(Boolean);}
function nearWord(a,b){
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue;}
    if(++edits>1)return false;
    if(a.length>=b.length)i++;
    if(b.length>=a.length)j++;
  }
  return edits+(a.length-i)+(b.length-j)<=1;
}
function catalogSearchScore(p,query){
  const words=searchWords(query);
  if(!words.length)return 0;
  const name=normalizeSearch(p.name),models=normalizeSearch([...(p.models||[]),...(p.offer?.rows||[]).map(r=>r[0]),p.example].join(" "));
  const alias=normalizeSearch(Object.entries(searchAliases).filter(([key])=>(name+" "+models).includes(key)).flatMap(([,values])=>values).join(" "));
  const other=normalizeSearch([...(p.aliases||[]),p.focus,p.summary,p.searchTerms,p.source,p.evidence,p.modelsSource,p.termsSource,p.start,...(p.tags||[])].join(" "));
  const fields=[name,models,alias,other],tokens=fields.map(searchWords);
  const directAlias=normalizeSearch(Object.entries(searchAliases).filter(([key])=>name.includes(key)||((p.aliases||[]).some(a=>normalizeSearch(a).includes(key)))).flatMap(([,values])=>values).join(" "));
  let score=name===normalizeSearch(query)?100:directAlias&&directAlias.includes(normalizeSearch(query))?80:0;
  for(const word of words){
    let best=0;
    for(let i=0;i<fields.length;i++){
      const rank=[40,30,25,10][i];
      if(tokens[i].includes(word))best=Math.max(best,rank);
      else if(fields[i].includes(word))best=Math.max(best,rank-4);
      else if(tokens[i].some(t=>nearWord(word,t)))best=Math.max(best,rank-15);
    }
    if(best<=0)return -1;
    score+=best;
  }
  return score;
}
