import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, RefreshCw, Link2, MousePointerClick } from 'lucide-react';
import { urlApi } from '../utils/api';
import UrlTableRow from '../components/UrlTableRow';
import styles from './DashboardPage.module.css';

const POLL_INTERVAL = 5000; // poll every 5 seconds

export default function DashboardPage() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [totalClicks, setTotalClicks] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);
  const pollRef = useRef(null);

  // Full fetch — loads all url data
  const fetchUrls = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const res = await urlApi.getAll({ page, limit: 15, search });
      setUrls(res.data.data);
      setPagination(res.data.pagination);
      // sum clicks from fetched data
      const sum = res.data.data.reduce((acc, u) => acc + (u.clicks || 0), 0);
      setTotalClicks(sum);
      setLastUpdated(new Date());
    } catch { /* ignore */ }
    finally { if (showLoader) setLoading(false); }
  }, [page, search]);

  // Lightweight poll — only fetches _id + clicks, updates rows silently
  const pollClicks = useCallback(async () => {
    try {
      const res = await urlApi.getClicks();
      const clickMap = {};
      res.data.data.forEach(item => { clickMap[item._id] = item.clicks; });

      setUrls(prev => {
        let changed = false;
        const updated = prev.map(u => {
          const fresh = clickMap[u._id];
          if (fresh !== undefined && fresh !== u.clicks) {
            changed = true;
            return { ...u, clicks: fresh };
          }
          return u;
        });
        return changed ? updated : prev;
      });

      // Update total clicks
      const total = res.data.data.reduce((acc, u) => acc + (u.clicks || 0), 0);
      setTotalClicks(total);
      setLastUpdated(new Date());
    } catch { /* ignore silently */ }
  }, []);

  // Initial load
  useEffect(() => { fetchUrls(); }, [fetchUrls]);

  // Start polling after initial load
  useEffect(() => {
    pollRef.current = setInterval(pollClicks, POLL_INTERVAL);
    return () => clearInterval(pollRef.current);
  }, [pollClicks]);

  // Debounce search reset
  useEffect(() => {
    const t = setTimeout(() => setPage(1), 300);
    return () => clearTimeout(t);
  }, [search]);

  const handleDelete = (id) => setUrls(p => p.filter(u => u._id !== id));
  const handleUpdate = (updated) => setUrls(p => p.map(u => u._id === updated._id ? { ...u, ...updated } : u));

  const fmt = (d) => d ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';

  return (
    <div className={styles.page}>

      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.sub}>Click counts update every 5 seconds automatically</p>
        </div>
        <div className={styles.liveBox}>
          <span className={styles.liveDot} />
          Live · {lastUpdated ? `Updated ${fmt(lastUpdated)}` : 'Waiting...'}
        </div>
      </div>

      {/* Total clicks summary */}
      <div className={styles.statCard}>
        <MousePointerClick size={20} className={styles.statIcon} />
        <div>
          <div className={styles.statVal}>{totalClicks.toLocaleString()}</div>
          <div className={styles.statLabel}>Total Clicks Across All Links</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search links..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <button onClick={() => fetchUrls(true)} className={styles.refreshBtn} disabled={loading}>
          <RefreshCw size={13} className={loading ? styles.spin : ''} />
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className={styles.tableWrap}>
        {loading ? (
          <div className={styles.state}><div className={styles.spinner} /></div>
        ) : urls.length === 0 ? (
          <div className={styles.state}>
            <Link2 size={36} strokeWidth={1} color="var(--text-dim)" />
            <p>{search ? 'No results found' : 'No links yet — create one on the Home page!'}</p>
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr className={styles.thead}>
                <th className={styles.th}>Original URL</th>
                <th className={styles.th}>Short URL</th>
                <th className={styles.th}>Clicks</th>
                <th className={styles.th}>Created</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {urls.map(url => (
                <UrlTableRow
                  key={url._id}
                  url={url}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className={styles.pages}>
          <span className={styles.pageInfo}>{pagination.total} links · Page {page} of {pagination.pages}</span>
          <div className={styles.pageBtns}>
            <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className={styles.pageBtn}>Prev</button>
            <button onClick={() => setPage(p => p + 1)} disabled={page === pagination.pages} className={styles.pageBtn}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}