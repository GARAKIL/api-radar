import { readFile, writeFile } from "node:fs/promises";
import { lookup } from "node:dns/promises";
import { request } from "node:https";

const catalogUrl = "https://raw.githubusercontent.com/wynx1123/ai-welfare-hub/main/data/sites.json";
const catalogSource = "https://github.com/wynx1123/ai-welfare-hub";
const outputPath = new URL("../data/live.json", import.meta.url);
const timeoutMs = 9_000;
const maxSites = 55;

function publicAddress(address) {
  if (address.family === 4) {
    const parts = address.address.split(".").map(Number);
    const [first, second, third] = parts;
    if (first === 0 || first === 10 || first === 127 || first >= 224) return false;
    if (first === 100 && second >= 64 && second <= 127) return false;
    if (first === 169 && second === 254) return false;
    if (first === 172 && second >= 16 && second <= 31) return false;
    if (first === 192 && second === 168) return false;
    if (first === 192 && second === 0 && (third === 0 || third === 2)) return false;
    if (first === 192 && second === 88 && third === 99) return false;
    if (first === 198 && (second === 18 || second === 19)) return false;
    if (first === 198 && second === 51 && address.address.split(".")[3] === "100") return false;
    if (first === 203 && second === 0 && third === 113) return false;
    return true;
  }

  const normalized = address.address.toLowerCase();
  return /^[23]/.test(normalized)
    && !normalized.startsWith("2002:")
    && !normalized.startsWith("3fff:")
    && !normalized.startsWith("2001:db8:")
    && !normalized.startsWith("2001:10:")
    && !normalized.startsWith("2001:20:");
}

async function publicAddresses(hostname) {
  const addresses = await lookup(hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some((address) => !publicAddress(address))) {
    throw new Error("Hostname does not resolve exclusively to public IP addresses");
  }
  return addresses;
}

async function requestSite(url, { timeout = timeoutMs, json = false } = {}) {
  url = new URL(url);
  const addresses = await publicAddresses(url.hostname);
  const responseLimit = 256 * 1024;

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      callback(value);
    };

    const req = request(url, {
      method: "GET",
      maxHeaderSize: 16 * 1024,
      headers: {
        accept: json ? "application/json" : "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
        "user-agent": "ApiRadar/1.0 (+https://github.com/GARAKIL/api-radar)",
      },
      lookup(_hostname, options, callback) {
        if (options?.all) callback(null, addresses);
        else callback(null, addresses[0].address, addresses[0].family);
      },
    }, (response) => {
      const result = { status: response.statusCode || 0, headers: response.headers };
      if (!json) {
        response.destroy();
        finish(resolve, result);
        return;
      }

      const declaredLength = Number(response.headers["content-length"]);
      if (Number.isFinite(declaredLength) && declaredLength > responseLimit) {
        response.destroy();
        finish(resolve, { ...result, body: null, tooLarge: true });
        return;
      }

      const chunks = [];
      let length = 0;
      response.on("data", (chunk) => {
        length += chunk.length;
        if (length > responseLimit) {
          response.destroy();
          finish(resolve, { ...result, body: null, tooLarge: true });
        } else {
          chunks.push(chunk);
        }
      });
      response.on("end", () => {
        const text = Buffer.concat(chunks, length).toString("utf8");
        let body = null;
        try {
          body = JSON.parse(text);
        } catch {
          // A reachable endpoint may return HTML, a proxy error, or another format.
        }
        finish(resolve, { ...result, body });
      });
      response.on("error", (error) => finish(reject, error));
    });

    req.setTimeout(timeout, () => {
      const error = new Error(`Request timed out after ${timeout}ms`);
      error.name = "TimeoutError";
      req.destroy(error);
    });
    req.on("error", (error) => finish(reject, error));
    req.end();
  });
}

function safeHomepage(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) return null;
    if (url.hostname === "localhost" || url.hostname.endsWith(".localhost") || url.hostname.endsWith(".local")) return null;
    if (/^(?:127\.|10\.|192\.168\.|169\.254\.|0\.|::1$)/i.test(url.hostname)) return null;
    url.pathname = "/";
    url.search = "";
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}

function sitesFrom(sourceData, seeds) {
  const sites = new Map();
  const add = (entry, source) => {
    const homepage = safeHomepage(entry.homepage || entry.homeUrl || entry.url);
    if (!homepage) return;
    const domain = homepage.hostname.toLowerCase().replace(/^www\./, "");
    if (["github.com", "gitlab.com", "discord.gg", "t.me", "telegram.me", "x.com", "twitter.com"].includes(domain)) return;
    if (sites.has(domain)) return;
    const proposedName = typeof entry.name === "string" ? entry.name.trim().slice(0, 90) : "";
    sites.set(domain, {
      name: proposedName || domain,
      homepage: homepage.href,
      domain,
      source,
    });
  };

  for (const entry of seeds) add(entry, "example");
  for (const entry of sourceData?.sites || []) add(entry, "community");
  return [...sites.values()].slice(0, maxSites);
}

function modelNames(body) {
  const items = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : Array.isArray(body?.models) ? body.models : null;
  if (!items) return [];
  return items.slice(0, 1000)
    .map((item) => typeof item === "string" ? item : item?.id || item?.name)
    .filter((name) => typeof name === "string" && name.length > 0)
    .map((name) => name.slice(0, 80));
}

async function checkHome(site) {
  const checkedAt = new Date().toISOString();
  try {
    const response = await requestSite(site.homepage);
    const reachable = response.status >= 200 && response.status < 400;
    return {
      state: reachable ? "reachable" : "offline",
      httpStatus: response.status,
      checkedAt,
      detail: reachable ? `Главная страница: HTTP ${response.status}` : `Сайт вернул HTTP ${response.status}`,
    };
  } catch (error) {
    return { state: "offline", checkedAt, detail: error.name === "TimeoutError" ? "Истекло время ожидания" : "Не удалось установить соединение" };
  }
}

async function checkApi(site, home) {
  const checkedAt = new Date().toISOString();
  const url = new URL("v1/models", site.homepage);
  try {
    const response = await requestSite(url, { json: true });
    const { body } = response;
    const names = modelNames(body);
    if (response.status === 200 && names.length > 0) {
      return { state: "models", httpStatus: response.status, modelCount: names.length, modelNames: names.slice(0, 3), checkedAt, detail: "Список моделей доступен без API-ключа" };
    }
    if (response.status === 401) return { state: "auth", httpStatus: response.status, checkedAt, detail: "API требует API-ключ" };
    if (response.status === 403) return { state: "limited", httpStatus: response.status, checkedAt, detail: "Доступ ограничен; причина не подтверждена" };
    if (response.status === 429) return { state: "limited", httpStatus: response.status, checkedAt, detail: "API ограничил частоту запросов" };
    if (response.status === 404 || response.status === 405) return { state: "unsupported", httpStatus: response.status, checkedAt, detail: "Эндпоинт /v1/models не подтверждён" };
    if (response.status >= 500) return { state: "offline", httpStatus: response.status, checkedAt, detail: `API вернул HTTP ${response.status}` };
    if (response.tooLarge) return { state: "reachable", httpStatus: response.status, checkedAt, detail: "API ответил; список моделей больше предела проверки" };
    if (response.status >= 200 && response.status < 400) return { state: "reachable", httpStatus: response.status, checkedAt, detail: "API ответил, формат списка моделей не распознан" };
    return { state: "unsupported", httpStatus: response.status, checkedAt, detail: `Эндпоинт вернул HTTP ${response.status}` };
  } catch (error) {
    return {
      state: home.state === "reachable" ? "unsupported" : "offline",
      checkedAt,
      detail: error.name === "TimeoutError" ? "API не ответил за 9 секунд" : "Не удалось проверить API /v1/models",
    };
  }
}

async function runPool(items, concurrency, work) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await work(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

async function main() {
  const seeds = JSON.parse(await readFile(new URL("../data/seeds.json", import.meta.url), "utf8"));
  let sourceData = null;
  const sources = ["примеры из запроса"];
  try {
    const source = await requestSite(new URL(catalogUrl), { timeout: 15_000, json: true });
    sourceData = source.body;
    if (source.status !== 200 || !Array.isArray(sourceData?.sites)) throw new Error(`Upstream catalog returned HTTP ${source.status}`);
    sources.push(catalogSource);
  } catch (error) {
    console.warn(`Community catalog unavailable; using the checked-in seed list (${error.message}).`);
    try {
      const previous = JSON.parse(await readFile(outputPath, "utf8"));
      sourceData = { sites: previous.sites.filter((site) => site.source === "community") };
    } catch {
      sourceData = { sites: [] };
    }
  }

  const candidates = sitesFrom(sourceData, seeds);
  const results = await runPool(candidates, 8, async (site) => {
    const home = await checkHome(site);
    const api = await checkApi(site, home);
    return { ...site, home, api };
  });

  const output = {
    updatedAt: new Date().toISOString(),
    sources,
    checks: { method: "GET /v1/models без API-ключа; затем GET главной страницы", timeoutSeconds: timeoutMs / 1000 },
    sites: results,
  };
  await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  const withModels = results.filter((site) => site.api.state === "models").length;
  const keyRequired = results.filter((site) => site.api.state === "auth").length;
  const reachable = results.filter((site) => site.home.state === "reachable").length;
  console.log(`Checked ${results.length} sites: ${withModels} model lists, ${keyRequired} require a key, ${reachable} homepages reachable.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
