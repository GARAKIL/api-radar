// Search public repository metadata for additional structured catalog sources.
export async function discoverCatalogs(known,parse){
  const found=[],seen=new Set(known.map(s=>s.page.toLowerCase()));
  const queries=["free llm api in:name,description","免费 大模型 API in:name,description"];
  let successful=0;
  for(const query of queries){
    try{
      const headers={"User-Agent":"api-radar-catalog","Accept":"application/vnd.github+json"};
      if(process.env.GITHUB_TOKEN)headers.Authorization="Bearer "+process.env.GITHUB_TOKEN;
      const url="https://api.github.com/search/repositories?q="+encodeURIComponent(query)+"&sort=updated&per_page=8";
      const response=await fetch(url,{headers,signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw new Error("GitHub HTTP "+response.status);
      const data=await response.json();
      if(!Array.isArray(data.items))throw new Error("Unexpected search response");
      successful++;
      for(const repo of data.items){
        if(!["MIT","CC0-1.0"].includes(repo.license?.spdx_id)||!/^[\w.-]+\/[\w.-]+$/.test(repo.full_name))continue;
        const page="https://github.com/"+repo.full_name;
        if(seen.has(page.toLowerCase()))continue;
        seen.add(page.toLowerCase());
        found.push({repo:repo.full_name,page,branch:repo.default_branch});
      }
    }catch(error){console.warn("Catalog search: "+error.message);}
  }
  const results=await Promise.all(found.slice(0,10).map(async candidate=>{
    for(const format of ["manifest","freellm"]){
      const filename=format==="manifest"?"data.json":"status.json";
      const url="https://raw.githubusercontent.com/"+candidate.repo+"/"+encodeURIComponent(candidate.branch)+"/"+filename;
      try{
        const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
        if(!response.ok)continue;
        const source={name:candidate.repo,url,page:candidate.page,format};
        const sites=parse(format,await response.text(),source);
        if(sites.length<3)continue;
        return source;
      }catch{}
    }
    return null;
  }));
  const discovered=results.filter(Boolean);
  return {sources:discovered,successful,queries:queries.length};
}
