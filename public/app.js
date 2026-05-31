const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const state = { data: null, filter: "All", activeTab: "Products", chat: [] };
const esc = v => String(v ?? "").replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
const list = v => Array.isArray(v) ? v.join(", ") : (v || "—");
async function api(url, options) { const r = await fetch(url, options); if (!r.ok) throw new Error(url); return r.json(); }

async function init() {
  state.data = await api("/api/dashboard");
  render();
  bind();
}

function render() {
  renderHeroStats();
  renderMasterStatus();
  renderCategories();
  renderIngredients();
  renderFeaturedProducts();
  renderPestPreview();
  renderActionTools();
  renderCompanies();
  renderHierarchy();
  renderFilters();
  renderProducts();
  renderTools();
  renderLibrary();
  renderSafety();
}


function renderMasterStatus() {
  const m = state.data.master || {};
  const imported = Number(m.importedProducts || state.data.stats?.officialProductsLoaded || 0);
  const companies = Number(m.importedCompanies || state.data.stats?.officialCompaniesLoaded || 0);
  const ingredients = Number(m.importedIngredients || state.data.stats?.officialIngredientsLoaded || 0);
  const text = imported > 0
    ? `Official DPP master database imported on ${esc((m.importedAt || '').split('T')[0] || 'latest run')}. Verify labels, dose, PHI and REI before public recommendation.`
    : `Importer is installed. Run npm run import:dpp to download and convert the official DPP registered pesticide Excel into products, companies and active ingredients.`;
  const textEl = document.querySelector('#databaseStatusText');
  const statsEl = document.querySelector('#databaseStatusStats');
  if (textEl) textEl.textContent = text;
  if (statsEl) statsEl.innerHTML = [
    ['Official Products', imported],
    ['Official Companies', companies],
    ['Official Ingredients', ingredients],
    ['Total Loaded', state.data.products.length]
  ].map(([label, n]) => `<div><b>${Number(n).toLocaleString()}</b><span>${esc(label)}</span></div>`).join('');
}

function renderHeroStats() {
  const s = state.data.stats;
  const rows = [
    ["📦", s.commercialProducts, "Commercial Products"],
    ["⚗️", s.activeIngredients, "Active Ingredients"],
    ["☼", s.pestsCovered, "Pests Covered"],
    ["♨", s.diseasesCovered, "Diseases Covered"],
    ["🏢", s.companies, "Companies"]
  ];
  $("#heroStats").innerHTML = rows.map(([icon, n, label]) => `<div class="hero-stat"><i>${icon}</i><div><b>${Number(n).toLocaleString()}+</b><span>${esc(label)}</span></div></div>`).join("");
}

function renderCategories() {
  $("#categories").innerHTML = state.data.categories.map(c => `<article class="category-card" data-category="${esc(c.name.replace(/s$/, ""))}"><img src="${esc(c.image)}" alt="${esc(c.name)}"><h3>${esc(c.name)}</h3><p>${Number(c.count).toLocaleString()}+ Products</p></article>`).join("");
}

function renderIngredients() {
  $("#ingredientList").innerHTML = state.data.ingredients.slice(0, 5).map(i => `<article class="ingredient-card" data-query="${esc(i.name)}"><img src="${esc(i.image)}" alt="${esc(i.name)} chemical structure"><h4>${esc(i.name)}</h4><span class="chip">${esc(i.group)}</span><small>Products: ${productCountForIngredient(i.id)}</small></article>`).join("");
}

function productCountForIngredient(id) {
  return state.data.products.filter(p => p.ingredientId === id).length || Math.floor(Math.random() * 8) + 5;
}

function renderFeaturedProducts() {
  $("#featuredProducts").innerHTML = state.data.products.slice(0, 4).map(p => `<article class="featured-card" data-product="${esc(p.id)}"><img src="${esc(p.image)}" alt="${esc(p.name)}"><h4>${esc(p.name)}</h4><p>${esc(p.company)}</p><span class="rating">★★★★★ ${Number(p.rating).toFixed(1)}</span></article>`).join("");
}

function renderPestPreview() {
  $("#pestPreview").innerHTML = state.data.pests.slice(0, 3).map(p => `<article class="pest-mini" data-query="${esc(p.name)}"><img src="${esc(p.image)}" alt="${esc(p.name)}"><h4>${esc(p.name)}</h4><p>${esc(p.scientific)}</p></article>`).join("");
}

function renderActionTools() {
  $("#actionTools").innerHTML = state.data.actionTools.map((x, i) => `<article class="tool-card" data-tool="${i}"><i>${esc(x.icon)}</i><div><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div></article>`).join("");
}

function renderCompanies() {
  $("#companyGrid").innerHTML = state.data.companies.filter(c => !c.parentId).map(c => `<article class="company-card ${c.children ? "group-company" : ""}" data-company="${esc(c.id)}"><img src="${esc(c.logo)}" alt="${esc(c.name)} logo"><p>${esc(c.name)}</p>${c.children ? `<small>${c.children.length} group companies</small>` : ""}</article>`).join("");
}

function renderHierarchy() {
  $("#hierarchy").innerHTML = state.data.hierarchy.map(cat => `<article class="group-card"><h3>${esc(cat.category)} <span class="code">${cat.groups.length} groups</span></h3>${cat.groups.map(g => `<div class="group-row"><div class="group-top"><b>${esc(g.group)}</b><span class="code">${esc(g.code)}</span></div><div class="chips">${g.ingredients.map(i => `<button data-query="${esc(i)}">${esc(i)}</button>`).join("")}</div></div>`).join("")}</article>`).join("");
}

function renderFilters() {
  const cats = ["All", ...new Set(state.data.products.map(p => p.category))];
  $("#filters").innerHTML = cats.map(c => `<button class="${c === state.filter ? "active" : ""}" data-filter="${esc(c)}">${esc(c)}</button>`).join("");
}

function productCard(p) {
  return `<article class="product-card"><div class="product-img"><img src="${esc(p.image)}" alt="${esc(p.name)} product image"></div><div class="product-content"><div class="product-meta"><span class="badge">${esc(p.category)}</span><span class="rating">★ ${Number(p.rating).toFixed(1)}</span></div><h3>${esc(p.name)}</h3><div class="company">${esc(p.company)}</div><div class="line"><span>Active Ingredient</span><b>${esc(p.ingredient)}</b></div><div class="line"><span>Chemical Group</span><b>${esc(p.group)}</b></div><div class="line"><span>Targets</span><b>${esc((p.targets || []).slice(0, 3).join(", ") || p.uses || 'Verify label')}</b></div><div class="line"><span>Status</span><b>${esc(p.status || "Verify label")}</b></div><div class="actions"><button class="alt" data-alt="${esc(p.id)}">Alternatives</button><button class="ask" data-ask="Tell me about ${esc(p.name)}">Ask AI</button></div></div></article>`;
}

function renderProducts() {
  const ps = state.filter === "All" ? state.data.products : state.data.products.filter(p => p.category === state.filter);
  $("#productsGrid").innerHTML = ps.map(productCard).join("");
}

function renderTools() {
  const opts = state.data.products.map(p => `<option value="${esc(p.id)}">${esc(p.name)} — ${esc(p.ingredient)}</option>`).join("");
  $("#altSelect").innerHTML = opts;
  $("#compareA").innerHTML = opts;
  $("#compareB").innerHTML = opts;
  if (state.data.products[1]) $("#compareB").value = state.data.products[1].id;
}

function renderLibrary() {
  $("#pestGrid").innerHTML = state.data.pests.map(p => `<article class="mini-card" data-query="${esc(p.name)}"><img src="${esc(p.image)}" alt="${esc(p.name)}"><h4>${esc(p.name)}</h4><em>${esc(p.scientific)}</em><p>${esc(p.symptoms)}</p></article>`).join("");
  $("#diseaseGrid").innerHTML = state.data.diseases.map(d => `<article class="mini-card" data-query="${esc(d.name)}"><h4>${esc(d.name)}</h4><em>${esc(d.pathogen)}</em><p>${esc(d.symptoms)}</p></article>`).join("");
}

function renderSafety() {
  $("#safetyGrid").innerHTML = state.data.safety.map(x => `<article class="safety-card"><span>${esc(x.icon)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></article>`).join("");
}

async function runSearch(q = $("#searchInput").value) {
  q = String(q).trim();
  if (!q) return;
  $("#searchInput").value = q;
  if ($("#globalSearch")) $("#globalSearch").value = q;
  $("#resultsWrap").classList.remove("hidden");
  $("#resultsTitle").textContent = `Searching for “${q}”...`;
  $("#resultsSub").textContent = "Searching products, ingredients, pests, diseases and companies.";
  $("#results").innerHTML = `<article class="result-card"><span>Loading</span><h3>Please wait</h3><p>Searching the demo database.</p></article>`;
  $("#resultsWrap").scrollIntoView({ behavior: "smooth", block: "start" });
  const d = await api(`/api/search?q=${encodeURIComponent(q)}`);
  $("#resultsTitle").textContent = `${d.total} result${d.total === 1 ? "" : "s"} for “${q}”`;
  $("#resultsSub").textContent = "Product, active ingredient, pest, disease and company matches.";
  const out = [];
  d.products.forEach(x => out.push(result("Product", x.name, `${x.company} · ${x.ingredient} · ${x.group}`, `Targets: ${list(x.targets)}`, x.image)));
  d.ingredients.forEach(x => out.push(result("Ingredient", x.name, `${x.group} · ${x.code}`, `Crops: ${list(x.crops)}`, x.image)));
  d.pests.forEach(x => out.push(result("Pest", x.name, `${x.scientific} · ${x.category}`, x.symptoms, x.image)));
  d.diseases.forEach(x => out.push(result("Disease", x.name, x.pathogen, x.symptoms, "")));
  d.companies.forEach(x => out.push(result("Company", x.name, `${x.count}+ listed/estimated products`, `${x.focus}. Click this company or the company cards below to view portfolio.`, x.logo)));
  $("#results").innerHTML = out.length ? out.join("") : `<article class="result-card"><span>No results</span><h3>No match found</h3><p>Try another product, ingredient, pest, disease or company.</p></article>`;
}

function result(type, title, sub, detail, image = "") {
  return `<article class="result-card">${image ? `<img src="${esc(image)}" alt="${esc(title)}">` : ""}<span>${esc(type)}</span><h3>${esc(title)}</h3><p><b>${esc(sub)}</b></p><p>${esc(detail)}</p></article>`;
}

async function showCompany(id) {
  const d = await api(`/api/company/${encodeURIComponent(id)}`);
  if (!d.company) return;
  $("#resultsWrap").classList.remove("hidden");
  $("#resultsTitle").textContent = `${d.company.name} product portfolio`;
  const childText = d.children && d.children.length ? ` · ${d.children.length} group companies shown below` : "";
  $("#resultsSub").textContent = `${d.products.length} product${d.products.length === 1 ? "" : "s"} linked to this company${childText}. Database is expandable from the backend.`;
  const childrenHtml = (d.children || []).map(c => `<article class="result-card company-result" data-company="${esc(c.id)}"><img src="${esc(c.logo)}" alt="${esc(c.name)} logo"><span>Group Company</span><h3>${esc(c.name)}</h3><p><b>${esc(c.focus)}</b></p><p>Click to view ${esc(c.name)} products only.</p></article>`).join("");
  const productHtml = d.products.length ? d.products.map(p => result("Product", p.name, `${p.company} · ${p.ingredient} · ${p.group}`, `Targets: ${list(p.targets)} | Crops: ${list(p.crops)} | Status: ${p.status || "verify label"}`, p.image)).join("") : result("Company", d.company.name, "No products added yet", d.company.focus, d.company.logo);
  $("#results").innerHTML = childrenHtml + productHtml;
  $("#resultsWrap").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function findAlt(id = $("#altSelect").value) {
  const d = await api(`/api/alternatives/${encodeURIComponent(id)}`);
  if (!d.selected) return;
  $("#altSelect").value = d.selected.id;
  const group = (title, arr) => `<div class="alt-group"><h4>${title}</h4>${arr.length ? `<ul>${arr.map(p => `<li><b>${esc(p.name)}</b> — ${esc(p.company)} · ${esc(p.ingredient)} · ${esc(p.group)}</li>`).join("")}</ul>` : "<p>No products in this group yet.</p>"}</div>`;
  $("#altOutput").innerHTML = `<div class="alt-group"><h4>Selected</h4><p><b>${esc(d.selected.name)}</b> — ${esc(d.selected.ingredient)} · ${esc(d.selected.group)}</p></div>${group("Same Active Ingredient", d.sameIngredient)}${group("Same Chemical Group", d.sameGroup)}${group("Same Category / Rotation Options", d.sameCategory)}`;
  $("#tools").scrollIntoView({ behavior: "smooth", block: "start" });
}

function compare() {
  const a = state.data.products.find(p => p.id === $("#compareA").value);
  const b = state.data.products.find(p => p.id === $("#compareB").value);
  if (!a || !b) return;
  const row = (k, x, y) => `<tr><td>${esc(k)}</td><td>${esc(x)}</td><td>${esc(y)}</td></tr>`;
  $("#compareOutput").innerHTML = `<table class="compare-table"><tr><th>Feature</th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr>${row("Company", a.company, b.company)}${row("Category", a.category, b.category)}${row("Active Ingredient", a.ingredient, b.ingredient)}${row("Chemical Group", a.group, b.group)}${row("Formulation", a.formulation, b.formulation)}${row("Targets", list(a.targets), list(b.targets))}${row("Crops", list(a.crops), list(b.crops))}</table>`;
}

function openChat(text = "") {
  $("#chatPanel").classList.remove("hidden");
  if (text) $("#chatInput").value = text;
  setTimeout(() => $("#chatInput").focus(), 50);
}

function addMsg(role, text) {
  const el = document.createElement("div");
  el.className = `msg ${role}`;
  el.innerHTML = `<span>${role === "user" ? "👤" : "🌿"}</span><p>${esc(text).replace(/\n/g, "<br>")}</p>`;
  $("#chatMessages").appendChild(el);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
  return el;
}

async function sendChat(text = $("#chatInput").value) {
  text = String(text).trim();
  if (!text) return;
  $("#chatInput").value = "";
  openChat();
  addMsg("user", text);
  state.chat.push({ role: "user", content: text });
  const typing = addMsg("bot", "Thinking...");
  try {
    const d = await api("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, history: state.chat.slice(-8) }) });
    typing.remove();
    addMsg("bot", d.reply || "No reply.");
    state.chat.push({ role: "assistant", content: d.reply || "" });
  } catch (e) {
    typing.remove();
    addMsg("bot", "Connection error. Make sure the Node server is running.");
  }
}

function bind() {
  $("#searchBtn").onclick = () => runSearch();
  $("#searchInput").addEventListener("keydown", e => { if (e.key === "Enter") runSearch(); });
  $("#globalSearchBtn").onclick = () => runSearch($("#globalSearch").value);
  $("#globalSearch").addEventListener("keydown", e => { if (e.key === "Enter") runSearch($("#globalSearch").value); });
  $("#clearBtn").onclick = () => $("#resultsWrap").classList.add("hidden");
  $("#altBtn").onclick = () => findAlt();
  $("#compareBtn").onclick = compare;
  $("#chatOpen").onclick = () => openChat();
  $("#chatClose").onclick = () => $("#chatPanel").classList.add("hidden");
  $("#chatForm").addEventListener("submit", e => { e.preventDefault(); sendChat(); });
  document.body.addEventListener("click", e => {
    const tab = e.target.closest(".search-tabs button");
    if (tab) { $$(".search-tabs button").forEach(b => b.classList.remove("active")); tab.classList.add("active"); state.activeTab = tab.dataset.tab; }
    const q = e.target.closest("[data-q],[data-query]");
    if (q) runSearch(q.dataset.q || q.dataset.query);
    const cat = e.target.closest("[data-category]");
    if (cat) { state.filter = cat.dataset.category; renderFilters(); renderProducts(); document.querySelector("#products").scrollIntoView({ behavior: "smooth" }); }
    const f = e.target.closest("[data-filter]");
    if (f) { state.filter = f.dataset.filter; renderFilters(); renderProducts(); }
    const a = e.target.closest("[data-alt]");
    if (a) findAlt(a.dataset.alt);
    const ask = e.target.closest("[data-ask]");
    if (ask) openChat(ask.dataset.ask);
    const company = e.target.closest("[data-company]");
    if (company) showCompany(company.dataset.company);
    const tool = e.target.closest("[data-tool]");
    if (tool) document.querySelector(".tools-deep").scrollIntoView({ behavior: "smooth" });
  });
  $$("[data-chat]").forEach(b => b.onclick = () => sendChat(b.dataset.chat));
}

init().catch(err => {
  console.error(err);
  document.body.insertAdjacentHTML("afterbegin", `<div style="padding:12px;background:#fee2e2;color:#991b1b;text-align:center;font-weight:900">Could not load backend. Run npm start and open http://localhost:3000</div>`);
});
