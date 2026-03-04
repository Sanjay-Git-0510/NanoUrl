import { useState, useEffect, useRef } from 'react';
import { Copy, Check, Trash2, Edit2, X, Save, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { urlApi } from '../utils/api';
import toast from 'react-hot-toast';
import styles from './UrlTableRow.module.css';

export default function UrlTableRow({ url, onDelete, onUpdate }) {
  const [copied, setCopied]   = useState(false);
  const [editing, setEditing] = useState(false);
  const [editUrl, setEditUrl] = useState(url.originalUrl);
  const [saving, setSaving]   = useState(false);
  const [flash, setFlash]     = useState(false);
  const prevClicks = useRef(url.clicks);

  // Flash the click cell whenever clicks increase
  useEffect(() => {
    if (url.clicks > prevClicks.current) {
      setFlash(true);
      setTimeout(() => setFlash(false), 800);
    }
    prevClicks.current = url.clicks;
  }, [url.clicks]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url.shortUrl);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this link?')) return;
    try {
      await urlApi.delete(url._id);
      onDelete(url._id);
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await urlApi.update(url._id, { originalUrl: editUrl });
      onUpdate(res.data.data);
      setEditing(false);
      toast.success('Updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  return (
    <tr className={styles.row}>

      {/* Original URL */}
      <td className={styles.cell}>
        {editing ? (
          <input
            value={editUrl}
            onChange={e => setEditUrl(e.target.value)}
            className={styles.editInput}
            autoFocus
          />
        ) : (
          <span className={styles.origUrl}>{url.originalUrl}</span>
        )}
      </td>

      {/* Short URL */}
      <td className={styles.cell}>
        <a href={url.shortUrl} target="_blank" rel="noopener noreferrer" className={styles.shortUrl}>
          {url.shortUrl}
        </a>
      </td>

      {/* Clicks — flashes green when count updates */}
      <td className={`${styles.cell} ${styles.center}`}>
        <span className={`${styles.clicks} ${flash ? styles.flash : ''}`}>
          {url.clicks.toLocaleString()}
        </span>
      </td>

      {/* Created date */}
      <td className={`${styles.cell} ${styles.date}`}>
        {format(new Date(url.createdAt), 'MMM d, yyyy')}
      </td>

      {/* Actions */}
      <td className={styles.cell}>
        <div className={styles.actions}>
          {editing ? (
            <>
              <button onClick={handleSave} disabled={saving} className={`${styles.btn} ${styles.green}`}>
                <Save size={13} />
              </button>
              <button onClick={() => setEditing(false)} className={styles.btn}>
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              <button onClick={handleCopy} className={`${styles.btn} ${copied ? styles.green : ''}`}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
              </button>
              <button onClick={() => setEditing(true)} className={styles.btn}>
                <Edit2 size={13} />
              </button>
              <a href={url.originalUrl} target="_blank" rel="noopener noreferrer" className={styles.btn}>
                <ExternalLink size={13} />
              </a>
              <button onClick={handleDelete} className={`${styles.btn} ${styles.red}`}>
                <Trash2 size={13} />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}