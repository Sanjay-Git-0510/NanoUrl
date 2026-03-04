import { useState } from 'react';
import { Copy, Check, X, Trash2 } from 'lucide-react';
import { urlApi } from '../utils/api';
import toast from 'react-hot-toast';
import styles from './ResultCard.module.css';

export default function ResultCard({ data, onClose }) {
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(data.shortUrl);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this short link?')) return;
    setDeleting(true);
    try {
      await urlApi.delete(data._id);
      toast.success('Link deleted');
      onClose();
    } catch {
      toast.error('Failed to delete');
      setDeleting(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.badge}><Check size={12} /> Short URL Ready</span>
        <button onClick={onClose} className={styles.close}><X size={15} /></button>
      </div>

      <a
        href={data.shortUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.shortUrlLink}
      >
        🔗 {data.shortUrl}
      </a>

      <div className={styles.actions}>
        <button onClick={handleCopy} className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}>
          {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Link</>}
        </button>
        <button onClick={handleDelete} disabled={deleting} className={styles.deleteBtn}>
          <Trash2 size={14} />
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>

      <div className={styles.dest}>
        <span className={styles.destLabel}>Redirects to:</span>
        <span className={styles.destUrl}>{data.originalUrl}</span>
      </div>
    </div>
  );
}