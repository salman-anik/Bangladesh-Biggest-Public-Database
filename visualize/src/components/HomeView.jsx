'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  BarChart3,
  BrainCircuit,
  Compass,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
  Layers,
  ChevronRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import BangladeshMap from './BangladeshMap';
import { formatNumber, formatCompact } from '../lib/formatters';
import { DOMAINS, DOMAIN_BADGE_STYLES } from '../lib/constants';

const CHART_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#f42a41', '#8b5cf6', '#14b8a6', '#ec4899'];

const chartTooltipStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#0f172a',
  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
};

export default function HomeView({
  overview,
  analyticsBundle,
  datasetsCatalog,
  onNavigate,
  onOpenSearch,
  onJumpToUpazila,
  onOpenCategory,
}) {
  const [domainFilter, setDomainFilter] = useState('All');
  const [catQuery, setCatQuery] = useState('');

  const stats = overview?.stats || {};
  const categories = overview?.categories || [];
  const districts = analyticsBundle?.geography?.districts || [];
  const divisions = analyticsBundle?.geography?.divisions || [];

  const fuelMix = analyticsBundle?.energy?.generation_fuel_mix || [];
  const tradeTrends = analyticsBundle?.trade?.trade_balance_trends || [];
  const fisheriesDiv = analyticsBundle?.fisheries?.fisheries_production_by_division || [];
  const cityCorps = (analyticsBundle?.housing?.city_corporations || []).slice(0, 8);

  const filteredCategories = useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    return categories.filter((c) => {
      if (domainFilter !== 'All' && c.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.subcategories || []).some((s) => s.title.toLowerCase().includes(q))
      );
    });
  }, [categories, domainFilter, catQuery]);

  const statCards = [
    {
      label: 'Subject Categories',
      value: formatNumber(stats.total_categories || categories.length || 32),
      sub: `${stats.total_subcategories || 130}+ Sub-Categories`,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Structured Files',
      value: formatNumber(stats.total_repo_files || 53718),
      sub: 'JSON, CSV & GeoJSON',
      color: 'text-sky-600 dark:text-sky-400',
    },
    {
      label: 'Admin Upazilas',
      value: formatNumber(stats.total_upazilas || 494),
      sub: `${stats.total_divisions || 8} Div • ${stats.total_districts || 64} Dist`,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Schools & Colleges',
      value: formatNumber(stats.total_educational_institutions || 40003),
      sub: 'Verified EIIN directory',
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Hospitals & Clinics',
      value: formatNumber(stats.total_hospitals || 3590),
      sub: 'Beds, ICU & Hotlines',
      color: 'text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Bank Branches',
      value: formatNumber(stats.total_bank_branches || 8751),
      sub: 'BEFTN Routing Codes',
      color: 'text-teal-600 dark:text-teal-400',
    },
    {
      label: 'Land Khatians',
      value: formatNumber(stats.total_land_khatians || 93953),
      sub: `${formatCompact(stats.total_mouzas || 171877)} Mouzas`,
      color: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'Mouza Maps Indexed',
      value: formatNumber(stats.total_mouza_maps || 226157),
      sub: '2.33 TB Archive Index',
      color: 'text-orange-600 dark:text-orange-400',
    },
  ];

  return (
    <div className="space-y-10">
      {/* 1. Clean White National Statistics & Data Portal Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-[#1B2A24] bg-white dark:bg-[#0D1412] p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-24 w-64 h-64 rounded-full bg-[#f42a41]/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25">
              <span className="w-2 h-2 rounded-full bg-[#f42a41]" />
              Bangladesh National Open Data &amp; Statistics Portal
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {datasetsCatalog?.total_datasets || 42} Verified Schemas • Browse 100% Inside Website
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            National Statistics &amp; Open Datasets for{' '}
            <span className="text-emerald-600 dark:text-emerald-400">Bangladesh</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
            Explore live national statistics, browse all <strong className="text-slate-900 dark:text-white">{categories.length} categories</strong> and their sub-categories right inside the website, inspect tables, and drill down across <strong className="text-slate-900 dark:text-white">494 Upazilas</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              onClick={onOpenSearch}
              className="flex-1 min-w-0 max-w-xl flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 dark:bg-[#060A09] border border-slate-200 dark:border-[#243830] hover:border-emerald-500 text-left transition-all"
            >
              <span className="flex items-center gap-3 min-w-0 text-sm text-slate-500 dark:text-zinc-400">
                <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">
                  Search 50,000+ schools, EIIN, hospitals, bank routing, categories...
                </span>
              </span>
              <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-white dark:bg-zinc-900 text-slate-500 border border-slate-200 dark:border-zinc-800 shrink-0">
                Ctrl K
              </kbd>
            </button>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => onOpenCategory(categories[0]?.name || 'energy')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                Open Data Browser
              </button>
              <button
                onClick={() => onNavigate('explorer')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#101A17] dark:hover:bg-[#16231F] text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-[#243830] text-sm font-bold transition-colors"
              >
                <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                494 Upazilas
              </button>
            </div>
          </div>
        </div>

        {/* 8 National Statistics Cards */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-[#1B2A24]">
          {statCards.map((kpi) => (
            <div
              key={kpi.label}
              className="p-4 rounded-2xl bg-slate-50/80 dark:bg-[#060A09]/70 border border-slate-200/80 dark:border-[#1B2A24]"
            >
              <div className={`text-xl sm:text-2xl font-display font-extrabold font-mono tabular-nums ${kpi.color}`}>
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

      {/* 2. Live National Statistics Charts Directly on the Front Page */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 dark:text-white">
                Bangladesh National Statistics Overview
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
              Live visualizations across Energy, Trade &amp; Remittances, Fisheries, and Urban Demographics.
            </p>
          </div>
          <button
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 text-xs font-bold transition-colors"
          >
            All 6 Sector Dashboards <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Chart 1: Power Generation Fuel Mix */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  Power Generation Fuel Mix (MW)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">BPDB installed grid capacity share</p>
              </div>
              <button
                onClick={() => onOpenCategory('energy', 'generation_fuel_mix')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Inspect Data →
              </button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fuelMix}
                    dataKey="installed_capacity_mw"
                    nameKey="fuel_category"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={86}
                    paddingAngle={2}
                  >
                    {fuelMix.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => `${formatNumber(v)} MW`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Trade & Remittances */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  Exports, Imports &amp; Remittances ($ Million)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Multi-year macro trade &amp; remittance series</p>
              </div>
              <button
                onClick={() => onOpenCategory('trade', 'trade_balance')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Inspect Data →
              </button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={tradeTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis dataKey="fiscal_year" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area
                    type="monotone"
                    dataKey="merchandise_imports_million_usd"
                    name="Imports ($M)"
                    stroke="#f42a41"
                    fill="#f42a41"
                    fillOpacity={0.1}
                  />
                  <Area
                    type="monotone"
                    dataKey="merchandise_exports_million_usd"
                    name="Exports ($M)"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="remittance_inflow_million_usd"
                    name="Remittance ($M)"
                    stroke="#0ea5e9"
                    fill="#0ea5e9"
                    fillOpacity={0.14}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Fisheries Production by Division */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  Fisheries Production by Division (MT)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Inland culture, capture &amp; marine breakdown</p>
              </div>
              <button
                onClick={() => onOpenCategory('fisheries', 'division_production')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Inspect Data →
              </button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fisheriesDiv}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis dataKey="division" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="inland_culture_mt" name="Culture (MT)" stackId="a" fill="#10b981" />
                  <Bar dataKey="inland_capture_mt" name="Capture (MT)" stackId="a" fill="#0ea5e9" />
                  <Bar dataKey="marine_mt" name="Marine (MT)" stackId="a" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Top City Corporations Population */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  City Corporations Population (Census 2022)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Major metropolitan population distribution</p>
              </div>
              <button
                onClick={() => onOpenCategory('housing', 'city_corporations')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Inspect Data →
              </button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cityCorps} margin={{ bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis
                    dataKey="city_corporation"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={(v) => v.replace(' City Corporation', '')}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="population_census_2022" name="Population" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 3. All 32 Categories & Their Sub-Categories Directly on the Front Page */}
      <section className="space-y-4">
        <div className="surface-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 dark:text-white">
                  All {categories.length} Database Categories &amp; Sub-Categories
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
                Click any category or sub-category pill to browse and inspect its datasets right inside the website.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={catQuery}
                onChange={(e) => setCatQuery(e.target.value)}
                placeholder="Filter categories or sub-categories..."
                className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DOMAINS.map((dom) => (
              <button
                key={dom.id}
                onClick={() => setDomainFilter(dom.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  domainFilter === dom.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                {dom.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((cat) => {
            const domainBadge = DOMAIN_BADGE_STYLES[cat.domain] || 'bg-slate-100 text-slate-700 border-slate-200';
            const subcats = cat.subcategories || [];

            return (
              <div
                key={cat.name}
                className="surface-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${domainBadge}`}>
                          {cat.domain}
                        </span>
                        {cat.is_new && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-50 text-[#f42a41] dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20">
                            NEW
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onOpenCategory(cat.name)}
                        className="text-left text-base font-display font-extrabold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block pt-0.5"
                      >
                        {cat.title}
                      </button>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-zinc-400 shrink-0 tabular-nums">
                      {formatNumber(cat.total_files)} files
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>

                  {/* Sub-categories pills for EVERY category */}
                  <div className="pt-2 border-t border-slate-100 dark:border-[#1B2A24] space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                      Sub-Categories ({subcats.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {subcats.slice(0, 5).map((sc) => (
                        <button
                          key={sc.id}
                          onClick={() => onOpenCategory(cat.name, sc.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-600 text-slate-700 hover:text-white dark:bg-[#060A09] dark:hover:bg-emerald-600 dark:text-zinc-300 border border-slate-200/80 dark:border-[#1B2A24] text-[11px] font-semibold transition-colors"
                        >
                          <span>{sc.title}</span>
                          <span className="opacity-65 font-mono text-[10px]">({sc.file_count})</span>
                        </button>
                      ))}
                      {subcats.length > 5 && (
                        <button
                          onClick={() => onOpenCategory(cat.name)}
                          className="px-2 py-1 rounded-lg text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          +{subcats.length - 5} more
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenCategory(cat.name)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white dark:bg-emerald-500/10 dark:hover:bg-emerald-600 dark:text-emerald-300 dark:hover:text-white border border-emerald-200 dark:border-emerald-500/20 text-xs font-bold transition-colors"
                >
                  Browse {cat.title} Inside Portal
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive Bangladesh Map & Bangla AI Hub Highlight */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BangladeshMap
            districts={districts}
            divisions={divisions}
            onSelectDistrict={(div, dist) => onJumpToUpazila(div, dist)}
          />
        </div>

        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                <BrainCircuit className="w-4 h-4" />
                Bangla AI &amp; ML Hub
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300 border border-rose-200 dark:border-rose-500/20">
                18 BENCHMARKS
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Explore Bengali NLP corpora, speech recognition, OCR, machine translation, and regional dialect datasets right inside the portal.
            </p>
            <button
              onClick={() => onNavigate('ai-hub')}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black text-xs font-bold transition-colors"
            >
              Open Bangla AI Hub <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Compass className="w-4 h-4" />
              494 Upazila Local Explorer
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Drill down Division → District → Upazila for schools (EIIN), hospitals, bank routing numbers, unions, postcodes, land khatians, and governance portals.
            </p>
            <button
              onClick={() => onNavigate('explorer')}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              Launch Upazila Explorer <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
