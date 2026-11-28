export const GITHUB_REPO_URL = 'https://github.com/salman-anik/Bangladesh-Biggest-Public-Database';
export const GITHUB_RAW_BASE = 'https://raw.githubusercontent.com/salman-anik/Bangladesh-Biggest-Public-Database/main';
export const DRIVE_ROOT_URL = 'https://drive.google.com/drive/folders/1ObOiGGQXl9B4bodcnDkx7g5yU_dc-Gol';
export const MAPS_DRIVE_ROOT_URL = 'https://drive.google.com/drive/folders/1sPrrrWXaAsWByTms7Kwcnq230QkZFW4u';
export const MOUZAMAP_PORTAL_URL = 'https://free.mouzamap.tech';
export const EBOOK_LIBRARY_URL = 'https://salman-anik.github.io/Bangladesh-Biggest-eBook-Library/';

export const NAV_ITEMS = [
  { id: 'home', label: 'Overview', shortLabel: 'Overview' },
  { id: 'catalog', label: 'Categories', shortLabel: 'Categories' },
  { id: 'explorer', label: 'Upazila Explorer', shortLabel: '494 Upazilas' },
  { id: 'analytics', label: 'National Analytics', shortLabel: 'Analytics' },
  { id: 'ai-hub', label: 'Bangla AI Hub', shortLabel: 'Bangla AI' },
  { id: 'developers', label: 'Developers', shortLabel: 'API & Code' },
];

export const DOMAINS = [
  { id: 'All', label: 'All Domains' },
  { id: 'Geography & Land', label: 'Geography & Land' },
  { id: 'Economy & Trade', label: 'Economy & Trade' },
  { id: 'Infrastructure & Energy', label: 'Infrastructure & Energy' },
  { id: 'People & Governance', label: 'People & Governance' },
  { id: 'Nature & Agriculture', label: 'Nature & Agriculture' },
  { id: 'AI & Tech', label: 'AI & Tech' },
  { id: 'Reference & Law', label: 'Reference & Law' },
];

export const DOMAIN_BADGE_STYLES = {
  'Geography & Land': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20',
  'Economy & Trade': 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 border-amber-200 dark:border-amber-500/20',
  'Infrastructure & Energy': 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300 border-sky-200 dark:border-sky-500/20',
  'People & Governance': 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300 border-violet-200 dark:border-violet-500/20',
  'Nature & Agriculture': 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300 border-teal-200 dark:border-teal-500/20',
  'AI & Tech': 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 border-rose-200 dark:border-rose-500/20',
  'Reference & Law': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/20',
};

export const DIVISION_COLORS = {
  Dhaka: '#10b981',
  Chattogram: '#0ea5e9',
  Rajshahi: '#f59e0b',
  Khulna: '#14b8a6',
  Barishal: '#6366f1',
  Sylhet: '#ec4899',
  Rangpur: '#8b5cf6',
  Mymensingh: '#f97316',
};

export const VERIFICATION_BADGES = {
  verified: {
    label: 'Verified',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/25',
  },
  partially_verified: {
    label: 'Partially Verified',
    className: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 border-amber-200 dark:border-amber-500/25',
  },
  unverified: {
    label: 'Unverified',
    className: 'bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-zinc-400 border-slate-200 dark:border-slate-500/25',
  },
  source_only: {
    label: 'Source Index Only',
    className: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300 border-sky-200 dark:border-sky-500/25',
  },
};
