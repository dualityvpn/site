import { getPageMetadata } from '@/lib/metadata';
import { Metadata } from 'next';

export const generateMetadata = (): Promise<Metadata> => getPageMetadata('abuse');

export default function AbuseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
