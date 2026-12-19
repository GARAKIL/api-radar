const merged=mergeCatalogProviders(providers,communityCatalog.sites);
providers.splice(0,providers.length,...merged);
const $=s=>document.querySelector(s);
const types={free:"Бесплатный уровень",trial:"Пробный доступ",unknown:"Не подтверждён",community:"Каталог сообщества"};
function isFreeListing(p){return p.type==="free";}
function creditAmount(p){return p.creditUsd||p.creditProgram?.usd||0;}
const pageSize=100;
let visibleLimit=pageSize;
let urlUpdateTimer;
const pages={catalog:"Каталог",saved:"Избранное",compare:"Сравнение",method:"Источники"};
let saved=new Set(),compared=new Set(),notes={},plans={},selectedTags=new Set(),pending=null;
const names=providers.map(p=>p.name);
try {
  const old=JSON.parse(localStorage.getItem("api-radar-saved")||"[]");
  if(Array.isArray(old))saved=new Set(old.filter(n=>names.includes(n)));
  const state=JSON.parse(localStorage.getItem("api-radar-workspace")||"{}");
  if(Array.isArray(state.compared))compared=new Set(state.compared.filter(n=>names.includes(n)).slice(0,3));
  if(state.notes&&typeof state.notes==="object")notes=state.notes;
  if(state.plans&&typeof state.plans==="object")plans=state.plans;
} catch {}
function persist(){
  try{
    localStorage.setItem("api-radar-saved",JSON.stringify([...saved]));
    localStorage.setItem("api-radar-workspace",JSON.stringify({compared:[...compared],notes,plans}));
  }catch{}
}
function el(tag,cls,text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
function button(text,fn,pressed){
  const b=el("button","",text);b.type="button";
  if(pressed!==undefined)b.setAttribute("aria-pressed",String(pressed));
  b.addEventListener("click",fn);return b;
}
function external(text,url){
  const a=el("a","",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;
}
function changed(){persist();render();}
for(const p of providers){
  const offer=documentedOffers[p.name];
  if(offer){
    const retired=new Set((typeof radarNews!=="undefined"?radarNews.entries:[]).filter(e=>e.kind==="retired"&&e.provider===p.name).map(e=>e.model));
    p.offer={...offer,rows:offer.rows.filter(row=>!retired.has(row[0]))};
  }
}
function logo(p){
  const box=el("span","provider-logo"),file=brandImageFor(p);
  if(!file){box.classList.add("fallback-logo");box.textContent=p.name[0];return box;}
  const img=el("img");img.src="assets/brands/"+file;img.alt="";img.width=24;img.height=24;
  img.addEventListener("error",()=>{box.replaceChildren();box.classList.add("fallback-logo");box.textContent=p.name[0];});
  box.append(img);return box;
}function entry(p,withNote=false){
  const n=el("article","entry");
  const top=el("div","entry-top"),id=el("div","provider-id");
  id.append(logo(p),el("span","type",p.type==="community"&&p.accessClaim==="free"?"Бесплатная квота по каталогу сообщества":p.type==="community"&&p.accessClaim==="trial"?"Пробный доступ по каталогу сообщества":p.source||p.region==="community"?"Сообщество · без сверки":p.scope==="coding-tool"?"Кодинг · по заявлению сайта":p.type==="unknown"?types[p.type]:types[p.type]+" · по документации"));
  const save=button(saved.has(p.name)?"★":"☆",()=>{
    if(saved.has(p.name))saved.delete(p.name);else saved.add(p.name);changed();
  },saved.has(p.name));
  save.classList.add("save-button");
  save.setAttribute("aria-label",saved.has(p.name)?"Убрать из избранного":"Сохранить в избранное");
  save.title=saved.has(p.name)?"Убрать из избранного":"Сохранить в избранное";
  top.append(id,save);
  n.append(top,el("h3","",p.name),el("p","summary",p.summary));
  const facts=el("div","facts");
  facts.append(el("span","fact-label","Лимит"),el("strong","",p.limit));
  n.append(facts);
  if(p.creditLabel||p.creditProgram)n.append(el("p","model-list",p.creditLabel||p.creditProgram.label));
  n.append(el("p","source-date",p.reviewed?"Документация: "+p.reviewed:"Условия не сверены"));
  if(p.offer)n.append(el("p","model-list","Условия по документации · "+p.offer.checked+(p.offer.rows.length?" · "+p.offer.rows.length+" моделей/маршрутов":"")));
  if(p.reportedTerms&&!p.reviewed)n.append(el("p","model-list","По стороннему каталогу · "+p.reportedTerms.slice(0,180)+(p.reportedTerms.length>180?"…":"")));
  if(p.models?.length)n.append(el("p","model-list","Заявленные модели: "+p.models.slice(0,3).join(" · ")+(p.models.length>3?" и ещё "+(p.models.length-3):"")));
  const tags=el("div","tags");p.tags.forEach(t=>tags.append(el("span","",t)));if(!p.tags.length)tags.append(el("span","","Возможности не указаны"));n.append(tags);
  if(withNote){
    const label=el("label","","Личная заметка"),input=el("textarea");
    input.value=typeof notes[p.name]==="string"?notes[p.name]:"";input.maxLength=2000;
    input.addEventListener("input",()=>{notes[p.name]=input.value;persist();});label.append(input);n.append(label);
  }
  const actions=el("div","entry-actions");
  const cmp=button(compared.has(p.name)?"В сравнении":"Сравнить",()=>{
    if(compared.has(p.name))compared.delete(p.name);else if(compared.size<3)compared.add(p.name);changed();
  },compared.has(p.name));
  cmp.disabled=compared.size>=3&&!compared.has(p.name);
  const visit=external("Сайт ↗",p.start);visit.className="provider-visit";
  actions.append(button("Подробнее →",()=>detail(p)),cmp,visit);n.append(actions);
  return n;
}
function detail(p){
  const n=$("#detail-content");
  const heading=el("h2","",p.name);heading.id="detail-title";
  n.replaceChildren(logo(p),el("div","kicker",types[p.type]),heading,el("p","",p.summary),
    el("strong","","Условия доступа"),el("p","",p.limit),el("strong","","Ограничения"),
    el("p","",p.caution),el("strong","","Пример"),el("p","",p.example),
    el("p","source-date",p.reviewed?"Сверено "+p.reviewed+" · "+p.evidence:"Источник сообщества · "+p.evidence),external("Читать источник ↗",p.docs),external("Страница начала работы ↗",p.start));
  if(p.creditProgram)n.append(el("strong","","Программа для стартапов"),el("p","",p.creditProgram.note),external("Условия программы ↗",p.creditProgram.source));
  if(p.offer){
    n.append(el("strong","","Сведения из документации"),el("p","",p.offer.note));
    for(const [model,kind,price] of p.offer.rows)n.append(el("p","offer-row",model+" · "+kind+" · "+price));
    n.append(external("Источник условий ↗",p.offer.source));
  }
  n.append(el("p","source-date","Генерация и личная квота не проверялись."));
  const form=el("form","quota-form");
  form.append(el("strong","","Мой расчёт квоты"),el("p","source-date","Введите собственный дневной лимит запросов."));
  const inputs={};
  for(const [key,label,value,min] of [["requests","Запросов в день",plans[p.name]?.requests??30,0],["quota","Лимит запросов в день",plans[p.name]?.quota??"",1]]){
    const l=el("label","",label),i=el("input");i.type="number";i.min=min;i.max=1000000000;i.step=1;i.required=true;i.value=value;
    inputs[key]=i;l.append(i);form.append(l);
  }
  const submit=el("button","","Рассчитать");submit.type="submit";
  const result=el("p","source-date");result.setAttribute("role","status");form.append(submit,result);
  form.addEventListener("submit",e=>{
    e.preventDefault();const requests=Number(inputs.requests.value),quota=Number(inputs.quota.value);
    if(!Number.isSafeInteger(requests)||!Number.isSafeInteger(quota)||requests<0||quota<1)return;
    plans[p.name]={requests,quota,tokens:plans[p.name]?.tokens??1000};persist();
    result.textContent=new Intl.NumberFormat("ru-RU",{maximumFractionDigits:1}).format(requests/quota*100)+"% квоты · "+(requests>quota?"Лимит превышен":"Остаток "+(quota-requests));
  });
  if(p.models?.length)n.append(el("strong","","Модели по каталогу "+p.modelsSource),el("p","model-list",p.models.join(" · ")));
  if(p.reportedTerms)n.append(el("strong","","Условия по стороннему каталогу"),el("p","model-list",p.reportedTerms),el("p","source-date",(p.termsSource||p.source)+" · требуется сверка с провайдером"));
  if(p.termsSourceUrl)n.append(external("Источник сторонних условий ↗",p.termsSourceUrl));
  n.append(form);$("#detail").showModal();
}
function comparison(){
  const target=$("#comparison"),list=providers.filter(p=>compared.has(p.name));
  if(!list.length){target.replaceChildren(el("p","empty","Добавьте до трёх сервисов из каталога."));return;}
  const wrap=el("div","table-wrap"),table=el("table"),thead=el("thead"),head=el("tr");
  head.append(el("th","","Параметр"));list.forEach(p=>head.append(el("th","",p.name)));thead.append(head);table.append(thead);
  const body=el("tbody");
  for(const [label,get] of [["Доступ",p=>types[p.type]],["Лимит",p=>p.limit],["Возможности",p=>p.tags.join(", ")],["Ограничения",p=>p.caution]]){
    const row=el("tr"),th=el("th","",label);th.scope="row";row.append(th);
    list.forEach(p=>row.append(el("td","",get(p))));body.append(row);
  }
  const row=el("tr");row.append(el("th","","Действия"));
  list.forEach(p=>{const cell=el("td");cell.append(button("Убрать",()=>{compared.delete(p.name);changed();}));row.append(cell);});
  body.append(row);table.append(body);wrap.append(table);target.replaceChildren(wrap);
}
function render(){
  const q=$("#search").value.trim().toLocaleLowerCase("ru"),access=$("#access").value;
  document.querySelectorAll("[data-access]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.access===access)));
  document.querySelectorAll("[data-task]").forEach(b=>{
    const tag=b.dataset.task;
    b.setAttribute("aria-pressed",String(tag?selectedTags.size===1&&selectedTags.has(tag):selectedTags.size===0));
  });
  const region=$("#region").value;
  $("#free-explanation").hidden=!["free","reported-free"].includes(access);
  $("#free-explanation").textContent=access==="reported-free"
    ?"Эти квоты указаны сторонними каталогами. Проверьте условия у провайдера."
    :"Бесплатные квоты по документации. Условия зависят от модели и аккаунта.";
  const activeFilters=Number(region!=="all")+Number(access!=="all")+selectedTags.size;
  $("#filter-active").textContent=activeFilters?String(activeFilters):"";
  const matches=providers.filter(p=>(region==="all"||p.region===region)&&(access==="all"||(access==="free"?isFreeListing(p):access==="credits20"?creditAmount(p)>=20:access==="coding"?p.tags.includes("Код"):access==="reported-free"?p.type==="community"&&p.accessClaim==="free":access==="trial"?p.type==="trial"||(p.type==="community"&&p.accessClaim==="trial"):p.type===access)||(access==="documented"&&!!p.offer))&&[...selectedTags].every(t=>p.tags.includes(t)))
    .map(p=>({p,score:catalogSearchScore(p,q)})).filter(x=>x.score>=0);
  if($("#sort").value==="name")matches.sort((a,b)=>a.p.name.localeCompare(b.p.name));
  else matches.sort((a,b)=>b.score-a.score||Number(a.p.region==="community")-Number(b.p.region==="community")||
    Number(!!(b.p.reportedTerms||b.p.models?.length))-Number(!!(a.p.reportedTerms||a.p.models?.length)));
  const list=matches.map(x=>x.p);
  $("#count").textContent="Найдено "+list.length+" из "+providers.length;
  $("#cards").replaceChildren(...list.slice(0,visibleLimit).map(p=>entry(p)));
  $("#more").hidden=list.length<=visibleLimit;
  $("#empty").hidden=!!list.length;
  $("#saved-count").textContent=saved.size;$("#compare-count").textContent=compared.size;
  const favorites=providers.filter(p=>saved.has(p.name));
  $("#saved-list").replaceChildren(...favorites.map(p=>entry(p,true)));
  $("#saved-empty").hidden=!!favorites.length;comparison();
  if(typeof window.history?.replaceState==="function"){
    const params=new URLSearchParams();
    for(const [key,value,defaultValue] of [["q",q,""],["region",region,"all"],["access",access,"all"],["sort",$("#sort").value,"default"]]){
      if(value!==defaultValue)params.set(key,value);
    }
    if(selectedTags.size)params.set("tags",[...selectedTags].join(","));
    const suffix=params.toString();
    clearTimeout(urlUpdateTimer);
    urlUpdateTimer=setTimeout(()=>window.history.replaceState(null,"",location.pathname+(suffix?"?"+suffix:"")+location.hash),250);
  }
}
function navigate(){
  const hash=location.hash.slice(1),page=Object.hasOwn(pages,hash)?hash:"catalog";
  document.querySelectorAll(".page").forEach(n=>n.hidden=n.id!=="page-"+page);
  document.querySelectorAll("[data-page]").forEach(n=>{
    if(n.dataset.page===page)n.setAttribute("aria-current","page");else n.removeAttribute("aria-current");
  });
}
for(const tag of ["Текст","Код","Изображения","Аудио","Эмбеддинги"]){
  const label=el("label","check"),input=el("input");input.type="checkbox";input.value=tag;
  input.addEventListener("change",()=>{if(input.checked)selectedTags.add(tag);else selectedTags.delete(tag);render();});
  label.append(input,el("span","",tag));$("#tag-filters").append(label);
}
document.querySelectorAll("[data-task]").forEach(b=>b.addEventListener("click",()=>{
  const tag=b.dataset.task;
  selectedTags.clear();if(tag)selectedTags.add(tag);
  document.querySelectorAll("#tag-filters input").forEach(n=>n.checked=selectedTags.has(n.value));
  $("#search").value="";$("#region").value="all";$("#access").value="free";
  visibleLimit=pageSize;render();
}));
$("#search").addEventListener("input",()=>{visibleLimit=pageSize;render();});
for(const id of ["#region","#access","#sort"])$(id).addEventListener("change",()=>{visibleLimit=pageSize;render();});
document.querySelectorAll("[data-access]").forEach(b=>b.addEventListener("click",()=>{
  $("#access").value=b.dataset.access;visibleLimit=pageSize;render();
}));
$("#reset").addEventListener("click",()=>{
  $("#search").value="";$("#region").value="all";$("#access").value="all";$("#sort").value="default";selectedTags.clear();
  document.querySelectorAll("#tag-filters input").forEach(n=>n.checked=false);render();
});
$("#close-detail").addEventListener("click",()=>$("#detail").close());
$("#source-list").replaceChildren(...providers.filter(p=>p.region!=="community").map(p=>{
  const n=el("article","source-row");n.append(el("strong","",p.name),el("span","",p.evidence),el("span","source-date",p.reviewed),external("Источник ↗",p.docs));return n;
}));
$("#export").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({version:2,saved:[...saved],compared:[...compared],notes,plans},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="api-radar-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$("#import").addEventListener("click",()=>{$("#file").value="";$("#file").click();});
$("#file").addEventListener("change",async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
    if(file.size>1000000)throw new Error("Файл слишком большой.");
    pending=parseWorkspaceBackup(await file.text(),names);
    $("#restore-summary").textContent="Избранное "+pending.saved.length+" · Сравнение "+pending.compared.length+" · Заметки "+Object.keys(pending.notes).length;
    $("#restore").showModal();
  }catch(error){pending=null;$("#backup-error").textContent=error.message;}
});
$("#restore-confirm").addEventListener("click",()=>{
  if(!pending)return;
  saved=new Set(pending.saved);compared=new Set(pending.compared);notes=pending.notes;plans=pending.plans;
  pending=null;$("#restore").close();changed();
});
$("#restore-cancel").addEventListener("click",()=>{$("#restore").close();pending=null;});
window.addEventListener("hashchange",navigate);
if(typeof window.location?.search==="string"){
  const params=new URLSearchParams(window.location.search);
  $("#search").value=(params.get("q")||"").slice(0,200);
  for(const [id,allowed] of [["region",["all","china","global","community"]],["access",["all","documented","free","credits20","coding","reported-free","trial","unknown","community"]],["sort",["default","name"]]]){
    if(allowed.includes(params.get(id)))$("#"+id).value=params.get(id);
  }
  const tags=new Set((params.get("tags")||"").split(","));
  document.querySelectorAll("#tag-filters input").forEach(n=>{
    if(tags.has(n.value)){n.checked=true;selectedTags.add(n.value);}
  });
}
document.addEventListener?.("keydown",e=>{
  if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.("input,textarea,select,[contenteditable],dialog"))return;
  if(!$("#page-catalog").hidden){e.preventDefault();$("#search").focus();}
});
navigate();render();


function updateWebSearch(){
  const query=$("#search").value.trim();
  const terms=(query?query+" ":"")+"free LLM API credits coding";
  $("#web-search").href="https://www.bing.com/search?q="+encodeURIComponent(terms);
}
$("#search").addEventListener("input",updateWebSearch);
$("#reset").addEventListener("click",updateWebSearch);
updateWebSearch();


$("#show-all").addEventListener("click",()=>{$("#region").value="all";$("#access").value="all";$("#search").value="";selectedTags.clear();document.querySelectorAll("#tag-filters input").forEach(n=>n.checked=false);visibleLimit=pageSize;render();updateWebSearch();});
$("#more").addEventListener("click",()=>{visibleLimit+=pageSize;render();});
const communityInfo=$("#community-info");
communityInfo.append(el("strong","","Каталоги сообщества"),
  el("p","","Синхронизация "+new Date(communityCatalog.updatedAt).toLocaleString("ru-RU")+". Записи не подтверждают бесплатность или работоспособность."));
for(const source of communityCatalog.sources){
  const row=el("div","source-status");
  row.append(external(source.name+" ↗",source.url));
  const date=source.checkedAt?new Date(source.checkedAt).toLocaleString("ru-RU"):"нет данных";
  row.append(el("span","source-date",source.state==="stale"?"Сохранён предыдущий снимок · "+date:source.state==="unavailable"?"Источник недоступен":("Последнее чтение · "+date)));
  communityInfo.append(row);
}
if(communityCatalog.discovery){
  const d=communityCatalog.discovery;
  communityInfo.append(el("p","source-date",d.lastSuccess?"Поиск новых каталогов GitHub · "+new Date(d.lastSuccess).toLocaleString("ru-RU"):"Поиск новых каталогов пока не завершён успешно."));
}


$("#stat-total").textContent=providers.length;
$("#stat-free").textContent=providers.filter(p=>p.type==="free").length;
$("#stat-sources").textContent=communityCatalog.sources.length;

$("#snapshot-date").textContent=new Date(communityCatalog.updatedAt).toLocaleString("ru-RU",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"})+" UTC";

document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>{
  $("#search").value=b.dataset.query;$("#region").value="all";$("#access").value="all";selectedTags.clear();
  document.querySelectorAll("#tag-filters input").forEach(n=>n.checked=false);
  visibleLimit=pageSize;render();updateWebSearch();
}));
