import { landingHubRoute } from '@/lib/landing/routes';

const route = landingHubRoute('vpn-for-country');

export const generateMetadata = route.generateMetadata;
export default route.Page;
