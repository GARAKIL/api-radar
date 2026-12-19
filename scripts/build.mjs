import {mkdir,copyFile,rm,readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const files=["index.html","styles.css","theme.js","providers.js","community.js","workspace.js","app.js",
  "assets/LICENSE-ai-welfare-hub.txt","assets/LICENSE-free-newapi.txt","assets/LICENSE-awesome-free-llm-api.txt","assets/LICENSE-free-models.txt",
  "assets/siliconflow.svg","assets/modelscope.svg","assets/tencent.svg","assets/a6api.svg","assets/favicon.svg","assets/gemini.svg","assets/groq.svg","assets/openrouter.svg","assets/cloudflare.svg","assets/sambanova.svg","assets/cohere.svg"];
const root=new URL("../",import.meta.url);
await rm(new URL("dist/",root),{recursive:true,force:true});
await mkdir(new URL("dist/assets/",root),{recursive:true});
for(const file of files)await copyFile(new URL(file,root),new URL("dist/"+file,root));
let html=await readFile(new URL("index.html",root),"utf8");
for(const file of files.filter(f=>/\.(js|css)$/.test(f))){
  const hash=createHash("sha256").update(await readFile(new URL(file,root))).digest("hex").slice(0,12);
  html=html.replace('"'+file+'"','"'+file+'?v='+hash+'"');
}
await writeFile(new URL("dist/index.html",root),html);
console.log("Static site built in dist/.");
