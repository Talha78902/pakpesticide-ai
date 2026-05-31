# PakPesticide AI — Full Stack Pakistan Pesticide Intelligence Platform

This project is a Node.js + Express + HTML/CSS/JavaScript full-stack website for a pesticide intelligence platform focused on Pakistan.

## What is included

- Express backend API
- Static frontend dashboard
- Product, company, active ingredient, pest and disease search
- Active Ingredient → Chemical Group → Commercial Products structure
- Alternatives finder
- Product comparison
- Floating AI assistant with local fallback
- Evyol Group Pakistan on homepage
- Evyol sub-companies:
  - Solvay Private Limited
  - Combagro
  - Kanzo Ag
  - Certus Seeds
- DPP master database importer for official Pakistan registered pesticide data

## Run locally

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

## Build the real master database from official DPP data

The project includes a script that downloads and imports the Department of Plant Protection Pakistan registered pesticide Excel file.

```bash
npm run import:dpp
```

Then restart the server:

```bash
npm start
```

The importer generates:

```text
data/master-products.json
data/master-companies.json
data/master-ingredients.json
data/master-chemical-groups.json
data/master-source-meta.json
```

## If automatic download fails

1. Download the official registered pesticide Excel file from the DPP page.
2. Put it here:

```text
data/source/dpp-registered-products.xlsx
```

3. Run:

```bash
npm run import:dpp -- ./data/source/dpp-registered-products.xlsx
```

## API routes

```text
GET  /api/health
GET  /api/dashboard
GET  /api/database
GET  /api/master/status
GET  /api/products
GET  /api/companies
GET  /api/ingredients
GET  /api/search?q=imidacloprid
GET  /api/company/evyol-group
GET  /api/company/fmc
GET  /api/alternatives/:productId
POST /api/chat
POST /api/admin/products
```

## Important safety note

This project can organize official data, but pesticide advice must always be verified using:

- official DPP registration data
- official product label
- local agriculture extension recommendations
- PHI, REI, dose and PPE requirements

Do not publish spray recommendations without expert verification.
