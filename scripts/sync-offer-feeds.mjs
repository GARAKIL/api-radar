import {readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const root=new URL("../",import.meta.url);
const feeds=[
  {name:"Hugging Face",url:"https://huggingface.co/blog/feed.xml",hosts:["huggingface.co"]},
  {name:"Cloudflare",url:"https://blog.cloudflare.com/rss/",hosts:["blog.cloudflare.com"]},
  {name:"Google AI",url:"https://blog.google/technology/ai/rss/",hosts:["blog.google"]}
];
function decode(value){
  return String(value||"").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1")
    .replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">")
    .replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/<[^>]*>/g," ").trim();
}
function tag(item,name){
  return item.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"))?.[1]||"";
}
export function parseOfferFeed(xml,feed){
  const entries=[];
  for(const m of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
    const item=m[1],title=decode(tag(item,"title")),body=decode(tag(item,"description"));
    const text=title+" "+body;
    if(!/free (?:tier|credits?|quota|allowance|API|inference)|(?:credits?|quota) (?:for free|at no cost)/i.test(text)||
      !/\bAI\b|LLM|inference|language model|Gemini|Workers AI/i.test(text))continue;
    const link=decode(tag(item,"link")),date=new Date(decode(tag(item,"pubDate")));
    try{
      const url=new URL(link);
      if(url.protocol!=="https:"||!feed.hosts.includes(url.hostname)||!title||!Number.isFinite(date.getTime()))continue;
      entries.push({source:feed.name,title:title.slice(0,200),url:url.href,date:date.toISOString()});
    }catch{}
  }
  return entries;
}
export async function syncOfferFeeds(){
  let previous={entries:[],sources:[]};
  try{const raw=await readFile(new URL("offers-feed.js",root),"utf8");previous=JSON.parse(raw.replace(/^const offerFeedData=/,"").replace(/;\s*$/,""));}catch{}
  const now=new Date().toISOString();
  const results=await Promise.all(feeds.map(async feed=>{
    try{
      const response=await fetch(feed.url,{signal:AbortSignal.timeout(20000)});
      if(!response.ok)throw new Error("HTTP "+response.status);
      const xml=await response.text();
      if(!/<rss[\s>]/i.test(xml))throw new Error("Invalid RSS");
      return {source:feed.name,url:feed.url,checkedAt:now,state:"current",entries:parseOfferFeed(xml,feed)};
    }catch{
      const old=previous.sources.find(s=>s.source===feed.name);
      return {source:feed.name,url:feed.url,checkedAt:old?.checkedAt||null,state:old?"stale":"unavailable",
        entries:previous.entries.filter(e=>e.source===feed.name)};
    }
  }));
  const data={checkedAt:now,sources:results.map(({entries,...s})=>s),
    entries:results.flatMap(r=>r.entries).sort((a,b)=>b.date.localeCompare(a.date))};
  await writeFile(new URL("offers-feed.js",root),"const offerFeedData="+JSON.stringify(data,null,2)+";\n");
  console.log("Official feed candidates:",data.entries.length);
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await syncOfferFeeds();
