require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const Groq = require('groq-sdk');
const db = require('./data/database');

const app = express();
const PORT = process.env.PORT || 3000;
const hasGroq = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.length > 25 && !process.env.GROQ_API_KEY.includes('paste'));
const groq = hasGroq ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

const dataDir = path.join(__dirname, 'data');
const localProductsPath = path.join(dataDir, 'local-products.json');
const masterProductsPath = path.join(dataDir, 'master-products.json');
const masterCompaniesPath = path.join(dataDir, 'master-companies.json');
const masterIngredientsPath = path.join(dataDir, 'master-ingredients.json');
const masterGroupsPath = path.join(dataDir, 'master-chemical-groups.json');
const masterMetaPath = path.join(dataDir, 'master-source-meta.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return parsed == null ? fallback : parsed;
  } catch (e) {
    return fallback;
  }
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function loadLocalProducts() {
  const parsed = readJson(localProductsPath, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveLocalProducts(items) {
  writeJson(localProductsPath, items);
}

function loadMasterProducts() {
  const parsed = readJson(masterProductsPath, []);
  return Array.isArray(parsed) ? parsed : [];
}

function loadMasterCompanies() {
  const parsed = readJson(masterCompaniesPath, []);
  return Array.isArray(parsed) ? parsed : [];
}

function loadMasterIngredients() {
  const parsed = readJson(masterIngredientsPath, []);
  return Array.isArray(parsed) ? parsed : [];
}

function loadMasterGroups() {
  const parsed = readJson(masterGroupsPath, []);
  return Array.isArray(parsed) ? parsed : [];
}

function masterMeta() {
  const fallback = {
    sourceName: 'Department of Plant Protection Pakistan',
    officialPage: 'https://plantprotection.gov.pk/services/pesticide-registration/list-of-registered-pesticides-in-pakistan/',
    officialExcel: 'https://plantprotection.gov.pk/wp-content/uploads/2025/02/REGISTERED-PRODUCT-LIST-FORM-1-16-17-Update-30.01.2025..xlsx',
    status: 'Importer installed. Run npm run import:dpp to build the master database from the official Excel file.',
    importedAt: null,
    importedProducts: 0,
    importedCompanies: 0,
    importedIngredients: 0
  };
  return { ...fallback, ...readJson(masterMetaPath, {}) };
}

function mergeById(...lists) {
  const map = new Map();
  lists.flat().filter(Boolean).forEach(item => {
    if (!item) return;
    const id = item.id || item.name;
    if (!id) return;
    map.set(String(id), { ...(map.get(String(id)) || {}), ...item, id: String(id) });
  });
  return Array.from(map.values());
}

function allProducts() {
  return mergeById(db.products || [], loadMasterProducts(), loadLocalProducts());
}

function allCompanies() {
  return mergeById(db.companies || [], loadMasterCompanies());
}

function allIngredients() {
  return mergeById(db.ingredients || [], loadMasterIngredients());
}

function allGroups() {
  return mergeById(loadMasterGroups());
}

function dashboard() {
  const products = allProducts();
  const companies = allCompanies();
  const ingredients = allIngredients();
  const groups = allGroups();
  const meta = masterMeta();
  return {
    ...db,
    products,
    companies,
    ingredients,
    groups,
    master: meta,
    stats: {
      ...db.stats,
      commercialProducts: products.length,
      activeIngredients: ingredients.length,
      chemicalGroups: groups.length || db.stats.chemicalGroups,
      companies: companies.length,
      seedProductsLoaded: products.length,
      seedCompaniesLoaded: companies.length,
      officialProductsLoaded: meta.importedProducts || loadMasterProducts().length,
      officialCompaniesLoaded: meta.importedCompanies || loadMasterCompanies().length,
      officialIngredientsLoaded: meta.importedIngredients || loadMasterIngredients().length
    }
  };
}

function includesText(value, q) {
  if (value == null) return false;
  if (Array.isArray(value)) return value.some(v => includesText(v, q));
  if (typeof value === 'object') return Object.values(value).some(v => includesText(v, q));
  return String(value).toLowerCase().includes(q);
}

function searchable(item, q, fields) {
  return fields.some(field => includesText(item[field], q));
}

function findCompany(id) {
  const target = String(id || '').toLowerCase();
  return allCompanies().find(c =>
    String(c.id).toLowerCase() === target ||
    String(c.name || '').toLowerCase() === target ||
    c.aliases?.some(a => String(a).toLowerCase() === target)
  );
}

function companyChildren(id) {
  const company = findCompany(id);
  if (!company) return [];
  const childIds = company.children || [];
  return allCompanies().filter(c => c.parentId === company.id || childIds.includes(c.id));
}

function productsForCompany(id) {
  const company = findCompany(id);
  if (!company) return [];
  const children = companyChildren(company.id).map(c => c.id);
  const ids = [company.id, ...children];
  const names = [company.name, ...(company.aliases || [])].map(x => String(x || '').toLowerCase());
  return allProducts().filter(p =>
    ids.includes(p.companyId) ||
    ids.includes(p.parentCompanyId) ||
    names.some(name => String(p.company || '').toLowerCase().includes(name))
  );
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    name: 'PakPesticide AI',
    version: '4.0.0-master-database',
    ai: hasGroq ? 'groq' : 'local-fallback',
    database: {
      products: allProducts().length,
      officialProducts: loadMasterProducts().length,
      companies: allCompanies().length,
      ingredients: allIngredients().length
    }
  });
});

app.get('/api/dashboard', (req, res) => res.json(dashboard()));
app.get('/api/database', (req, res) => res.json(dashboard()));
app.get('/api/master/status', (req, res) => res.json({ ...masterMeta(), files: { products: loadMasterProducts().length, companies: loadMasterCompanies().length, ingredients: loadMasterIngredients().length, groups: loadMasterGroups().length } }));
app.get('/api/products', (req, res) => res.json(allProducts()));
app.get('/api/companies', (req, res) => res.json(allCompanies()));
app.get('/api/ingredients', (req, res) => res.json(allIngredients()));

app.get('/api/products/:id', (req, res) => {
  const product = allProducts().find(p => p.id === req.params.id);
  res.status(product ? 200 : 404).json(product || { error: 'Product not found' });
});

app.get('/api/company/:id', (req, res) => {
  const company = findCompany(req.params.id);
  if (!company) return res.status(404).json({ company: null, children: [], products: [] });
  res.json({ company, children: companyChildren(company.id), products: productsForCompany(company.id) });
});

app.get('/api/company/:id/products', (req, res) => res.json(productsForCompany(req.params.id)));

app.get('/api/search', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ q, total: 0, products: [], ingredients: [], pests: [], diseases: [], companies: [] });
  const products = allProducts().filter(x => searchable(x, q, ['name','company','category','ingredient','group','formulation','concentration','targets','crops','status','registrationNo','manufacturer','uses','raw']));
  const ingredients = allIngredients().filter(x => searchable(x, q, ['name','group','category','code','formula','targets','crops','action']));
  const pests = db.pests.filter(x => searchable(x, q, ['name','scientific','category','symptoms','ingredients']));
  const diseases = db.diseases.filter(x => searchable(x, q, ['name','pathogen','symptoms','ingredients']));
  const companies = allCompanies().filter(x => searchable(x, q, ['name','aliases','focus','initials','address']));
  res.json({ q, total: products.length + ingredients.length + pests.length + diseases.length + companies.length, products, ingredients, pests, diseases, companies });
});

app.get('/api/alternatives/:id', (req, res) => {
  const products = allProducts();
  const selected = products.find(p => p.id === req.params.id);
  if (!selected) return res.status(404).json({ selected: null, sameIngredient: [], sameGroup: [], sameCategory: [] });
  const without = products.filter(p => p.id !== selected.id);
  const sameIngredient = without.filter(p => (p.ingredientId && p.ingredientId === selected.ingredientId) || (p.ingredient && selected.ingredient && String(p.ingredient).toLowerCase() === String(selected.ingredient).toLowerCase()));
  const sameGroup = without.filter(p => p.group && selected.group && String(p.group).toLowerCase() === String(selected.group).toLowerCase() && !sameIngredient.some(si => si.id === p.id));
  const sameCategory = without.filter(p => p.category === selected.category && p.group !== selected.group).slice(0, 20);
  res.json({ selected, sameIngredient, sameGroup, sameCategory });
});

app.post('/api/admin/products', (req, res) => {
  const item = req.body || {};
  if (!item.name || !item.companyId || !item.ingredient) return res.status(400).json({ error: 'name, companyId and ingredient are required' });
  const safeId = item.id || String(item.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const product = {
    id: safeId,
    category: item.category || 'Pesticide',
    group: item.group || 'Verify group',
    formulation: item.formulation || 'Verify formulation',
    concentration: item.concentration || 'Verify concentration',
    image: item.image || '/assets/products/generic-product.svg',
    targets: Array.isArray(item.targets) ? item.targets : [],
    crops: Array.isArray(item.crops) ? item.crops : [],
    packs: Array.isArray(item.packs) ? item.packs : [],
    rating: Number(item.rating || 4),
    status: item.status || 'User added - verify official label',
    ...item,
    id: safeId
  };
  const locals = loadLocalProducts().filter(p => p.id !== safeId);
  locals.push(product);
  saveLocalProducts(locals);
  res.status(201).json(product);
});

function localAnswer(message) {
  const q = String(message || '').toLowerCase();
  const products = allProducts();
  const ingredients = allIngredients();
  const companies = allCompanies();
  const matchedProduct = products.find(p => q.includes(String(p.name || '').toLowerCase()) || q.includes(String(p.id || '').toLowerCase()));
  const matchedIngredient = ingredients.find(i => q.includes(String(i.name || '').toLowerCase()));
  const matchedCompany = companies.find(c => q.includes(String(c.name || '').toLowerCase()) || c.aliases?.some(a => q.includes(String(a).toLowerCase())));
  const matchedPest = db.pests.find(p => q.includes(p.name.toLowerCase()));
  if (matchedProduct) {
    const alts = products.filter(p => p.id !== matchedProduct.id && (p.ingredientId === matchedProduct.ingredientId || p.group === matchedProduct.group || String(p.ingredient).toLowerCase() === String(matchedProduct.ingredient).toLowerCase())).slice(0, 8);
    return `${matchedProduct.name} is listed as ${matchedProduct.category || 'pesticide'} by ${matchedProduct.company || 'unknown company'}.\nActive ingredient: ${matchedProduct.ingredient || 'verify'}\nChemical group: ${matchedProduct.group || 'verify'}\nFormulation: ${matchedProduct.formulation || 'verify'}\nRegistration/Status: ${matchedProduct.registrationNo || matchedProduct.status || 'verify official label'}\nTargets/Uses: ${(matchedProduct.targets || []).join(', ') || matchedProduct.uses || 'verify label'}\nAlternatives in this database: ${alts.map(p => p.name).join(', ') || 'none yet'}\n\nAlways verify dose, PHI, REI and registration from the official label before recommendation.`;
  }
  if (matchedIngredient) {
    const linked = products.filter(p => p.ingredientId === matchedIngredient.id || String(p.ingredient).toLowerCase() === String(matchedIngredient.name).toLowerCase()).slice(0, 12);
    return `${matchedIngredient.name} belongs to ${matchedIngredient.group || 'verify chemical group'} (${matchedIngredient.code || 'code not added'}).\nCommercial products in this database: ${linked.map(p => p.name + ' - ' + p.company).join('; ') || 'none yet'}.\nRotate mode of action to reduce resistance risk.`;
  }
  if (matchedCompany) {
    const children = companyChildren(matchedCompany.id);
    const linked = productsForCompany(matchedCompany.id).slice(0, 20);
    return `${matchedCompany.name}: ${matchedCompany.focus || 'Pakistan pesticide/company record'}.\n${children.length ? 'Group companies: ' + children.map(c => c.name).join(', ') + '\n' : ''}Products loaded: ${linked.map(p => p.name).join(', ') || 'none yet'}.`;
  }
  if (matchedPest) {
    const productsForPest = products.filter(p => p.targets?.some(t => t.toLowerCase().includes(matchedPest.name.toLowerCase())) || matchedPest.ingredients?.some(i => String(p.ingredient || '').toLowerCase().includes(i.toLowerCase()))).slice(0, 8);
    return `${matchedPest.name} (${matchedPest.scientific}) symptoms: ${matchedPest.symptoms}\nPossible active ingredients: ${matchedPest.ingredients.join(', ')}\nProducts loaded: ${productsForPest.map(p => p.name).join(', ') || 'none yet'}\nUse pest scouting and local extension advice before spray.`;
  }
  return 'I can help you search by active ingredient, chemical group, company, pest, disease or commercial product. Try: “Evyol Group products”, “alternatives for Confidor”, “what controls whitefly”, or “products by FMC”.';
}

app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message is required' });
  if (!groq) return res.json({ reply: localAnswer(message), source: 'local-fallback' });
  try {
    const products = allProducts().slice(0, 600);
    const databaseSummary = `Products loaded: ${allProducts().length}. Sample: ${products.map(p => `${p.name} (${p.ingredient}, ${p.group}, ${p.company})`).join('; ')}. Companies: ${allCompanies().map(c => c.name).join(', ')}.`;
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: `You are PakPesticide AI, a Pakistan crop protection assistant. Use this local database context and always advise users to verify official labels, registrations, PHI, REI and safety. ${databaseSummary}` },
        ...history.slice(-6),
        { role: 'user', content: message }
      ],
      temperature: 0.3,
      max_tokens: 700
    });
    res.json({ reply: completion.choices?.[0]?.message?.content || localAnswer(message), source: 'groq' });
  } catch (e) {
    res.json({ reply: localAnswer(message), source: 'local-fallback-after-error' });
  }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`PakPesticide AI running on http://localhost:${PORT}`));
