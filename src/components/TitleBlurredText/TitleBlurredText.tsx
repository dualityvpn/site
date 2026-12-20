import clsx from 'clsx';
import styles from './TitleBlurredText.module.scss';

type Props = {
  text: string;
  /** First index (0-based) that starts blurring (inclusive). e.g. 5 for “duali[t]y.vpn” */
  startIndex: number;
  /** Max blur at the very end (px) */
  maxBlur?: number;
  /** Easing of blur growth */
  easing?: 'linear' | 'quad' | 'cubic';
  className?: string;
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  isHeading?: boolean;
};

export default function TitleBlurredText({
  text,
  startIndex,
  maxBlur = 28,
  easing = 'quad',
  className,
  size = 'large',
  isHeading = true,
}: Props) {
  const chars = Array.from(text);
  const last = chars.length - 1;
  const trailLen = Math.max(0, last - startIndex);

  const ease = (t: number) => (easing === 'cubic' ? t * t * t : easing === 'quad' ? t * t : t);

  return (
    <>
      {isHeading ? (
        <h1 className={clsx(styles.header, className)}>
          <span className={styles.wrap} dir="ltr">
            {chars.map((ch, i) => {
              const k = Math.max(0, i - startIndex); // 0 before/at startIndex
              const t = trailLen ? k / trailLen : 0; // 0..1 along the tail
              const blur = i <= startIndex ? 0 : ease(t) * maxBlur;
              return (
                <span
                  key={`${ch}-${i}`}
                  className={clsx(styles.ch, styles[size])}
                  style={{ ['--b' as never]: `${blur}px` }}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              );
            })}
          </span>
        </h1>
      ) : (
        <p className={clsx(styles.header, className)}>
          <span className={styles.wrap} dir="ltr">
            {chars.map((ch, i) => {
              const k = Math.max(0, i - startIndex); // 0 before/at startIndex
              const t = trailLen ? k / trailLen : 0; // 0..1 along the tail
              const blur = i <= startIndex ? 0 : ease(t) * maxBlur;
              return (
                <span
                  key={`${ch}-${i}`}
                  className={clsx(styles.ch, styles[size])}
                  style={{ ['--b' as never]: `${blur}px` }}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              );
            })}
          </span>
        </p>
      )}
    </>
  );
}
