import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Home } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>

          <span>Nano<span className={styles.logoAccent}>Url</span></span>
        </Link>

        <div className={styles.links}>
          <Link
            to="/"
            className={`${styles.link} ${location.pathname === '/' ? styles.active : ''}`}
          >
            <Home size={15} />
            <span>Home</span>
          </Link>
          <Link
            to="/dashboard"
            className={`${styles.link} ${location.pathname === '/dashboard' ? styles.active : ''}`}
          >
            <LayoutDashboard size={15} />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}