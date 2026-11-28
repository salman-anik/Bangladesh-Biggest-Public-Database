'use client';

import React, { useMemo, useState } from 'react';
import {
  FileCode2,
  Copy,
  Check,
  Terminal,
  ShieldCheck,
  HardDrive,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { copyToClipboard } from '../lib/formatters';
import {
  DRIVE_ROOT_URL,
  GITHUB_RAW_BASE,
  GITHUB_REPO_URL,
  MAPS_DRIVE_ROOT_URL,
  VERIFICATION_BADGES,
} from '../lib/constants';

export default function DevelopersView({ datasetsCatalog }) {
  const datasets = useMemo(
    () => (datasetsCatalog?.datasets || []).filter((d) => d.raw_json_url),
    [datasetsCatalog]
  );
  const [selectedId, setSelectedId] = useState(datasets[0]?.id || 'energy_fuel_mix');
  const [lang, setLang] = useState('python');
  const [copied, setCopied] = useState(false);

  const selectedDataset = useMemo(
    () => datasets.find((d) => d.id === selectedId) || datasets[0],
    [datasets, selectedId]
  );

  const jsonUrl = selectedDataset?.raw_json_url || `${GITHUB_RAW_BASE}/energy/generation_fuel_mix.json`;
  const csvUrl = selectedDataset?.raw_csv_url || jsonUrl.replace(/\.json$/, '.csv');

  const snippet = useMemo(() => {
    if (lang === 'python') {
      return `import pandas as pd\n\n# Load directly from GitHub Raw (${selectedDataset?.dataset_name || 'Dataset'})\nurl = "${jsonUrl}"\ndf = pd.read_json(url)\nprint(df.info())\nprint(df.head())`;
    }
    if (lang === 'javascript') {
      return `const url = "${jsonUrl}";\n\nconst response = await fetch(url);\nconst records = await response.json();\nconsole.log(\`Loaded \${records.length} records\`, records[0]);`;
    }
    if (lang === 'r') {
      return `library(jsonlite)\n\nurl <- "${jsonUrl}"\ndf <- fromJSON(url)\nstr(df)\nhead(df)`;
    }
    return `# Fetch JSON\ncurl -sL "${jsonUrl}" | jq '.[0:3]'\n\n# Or download CSV\ncurl -sLO "${csvUrl}"`;
  }, [lang, jsonUrl, csvUrl, selectedDataset]);

  const handleCopy = () => {
    copyToClipboard(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="surface-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
              <FileCode2 className="w-3.5 h-3.5" />
              Developer API &amp; Data Access
            </span>
            <h2 className="text-2xl font-display font-extrabold text-slate-900 dark:text-white mt-2">
              Direct JSON / CSV Endpoints &amp; Schema Standards
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-1">
              Every machine-readable dataset is accessible without API keys via GitHub Raw CDN, validated by JSON Schemas, and encoded in UTF-8.
            </p>
          </div>
          <a
            href={`${GITHUB_REPO_URL}/blob/main/DATASET_SCHEMA.md`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black text-xs font-bold transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            DATASET_SCHEMA.md <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Interactive Code Snippet Generator */}
      <div className="surface-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-500" />
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Interactive Code Loader Generator
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'python', label: 'Python (pandas)' },
              { id: 'javascript', label: 'JavaScript (fetch)' },
              { id: 'r', label: 'R (jsonlite)' },
              { id: 'curl', label: 'cURL / CLI' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setLang(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  lang === item.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300">
              Select Dataset ({datasets.length} available)
            </label>
            <select
              value={selectedDataset?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  [{d.category}] {d.dataset_name}
                </option>
              ))}
            </select>

            {selectedDataset && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] space-y-2 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedDataset.dataset_name}
                </div>
                <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {selectedDataset.description}
                </p>
                <div className="pt-2 border-t border-slate-200 dark:border-[#1B2A24] space-y-1 font-mono text-[11px]">
                  <div>
                    <span className="text-slate-500">Path:</span>{' '}
                    <span className="text-emerald-600 dark:text-emerald-400">{selectedDataset.json_path}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Source:</span> {selectedDataset.source}
                  </div>
                  <div>
                    <span className="text-slate-500">License:</span> {selectedDataset.license}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-mono text-zinc-400 truncate">{jsonUrl}</span>
              <button
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy Snippet'}
              </button>
            </div>
            <pre className="text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              {snippet}
            </pre>
          </div>
        </div>
      </div>

      {/* Verification Status & Google Drive Mirror Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Provenance &amp; Verification Tiers
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            Every dataset tracked in <code className="font-mono">/metadata/*.json</code> carries a strict verification badge validated by <code className="font-mono">scripts/validate_datasets.py</code>.
          </p>
          <div className="space-y-2 pt-1">
            {Object.entries(VERIFICATION_BADGES).map(([key, info]) => (
              <div
                key={key}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between text-xs"
              >
                <span className={`px-2 py-0.5 rounded border font-bold text-[11px] ${info.className}`}>
                  {info.label}
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">{key}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Zero-Zip 2.33 TB Google Drive Mirror
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            Files exceeding GitHub&apos;s repository size thresholds (complete DGDA medicine bundles, 226,157 Mouza Map PDFs/JPGs, and large Bangla AI corpora) are mirrored in uncompressed Google Drive folders.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href={DRIVE_ROOT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              Root Drive Mirror <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={MAPS_DRIVE_ROOT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-200 dark:border-zinc-800 text-xs font-bold transition-colors"
            >
              2.33 TB Mouza Maps Folder <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
