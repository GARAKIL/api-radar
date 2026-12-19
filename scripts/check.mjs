import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const homepage = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const seeds = JSON.parse(await readFile(new URL("../data/seeds.json", import.meta.url), "utf8"));
const live = JSON.parse(await readFile(new URL("../data/live.json", import.meta.url), "utf8"));

assert.equal(seeds.length, 4, "the four example sites are included");
assert.equal(new Set(seeds.map((site) => new URL(site.homepage).hostname)).size, 4);
assert.equal(new Set(live.sites.map((site) => site.domain)).size, live.sites.length, "catalog domains are unique");
assert.ok(live.sites.some((site) => site.domain === "rubk.ai"), "the Rubk example is present");
assert.ok(live.sites.some((site) => site.api.state === "models" && site.api.modelCount > 0), "at least one public model endpoint was actually observed");
assert.ok(live.sites.some((site) => site.domain === "a6api.cc" && site.api.state === "auth"), "the observed A6API endpoint requires a key");
assert.ok(live.sites.some((site) => site.domain === "xingchiapi.com" && site.api.state === "auth"), "the observed Xingchi endpoint requires a key");
assert.ok(homepage.includes("styles.css") && homepage.includes("app.js"), "the static page loads its assets");
assert.ok(app.includes("data/live.json") && app.includes("matchesStatus"), "search and status filters are wired to the data");
assert.ok(css.includes("@media(max-width:580px)"), "the catalog includes mobile styling");
assert.ok(homepage.includes("Предложить площадку"), "visitors can submit a new API through GitHub Issues");

console.log(`OK: ${seeds.length} seeded stations, ${live.sites.length} unique records, static page and mobile styles.`);
