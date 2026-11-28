import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const VISUALIZE_DIR = path.resolve(__dirname, '..')
const REPO_ROOT = path.resolve(VISUALIZE_DIR, '..')
const PUBLIC_DATA_DIR = path.join(VISUALIZE_DIR, 'public', 'data')

const GITHUB_REPO = 'https://github.com/salman-anik/Bangladesh-Biggest-Public-Database'
const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/salman-anik/Bangladesh-Biggest-Public-Database/main'

const EXCLUDED_DIRS = new Set([
  '.git',
  '.github',
  'visualize',
  'scripts',
  'metadata',
  'schemas',
  'node_modules',
  '__pycache__',
])

const NEW_CATEGORIES = new Set([
  'fisheries',
  'livestock',
  'employment',
  'infrastructure',
  'energy',
  'disasters',
  'trade',
  'housing',
  'biodiversity',
  'bangla_ai',
])

const CATEGORY_META = {
  agriculture: {
    title: 'Agriculture & Crops',
    domain: 'Nature & Agriculture',
    description: 'Crop production calendars, BBS crop survey catalogs, agro-ecological zones & DAE resources by Division & District.',
  },
  bangla_ai: {
    title: 'Bangla AI & ML Hub',
    domain: 'AI & Tech',
    description: '18 curated benchmarks & corpora for Bengali NLP, ASR speech recognition, OCR, machine translation, sentiment & dialects.',
  },
  banking: {
    title: 'Banking & Finance',
    domain: 'Economy & Trade',
    description: 'Bangladesh Bank, 62 scheduled banks, 8,751+ branch BEFTN routing numbers & MFS providers by bank and District.',
  },
  biodiversity: {
    title: 'Environment & Biodiversity',
    domain: 'Nature & Agriculture',
    description: 'National Parks & Wildlife Sanctuaries (BFD), forest cover classification, and IUCN Bangladesh Red List threatened species.',
  },
  climate: {
    title: 'Climate & Weather',
    domain: 'Nature & Agriculture',
    description: 'BMD historical weather station records (rainfall, temperature, humidity normals) by Division, District & decades.',
  },
  company: {
    title: 'Companies & Businesses',
    domain: 'Economy & Trade',
    description: '3,344+ companies: 409 DSE listed firms, 2,882 BASIS IT members, conglomerates, and startup ecosystem directories.',
  },
  demographics: {
    title: 'Demographics & Census',
    domain: 'People & Governance',
    description: 'BBS Population Census & SVRS District Statistics across 64 districts and national statistical yearbooks.',
  },
  disasters: {
    title: 'Rivers & Disasters',
    domain: 'Nature & Agriculture',
    description: '10 major transboundary rivers, BWDB/FFWC flood danger stations, historical tropical cyclones (1970–2024) & coastal shelters.',
  },
  economy: {
    title: 'Economy & Macro',
    domain: 'Economy & Trade',
    description: 'Bangladesh Bureau of Statistics (BBS) macroeconomic indicators, GDP growth, CPI inflation & National Accounts.',
  },
  education: {
    title: 'Education Institutions',
    domain: 'People & Governance',
    description: '40,000+ schools, colleges & madrasahs indexed with EIIN codes, teacher counts & contacts across 494 upazilas.',
  },
  elections: {
    title: 'Elections & Parliament',
    domain: 'People & Governance',
    description: '300 parliamentary constituencies, Election Commission profiles, voter statistics & historical election archives.',
  },
  emergency: {
    title: 'Emergency & Admin',
    domain: 'People & Governance',
    description: 'Police stations, fire service stations, district administration (DC/SP/CS offices) & national emergency helplines.',
  },
  employment: {
    title: 'Employment & Labor',
    domain: 'Economy & Trade',
    description: 'BBS Labor Force Survey indicators, BSCO occupations, official minimum wages by industry & BMET overseas migration.',
  },
  energy: {
    title: 'Energy & Utilities',
    domain: 'Infrastructure & Energy',
    description: 'Major grid power plants, installed fuel mix, DESCO/DPDC/BREB distribution utilities & Petrobangla natural gas fields.',
  },
  environment: {
    title: 'Environment & AQI',
    domain: 'Nature & Agriculture',
    description: 'Air quality monitoring (AQI), Department of Environment (DoE) regulatory data & ecological indicators.',
  },
  fisheries: {
    title: 'Fisheries & Aquaculture',
    domain: 'Nature & Agriculture',
    description: '40 native & commercial fish species, division-level capture/culture/marine production & inland water body resources.',
  },
  geography: {
    title: 'Geography & GIS',
    domain: 'Geography & Land',
    description: '8 divisions, 64 districts, 494 upazilas, 4,540+ unions, 12 city corporations, 1,368 postcodes & GeoJSON boundaries.',
  },
  governance: {
    title: 'Governance & e-Services',
    domain: 'People & Governance',
    description: 'UNO/District web portals, ministries, statutory bodies, parliamentary seats & national citizen e-services directory.',
  },
  healthcare: {
    title: 'Healthcare & Hospitals',
    domain: 'People & Governance',
    description: '3,590+ public and private hospitals, bed capacities, ICU/ambulance availability & DGHS emergency contacts.',
  },
  heritage: {
    title: 'Heritage & Tourism',
    domain: 'People & Governance',
    description: 'Archaeological sites, UNESCO heritage landmarks, museums & divisional tourism destinations across Bangladesh.',
  },
  housing: {
    title: 'Housing & Urban Dev',
    domain: 'Infrastructure & Energy',
    description: '12 City Corporations census profiles, Census 2022 housing structure types & division-wise urban-rural population splits.',
  },
  infrastructure: {
    title: 'Roads & Infrastructure',
    domain: 'Infrastructure & Energy',
    description: 'RHD National Highways (N1–N8), Padma Bridge & Karnaphuli Tunnel, seaports/river/land ports & Bangladesh Railway zones.',
  },
  Islamic: {
    title: 'Islamic Knowledge',
    domain: 'Reference & Law',
    description: 'Complete Quran Surahs catalog, Hadith books & chapter indexes with structured JSON metadata in Arabic, Bangla & English.',
  },
  land: {
    title: 'Land Khatians & 2.33 TB Maps',
    domain: 'Geography & Land',
    description: '93,953+ digitized survey Khatians (CS/SA/RS/BS), 171K+ Mouzas & 226K+ Mouza Maps (2.33 TB Google Drive archive).',
  },
  law: {
    title: 'Law & Constitution',
    domain: 'Reference & Law',
    description: 'Constitution of Bangladesh, statutory acts, penal codes & legislative reference texts in machine-readable JSON.',
  },
  Lawyer: {
    title: 'Lawyers & Bar Councils',
    domain: 'Reference & Law',
    description: 'Dhaka Bar Association & Bangladesh Bar Council advocate directories with structured membership hierarchies.',
  },
  livestock: {
    title: 'Livestock & Poultry',
    domain: 'Nature & Agriculture',
    description: 'Division-level cattle, buffalo, goat, sheep & poultry populations plus national milk, meat & egg production trends.',
  },
  medicine: {
    title: 'Medicine & DGDA',
    domain: 'People & Governance',
    description: 'DGDA registered pharmaceutical brands, generics, dosage forms & pharmaceutical manufacturers catalog.',
  },
  procurement: {
    title: 'Public Procurement (e-GP)',
    domain: 'Economy & Trade',
    description: 'CPTU / e-GP public procurement tenders, contracting entities & government spending transparency records.',
  },
  trade: {
    title: 'Trade & Commerce',
    domain: 'Economy & Trade',
    description: 'Macro trade balance & remittances, HS commodity exports (RMG, jute, leather), top export destinations & BEPZA EPZs.',
  },
  transport: {
    title: 'Transport & Routes',
    domain: 'Infrastructure & Energy',
    description: 'Dhaka bus routes, railway schedules, inland waterways, BRTA codes & inter-district connectivity datasets.',
  },
  universities: {
    title: 'Universities (UGC)',
    domain: 'People & Governance',
    description: 'UGC approved public, private & international universities with departments, locations & official web portals.',
  },
}

const METADATA_FILE_MAPPING = {
  bangla_ai_catalog: { category: 'bangla_ai', base: 'bangla_ai_datasets_catalog' },
  biodiversity_forest_cover: { category: 'biodiversity', base: 'forest_cover_types' },
  biodiversity_protected_areas: { category: 'biodiversity', base: 'protected_areas_national_parks' },
  biodiversity_red_list: { category: 'biodiversity', base: 'iucn_red_list_summary' },
  disasters_cyclone_shelters: { category: 'disasters', base: 'cyclone_shelters_by_district' },
  disasters_historical_cyclones: { category: 'disasters', base: 'historical_cyclones' },
  disasters_major_rivers: { category: 'disasters', base: 'major_rivers' },
  disasters_water_level_stations: { category: 'disasters', base: 'water_level_stations' },
  employment_bmet_country: { category: 'employment', base: 'overseas_employment_by_country' },
  employment_bmet_skills: { category: 'employment', base: 'overseas_employment_by_skill' },
  employment_bsco_occupations: { category: 'employment', base: 'bsco_occupations' },
  employment_lfs_indicators: { category: 'employment', base: 'labor_force_key_indicators' },
  employment_minimum_wages: { category: 'employment', base: 'minimum_wages_by_industry' },
  employment_sector_wise: { category: 'employment', base: 'sector_wise_employment' },
  energy_distribution_utilities: { category: 'energy', base: 'electricity_distribution_utilities' },
  energy_fuel_mix: { category: 'energy', base: 'generation_fuel_mix' },
  energy_natural_gas_fields: { category: 'energy', base: 'natural_gas_fields' },
  energy_power_plants: { category: 'energy', base: 'power_plants' },
  fisheries_fish_species: { category: 'fisheries', base: 'fish_species' },
  fisheries_production_division: { category: 'fisheries', base: 'fisheries_production_by_division' },
  fisheries_water_bodies: { category: 'fisheries', base: 'water_bodies_resources' },
  housing_city_corporations: { category: 'housing', base: 'city_corporations' },
  housing_structures: { category: 'housing', base: 'housing_structures_division' },
  housing_urban_rural: { category: 'housing', base: 'urban_rural_population' },
  infrastructure_bridges_tunnels: { category: 'infrastructure', base: 'major_bridges_tunnels' },
  infrastructure_national_highways: { category: 'infrastructure', base: 'national_highways' },
  infrastructure_ports: { category: 'infrastructure', base: 'ports_terminals' },
  infrastructure_railways: { category: 'infrastructure', base: 'railway_network_zones' },
  livestock_population: { category: 'livestock', base: 'livestock_poultry_population' },
  livestock_production_trends: { category: 'livestock', base: 'dairy_meat_egg_production' },
  trade_balance_trends: { category: 'trade', base: 'trade_balance_trends' },
  trade_epz_performance: { category: 'trade', base: 'epz_performance' },
  trade_export_commodities: { category: 'trade', base: 'export_commodities_hs' },
  trade_export_destinations: { category: 'trade', base: 'export_destinations' },
}

const FEATURED_CORE_DATASETS = [
  {
    id: 'core_geography_divisions',
    dataset_name: 'Bangladesh 8 Administrative Divisions',
    category: 'Geography & GIS',
    category_dir: 'geography',
    subcategory: 'Administrative Boundaries',
    description: 'Official 8 administrative divisions of Bangladesh with Bengali names and government portal URLs.',
    source: 'Cabinet Division & Bangladesh National Portal',
    source_url: 'https://bangladesh.gov.bd/',
    license: 'Open Government Data Bangladesh',
    record_count: 8,
    format: ['JSON'],
    geographic_coverage: 'National',
    verification_status: 'verified',
    json_path: 'geography/divisions.json',
  },
  {
    id: 'core_geography_districts',
    dataset_name: 'Bangladesh 64 Districts with Coordinates',
    category: 'Geography & GIS',
    category_dir: 'geography',
    subcategory: 'Districts & GIS',
    description: 'All 64 districts mapped with latitude/longitude coordinates, Bengali names, division links, and official portals.',
    source: 'Bangladesh National Portal & GeoBoundaries',
    source_url: 'https://bangladesh.gov.bd/',
    license: 'Open Government Data Bangladesh',
    record_count: 64,
    format: ['JSON'],
    geographic_coverage: 'District',
    verification_status: 'verified',
    json_path: 'geography/districts.json',
  },
  {
    id: 'core_geography_city_corporations',
    dataset_name: 'City Corporations Directory (GIS)',
    category: 'Geography & GIS',
    category_dir: 'geography',
    subcategory: 'Urban Administration',
    description: 'Structured directory of Bangladesh City Corporations with administrative metadata.',
    source: 'Local Government Division (LGD)',
    source_url: 'https://lgd.gov.bd/',
    license: 'Open Government Data Bangladesh',
    record_count: 12,
    format: ['JSON'],
    geographic_coverage: 'City Corporation',
    verification_status: 'verified',
    json_path: 'geography/city_corporations.json',
  },
  {
    id: 'core_banking_banks',
    dataset_name: 'Scheduled Banks of Bangladesh',
    category: 'Banking & Finance',
    category_dir: 'banking',
    subcategory: 'Central & Scheduled Banks',
    description: 'Comprehensive directory of scheduled banks operating in Bangladesh regulated by Bangladesh Bank.',
    source: 'Bangladesh Bank',
    source_url: 'https://www.bb.org.bd/',
    license: 'Open Public Data',
    record_count: 62,
    format: ['JSON'],
    geographic_coverage: 'National',
    verification_status: 'verified',
    json_path: 'banking/banks.json',
  },
  {
    id: 'core_banking_mfs',
    dataset_name: 'Mobile Financial Services (MFS) Providers',
    category: 'Banking & Finance',
    category_dir: 'banking',
    subcategory: 'Digital Finance',
    description: 'Licensed Mobile Financial Service providers (bKash, Nagad, Rocket, etc.) and operator details.',
    source: 'Bangladesh Bank Payment Systems Department',
    source_url: 'https://www.bb.org.bd/',
    license: 'Open Public Data',
    record_count: 13,
    format: ['JSON'],
    geographic_coverage: 'National',
    verification_status: 'verified',
    json_path: 'banking/mfs_providers.json',
  },
  {
    id: 'core_economy_gdp',
    dataset_name: 'GDP & Economic Growth Indicators (BBS)',
    category: 'Economy & Macro',
    category_dir: 'economy',
    subcategory: 'National Accounts',
    description: 'Official Bangladesh Bureau of Statistics (BBS) GDP growth and macro release datasets.',
    source: 'Bangladesh Bureau of Statistics (BBS)',
    source_url: 'https://bbs.gov.bd/',
    license: 'Open Government Data Bangladesh',
    record_count: 3,
    format: ['JSON'],
    geographic_coverage: 'National',
    verification_status: 'verified',
    json_path: 'economy/macro_indicators/gdp_and_growth.json',
  },
  {
    id: 'core_islamic_surahs',
    dataset_name: 'Quran Surahs Catalog',
    category: 'Islamic Knowledge',
    category_dir: 'Islamic',
    subcategory: 'Quran Metadata',
    description: 'Structured catalog of all 114 Surahs of the Holy Quran with revelation type, ayah counts, and titles.',
    source: 'Community Open Islamic Archive',
    source_url: 'https://github.com/salman-anik/Bangladesh-Biggest-Public-Database/tree/main/Islamic',
    license: 'MIT',
    record_count: 114,
    format: ['JSON'],
    geographic_coverage: 'Global',
    verification_status: 'verified',
    json_path: 'Islamic/surahs_catalog.json',
  },
  {
    id: 'core_islamic_hadith',
    dataset_name: 'Hadith Books Catalog',
    category: 'Islamic Knowledge',
    category_dir: 'Islamic',
    subcategory: 'Hadith Collections',
    description: 'Catalog of major Hadith compilations with book indexes and chapter counts.',
    source: 'Community Open Islamic Archive',
    source_url: 'https://github.com/salman-anik/Bangladesh-Biggest-Public-Database/tree/main/Islamic',
    license: 'MIT',
    record_count: 6,
    format: ['JSON'],
    geographic_coverage: 'Global',
    verification_status: 'verified',
    json_path: 'Islamic/hadith_books_catalog.json',
  },
]

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8')
}

function walkDirStats(dirPath) {
  let fileCount = 0
  let subfolderCount = 0
  let totalBytes = 0

  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(dirPath, entry.name)
    if (entry.isDirectory()) {
      subfolderCount += 1
      const sub = walkDirStats(full)
      fileCount += sub.fileCount
      subfolderCount += sub.subfolderCount
      totalBytes += sub.totalBytes
    } else if (entry.isFile()) {
      fileCount += 1
      totalBytes += fs.statSync(full).size
    }
  }
  return { fileCount, subfolderCount, totalBytes }
}

function normalizePlaceName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '')
}

const DIVISION_ALIASES = {
  chattagram: 'Chattogram',
  chittagong: 'Chattogram',
  barisal: 'Barishal',
  barishal: 'Barishal',
  rajshahi: 'Rajshahi',
  khulna: 'Khulna',
  sylhet: 'Sylhet',
  dhaka: 'Dhaka',
  rangpur: 'Rangpur',
  mymensingh: 'Mymensingh',
}

const DISTRICT_ALIASES = {
  comilla: 'Cumilla',
  bogra: 'Bogura',
  jessore: 'Jashore',
  barisal: 'Barishal',
  chittagong: 'Chattogram',
  chattagram: 'Chattogram',
  chapainawabganj: 'Chapainawabganj',
  nawabganj: 'Chapainawabganj',
  coxsbazar: "Cox's Bazar",
  jhalokati: 'Jhalokathi',
  maulvibazar: 'Moulvibazar',
  netrakona: 'Netrokona',
  brahmanbaria: 'Brahmanbaria',
}

function main() {
  const overviewPath = path.join(PUBLIC_DATA_DIR, 'overview.json')
  const overview = readJson(overviewPath)
  const driveMirror = readJson(path.join(REPO_ROOT, 'drive_mirror.json'))

  const existingCatMap = new Map((overview.categories || []).map((c) => [c.name, c]))

  // Scan all category directories in repo root
  const rootDirs = fs
    .readdirSync(REPO_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !EXCLUDED_DIRS.has(d.name))
    .map((d) => d.name)
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

  const categories = []
  let totalRepoFiles = 0

  for (const dirName of rootDirs) {
    const dirPath = path.join(REPO_ROOT, dirName)
    const dirStats = walkDirStats(dirPath)
    totalRepoFiles += dirStats.fileCount

    const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    const subfolders = entries
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => {
        const subStats = walkDirStats(path.join(dirPath, e.name))
        return {
          name: e.name,
          file_count: subStats.fileCount,
          github_url: `${GITHUB_REPO}/tree/main/${dirName}/${e.name}`,
        }
      })
      .sort((a, b) => b.file_count - a.file_count)

    const root_files = entries
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => {
        const sizeBytes = fs.statSync(path.join(dirPath, e.name)).size
        return {
          name: e.name,
          size_kb: Number((sizeBytes / 1024).toFixed(1)),
          github_url: `${GITHUB_REPO}/blob/main/${dirName}/${e.name}`,
          raw_url: `${GITHUB_RAW_BASE}/${dirName}/${e.name}`,
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name))

    const existing = existingCatMap.get(dirName)
    const meta = CATEGORY_META[dirName] || {}
    const driveUrl =
      driveMirror.categories?.[dirName]?.drive_folder_url ||
      existing?.drive_folder_url ||
      null

    categories.push({
      name: dirName,
      title: meta.title || existing?.title || dirName,
      domain: meta.domain || 'People & Governance',
      description: meta.description || existing?.description || `Structured datasets for ${dirName}.`,
      is_new: NEW_CATEGORIES.has(dirName),
      drive_folder_url: driveUrl,
      github_url: `${GITHUB_REPO}/tree/main/${dirName}`,
      total_files: dirStats.fileCount,
      total_subfolders: dirStats.subfolderCount,
      total_size_mb: Number((dirStats.totalBytes / (1024 * 1024)).toFixed(2)),
      subfolders,
      root_files,
    })
  }

  // Build datasets_catalog.json from metadata/*.json + core datasets
  const metadataDir = path.join(REPO_ROOT, 'metadata')
  const metadataFiles = fs
    .readdirSync(metadataDir)
    .filter((f) => f.endsWith('.json'))
    .sort()

  const catalogEntries = []
  for (const mf of metadataFiles) {
    const id = mf.replace(/\.json$/, '')
    const meta = readJson(path.join(metadataDir, mf))
    const mapping = METADATA_FILE_MAPPING[id]
    let jsonPath = null
    let csvPath = null
    let jsonSizeKb = null
    let csvSizeKb = null

    if (mapping) {
      const candidateJson = `${mapping.category}/${mapping.base}.json`
      const candidateCsv = `${mapping.category}/${mapping.base}.csv`
      if (fs.existsSync(path.join(REPO_ROOT, candidateJson))) {
        jsonPath = candidateJson
        jsonSizeKb = Number((fs.statSync(path.join(REPO_ROOT, candidateJson)).size / 1024).toFixed(1))
      }
      if (fs.existsSync(path.join(REPO_ROOT, candidateCsv))) {
        csvPath = candidateCsv
        csvSizeKb = Number((fs.statSync(path.join(REPO_ROOT, candidateCsv)).size / 1024).toFixed(1))
      }
    }

    catalogEntries.push({
      id,
      ...meta,
      category_dir: mapping?.category || null,
      json_path: jsonPath,
      csv_path: csvPath,
      json_size_kb: jsonSizeKb,
      csv_size_kb: csvSizeKb,
      github_url: jsonPath ? `${GITHUB_REPO}/blob/main/${jsonPath}` : null,
      raw_json_url: jsonPath ? `${GITHUB_RAW_BASE}/${jsonPath}` : null,
      raw_csv_url: csvPath ? `${GITHUB_RAW_BASE}/${csvPath}` : null,
    })
  }

  for (const core of FEATURED_CORE_DATASETS) {
    const full = path.join(REPO_ROOT, core.json_path)
    if (fs.existsSync(full)) {
      const sizeKb = Number((fs.statSync(full).size / 1024).toFixed(1))
      catalogEntries.push({
        ...core,
        json_size_kb: sizeKb,
        github_url: `${GITHUB_REPO}/blob/main/${core.json_path}`,
        raw_json_url: `${GITHUB_RAW_BASE}/${core.json_path}`,
      })
    }
  }

  // Update overview.json (preserving hierarchy and original stats)
  overview.categories = categories
  overview.stats = {
    ...overview.stats,
    total_categories: categories.length,
    total_repo_files: totalRepoFiles,
    total_verified_datasets: catalogEntries.length,
  }
  writeJson(overviewPath, overview)

  // Write datasets_catalog.json
  const datasetsCatalog = {
    generated_at: new Date().toISOString(),
    total_datasets: catalogEntries.length,
    datasets: catalogEntries,
  }
  writeJson(path.join(PUBLIC_DATA_DIR, 'datasets_catalog.json'), datasetsCatalog)

  // Match geography/districts.json to overview.hierarchy
  const divisions = readJson(path.join(REPO_ROOT, 'geography', 'divisions.json'))
  const rawDistricts = readJson(path.join(REPO_ROOT, 'geography', 'districts.json'))
  const hierarchy = overview.hierarchy || {}

  const districts = rawDistricts.map((d) => {
    const rawDivKey = normalizePlaceName(d.division_name)
    const hierarchyDiv = DIVISION_ALIASES[rawDivKey] || d.division_name
    const divObj = hierarchy[hierarchyDiv] || {}
    const distKeys = Object.keys(divObj.districts || {})

    const rawDistNorm = normalizePlaceName(d.name)
    const aliasName = DISTRICT_ALIASES[rawDistNorm]
    let hierarchyDist = distKeys.find((k) => normalizePlaceName(k) === rawDistNorm)
    if (!hierarchyDist && aliasName) {
      hierarchyDist = distKeys.find((k) => normalizePlaceName(k) === normalizePlaceName(aliasName))
    }
    const upazilas = hierarchyDist ? divObj.districts[hierarchyDist]?.upazilas || [] : []

    return {
      ...d,
      lat: Number(d.lat),
      lon: Number(d.lon),
      hierarchy_division: hierarchyDiv,
      hierarchy_district: hierarchyDist || d.name,
      upazilas_count: upazilas.length,
    }
  })

  // Build analytics_bundle.json
  const analyticsBundle = {
    generated_at: new Date().toISOString(),
    energy: {
      generation_fuel_mix: readJson(path.join(REPO_ROOT, 'energy', 'generation_fuel_mix.json')),
      power_plants: readJson(path.join(REPO_ROOT, 'energy', 'power_plants.json')),
      natural_gas_fields: readJson(path.join(REPO_ROOT, 'energy', 'natural_gas_fields.json')),
      electricity_distribution_utilities: readJson(
        path.join(REPO_ROOT, 'energy', 'electricity_distribution_utilities.json')
      ),
    },
    trade: {
      trade_balance_trends: readJson(path.join(REPO_ROOT, 'trade', 'trade_balance_trends.json')),
      export_commodities_hs: readJson(path.join(REPO_ROOT, 'trade', 'export_commodities_hs.json')),
      export_destinations: readJson(path.join(REPO_ROOT, 'trade', 'export_destinations.json')),
      epz_performance: readJson(path.join(REPO_ROOT, 'trade', 'epz_performance.json')),
    },
    economy: {
      bbs_macro_indicators: readJson(path.join(REPO_ROOT, 'economy', 'bbs_macro_indicators.json')),
      gdp_and_growth: readJson(path.join(REPO_ROOT, 'economy', 'macro_indicators', 'gdp_and_growth.json')),
      inflation_and_cpi: readJson(path.join(REPO_ROOT, 'economy', 'macro_indicators', 'inflation_and_cpi.json')),
    },
    disasters: {
      historical_cyclones: readJson(path.join(REPO_ROOT, 'disasters', 'historical_cyclones.json')),
      major_rivers: readJson(path.join(REPO_ROOT, 'disasters', 'major_rivers.json')),
      cyclone_shelters_by_district: readJson(
        path.join(REPO_ROOT, 'disasters', 'cyclone_shelters_by_district.json')
      ),
      water_level_stations: readJson(path.join(REPO_ROOT, 'disasters', 'water_level_stations.json')),
    },
    infrastructure: {
      national_highways: readJson(path.join(REPO_ROOT, 'infrastructure', 'national_highways.json')),
      major_bridges_tunnels: readJson(path.join(REPO_ROOT, 'infrastructure', 'major_bridges_tunnels.json')),
      ports_terminals: readJson(path.join(REPO_ROOT, 'infrastructure', 'ports_terminals.json')),
      railway_network_zones: readJson(path.join(REPO_ROOT, 'infrastructure', 'railway_network_zones.json')),
    },
    employment: {
      labor_force_key_indicators: readJson(
        path.join(REPO_ROOT, 'employment', 'labor_force_key_indicators.json')
      ),
      minimum_wages_by_industry: readJson(
        path.join(REPO_ROOT, 'employment', 'minimum_wages_by_industry.json')
      ),
      overseas_employment_by_country: readJson(
        path.join(REPO_ROOT, 'employment', 'overseas_employment_by_country.json')
      ),
      overseas_employment_by_skill: readJson(
        path.join(REPO_ROOT, 'employment', 'overseas_employment_by_skill.json')
      ),
      sector_wise_employment: readJson(path.join(REPO_ROOT, 'employment', 'sector_wise_employment.json')),
      bsco_occupations: readJson(path.join(REPO_ROOT, 'employment', 'bsco_occupations.json')),
    },
    fisheries: {
      fisheries_production_by_division: readJson(
        path.join(REPO_ROOT, 'fisheries', 'fisheries_production_by_division.json')
      ),
      fish_species: readJson(path.join(REPO_ROOT, 'fisheries', 'fish_species.json')),
      water_bodies_resources: readJson(path.join(REPO_ROOT, 'fisheries', 'water_bodies_resources.json')),
    },
    livestock: {
      livestock_poultry_population: readJson(
        path.join(REPO_ROOT, 'livestock', 'livestock_poultry_population.json')
      ),
      dairy_meat_egg_production: readJson(
        path.join(REPO_ROOT, 'livestock', 'dairy_meat_egg_production.json')
      ),
    },
    housing: {
      city_corporations: readJson(path.join(REPO_ROOT, 'housing', 'city_corporations.json')),
      urban_rural_population: readJson(path.join(REPO_ROOT, 'housing', 'urban_rural_population.json')),
      housing_structures_division: readJson(
        path.join(REPO_ROOT, 'housing', 'housing_structures_division.json')
      ),
    },
    biodiversity: {
      protected_areas_national_parks: readJson(
        path.join(REPO_ROOT, 'biodiversity', 'protected_areas_national_parks.json')
      ),
      iucn_red_list_summary: readJson(path.join(REPO_ROOT, 'biodiversity', 'iucn_red_list_summary.json')),
      forest_cover_types: readJson(path.join(REPO_ROOT, 'biodiversity', 'forest_cover_types.json')),
    },
    bangla_ai: {
      datasets: readJson(path.join(REPO_ROOT, 'bangla_ai', 'bangla_ai_datasets_catalog.json')),
    },
    geography: {
      divisions,
      districts,
    },
  }

  writeJson(path.join(PUBLIC_DATA_DIR, 'analytics_bundle.json'), analyticsBundle)

  const ovSize = (fs.statSync(overviewPath).size / 1024).toFixed(1)
  const catSize = (fs.statSync(path.join(PUBLIC_DATA_DIR, 'datasets_catalog.json')).size / 1024).toFixed(1)
  const anaSize = (fs.statSync(path.join(PUBLIC_DATA_DIR, 'analytics_bundle.json')).size / 1024).toFixed(1)

  console.log(`Synced ${categories.length} categories (${totalRepoFiles} files).`)
  console.log(`Generated overview.json (${ovSize} KB), datasets_catalog.json (${catSize} KB, ${catalogEntries.length} datasets), analytics_bundle.json (${anaSize} KB).`)
}

main()
