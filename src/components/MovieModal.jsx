import { useEffect } from 'react';
import './MovieModal.css';

export default function MovieModal({ item, onClose, onSave, onHistory, isSaved, isInHistory }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-hero">
          {item.image
            ? <img className="modal-hero-img" src={item.image} alt={item.title} />
            : <div style={{ width:'100%', height:'100%', background:'linear-gradient(135deg,#1a0030,#0a1628)' }} />
          }
          <div className="modal-hero-gradient" />
          <div className="modal-hero-content">
            <div className="modal-title">{item.title}</div>
            <div className="modal-meta">
              {item.rating && <span className="modal-rating">★ {item.rating}</span>}
              {item.year && <span className="modal-tag">{item.year}</span>}
              {item.runtime && <span className="modal-tag">{item.runtime}m</span>}
              {(item.genres || []).slice(0, 2).map(g => (
                <span key={g} className="modal-tag">{g}</span>
              ))}
              {item.status && <span className="modal-tag">{item.status}</span>}
            </div>
          </div>
        </div>
        <div className="modal-body">
          <p className="modal-desc">{item.summary}</p>
          <div className="modal-actions">
            <button className="modal-btn primary" onClick={() => onHistory(item)}>
              {isInHistory ? '✓ In History' : '▶ Mark as Watched'}
            </button>
            <button className={`modal-btn ${isSaved ? 'saved' : 'secondary'}`} onClick={() => onSave(item)}>
              {isSaved ? '🔖 Saved to Watchlist' : '+ Add to Watchlist'}
            </button>
            <button className="modal-btn secondary" onClick={onClose}>✕ Close</button>
          </div>
          <div className="modal-info-grid">
            <div className="modal-info-item">
              <div className="modal-info-label">Type</div>
              <div className="modal-info-value" style={{ textTransform:'capitalize' }}>{item.type || 'N/A'}</div>
            </div>
            <div className="modal-info-item">
              <div className="modal-info-label">Language</div>
              <div className="modal-info-value">{item.language || 'N/A'}</div>
            </div>
            <div className="modal-info-item">
              <div className="modal-info-label">Network</div>
              <div className="modal-info-value">{item.network || 'N/A'}</div>
            </div>
            <div className="modal-info-item">
              <div className="modal-info-label">IMDb ID</div>
              <div className="modal-info-value" style={{ fontFamily:'DM Mono', fontSize:'12px' }}>{item.imdbId || item.id}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
