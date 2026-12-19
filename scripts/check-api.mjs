import assert from "node:assert/strict";
import {loadCatalog} from "./catalog-api.mjs";
const catalog=await loadCatalog();
assert.ok(catalog.count>=10);
assert.equal(catalog.count,catalog.providers.length);
assert.equal(new Set(catalog.providers.map(p=>p.id)).size,catalog.count);
for(const p of catalog.providers){
  assert.match(p.id,/^[a-f0-9]{16}$/);
  assert.equal(p.generationVerified,false);
  assert.equal(new URL(p.website).protocol,"https:");
}
assert.ok(catalog.providers.some(p=>p.offer?.rows?.length));
console.log("Public catalog API checks passed.");
