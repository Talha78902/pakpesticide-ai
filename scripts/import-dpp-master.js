#!/usr/bin/env node
/*
  PakPesticide AI - DPP master database importer

  Usage:
    npm run import:dpp
    npm run import:dpp -- ./data/source/dpp.xlsx
    node scripts/import-dpp-master.js https://example.com/file.xlsx

  Source: Department of Plant Protection Pakistan registered pesticide product list.
*/

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const DEFAULT_DPP_XLSX_URL = 'https://plantprotection.gov.pk/wp-content/uploads/2025/02/REGISTERED-PRODUCT-LIST-FORM-1-16-17-Update-30.01.2025..xlsx';
const OFFICIAL_DPP_PAGE = 'https://plantprotection.gov.pk/services/pesticide-registration/list-of-registered-pesticides-in-pakistan/';
const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'data');
const sourceDir = path.join(dataDir, 'source');
const sourceFile = path.join(sourceDir, 'dpp-registered-products.xlsx');

function slug(value) {
  return String(value || 'unknown')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'unknown';
}

function clean(value) {
  if (value == null) return '';
  return String(value).replace(/\s+/g, ' ').trim();
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function download(url, destination, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https:') ? https : http;
    const request = client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 PakPesticideAI/1.0' } }, response => {
      if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location && redirectsLeft > 0) {
        const nextUrl = new URL(response.headers.location, url).href;
        response.resume();
        return resolve(download(nextUrl, destination, redirectsLeft - 1));
      }
      if (response.statusCode !== 200) {
        response.resume();
        return reject(new Error(`Download failed with HTTP ${response.statusCode}`));
      }
      ensureDir(path.dirname(destination));
      const file = fs.createWriteStream(destination);
      response.pipe(file);
      file.on('finish', () => file.close(() => resolve(destination)));
      file.on('error', reject);
    });
    request.setTimeout(60000, () => {
      request.destroy(new Error('Download timed out'));
    });
    request.on('error', reject);
  });
}

const ingredientDictionary = {
  'imidacloprid': { group: 'Neonicotinoids', category: 'Insecticide', code: 'IRAC 4A' },
  'acetamiprid': { group: 'Neonicotinoids', category: 'Insecticide', code: 'IRAC 4A' },
  'thiamethoxam': { group: 'Neonicotinoids', category: 'Insecticide', code: 'IRAC 4A' },
  'clothianidin': { group: 'Neonicotinoids', category: 'Insecticide', code: 'IRAC 4A' },
  'nitenpyram': { group: 'Neonicotinoids', category: 'Insecticide', code: 'IRAC 4A' },
  'dinotefuran': { group: 'Neonicotinoids', category: 'Insecticide', code: 'IRAC 4A' },
  'cypermethrin': { group: 'Pyrethroids', category: 'Insecticide', code: 'IRAC 3A' },
  'lambda cyhalothrin': { group: 'Pyrethroids', category: 'Insecticide', code: 'IRAC 3A' },
  'lambda-cyhalothrin': { group: 'Pyrethroids', category: 'Insecticide', code: 'IRAC 3A' },
  'deltamethrin': { group: 'Pyrethroids', category: 'Insecticide', code: 'IRAC 3A' },
  'bifenthrin': { group: 'Pyrethroids', category: 'Insecticide', code: 'IRAC 3A' },
  'permethrin': { group: 'Pyrethroids', category: 'Insecticide', code: 'IRAC 3A' },
  'chlorpyrifos': { group: 'Organophosphates', category: 'Insecticide', code: 'IRAC 1B' },
  'profenofos': { group: 'Organophosphates', category: 'Insecticide', code: 'IRAC 1B' },
  'triazophos': { group: 'Organophosphates', category: 'Insecticide', code: 'IRAC 1B' },
  'acephate': { group: 'Organophosphates', category: 'Insecticide', code: 'IRAC 1B' },
  'dimethoate': { group: 'Organophosphates', category: 'Insecticide', code: 'IRAC 1B' },
  'monocrotophos': { group: 'Organophosphates', category: 'Insecticide', code: 'IRAC 1B' },
  'carbofuran': { group: 'Carbamates', category: 'Insecticide/Nematicide', code: 'IRAC 1A' },
  'carbosulfan': { group: 'Carbamates', category: 'Insecticide', code: 'IRAC 1A' },
  'methomyl': { group: 'Carbamates', category: 'Insecticide', code: 'IRAC 1A' },
  'fipronil': { group: 'Phenylpyrazoles', category: 'Insecticide', code: 'IRAC 2B' },
  'chlorantraniliprole': { group: 'Diamides', category: 'Insecticide', code: 'IRAC 28' },
  'cyantraniliprole': { group: 'Diamides', category: 'Insecticide', code: 'IRAC 28' },
  'flubendiamide': { group: 'Diamides', category: 'Insecticide', code: 'IRAC 28' },
  'emamectin benzoate': { group: 'Avermectins', category: 'Insecticide', code: 'IRAC 6' },
  'emamectin': { group: 'Avermectins', category: 'Insecticide', code: 'IRAC 6' },
  'abamectin': { group: 'Avermectins', category: 'Insecticide/Acaricide', code: 'IRAC 6' },
  'spinosad': { group: 'Spinosyns', category: 'Insecticide', code: 'IRAC 5' },
  'spinetoram': { group: 'Spinosyns', category: 'Insecticide', code: 'IRAC 5' },
  'indoxacarb': { group: 'Oxadiazines', category: 'Insecticide', code: 'IRAC 22A' },
  'lufenuron': { group: 'Benzoylureas / IGR', category: 'Insecticide', code: 'IRAC 15' },
  'buprofezin': { group: 'Thiadiazines / IGR', category: 'Insecticide', code: 'IRAC 16' },
  'diafenthiuron': { group: 'Thioureas', category: 'Insecticide/Acaricide', code: 'IRAC 12A' },
  'pymetrozine': { group: 'Pyridine Azomethines', category: 'Insecticide', code: 'IRAC 9B' },
  'tebuconazole': { group: 'Triazoles', category: 'Fungicide', code: 'FRAC 3' },
  'propiconazole': { group: 'Triazoles', category: 'Fungicide', code: 'FRAC 3' },
  'hexaconazole': { group: 'Triazoles', category: 'Fungicide', code: 'FRAC 3' },
  'difenoconazole': { group: 'Triazoles', category: 'Fungicide', code: 'FRAC 3' },
  'triadimefon': { group: 'Triazoles', category: 'Fungicide', code: 'FRAC 3' },
  'azoxystrobin': { group: 'Strobilurins / QoI', category: 'Fungicide', code: 'FRAC 11' },
  'pyraclostrobin': { group: 'Strobilurins / QoI', category: 'Fungicide', code: 'FRAC 11' },
  'trifloxystrobin': { group: 'Strobilurins / QoI', category: 'Fungicide', code: 'FRAC 11' },
  'carbendazim': { group: 'Benzimidazoles', category: 'Fungicide', code: 'FRAC 1' },
  'thiophanate methyl': { group: 'Benzimidazoles', category: 'Fungicide', code: 'FRAC 1' },
  'thiophanate-methyl': { group: 'Benzimidazoles', category: 'Fungicide', code: 'FRAC 1' },
  'mancozeb': { group: 'Dithiocarbamates', category: 'Fungicide', code: 'FRAC M03' },
  'propineb': { group: 'Dithiocarbamates', category: 'Fungicide', code: 'FRAC M03' },
  'zineb': { group: 'Dithiocarbamates', category: 'Fungicide', code: 'FRAC M03' },
  'copper oxychloride': { group: 'Copper-based Fungicides', category: 'Fungicide', code: 'FRAC M01' },
  'copper hydroxide': { group: 'Copper-based Fungicides', category: 'Fungicide', code: 'FRAC M01' },
  'metalaxyl': { group: 'Phenylamides', category: 'Fungicide', code: 'FRAC 4' },
  'metalaxyl-m': { group: 'Phenylamides', category: 'Fungicide', code: 'FRAC 4' },
  'fosetyl aluminium': { group: 'Phosphonates', category: 'Fungicide', code: 'FRAC P07' },
  'fosetyl-aluminium': { group: 'Phosphonates', category: 'Fungicide', code: 'FRAC P07' },
  'glyphosate': { group: 'Glycines', category: 'Herbicide', code: 'HRAC 9' },
  'paraquat': { group: 'Bipyridyliums', category: 'Herbicide', code: 'HRAC 22' },
  'atrazine': { group: 'Triazines', category: 'Herbicide', code: 'HRAC 5' },
  'pendimethalin': { group: 'Dinitroanilines', category: 'Herbicide', code: 'HRAC 3' },
  '2,4-d': { group: 'Phenoxy Herbicides', category: 'Herbicide', code: 'HRAC 4' },
  'metsulfuron methyl': { group: 'Sulfonylureas', category: 'Herbicide', code: 'HRAC 2' },
  'metsulfuron-methyl': { group: 'Sulfonylureas', category: 'Herbicide', code: 'HRAC 2' },
  'sulfosulfuron': { group: 'Sulfonylureas', category: 'Herbicide', code: 'HRAC 2' },
  'metribuzin': { group: 'Triazinones', category: 'Herbicide', code: 'HRAC 5' },
  'acetochlor': { group: 'Chloroacetamides', category: 'Herbicide', code: 'HRAC 15' },
  's-metolachlor': { group: 'Chloroacetamides', category: 'Herbicide', code: 'HRAC 15' },
  'propargite': { group: 'Sulfite Esters', category: 'Acaricide', code: 'IRAC 12C' },
  'spiromesifen': { group: 'Tetronic/Tetramic Acid Derivatives', category: 'Acaricide', code: 'IRAC 23' },
  'fenpyroximate': { group: 'METI Acaricides', category: 'Acaricide', code: 'IRAC 21A' }
};

const formulationTokens = ['EC','SC','SL','WP','WDG','WG','GR','G','CS','FS','EW','SP','SG','OD','ME','ULV','DP','TB','TK','TECH','TECHNICAL'];

function readWorkbook(file) {
  let XLSX;
  try {
    XLSX = require('xlsx');
  } catch (error) {
    throw new Error('The xlsx package is missing. Run: npm install');
  }
  return XLSX.readFile(file, { cellDates: false, raw: false });
}

function flattenRows(workbook) {
  const XLSX = require('xlsx');
  const rows = [];
  workbook.SheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    rawRows.forEach((arr, index) => {
      const values = arr.map(clean);
      if (values.filter(Boolean).length >= 2) rows.push({ sheetName, rowNumber: index + 1, values });
    });
  });
  return rows;
}

function scoreHeader(row) {
  const text = row.values.join(' ').toLowerCase();
  let score = 0;
  ['product','trade','brand','importer','company','formulation','generic','active','manufacturer','registration','uses','crop','valid'].forEach(k => {
    if (text.includes(k)) score += 1;
  });
  return score;
}

function findHeader(rows) {
  let best = { index: -1, score: 0, values: [] };
  rows.slice(0, 80).forEach((row, index) => {
    const score = scoreHeader(row);
    if (score > best.score) best = { index, score, values: row.values };
  });
  return best.score >= 2 ? best : { index: -1, values: [] };
}

function indexByHeader(headers, candidates) {
  const normalized = headers.map(h => clean(h).toLowerCase());
  for (const candidate of candidates) {
    const idx = normalized.findIndex(h => h.includes(candidate));
    if (idx >= 0) return idx;
  }
  return -1;
}

function pick(values, index) {
  return index >= 0 ? clean(values[index]) : '';
}

function extractFormulation(text) {
  const upper = String(text || '').toUpperCase();
  const percent = upper.match(/(\d+(?:\.\d+)?\s*(?:%|G\/L|G\/KG|W\/W|W\/V|EC|SC|SL|WP|WDG|WG|GR|CS|FS|SP|SG|OD|EW))/i);
  const token = formulationTokens.find(t => new RegExp(`\\b${t}\\b`, 'i').test(upper));
  const parts = [];
  if (percent) parts.push(percent[1].replace(/\s+/g, ' '));
  if (token && !String(percent?.[1] || '').toUpperCase().includes(token)) parts.push(token);
  return parts.join(' ').trim() || 'Verify formulation from label';
}

function extractIngredient(text) {
  const lower = String(text || '').toLowerCase().replace(/[()]/g, ' ');
  const names = Object.keys(ingredientDictionary).sort((a, b) => b.length - a.length);
  const matched = names.find(name => lower.includes(name));
  if (matched) return titleCase(matched);

  const beforePercent = clean(String(text || '').split(/\d+(?:\.\d+)?\s*(?:%|g\/l|g\/kg|w\/w|w\/v)/i)[0]);
  const candidate = beforePercent
    .replace(/\b(active|ingredient|generic|name|formulation|product|technical|tech|min|max|w\/w|w\/v)\b/ig, '')
    .replace(/[,:;]/g, ' ')
    .trim();
  if (candidate && candidate.length > 2 && candidate.length < 80) return titleCase(candidate);
  return 'Verify Active Ingredient';
}

function titleCase(value) {
  return clean(value).split(' ').map(part => {
    if (part.length <= 3 && part === part.toUpperCase()) return part;
    return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
  }).join(' ').replace(/\bCyhalothrin\b/g, 'Cyhalothrin').replace(/\bD\b/g, 'D');
}

function detectIngredientInfo(ingredient, rowText = '') {
  const normalized = String(ingredient || '').toLowerCase();
  const direct = ingredientDictionary[normalized] || Object.entries(ingredientDictionary).find(([name]) => normalized.includes(name) || String(rowText).toLowerCase().includes(name))?.[1];
  if (direct) return direct;
  const lower = String(rowText || '').toLowerCase();
  if (/weed|herbicide|grass|broadleaf/.test(lower)) return { group: 'Verify Herbicide Group', category: 'Herbicide', code: 'HRAC verify' };
  if (/fung|rust|blight|mildew|smut|rot|disease/.test(lower)) return { group: 'Verify Fungicide Group', category: 'Fungicide', code: 'FRAC verify' };
  if (/mite|acaricide/.test(lower)) return { group: 'Verify Acaricide Group', category: 'Acaricide', code: 'IRAC verify' };
  if (/nematode|nematicide/.test(lower)) return { group: 'Verify Nematicide Group', category: 'Nematicide', code: 'IRAC verify' };
  if (/insect|borer|aphid|whitefly|thrips|armyworm|bollworm|jassid|mealybug|pest/.test(lower)) return { group: 'Verify Insecticide Group', category: 'Insecticide', code: 'IRAC verify' };
  return { group: 'Verify Chemical Group', category: 'Pesticide', code: 'Verify code' };
}

function guessProductName(values, indexes) {
  const preferred = [indexes.product, indexes.trade, indexes.brand, indexes.name].filter(i => i >= 0);
  for (const idx of preferred) {
    const value = pick(values, idx);
    if (value && value.length > 1 && !/^\d+$/.test(value)) return value;
  }
  const possible = values.find(v => v && v.length > 2 && v.length < 90 && !/importer|manufacturer|formulation|generic|product/i.test(v));
  return possible || '';
}

function guessCompany(values, indexes) {
  const preferred = [indexes.importer, indexes.company, indexes.applicant, indexes.registrant].filter(i => i >= 0);
  for (const idx of preferred) {
    const value = pick(values, idx);
    if (value && value.length > 2) return value;
  }
  const joined = values.join(' ');
  const match = joined.match(/([A-Z][A-Za-z&.,\s()'-]{2,80}(?:Pvt\.?\s*Ltd\.?|Private\s*Limited|Ltd\.?|Limited|Corporation|Enterprises|Agro|Pesticides|Chemicals))/i);
  return match ? clean(match[1]) : 'Verify Company';
}

function splitUses(value) {
  const text = clean(value);
  if (!text) return [];
  return text
    .split(/[,;\/]|\band\b/i)
    .map(clean)
    .filter(x => x.length > 1)
    .slice(0, 12);
}

function productImageFor(category) {
  const c = String(category || '').toLowerCase();
  if (c.includes('fung')) return '/assets/categories/fungicides.svg';
  if (c.includes('herb')) return '/assets/categories/herbicides.svg';
  if (c.includes('acar')) return '/assets/categories/acaricides.svg';
  if (c.includes('nemat')) return '/assets/categories/nematicides.svg';
  return '/assets/products/generic-product.svg';
}

function buildDatabase(rows) {
  const header = findHeader(rows);
  const headers = header.values;
  const dataRows = header.index >= 0 ? rows.slice(header.index + 1) : rows;

  const indexes = {
    product: indexByHeader(headers, ['product', 'trade name', 'brand name', 'name of pesticide']),
    trade: indexByHeader(headers, ['trade']),
    brand: indexByHeader(headers, ['brand']),
    name: indexByHeader(headers, ['name']),
    importer: indexByHeader(headers, ['importer', 'applicant', 'registrant']),
    company: indexByHeader(headers, ['company', 'firm']),
    applicant: indexByHeader(headers, ['applicant']),
    registrant: indexByHeader(headers, ['registrant']),
    formulation: indexByHeader(headers, ['formulation', 'concentration', 'strength']),
    generic: indexByHeader(headers, ['generic', 'active ingredient', 'common name']),
    manufacturer: indexByHeader(headers, ['manufacturer', 'exporter', 'source']),
    registration: indexByHeader(headers, ['registration', 'regn', 'reg.']),
    validity: indexByHeader(headers, ['valid', 'expiry', 'status']),
    uses: indexByHeader(headers, ['uses', 'crop', 'pest', 'recommended'])
  };

  const products = [];
  const companies = new Map();
  const ingredients = new Map();
  const groups = new Map();
  const seen = new Set();

  dataRows.forEach((row, idx) => {
    const values = row.values;
    const rowText = values.join(' | ');
    if (!rowText || rowText.length < 5) return;
    if (/registered product list|department of plant protection|form-?1|form-?16|form-?17/i.test(rowText) && values.filter(Boolean).length < 4) return;

    const productName = clean(guessProductName(values, indexes));
    if (!productName || /^s\.?\s*no\.?$/i.test(productName) || /product name/i.test(productName)) return;

    const companyName = clean(guessCompany(values, indexes));
    const formulationText = clean([pick(values, indexes.generic), pick(values, indexes.formulation)].filter(Boolean).join(' ')) || rowText;
    const ingredientName = extractIngredient(formulationText);
    const info = detectIngredientInfo(ingredientName, rowText);
    const companyId = slug(companyName);
    const ingredientId = slug(ingredientName);
    const baseId = slug(`${productName}-${companyName}-${ingredientName}`);
    let productId = baseId;
    let counter = 2;
    while (seen.has(productId)) productId = `${baseId}-${counter++}`;
    seen.add(productId);

    const registrationNo = pick(values, indexes.registration);
    const status = pick(values, indexes.validity) || 'Official DPP imported - verify latest label and registration before use';
    const manufacturer = pick(values, indexes.manufacturer);
    const usesRaw = pick(values, indexes.uses);
    const targets = splitUses(usesRaw || rowText).filter(x => !x.toLowerCase().includes(companyName.toLowerCase())).slice(0, 8);

    const product = {
      id: productId,
      name: productName,
      companyId,
      company: companyName,
      category: info.category,
      ingredient: ingredientName,
      ingredientId,
      group: info.group,
      formulation: pick(values, indexes.formulation) || extractFormulation(formulationText),
      concentration: extractFormulation(formulationText),
      registrationNo,
      manufacturer,
      uses: usesRaw,
      targets,
      crops: [],
      packs: [],
      rating: 4,
      status,
      source: 'DPP Registered Product List',
      sourceSheet: row.sheetName,
      sourceRow: row.rowNumber,
      image: productImageFor(info.category),
      raw: Object.fromEntries(values.map((v, i) => [`col_${i + 1}${headers[i] ? '_' + slug(headers[i]) : ''}`, v]).filter(([, v]) => v))
    };
    products.push(product);

    if (!companies.has(companyId)) {
      companies.set(companyId, {
        id: companyId,
        name: companyName,
        initials: companyName.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'PK',
        logo: '/assets/companies/generic-company.svg',
        focus: 'DPP registered pesticide importer/company record',
        count: 0,
        source: 'DPP Registered Product List',
        address: companyName
      });
    }
    companies.get(companyId).count += 1;

    if (!ingredients.has(ingredientId)) {
      ingredients.set(ingredientId, {
        id: ingredientId,
        name: ingredientName,
        group: info.group,
        category: info.category,
        code: info.code,
        image: `/assets/ingredients/${ingredientId}.svg`,
        action: 'Verify mode of action from IRAC/FRAC/HRAC and official label',
        targets: [],
        crops: [],
        source: 'DPP import + local chemistry mapping'
      });
    }
    targets.forEach(t => {
      if (!ingredients.get(ingredientId).targets.includes(t)) ingredients.get(ingredientId).targets.push(t);
    });

    const groupId = slug(info.group);
    if (!groups.has(groupId)) {
      groups.set(groupId, {
        id: groupId,
        name: info.group,
        category: info.category,
        code: info.code,
        productCount: 0,
        source: 'Generated from imported DPP products'
      });
    }
    groups.get(groupId).productCount += 1;
  });

  return {
    products,
    companies: Array.from(companies.values()).sort((a, b) => a.name.localeCompare(b.name)),
    ingredients: Array.from(ingredients.values()).sort((a, b) => a.name.localeCompare(b.name)),
    groups: Array.from(groups.values()).sort((a, b) => a.name.localeCompare(b.name)),
    headerInfo: { headerRowFound: header.index >= 0, headers, indexes }
  };
}

async function main() {
  const arg = process.argv[2] || DEFAULT_DPP_XLSX_URL;
  ensureDir(sourceDir);
  let inputFile;

  if (/^https?:\/\//i.test(arg)) {
    console.log(`Downloading official DPP file:\n${arg}`);
    inputFile = sourceFile;
    await download(arg, inputFile);
  } else {
    inputFile = path.resolve(process.cwd(), arg);
    if (!fs.existsSync(inputFile)) throw new Error(`Input file not found: ${inputFile}`);
  }

  const workbook = readWorkbook(inputFile);
  const rows = flattenRows(workbook);
  const built = buildDatabase(rows);

  fs.writeFileSync(path.join(dataDir, 'master-products.json'), JSON.stringify(built.products, null, 2));
  fs.writeFileSync(path.join(dataDir, 'master-companies.json'), JSON.stringify(built.companies, null, 2));
  fs.writeFileSync(path.join(dataDir, 'master-ingredients.json'), JSON.stringify(built.ingredients, null, 2));
  fs.writeFileSync(path.join(dataDir, 'master-chemical-groups.json'), JSON.stringify(built.groups, null, 2));
  fs.writeFileSync(path.join(dataDir, 'master-source-meta.json'), JSON.stringify({
    sourceName: 'Department of Plant Protection Pakistan',
    officialPage: OFFICIAL_DPP_PAGE,
    officialExcel: DEFAULT_DPP_XLSX_URL,
    importedAt: new Date().toISOString(),
    importedFrom: /^https?:\/\//i.test(arg) ? arg : inputFile,
    importedProducts: built.products.length,
    importedCompanies: built.companies.length,
    importedIngredients: built.ingredients.length,
    importedChemicalGroups: built.groups.length,
    status: 'Imported. Verify product labels, registration validity, doses, PHI and REI before public use.',
    headerInfo: built.headerInfo
  }, null, 2));

  console.log('\nDPP master database generated successfully.');
  console.log(`Products: ${built.products.length}`);
  console.log(`Companies: ${built.companies.length}`);
  console.log(`Active ingredients: ${built.ingredients.length}`);
  console.log(`Chemical groups: ${built.groups.length}`);
  console.log('\nNow run: npm start');
}

main().catch(error => {
  console.error('\nImport failed:', error.message);
  console.error('\nFix:');
  console.error('1. Make sure internet is available, then run: npm run import:dpp');
  console.error('2. Or download the official DPP Excel manually from the DPP page and run:');
  console.error('   npm run import:dpp -- ./data/source/dpp-registered-products.xlsx');
  process.exit(1);
});
