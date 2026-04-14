import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { API, debounce } from '../api';
import MovieCard from './MovieCard';
import './SearchOverlay.css';

export default function SearchOverlay({ onClose, onOpen, onSave, onHistory, watchlist }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle');
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const debouncedSearch = useCallback(
    debounce(async (q) => {
      if (!q.trim()) { setResults([]); setStatus('idle'); return; }
      setStatus('searching');
      if (abortRef.current) abortRef.current.abort();
      try {
        const res = await API.search(q);
        setResults(res);
        setStatus('done');
      } catch { setStatus('done'); }
    }, 400),
    []
  );

  const handleChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    debouncedSearch(v);
  };

  const savedIds = useMemo(() => new Set(watchlist.map(w => w.id)), [watchlist]);

  return (
    <div className="search-overlay">
      <div className="search-wrapper">
        <button onClick={onClose} style={{ position:'absolute', top:24, right:40, background:'none', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:24 }}>✕</button>
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            ref={inputRef}
            className="search-input"
            placeholder="Search by title, IMDb ID, or year…"
            value={query}
            onChange={handleChange}
          />
          {query && <button className="search-clear" onClick={() => { setQuery(''); setResults([]); setStatus('idle'); }}>✕</button>}
        </div>

        {status === 'searching' && <div className="search-status">Searching…</div>}
        {status === 'done' && <div className="search-status">{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</div>}

        {results.length > 0 ? (
          <div className="search-results-grid">
            {results.map((item, i) => (
              <MovieCard key={item.id} item={item} delay={i * 30}
                onOpen={it => { onOpen(it); }}
                onSave={onSave} onHistory={onHistory}
                isSaved={savedIds.has(item.id)} />
            ))}
          </div>
        ) : (
          <div className="search-hint">
            {!query ? (
              <>Search across <strong>10,000+</strong> titles<br/>
              Try <strong>Breaking Bad</strong>, <strong>tt0903747</strong>, or <strong>2019</strong></>
            ) : status === 'done' ? (
              <>No results found for "{query}"<br/>Try a different term</>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
