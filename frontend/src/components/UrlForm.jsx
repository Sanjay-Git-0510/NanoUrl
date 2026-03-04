import { useState } from 'react';
import { Link2, Zap } from 'lucide-react';
import { urlApi } from '../utils/api';
import toast from 'react-hot-toast';
import ResultCard from './ResultCard';
import styles from './UrlForm.module.css';

export default function UrlForm() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return toast.error('Please enter a URL');

    setLoading(true);
    try {
      const res = await urlApi.create({ originalUrl: trimmed });
      setResult(res.data.data);
      setUrl('');
      toast.success('Short URL created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to shorten URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.form}>
        <div className={styles.row}>
          <div className={styles.inputIcon}>
            <Link2 size={18} />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
            placeholder="Paste your long URL here..."
            className={styles.input}
            autoFocus
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className={styles.btn}
          >
            {loading
              ? <span className={styles.spinner} />
              : <><Zap size={16} /> Shorten</>
            }
          </button>
        </div>
      </div>

      {result && <ResultCard data={result} onClose={() => setResult(null)} />}
    </div>
  );
}