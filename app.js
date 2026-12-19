const list = document.querySelector("#site-list");
const search = document.querySelector("#search");
const statusFilter = document.querySelector("#status-filter");
const sortFilter = document.querySelector("#sort-filter");
const emptyState = document.querySelector("#empty-state");
const resultCount = document.querySelector("#result-count");

let sites = [];
let lastUpdated = null;

const statusCopy = {
  models: { label: "Модели доступны", className: "models", rank: 0 },
  auth: { label: "Нужен API-ключ", className: "auth", rank: 1 },
  limited: { label: "Доступ ограничен", className: "limited", rank: 2 },
  reachable: { label: "Сайт отвечает", className: "unknown", rank: 3 },
  unsupported: { label: "Эндпоинт не найден", className: "unknown", rank: 4 },
  offline: { label: "API временно недоступен", className: "offline", rank: 5 },
  unknown: { label: "Ещё не проверено", className: "unknown", rank: 6 },
};

function formatDate(value, includeTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "—";
  const options = includeTime
    ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { day: "numeric", month: "short" };
  return new Intl.DateTimeFormat("ru-RU", options).format(date).replace(" г.", "");
}

function statusFor(site) {
  const api = site.api;
  if (api?.state === "models") return statusCopy.models;
  if (api?.state === "auth") return statusCopy.auth;
  if (api?.state === "limited") return statusCopy.limited;
  if (api?.state === "reachable") return statusCopy.reachable;
  if (api?.state === "unsupported") return statusCopy.unsupported;
  if (site.home?.state === "offline" && api?.state !== "auth") return statusCopy.offline;
  if (api?.state === "offline") return statusCopy.offline;
  return statusCopy.unknown;
}

function matchesStatus(site, filter) {
  if (filter === "all") return true;
  const state = statusFor(site);
  if (filter === "models") return state.className === "models";
  if (filter === "auth") return state.className === "auth" || state.className === "limited";
  if (filter === "reachable") return site.home?.state === "reachable" || ["models", "auth", "limited", "reachable"].includes(site.api?.state);
  return state.className === "offline";
}

function checkedTime(site) {
  return site.api?.checkedAt || site.home?.checkedAt || lastUpdated;
}

function renderSite(site) {
  const status = statusFor(site);
  const row = document.createElement("article");
  row.className = "site-row";

  const identity = document.createElement("div");
  identity.className = "site-name-cell";
  const nameLine = document.createElement("div");
  nameLine.className = "site-topline";
  const name = document.createElement("span");
  name.className = "site-name";
  name.textContent = site.name;
  nameLine.append(name);
  if (site.source === "community") {
    const badge = document.createElement("span");
    badge.className = "source-tag";
    badge.textContent = "НАЙДЕН";
    nameLine.append(badge);
  }
  const domain = document.createElement("div");
  domain.className = "site-domain";
  domain.textContent = site.domain;
  identity.append(nameLine, domain);

  const apiInfo = document.createElement("div");
  apiInfo.className = "api-cell";
  const statusLine = document.createElement("div");
  statusLine.className = "status-line";
  const marker = document.createElement("span");
  marker.className = `status-marker ${status.className}`;
  const label = document.createElement("span");
  label.textContent = status.label;
  statusLine.append(marker, label);
  apiInfo.append(statusLine);
  if (site.api?.modelCount > 0) {
    const models = document.createElement("span");
    models.className = "model-caption";
    const examples = (site.api.modelNames || []).slice(0, 2).join(" · ");
    models.textContent = `${site.api.modelCount} моделей${examples ? ` · ${examples}` : ""}`;
    models.title = examples;
    apiInfo.append(models);
  } else {
    const details = document.createElement("span");
    details.className = "model-caption";
    details.textContent = site.api?.detail || "Проверка /v1/models";
    apiInfo.append(details);
  }

  const checked = document.createElement("time");
  checked.className = "checked-cell";
  const time = checkedTime(site);
  if (time) checked.dateTime = time;
  checked.textContent = formatDate(time);
  checked.title = time ? `Последняя проверка: ${formatDate(time, true)}` : "Ожидает автоматической проверки";

  const link = document.createElement("a");
  link.className = "open-link";
  link.href = site.homepage;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "↗";
  link.setAttribute("aria-label", `Открыть ${site.name} в новой вкладке`);

  row.append(identity, apiInfo, checked, link);
  return row;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase("ru-RU");
  const visible = sites.filter((site) => {
    const searchable = `${site.name} ${site.domain}`.toLocaleLowerCase("ru-RU");
    return searchable.includes(query) && matchesStatus(site, statusFilter.value);
  });

  if (sortFilter.value === "name") {
    visible.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  } else if (sortFilter.value === "checked") {
    visible.sort((a, b) => new Date(checkedTime(b) || 0) - new Date(checkedTime(a) || 0));
  } else {
    visible.sort((a, b) => statusFor(a).rank - statusFor(b).rank || a.name.localeCompare(b.name, "ru"));
  }

  resultCount.textContent = String(visible.length);
  emptyState.hidden = visible.length !== 0;
  list.replaceChildren(...visible.map(renderSite));
}

search.addEventListener("input", render);
statusFilter.addEventListener("change", render);
sortFilter.addEventListener("change", render);
document.querySelector("#reset-filters").addEventListener("click", () => {
  search.value = "";
  statusFilter.value = "all";
  sortFilter.value = "status";
  search.focus();
  render();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape" && document.activeElement === search) {
    search.value = "";
    search.blur();
    render();
  }
});

async function loadCatalog() {
  try {
    const response = await fetch(`data/live.json?v=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
    const catalog = await response.json();
    if (!Array.isArray(catalog.sites)) throw new Error("Catalog data is missing its sites list");
    sites = catalog.sites;
    lastUpdated = catalog.updatedAt;
    document.querySelector("#update-time").textContent = lastUpdated
      ? `Проверено ${formatDate(lastUpdated, true)}`
      : "Первая проверка скоро";
    document.querySelector("#source-count").textContent = `Источники: ${catalog.sources?.join(" · ") || "каталог обновляется автоматически"} · демонстрационные проверки не заменяют реальный запрос с ключом`;
    render();
  } catch {
    list.replaceChildren();
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = "Каталог пока не загрузился";
    emptyState.querySelector("p").textContent = "Обновите страницу чуть позже — список снова загрузится автоматически.";
    resultCount.textContent = "—";
    document.querySelector("#update-time").textContent = "Не удалось загрузить каталог";
    document.querySelector("#source-count").textContent = "Статический сайт загружен; проверяем соединение с файлом каталога.";
  }
}

loadCatalog();
