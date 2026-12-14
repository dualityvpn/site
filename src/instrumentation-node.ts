// The start-up check of the server (instrumentation.ts), Node runtime only. The product catalogue
// is read once here: a server whose DUALITY_CONFIG_CATALOG directory lacks a document exits with
// the package's CatalogNotFound instead of answering every page with an error.
import { requireCatalog } from '@/lib/pricing/catalog';

try {
  requireCatalog();
} catch (error) {
  console.error('The product catalogue cannot be read; the server does not start.', error);
  process.exit(1);
}
