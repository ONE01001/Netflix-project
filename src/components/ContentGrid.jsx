import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { API, PAGE_SIZE } from '../api';
import MovieCard from './MovieCard';
import SkeletonCard from './SkeletonCard';
import './ContentGrid.css';

export default function ContentGrid({ filter, onOpen, onSave, onHistory, watchlist }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalLoaded, setTotalLoaded] = useState(0);
  const loadMoreRef = useRef(null);
  const savedIds = useMemo(() => new Set(watchlist.map(w => w.id)), [watchlist]);

  useEffect(() => {
    setItems([]); setPage(1); setHasMore(true); setTotalLoaded(0);
  }, [filter]);

  const loadPage = useCallback(async (pg, currentItems) => {
    if (loading) return;
    setLoading(true);
    try {
      const type = filter === 'tvshows' ? 'tvSeries' : filter === 'movies' ? 'movie' : filter === 'games' ? 'videoGame' : 'all';
      let raw = await API.fetchPage(pg, type);
      const originalLength = raw.length;
      if (filter === 'tvshows') raw = raw.filter(i => i.type !== 'movie' && i.type !== 'videoGame');
      else if (filter === 'movies') raw = raw.filter(i => i.type === 'movie');
      else if (filter === 'games') raw = raw.filter(i => i.type === 'videoGame');
      const next = [...currentItems, ...raw];
      setItems(next);
      setTotalLoaded(prev => prev + raw.length);
      setPage(pg + 1);
      setHasMore(originalLength >= PAGE_SIZE && next.length < 10000);
    } catch { setHasMore(false); }
    finally { setLoading(false); }
  }, [filter, loading]);

  useEffect(() => {
    loadPage(1, []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  useEffect(() => {
    if (!loadMoreRef.current) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && hasMore && !loading) {
        loadPage(page, items);
      }
    }, { rootMargin: '400px' });
    obs.observe(loadMoreRef.current);
    return () => obs.disconnect();
  }, [hasMore, loading, page, items, loadPage]);

  const filteredLabel = { home: 'All Titles', tvshows: 'TV Shows', movies: 'Movies', games: 'Video Games' }[filter] || 'All Titles';

  return (
    <div className="content-section">
      <div className="section-header">
        <div className="section-title">{filteredLabel} <span>·</span></div>
        <div className="section-count">{totalLoaded.toLocaleString()} loaded of 10,000+</div>
      </div>

      {items.length === 0 && loading ? (
        <div className="content-grid">
          {Array.from({ length: 20 }, (_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="content-grid">
          {items.map((item, i) => (
            <MovieCard
              key={`${item.id}_${i}`}
              item={item}
              delay={(i % PAGE_SIZE) * 15}
              onOpen={onOpen}
              onSave={onSave}
              onHistory={onHistory}
              isSaved={savedIds.has(item.id)}
            />
          ))}
          {loading && Array.from({ length: 10 }, (_, i) => <SkeletonCard key={`sk_${i}`} />)}
        </div>
      )}

      <div ref={loadMoreRef} className="load-trigger" />

      {loading && (
        <div className="loading-spinner">
          <div className="spinner" />
          Loading more titles…
        </div>
      )}
      {!hasMore && items.length > 0 && (
        <div style={{ textAlign:'center', padding:'32px', color:'var(--text3)', fontSize:13 }}>
          — {items.length.toLocaleString()} titles loaded —
        </div>
      )}
    </div>
  );
}
