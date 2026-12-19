import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const root=new URL("../",import.meta.url);
const sources=[
  {name:"AI Welfare Hub",url:"https://raw.githubusercontent.com/wynx1123/ai-welfare-hub/main/data/sites.json",page:"https://github.com/wynx1123/ai-welfare-hub"},
  {name:"Free NewAPI",url:"https://raw.githubusercontent.com/kirito8/free-newapi/main/README.md",page:"https://github.com/kirito8/free-newapi"}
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
  return json.sites.map(s=>record(s.name,s.homeUrl,sources[0])).filter(Boolean);
}
export function parseNewAPI(markdown){
  const section=markdown.split("## 三、")[0];
  const result=[];
  for(const row of section.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
    const cells=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)];
    if(cells.length<2)continue;
    const name=cells[0][1].replace(/<[^>]*>/g,"").trim();
    const link=cells[1][1].match(/href=["']([^"']+)["']/i)?.[1];
    const item=record(name,link,sources[1]);if(item)result.push(item);
  }
  return result;
}
async function main(){
  const input=process.argv.slice(2);
  const texts=await Promise.all(sources.map(async(s,i)=>{
    if(input.length===2)return readFile(input[i],"utf8");
    const response=await fetch(s.url,{signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw new Error(s.name+" HTTP "+response.status);
    return response.text();
  }));
  const all=[...parseHub(JSON.parse(texts[0].replace(/^\uFEFF/,""))),...parseNewAPI(texts[1])];
  const unique=new Map();
  for(const p of all){const host=new URL(p.start).hostname.toLowerCase().replace(/^www\./,"");if(!unique.has(host))unique.set(host,p);}
  if(unique.size<10)throw new Error("Unexpectedly small upstream catalog");
  const payload={updatedAt:new Date().toISOString(),sources:sources.map(s=>({name:s.name,url:s.page})),sites:[...unique.values()]};
  await writeFile(new URL("community.js",root),"// Generated from MIT-licensed public catalogs. See assets/LICENSE-*.txt.\nconst communityCatalog = "+JSON.stringify(payload,null,2)+";\n");
  console.log("Imported "+unique.size+" community listings.");
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
