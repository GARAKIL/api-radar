import {readFile,access} from "node:fs/promises";
import assert from "node:assert/strict";
const root=new URL("../dist/",import.meta.url);
const pages=["index.html","models.html","quotas.html","news.html","api.html"];
for(const page of pages){
 const url=new URL(page,root),html=await readFile(url,"utf8");
 assert.ok(/<h1[ >]/i.test(html),page+" lacks a heading");
 for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const ref=match[1];
  if(/^(?:https?:|mailto:|#|data:)/i.test(ref))continue;
  const target=new URL(ref,url);target.search="";target.hash="";
  if(target.pathname.endsWith("/"))target.pathname+="index.html";
  await access(target).catch(()=>{throw new Error(page+" references missing "+ref);});
 }
}
for(const file of ["index","catalog","models","quotas","news","offers","openapi"]){
 const json=JSON.parse(await readFile(new URL("api/v1/"+file+".json",root),"utf8"));
 assert.ok(json&&typeof json==="object");
}
console.log("Release pages, local links and JSON resources passed.");
