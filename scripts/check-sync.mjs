import assert from "node:assert/strict";
import {mergeSources,sourceResult,catalogChanges} from "./catalog-state.mjs";
import {parseManifest,parseFreeLLMCatalog,parseProviderReference} from "./sync-catalog.mjs";
import {parseOfferFeed} from "./sync-offer-feeds.mjs";

const source={name:"Example",url:"https://example.org/data.json",page:"https://example.org/"};
const feed={name:"Example",hosts:["example.org"]};
const rss="<rss><item><title>AI free credits</title><link>https://example.org/offer</link><pubDate>Mon, 01 Dec 2025 12:00:00 GMT</pubDate></item></rss>";
assert.equal(parseOfferFeed(rss,feed).length,1);
assert.equal(parseOfferFeed(rss,{...feed,hosts:["other.example"]}).length,0);
const tiers=parseProviderReference(JSON.stringify({providers:[
  {name:"Renewable",docs_url:"https://a.example/docs",free_type:"renewing-quota",category:"ongoing"},
  {name:"Trial",docs_url:"https://b.example/docs",free_type:"trial-credit",category:"trial"},
  {name:"Paid",docs_url:"https://c.example/docs",category:"paid"}
]}),source);
assert.deepEqual(tiers.map(p=>p.accessClaim),["free","trial",undefined]);
const a={name:"A",start:"https://a.example/",source:"Example"};
const b={name:"B",start:"https://b.example/",source:"Example"};
const date="2026-01-01T00:00:00Z";
const current=sourceResult(source,null,[a],date);
assert.equal(current.state,"current");
const stale=sourceResult(source,current,null,"later",new Error("unavailable"));
assert.equal(stale.state,"stale");
assert.equal(stale.checkedAt,date);
assert.deepEqual(stale.sites,[a]);
assert.equal(sourceResult(source,null,[],date).state,"unavailable");
const large={...current,sites:Array.from({length:30},(_,i)=>({...a,start:"https://a"+i+".example/"}))};
assert.equal(sourceResult(source,large,[a],date).state,"stale");
assert.equal(mergeSources([{sites:[a]},{sites:[{...a,start:"https://www.a.example/",models:["m"]},b]}]).length,2);
assert.deepEqual(catalogChanges([a],[a,b],date)[0].added.map(s=>s.name),["B"]);
assert.deepEqual(catalogChanges([a,b],[a],date)[0].removed.map(s=>s.name),["B"]);
assert.deepEqual(catalogChanges([],[a],date),[]);
assert.equal(parseManifest(JSON.stringify({providers:[{name:"A",baseUrl:"https://a.example/v1",url:"https://a.example/keys",models:[{id:"m"}],description:"Trial"}]}),source)[0].models[0],"m");
assert.equal(parseFreeLLMCatalog(JSON.stringify({providers:[{provider:"A",base_url:"https://a.example/v1",api_key_url:"https://a.example/keys"}]}),source)[0].start,"https://a.example/keys");
assert.throws(()=>parseManifest("{}"));
assert.throws(()=>parseFreeLLMCatalog("{}"));
console.log("Catalog recovery, changes and source parsing checks passed.");
