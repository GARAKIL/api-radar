import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const root=new URL("../",import.meta.url);
const sources=[
  {name:"AI Welfare Hub",url:"https://raw.githubusercontent.com/wynx1123/ai-welfare-hub/main/data/sites.json",page:"https://github.com/wynx1123/ai-welfare-hub"},
  {name:"Free NewAPI",url:"https://raw.githubusercontent.com/kirito8/free-newapi/main/README.md",page:"https://github.com/kirito8/free-newapi"},
  {name:"Awesome Free LLM API",url:"https://raw.githubusercontent.com/peter123023/awesome-free-llm-api/main/README.md",page:"https://github.com/peter123023/awesome-free-llm-api"},
  {name:"Awesome Free AI Providers",url:"https://raw.githubusercontent.com/ai-gateways/awesome-free-ai-providers/main/README.md",page:"https://github.com/ai-gateways/awesome-free-ai-providers"},
  {name:"Free Models",url:"https://raw.githubusercontent.com/justjavac/free-models/main/src/data/relays.ts",page:"https://github.com/justjavac/free-models"}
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
      p.models=[...new Set([...block.matchAll(/\bm\("([^"]+)"/g)].map(m=>m[1]))].slice(0,100);p.modelsSource="Free Models";
      result.push(p);
    }
  }
  return result;
}
async function main(){
  const input=process.argv.slice(2);
  const texts=await Promise.all(sources.map(async(s,i)=>{
    if(input.length===sources.length)return readFile(input[i],"utf8");
    const response=await fetch(s.url,{signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw new Error(s.name+" HTTP "+response.status);
    return response.text();
  }));
  const all=[...parseHub(JSON.parse(texts[0].replace(/^\uFEFF/,""))),...parseNewAPI(texts[1]),...parseAwesome(texts[2]),...parseFreeModels(texts[4]),...parseProviderDirectory(texts[3])];
  const unique=new Map();
  for(const p of all){
    const host=new URL(p.start).hostname.toLowerCase().replace(/^www\./,"");
    if(!unique.has(host))unique.set(host,p);
    else {
      const existing=unique.get(host);
      if(p.models?.length){existing.models=p.models;existing.modelsSource="Free Models";}
      if(p.searchTerms)existing.searchTerms=[existing.searchTerms||"",p.searchTerms].join(" ").slice(0,2400);
    }
  }
  if(unique.size<10)throw new Error("Unexpectedly small upstream catalog");
  const payload={updatedAt:new Date().toISOString(),sources:sources.map(s=>({name:s.name,url:s.page})),sites:[...unique.values()]};
  await writeFile(new URL("community.js",root),"// Generated from MIT-licensed public catalogs. See assets/LICENSE-*.txt.\nconst communityCatalog = "+JSON.stringify(payload,null,2)+";\n");
  console.log("Imported "+unique.size+" community listings.");
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();

