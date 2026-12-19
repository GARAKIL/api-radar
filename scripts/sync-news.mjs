import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const root=new URL("../",import.meta.url);
const changelog="https://aistudio.google.com/docs/changelog";
const deprecations="https://aistudio.google.com/docs/deprecations";
export function parseReleases(text){
  const entries=[];
  for(const section of text.split(/^## /m).slice(1)){
    const date=section.match(/^([A-Z][a-z]+ \d{1,2}, \d{4})/)?.[1];
    if(!date)continue;
    for(const bullet of section.split(/^\*\s+/m).slice(1)){
      if(!/free tier|free and paid tiers|free and paid tier/i.test(bullet))continue;
      const ids=[...new Set(bullet.match(/\x60gemini-[a-z0-9.-]+\x60/g)||[])].map(s=>s.slice(1,-1));
      for(const id of ids)entries.push({provider:"Google Gemini",model:id,kind:"free-announcement",date,source:changelog});
    }
  }
  return entries;
}
export function parseRetired(text){
  const entries=[];
  for(const section of text.split(/^### /m).slice(1)){
    if(!section.startsWith("Deprecated models"))continue;
    for(const row of section.split(/^## /m)[0].split("<tr>").slice(1)){
      const cells=[...row.split("</tr>")[0].matchAll(/<t[dh]>([\s\S]*?)<\/t[dh]>/g)].map(m=>m[1]);
      const id=cells[0]?.match(/\x60(gemini-[a-z0-9.-]+)\x60/)?.[1];
      if(id)entries.push({provider:"Google Gemini",model:id,kind:"retired",date:cells[2]?.replace(/<[^>]+>/g,"").trim()||"Не указана",source:deprecations});
    }
  }
  return entries;
}
export async function syncNews(){
  const load=async url=>{
    const res=await fetch(url,{signal:AbortSignal.timeout(30000)});
    if(!res.ok)throw new Error("Documentation unavailable");
    return res.text();
  };
  const [release,retired]=await Promise.all([load(changelog),load(deprecations)]);
  const releases=parseReleases(release),retirements=parseRetired(retired);
  if(!releases.length||!retirements.length)throw new Error("Documentation format changed");
  const unique=arr=>[...new Map(arr.map(x=>[x.model,x])).values()];
  const data={checkedAt:new Date().toISOString(),entries:[...unique(retirements),...unique(releases).filter(r=>!retirements.some(t=>t.model===r.model))]};
  await writeFile(new URL("news-data.js",root),"const radarNews="+JSON.stringify(data,null,2)+";\n");
  console.log("Documentation notices:",data.entries.length);
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])try{await syncNews();}catch(e){console.warn("Keeping previous documentation snapshot:",e.message);}
