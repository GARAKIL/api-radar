/* Local workspace backup helpers */
function parseWorkspaceBackup(text, names) {
  if (text.length > 1000000) throw new Error("Файл слишком большой.");
  let data;
  try { data=JSON.parse(text); } catch { throw new Error("Некорректный JSON."); }
  if (!data || typeof data!=="object" || !Array.isArray(data.saved) || !Array.isArray(data.compared))
    throw new Error("Файл не похож на резервную копию API Радар.");
  const known=new Set(names);
  const clean=list=>[...new Set(list.map(x=>typeof x==="string"?x:x?.name).filter(n=>known.has(n)))];
  const notes={};
  if (data.notes && typeof data.notes==="object")
    for(const name of known) if(typeof data.notes[name]==="string") notes[name]=data.notes[name].slice(0,2000);
  const plans={};
  if(data.plans && typeof data.plans==="object")
    for(const name of known) {
      const p=data.plans[name];
      if(p && ["requests","quota","tokens"].every(k=>Number.isSafeInteger(p[k]) && p[k]>=0 && p[k]<=1000000000) && p.quota>0)
        plans[name]={requests:p.requests,quota:p.quota,tokens:p.tokens};
    }
  return {saved:clean(data.saved),compared:clean(data.compared).slice(0,3),notes,plans};
}
