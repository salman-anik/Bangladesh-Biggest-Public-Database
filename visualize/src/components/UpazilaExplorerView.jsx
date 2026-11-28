'use client';

import React, { useMemo, useState } from 'react';
import {
  Compass,
  ChevronRight,
  Globe,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Landmark,
  ShieldAlert,
  MapPin,
  FileText,
  Building2,
  Phone,
  Mail,
  HardDrive,
  Folder,
  Database,
  RefreshCw,
  AlertCircle,
  Search,
  Copy,
  Check,
} from 'lucide-react';
import { copyToClipboard, formatNumber, slugify } from '../lib/formatters';

export default function UpazilaExplorerView({
  overview,
  selectedDiv,
  selectedDist,
  selectedUpz,
  onSelectDiv,
  onSelectDist,
  onSelectUpz,
  upzData,
  upzLoading,
  onOpenModalItem,
}) {
  const [activeTab, setActiveTab] = useState('education');
  const [localFilter, setLocalFilter] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  const hierarchy = overview?.hierarchy || {};
  const currentDivData = hierarchy[selectedDiv] || {};
  const districtList = currentDivData.districts ? Object.keys(currentDivData.districts) : [];
  const currentDistData = currentDivData.districts ? currentDivData.districts[selectedDist] : null;
  const upazilaList = currentDistData ? currentDistData.upazilas : [];

  const handleCopy = (e, val, key) => {
    e.stopPropagation();
    copyToClipboard(val);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 1600);
  };

  const filteredEducation = useMemo(() => {
    const list = upzData?.education || [];
    const q = localFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (i) =>
        i.name?.toLowerCase().includes(q) ||
        i.name_bn?.includes(q) ||
        String(i.eiin || '').includes(q) ||
        i.level?.toLowerCase().includes(q)
    );
  }, [upzData, localFilter]);

  const filteredHealthcare = useMemo(() => {
    const list = upzData?.healthcare || [];
    const q = localFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (h) =>
        h.name?.toLowerCase().includes(q) ||
        h.bn_name?.includes(q) ||
        h.type?.toLowerCase().includes(q) ||
        h.address?.toLowerCase().includes(q)
    );
  }, [upzData, localFilter]);

  const filteredBanking = useMemo(() => {
    const list = upzData?.banking || [];
    const q = localFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (b) =>
        b.bank_name?.toLowerCase().includes(q) ||
        b.branch_name?.toLowerCase().includes(q) ||
        String(b.routing_number || '').includes(q) ||
        b.address?.toLowerCase().includes(q)
    );
  }, [upzData, localFilter]);

  return (
    <div className="space-y-5">
      {/* Cascading Hierarchy Selector */}
      <div className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display font-bold text-slate-900 dark:text-white text-base">
              Administrative Location Explorer (494 Upazilas)
            </h2>
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            Path:{' '}
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              {selectedDiv} &gt; {selectedDist} &gt; {selectedUpz}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Division */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              1. Division ({Object.keys(hierarchy).length})
            </label>
            <select
              value={selectedDiv}
              onChange={(e) => {
                const newDiv = e.target.value;
                onSelectDiv(newDiv);
                const dists = Object.keys(hierarchy[newDiv]?.districts || {});
                const firstDist = dists[0] || '';
                onSelectDist(firstDist);
                const firstUpz = hierarchy[newDiv]?.districts[firstDist]?.upazilas[0] || '';
                onSelectUpz(firstUpz);
                setLocalFilter('');
              }}
              className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {Object.keys(hierarchy).map((div) => (
                <option key={div} value={div}>
                  {div} ({hierarchy[div].bn_name})
                </option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              2. District ({districtList.length})
            </label>
            <select
              value={selectedDist}
              onChange={(e) => {
                const newDist = e.target.value;
                onSelectDist(newDist);
                const firstUpz = hierarchy[selectedDiv]?.districts[newDist]?.upazilas[0] || '';
                onSelectUpz(firstUpz);
                setLocalFilter('');
              }}
              className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {districtList.map((dist) => (
                <option key={dist} value={dist}>
                  {dist} ({hierarchy[selectedDiv]?.districts[dist]?.bn_name || ''})
                </option>
              ))}
            </select>
          </div>

          {/* Upazila */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
              3. Upazila ({upazilaList.length})
            </label>
            <select
              value={selectedUpz}
              onChange={(e) => {
                onSelectUpz(e.target.value);
                setLocalFilter('');
              }}
              className="w-full bg-slate-50 dark:bg-[#060A09] border border-slate-300 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {upazilaList.map((upz) => (
                <option key={upz} value={upz}>
                  {upz}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Upazila Details */}
      {upzLoading ? (
        <div className="surface-card py-14 text-center text-slate-500 dark:text-zinc-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-emerald-500 mb-2" />
          <p className="text-sm font-medium">Loading records for {selectedUpz}...</p>
        </div>
      ) : upzData ? (
        <div className="space-y-5">
          {/* Header Banner for Upazila */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-500/10 via-white to-slate-50 dark:from-emerald-950/40 dark:via-[#0D1412] dark:to-[#060A09] border border-emerald-500/25 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                <span>{selectedDiv}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-600" />
                <span>{selectedDist}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-600" />
                <span className="font-bold">{selectedUpz}</span>
              </div>
              <h2 className="text-2xl font-display font-extrabold text-slate-900 dark:text-white">
                {selectedUpz} Upazila
                {upzData.geography?.upazila_bn && (
                  <span className="ml-2 font-bengali text-emerald-700 dark:text-emerald-400 font-normal text-xl">
                    ({upzData.geography.upazila_bn})
                  </span>
                )}
              </h2>
              {upzData.geography?.official_url && (
                <a
                  href={
                    upzData.geography.official_url.startsWith('http')
                      ? upzData.geography.official_url
                      : `http://${upzData.geography.official_url}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-slate-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 inline-flex items-center gap-1 mt-1 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {upzData.geography.official_url}
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </a>
              )}
            </div>

            {/* Summary Metric Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-white dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5">
                <div className="text-lg font-mono font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {upzData.stats?.education_count ?? 0}
                </div>
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-bold tracking-wider">
                  Education
                </div>
              </div>
              <div className="bg-white dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5">
                <div className="text-lg font-mono font-black text-sky-600 dark:text-sky-400 tabular-nums">
                  {upzData.stats?.healthcare_count ?? 0}
                </div>
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-bold tracking-wider">
                  Hospitals
                </div>
              </div>
              <div className="bg-white dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5">
                <div className="text-lg font-mono font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {upzData.stats?.banking_count ?? 0}
                </div>
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-bold tracking-wider">
                  Banks
                </div>
              </div>
              <div className="bg-white dark:bg-[#060A09] border border-slate-200 dark:border-[#1B2A24] rounded-xl px-3.5 py-2.5">
                <div className="text-lg font-mono font-black text-violet-600 dark:text-violet-400 tabular-nums">
                  {upzData.stats?.unions_count ?? 0}
                </div>
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-bold tracking-wider">
                  Unions
                </div>
              </div>
            </div>
          </div>

          {/* Tabs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1B2A24] pb-1">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'education', label: `Education (${upzData.stats?.education_count ?? 0})`, icon: GraduationCap },
                { id: 'healthcare', label: `Healthcare (${upzData.stats?.healthcare_count ?? 0})`, icon: HeartPulse },
                { id: 'banking', label: `Banking (${upzData.stats?.banking_count ?? 0})`, icon: Landmark },
                { id: 'emergency', label: 'Emergency & Admin', icon: ShieldAlert },
                { id: 'geography', label: `Unions & Postcodes (${upzData.stats?.unions_count ?? 0})`, icon: MapPin },
                { id: 'land', label: `Land & Mouza Maps (${upzData.stats?.land_khatians_count || 0})`, icon: FileText },
                { id: 'governance', label: 'Governance & Portals', icon: Building2 },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setLocalFilter('');
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-all ${
                      isActive
                        ? 'border-emerald-600 text-emerald-700 bg-emerald-500/10 dark:border-emerald-400 dark:text-emerald-300'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {['education', 'healthcare', 'banking'].includes(activeTab) && (
              <div className="relative w-full sm:w-64 mb-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={localFilter}
                  onChange={(e) => setLocalFilter(e.target.value)}
                  placeholder={`Filter in ${selectedUpz}...`}
                  className="w-full bg-white dark:bg-[#0D1412] border border-slate-200 dark:border-[#1B2A24] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Tab 1: Education */}
          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Standard Path:{' '}
                <code className="text-emerald-700 dark:text-emerald-400 font-mono bg-slate-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-800">
                  education/{selectedDiv}/{selectedDist}/{selectedUpz}/
                </code>
              </div>
              {filteredEducation.length === 0 ? (
                <div className="surface-card p-8 text-center text-xs text-slate-500 dark:text-zinc-400">
                  No registered institutions matching your filter in this upazila.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredEducation.map((inst, i) => (
                    <div
                      key={i}
                      onClick={() =>
                        onOpenModalItem({
                          category: 'Education',
                          name: inst.name,
                          bn_name: inst.name_bn,
                          type: inst.type,
                          details: `EIIN: ${inst.eiin} | Level: ${inst.level}`,
                          meta: `Category: ${inst.category} | Teachers: ${inst.teacher_count || 0}`,
                          phone: inst.mobile,
                          email: inst.email,
                          division: selectedDiv,
                          district: selectedDist,
                          upazila: selectedUpz,
                        })
                      }
                      className="surface-card-hover p-4 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <button
                            onClick={(e) => handleCopy(e, inst.eiin, `eiin-${i}`)}
                            className="inline-flex items-center gap-1 font-mono bg-slate-100 dark:bg-[#060A09] px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-400 font-bold border border-slate-200 dark:border-[#1B2A24]"
                            title="Copy EIIN"
                          >
                            EIIN {inst.eiin}
                            {copiedCode === `eiin-${i}` ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-2.5 h-2.5 opacity-60" />
                            )}
                          </button>
                          <span className="text-[11px] text-slate-600 dark:text-zinc-400 capitalize bg-slate-100 dark:bg-zinc-900 px-2 py-0.5 rounded font-medium">
                            {inst.category ? inst.category.replace(/_/g, ' ') : inst.type}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                          {inst.name}
                        </h4>
                        {inst.name_bn && (
                          <p className="text-xs text-slate-500 dark:text-zinc-400 font-bengali line-clamp-1 mt-0.5">
                            {inst.name_bn}
                          </p>
                        )}
                        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2">
                          Level: <span className="text-slate-800 dark:text-zinc-200 font-medium">{inst.level}</span>
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1B2A24] flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                        <span>
                          Teachers: <strong className="text-slate-800 dark:text-white">{inst.teacher_count || 0}</strong>
                        </span>
                        {inst.mobile && (
                          <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-mono font-bold">
                            <Phone className="w-3 h-3" /> {inst.mobile}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Healthcare */}
          {activeTab === 'healthcare' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Standard Path:{' '}
                <code className="text-emerald-700 dark:text-emerald-400 font-mono bg-slate-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-800">
                  healthcare/divisions/{selectedDiv}/{selectedDist}/{slugify(selectedUpz)}.json
                </code>
              </div>
              {filteredHealthcare.length === 0 ? (
                <div className="surface-card p-8 text-center text-xs text-slate-500 dark:text-zinc-400">
                  No hospital facilities registered directly under this upazila name. Check District General Hospital.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredHealthcare.map((h, i) => (
                    <div
                      key={i}
                      onClick={() =>
                        onOpenModalItem({
                          category: 'Healthcare',
                          name: h.name,
                          bn_name: h.bn_name,
                          type: h.category || 'Hospital',
                          details: `Beds: ${h.bed_capacity || 'N/A'} | Type: ${h.type}`,
                          meta: h.address,
                          phone: h.emergency_hotline || h.telephone,
                          extra: `ICU: ${h.icu_available ? 'Available' : 'No'} | Ambulance: ${h.ambulance_available ? 'Available' : 'No'}`,
                          division: selectedDiv,
                          district: selectedDist,
                          upazila: selectedUpz,
                        })
                      }
                      className="surface-card-hover p-4 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 font-bold text-[11px]">
                            {h.type || 'Hospital'}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {h.bed_capacity ? `${h.bed_capacity} Beds` : ''}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{h.name}</h4>
                        {h.bn_name && (
                          <p className="text-xs text-slate-500 dark:text-zinc-400 font-bengali mt-0.5">
                            {h.bn_name}
                          </p>
                        )}
                        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 line-clamp-1">{h.address}</p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1B2A24] flex items-center justify-between text-xs">
                        <div className="flex gap-1.5">
                          {h.icu_available && (
                            <span className="text-[10px] bg-rose-500/10 text-rose-600 dark:text-rose-400 px-1.5 py-0.5 rounded font-extrabold">
                              ICU
                            </span>
                          )}
                          {h.ambulance_available && (
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded font-extrabold">
                              Ambulance
                            </span>
                          )}
                        </div>
                        {(h.emergency_hotline || h.telephone) && (
                          <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-mono font-bold">
                            <Phone className="w-3 h-3" /> {h.emergency_hotline || h.telephone}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Banking */}
          {activeTab === 'banking' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Standard Path:{' '}
                <code className="text-emerald-700 dark:text-emerald-400 font-mono bg-slate-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-800">
                  banking/divisions/{selectedDiv}/{selectedDist}/{slugify(selectedUpz)}.json
                </code>
              </div>
              {filteredBanking.length === 0 ? (
                <div className="surface-card p-8 text-center text-xs text-slate-500 dark:text-zinc-400">
                  No branches indexed under this specific upazila name.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredBanking.map((b, i) => (
                    <div
                      key={i}
                      onClick={() =>
                        onOpenModalItem({
                          category: 'Banking',
                          name: `${b.bank_name} - ${b.branch_name}`,
                          type: b.bank_name,
                          details: `Routing No: ${b.routing_number} | Swift: ${b.swift_code || 'N/A'}`,
                          meta: b.address,
                          phone: b.telephone,
                          email: b.email,
                          division: selectedDiv,
                          district: selectedDist,
                          upazila: selectedUpz,
                        })
                      }
                      className="surface-card-hover p-4 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                          {b.bank_name}
                        </span>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                          {b.branch_name}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-2 line-clamp-2">{b.address}</p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1B2A24] flex items-center justify-between text-xs">
                        <button
                          onClick={(e) => handleCopy(e, b.routing_number, `rt-${i}`)}
                          className="text-left group"
                          title="Copy Routing Number"
                        >
                          <span className="text-[10px] text-slate-500 dark:text-zinc-500 block font-bold">
                            ROUTING NUMBER
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-emerald-700 dark:text-emerald-400 font-extrabold">
                            {b.routing_number}
                            {copiedCode === `rt-${i}` ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-2.5 h-2.5 opacity-50 group-hover:opacity-100" />
                            )}
                          </span>
                        </button>
                        {b.telephone && (
                          <span className="text-slate-600 dark:text-zinc-400 flex items-center gap-1 font-mono text-[11px]">
                            <Phone className="w-3 h-3" /> {b.telephone}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Emergency */}
          {activeTab === 'emergency' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { name: 'National Emergency', num: '999', desc: 'Police, Fire, Ambulance' },
                  { name: 'Govt Services', num: '333', desc: 'Citizen Info' },
                  { name: 'Legal Aid', num: '16430', desc: 'National Legal Aid' },
                  { name: 'Child Helpline', num: '1098', desc: 'Child Protection' },
                  { name: 'Women Helpline', num: '109', desc: 'Repression Prevention' },
                ].map((hl, i) => (
                  <div
                    key={i}
                    className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center"
                  >
                    <div className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
                      {hl.num}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{hl.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">{hl.desc}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="surface-card p-4">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Police Stations
                  </h3>
                  {upzData.emergency?.police_stations && upzData.emergency.police_stations.length > 0 ? (
                    <div className="space-y-2.5">
                      {upzData.emergency.police_stations.map((p, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24]"
                        >
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{p.name}</h4>
                          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">{p.address}</p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs">
                            {p.oc_mobile && (
                              <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                                OC: {p.oc_mobile}
                              </span>
                            )}
                            {p.duty_officer && (
                              <span className="text-slate-600 dark:text-zinc-300 font-mono">
                                Duty: {p.duty_officer}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Contact District Police Control Room for assistance.
                    </p>
                  )}
                </div>

                <div className="surface-card p-4">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400" /> District Administration ({selectedDist})
                  </h3>
                  {upzData.emergency?.district_administration ? (
                    <div className="space-y-2 text-xs">
                      {[
                        { label: 'DC Office', val: upzData.emergency.district_administration.dc_office },
                        { label: 'SP Office', val: upzData.emergency.district_administration.sp_office },
                        {
                          label: 'Civil Surgeon Office',
                          val: upzData.emergency.district_administration.civil_surgeon_office,
                        },
                      ].map((row) => (
                        <div key={row.label} className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl">
                          <span className="text-slate-500 dark:text-zinc-400 block font-bold">{row.label}:</span>
                          <span className="text-slate-800 dark:text-white font-mono">
                            {row.val || 'Available via district portal'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      District administration info available in Governance tab.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Geography & Unions */}
          {activeTab === 'geography' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="surface-card p-4">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Unions in {selectedUpz} (
                  {upzData.geography?.unions?.length || 0})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
                  {(upzData.geography?.unions || []).map((u, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] text-xs"
                    >
                      <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                      {u.bn_name && (
                        <div className="text-slate-500 dark:text-zinc-400 font-bengali">{u.bn_name}</div>
                      )}
                      {u.url && (
                        <a
                          href={`http://${u.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-emerald-600 dark:text-emerald-400 truncate block mt-1 hover:underline"
                        >
                          {u.url}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface-card p-4">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-sky-600 dark:text-sky-400" /> Post Offices &amp; Postal Codes
                </h3>
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {(upzData.geography?.postal_codes || []).map((pc, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{pc.sub_office}</span>
                        {pc.sub_office_bn && (
                          <span className="text-slate-500 dark:text-zinc-400 ml-2 font-bengali">
                            {pc.sub_office_bn}
                          </span>
                        )}
                      </div>
                      <span className="font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 rounded font-extrabold border border-emerald-500/20">
                        {pc.postcode}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 6: Land Khatians, Mouzas & 2.33 TB Google Drive Mouza Maps */}
          {activeTab === 'land' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="surface-card p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">Digitized Khatians</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Survey Khatians (BS, RS, CS, SA) for {selectedUpz}.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                      {formatNumber(upzData.land?.khatian_count ?? upzData.stats?.land_khatians_count ?? 0)}
                    </span>
                    <span className="block text-[10px] text-slate-500 dark:text-zinc-500 uppercase font-bold">
                      Khatians
                    </span>
                  </div>
                </div>

                <div className="surface-card p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">Indexed Mouzas</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {upzData.land?.mouza_scope === 'district'
                        ? `District-wide (${selectedDist})`
                        : `Upazila Mouzas (${selectedUpz})`}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-sky-600 dark:text-sky-400 font-mono tabular-nums">
                      {formatNumber(upzData.land?.mouza_count ?? 0)}
                    </span>
                    <span className="block text-[10px] text-slate-500 dark:text-zinc-500 uppercase font-bold">
                      Mouzas
                    </span>
                  </div>
                </div>

                <div className="surface-card p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">Mouza Maps Archive</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {upzData.land?.maps?.district_total_gb
                        ? `${upzData.land.maps.district_total_gb} GB (${upzData.land.maps.district_uploaded_maps || 0} synced)`
                        : `${selectedDiv} Division Maps`}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                      {formatNumber(upzData.land?.maps?.district_total_maps || 0)}
                    </span>
                    <span className="block text-[10px] text-slate-500 dark:text-zinc-500 uppercase font-bold">
                      PDF/JPG/TIF
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-700 dark:text-zinc-300">
                  <strong className="text-emerald-800 dark:text-emerald-300 block text-sm">
                    Large Mouza Map PDFs &amp; JPGs — Direct Online Links (2.33 TB Archive)
                  </strong>
                  Direct online browsing for {selectedDist}, {selectedDiv} without heavy Drive or GitHub storage.
                </div>
                <div className="flex flex-wrap gap-2">
                  {upzData.land?.maps?.district_drive_url && (
                    <a
                      href={upzData.land.maps.district_drive_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                    >
                      <HardDrive className="w-3.5 h-3.5" />
                      Open {selectedDist} Maps
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {upzData.land?.maps?.division_drive_url && (
                    <a
                      href={upzData.land.maps.division_drive_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 text-xs font-bold transition-colors"
                    >
                      <Folder className="w-3.5 h-3.5" />
                      {selectedDiv} Folder
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {upzData.land?.maps?.catalog_github_path && (
                    <a
                      href={`https://github.com/salman-anik/Bangladesh-Biggest-Public-Database/blob/main/${upzData.land.maps.catalog_github_path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 text-xs font-bold transition-colors"
                    >
                      <Database className="w-3.5 h-3.5" />
                      Map Catalog JSON
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="surface-card p-4">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">
                    Sample Digitized Khatians ({upzData.land?.sample_khatians?.length || 0} shown)
                  </h4>
                  {upzData.land?.sample_khatians && upzData.land.sample_khatians.length > 0 ? (
                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                      {upzData.land.sample_khatians.map((k, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                              Khatian #{k.khatian_no} ({k.survey || 'Survey'})
                            </span>
                            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                              JL: {k.jl_no || '-'} | {k.total_land || '-'} ac
                            </span>
                          </div>
                          <div className="font-bengali text-slate-800 dark:text-zinc-200 mt-1">
                            Mouza: {k.mouza_name}
                          </div>
                          {k.owners && (
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-bengali line-clamp-2 mt-0.5">
                              {k.owners}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      No digitized sample khatians indexed for this exact upazila name; browse{' '}
                      <code className="font-mono">land/khatians/</code> on GitHub or Drive.
                    </p>
                  )}
                </div>

                <div className="surface-card p-4">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">
                    Mouza Registry Sample ({upzData.land?.sample_mouzas?.length || 0} shown)
                  </h4>
                  {upzData.land?.sample_mouzas && upzData.land.sample_mouzas.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
                      {upzData.land.sample_mouzas.map((m, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] text-xs"
                        >
                          <div className="font-bold text-slate-900 dark:text-white font-bengali truncate">
                            {m.mouza_name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono flex items-center justify-between mt-0.5">
                            <span>JL: {m.jl_no || '-'}</span>
                            <span>{m.survey || ''}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      No mouza list cached for this upazila.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab 7: Governance & Portals */}
          {activeTab === 'governance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="surface-card p-4">
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                    {upzData.governance?.parliamentary_constituencies?.length || 0}
                  </div>
                  <div className="text-[11px] uppercase text-slate-500 dark:text-zinc-400 font-bold">
                    Parliament Seats ({selectedDist})
                  </div>
                </div>
                <div className="surface-card p-4">
                  <div className="text-2xl font-black text-sky-600 dark:text-sky-400 font-mono tabular-nums">
                    {upzData.governance?.union_portals_count || upzData.stats?.unions_count || 0}
                  </div>
                  <div className="text-[11px] uppercase text-slate-500 dark:text-zinc-400 font-bold">
                    Union Portals
                  </div>
                </div>
                <div className="surface-card p-4">
                  <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                    {upzData.governance?.key_ministries_count || 15}
                  </div>
                  <div className="text-[11px] uppercase text-slate-500 dark:text-zinc-400 font-bold">
                    Key Ministries
                  </div>
                </div>
                <div className="surface-card p-4">
                  <div className="text-2xl font-black text-violet-600 dark:text-violet-400 font-mono tabular-nums">
                    {upzData.governance?.statutory_bodies_count || 10}
                  </div>
                  <div className="text-[11px] uppercase text-slate-500 dark:text-zinc-400 font-bold">
                    Statutory Bodies
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="surface-card p-4 space-y-3">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Official Portals &amp; Constituencies
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-zinc-400 font-bold">UNO / Upazila Portal:</span>
                      {upzData.governance?.upazila_portal ? (
                        <a
                          href={
                            upzData.governance.upazila_portal.startsWith('http')
                              ? upzData.governance.upazila_portal
                              : `http://${upzData.governance.upazila_portal}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-700 dark:text-emerald-400 font-mono font-bold hover:underline flex items-center gap-1 truncate"
                        >
                          {upzData.governance.upazila_portal} <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-400 font-mono">N/A</span>
                      )}
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-zinc-400 font-bold">District Portal:</span>
                      {upzData.governance?.district_portal ? (
                        <a
                          href={
                            upzData.governance.district_portal.startsWith('http')
                              ? upzData.governance.district_portal
                              : `http://${upzData.governance.district_portal}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-700 dark:text-sky-400 font-mono font-bold hover:underline flex items-center gap-1 truncate"
                        >
                          {upzData.governance.district_portal} <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-400 font-mono">N/A</span>
                      )}
                    </div>
                  </div>

                  {upzData.governance?.parliamentary_constituencies &&
                    upzData.governance.parliamentary_constituencies.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-[#1B2A24]">
                        <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-zinc-500 block mb-2">
                          Parliamentary Constituencies in {selectedDist}
                        </span>
                        <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                          {upzData.governance.parliamentary_constituencies.map((seat, idx) => (
                            <div
                              key={idx}
                              className="p-2 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] text-xs flex items-center justify-between"
                            >
                              <div>
                                <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold mr-2">
                                  #{seat.seat_number || seat.code}
                                </span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {seat.name?.en || seat.name}
                                </span>
                                {seat.name?.bn && (
                                  <span className="ml-2 font-bengali text-slate-500 dark:text-zinc-400">
                                    ({seat.name.bn})
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>

                <div className="surface-card p-4 space-y-3">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    District Administration &amp; Citizen e-Services
                  </h3>
                  {upzData.governance?.administration && (
                    <div className="space-y-2 text-xs">
                      {['dc_office', 'sp_office', 'civil_surgeon_office'].map((k) => {
                        const obj = upzData.governance.administration[k];
                        if (!obj) return null;
                        const text =
                          typeof obj === 'string'
                            ? obj
                            : [obj.title, obj.phone, obj.email].filter(Boolean).join(' • ');
                        return (
                          <div
                            key={k}
                            className="p-2.5 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24]"
                          >
                            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 block">
                              {k.replace(/_/g, ' ')}
                            </span>
                            <span className="font-mono text-slate-800 dark:text-zinc-200">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {upzData.governance?.citizen_services &&
                    upzData.governance.citizen_services.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-[#1B2A24]">
                        <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-zinc-500 block mb-2">
                          Citizen e-Services ({upzData.governance.citizen_services.length})
                        </span>
                        <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                          {upzData.governance.citizen_services.map((svc, idx) => (
                            <div
                              key={idx}
                              className="p-2 bg-slate-50 dark:bg-[#060A09] rounded-xl border border-slate-200 dark:border-[#1B2A24] text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {svc.service_name}
                                </span>
                                {svc.helpline && (
                                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold">
                                    {svc.helpline}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                                {svc.agency} • {svc.portal}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="surface-card p-12 text-center text-slate-500 dark:text-zinc-400">
          <AlertCircle className="w-8 h-8 text-slate-400 dark:text-zinc-600 mx-auto mb-2" />
          <p className="text-sm">No bundled records for this upazila.</p>
        </div>
      )}
    </div>
  );
}
