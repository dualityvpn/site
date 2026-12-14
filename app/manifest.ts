import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Duality VPN - Secure VPN Service',
    short_name: 'Duality VPN',
    description: 'Privacy-focused VPN service providing encrypted internet connections. Browsing history is not logged.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#ffffff',
    theme_color: '#111111',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable'
      },
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      },
    ],
    categories: ['utilities', 'productivity', 'security'],
    lang: 'en',
  };
}
