import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {mergeSources,sourceResult,catalogChanges} from "./catalog-state.mjs";
import {discoverCatalogs} from "./discover-catalogs.mjs";
const root=new URL("../",import.meta.url);
const sources=[
  {name:"AI Welfare Hub",url:"https://raw.githubusercontent.com/wynx1123/ai-welfare-hub/main/data/sites.json",page:"https://github.com/wynx1123/ai-welfare-hub"},
  {name:"Free NewAPI",url:"https://raw.githubusercontent.com/kirito8/free-newapi/main/README.md",page:"https://github.com/kirito8/free-newapi"},
  {name:"Awesome Free LLM API",url:"https://raw.githubusercontent.com/peter123023/awesome-free-llm-api/main/README.md",page:"https://github.com/peter123023/awesome-free-llm-api"},
  {name:"Awesome Free AI Providers",url:"https://raw.githubusercontent.com/ai-gateways/awesome-free-ai-providers/main/README.md",page:"https://github.com/ai-gateways/awesome-free-ai-providers"},
  {name:"Free Models",url:"https://raw.githubusercontent.com/justjavac/free-models/main/src/data/relays.ts",page:"https://github.com/justjavac/free-models"},
  {name:"Manifest Free LLM APIs",url:"https://raw.githubusercontent.com/mnfst/awesome-free-llm-apis/main/data.json",page:"https://github.com/mnfst/awesome-free-llm-apis"},
  {name:"FreeLLM Catalog",url:"https://raw.githubusercontent.com/open-free-llm-api/awesome-freellm-apis/main/status.json",page:"https://github.com/open-free-llm-api/awesome-freellm-apis"},
  {name:"Awesome Free AI · LLM",url:"https://raw.githubusercontent.com/KhairallahA/awesome-free-ai/main/providers/llm.md",page:"https://github.com/KhairallahA/awesome-free-ai"},
  {name:"Free LLM API Hub",url:"https://raw.githubusercontent.com/pacocartones/free-llm-api-hub/main/data/providers.json",page:"https://github.com/pacocartones/free-llm-api-hub"},
  {name:"Free LLM APIs Directory",url:"https://raw.githubusercontent.com/babu-sreedhar94/free-llm-apis/main/data/free-providers.json",page:"https://github.com/babu-sreedhar94/free-llm-apis"}
];
function homepage(value){
  try{
    const u=new URL(value);
    if(u.protocol!=="https:"||u.username||u.password||!u.hostname.includes("."))return null;
    u.search="";u.hash="";
    return u.origin+"/";
  }catch{return null;}
}
function record(name,url,source){
  const home=homepage(url);
  if(!home||typeof name!=="string"||!name.trim())return null;
  return {name:name.trim().slice(0,90),region:"community",type:"community",tags:[],
    focus:"Каталог сообщества",limit:"Условия требуют подтверждения",
    example:new URL(home).hostname,summary:"Запись из открытого каталога сообщества.",
    caution:"Бесплатность, регистрация и работа генерации независимо не подтверждены. Условия могут меняться.",
    docs:source.page,start:home,evidence:source.name,reviewed:null,source:source.name};
}
export function parseHub(json){
  if(!Array.isArray(json.sites))throw new Error("Invalid AI Welfare Hub catalog");
  return json.sites.map(s=>{
    const p=record(s.name,s.homeUrl,sources[0]);
    if(p){
      p.searchTerms=[s.subtitle,...(Array.isArray(s.tags)?s.tags:[])].filter(Boolean).join(" ").slice(0,600);
      if(s.endpoints?.openai||s.endpoints?.anthropic)p.tags=["Текст"];
    }
    return p;
  }).filter(Boolean);
}
export function parseNewAPI(markdown){
  const section=markdown.split("## 三、")[0];
  const result=[];
  for(const row of section.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
    const cells=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)];
    if(cells.length<2)continue;
    const name=cells[0][1].replace(/<[^>]*>/g,"").trim();
    const link=cells[1][1].match(/href=["']([^"']+)["']/i)?.[1];
    const item=record(name,link,sources[1]);
    if(item){item.searchTerms=cells.slice(2).map(c=>c[1].replace(/<[^>]*>/g,"")).join(" ").slice(0,600);result.push(item);}
  }
  return result;
}
export function parseAwesome(markdown){
  const section=markdown.split("## 免费渠道一览")[1]?.split("## 参与贡献")[0];
  if(!section)throw new Error("Invalid Awesome Free LLM API catalog");
  const result=[];
  for(const block of section.split(/^#### /m).slice(1)){
    const name=block.split(/\r?\n/)[0].trim();
    const url=block.match(/^- \*\*官网\*\*[：:]\s*(https:\/\/[^\s)]+)/m)?.[1];
    if(!url||name.includes("~~"))continue;
    const p=record(name,url,sources[2]);
    if(p){p.tags=["Текст"];p.searchTerms=block.slice(0,1800);result.push(p);}
  }
  return result;
}
export function parseProviderDirectory(markdown){
  const glance=markdown.split("## At a Glance")[1]?.split(/^## /m)[0];
  if(!glance)throw new Error("Invalid provider directory");
  const names=[...glance.matchAll(/^\| \[([^\]]+)\]\(#[^)]+\)/gm)].map(m=>m[1]);
  const blocks=new Map(markdown.split(/^### /m).slice(1).map(b=>[b.split(/\r?\n/)[0].trim().toLowerCase(),b]));
  const result=[];
  for(const name of names){
    if(["Mistral AI","Cline"].includes(name))continue;
    const block=blocks.get(name.toLowerCase());
    if(!block)continue;
    const words=name.toLowerCase().match(/[a-z0-9]+/g)||[];
    const links=[...block.matchAll(/\[[^\]]+\]\((https:\/\/[^\s)]+)\)/g)].map(m=>m[1]);
    const link=links.find(l=>{
      try{
        const host=new URL(l).hostname.toLowerCase();
        return !host.endsWith("github.com")&&words.some(w=>w.length>=4&&host.includes(w));
      }catch{return false;}
    });
    if(!link)continue;
    const p=record(name,link,sources[3]);
    if(p){p.docs=link;p.searchTerms=name;p.evidence="Awesome Free AI Providers";result.push(p);}
  }
  return result;
}
export function parseFreeModels(text){
  const result=[];
  for(const block of text.split(/^  \{/m).slice(1)){
    const name=block.match(/^    name: "([^"]+)"/m)?.[1];
    const url=block.match(/^    url: "(https:\/\/[^"]+)"/m)?.[1];
    const p=record(name,url,sources[4]);
    if(p){
      p.tags=["Текст"];
      p.searchTerms=(block.match(/^    providers: \[([^\]]*)\]/m)?.[1]||"").slice(0,600);
      p.models=[...new Set([...block.matchAll(/\bm\("([^"]+)"/g)].map(m=>m[1]))].slice(0,100);p.modelsSource="Free Models";p.modelsSourceUrl=sources[4].page;
      result.push(p);
    }
  }
  return result;
}
export function parseManifest(text,source=sources[5]){
  const data=JSON.parse(text.replace(/^\uFEFF/,""));
  if(!Array.isArray(data.providers))throw new Error("Invalid Manifest catalog");
  return data.providers.flatMap(s=>{
    const p=record(s.name,s.baseUrl,source);
    if(!p)return [];
    try{
      const keyPage=new URL(s.url);
      if(keyPage.protocol==="https:"&&!keyPage.username&&!keyPage.password)p.start=keyPage.href;
    }catch{}
    p.tags=["Текст"];
    p.models=[...new Set((Array.isArray(s.models)?s.models:[]).map(m=>m.id).filter(id=>typeof id==="string"))].slice(0,100);
    p.modelsSource=source.name;p.modelsSourceUrl=source.page;
    p.reportedTerms=typeof s.description==="string"?s.description.slice(0,1200):null;
    p.termsSource=source.name;p.termsSourceUrl=source.page;
    p.searchTerms=[s.country,p.reportedTerms,...p.models].filter(Boolean).join(" ").slice(0,2400);
    return [p];
  });
}
export function parseFreeLLMCatalog(text,source=sources[6]){
  const data=JSON.parse(text.replace(/^\uFEFF/,""));
  if(!Array.isArray(data.providers))throw new Error("Invalid FreeLLM catalog");
  return data.providers.flatMap(s=>{
    const p=record(s.provider,s.base_url,source);
    if(!p)return [];
    try{
      const keyPage=new URL(s.api_key_url);
      if(keyPage.protocol==="https:"&&!keyPage.username&&!keyPage.password)p.start=keyPage.href;
    }catch{}
    p.tags=["Текст"];
    p.reportedTerms=typeof s.tagline==="string"?s.tagline.slice(0,1200):null;
    p.termsSource=source.name;p.termsSourceUrl=source.page;
    p.searchTerms=[s.tagline,s.slug].filter(Boolean).join(" ").slice(0,1200);
    return [p];
  });
}
export function parseFreeAIReference(text,source=sources[7]){
  const result=[];
  for(const line of text.split(/\r?\n/)){
    const cells=line.split("|").map(c=>c.trim());
    if(cells.length<8)continue;
    const service=cells[1].match(/^\[\*\*(.+?)\*\*\]\((https:\/\/[^\s)]+)\)/);
    if(!service)continue;
    const p=record(service[1],service[2],source);
    if(!p)continue;
    const proof=cells[7].match(/\]\((https:\/\/[^\s)]+)\)/)?.[1];
    p.reportedTerms=[cells[2],cells[3],cells[5]].join(" · ").slice(0,1200);
    p.termsSource=source.name;p.termsSourceUrl=proof||source.page;
    p.tags=["Текст"];
    p.searchTerms=cells.slice(1,7).join(" ").slice(0,2000);
    result.push(p);
  }
  return result;
}
export function parseProviderReference(text,source){
  const data=JSON.parse(text.replace(/^\uFEFF/,""));
  const rows=Array.isArray(data)?data:data.providers;
  if(!Array.isArray(rows))throw new Error("Invalid provider reference");
  return rows.flatMap(row=>{
    const docs=row.docs_url||row.officialDocsUrl;
    const signup=row.keys_url||row.officialSignupUrl||docs;
    const p=record(row.name,signup,source);
    if(!p)return [];
    try{
      const url=new URL(docs);
      if(url.protocol==="https:"&&!url.username&&!url.password)p.docs=url.href;
    }catch{}
    const models=row.models_free||row.models;
    p.models=Array.isArray(models)?models.filter(v=>typeof v==="string").slice(0,100):[];
    p.modelsSource=source.name;p.modelsSourceUrl=source.page;
    p.reportedTerms=[row.free_tier||row.tier,row.rate_limits||row.rateLimits,row.notes].filter(v=>typeof v==="string").join(" · ").slice(0,1200);
    p.termsSource=source.name;p.termsSourceUrl=source.page;
    const tier=row.free_type;
    if(["renewing-quota","recurring-credit","perpetual"].includes(tier)&&row.category==="ongoing"){
      p.accessClaim="free";p.accessClaimSource=source.name;
    }else if(tier==="trial-credit"||row.category==="trial"){
      p.accessClaim="trial";p.accessClaimSource=source.name;
    }
    p.searchTerms=[row.best_for,row.description,...p.models].filter(Boolean).join(" ").slice(0,2000);
    return [p];
  });
}
async function main(){
  const input=process.argv.slice(2);
  const parsers=[t=>parseHub(JSON.parse(t.replace(/^\uFEFF/,""))),parseNewAPI,parseAwesome,parseProviderDirectory,parseFreeModels,parseManifest,parseFreeLLMCatalog,parseFreeAIReference,parseProviderReference,parseProviderReference];
  let previous=null;
  if(!input.length&&process.env.CATALOG_OFFLINE!=="1"){
    try{
      const response=await fetch("https://garakil.github.io/api-radar/catalog-snapshot.json",{signal:AbortSignal.timeout(10000),cache:"no-store"});
      if(response.ok){const candidate=await response.json();if(candidate.version===1&&Array.isArray(candidate.sources))previous=candidate;}
    }catch{ /* Use the committed snapshot below. */ }
  }
  if(!previous){
    try{previous=JSON.parse(await readFile(new URL("catalog-snapshot.json",root),"utf8"));}catch{}
  }
  const now=new Date().toISOString();
  const priorDynamic=(previous?.sources||[]).filter(s=>["manifest","freellm"].includes(s.format)&&s.feedUrl)
    .map(s=>({name:s.name,url:s.feedUrl,page:s.url,format:s.format}));
  const parseDynamic=(format,t,s)=>format==="manifest"?parseManifest(t,s):parseFreeLLMCatalog(t,s);
  let discovery=previous?.discovery||{lastSuccess:null,attemptedAt:null,successful:0,queries:0};
  let dynamic=priorDynamic;
  if(!input.length&&process.env.CATALOG_OFFLINE!=="1"){
    const result=await discoverCatalogs([...sources,...dynamic],parseDynamic);
    discovery={lastSuccess:result.successful?now:discovery.lastSuccess,attemptedAt:now,successful:result.successful,queries:result.queries};
    dynamic=[...dynamic,...result.sources].slice(0,20);
  }
  const allSources=[...sources,...dynamic];
  const states=await Promise.all(allSources.map(async(s,i)=>{
    const old=previous?.sources?.find(p=>p.name===s.name);
    try{
      let text;
      if(input.length===sources.length&&i<sources.length)text=await readFile(input[i],"utf8");
      else{
        const response=await fetch(s.url,{signal:AbortSignal.timeout(30000)});
        if(!response.ok)throw new Error("HTTP "+response.status);
        text=await response.text();
      }
      const result=sourceResult(s,old,s.format?parseDynamic(s.format,text,s):parsers[i](text,s),now);
      if(result.state!=="current")console.warn(s.name+": unexpected catalog size, keeping previous data");
      return result;
    }catch(error){
      console.warn(s.name+": "+error.message);
      return sourceResult(s,old,null,now,error);
    }
  }));
  const sites=mergeSources(states);
  if(sites.length<10)throw new Error("No usable catalog snapshot available");
  const priorSites=previous?.sources?mergeSources(previous.sources):[];
  const changes=[...catalogChanges(priorSites,sites,now),...(previous?.changes||[])].slice(0,100);
  const snapshot={version:1,updatedAt:now,sources:states,changes,discovery};
  const payload={updatedAt:now,sources:states.map(({name,url,checkedAt,attemptedAt,state,sites})=>({name,url,checkedAt,attemptedAt,state,count:sites.length})),sites,changes,discovery};
  await writeFile(new URL("catalog-snapshot.json",root),JSON.stringify(snapshot,null,2)+"\n");
  await writeFile(new URL("community.js",root),"// Generated from public catalogs. See assets/LICENSE-*.txt.\nconst communityCatalog = "+JSON.stringify(payload,null,2)+";\n");
  console.log("Imported "+sites.length+" community listings; "+states.filter(s=>s.state==="current").length+"/"+states.length+" sources updated.");
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();

