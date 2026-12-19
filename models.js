function collectModelOffers(providers,offers){
  return providers.flatMap(p=>(offers[p.name]?.rows||[]).map(([id,kind,terms])=>({
    id,kind,terms,provider:p.name,access:p.type,source:offers[p.name].source,
    checked:offers[p.name].checked,note:offers[p.name].note,website:p.start
  })));
}
function collectModelReports(providers,documented){
  const known=new Set(documented.map(r=>r.provider+"|"+r.id));
  return providers.flatMap(p=>(p.models||[]).filter(id=>!known.has(p.name+"|"+id)).map(id=>({
    id,kind:"Не указано",terms:"Цена и бесплатная квота не подтверждены.",
    provider:p.name,access:"community",source:p.modelsSourceUrl||p.docs,
    checked:null,note:"Модель упомянута в стороннем каталоге. Проверьте условия у провайдера.",website:p.start
  })));
}
function filterModelOffers(rows,query,access,kind){
  if(typeof catalogSearchScore==="function"){
    return rows.filter(r=>(access==="all"||r.access===access)&&(kind==="all"||r.kind===kind))
      .map(r=>({r,score:catalogSearchScore(modelSearchRecord(r),query)}))
      .filter(x=>x.score>=0).sort((a,b)=>b.score-a.score).map(x=>x.r);
  }
  const words=query.toLocaleLowerCase("ru").trim().split(/\s+/).filter(Boolean);
  return rows.filter(r=>(access==="all"||r.access===access)&&(kind==="all"||r.kind===kind)&&
    words.every(w=>[r.id,r.kind,r.provider,r.terms].join(" ").toLocaleLowerCase("ru").includes(w)));
}
const modelSearchRecords=new WeakMap();
function modelSearchRecord(r){
  if(!modelSearchRecords.has(r))modelSearchRecords.set(r,{
    name:r.id,models:[r.id],aliases:[r.provider],tags:[r.kind],type:r.access,
    summary:[r.provider,r.kind,r.terms,r.note].join(" ")
  });
  return modelSearchRecords.get(r);
}
if(typeof document!=="undefined"){
  const retired=new Set((typeof radarNews!=="undefined"?radarNews.entries:[]).filter(e=>e.kind==="retired").map(e=>e.provider+"|"+e.model));
  const merged=mergeCatalogProviders(providers,communityCatalog.sites);
  const documented=collectModelOffers(merged,documentedOffers).filter(r=>!retired.has(r.provider+"|"+r.id));
  const rows=[...documented,...collectModelReports(merged,documented).filter(r=>!retired.has(r.provider+"|"+r.id))];
  const find=id=>document.getElementById(id);
  const make=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=value;return n;};
  const query=find("model-query"),access=find("model-access"),kind=find("model-kind");
  for(const label of [...new Set(rows.map(r=>r.kind))].sort()){
    const option=make("option","",label);option.value=label;kind.append(option);
  }
  const params=new URLSearchParams(location.search);
  query.value=params.get("q")||"";
  if(["free","trial","community"].includes(params.get("access")))access.value=params.get("access");
  if([...kind.options].some(o=>o.value===params.get("kind")))kind.value=params.get("kind");
  function renderModels(){
    const found=filterModelOffers(rows,query.value,access.value,kind.value);
    find("model-count").textContent="Найдено "+found.length+" из "+rows.length+" предложений";
    const cards=found.map(r=>{
      const card=make("article","entry model-card");
      card.append(make("span","type",r.access==="community"?"По стороннему каталогу":r.access==="trial"?"Пробная квота":"Бесплатный уровень"),
        make("h3","",r.id),make("p","summary",r.provider+" · "+r.kind),
        make("p","offer-row",r.terms),make("p","source-date",r.checked?"Документация · "+r.checked:"Условия не сверены"),
        make("p","filter-note",r.note));
      const link=make("a","","Источник условий ↗");link.href=r.source;link.target="_blank";link.rel="noopener noreferrer";card.append(link);
      const copy=make("button","","Копировать название");copy.addEventListener("click",async()=>{
        try{await navigator.clipboard.writeText(r.id);copy.textContent="Скопировано";}catch{copy.textContent="ID: "+r.id;}
      });card.append(copy);return card;
    });
    if(!cards.length)cards.push(make("p","empty","По этим условиям ничего не найдено."));
    find("model-results").replaceChildren(...cards);
    const next=new URLSearchParams();
    if(query.value.trim())next.set("q",query.value.trim());
    if(access.value!=="all")next.set("access",access.value);
    if(kind.value!=="all")next.set("kind",kind.value);
    history.replaceState(null,"",location.pathname+(next.size?"?"+next:""));
  }
  query.addEventListener("input",renderModels);access.addEventListener("change",renderModels);kind.addEventListener("change",renderModels);renderModels();
}
