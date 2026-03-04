import { useEffect, useState } from 'react';
import { Link2, MousePointerClick } from 'lucide-react';
import { urlApi } from '../utils/api';
import styles from './StatsBar.module.css';

export default function StatsBar() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    urlApi.getStats().then(r => setStats(r.data.data)).catch(() => {});
  }, []);

  const items = [
    { icon: Link2,            label: 'Links Created', value: stats?.totalUrls   ?? '—' },
    { icon: MousePointerClick, label: 'Total Clicks',  value: stats?.totalClicks ?? '—' },
  ];

  return (
    <div className={styles.bar}>
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className={styles.stat}>
          <Icon size={15} className={styles.icon} />
          <span className={styles.value}>{typeof value === 'number' ? value.toLocaleString() : value}</span>
          <span className={styles.label}>{label}</span>
        </div>
      ))}
    </div>
  );
}