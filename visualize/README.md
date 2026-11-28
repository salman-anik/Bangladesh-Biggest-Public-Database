# Bangladesh Public Database Explorer (Next.js App Router)

Interactive Next.js 15 App Router web portal for **Bangladesh-Biggest-Public-Database**, configured with static export (`output: 'export'`, `distDir: 'dist'`) for seamless deployment on Vercel or any static host.

## Features

- **National Overview & Interactive Bangladesh Map:** KPI dashboard and 64-district interactive coordinate locator grouped by 8 divisions with click-to-explore deep linking.
- **Dataset Catalog (32 Categories & 42+ Verified Schemas):** Domain filters, sorting, expandable subfolders, Google Drive mirror links, and an interactive in-browser **Live Data Preview Modal** with table search/sort and CSV/JSON export.
- **Upazila Explorer (494 Upazilas):** Cascading `Division → District → Upazila` drilldown covering Education, Healthcare, Banking, Emergency & Admin, Unions & Postcodes, **Land Khatians, Mouzas & 2.33 TB Google Drive Mouza Maps**, and **Governance** portals.
- **National Analytics:** Interactive Recharts visualizations across Energy & Power, Trade & Economy, Disasters & Rivers, Infrastructure, Employment & Urban, and Fisheries/Livestock/Biodiversity.
- **Bangla AI & ML Hub:** Curated index of 18 Bengali NLP, Speech/ASR, OCR, and Multimodal datasets with copyable Python loaders.
- **Developers Portal & `Ctrl+K` Global Search:** Interactive Python/JS/R/cURL loader generator and lazy-loaded global search across 50,000+ public records.

## Commands

```bash
npm install
npm run sync-data  # Sync overview.json, datasets_catalog.json & analytics_bundle.json from repo root
npm run dev        # Start Next.js dev server on http://localhost:3000
npm run build      # Export static production bundle into visualize/dist/
npm run start      # Start Next.js production server (when not using static export)
```
