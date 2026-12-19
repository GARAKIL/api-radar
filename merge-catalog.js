function mergeCatalogProviders(curated,community){
  const result=curated.map(p=>({...p}));
  const hostOf=url=>{
    try{return new URL(url).hostname.toLowerCase().replace(/^www\./,"").replace(/^cloud\.siliconflow\.cn$/,"siliconflow.cn");}
    catch{return "";}
  };
  const hosts=new Map(),names=new Map(result.map(p=>[p.name.trim().toLocaleLowerCase("ru"),p]));
  for(const p of result){const host=hostOf(p.start);if(host)hosts.set(host,p);}
  for(const item of community){
    const host=hostOf(item.start),key=item.name.trim().toLocaleLowerCase("ru"),existing=(host&&hosts.get(host))||names.get(key);
    if(existing){
      if(host)hosts.set(host,existing);
      names.set(key,existing);
      existing.aliases=[...new Set([...(existing.aliases||[]),item.name])].filter(n=>n!==existing.name);
      if(item.models?.length){
        existing.models=[...new Set([...(existing.models||[]),...item.models])];
        existing.modelsSource=item.modelsSource||item.source;
        existing.modelsSourceUrl=item.modelsSourceUrl||item.docs;
      }
      if(item.reportedTerms){existing.reportedTerms=item.reportedTerms;existing.termsSource=item.termsSource||item.source;existing.termsSourceUrl=item.termsSourceUrl;}
      existing.searchTerms=[existing.searchTerms||"",item.searchTerms||""].filter(Boolean).join(" ").slice(0,2400);
    }else{
      const p={...item};result.push(p);names.set(key,p);if(host)hosts.set(host,p);
    }
  }
  return result;
}
