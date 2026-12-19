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
