// PakPesticide AI seed database
// Important: This is an expandable local database. Verify product registrations, labels, doses, PHI/REI and pack sizes before public commercial use.

const categories = [
  { id:'insecticide', name:'Insecticides', icon:'🐛', count:850, image:'/assets/categories/insecticides.svg', desc:'Sucking and chewing pest control products.' },
  { id:'fungicide', name:'Fungicides', icon:'🍂', count:650, image:'/assets/categories/fungicides.svg', desc:'Disease control for fungal and oomycete pathogens.' },
  { id:'herbicide', name:'Herbicides', icon:'🌿', count:450, image:'/assets/categories/herbicides.svg', desc:'Pre and post-emergence weed management.' },
  { id:'acaricide', name:'Acaricides', icon:'🕷️', count:220, image:'/assets/categories/acaricides.svg', desc:'Specialized mite management products.' },
  { id:'nematicide', name:'Nematicides', icon:'🪱', count:120, image:'/assets/categories/nematicides.svg', desc:'Soil pest and nematode management.' },
  { id:'bio-pesticide', name:'Bio-Pesticides', icon:'🧬', count:150, image:'/assets/categories/bio-pesticides.svg', desc:'Biological and microbial crop protection.' },
  { id:'pgr', name:'PGRs', icon:'🌱', count:100, image:'/assets/categories/pgrs.svg', desc:'Plant growth regulators and crop enhancers.' },
  { id:'fertilizer', name:'Fertilizers', icon:'💧', count:300, image:'/assets/categories/fertilizers.svg', desc:'Macro, micro and specialty plant nutrition.' }
];

const hierarchy = [
  { category:'Insecticides', groups:[
    { group:'Neonicotinoids', code:'IRAC 4A', ingredients:['Imidacloprid','Acetamiprid','Thiamethoxam'] },
    { group:'Pyrethroids', code:'IRAC 3A', ingredients:['Lambda-Cyhalothrin','Cypermethrin','Deltamethrin','Bifenthrin'] },
    { group:'Phenylpyrazoles', code:'IRAC 2B', ingredients:['Fipronil'] },
    { group:'Diamides', code:'IRAC 28', ingredients:['Chlorantraniliprole','Cyantraniliprole'] },
    { group:'Spinosyns', code:'IRAC 5', ingredients:['Spinosad','Spinetoram'] },
    { group:'Avermectins', code:'IRAC 6', ingredients:['Emamectin Benzoate','Abamectin'] },
    { group:'Organophosphates', code:'IRAC 1B', ingredients:['Chlorpyrifos','Profenofos','Acephate'] }
  ]},
  { category:'Fungicides', groups:[
    { group:'Triazoles', code:'FRAC 3', ingredients:['Difenoconazole','Tebuconazole','Propiconazole','Hexaconazole'] },
    { group:'Strobilurins', code:'FRAC 11', ingredients:['Azoxystrobin','Pyraclostrobin','Trifloxystrobin'] },
    { group:'Dithiocarbamates', code:'FRAC M03', ingredients:['Mancozeb','Propineb'] },
    { group:'Phenylamides', code:'FRAC 4', ingredients:['Metalaxyl-M'] },
    { group:'Phosphonates', code:'FRAC 33', ingredients:['Fosetyl-Aluminium'] },
    { group:'Phenylpyrroles', code:'FRAC 12', ingredients:['Fludioxonil'] },
    { group:'Antibiotic Fungicides', code:'FRAC U18', ingredients:['Validamycin'] }
  ]},
  { category:'Herbicides', groups:[
    { group:'Glycines', code:'HRAC 9', ingredients:['Glyphosate'] },
    { group:'Bipyridyliums', code:'HRAC 22', ingredients:['Paraquat'] },
    { group:'Chloroacetamides', code:'HRAC 15', ingredients:['S-Metolachlor'] },
    { group:'Phenoxy Herbicides', code:'HRAC 4', ingredients:['2,4-D'] },
    { group:'Ureas', code:'HRAC 5', ingredients:['Linuron'] },
    { group:'Sulfonylureas', code:'HRAC 2', ingredients:['Metsulfuron-Methyl'] }
  ]},
  { category:'Fertilizers & Seeds', groups:[
    { group:'Specialty Fertilizers', code:'NPK / Specialty', ingredients:['Humic Acid + Potash','Sulphur + Potash','Nitrogen + Potassium','Urea Phosphate','Ammonium Sulphate'] },
    { group:'Hybrid Seeds', code:'Seed', ingredients:['Hybrid Maize','Hybrid Bottle Gourd','Wheat Seed','Canola Seed'] }
  ]}
];

const ingredients = [
  { id:'imidacloprid', name:'Imidacloprid', group:'Neonicotinoids', category:'Insecticide', code:'IRAC 4A', formula:'C₉H₁₀ClN₅O₂', action:'Systemic, contact and stomach action', image:'/assets/ingredients/imidacloprid.svg', targets:['Whitefly','Aphids','Jassids','Thrips'], crops:['Cotton','Rice','Vegetables','Orchards'] },
  { id:'acetamiprid', name:'Acetamiprid', group:'Neonicotinoids', category:'Insecticide', code:'IRAC 4A', formula:'C₁₀H₁₁ClN₄', action:'Systemic insect control', image:'/assets/ingredients/acetamiprid.svg', targets:['Whitefly','Aphids','Thrips'], crops:['Cotton','Vegetables','Fruit crops'] },
  { id:'thiamethoxam', name:'Thiamethoxam', group:'Neonicotinoids', category:'Insecticide', code:'IRAC 4A', formula:'C₈H₁₀ClN₅O₃S', action:'Systemic seed and foliar insecticide', image:'/assets/ingredients/thiamethoxam.svg', targets:['Sucking pests','Whitefly','Aphids'], crops:['Cotton','Vegetables','Field crops'] },
  { id:'lambda-cyhalothrin', name:'Lambda-Cyhalothrin', group:'Pyrethroids', category:'Insecticide', code:'IRAC 3A', formula:'C₂₃H₁₉ClF₃NO₃', action:'Fast contact and stomach action', image:'/assets/ingredients/lambda-cyhalothrin.svg', targets:['Bollworms','Armyworm','Jassids'], crops:['Cotton','Maize','Rice','Vegetables'] },
  { id:'cypermethrin', name:'Cypermethrin', group:'Pyrethroids', category:'Insecticide', code:'IRAC 3A', formula:'C₂₂H₁₉Cl₂NO₃', action:'Contact and stomach poison', image:'/assets/ingredients/cypermethrin.svg', targets:['Bollworms','Leaf folders','Armyworm'], crops:['Cotton','Rice','Vegetables'] },
  { id:'bifenthrin', name:'Bifenthrin', group:'Pyrethroids', category:'Insecticide', code:'IRAC 3A', formula:'C₂₃H₂₂ClF₃O₂', action:'Contact insecticide/acaricide', image:'/assets/ingredients/bifenthrin.svg', targets:['Mites','Whitefly','Bollworms'], crops:['Cotton','Vegetables','Orchards'] },
  { id:'fipronil', name:'Fipronil', group:'Phenylpyrazoles', category:'Insecticide', code:'IRAC 2B', formula:'C₁₂H₄Cl₂F₆N₄OS', action:'GABA-gated chloride channel blocker', image:'/assets/ingredients/fipronil.svg', targets:['Termites','Stem borer','Plant hoppers'], crops:['Rice','Sugarcane','Soil treatment'] },
  { id:'emamectin-benzoate', name:'Emamectin Benzoate', group:'Avermectins', category:'Insecticide', code:'IRAC 6', formula:'C₅₆H₈₁NO₁₅', action:'Translaminar larval control', image:'/assets/ingredients/emamectin-benzoate.svg', targets:['Fall armyworm','Bollworms','Leaf folder'], crops:['Maize','Cotton','Rice','Vegetables'] },
  { id:'abamectin', name:'Abamectin', group:'Avermectins', category:'Acaricide', code:'IRAC 6', formula:'Avermectin B1 mixture', action:'Translaminar insecticide/acaricide', image:'/assets/ingredients/abamectin.svg', targets:['Mites','Leaf miners','Thrips'], crops:['Vegetables','Orchards','Cotton'] },
  { id:'chlorantraniliprole', name:'Chlorantraniliprole', group:'Diamides', category:'Insecticide', code:'IRAC 28', formula:'C₁₈H₁₄BrCl₂N₅O₂', action:'Ryanodine receptor activity', image:'/assets/ingredients/chlorantraniliprole.svg', targets:['Stem borer','Leaf folder','Fruit borer'], crops:['Rice','Maize','Vegetables'] },
  { id:'spinetoram', name:'Spinetoram', group:'Spinosyns', category:'Insecticide', code:'IRAC 5', formula:'Spinosyn J/L mixture', action:'Nicotinic acetylcholine receptor allosteric activator', image:'/assets/ingredients/spinetoram.svg', targets:['Thrips','Fruit borer','Leaf folder'], crops:['Cotton','Vegetables','Orchards'] },
  { id:'difenoconazole', name:'Difenoconazole', group:'Triazoles', category:'Fungicide', code:'FRAC 3', formula:'C₁₉H₁₇Cl₂N₃O₃', action:'Systemic protective and curative action', image:'/assets/ingredients/difenoconazole.svg', targets:['Leaf spot','Rust','Powdery mildew'], crops:['Wheat','Rice','Mango','Vegetables'] },
  { id:'tebuconazole', name:'Tebuconazole', group:'Triazoles', category:'Fungicide', code:'FRAC 3', formula:'C₁₆H₂₂ClN₃O', action:'Systemic DMI fungicide', image:'/assets/ingredients/tebuconazole.svg', targets:['Rust','Loose smut','Leaf spots'], crops:['Wheat','Rice','Vegetables'] },
  { id:'azoxystrobin', name:'Azoxystrobin', group:'Strobilurins', category:'Fungicide', code:'FRAC 11', formula:'C₂₂H₁₇N₃O₅', action:'Systemic and translaminar action', image:'/assets/ingredients/azoxystrobin.svg', targets:['Sheath blight','Rust','Leaf spots'], crops:['Rice','Wheat','Vegetables'] },
  { id:'mancozeb', name:'Mancozeb', group:'Dithiocarbamates', category:'Fungicide', code:'FRAC M03', formula:'Multi-site EBDC', action:'Protective contact fungicide', image:'/assets/ingredients/mancozeb.svg', targets:['Early blight','Late blight','Downy mildew'], crops:['Potato','Tomato','Vegetables'] },
  { id:'fosetyl-aluminium', name:'Fosetyl-Aluminium', group:'Phosphonates', category:'Fungicide', code:'FRAC 33', formula:'C₆H₁₈AlO₉P₃', action:'Systemic oomycete control', image:'/assets/ingredients/fosetyl-aluminium.svg', targets:['Downy mildew','Phytophthora','Root rot'], crops:['Vegetables','Orchards','Nursery crops'] },
  { id:'validamycin-fludioxonil', name:'Validamycin + Fludioxonil', group:'Antibiotic + Phenylpyrrole', category:'Fungicide', code:'FRAC U18 + 12', formula:'Mixture', action:'Seed treatment and disease suppression', image:'/assets/ingredients/validamycin-fludioxonil.svg', targets:['Rhizoctonia','Seed rot','Soil-borne fungi'], crops:['Potato','Vegetables','Seed treatment'] },
  { id:'glyphosate', name:'Glyphosate', group:'Glycines', category:'Herbicide', code:'HRAC 9', formula:'C₃H₈NO₅P', action:'Non-selective systemic herbicide', image:'/assets/ingredients/glyphosate.svg', targets:['Annual weeds','Perennial weeds','Grasses'], crops:['Orchards','Non-crop','Pre-sowing'] },
  { id:'paraquat', name:'Paraquat', group:'Bipyridyliums', category:'Herbicide', code:'HRAC 22', formula:'C₁₂H₁₄N₂', action:'Non-selective contact herbicide', image:'/assets/ingredients/paraquat.svg', targets:['Broadleaf weeds','Grasses'], crops:['Non-crop','Orchards','Pre-sowing'] },
  { id:'linuron', name:'Linuron', group:'Ureas', category:'Herbicide', code:'HRAC 5', formula:'C₉H₁₀Cl₂N₂O₂', action:'Photosystem II inhibitor', image:'/assets/ingredients/linuron.svg', targets:['Broadleaf weeds','Annual grasses'], crops:['Potato','Vegetables','Field crops'] },
  { id:'humic-acid-potash', name:'Humic Acid + Potash', group:'Specialty Fertilizers', category:'Fertilizer', code:'Nutrition', formula:'Blend', action:'Soil conditioning and potassium support', image:'/assets/ingredients/humic-acid-potash.svg', targets:['Soil health','Root growth'], crops:['All crops'] },
  { id:'sulphur-potash', name:'Sulphur + Potash', group:'Specialty Fertilizers', category:'Fertilizer', code:'Nutrition', formula:'S + K blend', action:'Soil pH and potassium support', image:'/assets/ingredients/sulphur-potash.svg', targets:['Soil amendment','Potassium deficiency'], crops:['Field crops','Vegetables','Orchards'] },
  { id:'hybrid-seed', name:'Hybrid Seed', group:'Hybrid Seeds', category:'Seed', code:'Seed', formula:'Genetic material', action:'High-yield crop seed', image:'/assets/ingredients/hybrid-seed.svg', targets:['Yield improvement'], crops:['Maize','Vegetables','Wheat','Canola'] }
];

const companies = [
  { id:'syngenta', name:'Syngenta Pakistan', aliases:['Syngenta'], logo:'/assets/companies/syngenta.svg', initials:'SYN', count:46, color:'#0f766e', focus:'Seeds, insecticides, fungicides, herbicides' },
  { id:'bayer', name:'Bayer CropScience Pakistan', aliases:['Bayer Pakistan','Bayer'], logo:'/assets/companies/bayer.svg', initials:'BAY', count:38, color:'#166534', focus:'Crop science and seed protection' },
  { id:'basf', name:'BASF Pakistan', aliases:['BASF'], logo:'/assets/companies/basf.svg', initials:'BASF', count:31, color:'#111827', focus:'Fungicides and crop solutions' },
  { id:'fmc', name:'FMC Pakistan', aliases:['FMC'], logo:'/assets/companies/fmc.svg', initials:'FMC', count:29, color:'#b91c1c', focus:'Insecticide and herbicide technology' },
  { id:'evyol-group', name:'Evyol Group Pakistan', aliases:['Evyol','Evyol Group'], logo:'/assets/companies/evyol-group.svg', initials:'EVYOL', count:42, color:'#087335', focus:'Crop care, seeds, fertilizers and B2B solutions', children:['solvay','combagro','kanzo-ag','certus-seeds'] },
  { id:'engro', name:'Engro Corporation', aliases:['Engro Fertilizers','Engro'], logo:'/assets/companies/engro.svg', initials:'ENG', count:20, color:'#047857', focus:'Fertilizer and farmer solutions' },
  { id:'four-brothers', name:'Four Brothers', aliases:['Four Brothers Pakistan'], logo:'/assets/companies/four-brothers.svg', initials:'4B', count:54, color:'#1d4ed8', focus:'Crop protection and plant nutrition' },
  { id:'tara', name:'Tara Group', aliases:['Tara'], logo:'/assets/companies/tara.svg', initials:'TARA', count:60, color:'#15803d', focus:'Local crop protection portfolio' },
  { id:'arysta', name:'Arysta LifeScience', aliases:['Arysta'], logo:'/assets/companies/arysta.svg', initials:'ARY', count:24, color:'#1e40af', focus:'Crop protection products' },
  { id:'ali-akbar', name:'Ali Akbar Group', aliases:['Ali Akbar'], logo:'/assets/companies/ali-akbar.svg', initials:'AAG', count:52, color:'#92400e', focus:'Agribusiness and pesticide distribution' },
  { id:'ici', name:'ICI Pakistan', aliases:['ICI'], logo:'/assets/companies/ici.svg', initials:'ICI', count:18, color:'#1d4ed8', focus:'Agriculture and specialty products' },
  { id:'solvay', parentId:'evyol-group', name:'Solvay Private Limited', aliases:['Solvay','Solvay Pakistan'], logo:'/assets/companies/solvay.svg', initials:'SOL', count:12, color:'#0f766e', focus:'Evyol Group crop protection company' },
  { id:'combagro', parentId:'evyol-group', name:'Combagro', aliases:['Combagro Pakistan'], logo:'/assets/companies/combagro.svg', initials:'COM', count:15, color:'#16a34a', focus:'Evyol Group crop care, fertilizer and agriculture solutions' },
  { id:'kanzo-ag', parentId:'evyol-group', name:'Kanzo Ag', aliases:['Kanzo AG','Kanzo'], logo:'/assets/companies/kanzo-ag.svg', initials:'KANZO', count:18, color:'#065f46', focus:'Flagship Evyol Group crop protection company' },
  { id:'certus-seeds', parentId:'evyol-group', name:'Certus Seeds', aliases:['Certus','Kanzo Quality Seeds'], logo:'/assets/companies/certus-seeds.svg', initials:'CERTUS', count:10, color:'#65a30d', focus:'Evyol Group seed company' }
];

const products = [
  // Syngenta
  { id:'karate-zeon-5-cs', name:'Karate Zeon 5 CS', companyId:'syngenta', company:'Syngenta Pakistan', category:'Insecticide', ingredient:'Lambda-Cyhalothrin', ingredientId:'lambda-cyhalothrin', group:'Pyrethroids', formulation:'5 CS', concentration:'Lambda-Cyhalothrin 5% CS', image:'/assets/products/karate-zeon-5-cs.svg', targets:['Bollworms','Armyworm','Jassids'], crops:['Cotton','Maize','Rice'], packs:['100 ml','250 ml','1 L'], rating:4.7, status:'Seed data - verify label' },
  { id:'proclaim-19-ec', name:'Proclaim 1.9 EC', companyId:'syngenta', company:'Syngenta Pakistan', category:'Insecticide', ingredient:'Emamectin Benzoate', ingredientId:'emamectin-benzoate', group:'Avermectins', formulation:'1.9 EC', concentration:'Emamectin Benzoate 1.9% EC', image:'/assets/products/proclaim-19-ec.svg', targets:['Fall armyworm','Bollworms','Leaf folder'], crops:['Maize','Cotton','Rice','Vegetables'], packs:['100 ml','250 ml'], rating:4.8, status:'Seed data - verify label' },
  { id:'amistar-top-325-sc', name:'Amistar Top 325 SC', companyId:'syngenta', company:'Syngenta Pakistan', category:'Fungicide', ingredient:'Azoxystrobin + Difenoconazole', ingredientId:'azoxystrobin', group:'Strobilurins + Triazoles', formulation:'325 SC', concentration:'Azoxystrobin + Difenoconazole', image:'/assets/products/amistar-top-325-sc.svg', targets:['Rust','Leaf spot','Sheath blight'], crops:['Wheat','Rice','Vegetables'], packs:['100 ml','250 ml'], rating:4.6, status:'Seed data - verify label' },
  { id:'ridomil-gold', name:'Ridomil Gold', companyId:'syngenta', company:'Syngenta Pakistan', category:'Fungicide', ingredient:'Metalaxyl-M + Mancozeb', ingredientId:'mancozeb', group:'Phenylamides + Dithiocarbamates', formulation:'WG/WP', concentration:'Metalaxyl-M + Mancozeb', image:'/assets/products/ridomil-gold.svg', targets:['Downy mildew','Late blight','Damping-off'], crops:['Potato','Vegetables','Grapes'], packs:['250 g','500 g'], rating:4.6, status:'Seed data - verify label' },
  { id:'gramoxone', name:'Gramoxone', companyId:'syngenta', company:'Syngenta Pakistan', category:'Herbicide', ingredient:'Paraquat', ingredientId:'paraquat', group:'Bipyridyliums', formulation:'SL', concentration:'Paraquat dichloride', image:'/assets/products/gramoxone.svg', targets:['Grasses','Broadleaf weeds'], crops:['Orchards','Non-crop'], packs:['1 L','4 L'], rating:4.1, status:'Check current regulatory status before use' },

  // Bayer
  { id:'confidor-200-sl', name:'Confidor 200 SL', companyId:'bayer', company:'Bayer Pakistan', category:'Insecticide', ingredient:'Imidacloprid', ingredientId:'imidacloprid', group:'Neonicotinoids', formulation:'200 SL', concentration:'Imidacloprid 200 g/L', image:'/assets/products/confidor-200-sl.svg', targets:['Whitefly','Aphids','Jassids'], crops:['Cotton','Vegetables','Orchards'], packs:['100 ml','250 ml','500 ml'], rating:4.8, status:'Seed data - verify label' },
  { id:'aliette-80-wdg', name:'Aliette 80 WDG', companyId:'bayer', company:'Bayer Pakistan', category:'Fungicide', ingredient:'Fosetyl-Aluminium', ingredientId:'fosetyl-aluminium', group:'Phosphonates', formulation:'80 WDG', concentration:'Fosetyl-Aluminium 80% WDG', image:'/assets/products/aliette-80-wdg.svg', targets:['Downy mildew','Phytophthora'], crops:['Vegetables','Orchards'], packs:['250 g','500 g'], rating:4.5, status:'Seed data - verify label' },
  { id:'antracol-70-wp', name:'Antracol 70 WP', companyId:'bayer', company:'Bayer Pakistan', category:'Fungicide', ingredient:'Propineb', ingredientId:'mancozeb', group:'Dithiocarbamates', formulation:'70 WP', concentration:'Propineb 70% WP', image:'/assets/products/antracol-70-wp.svg', targets:['Early blight','Late blight','Leaf spots'], crops:['Potato','Tomato','Vegetables'], packs:['250 g','500 g'], rating:4.4, status:'Seed data - verify label' },
  { id:'nativo', name:'Nativo', companyId:'bayer', company:'Bayer Pakistan', category:'Fungicide', ingredient:'Tebuconazole + Trifloxystrobin', ingredientId:'tebuconazole', group:'Triazoles + Strobilurins', formulation:'WG', concentration:'Combination fungicide', image:'/assets/products/nativo.svg', targets:['Rust','Powdery mildew','Leaf spots'], crops:['Rice','Wheat','Vegetables'], packs:['100 g','250 g'], rating:4.5, status:'Seed data - verify label' },
  { id:'regent', name:'Regent', companyId:'bayer', company:'Bayer Pakistan', category:'Insecticide', ingredient:'Fipronil', ingredientId:'fipronil', group:'Phenylpyrazoles', formulation:'GR/SC', concentration:'Fipronil', image:'/assets/products/regent.svg', targets:['Stem borer','Termites','Hoppers'], crops:['Rice','Sugarcane','Vegetables'], packs:['1 kg','250 ml'], rating:4.3, status:'Seed data - verify label' },

  // BASF
  { id:'cabrio-top', name:'Cabrio Top', companyId:'basf', company:'BASF Pakistan', category:'Fungicide', ingredient:'Pyraclostrobin + Metiram', ingredientId:'azoxystrobin', group:'Strobilurins + Dithiocarbamates', formulation:'WG', concentration:'Combination fungicide', image:'/assets/products/cabrio-top.svg', targets:['Blights','Mildew','Leaf spots'], crops:['Potato','Vegetables','Grapes'], packs:['250 g','500 g'], rating:4.4, status:'Seed data - verify label' },
  { id:'acrobat-mz', name:'Acrobat MZ', companyId:'basf', company:'BASF Pakistan', category:'Fungicide', ingredient:'Dimethomorph + Mancozeb', ingredientId:'mancozeb', group:'CAA + Dithiocarbamates', formulation:'WP/WG', concentration:'Combination fungicide', image:'/assets/products/acrobat-mz.svg', targets:['Late blight','Downy mildew'], crops:['Potato','Vegetables'], packs:['250 g','500 g'], rating:4.5, status:'Seed data - verify label' },
  { id:'basagran', name:'Basagran', companyId:'basf', company:'BASF Pakistan', category:'Herbicide', ingredient:'Bentazone', ingredientId:'glyphosate', group:'Benzothiadiazinones', formulation:'SL', concentration:'Bentazone', image:'/assets/products/basagran.svg', targets:['Broadleaf weeds','Sedges'], crops:['Rice','Maize','Pulses'], packs:['1 L'], rating:4.0, status:'Seed data - verify label' },

  // FMC
  { id:'coragen-20-sc', name:'Coragen 20 SC', companyId:'fmc', company:'FMC Pakistan', category:'Insecticide', ingredient:'Chlorantraniliprole', ingredientId:'chlorantraniliprole', group:'Diamides', formulation:'20 SC', concentration:'Chlorantraniliprole 20% SC', image:'/assets/products/coragen-20-sc.svg', targets:['Stem borer','Fruit borer','Leaf folder'], crops:['Rice','Maize','Vegetables'], packs:['50 ml','100 ml','250 ml'], rating:4.9, status:'Seed data - verify label' },
  { id:'altacor', name:'Altacor', companyId:'fmc', company:'FMC Pakistan', category:'Insecticide', ingredient:'Chlorantraniliprole', ingredientId:'chlorantraniliprole', group:'Diamides', formulation:'WG', concentration:'Chlorantraniliprole', image:'/assets/products/altacor.svg', targets:['Fruit borer','Bollworms','Leaf folder'], crops:['Cotton','Vegetables','Rice'], packs:['50 g','100 g'], rating:4.8, status:'Seed data - verify label' },
  { id:'benevia', name:'Benevia', companyId:'fmc', company:'FMC Pakistan', category:'Insecticide', ingredient:'Cyantraniliprole', ingredientId:'chlorantraniliprole', group:'Diamides', formulation:'OD', concentration:'Cyantraniliprole', image:'/assets/products/benevia.svg', targets:['Whitefly','Thrips','Fruit borer'], crops:['Vegetables','Cotton'], packs:['100 ml','250 ml'], rating:4.6, status:'Seed data - verify label' },
  { id:'talstar', name:'Talstar', companyId:'fmc', company:'FMC Pakistan', category:'Insecticide', ingredient:'Bifenthrin', ingredientId:'bifenthrin', group:'Pyrethroids', formulation:'EC', concentration:'Bifenthrin', image:'/assets/products/talstar.svg', targets:['Mites','Whitefly','Bollworms'], crops:['Cotton','Vegetables','Orchards'], packs:['250 ml','1 L'], rating:4.2, status:'Seed data - verify label' },

  // Other Pakistani companies
  { id:'imidagold-20-sl', name:'ImidaGold 20 SL', companyId:'tara', company:'Tara Group', category:'Insecticide', ingredient:'Imidacloprid', ingredientId:'imidacloprid', group:'Neonicotinoids', formulation:'20 SL', concentration:'Imidacloprid 20% SL', image:'/assets/products/imidagold-20-sl.svg', targets:['Whitefly','Jassids','Aphids'], crops:['Cotton','Vegetables'], packs:['250 ml','500 ml'], rating:4.4, status:'Seed data - verify label' },
  { id:'mospilan-20-sp', name:'Mospilan 20 SP', companyId:'arysta', company:'Arysta LifeScience', category:'Insecticide', ingredient:'Acetamiprid', ingredientId:'acetamiprid', group:'Neonicotinoids', formulation:'20 SP', concentration:'Acetamiprid 20% SP', image:'/assets/products/mospilan-20-sp.svg', targets:['Whitefly','Aphids','Thrips'], crops:['Cotton','Vegetables','Fruit crops'], packs:['100 g','250 g'], rating:4.6, status:'Seed data - verify label' },
  { id:'roundup-480-sl', name:'Roundup 480 SL', companyId:'bayer', company:'Bayer Pakistan', category:'Herbicide', ingredient:'Glyphosate', ingredientId:'glyphosate', group:'Glycines', formulation:'480 SL', concentration:'Glyphosate 480 g/L', image:'/assets/products/roundup-480-sl.svg', targets:['Annual weeds','Perennial weeds'], crops:['Orchards','Non-crop','Pre-sowing'], packs:['1 L','4 L'], rating:4.5, status:'Seed data - verify label' },
  { id:'score-250-ec', name:'Score 250 EC', companyId:'syngenta', company:'Syngenta Pakistan', category:'Fungicide', ingredient:'Difenoconazole', ingredientId:'difenoconazole', group:'Triazoles', formulation:'250 EC', concentration:'Difenoconazole 250 g/L', image:'/assets/products/score-250-ec.svg', targets:['Rust','Leaf spots','Powdery mildew'], crops:['Wheat','Vegetables','Fruit crops'], packs:['100 ml','250 ml'], rating:4.5, status:'Seed data - verify label' },

  // Evyol Group - Kanzo Ag, Solvay, Combagro, Certus Seeds
  { id:'wisdom-80-wdg', name:'Wisdom 80 WDG', companyId:'combagro', parentCompanyId:'evyol-group', company:'Combagro / Evyol Group', category:'Fungicide', ingredient:'Fosetyl-Aluminium', ingredientId:'fosetyl-aluminium', group:'Phosphonates', formulation:'80 WDG', concentration:'Fosetyl-Aluminium 80% WDG', image:'/assets/products/wisdom-80-wdg.svg', targets:['Downy mildew','Phytophthora','Root rot'], crops:['Vegetables','Orchards'], packs:['250 g'], rating:4.4, status:'Public ecommerce listing found - verify official label' },
  { id:'protex-25-fs', name:'Protex 2.5 FS', companyId:'solvay', parentCompanyId:'evyol-group', company:'Solvay / Evyol Group', category:'Fungicide', ingredient:'Validamycin + Fludioxonil', ingredientId:'validamycin-fludioxonil', group:'Antibiotic + Phenylpyrrole', formulation:'2.5 FS', concentration:'Validamycin + Fludioxonil', image:'/assets/products/protex-25-fs.svg', targets:['Seed rot','Rhizoctonia','Soil-borne fungi'], crops:['Potato','Vegetables','Seed treatment'], packs:['500 ml'], rating:4.1, status:'Public ecommerce listing found - verify official label' },
  { id:'lynex-gold-75-wdg', name:'Lynex Gold 75 WDG', companyId:'solvay', parentCompanyId:'evyol-group', company:'Solvay / Evyol Group', category:'Herbicide', ingredient:'Linuron', ingredientId:'linuron', group:'Ureas', formulation:'75 WDG', concentration:'Linuron 75% WDG', image:'/assets/products/lynex-gold-75-wdg.svg', targets:['Broadleaf weeds','Annual grasses'], crops:['Potato','Vegetables'], packs:['250 g'], rating:4.0, status:'Public ecommerce listing found - verify official label' },
  { id:'optill-4l', name:'OPTILL 4 Liter', companyId:'combagro', parentCompanyId:'evyol-group', company:'Combagro / Evyol Group', category:'Fertilizer', ingredient:'Humic Acid + Potash', ingredientId:'humic-acid-potash', group:'Specialty Fertilizers', formulation:'Liquid', concentration:'Humic acid plus potash', image:'/assets/products/optill-4l.svg', targets:['Root growth','Soil health'], crops:['All crops'], packs:['4 L'], rating:4.3, status:'Public ecommerce listing found - verify label' },
  { id:'jestel-10kg', name:'Jestel 10 kg', companyId:'combagro', parentCompanyId:'evyol-group', company:'Combagro / Evyol Group', category:'Fertilizer', ingredient:'Sulphur + Potash', ingredientId:'sulphur-potash', group:'Specialty Fertilizers', formulation:'Granular', concentration:'Sulphur 70% + Potash 10%', image:'/assets/products/jestel-10kg.svg', targets:['Soil amendment','Potassium support'], crops:['Field crops','Vegetables','Orchards'], packs:['10 kg'], rating:4.2, status:'Public ecommerce listing found - verify label' },
  { id:'polar-25kg', name:'Polar 25 kg', companyId:'combagro', parentCompanyId:'evyol-group', company:'Combagro / Evyol Group', category:'Fertilizer', ingredient:'Nitrogen + Potassium', ingredientId:'sulphur-potash', group:'Specialty Fertilizers', formulation:'Granular/Soluble', concentration:'N 13% + K 44%', image:'/assets/products/polar-25kg.svg', targets:['Potassium nutrition'], crops:['All crops'], packs:['25 kg'], rating:4.1, status:'Public ecommerce listing found - verify label' },
  { id:'orville-25kg', name:'Orville 25 kg', companyId:'combagro', parentCompanyId:'evyol-group', company:'Combagro / Evyol Group', category:'Fertilizer', ingredient:'Urea Phosphate', ingredientId:'sulphur-potash', group:'Specialty Fertilizers', formulation:'Soluble', concentration:'N 17% + P 44%', image:'/assets/products/orville-25kg.svg', targets:['Phosphorus nutrition'], crops:['All crops'], packs:['25 kg'], rating:4.1, status:'Public ecommerce listing found - verify label' },
  { id:'prism-50kg', name:'Prism 50 kg', companyId:'combagro', parentCompanyId:'evyol-group', company:'Combagro / Evyol Group', category:'Fertilizer', ingredient:'Ammonium Sulphate', ingredientId:'sulphur-potash', group:'Specialty Fertilizers', formulation:'Granular', concentration:'21-0-0 + 24S', image:'/assets/products/prism-50kg.svg', targets:['Nitrogen and sulphur nutrition'], crops:['All crops'], packs:['50 kg'], rating:4.0, status:'Public ecommerce listing found - verify label' },
  { id:'pyramid-kanzo', name:'Pyramid', companyId:'kanzo-ag', parentCompanyId:'evyol-group', company:'Kanzo Ag / Evyol Group', category:'Insecticide', ingredient:'Brand portfolio item', ingredientId:'imidacloprid', group:'Crop Protection Brand', formulation:'Verify label', concentration:'Verify active ingredient', image:'/assets/products/pyramid-kanzo.svg', targets:['Crop pests'], crops:['Field crops'], packs:['Verify pack'], rating:4.1, status:'Brand example from Evyol page - add label data' },
  { id:'priority-kanzo', name:'Priority', companyId:'kanzo-ag', parentCompanyId:'evyol-group', company:'Kanzo Ag / Evyol Group', category:'Insecticide', ingredient:'Brand portfolio item', ingredientId:'lambda-cyhalothrin', group:'Crop Protection Brand', formulation:'Verify label', concentration:'Verify active ingredient', image:'/assets/products/priority-kanzo.svg', targets:['Crop pests'], crops:['Field crops'], packs:['Verify pack'], rating:4.1, status:'Brand example from Evyol page - add label data' },
  { id:'percept-kanzo', name:'Percept', companyId:'kanzo-ag', parentCompanyId:'evyol-group', company:'Kanzo Ag / Evyol Group', category:'Fungicide', ingredient:'Brand portfolio item', ingredientId:'difenoconazole', group:'Crop Protection Brand', formulation:'Verify label', concentration:'Verify active ingredient', image:'/assets/products/percept-kanzo.svg', targets:['Crop diseases'], crops:['Field crops'], packs:['Verify pack'], rating:4.1, status:'Brand example from Evyol page - add label data' },
  { id:'ysm-8108', name:'YSM 8108 Hybrid Corn Seed', companyId:'certus-seeds', parentCompanyId:'evyol-group', company:'Certus Seeds / Evyol Group', category:'Seed', ingredient:'Hybrid Maize', ingredientId:'hybrid-seed', group:'Hybrid Seeds', formulation:'Seed', concentration:'Hybrid corn seed', image:'/assets/products/ysm-8108.svg', targets:['Silage/yield potential'], crops:['Maize'], packs:['10 kg'], rating:4.3, status:'Public ecommerce listing found - verify label' },
  { id:'hbo-243c-bottle-gourd', name:'HBO 243C Bottle Gourd F1', companyId:'certus-seeds', parentCompanyId:'evyol-group', company:'Certus Seeds / Evyol Group', category:'Seed', ingredient:'Hybrid Bottle Gourd', ingredientId:'hybrid-seed', group:'Hybrid Seeds', formulation:'Seed', concentration:'F1 hybrid seed', image:'/assets/products/hbo-243c-bottle-gourd.svg', targets:['Yield potential'], crops:['Bottle gourd'], packs:['100 g'], rating:4.2, status:'Public ecommerce listing found - verify label' },
  { id:'hbo-240b-bottle-gourd', name:'HBO 240B Bottle Gourd F1', companyId:'certus-seeds', parentCompanyId:'evyol-group', company:'Certus Seeds / Evyol Group', category:'Seed', ingredient:'Hybrid Bottle Gourd', ingredientId:'hybrid-seed', group:'Hybrid Seeds', formulation:'Seed', concentration:'F1 hybrid seed', image:'/assets/products/hbo-240b-bottle-gourd.svg', targets:['Yield potential'], crops:['Bottle gourd'], packs:['100 g'], rating:4.2, status:'Public ecommerce listing found - verify label' },
  { id:'champion-23-wheat', name:'Champion 23 Wheat Seed', companyId:'certus-seeds', parentCompanyId:'evyol-group', company:'Certus Seeds / Evyol Group', category:'Seed', ingredient:'Wheat Seed', ingredientId:'hybrid-seed', group:'Open Pollinated / Certified Seed', formulation:'Seed', concentration:'Wheat seed', image:'/assets/products/champion-23-wheat.svg', targets:['Yield potential'], crops:['Wheat'], packs:['20 kg'], rating:4.0, status:'Public ecommerce listing found - verify label' },
  { id:'aari-canola', name:'Aari Canola Seed', companyId:'certus-seeds', parentCompanyId:'evyol-group', company:'Certus Seeds / Evyol Group', category:'Seed', ingredient:'Canola Seed', ingredientId:'hybrid-seed', group:'Oilseed Seed', formulation:'Seed', concentration:'Canola seed', image:'/assets/products/aari-canola.svg', targets:['Oilseed crop'], crops:['Canola'], packs:['2 kg'], rating:4.0, status:'Public ecommerce listing found - verify label' }
];

const pests = [
  { id:'whitefly', name:'Whitefly', scientific:'Bemisia tabaci', category:'Sucking pest', image:'/assets/pests/whitefly.svg', symptoms:'Yellowing, sticky honeydew, sooty mold and virus transmission.', ingredients:['Imidacloprid','Acetamiprid','Bifenthrin'] },
  { id:'fall-armyworm', name:'Fall Armyworm', scientific:'Spodoptera frugiperda', category:'Chewing pest', image:'/assets/pests/fall-armyworm.svg', symptoms:'Windowing, whorl damage and frass in maize.', ingredients:['Emamectin Benzoate','Chlorantraniliprole','Spinetoram'] },
  { id:'aphids', name:'Aphids', scientific:'Aphididae', category:'Sucking pest', image:'/assets/pests/aphids.svg', symptoms:'Curling leaves, honeydew and stunted growth.', ingredients:['Imidacloprid','Acetamiprid','Thiamethoxam'] },
  { id:'thrips', name:'Thrips', scientific:'Thripidae', category:'Sucking pest', image:'/assets/pests/thrips.svg', symptoms:'Silvery scarring, leaf distortion and flower damage.', ingredients:['Spinetoram','Abamectin','Acetamiprid'] }
];

const diseases = [
  { id:'wheat-rust', name:'Wheat Rust', pathogen:'Puccinia spp.', symptoms:'Orange/brown pustules on leaves and stems.', ingredients:['Tebuconazole','Difenoconazole','Azoxystrobin'] },
  { id:'late-blight', name:'Potato Late Blight', pathogen:'Phytophthora infestans', symptoms:'Water-soaked lesions, white growth and rapid foliage collapse.', ingredients:['Mancozeb','Metalaxyl-M','Fosetyl-Aluminium'] },
  { id:'powdery-mildew', name:'Powdery Mildew', pathogen:'Erysiphales fungi', symptoms:'White powdery growth on leaf surfaces.', ingredients:['Difenoconazole','Tebuconazole','Azoxystrobin'] },
  { id:'downy-mildew', name:'Downy Mildew', pathogen:'Oomycetes', symptoms:'Yellow patches and downy growth on undersides.', ingredients:['Fosetyl-Aluminium','Mancozeb','Metalaxyl-M'] }
];

const safety = [
  { icon:'🧤', title:'Use PPE', text:'Always wear gloves, mask, goggles, long sleeves and closed shoes while mixing or spraying.' },
  { icon:'⏱️', title:'Respect PHI/REI', text:'Do not harvest or re-enter fields before the product label interval is complete.' },
  { icon:'🔁', title:'Rotate MOA', text:'Avoid repeated use of the same IRAC/FRAC/HRAC group to reduce resistance.' },
  { icon:'🐝', title:'Protect Pollinators', text:'Avoid spraying during flowering or when bees are actively foraging unless the label allows it.' }
];

const actionTools = [
  { icon:'⚖️', title:'Compare Products', text:'Compare two products or active ingredients' },
  { icon:'🔁', title:'Find Alternatives', text:'Find equivalent or alternative products easily' },
  { icon:'🛡️', title:'Resistance Management', text:'Learn about resistance & rotation strategies' },
  { icon:'⬇️', title:'Download Labels', text:'Download product labels and brochures' },
  { icon:'🧮', title:'Pesticide Calculator', text:'Calculate dosage for your field easily' },
  { icon:'✅', title:'Safety Guidelines', text:'Read safety guidelines and PPE requirements' }
];

const stats = {
  commercialProducts: 2500,
  activeIngredients: 600,
  chemicalGroups: 32,
  pestsCovered: 400,
  diseasesCovered: 300,
  companies: 80,
  seedProductsLoaded: products.length,
  seedCompaniesLoaded: companies.length
};

module.exports = { stats, categories, hierarchy, ingredients, companies, products, pests, diseases, safety, actionTools };
