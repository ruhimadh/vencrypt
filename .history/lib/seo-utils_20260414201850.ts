// SEO Performance Monitoring & Utilities

export interface CoreWebVitals {
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
}

// Report Core Web Vitals to analytics
export function reportWebVitals(metric: any) {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    const { name, delta, value, id } = metric;

    (window as any).gtag('event', name, {
      event_category: 'Web Vitals',
      event_label: id,
      value: Math.round(delta),
      metric_id: id,
      metric_value: Math.round(value),
      metric_delta: Math.round(delta),
    });
  }
}

// Monitor performance metrics
export function monitorCoreWebVitals() {
  try {
    // Observe Long Tasks
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if ((window as any).gtag) {
              (window as any).gtag('event', 'long_task', {
                event_category: 'Performance',
                duration: entry.duration,
              });
            }
          }
        });
        observer.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        // Long task monitoring not supported
      }
    }

    // Monitor resource timing
    if ('PerformanceObserver' in window) {
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const resource = entry as PerformanceResourceTiming;
          if (resource.duration > 3000) {
            // Report slow resources
            if ((window as any).gtag) {
              (window as any).gtag('event', 'slow_resource', {
                event_category: 'Performance',
                resource_name: resource.name,
                duration: Math.round(resource.duration),
              });
            }
          }
        }
      });
      resourceObserver.observe({ entryTypes: ['resource'] });
    }
  } catch (error) {
    console.error('Error monitoring Core Web Vitals:', error);
  }
}

// Generate structured data for breadcrumbs
export function generateBreadcrumbSchema(breadcrumbs: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Check if page is indexed by search engines
export async function checkSEOStatus(url: string) {
  try {
    // This would typically be done server-side via Google Search Console API
    console.log(`Checking SEO status for: ${url}`);
    // Implementation would require API credentials
  } catch (error) {
    console.error('Error checking SEO status:', error);
  }
}

// Generate meta tags programmatically
export function generateMetaTags(config: {
  title: string;
  description: string;
  image?: string;
  url?: string;
  author?: string;
  publishedDate?: string;
  modifiedDate?: string;
  keywords?: string[];
}) {
  return {
    title: config.title,
    description: config.description,
    image: config.image || '/og-image.png',
    url: config.url,
    author: config.author,
    keywords: config.keywords?.join(', '),
    'og:title': config.title,
    'og:description': config.description,
    'og:image': config.image,
    'og:type': 'website',
    'twitter:card': 'summary_large_image',
    'twitter:title': config.title,
    'twitter:description': config.description,
    'twitter:image': config.image,
    'article:published_time': config.publishedDate,
    'article:modified_time': config.modifiedDate,
  };
}
