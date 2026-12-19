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
    }else{
      const p={...item};result.push(p);names.set(key,p);if(host)hosts.set(host,p);
    }
  }
  // Public listings require a dated documentation review of the access tier.
  // Community discoveries remain in the source snapshot until reviewed.
  return result.filter(p=>(["free","trial"].includes(p.type)&&!!p.reviewed&&
    typeof p.limit==="string"&&!/квота не подтверждена/i.test(p.limit))||
    (p.type==="community"&&["free","trial"].includes(p.accessClaim)&&
      typeof p.reportedTerms==="string"&&!!p.reportedTerms&&!!p.termsSourceUrl));
}
