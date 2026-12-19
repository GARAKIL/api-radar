const brandAssets={
  names:{
    "SiliconFlow 硅基流动":"siliconflow.png","ModelScope 魔搭":"modelscope.svg",
    "Google Gemini":"../gemini.svg","Groq":"groq.ico","OpenRouter":"../openrouter.svg",
    "Cloudflare Workers AI":"../cloudflare.svg","NVIDIA API Catalog":"nvidia.svg"
  },
  domains:{
    "agentrouter.org":"agentrouter.png","anyrouter.top":"anyrouter.ico",
    "siliconflow.cn":"siliconflow.png","cloud.siliconflow.cn":"siliconflow.png","modelscope.cn":"modelscope.svg",
    "ppio.com":"ppio.ico","aiionly.com":"aiionly.png","groq.com":"groq.ico","console.groq.com":"groq.ico",
    "build.nvidia.com":"nvidia.svg","opencode.ai":"opencode.svg","trae.cn":"traework.png","workbuddy.cn":"workbuddy.svg",
    "openrouter.ai":"../openrouter.svg","deepseek.com":"deepseek.svg","api.deepseek.com":"deepseek.svg",
    "mistral.ai":"mistral.svg","api.mistral.ai":"mistral.svg","huggingface.co":"huggingface.svg",
    "anthropic.com":"anthropic.svg","api.anthropic.com":"anthropic.svg"
  }
};
function brandImageFor(p){
  if(brandAssets.names[p.name])return brandAssets.names[p.name];
  try{
    const host=new URL(p.start).hostname.toLowerCase().replace(/^www\./,"");
    return brandAssets.domains[host]||null;
  }catch{return null;}
}
