import clsx from 'clsx';
import styles from './BurgerButton.module.scss';

type Props = {
  open?: boolean;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
};

export default function BurgerButton({ open = false, onClick, className, ariaLabel = 'Menu' }: Props) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-expanded={open}
      onClick={onClick}
      className={clsx(styles.button, open && styles.open, className)}
    >
      <span className={styles.line} />
    </button>
  );
}
