'use client';

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Zap,
  TrendingUp,
  CloudLightning,
  Route,
  Users,
  Trees,
  ExternalLink,
  Eye,
} from 'lucide-react';
import { formatNumber } from '../lib/formatters';

const CHART_COLORS = [
  '#10b981',
  '#0ea5e9',
  '#f59e0b',
  '#f42a41',
  '#8b5cf6',
  '#14b8a6',
  '#ec4899',
];

const SUB_TABS = [
  { id: 'energy', label: 'Energy & Power', icon: Zap },
  { id: 'trade', label: 'Trade & Economy', icon: TrendingUp },
  { id: 'disasters', label: 'Disasters & Rivers', icon: CloudLightning },
  { id: 'infrastructure', label: 'Infrastructure', icon: Route },
  { id: 'employment', label: 'Employment & Urban', icon: Users },
  { id: 'nature', label: 'Fisheries & Nature', icon: Trees },
];

function ChartCard({ title, subtitle, datasetPath, inlineData, onPreviewDataset, children }) {
  return (
    <div className="surface-card p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {inlineData && onPreviewDataset && (
          <button
            onClick={() =>
              onPreviewDataset({
                name: datasetPath?.split('/').pop()?.replace('.json', '') || 'analytics',
                title,
                json_path: datasetPath,
                inlineData,
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-500/15 dark:bg-zinc-900 dark:hover:bg-emerald-950/50 text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-300 text-[11px] font-semibold transition-colors"
          >
            <Eye className="w-3 h-3" /> Data Table
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: '#0B1210',
  border: '1px solid #1B2A24',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#f1f5f9',
};

export default function AnalyticsView({ analyticsBundle, onPreviewDataset }) {
  const [subTab, setSubTab] = useState('energy');

  if (!analyticsBundle) {
    return (
      <div className="surface-card p-12 text-center text-sm text-slate-500 dark:text-zinc-400">
        Loading national analytics datasets...
      </div>
    );
  }

  const { energy, trade, economy, disasters, infrastructure, employment, fisheries, livestock, housing, biodiversity } =
    analyticsBundle;

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 dark:text-white">
            National Analytics &amp; Insights
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Interactive visualizations built directly from verified Bangladesh government &amp; institutional datasets (BPDB, EPB, BBS, BMET, BWDB, BFD).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SUB_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#060A09] dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200/80 dark:border-[#1B2A24]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. ENERGY & POWER */}
      {subTab === 'energy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title="Installed Generation Fuel Mix (MW)"
            subtitle="National grid capacity distribution across primary energy sources (BPDB)"
            datasetPath="energy/generation_fuel_mix.json"
            inlineData={energy.generation_fuel_mix}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={energy.generation_fuel_mix}
                    dataKey="installed_capacity_mw"
                    nameKey="fuel_category"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={2}
                  >
                    {energy.generation_fuel_mix.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${formatNumber(v)} MW`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Major Grid Power Plants Capacity (MW)"
            subtitle="Installed vs Derated generation capacity across flagship power stations"
            datasetPath="energy/power_plants.json"
            inlineData={energy.power_plants}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={energy.power_plants} margin={{ top: 8, right: 12, left: 0, bottom: 32 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis
                    dataKey="plant_name"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    angle={-22}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={(v) => v.split(' ').slice(0, 2).join(' ')}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="installed_capacity_mw" name="Installed MW" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="derated_capacity_mw" name="Derated MW" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Producing Natural Gas Fields (MMCFD)"
            subtitle="Daily production across Petrobangla operated gas fields"
            datasetPath="energy/natural_gas_fields.json"
            inlineData={energy.natural_gas_fields}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={energy.natural_gas_fields} layout="vertical" margin={{ left: 20, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis type="category" dataKey="field_name" width={100} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v} MMCFD`} />
                  <Bar dataKey="daily_production_mmcfd" name="Daily MMCFD" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Electricity Distribution Utilities"
            subtitle="Peak demand (MW) and system loss (%) across national utilities"
            datasetPath="energy/electricity_distribution_utilities.json"
            inlineData={energy.electricity_distribution_utilities}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1B2A24] text-slate-500 dark:text-zinc-400">
                    <th className="py-2 pr-3 font-semibold">Utility</th>
                    <th className="py-2 px-2 font-semibold text-right">Connections</th>
                    <th className="py-2 px-2 font-semibold text-right">Peak MW</th>
                    <th className="py-2 pl-2 font-semibold text-right">Loss %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1B2A24]">
                  {energy.electricity_distribution_utilities.map((u, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">{u.utility_name}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{formatNumber(u.customer_connections)}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">
                        {formatNumber(u.peak_demand_mw)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums">{u.system_loss_pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </div>
      )}

      {/* 2. TRADE & ECONOMY */}
      {subTab === 'trade' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Macro Trade Balance & Remittances (Million USD)"
              subtitle="Merchandise exports, imports & inward remittances by fiscal year (EPB & BB)"
              datasetPath="trade/trade_balance_trends.json"
              inlineData={trade.trade_balance_trends}
              onPreviewDataset={onPreviewDataset}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trade.trade_balance_trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="fiscal_year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area
                      type="monotone"
                      dataKey="merchandise_imports_million_usd"
                      name="Imports ($M)"
                      stroke="#f42a41"
                      fill="#f42a41"
                      fillOpacity={0.14}
                    />
                    <Area
                      type="monotone"
                      dataKey="merchandise_exports_million_usd"
                      name="Exports ($M)"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.22}
                    />
                    <Area
                      type="monotone"
                      dataKey="remittance_inflow_million_usd"
                      name="Remittance ($M)"
                      stroke="#0ea5e9"
                      fill="#0ea5e9"
                      fillOpacity={0.18}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Top Export Destinations (FY24 Million USD)"
              subtitle="Major international export markets & tariff regimes"
              datasetPath="trade/export_destinations.json"
              inlineData={trade.export_destinations}
              onPreviewDataset={onPreviewDataset}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trade.export_destinations} margin={{ bottom: 28 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="country" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-22} textAnchor="end" interval={0} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="export_fy24_million_usd" name="FY24 ($M)" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="export_fy23_million_usd" name="FY23 ($M)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="BEPZA Export Processing Zones (EPZ)"
              subtitle="Annual exports ($M) & workforce across 8 operational EPZs"
              datasetPath="trade/epz_performance.json"
              inlineData={trade.epz_performance}
              onPreviewDataset={onPreviewDataset}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trade.epz_performance} margin={{ bottom: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="epz_name" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-18} textAnchor="end" interval={0} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="annual_export_million_usd" name="Annual Export ($M)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Latest BBS Macro Releases (GDP & CPI Inflation)"
              subtitle={`Source: ${economy.bbs_macro_indicators?.source || 'Bangladesh Bureau of Statistics'}`}
              datasetPath="economy/bbs_macro_indicators.json"
              inlineData={economy.bbs_macro_indicators?.latest_official_releases}
              onPreviewDataset={onPreviewDataset}
            >
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {[...(economy.gdp_and_growth || []), ...(economy.inflation_and_cpi || [])].map((rel, idx) => (
                  <a
                    key={idx}
                    href={rel.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-xl bg-slate-50 hover:bg-emerald-500/10 dark:bg-[#060A09] dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between gap-2 text-xs transition-colors"
                  >
                    <span className="font-medium text-slate-800 dark:text-zinc-200">{rel.headline}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  </a>
                ))}
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* 3. DISASTERS & RIVERS */}
      {subTab === 'disasters' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title="Coastal Cyclone Shelters & Capacity by District"
            subtitle="Multi-purpose cyclone shelters across frontline coastal districts (DDM)"
            datasetPath="disasters/cyclone_shelters_by_district.json"
            inlineData={disasters.cyclone_shelters_by_district}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={disasters.cyclone_shelters_by_district} margin={{ bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="district" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-18} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="cyclone_shelters_count" name="Shelters" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Historical Cyclones Wind Speed (km/h, 1970–2024)"
            subtitle="Peak wind speed & storm surge across major landfalling cyclones (BMD)"
            datasetPath="disasters/historical_cyclones.json"
            inlineData={disasters.historical_cyclones}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={disasters.historical_cyclones} margin={{ bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis
                    dataKey="cyclone_name"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(v) => v.split(' ').slice(0, 2).join(' ')}
                    angle={-15}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="max_wind_speed_kmh" name="Max Wind (km/h)" fill="#f42a41" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard
              title="Major Transboundary River Systems (BWDB)"
              subtitle="Length within Bangladesh and peak discharge (m³/s)"
              datasetPath="disasters/major_rivers.json"
              inlineData={disasters.major_rivers}
              onPreviewDataset={onPreviewDataset}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1B2A24] text-slate-500 dark:text-zinc-400">
                      <th className="py-2 pr-3">River</th>
                      <th className="py-2 px-2">Basin</th>
                      <th className="py-2 px-2">Entry Point</th>
                      <th className="py-2 px-2 text-right">Length in BD (km)</th>
                      <th className="py-2 pl-2 text-right">Peak Discharge (m³/s)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1B2A24]">
                    {disasters.major_rivers.map((r, idx) => (
                      <tr key={idx}>
                        <td className="py-2 pr-3 font-bold text-slate-900 dark:text-white">
                          {r.river_name}{' '}
                          <span className="font-bengali font-normal text-slate-500">({r.bengali_name})</span>
                        </td>
                        <td className="py-2 px-2 text-slate-600 dark:text-zinc-300">{r.basin_system}</td>
                        <td className="py-2 px-2 text-slate-500 dark:text-zinc-400">{r.entry_point}</td>
                        <td className="py-2 px-2 text-right font-mono tabular-nums">{formatNumber(r.length_within_bd_km)}</td>
                        <td className="py-2 pl-2 text-right font-mono tabular-nums text-sky-600 dark:text-sky-400 font-bold">
                          {formatNumber(r.peak_discharge_m3_s)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* 4. INFRASTRUCTURE */}
      {subTab === 'infrastructure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title="National Highways Network (N1–N8, km)"
            subtitle="Roads & Highways Department (RHD) arterial highway corridors"
            datasetPath="infrastructure/national_highways.json"
            inlineData={infrastructure.national_highways}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={infrastructure.national_highways}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="highway_no" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="length_km" name="Length (km)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Signature Bridges & Underwater Tunnels (Meters)"
            subtitle="Major river & estuary crossings across Bangladesh (BBA & RHD)"
            datasetPath="infrastructure/major_bridges_tunnels.json"
            inlineData={infrastructure.major_bridges_tunnels}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={infrastructure.major_bridges_tunnels} layout="vertical" margin={{ left: 30, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis
                    type="category"
                    dataKey="infrastructure_name"
                    width={125}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(v) => v.split(' ').slice(0, 2).join(' ')}
                  />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${formatNumber(v)} m`} />
                  <Bar dataKey="total_length_meters" name="Length (m)" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard
              title="Seaports, River Ports & Land Ports Directory"
              subtitle="Operational ports and cargo terminals across Bangladesh"
              datasetPath="infrastructure/ports_terminals.json"
              inlineData={infrastructure.ports_terminals}
              onPreviewDataset={onPreviewDataset}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {infrastructure.ports_terminals.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] text-xs"
                  >
                    <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      {p.port_type}
                    </span>
                    <div className="font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">{p.port_name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{p.location}</div>
                    <div className="text-[11px] font-mono text-slate-700 dark:text-zinc-300 mt-2 pt-2 border-t border-slate-200 dark:border-zinc-800">
                      {p.governing_authority}
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* 5. EMPLOYMENT & URBAN */}
      {subTab === 'employment' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title="Official Minimum Wages by Industry (BDT/Month)"
            subtitle="Minimum Wage Board gazette benchmarks across major sectors"
            datasetPath="employment/minimum_wages_by_industry.json"
            inlineData={employment.minimum_wages_by_industry}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employment.minimum_wages_by_industry} margin={{ bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis
                    dataKey="industry_sector"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={(v) => v.split(' ')[0]}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => `৳${formatNumber(v)}`} />
                  <Bar dataKey="total_minimum_wage_bdt" name="Minimum Wage (BDT)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Overseas Employment Outflow (Top Destinations)"
            subtitle="2021–2023 worker deployment by country (BMET)"
            datasetPath="employment/overseas_employment_by_country.json"
            inlineData={employment.overseas_employment_by_country}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employment.overseas_employment_by_country} margin={{ bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="country" tick={{ fontSize: 10, fill: '#94a3b8' }} angle={-20} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="year_2023" name="2023 Workers" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="year_2022" name="2022 Workers" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="12 City Corporations Population (Census 2022)"
            subtitle="Metropolitan population across Bangladesh's 12 City Corporations"
            datasetPath="housing/city_corporations.json"
            inlineData={housing.city_corporations}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={housing.city_corporations} margin={{ bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis
                    dataKey="city_corporation"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    angle={-22}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={(v) => v.replace(' City Corporation', '')}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="population_census_2022" name="Population" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Housing Structures by Division (Census 2022 %)"
            subtitle="Pucca, Semi-Pucca, and Kutcha dwelling shares"
            datasetPath="housing/housing_structures_division.json"
            inlineData={housing.housing_structures_division}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={housing.housing_structures_division}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="division" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="pucca_concrete_pct" name="Pucca %" stackId="a" fill="#10b981" />
                  <Bar dataKey="semi_pucca_tin_brick_pct" name="Semi-Pucca %" stackId="a" fill="#0ea5e9" />
                  <Bar dataKey="kutcha_mud_bamboo_pct" name="Kutcha %" stackId="a" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* 6. FISHERIES, LIVESTOCK & BIODIVERSITY */}
      {subTab === 'nature' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title="Fisheries Production by Division (Metric Tons)"
            subtitle="Inland capture, aquaculture (culture), and marine production (DoF)"
            datasetPath="fisheries/fisheries_production_by_division.json"
            inlineData={fisheries.fisheries_production_by_division}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fisheries.fisheries_production_by_division}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="division" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="inland_culture_mt" name="Culture (MT)" stackId="a" fill="#10b981" />
                  <Bar dataKey="inland_capture_mt" name="Capture (MT)" stackId="a" fill="#0ea5e9" />
                  <Bar dataKey="marine_mt" name="Marine (MT)" stackId="a" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Dairy & Meat Production Trends (Lakh MT)"
            subtitle="Multi-year national livestock output growth (DLS)"
            datasetPath="livestock/dairy_meat_egg_production.json"
            inlineData={livestock.dairy_meat_egg_production}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={livestock.dairy_meat_egg_production}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="fiscal_year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="milk_production_lakh_mt" name="Milk (Lakh MT)" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="meat_production_lakh_mt" name="Meat (Lakh MT)" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="IUCN Bangladesh Red List Threatened Species"
            subtitle="Evaluated species breakdown across taxonomic groups"
            datasetPath="biodiversity/iucn_red_list_summary.json"
            inlineData={biodiversity.iucn_red_list_summary}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={biodiversity.iucn_red_list_summary}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="taxonomic_group" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="critically_endangered" name="Critically Endangered" fill="#f42a41" />
                  <Bar dataKey="endangered" name="Endangered" fill="#f59e0b" />
                  <Bar dataKey="vulnerable" name="Vulnerable" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Protected Areas & National Parks (BFD)"
            subtitle="Major gazetted national parks, wildlife sanctuaries & Ramsar wetlands"
            datasetPath="biodiversity/protected_areas_national_parks.json"
            inlineData={biodiversity.protected_areas_national_parks}
            onPreviewDataset={onPreviewDataset}
          >
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {biodiversity.protected_areas_national_parks.map((pa, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{pa.area_name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                      {pa.location_district} • {pa.major_ecosystem}
                    </div>
                  </div>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                    {formatNumber(pa.area_hectares)} ha
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      )}
    </div>
  );
}
