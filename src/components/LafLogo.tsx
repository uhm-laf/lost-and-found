
import Link from 'next/link';
import styles from './LafLogo.module.css';

type LafLogoProps = {
  size?: 'small' | 'medium' | 'large';
  showSubtitle?: boolean;
  variant?: 'light' | 'dark';
  linked?: boolean;
};

// reusable laf logo for the entire website
export default function LafLogo({
  size = 'medium',
  showSubtitle = false,
  variant = 'dark',
  linked = true,
}: LafLogoProps) {
  const logo = (
    <div className={`${styles.logo} ${styles[size]} ${styles[variant]}`}>
      <span className={styles.wordmark}>
        laf<span className={styles.period}>.</span>
      </span>

      {showSubtitle && (
        <span className={styles.subtitle}>
          UH MĀNOA LOST & FOUND
        </span>
      )}
    </div>
  );

  // links to the homepage unless used as decoration
  if (linked) {
    return (
      <Link
        href="/"
        className={styles.logoLink}
        aria-label="LaF homepage"
      >
        {logo}
      </Link>
    );
  }

  return logo;
}
