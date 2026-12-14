import styles from './InAppDocument.module.scss';
import { DescriptionList } from '@/components/DescriptionList/DescriptionList';
import { getSiteDocument, type SiteDocumentName } from '@/lib/documents/getDocument';

/** A policy as the apps show it (/legal/...): English, no header or footer of the site. */
export function InAppDocument({ name }: { name: SiteDocumentName }) {
  const policy = getSiteDocument(name);

  return (
    <div className={styles.legal}>
      <h1>{policy.title.en}</h1>
      {policy.appHeader.map((line, index) => (
        <p
          key={index}
          className={styles.meta}
        >
          {line}
        </p>
      ))}

      <DescriptionList items={policy.items.en} />

      {policy.footer && <p className={styles.footer}>{policy.footer.en}</p>}
    </div>
  );
}
