(function(){
  const sidebar=document.querySelector(".app-sidebar");
  if(!sidebar)return;
  const toggle=sidebar.querySelector(".menu-toggle");
  const theme=sidebar.querySelector("#theme-select");
  const close=()=>{
    sidebar.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded","false");
  };
  toggle.addEventListener("click",()=>{
    const open=sidebar.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded",String(open));
  });
  sidebar.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",close));
  sidebar.addEventListener("keydown",e=>{if(e.key==="Escape"&&sidebar.classList.contains("menu-open")){close();toggle.focus();}});
  if(theme&&window.radarTheme){
    theme.value=window.radarTheme.get();
    theme.addEventListener("change",()=>window.radarTheme.set(theme.value));
  }
  const filterToggle=document.querySelector(".filter-toggle");
  if(filterToggle){
    const filters=filterToggle.closest(".filters");
    filterToggle.addEventListener("click",()=>{
      const open=filters.classList.toggle("filters-open");
      filterToggle.setAttribute("aria-expanded",String(open));
    });
  }
})();
