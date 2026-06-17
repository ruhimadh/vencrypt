'use client';

import { useEffect } from 'react';

// Google Analytics Configuration
export const GOOGLE_ANALYTICS_ID = 'G_XXXXXXXXXX'; // Replace with your GA4 ID

export function GoogleAnalytics() {
  useEffect(() => {
    // Load Google Analytics script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`;
    document.head.appendChild(script);

    // Initialize gtag
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    gtag('js', new Date());
    gtag('config', GOOGLE_ANALYTICS_ID, {
      page_path: window.location.pathname,
      anonymize_ip: true,
    });

    (window as any).gtag = gtag;
  }, []);

  return null;
}

// Track page views
export function trackPageView(path: string, title: string) {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', 'page_view', {
      page_path: path,
      page_title: title,
    });
  }
}

// Track custom events
export function trackEvent(
  eventName: string,
  eventData: Record<string, string | number | boolean>
) {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', eventName, eventData);
  }
}

// Track conversion events
export function trackConversion(conversionName: string, value?: number) {
  trackEvent(conversionName, {
    value: value || 1,
    currency: 'USD',
  });
}

// Declare global gtag function for TypeScript
declare global {
  interface Window {
    dataLayer: Array<any>;
    gtag: Function;
  }
}
