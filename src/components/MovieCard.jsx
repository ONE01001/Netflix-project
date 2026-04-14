import LazyImage from './LazyImage';
import './MovieCard.css';

export default function MovieCard({ item, onOpen, onSave, onHistory, isSaved, delay = 0 }) {
  const typeLabel = item.type === 'movie' ? 'FILM' :
                    item.type === 'videoGame' ? 'GAME' : 'SERIES';

  return (
    <div className="movie-card" style={{ animationDelay: `${delay}ms` }}
      onClick={() => onOpen(item)}>
      <div className="card-poster">
        <LazyImage src={item.image} alt={item.title} />
        <div className="card-type-badge">{typeLabel}</div>
        {isSaved && <div className="card-saved-badge">🔖</div>}
        <div className="card-overlay">
          <div className="card-overlay-actions">
            <button className="card-action-btn watch" onClick={e => { e.stopPropagation(); onHistory(item); onOpen(item); }}>
              ▶ Watch
            </button>
            <button className="card-action-btn save" onClick={e => { e.stopPropagation(); onSave(item); }}>
              {isSaved ? '✓' : '+'} List
            </button>
          </div>
        </div>
      </div>
      <div className="card-info">
        <div className="card-title">{item.title}</div>
        <div className="card-meta">
          <span className="card-year">{item.year || '—'}</span>
          {item.rating && <span className="card-rating">★ {item.rating}</span>}
        </div>
      </div>
    </div>
  );
}
