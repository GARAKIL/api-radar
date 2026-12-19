import {mkdir,copyFile,rm} from "node:fs/promises";
const files=["index.html","styles.css","theme.js","providers.js","community.js","assets/LICENSE-ai-welfare-hub.txt","assets/LICENSE-free-newapi.txt","workspace.js","app.js",
  "assets/siliconflow.svg","assets/modelscope.svg","assets/tencent.svg","assets/a6api.svg","assets/favicon.svg","assets/gemini.svg","assets/groq.svg","assets/openrouter.svg","assets/cloudflare.svg","assets/sambanova.svg","assets/cohere.svg"];
const root=new URL("../",import.meta.url);
await rm(new URL("dist/",root),{recursive:true,force:true});
await mkdir(new URL("dist/assets/",root),{recursive:true});
for(const file of files)await copyFile(new URL(file,root),new URL("dist/"+file,root));
console.log("Static site built in dist/.");
