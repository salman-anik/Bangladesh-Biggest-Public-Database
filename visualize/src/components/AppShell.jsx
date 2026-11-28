'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Sun,
  Moon,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../lib/constants';
import { slugify, formatNumber } from '../lib/formatters';
import HomeView from './HomeView';
import CatalogView from './CatalogView';
import UpazilaExplorerView from './UpazilaExplorerView';
import AnalyticsView from './AnalyticsView';
import BanglaAIHubView from './BanglaAIHubView';
import DevelopersView from './DevelopersView';
import CommandPalette from './CommandPalette';
import EntityDetailModal from './EntityDetailModal';
import DatasetPreviewModal from './DatasetPreviewModal';

export default function AppShell() {
  const [overview, setOverview] = useState(null);
  const [datasetsCatalog, setDatasetsCatalog] = useState(null);
  const [analyticsBundle, setAnalyticsBundle] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeView, setActiveView] = useState('home');
  const [catalogTarget, setCatalogTarget] = useState({ category: '', subcategory: '' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Upazila Explorer state
  const [selectedDiv, setSelectedDiv] = useState('');
  const [selectedDist, setSelectedDist] = useState('');
  const [selectedUpz, setSelectedUpz] = useState('');
  const [upzData, setUpzData] = useState(null);
  const [upzLoading, setUpzLoading] = useState(false);

  // Lazy-loaded Command Palette & Search Index
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchIndex, setSearchIndex] = useState([]);
  const [searchIndexLoading, setSearchIndexLoading] = useState(false);
  const [searchIndexLoaded, setSearchIndexLoaded] = useState(false);

  // Modals
  const [activeModalItem, setActiveModalItem] = useState(null);
  const [previewDataset, setPreviewDataset] = useState(null);

  // Default White / Light Mode
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('bd_theme_mode') : null;
    if (saved === 'dark') setIsDark(true);
    else setIsDark(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isDark) {
      document.documentElement.classList.add('dark');
      window.localStorage.setItem('bd_theme_mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      window.localStorage.setItem('bd_theme_mode', 'light');
    }
  }, [isDark]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Load core metadata bundles on mount
  useEffect(() => {
    async function loadCore() {
      try {
        const [ovRes, catRes, anaRes] = await Promise.all([
          fetch('/data/overview.json'),
          fetch('/data/datasets_catalog.json'),
          fetch('/data/analytics_bundle.json'),
        ]);
        const [ovData, catData, anaData] = await Promise.all([
          ovRes.json(),
          catRes.ok ? catRes.json() : null,
          anaRes.ok ? anaRes.json() : null,
        ]);

        setOverview(ovData);
        setDatasetsCatalog(catData);
        setAnalyticsBundle(anaData);

        const firstDiv = ovData.hierarchy?.Dhaka ? 'Dhaka' : Object.keys(ovData.hierarchy || {})[0];
        const firstDist = ovData.hierarchy?.[firstDiv]?.districts?.Dhaka
          ? 'Dhaka'
          : Object.keys(ovData.hierarchy?.[firstDiv]?.districts || {})[0];
        const firstUpz = ovData.hierarchy?.[firstDiv]?.districts?.[firstDist]?.upazilas?.[0] || 'Savar';

        setSelectedDiv(firstDiv || '');
        setSelectedDist(firstDist || '');
        setSelectedUpz(firstUpz || '');
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCore();
  }, []);

  // Lazy-load 19 MB search_index.json ONLY when user opens global search
  useEffect(() => {
    if (!searchOpen || searchIndexLoaded || searchIndexLoading) return;
    setSearchIndexLoading(true);
    fetch('/data/search_index.json')
      .then((res) => res.json())
      .then((data) => {
        setSearchIndex(Array.isArray(data) ? data : []);
        setSearchIndexLoaded(true);
      })
      .catch((err) => console.error('Search index load error:', err))
      .finally(() => setSearchIndexLoading(false));
  }, [searchOpen, searchIndexLoaded, searchIndexLoading]);

  // Load active upazila details
  useEffect(() => {
    if (!selectedDiv || !selectedDist || !selectedUpz) return;
    let cancelled = false;

    async function loadUpz() {
      setUpzLoading(true);
      const slug = `${slugify(selectedDiv)}__${slugify(selectedDist)}__${slugify(selectedUpz)}`;
      try {
        const res = await fetch(`/data/upazilas/${slug}.json`);
        if (!cancelled) {
          if (res.ok) {
            setUpzData(await res.json());
          } else {
            setUpzData(null);
          }
        }
      } catch (e) {
        if (!cancelled) setUpzData(null);
      } finally {
        if (!cancelled) setUpzLoading(false);
      }
    }
    loadUpz();
    return () => {
      cancelled = true;
    };
  }, [selectedDiv, selectedDist, selectedUpz]);

  const jumpToUpazila = useCallback(
    (div, dist, upz) => {
      const hierarchy = overview?.hierarchy || {};
      const targetDiv = hierarchy[div] ? div : Object.keys(hierarchy)[0];
      const distMap = hierarchy[targetDiv]?.districts || {};
      const targetDist = dist && distMap[dist] ? dist : Object.keys(distMap)[0];
      const upzList = distMap[targetDist]?.upazilas || [];
      const targetUpz = upz && upzList.includes(upz) ? upz : upzList[0] || '';

      setSelectedDiv(targetDiv || '');
      setSelectedDist(targetDist || '');
      setSelectedUpz(targetUpz);
      setActiveView('explorer');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [overview]
  );

  const handleOpenCategory = useCallback((catName, subCatId = '') => {
    setCatalogTarget({ category: catName || '', subcategory: subCatId || '' });
    setActiveView('catalog');
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((view) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading || !overview) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#060A09] flex flex-col items-center justify-center text-slate-700 dark:text-zinc-300 px-4 text-center">
        <RefreshCw className="w-10 h-10 animate-spin text-emerald-600 dark:text-emerald-400 mb-4" />
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Loading Bangladesh Public Database...
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Initializing 32 categories, sub-categories, 494 upazilas &amp; national statistics
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#060A09] text-slate-900 dark:text-zinc-100 flex flex-col">
      {/* Sticky Glassmorphic Header */}
      <header className="sticky top-0 z-40 glass-header bg-white/90 dark:bg-[#060A09]/85 border-b border-slate-200 dark:border-[#1B2A24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-3 text-left shrink-0 group"
          >
            <div className="w-9 h-9 rounded-xl bg-bdgreen-500 flex items-center justify-center shadow-sm relative overflow-hidden">
              <div className="w-4 h-4 rounded-full bg-bdred-500" />
            </div>
            <div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Bangladesh Public Database
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 hidden sm:block">
                {overview.stats?.total_categories || 32} Categories • {overview.stats?.total_subcategories || 130}+ Sub-Categories • 494 Upazilas
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-[#0D1412] p-1 rounded-xl border border-slate-200 dark:border-[#1B2A24]">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Search & Theme Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0D1412] dark:hover:bg-[#16231F] border border-slate-200 dark:border-[#1B2A24] text-xs font-semibold text-slate-700 dark:text-zinc-300 transition-colors"
              title="Global Search (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-[#060A09] border border-slate-200 dark:border-zinc-800 text-slate-500">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle color theme"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#0D1412] dark:hover:bg-[#16231F] border border-slate-200 dark:border-[#1B2A24] text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden xl:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-700" />
                  <span className="hidden xl:inline">Dark</span>
                </>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-[#0D1412] border border-slate-200 dark:border-[#1B2A24] text-slate-700 dark:text-zinc-200"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-[#1B2A24] px-4 py-3 bg-white dark:bg-[#060A09] flex flex-wrap gap-1.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  activeView === item.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-[#0D1412] text-slate-700 dark:text-zinc-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 w-full">
        {activeView === 'home' && (
          <HomeView
            overview={overview}
            analyticsBundle={analyticsBundle}
            datasetsCatalog={datasetsCatalog}
            onNavigate={handleNavigate}
            onOpenSearch={() => setSearchOpen(true)}
            onJumpToUpazila={jumpToUpazila}
            onOpenCategory={handleOpenCategory}
          />
        )}

        {activeView === 'catalog' && (
          <CatalogView
            overview={overview}
            analyticsBundle={analyticsBundle}
            initialCategory={catalogTarget.category}
            initialSubcategory={catalogTarget.subcategory}
            onOpenUpazilaExplorer={() => handleNavigate('explorer')}
          />
        )}

        {activeView === 'explorer' && (
          <UpazilaExplorerView
            overview={overview}
            selectedDiv={selectedDiv}
            selectedDist={selectedDist}
            selectedUpz={selectedUpz}
            onSelectDiv={setSelectedDiv}
            onSelectDist={setSelectedDist}
            onSelectUpz={setSelectedUpz}
            upzData={upzData}
            upzLoading={upzLoading}
            onOpenModalItem={setActiveModalItem}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsView
            analyticsBundle={analyticsBundle}
            onPreviewDataset={setPreviewDataset}
          />
        )}

        {activeView === 'ai-hub' && (
          <BanglaAIHubView
            analyticsBundle={analyticsBundle}
            onPreviewDataset={setPreviewDataset}
          />
        )}

        {activeView === 'developers' && (
          <DevelopersView datasetsCatalog={datasetsCatalog} />
        )}
      </main>

      {/* In-Website Footer */}
      <footer className="border-t border-slate-200 dark:border-[#1B2A24] bg-white dark:bg-[#060A09] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm text-slate-900 dark:text-white">
              <span className="w-3 h-3 rounded-full bg-bdred-500 inline-block ring-2 ring-bdgreen-500" />
              Bangladesh Biggest Public Database
            </div>
            <p className="text-slate-500 dark:text-zinc-400 max-w-md leading-relaxed">
              Interactive open data portal featuring {overview.stats?.total_categories || 32} national categories, {overview.stats?.total_subcategories || 130}+ structured sub-categories, {formatNumber(overview.stats?.total_repo_files || 53718)} files, and 494 Upazila directories — browsable right inside this website.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Explore Inside Portal
            </div>
            <div className="flex flex-col gap-1.5 text-slate-600 dark:text-zinc-400">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className="text-left hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
              Quick Categories
            </div>
            <div className="flex flex-col gap-1.5 text-slate-600 dark:text-zinc-400">
              {['energy', 'trade', 'education', 'healthcare', 'banking', 'bangla_ai'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleOpenCategory(cat)}
                  className="text-left hover:text-emerald-600 dark:hover:text-emerald-400 capitalize transition-colors"
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Global Command Palette & Modals */}
      <CommandPalette
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        overview={overview}
        analyticsBundle={analyticsBundle}
        searchIndex={searchIndex}
        searchIndexLoading={searchIndexLoading}
        onSelectCategory={(catName) => handleOpenCategory(catName)}
        onJumpToUpazila={jumpToUpazila}
        onSelectAIHub={() => handleNavigate('ai-hub')}
        onOpenEntityModal={setActiveModalItem}
      />

      <EntityDetailModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
      />

      <DatasetPreviewModal
        dataset={previewDataset}
        onClose={() => setPreviewDataset(null)}
      />
    </div>
  );
}
