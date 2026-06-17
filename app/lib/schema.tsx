import { ReactNode } from 'react';

interface SchemaMarkupProps {
    schema: Record<string, any>;
}

export function SchemaMarkup({ schema }: SchemaMarkupProps): ReactNode {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify(schema),
            }}
        />
    );
}

export const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Vencrypt',
    url: 'https://vencrypt.in',
    logo: 'https://vencrypt.in/logo.png',
    description: 'Secure encrypted storage and vault for your sensitive data',
    sameAs: [
        'https://twitter.com/vencrypt',
        'https://github.com/vencrypt',
    ],
    contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Customer Support',
        email: 'support@vencrypt.in',
    },
};

export const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Vencrypt',
    url: 'https://vencrypt.in',
    potentialAction: {
        '@type': 'SearchAction',
        target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://vencrypt.in/search?query={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
    },
};

export const encryptionToolSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Vencrypt',
    description: 'Zero-knowledge encrypted storage and vault application',
    url: 'https://vencrypt.in',
    applicationCategory: 'SecurityApplication',
    offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
    },
    aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.8',
        ratingCount: '150',
    },
};
