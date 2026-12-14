import { landingHubRoute } from '@/lib/landing/routes';

const route = landingHubRoute('vpn-for');

export const generateMetadata = route.generateMetadata;
export default route.Page;
