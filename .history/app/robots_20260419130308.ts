import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {   
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/api/', '/.next/', '/node_modules/'],
            },
            {
                userAgent: 'Googlebot',
                allow: '/',
            },
        ],
        sitemap: 'https://vencrypt.in/sitemap.xml',
    };
}
