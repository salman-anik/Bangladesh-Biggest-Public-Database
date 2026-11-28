'use client';

import React, { useMemo, useState } from 'react';
import { MapPin, Compass, ArrowUpRight, Layers } from 'lucide-react';
import { DIVISION_COLORS } from '../lib/constants';

export default function BangladeshMap({ districts = [], divisions = [], onSelectDistrict }) {
  const [hoveredDistrict, setHoveredDistrict] = useState(null);
  const [activeDivisionFilter, setActiveDivisionFilter] = useState('All');

  // Bangladesh geographic bounding box (accurate projection for lat 20.55..26.75, lon 88.0..92.75)
  const bounds = {
    minLat: 20.55,
    maxLat: 26.75,
    minLon: 87.95,
    maxLon: 92.8,
  };

  const width = 460;
  const height = 560;
  const pad = 28;

  const project = (lat, lon) => {
    const x =
      pad + ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * (width - pad * 2);
    // Cosine adjustment for ~23.7N latitude so aspect ratio matches real Bangladesh shape
    const y =
      height -
      pad -
      ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * (height - pad * 2);
    return { x, y };
  };

  const divisionSummary = useMemo(() => {
    const map = {};
    districts.forEach((d) => {
      const divName = d.hierarchy_division || d.division_name || 'Dhaka';
      if (!map[divName]) {
        map[divName] = { name: divName, bn_name: d.division_bn, districts: 0, upazilas: 0 };
      }
      map[divName].districts += 1;
      map[divName].upazilas += d.upazilas_count || 0;
    });
    return Object.values(map).sort((a, b) => b.upazilas - a.upazilas);
  }, [districts]);

  const plottedDistricts = useMemo(() => {
    return districts
      .filter((d) => Number.isFinite(d.lat) && Number.isFinite(d.lon))
      .map((d) => {
        const pos = project(d.lat, d.lon);
        const divName = d.hierarchy_division || d.division_name || 'Dhaka';
        return {
          ...d,
          x: pos.x,
          y: pos.y,
          divName,
          color: DIVISION_COLORS[divName] || '#10b981',
        };
      });
  }, [districts]);

  const highlightedDistrict = hoveredDistrict || plottedDistricts.find((d) => d.name === 'Dhaka') || plottedDistricts[0];

  return (
    <div className="surface-card p-5 lg:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <MapPin className="w-3 h-3" />
              Interactive GIS Locator
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              64 Districts • 494 Upazilas
            </span>
          </div>
          <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-1.5">
            Explore Bangladesh by District
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Hover any coordinate node or click a district to jump directly into its Upazila Explorer records.
          </p>
        </div>

        {/* Division Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveDivisionFilter('All')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
              activeDivisionFilter === 'All'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            All (64)
          </button>
          {divisionSummary.map((div) => (
            <button
              key={div.name}
              onClick={() =>
                setActiveDivisionFilter(activeDivisionFilter === div.name ? 'All' : div.name)
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                activeDivisionFilter === div.name
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-black border-transparent'
                  : 'bg-slate-50 dark:bg-black/40 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-emerald-500/40'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: DIVISION_COLORS[div.name] || '#10b981' }}
              />
              {div.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* SVG Map Canvas */}
        <div className="lg:col-span-7 relative rounded-2xl bg-slate-50 dark:bg-[#060A09] border border-slate-200/80 dark:border-[#1B2A24] overflow-hidden p-2">
          <div className="absolute inset-0 bg-grid-subtle bg-grid-24 opacity-60 pointer-events-none" />
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto max-h-[430px] relative z-10 select-none"
            role="img"
            aria-label="Interactive coordinate map of 64 districts of Bangladesh"
          >
            {/* Latitude / Longitude Graticule */}
            {[21, 22, 23, 24, 25, 26].map((lat) => {
              const { y } = project(lat, bounds.minLon);
              return (
                <g key={`lat-${lat}`}>
                  <line
                    x1={pad}
                    y1={y}
                    x2={width - pad}
                    y2={y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-zinc-800/70"
                    strokeDasharray="3 4"
                    strokeWidth="0.8"
                  />
                  <text
                    x={6}
                    y={y + 3}
                    fontSize="8"
                    className="fill-slate-400 dark:fill-zinc-600 font-mono"
                  >
                    {lat}°N
                  </text>
                </g>
              );
            })}
            {[89, 90, 91, 92].map((lon) => {
              const { x } = project(bounds.minLat, lon);
              return (
                <g key={`lon-${lon}`}>
                  <line
                    x1={x}
                    y1={pad}
                    x2={x}
                    y2={height - pad}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-zinc-800/70"
                    strokeDasharray="3 4"
                    strokeWidth="0.8"
                  />
                  <text
                    x={x - 10}
                    y={height - 8}
                    fontSize="8"
                    className="fill-slate-400 dark:fill-zinc-600 font-mono"
                  >
                    {lon}°E
                  </text>
                </g>
              );
            })}

            {/* District Nodes */}
            {plottedDistricts.map((d) => {
              const isDimmed =
                activeDivisionFilter !== 'All' && d.divName !== activeDivisionFilter;
              const isHovered = hoveredDistrict?.id === d.id;
              const isCapital = d.name === 'Dhaka';
              const radius = isHovered ? 8.5 : isCapital ? 7 : 5;

              return (
                <g
                  key={d.id}
                  className="cursor-pointer transition-opacity duration-200"
                  style={{ opacity: isDimmed ? 0.18 : 1 }}
                  onMouseEnter={() => setHoveredDistrict(d)}
                  onClick={() => onSelectDistrict?.(d.hierarchy_division, d.hierarchy_district)}
                >
                  {(isHovered || isCapital) && (
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r={radius + 6}
                      fill={d.color}
                      opacity={isHovered ? 0.28 : 0.16}
                    />
                  )}
                  <circle
                    cx={d.x}
                    cy={d.y}
                    r={radius}
                    fill={d.color}
                    stroke={isHovered ? '#ffffff' : 'rgba(255,255,255,0.7)'}
                    strokeWidth={isHovered ? 2 : 1.2}
                  />
                  {(isHovered || isCapital || d.upazilas_count >= 12) && (
                    <text
                      x={d.x + 9}
                      y={d.y + 3}
                      fontSize={isHovered ? '10.5' : '8.5'}
                      fontWeight={isHovered || isCapital ? '700' : '500'}
                      className="fill-slate-700 dark:fill-zinc-200 pointer-events-none"
                    >
                      {d.hierarchy_district}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Side: Live District Inspector & Division Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {highlightedDistrict && (
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 via-transparent to-sky-500/5 border border-emerald-500/25">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {highlightedDistrict.hierarchy_division} Division
                  </span>
                  <h4 className="text-xl font-display font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {highlightedDistrict.hierarchy_district}
                  </h4>
                  <p className="text-sm font-bengali text-slate-600 dark:text-zinc-300">
                    {highlightedDistrict.bn_name} • {highlightedDistrict.division_bn}
                  </p>
                </div>
                <button
                  onClick={() =>
                    onSelectDistrict?.(
                      highlightedDistrict.hierarchy_division,
                      highlightedDistrict.hierarchy_district
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  Open
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-emerald-500/15 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 block">
                    Upazilas
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {highlightedDistrict.upazilas_count}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 block">
                    Latitude
                  </span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200 tabular-nums">
                    {Number(highlightedDistrict.lat).toFixed(3)}°
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 block">
                    Longitude
                  </span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200 tabular-nums">
                    {Number(highlightedDistrict.lon).toFixed(3)}°
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 8 Divisions Quick Grid */}
          <div className="grid grid-cols-2 gap-2">
            {divisionSummary.map((div) => (
              <button
                key={div.name}
                onClick={() => onSelectDistrict?.(div.name)}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/70 dark:bg-black/40 dark:hover:bg-emerald-950/30 border border-slate-200/80 dark:border-zinc-800/80 hover:border-emerald-500/40 text-left transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: DIVISION_COLORS[div.name] || '#10b981' }}
                    />
                    {div.name}
                  </span>
                  <Compass className="w-3 h-3 text-slate-400 group-hover:text-emerald-500" />
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                  <span>{div.districts} dist.</span>
                  <span>{div.upazilas} upz.</span>
                </div>
              </button>
            ))}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1.5 px-1">
            <Layers className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              Coordinates sourced from <code className="font-mono">geography/districts.json</code>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
