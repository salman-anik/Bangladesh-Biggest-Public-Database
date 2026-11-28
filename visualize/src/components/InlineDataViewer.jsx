'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Download,
  Table,
  LayoutGrid,
  Code2,
  ArrowUpDown,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Database,
} from 'lucide-react';
import { downloadCSV, downloadJSON, formatNumber } from '../lib/formatters';

function getBundledDataset(filePath, analyticsBundle) {
  if (!filePath || !analyticsBundle) return null;
  const map = {
    'energy/power_plants.json': analyticsBundle.energy?.power_plants,
    'energy/generation_fuel_mix.json': analyticsBundle.energy?.generation_fuel_mix,
    'energy/natural_gas_fields.json': analyticsBundle.energy?.natural_gas_fields,
    'energy/electricity_distribution_utilities.json':
      analyticsBundle.energy?.electricity_distribution_utilities,
    'trade/trade_balance_trends.json': analyticsBundle.trade?.trade_balance_trends,
    'trade/export_commodities_hs.json': analyticsBundle.trade?.export_commodities_hs,
    'trade/export_destinations.json': analyticsBundle.trade?.export_destinations,
    'trade/epz_performance.json': analyticsBundle.trade?.epz_performance,
    'economy/bbs_macro_indicators.json': analyticsBundle.economy?.bbs_macro_indicators,
    'economy/macro_indicators/gdp_and_growth.json': analyticsBundle.economy?.gdp_and_growth,
    'economy/macro_indicators/inflation_and_cpi.json': analyticsBundle.economy?.inflation_and_cpi,
    'disasters/historical_cyclones.json': analyticsBundle.disasters?.historical_cyclones,
    'disasters/major_rivers.json': analyticsBundle.disasters?.major_rivers,
    'disasters/cyclone_shelters_by_district.json':
      analyticsBundle.disasters?.cyclone_shelters_by_district,
    'disasters/water_level_stations.json': analyticsBundle.disasters?.water_level_stations,
    'infrastructure/national_highways.json': analyticsBundle.infrastructure?.national_highways,
    'infrastructure/major_bridges_tunnels.json':
      analyticsBundle.infrastructure?.major_bridges_tunnels,
    'infrastructure/ports_terminals.json': analyticsBundle.infrastructure?.ports_terminals,
    'infrastructure/railway_network_zones.json':
      analyticsBundle.infrastructure?.railway_network_zones,
    'employment/labor_force_key_indicators.json':
      analyticsBundle.employment?.labor_force_key_indicators,
    'employment/minimum_wages_by_industry.json':
      analyticsBundle.employment?.minimum_wages_by_industry,
    'employment/overseas_employment_by_country.json':
      analyticsBundle.employment?.overseas_employment_by_country,
    'employment/overseas_employment_by_skill.json':
      analyticsBundle.employment?.overseas_employment_by_skill,
    'employment/sector_wise_employment.json': analyticsBundle.employment?.sector_wise_employment,
    'employment/bsco_occupations.json': analyticsBundle.employment?.bsco_occupations,
    'fisheries/fisheries_production_by_division.json':
      analyticsBundle.fisheries?.fisheries_production_by_division,
    'fisheries/fish_species.json': analyticsBundle.fisheries?.fish_species,
    'fisheries/water_bodies_resources.json': analyticsBundle.fisheries?.water_bodies_resources,
    'livestock/livestock_poultry_population.json':
      analyticsBundle.livestock?.livestock_poultry_population,
    'livestock/dairy_meat_egg_production.json': analyticsBundle.livestock?.dairy_meat_egg_production,
    'housing/city_corporations.json': analyticsBundle.housing?.city_corporations,
    'housing/urban_rural_population.json': analyticsBundle.housing?.urban_rural_population,
    'housing/housing_structures_division.json':
      analyticsBundle.housing?.housing_structures_division,
    'biodiversity/protected_areas_national_parks.json':
      analyticsBundle.biodiversity?.protected_areas_national_parks,
    'biodiversity/iucn_red_list_summary.json': analyticsBundle.biodiversity?.iucn_red_list_summary,
    'biodiversity/forest_cover_types.json': analyticsBundle.biodiversity?.forest_cover_types,
    'bangla_ai/bangla_ai_datasets_catalog.json': analyticsBundle.bangla_ai?.datasets,
    'geography/divisions.json': analyticsBundle.geography?.divisions,
    'geography/districts.json': analyticsBundle.geography?.districts,
  };
  return map[filePath] || null;
}

function parseCsvText(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const parseLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h || `col_${idx + 1}`] = vals[idx] ?? '';
    });
    return obj;
  });
}

function extractRows(rawData) {
  if (!rawData) return { rows: [], objectSummary: null };
  if (Array.isArray(rawData)) {
    if (rawData.length > 0 && typeof rawData[0] === 'object' && rawData[0] !== null) {
      return { rows: rawData, objectSummary: null };
    }
    return {
      rows: rawData.map((v, i) => ({ index: i + 1, value: v })),
      objectSummary: null,
    };
  }
  if (typeof rawData === 'object') {
    const entries = Object.entries(rawData);
    const arrayEntry = entries.find(
      ([, v]) => Array.isArray(v) && v.length > 0 && typeof v[0] === 'object' && v[0] !== null
    );
    const scalars = {};
    entries.forEach(([k, v]) => {
      if (!Array.isArray(v) && (typeof v !== 'object' || v === null)) {
        scalars[k] = v;
      }
    });
    if (arrayEntry) {
      return {
        rows: arrayEntry[1],
        objectSummary: Object.keys(scalars).length > 0 ? scalars : null,
      };
    }
    return { rows: [rawData], objectSummary: null };
  }
  return { rows: [], objectSummary: null };
}

export default function InlineDataViewer({ file, analyticsBundle, filterHint = null }) {
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [requiresLargeConfirm, setRequiresLargeConfirm] = useState(false);

  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards' | 'json'
  const [page, setPage] = useState(1);
  const pageSize = 50;

  useEffect(() => {
    setQuery(filterHint || '');
    setSortKey('');
    setPage(1);
    setError(null);
    setRequiresLargeConfirm(false);

    if (!file) {
      setRawData(null);
      return;
    }

    const bundled = getBundledDataset(file.path, analyticsBundle);
    if (bundled) {
      setRawData(bundled);
      setLoading(false);
      return;
    }

    if ((file.size_kb || 0) > 4096) {
      setRawData(null);
      setRequiresLargeConfirm(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(file.raw_url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return file.ext === 'csv' ? res.text().then(parseCsvText) : res.json();
      })
      .then((parsed) => {
        if (!cancelled) {
          setRawData(parsed);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(`Unable to load dataset (${err.message}).`);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file, analyticsBundle, filterHint]);

  const loadLargeFileNow = () => {
    if (!file) return;
    setRequiresLargeConfirm(false);
    setLoading(true);
    setError(null);
    fetch(file.raw_url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return file.ext === 'csv' ? res.text().then(parseCsvText) : res.json();
      })
      .then((parsed) => {
        setRawData(parsed);
        setLoading(false);
      })
      .catch((err) => {
        setError(`Unable to load dataset (${err.message}).`);
        setLoading(false);
      });
  };

  const { rows, objectSummary } = useMemo(() => extractRows(rawData), [rawData]);

  const columns = useMemo(() => {
    if (!rows.length || typeof rows[0] !== 'object' || rows[0] === null) return [];
    const keys = new Set();
    rows.slice(0, 25).forEach((r) => {
      if (r && typeof r === 'object') Object.keys(r).forEach((k) => keys.add(k));
    });
    return Array.from(keys);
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
    return list;
  }, [rows, query, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage]);

  if (!file) {
    return (
      <div className="surface-card p-10 text-center text-slate-500 dark:text-zinc-400">
        <Database className="w-8 h-8 mx-auto text-slate-400 mb-2" />
        <p className="text-sm font-medium">Select a dataset file above to view its records inside the portal.</p>
      </div>
    );
  }

  return (
    <div className="surface-card overflow-hidden">
      {/* Dataset Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#1B2A24] flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#060A09]/50">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
              <FileSpreadsheet className="w-3 h-3" />
              {file.ext?.toUpperCase() || 'JSON'}
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              {file.path} • {file.size_kb >= 1024 ? `${(file.size_kb / 1024).toFixed(2)} MB` : `${file.size_kb} KB`}
            </span>
          </div>
          <h4 className="text-base font-display font-bold text-slate-900 dark:text-white mt-1">
            {file.title || file.name}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {rows.length > 0 && (
            <>
              <button
                onClick={() => downloadCSV(filteredRows, `${file.name.replace(/\.\w+$/, '')}.csv`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
              <button
                onClick={() => downloadJSON(rawData, `${file.name.replace(/\.\w+$/, '')}.json`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 dark:bg-[#0D1412] dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-[#1B2A24] text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> JSON
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter & View Switcher */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-[#1B2A24] flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={`Search inside ${formatNumber(rows.length)} records...`}
            className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
            {formatNumber(filteredRows.length)} records • {columns.length} columns
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-[#1B2A24] bg-slate-50 dark:bg-[#060A09] p-0.5">
            {[
              { id: 'table', label: 'Table', icon: Table },
              { id: 'cards', label: 'Cards', icon: LayoutGrid },
              { id: 'json', label: 'JSON', icon: Code2 },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setViewMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === m.id
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3 h-3" /> {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Metadata Summary Strip if Object Wrapper */}
      {objectSummary && (
        <div className="px-4 sm:px-5 py-2.5 bg-emerald-50/60 dark:bg-emerald-950/20 border-b border-slate-200 dark:border-[#1B2A24] flex flex-wrap gap-3 text-xs">
          {Object.entries(objectSummary).map(([k, v]) => (
            <div key={k} className="font-mono">
              <span className="text-slate-500 dark:text-zinc-400">{k}:</span>{' '}
              <strong className="text-slate-900 dark:text-white">{String(v)}</strong>
            </div>
          ))}
        </div>
      )}

      {/* Body */}
      <div className="p-4 sm:p-5">
        {requiresLargeConfirm ? (
          <div className="py-12 text-center space-y-3">
            <Database className="w-9 h-9 mx-auto text-amber-500" />
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Large Dataset ({(file.size_kb / 1024).toFixed(2)} MB)
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
              This file is larger than 4 MB. Click below to load and inspect it directly inside the browser table.
            </p>
            <button
              onClick={loadLargeFileNow}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              Load Dataset Into Table
            </button>
          </div>
        ) : loading ? (
          <div className="py-14 text-center text-slate-500 dark:text-zinc-400">
            <RefreshCw className="w-7 h-7 animate-spin mx-auto text-emerald-500 mb-2" />
            <p className="text-xs font-mono">Loading {file.name}...</p>
          </div>
        ) : error ? (
          <div className="py-12 text-center text-slate-500 dark:text-zinc-400 space-y-1">
            <AlertCircle className="w-8 h-8 mx-auto text-rose-500" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        ) : viewMode === 'json' ? (
          <pre className="text-xs font-mono bg-slate-950 text-emerald-300 p-4 rounded-xl overflow-auto max-h-[520px] leading-relaxed">
            {JSON.stringify(pageRows, null, 2)}
          </pre>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pageRows.map((row, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] space-y-1.5 text-xs"
              >
                {columns.slice(0, 8).map((col) => {
                  const val = row?.[col];
                  const display =
                    val === null || val === undefined
                      ? '—'
                      : typeof val === 'object'
                      ? JSON.stringify(val)
                      : String(val);
                  return (
                    <div key={col} className="flex items-start justify-between gap-3">
                      <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 shrink-0">
                        {col}:
                      </span>
                      <span className="text-slate-900 dark:text-zinc-100 font-medium text-right break-words max-w-[70%]">
                        {display}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ) : columns.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-8">No tabular rows available.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 dark:border-[#1B2A24] rounded-xl max-h-[520px]">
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
                {pageRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors"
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
                          className="px-3 py-2 text-slate-700 dark:text-zinc-300 max-w-[260px] truncate"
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

        {/* Pagination */}
        {filteredRows.length > pageSize && (
          <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              Page {currentPage} of {totalPages} ({formatNumber(filteredRows.length)} rows)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#1B2A24] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-zinc-900"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#1B2A24] disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-zinc-900"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
