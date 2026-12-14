'use client';

import CodeHero from '@/components/PartnerCabinet/CodeHero';
import LinksTable from '@/components/PartnerCabinet/LinksTable';
import StatCards from '@/components/PartnerCabinet/StatCards';
import type { PartnerLinks, PartnerOverview } from '@/lib/types/partner';
import styles from './PartnersPage.module.scss';

type Props = {
  /** The sample the preview shows (PartnersPage builds it from the catalogue's terms). */
  overview: PartnerOverview;
  links: PartnerLinks;
  caption: string;
};

/**
 * The partner cabinet as a partner sees it, drawn by the cabinet's own components with sample figures. It is
 * a picture: `inert`, so nothing in it can be focused, copied or followed.
 */
export default function CabinetPreview({ overview, links, caption }: Props) {
  return (
    <figure className={styles.preview}>
      <div
        className={styles.previewFrame}
        inert
      >
        {overview.code && overview.share_link && (
          <CodeHero
            code={overview.code}
            shareLink={overview.share_link}
          />
        )}
        <StatCards overview={overview} />
        <div className={styles.previewLinks}>
          <LinksTable
            links={links.links}
            unattributed={links.unattributed}
          />
        </div>
      </div>
      <figcaption className={styles.previewCaption}>{caption}</figcaption>
    </figure>
  );
}
