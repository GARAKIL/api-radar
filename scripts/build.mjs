import {mkdir,copyFile,rm,readFile,writeFile,readdir} from "node:fs/promises";
import {writeCatalog} from "./catalog-api.mjs";
import {createHash} from "node:crypto";
const files=["index.html","api.html","models.html","models.js","quotas.html","quotas.js","news.html","news.js","news-data.js","styles.css","ui.css","shell.js","theme.js","providers.js","brand-assets.js","offers.js","community.js","catalog-snapshot.json","workspace.js","merge-catalog.js","search.js","app.js",
  "offers-feed.js",
  "assets/LICENSE-paco-free-llm.txt","assets/LICENSE-babu-free-llm.txt",
  "assets/fonts/public-sans.woff2","assets/fonts/OFL-public-sans.txt",
  "assets/LICENSE-ai-welfare-hub.txt","assets/LICENSE-free-newapi.txt","assets/LICENSE-awesome-free-llm-api.txt","assets/LICENSE-free-models.txt","assets/LICENSE-awesome-free-ai-providers.txt","assets/LICENSE-manifest.txt","assets/LICENSE-freellm-catalog.txt","assets/LICENSE-awesome-free-ai.txt",
  "assets/siliconflow.svg","assets/modelscope.svg","assets/tencent.svg","assets/a6api.svg","assets/favicon.svg","assets/gemini.svg","assets/groq.svg","assets/openrouter.svg","assets/cloudflare.svg","assets/sambanova.svg","assets/cohere.svg"];
const root=new URL("../",import.meta.url);
await rm(new URL("dist/",root),{recursive:true,force:true});
await mkdir(new URL("dist/assets/brands/",root),{recursive:true});
await mkdir(new URL("dist/assets/fonts/",root),{recursive:true});
for(const entry of await readdir(new URL("assets/brands/",root),{withFileTypes:true}))if(entry.isFile())files.push("assets/brands/"+entry.name);
for(const file of files)await copyFile(new URL(file,root),new URL("dist/"+file,root));
const revisions=new Map();
for(const file of files.filter(f=>/\.(js|css)$/.test(f))){
  revisions.set(file,createHash("sha256").update(await readFile(new URL(file,root))).digest("hex").slice(0,12));
}
const pages=files.filter(f=>f.endsWith(".html"));
const pageRevisions=new Map();
for(const page of pages){
  pageRevisions.set(page,createHash("sha256").update(await readFile(new URL(page,root))).update(JSON.stringify([...revisions])).digest("hex").slice(0,12));
}
for(const page of pages){
  let html=await readFile(new URL(page,root),"utf8");
  for(const [file,hash] of revisions){
    html=html.replaceAll('"'+file+'"','"'+file+'?v='+hash+'"');
  }
  for(const [target,hash] of pageRevisions){
    html=html.replaceAll('href="'+target+'"','href="'+target+'?v='+hash+'"');
  }
  await writeFile(new URL("dist/"+page,root),html);
}
await writeCatalog(new URL("dist/",root));
console.log("Static site built in dist/.");
