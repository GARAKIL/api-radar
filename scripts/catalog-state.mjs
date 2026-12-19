export function catalogHost(site){
  return new URL(site.start).hostname.toLowerCase().replace(/^www\./,"");
}

export function mergeSources(states){
  const unique=new Map();
  for(const state of states)for(const site of state.sites){
    const host=catalogHost(site);
    if(!unique.has(host))unique.set(host,{...site});
    else{
      const existing=unique.get(host);
      if(site.accessClaim&&!existing.accessClaim){
        existing.accessClaim=site.accessClaim;existing.accessClaimSource=site.accessClaimSource;
      }
      if(site.models?.length){existing.models=site.models;existing.modelsSource=site.modelsSource;existing.modelsSourceUrl=site.modelsSourceUrl;}
      if(site.reportedTerms&&!existing.reportedTerms){
        existing.reportedTerms=site.reportedTerms;existing.termsSource=site.termsSource||site.source;existing.termsSourceUrl=site.termsSourceUrl;
      }
      if(site.searchTerms)existing.searchTerms=[existing.searchTerms||"",site.searchTerms].join(" ").slice(0,2400);
    }
  }
  return [...unique.values()];
}

export function sourceResult(source,previous,sites,checkedAt,error){
  const invalid=!Array.isArray(sites)||sites.length===0||
    (previous?.sites?.length>=20&&sites.length<previous.sites.length*0.4);
  if(error||invalid)return {
    name:source.name,url:source.page,feedUrl:source.url,format:source.format,checkedAt:previous?.checkedAt||null,
    attemptedAt:checkedAt,state:previous?.sites?.length?"stale":"unavailable",
    sites:previous?.sites||[]
  };
  return {name:source.name,url:source.page,feedUrl:source.url,format:source.format,checkedAt,attemptedAt:checkedAt,state:"current",sites};
}

export function catalogChanges(previous,current,at){
  if(!previous?.length)return [];
  const before=new Map(previous.map(s=>[catalogHost(s),s]));
  const after=new Map(current.map(s=>[catalogHost(s),s]));
  const describe=s=>({name:s.name,start:s.start,source:s.source});
  const added=[...after].filter(([host])=>!before.has(host)).map(([,s])=>describe(s));
  const removed=[...before].filter(([host])=>!after.has(host)).map(([,s])=>describe(s));
  return added.length||removed.length?[{at,added,removed}]:[];
}
