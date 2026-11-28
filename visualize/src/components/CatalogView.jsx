'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Layers,
  FolderOpen,
  Compass,
  FileJson,
  FileSpreadsheet,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import { DOMAIN_BADGE_STYLES } from '../lib/constants';
import { formatNumber, formatSizeMb } from '../lib/formatters';
import InlineDataViewer from './InlineDataViewer';

export default function CatalogView({
  overview,
  analyticsBundle,
  initialCategory = '',
  initialSubcategory = '',
  onOpenUpazilaExplorer,
}) {
  const categories = overview?.categories || [];
  const defaultCat = initialCategory || categories[0]?.name || 'energy';

  const [activeCategory, setActiveCategory] = useState(defaultCat);
  const [catSearch, setCatSearch] = useState('');
  const [catDetail, setCatDetail] = useState(null);
  const [catLoading, setCatLoading] = useState(true);

  const [activeSubcatId, setActiveSubcatId] = useState(initialSubcategory || '');
  const [fileFilter, setFileFilter] = useState('');
  const [activeFile, setActiveFile] = useState(null);

  // Sync when navigated from HomeView or CommandPalette
  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
      setActiveSubcatId(initialSubcategory || '');
    }
  }, [initialCategory, initialSubcategory]);

  // Load per-category detail JSON
  useEffect(() => {
    if (!activeCategory) return;
    let cancelled = false;
    setCatLoading(true);
    setFileFilter('');

    fetch(`/data/categories/${encodeURIComponent(activeCategory)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setCatDetail(data);
        const subcats = data.subcategories || [];
        const matched =
          (activeSubcatId && subcats.find((s) => s.id === activeSubcatId)) || subcats[0] || null;
        setActiveSubcatId(matched?.id || '');
        const files = matched?.files || [];
        const preferred =
          files.find((f) => f.ext === 'json' && (f.size_kb || 0) <= 4096) ||
          files.find((f) => f.ext === 'json') ||
          files[0] ||
          null;
        setActiveFile(preferred);
        setCatLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCatDetail(null);
          setCatLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeCategory]);

  // Update active file when user switches sub-category tab
  const activeSubcat = useMemo(() => {
    const subcats = catDetail?.subcategories || [];
    return subcats.find((s) => s.id === activeSubcatId) || subcats[0] || null;
  }, [catDetail, activeSubcatId]);

  const handleSelectSubcat = (subcat) => {
    setActiveSubcatId(subcat.id);
    setFileFilter('');
    const files = subcat.files || [];
    const preferred =
      files.find((f) => f.ext === 'json' && (f.size_kb || 0) <= 4096) ||
      files.find((f) => f.ext === 'json') ||
      files[0] ||
      null;
    setActiveFile(preferred);
  };

  const filteredSidebarCats = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q)
    );
  }, [categories, catSearch]);

  const visibleFiles = useMemo(() => {
    const files = activeSubcat?.files || [];
    const q = fileFilter.trim().toLowerCase();
    if (!q) return files;
    return files.filter(
      (f) => f.name.toLowerCase().includes(q) || f.title.toLowerCase().includes(q)
    );
  }, [activeSubcat, fileFilter]);

  const domainBadge =
    DOMAIN_BADGE_STYLES[catDetail?.domain] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-900 dark:text-zinc-300';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: All 32 Categories */}
      <aside className="lg:col-span-3 surface-card p-4 space-y-3 lg:sticky lg:top-20">
        <div className="flex items-center justify-between">
          <span className="text-xs font-display font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-200 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Categories ({categories.length})
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={catSearch}
            onChange={(e) => setCatSearch(e.target.value)}
            placeholder="Find category..."
            className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Mobile select */}
        <div className="lg:hidden">
          <select
            value={activeCategory}
            onChange={(e) => {
              setActiveCategory(e.target.value);
              setActiveSubcatId('');
            }}
            aria-label="Select category"
            className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
          >
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.title} ({c.total_files} files)
              </option>
            ))}
          </select>
        </div>

        {/* Desktop scrollable list */}
        <div className="hidden lg:flex flex-col gap-1 max-h-[68vh] overflow-y-auto pr-1">
          {filteredSidebarCats.map((cat) => {
            const active = cat.name === activeCategory;
            return (
              <button
                key={cat.name}
                onClick={() => {
                  setActiveCategory(cat.name);
                  setActiveSubcatId('');
                }}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-all ${
                  active
                    ? 'bg-emerald-600 text-white font-bold shadow-sm'
                    : 'hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300 font-medium'
                }`}
              >
                <span className="truncate flex items-center gap-1.5">
                  <span className="truncate">{cat.title}</span>
                  {cat.is_new && (
                    <span
                      className={`text-[9px] px-1 py-0.2 rounded font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-rose-50 text-[#f42a41] dark:bg-rose-500/10'
                      }`}
                    >
                      NEW
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] font-mono tabular-nums shrink-0 ${
                    active ? 'text-emerald-100' : 'text-slate-400 dark:text-zinc-500'
                  }`}
                >
                  {formatNumber(cat.total_files)}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Workspace: Category -> Sub-Categories -> Files -> Inline Data Table */}
      <div className="lg:col-span-9 space-y-5 min-w-0">
        {catLoading ? (
          <div className="surface-card py-16 text-center text-slate-500 dark:text-zinc-400">
            <RefreshCw className="w-7 h-7 animate-spin mx-auto text-emerald-500 mb-2" />
            <p className="text-xs font-mono">Loading {activeCategory} sub-categories...</p>
          </div>
        ) : catDetail ? (
          <>
            {/* Category Header Card */}
            <div className="surface-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${domainBadge}`}>
                      {catDetail.domain}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      {formatNumber(catDetail.total_files)} files • {formatSizeMb(catDetail.total_size_mb)}
                    </span>
                  </div>
                  <h2 className="text-2xl font-display font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <FolderOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    {catDetail.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
                    {catDetail.description}
                  </p>
                </div>

                {catDetail.has_upazila_explorer && (
                  <button
                    onClick={onOpenUpazilaExplorer}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors shrink-0"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Browse by 494 Upazilas
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sub-Category Tabs */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#1B2A24] space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Sub-Categories ({catDetail.subcategories?.length || 0})
                </div>
                <div className="flex flex-wrap gap-2">
                  {(catDetail.subcategories || []).map((sc) => {
                    const isActive = activeSubcat?.id === sc.id;
                    return (
                      <button
                        key={sc.id}
                        onClick={() => handleSelectSubcat(sc)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                          isActive
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 hover:bg-slate-100 dark:bg-[#060A09] dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-[#1B2A24]'
                        }`}
                      >
                        <span>{sc.title}</span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-200/80 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                          }`}
                        >
                          {sc.file_count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Files inside Active Sub-Category */}
            {activeSubcat && (
              <div className="surface-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                      {activeSubcat.title} — Datasets ({activeSubcat.file_count} total)
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Click any dataset below to inspect its full table, search records, or export CSV/JSON right here.
                    </p>
                  </div>
                  {(activeSubcat.files?.length || 0) > 6 && (
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2 text-slate-400" />
                      <input
                        type="text"
                        value={fileFilter}
                        onChange={(e) => setFileFilter(e.target.value)}
                        placeholder="Filter files in sub-category..."
                        className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto pr-1">
                  {visibleFiles.map((f) => {
                    const selected = activeFile?.path === f.path;
                    const Icon = f.ext === 'csv' ? FileSpreadsheet : FileJson;
                    return (
                      <button
                        key={f.path}
                        onClick={() => setActiveFile(f)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                          selected
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600 shadow-sm'
                            : 'bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 dark:bg-[#060A09] dark:hover:bg-zinc-900 dark:text-zinc-300 border-slate-200 dark:border-[#1B2A24]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate max-w-[210px]">{f.title}</span>
                        <span className="text-[10px] font-mono opacity-70">.{f.ext}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Embedded In-Website Data Viewer */}
            <InlineDataViewer
              file={activeFile}
              analyticsBundle={analyticsBundle}
              filterHint={activeSubcat?.filter_hint}
            />
          </>
        ) : (
          <div className="surface-card p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
            Select a category from the left to explore its sub-categories and datasets.
          </div>
        )}
      </div>
    </div>
  );
}
