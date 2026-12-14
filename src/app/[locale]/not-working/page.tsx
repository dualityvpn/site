import { landingHubRoute } from '@/lib/landing/routes';

const route = landingHubRoute('not-working');

export const generateMetadata = route.generateMetadata;
export default route.Page;
