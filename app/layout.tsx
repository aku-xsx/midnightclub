import type { Metadata, Viewport } from 'next';
import './globals.css';
import BottomNav from '@/components/BottomNav';
import PageTransition from '@/components/PageTransition';

export const metadata: Metadata = {
  title: 'EÇM Saha',
  description: 'Turkcell/Superonline EÇM Saha Satış Operasyon Uygulaması',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EÇM Saha',
  },
};

export const viewport: Viewport = {
  themeColor: 'rgba(9, 11, 15, 0.08)',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="dark">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {/* GitHub Pages SPA redirect handler */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            var redirect = sessionStorage.redirect;
            delete sessionStorage.redirect;
            if (redirect && redirect !== location.href) {
              history.replaceState(null, null, redirect);
            }
            // Handle ?p= query param from 404.html
            var search = location.search;
            if (search.indexOf('?p=') === 0 || search.indexOf('&p=') !== -1) {
              var params = search.slice(1).split('&');
              var path = '';
              var query = '';
              params.forEach(function(p) {
                if (p.indexOf('p=') === 0) path = '/' + p.slice(2).replace(/~and~/g, '&');
                else if (p.indexOf('q=') === 0) query = '?' + p.slice(2).replace(/~and~/g, '&');
              });
              if (path) {
                history.replaceState(null, null, '/midnightclub' + path + query + location.hash);
              }
            }
          })();
        ` }} />
      </head>
      <body className="text-white min-h-screen">
        {/* Nav renders FIRST in DOM so it's behind content in z-order without z-index tricks */}
        <BottomNav />
        <main className="min-h-screen">
          <PageTransition>
            {children}
          </PageTransition>
        </main>
      </body>
    </html>
  );
}
