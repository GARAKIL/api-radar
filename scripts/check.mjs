import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const read=name=>readFile(new URL("../"+name,import.meta.url),"utf8");
const [data,workspace,app,html,css]=await Promise.all(["providers.js","workspace.js","app.js","index.html","styles.css"].map(read));
const community=await read("community.js");
const imported=vm.runInNewContext(community+";communityCatalog");
assert.ok(imported.sites.length>=10);
const brands=await read("brand-assets.js"),offers=await read("offers.js"),search=await read("search.js"),merge=await read("merge-catalog.js");
const providers=vm.runInNewContext(data+";providers");
assert.equal(new Set(providers.map(p=>p.name)).size,providers.length);
for(const p of providers){
  assert.ok(["free","trial","unknown"].includes(p.type));
  assert.equal(new URL(p.docs).protocol,"https:");
  assert.equal(new URL(p.start).protocol,"https:");
  for(const field of ["limit","caution","evidence"])assert.ok(p[field]);
  if(p.type!=="unknown")assert.ok(p.reviewed);
}
assert.ok(html.includes("providers.js")&&html.includes("workspace.js"));
assert.ok(css.includes("@media(max-width:680px)"));
class Node{
  constructor(){this.children=[];this.events={};this.attrs={};this.value="";this.classList={add(){}};}
  append(...n){this.children.push(...n);}
  replaceChildren(...n){this.children=n;}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  addEventListener(k,f){(this.events[k]??=[]).push(f);}
  fire(k){for(const f of this.events[k]||[])f({preventDefault(){}});}
  showModal(){}close(){}click(){this.fire("click");}
}
const nodes=new Map(),get=s=>{if(!nodes.has(s))nodes.set(s,new Node());return nodes.get(s);};
get("#region").value="all";get("#access").value="all";get("#sort").value="default";
const storage=new Map();
const document={querySelector:get,querySelectorAll:()=>[],createElement:()=>new Node()};
const context={URL,document,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{hash:"#catalog"},window:{addEventListener(){},radarTheme:{get:()=>"system",set(){}}},Intl};
vm.runInNewContext(data,context);vm.runInNewContext(brands,context);vm.runInNewContext(offers,context);vm.runInNewContext(community,context);vm.runInNewContext(merge,context);vm.runInNewContext(search,context);vm.runInNewContext(workspace,context);vm.runInNewContext(app,context);
assert.equal(get("#cards").children.length,Math.min(100,vm.runInNewContext(merge+";mergeCatalogProviders",{URL})(providers,imported.sites).length));
get("#access").value="trial";get("#access").fire("change");
assert.ok(get("#cards").children.length>=1);
get("#access").value="free";get("#access").fire("change");
const card=get("#cards").children[0];
const save=card.children.at(-1).children[2];save.fire("click");
assert.equal(get("#saved-list").children.length,1);
const actions=get("#cards").children[0].children.at(-1);actions.children[1].fire("click");
assert.equal(get("#compare-count").textContent,1);
const parse=vm.runInNewContext(workspace+";parseWorkspaceBackup");
const backup=parse(JSON.stringify({saved:[providers[0].name,"unknown"],compared:[],notes:{}}),providers.map(p=>p.name));
assert.equal(backup.saved.length,1);
assert.throws(()=>parse("{",[]));
console.log("Catalog, evidence fields, filters, saved, comparison and backup checks passed.");

const allButton=get("#show-all");
allButton.fire("click");
assert.equal(get("#region").value,"all");
assert.equal(get("#access").value,"all");
get("#search").value="DeepSeek";get("#search").fire("input");
assert.ok(get("#cards").children.length>0);

const score=vm.runInNewContext(search+";catalogSearchScore");
assert.ok(score({name:"DeepSeek",tags:[]},"дипсик")>0);
assert.ok(score({name:"SiliconFlow",tags:[]},"silconflow")>0);
assert.ok(score({name:"Google Gemini",tags:[],models:["gemini-3.5-flash-lite"]},"gemini flash")>0);
assert.equal(score({name:"DeepSeek",tags:[]},"unrelatedxyz"),-1);
assert.ok(score({name:"Example",tags:[],termsSource:"Manifest Free LLM APIs"},"Manifest")>0);
