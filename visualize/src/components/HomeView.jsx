'use client';

import React from 'react';
import {
  Search,
  Database,
  Compass,
  BarChart3,
  BrainCircuit,
  HardDrive,
  ArrowRight,
  FolderOpen,
  Sparkles,
  FileCode2,
  MapPin,
  ShieldCheck,
  ExternalLink,
  Layers,
} from 'lucide-react';
import BangladeshMap from './BangladeshMap';
import { formatNumber, formatCompact } from '../lib/formatters';
import {
  DRIVE_ROOT_URL,
  GITHUB_REPO_URL,
  MAPS_DRIVE_ROOT_URL,
  MOUZAMAP_PORTAL_URL,
} from '../lib/constants';

export default function HomeView({
  overview,
  analyticsBundle,
  datasetsCatalog,
  onNavigate,
  onOpenSearch,
  onJumpToUpazila,
  onSelectCategory,
}) {
  const stats = overview?.stats || {};
  const categories = overview?.categories || [];
  const newCategories = categories.filter((c) => c.is_new);
  const districts = analyticsBundle?.geography?.districts || [];
  const divisions = analyticsBundle?.geography?.divisions || [];
  const fuelMix = analyticsBundle?.energy?.generation_fuel_mix || [];
  const tradeTrends = analyticsBundle?.trade?.trade_balance_trends || [];
  const aiDatasets = analyticsBundle?.bangla_ai?.datasets || [];

  const latestTrade = tradeTrends[tradeTrends.length - 1];
  const totalPowerMw = fuelMix.reduce((sum, item) => sum + (Number(item.installed_capacity_mw) || 0), 0);

  const kpis = [
    {
      label: 'Subject Categories',
      value: stats.total_categories || categories.length || 32,
      sub: `${newCategories.length} newly added`,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Repository Files',
      value: formatCompact(stats.total_repo_files || 53718),
      sub: 'JSON, CSV & GeoJSON',
      accent: 'text-sky-600 dark:text-sky-400',
    },
    {
      label: 'Admin Upazilas',
      value: formatNumber(stats.total_upazilas || 494),
      sub: `${stats.total_divisions || 8} Div • ${stats.total_districts || 64} Dist`,
      accent: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'Schools & Colleges',
      value: formatCompact(stats.total_educational_institutions || 40003),
      sub: 'With EIIN & contacts',
      accent: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Bank Branches',
      value: formatNumber(stats.total_bank_branches || 8751),
      sub: 'BEFTN routing numbers',
      accent: 'text-teal-600 dark:text-teal-400',
    },
    {
      label: 'Land Khatians',
      value: formatCompact(stats.total_land_khatians || 93953),
      sub: `${formatCompact(stats.total_mouza_maps || 226157)} Mouza maps`,
      accent: 'text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Editorial National Data Portal Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-[#1B2A24] bg-gradient-to-br from-white via-emerald-50/40 to-slate-50 dark:from-[#0B1411] dark:via-[#08100D] dark:to-[#060A09] p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-[#f42a41]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              <span className="w-2 h-2 rounded-full bg-[#f42a41] animate-pulse" />
              Bangladesh National Open Data Repository
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-zinc-900/90 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              MIT Open Data • {datasetsCatalog?.total_datasets || 42} Verified Schemas
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            Machine-Readable Public Data for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
              All of Bangladesh
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
            Unified access to <strong className="text-slate-900 dark:text-white">{stats.total_categories || 32} subject categories</strong>,{' '}
            <strong className="text-slate-900 dark:text-white">494 Upazila profiles</strong>, national energy &amp; trade analytics,{' '}
            <strong className="text-slate-900 dark:text-white">{aiDatasets.length || 18} Bangla AI benchmarks</strong>, and a{' '}
            <strong className="text-slate-900 dark:text-white">2.33 TB Google Drive Mouza Maps</strong> archive.
          </p>

          {/* Instant Search & Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              onClick={onOpenSearch}
              className="flex-1 min-w-0 max-w-xl flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#060A09] border border-slate-300 dark:border-[#243830] hover:border-emerald-500 dark:hover:border-emerald-500/60 text-left shadow-sm transition-all group"
            >
              <span className="flex items-center gap-3 min-w-0 text-sm text-slate-500 dark:text-zinc-400">
                <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">
                  Search 50,000+ schools, EIIN, hospitals, bank routing numbers, datasets...
                </span>
              </span>
              <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800">
                Ctrl K
              </kbd>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                Browse {stats.total_categories || 32} Categories
              </button>
              <button
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-[#101A17] hover:bg-slate-100 dark:hover:bg-[#16231F] text-slate-800 dark:text-zinc-100 border border-slate-300 dark:border-[#243830] text-sm font-bold transition-colors"
              >
                <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                National Analytics
              </button>
            </div>
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-8 pt-6 border-t border-slate-200/80 dark:border-[#1B2A24]">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="p-3.5 rounded-xl bg-white/80 dark:bg-[#060A09]/70 border border-slate-200/70 dark:border-[#1B2A24]"
            >
              <div className={`text-xl sm:text-2xl font-display font-extrabold font-mono tabular-nums ${kpi.accent}`}>
                {kpi.value}
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-zinc-200 mt-0.5">
                {kpi.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                {kpi.sub}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Bangladesh Map + Quick Spotlight Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BangladeshMap
            districts={districts}
            divisions={divisions}
            onSelectDistrict={(div, dist) => onJumpToUpazila(div, dist)}
          />
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          {/* Analytics Snapshot Card */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400">
                <BarChart3 className="w-4 h-4" />
                National Insights
              </span>
              <button
                onClick={() => onNavigate('analytics')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                Open Dashboard <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200/70 dark:border-zinc-800/80">
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">Installed Grid Power</div>
                <div className="text-lg font-mono font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {formatNumber(totalPowerMw)} MW
                </div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
                  {fuelMix.length} fuel sources
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200/70 dark:border-zinc-800/80">
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Exports ({latestTrade?.fiscal_year || 'Recent'})
                </div>
                <div className="text-lg font-mono font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  ${formatCompact((latestTrade?.merchandise_exports_million_usd || 44470) * 1000000).replace('$', '')}
                </div>
                <div className="text-[10px] text-amber-600 dark:text-amber-400 font-medium mt-0.5">
                  EPB &amp; BB series
                </div>
              </div>
            </div>
          </div>

          {/* Bangla AI Hub Spotlight */}
          <div className="surface-card p-5 space-y-3 bg-gradient-to-br from-rose-500/5 via-transparent to-violet-500/5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                <BrainCircuit className="w-4 h-4" />
                Bangla AI &amp; ML Hub
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">
                {aiDatasets.length || 18} BENCHMARKS
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Curated Bengali NLP corpora, Common Voice &amp; OpenSLR speech recognition, OCR, sentiment analysis, and regional dialect datasets with Python loaders.
            </p>
            <button
              onClick={() => onNavigate('ai-hub')}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black text-xs font-bold transition-colors"
            >
              Explore Bangla AI Hub <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2.33 TB Mouza Maps & Drive Mirror */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                <HardDrive className="w-4 h-4" />
                2.33 TB Mouza Maps Archive
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                Zero-Zip Policy
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              {formatNumber(stats.total_mouza_maps || 226157)} high-resolution CS/SA/RS/BS Mouza map PDFs &amp; JPGs mirrored directly in uncompressed Google Drive folders.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={MAPS_DRIVE_ROOT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                Drive Maps <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={MOUZAMAP_PORTAL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 text-xs font-bold transition-colors"
              >
                Mouza Portal <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Newly Added 10 Categories Showcase */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white">
                10 Newly Added National Categories
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Verified JSON + CSV datasets with JSON Schema validation and full provenance metadata.
            </p>
          </div>
          <button
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 text-xs font-bold transition-colors"
          >
            View All {categories.length} Categories <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {newCategories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className="surface-card-hover p-4 text-left flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    /{cat.name}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#f42a41]/10 text-[#f42a41]">
                    NEW
                  </span>
                </div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mt-2.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1B2A24] flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                <span>{cat.total_files} files</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                  Explore →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Portals & Developer Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('explorer')}
          className="surface-card-hover p-5 text-left flex items-start gap-4 group"
        >
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
              494 Upazila Explorer
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Drill down Division → District → Upazila for schools, hospitals, bank routing numbers, unions, khatians, and governance portals.
            </p>
          </div>
        </button>

        <button
          onClick={() => onNavigate('developers')}
          className="surface-card-hover p-5 text-left flex items-start gap-4 group"
        >
          <div className="p-3 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
            <FileCode2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">
              Developer API &amp; Snippets
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Copy ready-to-run Python (pandas), JavaScript, R, and cURL loaders pointing straight to GitHub raw JSON/CSV endpoints.
            </p>
          </div>
        </button>

        <a
          href={DRIVE_ROOT_URL}
          target="_blank"
          rel="noreferrer"
          className="surface-card-hover p-5 text-left flex items-start gap-4 group"
        >
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 inline-flex items-center gap-1.5">
              Full Google Drive Mirror <ExternalLink className="w-3.5 h-3.5" />
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Access oversized datasets, complete medicine archives, and uncompressed Mouza map directories directly on Drive.
            </p>
          </div>
        </a>
      </section>
    </div>
  );
}
