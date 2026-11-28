'use client';

import React, { useMemo, useState } from 'react';
import {
  BrainCircuit,
  Search,
  Copy,
  Check,
  ExternalLink,
  HardDrive,
  Sparkles,
  FileCode,
  Tag,
} from 'lucide-react';
import { copyToClipboard } from '../lib/formatters';

export default function BanglaAIHubView({ analyticsBundle, onPreviewDataset }) {
  const datasets = analyticsBundle?.bangla_ai?.datasets || [];
  const [query, setQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState('All');
  const [copiedId, setCopiedId] = useState(null);

  const taskCategories = useMemo(() => {
    const unique = Array.from(new Set(datasets.map((d) => d.task_category).filter(Boolean)));
    return ['All', ...unique];
  }, [datasets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return datasets.filter((d) => {
      if (selectedTask !== 'All' && d.task_category !== selectedTask) return false;
      if (!q) return true;
      return (
        d.dataset_name?.toLowerCase().includes(q) ||
        d.task_category?.toLowerCase().includes(q) ||
        d.institution_or_author?.toLowerCase().includes(q) ||
        d.description?.toLowerCase().includes(q) ||
        d.huggingface_or_github_id?.toLowerCase().includes(q)
      );
    });
  }, [datasets, query, selectedTask]);

  const handleCopy = (code, id) => {
    copyToClipboard(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="surface-card p-6 bg-gradient-to-br from-rose-500/5 via-transparent to-violet-500/10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">
                <BrainCircuit className="w-3.5 h-3.5" />
                Bangla AI &amp; Machine Learning Hub
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                {datasets.length} Curated Benchmarks &amp; Corpora
              </span>
            </div>
            <h2 className="text-2xl font-display font-extrabold text-slate-900 dark:text-white mt-2">
              Bengali NLP, Speech (ASR), OCR &amp; Multimodal Research Datasets
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
              Verified Hugging Face, BUET CSE NLP, SUST, AI4Bharat, and Mozilla Common Voice benchmarks with ready-to-run Python <code className="font-mono text-emerald-600 dark:text-emerald-400">datasets</code> loaders.
            </p>
          </div>

          <button
            onClick={() =>
              onPreviewDataset({
                name: 'bangla_ai_datasets_catalog',
                title: 'Bangla AI & ML Datasets Catalog (18 Benchmarks)',
                json_path: 'bangla_ai/bangla_ai_datasets_catalog.json',
                inlineData: datasets,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Inspect Catalog Table / Export CSV
          </button>
        </div>

        {/* Search & Task Filter Chips */}
        <div className="mt-5 space-y-3">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search BanglaBERT, Common Voice, OCR, Sentiment, Dialects, BUET..."
              className="w-full bg-white dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {taskCategories.map((task) => (
              <button
                key={task}
                onClick={() => setSelectedTask(task)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  selectedTask === task
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                {task}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dataset Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((ds) => (
          <div key={ds.id} className="surface-card-hover p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">
                    {ds.id}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300">
                    <Tag className="w-2.5 h-2.5" />
                    {ds.task_category}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  {ds.license}
                </span>
              </div>

              <div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                  {ds.dataset_name}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                  {ds.institution_or_author} • <span className="font-mono">{ds.size_or_records}</span>
                </p>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                {ds.description}
              </p>

              {/* Formats & ID */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(ds.file_formats || []).map((fmt) => (
                  <span
                    key={fmt}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800"
                  >
                    {fmt}
                  </span>
                ))}
                {ds.huggingface_or_github_id && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                    {ds.huggingface_or_github_id}
                  </span>
                )}
              </div>

              {/* Python Code Block */}
              {ds.python_load_code && (
                <div className="relative rounded-xl bg-slate-950 border border-slate-800 p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-400">
                      <FileCode className="w-3 h-3 text-emerald-400" /> Python Loader
                    </span>
                    <button
                      onClick={() => handleCopy(ds.python_load_code, ds.id)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] font-mono text-emerald-300 transition-colors"
                    >
                      {copiedId === ds.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedId === ds.id ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                    {ds.python_load_code}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#1B2A24] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 inline-flex items-center gap-1 truncate max-w-[260px]">
                <HardDrive className="w-3 h-3 text-amber-500 shrink-0" />
                {ds.google_drive_folder}
              </span>
              {ds.verified_source_url && (
                <a
                  href={ds.verified_source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-bold transition-colors"
                >
                  Source Repo <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
