import './HeroSection.css';

export default function HeroSection({ item, onOpen, onSave, isSaved }) {
  if (!item) {
    return (
      <div className="hero">
        <div className="hero-bg" />
        <div className="hero-content">
          <div className="skeleton-line" style={{ width:100, height:20, marginBottom:12, background:'var(--bg3)', borderRadius:10 }} />
          <div className="skeleton-line" style={{ width:340, height:46, marginBottom:12, background:'var(--bg3)', borderRadius:10 }} />
          <div className="skeleton-line" style={{ width:480, height:14, marginBottom:6, background:'var(--bg3)', borderRadius:6 }} />
          <div className="skeleton-line" style={{ width:360, height:14, background:'var(--bg3)', borderRadius:6 }} />
        </div>
      </div>
    );
  }
  return (
    <div className="hero">
      <div className="hero-bg">
        {item.image && <div className="hero-bg-img" style={{ backgroundImage:`url(${item.image})` }} />}
        <div className="hero-gradient" />
      </div>
      <div className="hero-content">
        <div className="hero-badge">🔥 TODAY'S TOP PICK</div>
        <div className="hero-title">{item.title}</div>
        <div className="hero-meta">
          {item.rating && <span className="hero-rating">★ {item.rating}</span>}
          {item.year && <span className="hero-year">{item.year}</span>}
          {(item.genres || []).map(g => <span key={g} className="hero-genre">{g}</span>)}
        </div>
        <p className="hero-desc">{item.summary}</p>
        <div className="hero-actions">
          <button className="hero-btn primary" onClick={() => onOpen(item)}>▶ View Details</button>
          <button className="hero-btn secondary" onClick={() => onSave(item)}>
            {isSaved ? '✓ In List' : '+ My List'}
          </button>
        </div>
      </div>
    </div>
  );
}
