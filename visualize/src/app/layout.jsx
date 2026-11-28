import './globals.css';

export const metadata = {
  title: 'Bangladesh Biggest Public Database — National Open Data Portal & Bangla AI Hub',
  description:
    'Explore 32 national open data categories, 53,700+ files, 494 Upazilas, interactive National Analytics, 18 Bangla AI & ML benchmarks, 93.9K+ Land Khatians & 2.33 TB Mouza Maps.',
  keywords: [
    'Bangladesh Open Data',
    'Bangladesh Public Database',
    'Bangla AI Datasets',
    'Bangladesh GIS',
    'Upazila Explorer',
    'Mouza Maps',
    'BBS Statistics',
  ],
  openGraph: {
    title: 'Bangladesh Biggest Public Database — National Open Data Portal',
    description:
      '32 categorized open data repositories, 494 Upazilas, National Analytics, Bangla AI Hub & 2.33 TB Google Drive Archive.',
    type: 'website',
  },
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('bd_theme');
      if (saved === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {
      document.documentElement.classList.add('dark');
    }
  })();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8FAF9] text-slate-900 dark:bg-[#060A09] dark:text-zinc-100 font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300">
        {children}
      </body>
    </html>
  );
}
