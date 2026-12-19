const byId=id=>document.getElementById(id);
function renderNews(){
 const q=byId("news-query").value.toLowerCase().trim(),kind=byId("news-kind").value;
 const rows=radarNews.entries.filter(e=>(kind==="all"||e.kind===kind)&&e.model.toLowerCase().includes(q));
 byId("news-count").textContent="Найдено "+rows.length;
 const cards=rows.map(e=>{
  const card=document.createElement("article");card.className="entry model-card";
  const add=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;card.append(n);};
  add("span","type",e.kind==="retired"?"Прекращение поддержки":"Упоминание Free");
  add("h3","",e.model);add("p","source-date",e.provider+" · "+e.date);
  const a=document.createElement("a");a.href=e.source;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Официальный источник ↗";card.append(a);return card;
 });
 byId("news-list").replaceChildren(...cards);
}
byId("news-date").textContent="Сверка документации · "+new Date(radarNews.checkedAt).toLocaleString("ru-RU");
byId("news-query").addEventListener("input",renderNews);byId("news-kind").addEventListener("change",renderNews);renderNews();
function renderCatalogChanges(){
 const target=byId("catalog-changes"),changes=communityCatalog.changes||[];
 if(!changes.length){const p=document.createElement("p");p.textContent="Изменений с начала наблюдения пока нет.";target.append(p);return;}
 for(const change of changes){
  const details=document.createElement("details");details.className="history-entry";
  const summary=document.createElement("summary");
  summary.textContent=new Date(change.at).toLocaleString("ru-RU")+" · добавлено "+change.added.length+" · удалено "+change.removed.length;
  details.append(summary);
  for(const [label,items] of [["Добавлено в каталог",change.added],["Удалено из каталога",change.removed]]){
   if(!items.length)continue;
   const title=document.createElement("strong");title.textContent=label;details.append(title);
   const list=document.createElement("ul");
   for(const item of items){
    const li=document.createElement("li"),a=document.createElement("a");
    a.href=item.start;a.target="_blank";a.rel="noopener noreferrer";a.textContent=item.name;
    li.append(a,document.createTextNode(" · "+(item.source||"каталог")));list.append(li);
   }
   details.append(list);
  }
  target.append(details);
 }
}
renderCatalogChanges();

if(typeof offerFeedData!=="undefined"){
  const list=byId("offer-feed-list"),sources=byId("offer-feed-sources");
  for(const item of offerFeedData.entries){
    const row=document.createElement("article"),link=document.createElement("a"),meta=document.createElement("p");
    row.className="history-entry";link.href=item.url;link.target="_blank";link.rel="noopener noreferrer";
    link.textContent=item.title;meta.className="source-date";
    meta.textContent=item.source+" · "+new Date(item.date).toLocaleDateString("ru-RU");
    row.append(link,meta);list.append(row);
  }
  if(!offerFeedData.entries.length){
    const empty=document.createElement("p");empty.textContent="В последних публикациях подходящих анонсов не найдено.";list.append(empty);
  }
  for(const source of offerFeedData.sources){
    const row=document.createElement("div"),link=document.createElement("a");
    row.className="source-status";link.href=source.url;link.textContent=source.source+" · RSS";
    row.append(link,document.createTextNode(source.state==="current"?"Прочитано "+new Date(source.checkedAt).toLocaleString("ru-RU"):"Источник временно недоступен"));sources.append(row);
  }
}
