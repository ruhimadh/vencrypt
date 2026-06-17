'use client';

import { useEffect } from 'react';
import { GoogleAnalytics, GOOGLE_ANALYTICS_ID } from '@/lib/analytics';
import { monitorCoreWebVitals } from '@/lib/seo-utils';

export function SEOHead() {
  useEffect(() => {
    // Monitor Core Web Vitals
    monitorCoreWebVitals();

    // Add Web Vitals
    if ('web-vital' in window) {
      import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS((metric) => {
          if ((window as any).gtag) {
            (window as any).gtag('event', 'page_view', {
              cls: metric.value,
            });
          }
        });
        getLCP((metric) => {
          if ((window as any).gtag) {
            (window as any).gtag('event', 'page_view', {
              lcp: metric.value,
            });
          }
        });
        getTTFB((metric) => {
          if ((window as any).gtag) {
            (window as any).gtag('event', 'page_view', {
              ttfb: metric.value,
            });
          }
        });
      });
    }
  }, []);

  return <GoogleAnalytics />;
}

// Separate component for metadata scripts
export function SEOMetaScripts() {
  return (
    <>
      {/* Google Analytics */}
      {GOOGLE_ANALYTICS_ID && GOOGLE_ANALYTICS_ID !== 'G_XXXXXXXXXX' && (
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
        />
      )}

      {/* Schema.org scripts would go here */}
    </>
  );
}
