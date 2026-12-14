import clsx from 'clsx';
import PlanFeatures from '@/components/PlanFeatures/PlanFeatures';
import styles from './SubscriptionCard.module.scss';

type CurrentPlanState = {
  label?: string;
  detail?: string;
  hint?: string;
};

type SubscriptionCardProps = {
  name: string;
  subtitle?: string;
  price: string;
  /** The price without a discount, struck through before `price`; only when `price` is discounted. */
  fullPrice?: string;
  period: string;
  /** What the discount is and what is paid after it. */
  offer?: string;
  priceNote?: string;
  renewal?: string;
  features: string[];
  current?: CurrentPlanState;
  selection?: { selected: boolean; onSelect: () => void; disabled?: boolean };
};

// Plan card for the website plans page; colours from --card-* variables (set in the Mini App too).
function SubscriptionCard({
  name,
  subtitle,
  price,
  fullPrice,
  period,
  offer,
  priceNote,
  renewal,
  features,
  current,
  selection,
}: SubscriptionCardProps) {
  const interactive = Boolean(selection && !selection.disabled);
  const select = () => {
    if (interactive) selection?.onSelect();
  };

  const body = (
    <>
      <div className={styles.head}>
        <h3 className={styles.name}>{name}</h3>
        {current?.label && <span className={styles.badge}>{current.label}</span>}
      </div>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

      <div className={styles.priceBlock}>
        <p className={styles.price}>
          {fullPrice && (
            <s
              className={styles.fullPrice}
              aria-hidden
            >
              {fullPrice}
            </s>
          )}
          <span className={styles.amount}>{price}</span>
          <span className={styles.per}>/ {period}</span>
        </p>
        {offer && <p className={styles.offer}>{offer}</p>}
        {priceNote && <p className={styles.note}>{priceNote}</p>}
        {renewal && <p className={styles.note}>{renewal}</p>}
      </div>

      {current?.detail && (
        <div className={styles.status}>
          <p className={styles.statusDetail}>{current.detail}</p>
          {current.hint && <p className={styles.note}>{current.hint}</p>}
        </div>
      )}

      <PlanFeatures features={features} />
    </>
  );

  if (!selection) {
    return <article className={clsx(styles.card, !current && styles.offer, current && styles.current)}>{body}</article>;
  }

  return (
    <div
      className={clsx(
        styles.card,
        interactive && styles.selectable,
        selection.selected && styles.selected,
        current && styles.current,
        selection.disabled && !current && styles.disabled,
      )}
      role="radio"
      aria-checked={selection.selected}
      aria-disabled={!interactive}
      tabIndex={interactive ? 0 : -1}
      onClick={select}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      }}
    >
      {body}
    </div>
  );
}

export default SubscriptionCard;
