import React from 'react';
import styles from './DescriptionList.module.scss';
import { PolicyBlock, PolicyItem } from '@/lib/types/blocks';

export function DescriptionList({ items }: { items: PolicyItem[] }) {
  return (
    <dl className={styles.list}>
      {items.map((item, idx) => (
        <div
          key={idx}
          className={styles.row}
        >
          <dt className={styles.term}>{item.term}</dt>
          <dd className={styles.desc}>
            {item.blocks.map((b, i) => (
              <Block
                key={i}
                block={b}
              />
            ))}
          </dd>
          {item.divider && <hr className={styles.hr} />}
        </div>
      ))}
    </dl>
  );
}

function Block({ block }: { block: PolicyBlock }) {
  if (block.type === 'p') return <p className={styles.textBlock}>{block.text}</p>;
  if (block.type === 'ul')
    return (
      <ul className={styles.ulBlock}>
        {block.items.map((li, i) => (
          <li key={i}>{li}</li>
        ))}
      </ul>
    );
  // 'ol'
  return (
    <ol>
      {block.items.map((li, i) => (
        <li key={i}>{li}</li>
      ))}
    </ol>
  );
}
