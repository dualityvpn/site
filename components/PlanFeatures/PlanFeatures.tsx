import styles from './PlanFeatures.module.scss';

function Check() {
  return (
    <svg
      className={styles.check}
      viewBox="0 0 20 20"
      width="20"
      height="20"
      aria-hidden
      focusable="false"
    >
      <circle
        cx="10"
        cy="10"
        r="10"
      />
      <path
        d="M5.8 10.4l2.7 2.7 5.7-6"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// What a plan gives, one checked line each: the plan card and the Mini App plan picker.
export default function PlanFeatures({ features }: { features: string[] }) {
  return (
    <ul className={styles.features}>
      {features.map((feature) => (
        <li
          key={feature}
          className={styles.feature}
        >
          <Check />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}
