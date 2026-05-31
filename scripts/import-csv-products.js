#!/usr/bin/env node
/*
  Import additional Pakistan pesticide products into data/local-products.json.
  Usage:
    1) Download/export your official DPP Excel as CSV.
    2) Put it in this project, for example: data/dpp-products.csv
    3) Run: node scripts/import-csv-products.js data/dpp-products.csv

  This lightweight importer uses simple CSV parsing and tries common column names:
  product/trade/brand name, company/importer/registrant, active ingredient, formulation, category.
  After import, restart npm start.
*/
const fs = require('fs');
const path = require('path');

const input = process.argv[2];
if (!input) {
  console.error('Please provide a CSV file path. Example: node scripts/import-csv-products.js data/dpp-products.csv');
  process.exit(1);
}

function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'product';
}

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quote = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (ch === '"' && quote && next === '"') { cell += '"'; i++; continue; }
    if (ch === '"') { quote = !quote; continue; }
    if (ch === ',' && !quote) { row.push(cell.trim()); cell = ''; continue; }
    if ((ch === '\n' || ch === '\r') && !quote) {
      if (cell || row.length) { row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      if (ch === '\r' && next === '\n') i++;
      continue;
    }
    cell += ch;
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows.filter(r => r.some(Boolean));
}

function findCol(headers, names) {
  const lower = headers.map(h => h.toLowerCase());
  for (const n of names) {
    const idx = lower.findIndex(h => h.includes(n));
    if (idx !== -1) return idx;
  }
  return -1;
}

const csv = fs.readFileSync(input, 'utf8');
const rows = parseCSV(csv);
const headers = rows.shift() || [];
const col = {
  name: findCol(headers, ['product', 'trade', 'brand', 'name']),
  company: findCol(headers, ['company', 'registrant', 'importer', 'formulator']),
  ingredient: findCol(headers, ['active ingredient', 'common name', 'ingredient']),
  formulation: findCol(headers, ['formulation', 'form', 'concentration']),
  category: findCol(headers, ['category', 'type', 'kind'])
};
const existingPath = path.join(__dirname, '..', 'data', 'local-products.json');
const existing = fs.existsSync(existingPath) ? JSON.parse(fs.readFileSync(existingPath, 'utf8')) : [];
const imported = [];
for (const r of rows) {
  const name = r[col.name] || '';
  if (!name || name.length < 2) continue;
  const company = r[col.company] || 'Unknown Company';
  const ingredient = r[col.ingredient] || 'Verify active ingredient';
  const formulation = r[col.formulation] || 'Verify formulation';
  const category = r[col.category] || 'Pesticide';
  imported.push({
    id: slug(`${name}-${company}`).slice(0, 80),
    name,
    companyId: slug(company).slice(0, 60),
    company,
    category,
    ingredient,
    ingredientId: slug(ingredient).slice(0, 60),
    group: 'Verify chemical group',
    formulation,
    concentration: formulation,
    image: '/assets/products/generic-product.svg',
    targets: [], crops: [], packs: [], rating: 4,
    status: 'Imported from CSV - verify official label and classification'
  });
}
const merged = [...existing.filter(p => !imported.some(x => x.id === p.id)), ...imported];
fs.writeFileSync(existingPath, JSON.stringify(merged, null, 2));
console.log(`Imported ${imported.length} products. Total local products: ${merged.length}`);
