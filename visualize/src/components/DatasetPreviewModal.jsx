'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Search,
  Download,
  Copy,
  Check,
  ExternalLink,
  Table,
  Code2,
  RefreshCw,
  AlertCircle,
  ArrowUpDown,
} from 'lucide-react';
import { copyToClipboard, downloadCSV, downloadJSON } from '../lib/formatters';
import { GITHUB_RAW_BASE, GITHUB_REPO_URL } from '../lib/constants';

export default function DatasetPreviewModal({ dataset, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewType, setViewType] = useState('table');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);

  const rawUrl = dataset?.rawUrl || (dataset?.json_path ? `${GITHUB_RAW_BASE}/${dataset.json_path}` : null);
  const githubUrl = dataset?.githubUrl || (dataset?.json_path ? `${GITHUB_REPO_URL}/blob/main/${dataset.json_path}` : null);

  useEffect(() => {
    if (!dataset) return;
    setQuery('');
    setSortKey('');
    setViewType('table');
    setError(null);

    if (dataset.inlineData) {
      setData(dataset.inlineData);
      setLoading(false);
      return;
    }

    if (!rawUrl) {
      setError('No JSON URL available for live preview.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(rawUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(`Failed to fetch dataset (${err.message}). Open on GitHub instead.`);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dataset, rawUrl]);

  const rows = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'object') {
      const arrayProp = Object.values(data).find((v) => Array.isArray(v) && v.length > 0 && typeof v[0] === 'object');
      if (arrayProp) return arrayProp;
      return [data];
    }
    return [];
  }, [data]);

  const columns = useMemo(() => {
    if (!rows.length || typeof rows[0] !== 'object' || rows[0] === null) return [];
    const set = new Set();
    rows.slice(0, 20).forEach((r) => {
      if (r && typeof r === 'object') Object.keys(r).forEach((k) => set.add(k));
    });
    return Array.from(set);
  }, [rows]);

  const filteredRows = useMemo(() => {
    let list = rows;
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      list = list.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
    }
    if (sortKey) {
      list = [...list].sort((a, b) => {
        const av = a?.[sortKey];
        const bv = b?.[sortKey];
        if (typeof av === 'number' && typeof bv === 'number') {
          return sortAsc ? av - bv : bv - av;
        }
        return sortAsc
          ? String(av ?? '').localeCompare(String(bv ?? ''))
          : String(bv ?? '').localeCompare(String(av ?? ''));
      });
    }
    return list.slice(0, 250);
  }, [rows, query, sortKey, sortAsc]);

  if (!dataset) return null;

  const pythonSnippet = rawUrl
    ? `import pandas as pd\ndf = pd.read_json("${rawUrl}")\nprint(df.head())`
    : '';

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0D1412] border border-slate-200 dark:border-[#1B2A24] rounded-2xl max-w-6xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#1B2A24] flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                Live Dataset Preview
              </span>
              {dataset.json_path && (
                <code className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                  {dataset.json_path}
                </code>
              )}
            </div>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-1">
              {dataset.title || dataset.dataset_name || dataset.name}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {rows.length > 0 && (
              <>
                <button
                  onClick={() => downloadCSV(rows, `${dataset.name || 'dataset'}.csv`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
                <button
                  onClick={() => downloadJSON(data, `${dataset.name || 'dataset'}.json`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 text-xs font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> JSON
                </button>
              </>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-semibold"
              >
                GitHub <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <button
              onClick={onClose}
              aria-label="Close dataset preview"
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50/70 dark:bg-[#060A09]/60 border-b border-slate-200 dark:border-[#1B2A24] flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${rows.length} rows...`}
              className="w-full bg-white dark:bg-[#0D1412] border border-slate-300 dark:border-[#1B2A24] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              {filteredRows.length} / {rows.length} rows • {columns.length} cols
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0D1412] p-0.5">
              <button
                onClick={() => setViewType('table')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                  viewType === 'table'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                <Table className="w-3.5 h-3.5" /> Table
              </button>
              <button
                onClick={() => setViewType('json')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                  viewType === 'json'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" /> JSON
              </button>
            </div>
            {pythonSnippet && (
              <button
                onClick={() => {
                  copyToClipboard(pythonSnippet);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1800);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-200/70 dark:bg-zinc-900 text-xs font-mono font-semibold text-slate-700 dark:text-zinc-300"
              >
                {copiedCode ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copiedCode ? 'Copied Python' : 'Python'}
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4 sm:p-5">
          {loading ? (
            <div className="py-16 text-center text-slate-500 dark:text-zinc-400">
              <RefreshCw className="w-7 h-7 animate-spin mx-auto text-emerald-500 mb-2" />
              <p className="text-xs font-mono">Fetching live dataset from GitHub...</p>
            </div>
          ) : error ? (
            <div className="py-14 text-center text-slate-500 dark:text-zinc-400 space-y-2">
              <AlertCircle className="w-8 h-8 mx-auto text-rose-500" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          ) : viewType === 'json' ? (
            <pre className="text-xs font-mono bg-slate-950 text-emerald-300 p-4 rounded-xl overflow-auto max-h-[55vh] leading-relaxed">
              {JSON.stringify(filteredRows.slice(0, 50), null, 2)}
            </pre>
          ) : columns.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-10">No tabular rows found in this file.</p>
          ) : (
            <div className="overflow-x-auto border border-slate-200 dark:border-[#1B2A24] rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100 dark:bg-[#060A09] sticky top-0 z-10">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col}
                        onClick={() => {
                          if (sortKey === col) setSortAsc(!sortAsc);
                          else {
                            setSortKey(col);
                            setSortAsc(true);
                          }
                        }}
                        className="px-3 py-2.5 font-mono font-bold text-slate-700 dark:text-zinc-300 border-b border-slate-200 dark:border-[#1B2A24] cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 whitespace-nowrap"
                      >
                        <span className="inline-flex items-center gap-1">
                          {col}
                          <ArrowUpDown className="w-3 h-3 opacity-50" />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1B2A24]">
                  {filteredRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors"
                    >
                      {columns.map((col) => {
                        const val = row?.[col];
                        const display =
                          val === null || val === undefined
                            ? '—'
                            : typeof val === 'object'
                            ? JSON.stringify(val)
                            : String(val);
                        return (
                          <td
                            key={col}
                            className="px-3 py-2 text-slate-700 dark:text-zinc-300 max-w-[280px] truncate"
                            title={display}
                          >
                            {display}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
