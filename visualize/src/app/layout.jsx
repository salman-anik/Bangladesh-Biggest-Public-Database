import './globals.css';

export const metadata = {
  title: 'Bangladesh Biggest Public Database — National Statistics, Open Data & Bangla AI Hub',
  description:
    'Explore 32 national open data categories, structured sub-categories, live national statistics, 494 Upazilas, 18 Bangla AI & ML benchmarks, and 93.9K+ Land Khatians directly inside one interactive portal.',
  keywords: [
    'Bangladesh Open Data',
    'Bangladesh Public Database',
    'Bangladesh Statistics',
    'Bangla AI Datasets',
    'Bangladesh GIS',
    'Upazila Explorer',
    'Mouza Maps',
    'BBS Statistics',
  ],
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('bd_theme_mode');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      document.documentElement.classList.remove('dark');
    }
  })();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8FAFC] text-slate-900 dark:bg-[#060A09] dark:text-zinc-100 font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300">
        {children}
      </body>
    </html>
  );
}
