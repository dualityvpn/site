import { landingPageRoute } from '@/lib/landing/routes';

const route = landingPageRoute('vpn-for-country');

export const generateStaticParams = route.generateStaticParams;
// Only the published pages: any other slug, and every slug without the private assets, is a 404.
export const dynamicParams = false;
export const generateMetadata = route.generateMetadata;
export default route.Page;
