import { useState, useEffect, useCallback, useMemo } from 'react';
import { getInitials, API } from '../api';
import ProfileScreen from './ProfileScreen';
import HeroSection from './HeroSection';
import ContentGrid from './ContentGrid';
import SearchOverlay from './SearchOverlay';
import MovieModal from './MovieModal';
import OnlineBanner from './OnlineBanner';
import './MainApp.css';

export default function MainApp({ user, onSignOut }) {
  const [activeNav, setActiveNav] = useState('home');
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [heroItem, setHeroItem] = useState(null);
  const [watchlist, setWatchlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sv_watchlist') || '[]'); } catch { return []; }
  });
  const [watchHistory, setWatchHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sv_history') || '[]'); } catch { return []; }
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showBanner, setShowBanner] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { localStorage.setItem('sv_watchlist', JSON.stringify(watchlist)); }, [watchlist]);
  useEffect(() => { localStorage.setItem('sv_history', JSON.stringify(watchHistory)); }, [watchHistory]);

  useEffect(() => {
    const onOnline = () => { setIsOnline(true); setShowBanner(true); window.location.reload(); };
    const onOffline = () => { setIsOnline(false); setShowBanner(true); };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const handler = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setShowSearch(true); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    API.fetchPage(1, 'all').then(items => {
      if (items?.length) setHeroItem(items[Math.floor(Math.random() * Math.min(10, items.length))]);
    });
  }, []);

  const handleSave = useCallback((item) => {
    setWatchlist(prev => {
      const exists = prev.some(w => w.id === item.id);
      return exists ? prev.filter(w => w.id !== item.id) : [item, ...prev];
    });
  }, []);

  const handleHistory = useCallback((item) => {
    setWatchHistory(prev => {
      const exists = prev.some(w => w.id === item.id);
      return exists ? prev : [item, ...prev].slice(0, 200);
    });
  }, []);

  const navTabs = [
    { id: 'home', label: 'Home' },
    { id: 'tvshows', label: 'TV Shows' },
    { id: 'movies', label: 'Movies' },
    { id: 'games', label: 'Video Games' },
  ];

  const savedIds = useMemo(() => new Set(watchlist.map(w => w.id)), [watchlist]);

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-logo" onClick={() => { setShowProfile(false); setActiveNav('home'); }}>STREAMVAULT</div>
        <div className="nav-links">
          {navTabs.map(({ id, label }) => (
            <button key={id}
              className={`nav-link ${activeNav === id && !showProfile ? 'active' : ''}`}
              onClick={() => { setActiveNav(id); setShowProfile(false); }}>
              {label}
            </button>
          ))}
        </div>
        <div className="nav-actions">
          {!isOnline && (
            <div style={{ background:'rgba(230,57,70,0.15)', border:'1px solid rgba(230,57,70,0.3)', borderRadius:6, padding:'4px 10px', fontSize:11, color:'var(--accent)', fontWeight:600 }}>
              OFFLINE
            </div>
          )}
          <button className={`nav-icon-btn ${showSearch ? 'active' : ''}`} onClick={() => setShowSearch(true)} title="Search (⌘K)">🔍</button>
          <button className="nav-icon-btn" onClick={() => setShowProfile(!showProfile)} title="Profile">
            {watchlist.length > 0 ? <span style={{ fontSize:11, fontWeight:700, color:'var(--accent)' }}>{watchlist.length}</span> : '🔖'}
          </button>
          <button className="avatar-btn" onClick={() => setShowProfile(!showProfile)} title={user.name}>
            {getInitials(user.name)}
          </button>
        </div>
      </nav>

      <div className="main-content screen-enter">
        {showProfile ? (
          <ProfileScreen
            user={user}
            watchlist={watchlist}
            watchHistory={watchHistory}
            onSave={handleSave}
            onSignOut={onSignOut}
            onOpen={setSelectedItem}
          />
        ) : (
          <>
            {activeNav === 'home' && (
              <HeroSection
                item={heroItem}
                onOpen={setSelectedItem}
                onSave={handleSave}
                isSaved={heroItem ? savedIds.has(heroItem.id) : false}
              />
            )}
            <ContentGrid
              key={activeNav}
              filter={activeNav}
              onOpen={setSelectedItem}
              onSave={handleSave}
              onHistory={handleHistory}
              watchlist={watchlist}
            />
          </>
        )}
      </div>

      {showSearch && (
        <SearchOverlay
          onClose={() => setShowSearch(false)}
          onOpen={(item) => { setSelectedItem(item); setShowSearch(false); }}
          onSave={handleSave}
          onHistory={handleHistory}
          watchlist={watchlist}
        />
      )}

      {selectedItem && (
        <MovieModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onSave={handleSave}
          onHistory={handleHistory}
          isSaved={savedIds.has(selectedItem.id)}
          isInHistory={watchHistory.some(w => w.id === selectedItem.id)}
        />
      )}

      {showBanner && <OnlineBanner isOnline={isOnline} key={String(isOnline)} />}
    </>
  );
}
