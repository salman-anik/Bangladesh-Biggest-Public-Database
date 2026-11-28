'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Folder,
  MapPin,
  BrainCircuit,
  RefreshCw,
  ArrowRight,
  Database,
} from 'lucide-react';

export default function CommandPalette({
  isOpen,
  onClose,
  overview,
  analyticsBundle,
  searchIndex,
  searchIndexLoading,
  onSelectCategory,
  onJumpToUpazila,
  onSelectAIHub,
  onOpenEntityModal,
}) {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const categories = overview?.categories || [];
  const aiDatasets = analyticsBundle?.bangla_ai?.datasets || [];
  const hierarchy = overview?.hierarchy || {};

  const upazilaMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const results = [];
    for (const div of Object.keys(hierarchy)) {
      const dists = hierarchy[div]?.districts || {};
      for (const dist of Object.keys(dists)) {
        const upzs = dists[dist]?.upazilas || [];
        for (const upz of upzs) {
          if (
            upz.toLowerCase().includes(q) ||
            dist.toLowerCase().includes(q) ||
            div.toLowerCase().includes(q)
          ) {
            results.push({ div, dist, upz });
            if (results.length >= 12) return results;
          }
        }
      }
    }
    return results;
  }, [query, hierarchy]);

  const categoryMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories.slice(0, 6);
    return categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [query, categories]);

  const aiMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return aiDatasets
      .filter(
        (d) =>
          d.dataset_name?.toLowerCase().includes(q) ||
          d.task_category?.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, aiDatasets]);

  const entityMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2 || !searchIndex?.length) return [];
    return searchIndex
      .filter((item) => {
        if (filterType !== 'All' && item.category !== filterType) return false;
        return (
          (item.name && item.name.toLowerCase().includes(q)) ||
          (item.bn_name && item.bn_name.includes(q)) ||
          (item.upazila && item.upazila.toLowerCase().includes(q)) ||
          (item.district && item.district.toLowerCase().includes(q)) ||
          (item.details && item.details.toLowerCase().includes(q)) ||
          (item.meta && item.meta.toLowerCase().includes(q))
        );
      })
      .slice(0, 30);
  }, [query, filterType, searchIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-start justify-center pt-12 sm:pt-20 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0D1412] border border-slate-200 dark:border-[#1B2A24] rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-slate-200 dark:border-[#1B2A24] flex items-center gap-3">
          <Search className="w-5 h-5 text-emerald-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories, 494 upazilas, EIIN schools, hospitals, bank routing, Bangla AI..."
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
          />
          {searchIndexLoading && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
              <RefreshCw className="w-3 h-3 animate-spin" /> Indexing 50K+
            </span>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Entity Filter Bar */}
        <div className="px-4 py-2 bg-slate-50/80 dark:bg-[#060A09]/70 border-b border-slate-200 dark:border-[#1B2A24] flex flex-wrap items-center gap-1.5">
          {['All', 'Education', 'Healthcare', 'Banking', 'Emergency', 'Postal'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterType(cat)}
              className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                filterType === cat
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-[#0D1412] text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-[#1B2A24]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Categories */}
          {categoryMatches.length > 0 && filterType === 'All' && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                Dataset Categories
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categoryMatches.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => {
                      onSelectCategory(cat.name);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-500/10 dark:bg-[#060A09] dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between text-left transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Folder className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="truncate">
                        <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                          {cat.title}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">/{cat.name}</span>
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Upazilas */}
          {upazilaMatches.length > 0 && filterType === 'All' && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                Administrative Upazilas
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {upazilaMatches.map((m, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onJumpToUpazila(m.div, m.dist, m.upz);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-sky-500/10 dark:bg-[#060A09] dark:hover:bg-sky-950/30 border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between text-left transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
                      <span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white block">
                          {m.upz}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {m.dist} › {m.div}
                        </span>
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bangla AI */}
          {aiMatches.length > 0 && filterType === 'All' && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                Bangla AI &amp; ML Datasets
              </div>
              <div className="space-y-1.5">
                {aiMatches.map((ds) => (
                  <button
                    key={ds.id}
                    onClick={() => {
                      onSelectAIHub();
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-rose-500/10 dark:bg-[#060A09] dark:hover:bg-rose-950/30 border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between text-left"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <BrainCircuit className="w-4 h-4 text-rose-500 shrink-0" />
                      <span className="truncate">
                        <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                          {ds.dataset_name}
                        </span>
                        <span className="text-[10px] text-slate-500">{ds.task_category}</span>
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 50K+ Entities */}
          {entityMatches.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
                Public Records ({entityMatches.length} top matches)
              </div>
              <div className="space-y-1.5">
                {entityMatches.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onOpenEntityModal(item);
                      onClose();
                    }}
                    className="w-full p-3 rounded-xl bg-slate-50 hover:bg-emerald-500/10 dark:bg-[#060A09] dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-[#1B2A24] text-left transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {item.district} {item.upazila ? `› ${item.upazila}` : ''}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                      {item.name}
                    </div>
                    {item.details && (
                      <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {item.details}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim().length >= 2 &&
            categoryMatches.length === 0 &&
            upazilaMatches.length === 0 &&
            aiMatches.length === 0 &&
            entityMatches.length === 0 &&
            !searchIndexLoading && (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-zinc-400 space-y-1">
                <Database className="w-8 h-8 mx-auto text-slate-400 dark:text-zinc-600 mb-2" />
                <p>No matches found for &ldquo;{query}&rdquo;.</p>
                <p>Try an EIIN number, district name, bank routing code, or dataset keyword.</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
