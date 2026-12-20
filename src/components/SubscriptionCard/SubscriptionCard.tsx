import clsx from 'clsx';
import styles from './SubscriptionCard.module.scss';

type CurrentPlanState = {
  label?: string;
  detail?: string;
};

type SubscriptionCardProps = {
  name: string;
  /** The plan in one line (no data limit, devices, routing). */
  summary: string;
  price: string;
  /** The price without a discount, struck through before `price`; only when `price` is discounted. */
  fullPrice?: string;
  period: string;
  /** What the discount is and what is paid after it. */
  offer?: string;
  priceNote?: string;
  current?: CurrentPlanState;
  /** The black tile (the top plan). */
  dark?: boolean;
  /** A small sticker on the corner. */
  tag?: string;
  selection?: { selected: boolean; onSelect: () => void; disabled?: boolean };
};

// Plan tile of the account's plans page: name and summary on one side, the price on the other.
function SubscriptionCard({
  name,
  summary,
  price,
  fullPrice,
  period,
  offer,
  priceNote,
  current,
  dark = false,
  tag,
  selection,
}: SubscriptionCardProps) {
  const interactive = Boolean(selection && !selection.disabled);
  const select = () => {
    if (interactive) selection?.onSelect();
  };
  const notes = [offer, priceNote, current?.detail].filter((note): note is string => Boolean(note));

  const body = (
    <>
      {tag && (
        <span
          className={styles.tag}
          aria-hidden
        >
          {tag}
        </span>
      )}
      <div className={styles.main}>
        <div className={styles.text}>
          <div className={styles.head}>
            <h3 className={styles.name}>{name}</h3>
            {current?.label && <span className={styles.badge}>{current.label}</span>}
          </div>
          <p className={styles.summary}>{summary}</p>
        </div>
        <p className={styles.price}>
          <span className={styles.amount}>
            {fullPrice && (
              <s
                className={styles.fullPrice}
                aria-hidden
              >
                {fullPrice}
              </s>
            )}
            {price}
          </span>
          <span className={styles.per}>{period}</span>
        </p>
      </div>
      {notes.map((note) => (
        <p
          key={note}
          className={styles.note}
        >
          {note}
        </p>
      ))}
    </>
  );

  const className = clsx(styles.card, dark && styles.dark, current && styles.current);
  if (!selection) {
    return <article className={className}>{body}</article>;
  }

  return (
    <div
      className={clsx(
        className,
        interactive && styles.selectable,
        selection.selected && styles.selected,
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
