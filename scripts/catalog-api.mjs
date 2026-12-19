import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import vm from "node:vm";
import {fileURLToPath} from "node:url";

const root=new URL("../",import.meta.url);
const read=async name=>readFile(new URL(name,root),"utf8");
export function makeCatalog(providers,offers,updatedAt){
  const items=providers.map(p=>{
    const id=createHash("sha256").update(p.start+"\n"+p.name).digest("hex").slice(0,16);
    return {id,name:p.name,region:p.region,type:p.type,tags:p.tags,summary:p.summary,
      limits:p.limit,website:p.start,documentation:p.docs,scope:p.scope||"api",creditProgram:p.creditProgram||null,creditUsd:p.creditUsd||null,creditMax:!!p.creditMax,creditLabel:p.creditLabel||null,
      evidence:{description:p.evidence,reviewedAt:p.reviewed||null},
      offer:offers[p.name]||null,reportedModels:p.models||[],
      reportedModelsSource:p.modelsSource||null,reportedModelsSourceUrl:p.modelsSourceUrl||null,reportedTerms:p.reportedTerms||null,
      reportedTermsSource:p.termsSource||null,reportedTermsSourceUrl:p.termsSourceUrl||null,
      communityAccessClaim:p.accessClaim||null,
      generationVerified:false};
  });
  const unique=[...new Map(items.map(p=>[p.id,p])).values()];
  return {version:"1.0.0",catalogUpdatedAt:updatedAt,description:"Public catalog of AI API providers. Documentation evidence only; generation is not verified.",count:unique.length,providers:unique};
}
export async function loadCatalog(){
  const context=vm.createContext({URL});
  for(const file of ["providers.js","community.js","offers.js","merge-catalog.js"])vm.runInContext(await read(file),context);
  const data=vm.runInContext("({providers:mergeCatalogProviders(providers,communityCatalog.sites),offers:documentedOffers,quotas:quotaOffers,updatedAt:communityCatalog.updatedAt,sources:communityCatalog.sources,changes:communityCatalog.changes})",context);
  return {...makeCatalog(data.providers,data.offers,data.updatedAt),quotas:data.quotas.filter(q=>Number.isFinite(q.amount)),sources:data.sources,changes:data.changes||[]};
}
export async function writeCatalog(output){
  const catalog=await loadCatalog();
  const newsContext=vm.createContext({});
  vm.runInContext(await read("news-data.js"),newsContext);
  const news=vm.runInContext("radarNews",newsContext);
  for(const p of catalog.providers)if(p.offer){
    const retired=new Set(news.entries.filter(e=>e.kind==="retired"&&e.provider===p.name).map(e=>e.model));
    p.offer={...p.offer,rows:p.offer.rows.filter(row=>!retired.has(row[0]))};
  }
  const dir=new URL("api/v1/",output);
  await mkdir(new URL("providers/",dir),{recursive:true});
  const save=(path,data)=>writeFile(new URL(path,dir),JSON.stringify(data,null,2)+"\n");
  await save("catalog.json",catalog);
  await save("index.json",{version:catalog.version,catalogUpdatedAt:catalog.catalogUpdatedAt,count:catalog.count,
    resources:{catalog:"catalog.json",providers:"providers/{id}.json",offers:"offers.json",models:"models.json",quotas:"quotas.json",news:"news.json",sources:"sources.json",changes:"changes.json",openapi:"openapi.json"},documentation:"../../api.html"});
  await save("sources.json",{updatedAt:catalog.catalogUpdatedAt,sources:catalog.sources});
  await save("changes.json",{changes:catalog.changes});
  await save("offers.json",{version:catalog.version,offers:catalog.providers.filter(p=>p.offer).map(p=>({providerId:p.id,name:p.name,...p.offer}))});
  await save("news.json",news);
  await save("quotas.json",{version:catalog.version,quotas:catalog.quotas});
  const models=catalog.providers.flatMap(p=>(p.offer?.rows||[]).map(([model,task,terms])=>({model,task,terms,providerId:p.id,provider:p.name,access:p.type,source:p.offer.source,reviewedAt:p.offer.checked,generationVerified:false})));
  const reportedModels=catalog.providers.flatMap(p=>p.reportedModels
    .filter(model=>!models.some(m=>m.providerId===p.id&&m.model===model))
    .map(model=>({model,providerId:p.id,provider:p.name,source:p.reportedModelsSourceUrl||p.documentation,access:"community",generationVerified:false})));
  await save("models.json",{version:catalog.version,count:models.length,models,reportedModels});
  const response=description=>({description,content:{"application/json":{schema:{type:"object"}}}});
  const get=summary=>({summary,responses:{"200":response("JSON document")}});
  await save("openapi.json",{openapi:"3.0.3",info:{title:"API Radar Catalog",version:catalog.version,description:catalog.description},servers:[{url:"."}],paths:{
    "/index.json":{get:get("API metadata")},"/catalog.json":{get:get("Complete catalog")},"/offers.json":{get:get("Documented offers")},"/models.json":{get:get("Documented model offers")},"/quotas.json":{get:get("Documented quotas")},"/news.json":{get:get("Documentation notices")},"/sources.json":{get:get("Catalog source freshness")},"/changes.json":{get:get("Catalog changes")},
    "/providers/{id}.json":{get:{...get("Provider record"),parameters:[{name:"id",in:"path",required:true,schema:{type:"string"}}],responses:{"200":response("Provider record"),"404":{description:"Record not found"}}}}
  }});
  for(const p of catalog.providers)await save("providers/"+p.id+".json",p);
  return catalog;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
  const result=await writeCatalog(new URL("../dist/",import.meta.url));
  console.log("Published catalog JSON:",result.count,"providers.");
}
