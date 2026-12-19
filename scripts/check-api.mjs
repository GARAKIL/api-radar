import vm from "node:vm";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {loadCatalog} from "./catalog-api.mjs";
const catalog=await loadCatalog();
assert.ok(catalog.count>=10);
assert.equal(new Set(catalog.providers.map(p=>p.name.trim().toLowerCase())).size,catalog.count);
assert.equal(catalog.count,catalog.providers.length);
assert.equal(new Set(catalog.providers.map(p=>p.id)).size,catalog.count);
for(const p of catalog.providers){
  assert.match(p.id,/^[a-f0-9]{16}$/);
  assert.equal(p.generationVerified,false);
  assert.equal(new URL(p.website).protocol,"https:");
}
assert.ok(catalog.providers.some(p=>p.offer?.rows?.length));
assert.equal(catalog.providers.find(p=>p.name==="OpenMinds 公益站")?.scope,"coding-tool");
const creditListings=catalog.providers.filter(p=>(p.creditUsd||p.creditProgram?.usd||0)>=20);
assert.ok(creditListings.length>=5);
assert.ok(creditListings.every(p=>p.documentation&&p.evidence.reviewedAt));
console.log("Public catalog API checks passed.");

const modelScript=await readFile(new URL("../models.js",import.meta.url),"utf8");
const helpers=vm.runInNewContext(modelScript+";({collectModelOffers,filterModelOffers})");
const rows=helpers.collectModelOffers([{name:"Example",type:"free",start:"https://example.com"}],{
  Example:{rows:[["model-a","Текст","Бесплатно"],["model-b","Аудио","Бесплатно"]],source:"https://example.com/docs",checked:"2026-12-19"}
});
assert.equal(rows.length,2);
assert.equal(helpers.filterModelOffers(rows,"example model-a","free","Текст").length,1);
assert.equal(helpers.filterModelOffers(rows,"","trial","all").length,0);
const reports=vm.runInNewContext(modelScript+";collectModelReports");
assert.equal(reports([{name:"Example",models:["model-a","model-c"],docs:"https://example.com/docs"}],rows).length,1);

const quotaScript=await readFile(new URL("../quotas.js",import.meta.url),"utf8");
const filter=vm.runInNewContext(quotaScript+";filterQuotas");
assert.ok(catalog.quotas.length>=5);
assert.ok(filter(catalog.quotas,{unit:"tokens",min:"1000000"}).every(q=>q.amount>=1000000));
assert.ok(!catalog.quotas.some(q=>q.provider==="OpenMinds 公益站"));
assert.ok(catalog.providers.every(p=>["free","trial"].includes(p.type)?!!p.evidence.reviewedAt:
  p.type==="community"&&["free","trial"].includes(p.communityAccessClaim)&&!!p.reportedTermsSourceUrl));
