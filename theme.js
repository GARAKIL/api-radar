(function(){
  const key="api-radar-theme";
  const media=window.matchMedia("(prefers-color-scheme: dark)");
  let mode="system";
  try{const value=localStorage.getItem(key);if(["light","dark","system"].includes(value))mode=value;}catch{}
  function apply(){
    document.documentElement.dataset.theme=mode==="system"?(media.matches?"dark":"light"):mode;
    document.documentElement.dataset.themeMode=mode;
  }
  apply();
  media.addEventListener("change",apply);
  window.radarTheme={
    get:()=>mode,
    set(value){
      if(!["light","dark","system"].includes(value))return;
      mode=value;try{localStorage.setItem(key,mode);}catch{}apply();
    }
  };
})();
