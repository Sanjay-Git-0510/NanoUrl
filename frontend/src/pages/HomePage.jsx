import UrlForm from '../components/UrlForm';
import StatsBar from '../components/StatsBar';
import styles from './HomePage.module.css';

export default function HomePage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.eyebrow}>

        </div>

        <h1 className={styles.heading}>
          Shrink links.<br />
          <span className={styles.accent}>Grow reach.</span>
        </h1>

        <p className={styles.subheading}>
          Paste any long URL and get a short link that redirects instantly.
        </p>

        <div className={styles.formWrap}>
          <UrlForm />
        </div>

        <div className={styles.statsWrap}>
          <StatsBar />
        </div>
      </section>
    </div>
  );
}