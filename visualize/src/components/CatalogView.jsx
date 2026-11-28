'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Layers,
  Database,
  HardDrive,
  ExternalLink,
  Eye,
  Folder,
  LayoutGrid,
  List,
  Globe,
  ShieldCheck,
  FileJson,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  DOMAINS,
  DOMAIN_BADGE_STYLES,
  MOUZAMAP_PORTAL_URL,
  VERIFICATION_BADGES,
} from '../lib/constants';
import { formatNumber, formatSizeMb } from '../lib/formatters';

export default function CatalogView({
  overview,
  datasetsCatalog,
  initialCategoryFilter = '',
  onPreviewDataset,
}) {
  const [subView, setSubView] = useState('categories'); // 'categories' | 'datasets'
  const [query, setQuery] = useState(initialCategoryFilter);
  const [domainFilter, setDomainFilter] = useState('All');
  const [sortBy, setSortBy] = useState('files');
  const [layoutMode, setLayoutMode] = useState('grid');
  const [expandedCat, setExpandedCat] = useState(initialCategoryFilter || null);

  const categories = overview?.categories || [];
  const datasets = datasetsCatalog?.datasets || [];

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((cat) => {
        if (domainFilter !== 'All' && cat.domain !== domainFilter) return false;
        if (!q) return true;
        return (
          cat.name.toLowerCase().includes(q) ||
          cat.title.toLowerCase().includes(q) ||
          cat.description.toLowerCase().includes(q) ||
          (cat.subfolders || []).some((s) => s.name.toLowerCase().includes(q)) ||
          (cat.root_files || []).some((f) => f.name.toLowerCase().includes(q))
        );
      })
      .slice()
      .sort((a, b) => {
        if (sortBy === 'name') return a.title.localeCompare(b.title);
        if (sortBy === 'size') return (b.total_size_mb || 0) - (a.total_size_mb || 0);
        if (sortBy === 'new') return (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0) || (b.total_files || 0) - (a.total_files || 0);
        return (b.total_files || 0) - (a.total_files || 0);
      });
  }, [categories, query, domainFilter, sortBy]);

  const filteredDatasets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return datasets.filter((ds) => {
      if (!q) return true;
      return (
        ds.dataset_name?.toLowerCase().includes(q) ||
        ds.category?.toLowerCase().includes(q) ||
        ds.subcategory?.toLowerCase().includes(q) ||
        ds.description?.toLowerCase().includes(q) ||
        ds.source?.toLowerCase().includes(q) ||
        ds.json_path?.toLowerCase().includes(q)
      );
    });
  }, [datasets, query]);

  return (
    <div className="space-y-5">
      {/* Catalog Header */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white">
                National Dataset Catalog ({categories.length} Categories • {datasets.length} Verified Schemas)
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Browse all {formatNumber(overview?.stats?.total_repo_files || 53718)} structured files across GitHub and uncompressed Google Drive mirrors, or preview JSON tables live in-browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={MOUZAMAP_PORTAL_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-xs font-bold transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              2.33 TB Mouza Maps ({formatNumber(overview?.stats?.total_mouza_maps || 226157)})
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Mode Switcher + Search + Sort */}
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-[#1B2A24] bg-slate-100 dark:bg-[#060A09] p-1 shrink-0">
            <button
              onClick={() => setSubView('categories')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                subView === 'categories'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              All Categories ({categories.length})
            </button>
            <button
              onClick={() => setSubView('datasets')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                subView === 'datasets'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Datasets ({datasets.length})
            </button>
          </div>

          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Filter by category, file name, BBS source, energy, trade, bangla_ai, land..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl pl-10 pr-16 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1.5 px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
              >
                Clear
              </button>
            )}
          </div>

          {subView === 'categories' && (
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort categories"
                className="bg-slate-50 dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="files">Sort: Most Files</option>
                <option value="size">Sort: Largest Size</option>
                <option value="new">Sort: Newest First</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>

              <div className="hidden sm:inline-flex rounded-xl border border-slate-200 dark:border-[#1B2A24] bg-slate-50 dark:bg-[#060A09] p-1">
                <button
                  onClick={() => setLayoutMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-lg ${
                    layoutMode === 'grid'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setLayoutMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-lg ${
                    layoutMode === 'list'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Domain Filter Pills */}
        {subView === 'categories' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-[#1B2A24]">
            {DOMAINS.map((dom) => (
              <button
                key={dom.id}
                onClick={() => setDomainFilter(dom.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  domainFilter === dom.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                {dom.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Categories View */}
      {subView === 'categories' ? (
        <div
          className={
            layoutMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
              : 'flex flex-col gap-3'
          }
        >
          {filteredCategories.map((cat) => {
            const isExpanded = expandedCat === cat.name;
            const jsonFiles = (cat.root_files || []).filter((f) => f.name.endsWith('.json') && f.name !== 'index.json');
            const domainBadge = DOMAIN_BADGE_STYLES[cat.domain] || 'bg-slate-100 text-slate-700 border-slate-200';

            return (
              <div
                key={cat.name}
                className="surface-card-hover p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                          /{cat.name}
                        </span>
                        {cat.is_new && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#f42a41]/10 text-[#f42a41]">
                            NEW
                          </span>
                        )}
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${domainBadge}`}>
                          {cat.domain}
                        </span>
                      </div>
                      <h3 className="text-base font-display font-extrabold text-slate-900 dark:text-white pt-1">
                        {cat.title}
                      </h3>
                    </div>

                    <div className="text-right text-[11px] font-mono text-slate-500 dark:text-zinc-400 tabular-nums shrink-0">
                      <div>
                        <strong className="text-slate-800 dark:text-zinc-200">
                          {formatNumber(cat.total_files)}
                        </strong>{' '}
                        files
                      </div>
                      <div>{formatSizeMb(cat.total_size_mb)}</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 leading-relaxed">
                    {cat.description}
                  </p>

                  {/* Quick Preview Chips for Root JSON Files */}
                  {jsonFiles.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1B2A24]">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500 flex items-center gap-1">
                          <FileJson className="w-3 h-3 text-emerald-500" />
                          Data Files ({jsonFiles.length} JSON)
                        </span>
                        {(cat.subfolders?.length > 4 || cat.root_files?.length > 4) && (
                          <button
                            onClick={() => setExpandedCat(isExpanded ? null : cat.name)}
                            className="inline-flex items-center gap-0.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                          >
                            {isExpanded ? (
                              <>
                                Less <ChevronUp className="w-3 h-3" />
                              </>
                            ) : (
                              <>
                                Expand <ChevronDown className="w-3 h-3" />
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(isExpanded ? jsonFiles : jsonFiles.slice(0, 3)).map((rf) => (
                          <button
                            key={rf.name}
                            onClick={() =>
                              onPreviewDataset({
                                name: rf.name.replace(/\.json$/, ''),
                                title: `${cat.title} — ${rf.name}`,
                                json_path: `${cat.name}/${rf.name}`,
                                rawUrl: rf.raw_url,
                                githubUrl: rf.github_url,
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 font-mono transition-colors"
                            title={`Live preview ${cat.name}/${rf.name}`}
                          >
                            <Eye className="w-3 h-3" />
                            {rf.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Subfolders */}
                  {cat.subfolders && cat.subfolders.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#1B2A24]">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                          Subfolders ({cat.total_subfolders})
                        </span>
                        {jsonFiles.length === 0 && cat.subfolders.length > 4 && (
                          <button
                            onClick={() => setExpandedCat(isExpanded ? null : cat.name)}
                            className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                          >
                            {isExpanded ? 'Show less' : 'Show all'}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(isExpanded ? cat.subfolders : cat.subfolders.slice(0, 5)).map((sf) => (
                          <a
                            key={sf.name}
                            href={sf.github_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 dark:bg-[#060A09] dark:hover:bg-emerald-950/60 dark:text-zinc-300 dark:hover:text-emerald-300 border border-slate-200 dark:border-[#1B2A24] font-mono transition-colors"
                          >
                            {sf.name}/ ({sf.file_count})
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1B2A24] flex items-center gap-2">
                  <a
                    href={cat.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-200 text-xs font-bold transition-colors"
                  >
                    <Database className="w-3.5 h-3.5" />
                    GitHub
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {cat.drive_folder_url && (
                    <a
                      href={cat.drive_folder_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                    >
                      <HardDrive className="w-3.5 h-3.5" />
                      Drive Mirror
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Verified Datasets Table/Card Catalog */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDatasets.map((ds) => {
            const badge = VERIFICATION_BADGES[ds.verification_status] || VERIFICATION_BADGES.verified;
            return (
              <div key={ds.id} className="surface-card-hover p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300">
                        {ds.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      {ds.record_count ? `${formatNumber(ds.record_count)} records` : ''}
                    </span>
                  </div>

                  <h3 className="text-base font-display font-bold text-slate-900 dark:text-white mt-2">
                    {ds.dataset_name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {ds.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    <span>
                      Source: <strong className="text-slate-700 dark:text-zinc-200">{ds.source}</strong>
                    </span>
                    <span>
                      Coverage: <strong className="text-slate-700 dark:text-zinc-200">{ds.geographic_coverage}</strong>
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-[#1B2A24] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ds.raw_json_url && (
                      <button
                        onClick={() =>
                          onPreviewDataset({
                            name: ds.id,
                            title: ds.dataset_name,
                            json_path: ds.json_path,
                            rawUrl: ds.raw_json_url,
                            githubUrl: ds.github_url,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview Table
                      </button>
                    )}
                    {ds.raw_csv_url && (
                      <a
                        href={ds.raw_csv_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-mono font-semibold"
                      >
                        CSV
                      </a>
                    )}
                  </div>

                  {ds.source_url && (
                    <a
                      href={ds.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Official Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
