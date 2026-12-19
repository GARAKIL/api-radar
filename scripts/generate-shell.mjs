import {readFile,writeFile} from "node:fs/promises";

const icons={
  catalog:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  models:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  quota:'<path d="M4 8h16v12H4zM3 5h18v3H3zM12 5v15"/><path d="M12 5c-1-4-6-4-6-1 0 2 3 2 6 1Zm0 0c1-4 6-4 6-1 0 2-3 2-6 1Z"/>',
  news:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  api:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
  saved:'<path d="M6 4h12v17l-6-4-6 4z"/>',
  compare:'<path d="M5 19V9m7 10V5m7 14v-7M3 19h18"/>',
  source:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>'
};
const icon=name=>'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const mark='<svg class="radar-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#3974F5"/><circle cx="20" cy="20" r="12" stroke="white" stroke-width="1.5" opacity=".55"/><circle cx="20" cy="20" r="7" stroke="white" stroke-width="1.5" opacity=".75"/><path d="M20 20 29 11" stroke="white" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="20" r="2.5" fill="white"/><circle cx="27" cy="24" r="2" fill="#A9DFFF"/></svg>';
const groups=[
  ["Справочник",[["catalog","Каталог","./#catalog"],["models","Модели","models.html"],["quota","Бонусы и квоты","quotas.html"],["news","Обновления","news.html"]]],
  ["Рабочая область",[["saved","Избранное","./#saved"],["compare","Сравнение","./#compare"]]],
  ["Информация",[["source","Источники","./#method"],["api","API каталога","api.html"]]]
];
const pages={"index.html":"catalog","models.html":"models","quotas.html":"quota","news.html":"news","api.html":"api"};
for(const [file,current] of Object.entries(pages)){
  const index=file==="index.html";
  const nav=groups.map(([label,links])=>'<div class="nav-group"><p class="nav-label">'+label+'</p>'+links.map(([key,title,href])=>{
    const data=index&&["catalog","saved","compare","source"].includes(key)?' data-page="'+(key==="source"?"method":key)+'"':"";
    const target=index&&data?'#'+(key==="source"?"method":key):href;
    const active=key===current?' aria-current="page"':"";
    return '<a class="nav-link" href="'+target+'"'+data+active+'>'+icon(key)+'<span>'+title+'</span>'+(index&&key==="saved"?'<b id="saved-count">0</b>':index&&key==="compare"?'<b id="compare-count">0</b>':"")+'</a>';
  }).join("")+'</div>').join("");
  const header='<header class="mast app-sidebar"><a class="brand" href="./#catalog">'+mark+'<span>API Радар<small>Справочник AI API</small></span></a>'+
    '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-navigation" aria-label="Меню">'+icon("menu")+'</button>'+
    '<nav id="site-navigation" aria-label="Разделы">'+nav+'</nav>'+
    '<div class="sidebar-footer"><label class="theme-picker" for="theme-select">Тема оформления<select id="theme-select" aria-label="Тема оформления"><option value="system">Системная</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></label></div></header>';
  const html=await readFile(file,"utf8");
  if(!/<header class="mast[^"]*">[\s\S]*?<\/header>/.test(html))throw new Error("Header missing: "+file);
  await writeFile(file,html.replace(/<header class="mast[^"]*">[\s\S]*?<\/header>/,header));
}
