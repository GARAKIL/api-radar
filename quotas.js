function filterQuotas(rows,{query="",kind="all",unit="all",period="all",min=""}={}){
  const q=query.toLocaleLowerCase("ru").trim();
  return rows.filter(r=>(kind==="all"||r.kind===kind)&&(unit==="all"||r.unit===unit)&&
    (period==="all"||r.period===period)&&[r.provider,r.scope,r.note].join(" ").toLocaleLowerCase("ru").includes(q)&&
    (min===""||unit==="all"||(r.amount!==null&&r.amount>=Number(min))));
}
if(typeof document!=="undefined"){
 const get=id=>document.getElementById(id);
 const units={tokens:"токенов",requests:"запросов",neurons:"Neurons",points:"баллов",usd:"$"};
 const periods={day:"в сутки",year:"на год","30days":"на 30 дней","90days":"на 90 дней",unknown:"период уточняется"};
 const kinds={recurring:"Регулярная квота",trial:"Пробный пакет",earned:"Баллы за активность"};
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 function render(){
  const unit=get("quota-unit").value,minimum=get("quota-min");minimum.disabled=unit==="all";
  const rows=filterQuotas(quotaOffers.filter(r=>Number.isFinite(r.amount)),{query:get("quota-query").value,kind:get("quota-kind").value,unit,period:get("quota-period").value,min:unit==="all"?"":minimum.value});
  get("quota-count").textContent="Найдено "+rows.length+" предложений";
  const cards=rows.map(r=>{
    const card=make("article","entry model-card");
    card.append(make("span","type",kinds[r.kind]),make("h3","",r.provider),
      make("strong","quota-value",r.amount===null?"Объём не указан":r.amount.toLocaleString("ru-RU")+" "+units[r.unit]),
      make("p","source-date",periods[r.period]+" · "+r.scope),make("p","summary",r.note));
    const link=make("a","","Официальные условия ↗");link.href=r.source;link.target="_blank";link.rel="noopener noreferrer";card.append(link);return card;
  });
  if(!cards.length)cards.push(make("p","empty","Предложений по этим фильтрам нет."));
  get("quota-results").replaceChildren(...cards);
 }
 for(const id of ["quota-query","quota-kind","quota-unit","quota-period","quota-min"])get(id).addEventListener("input",render);
 render();
}
