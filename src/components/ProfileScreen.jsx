import { useState, useMemo } from 'react';
import { getInitials } from '../api';
import MovieCard from './MovieCard';
import './ProfileScreen.css';

export default function ProfileScreen({ user, watchlist, watchHistory, onSave, onSignOut, onOpen }) {
  const [tab, setTab] = useState('watchlist');
  const items = tab === 'watchlist' ? watchlist : watchHistory;

  return (
    <div className="profile-screen">
      <div className="profile-header">
        <div className="profile-avatar">{getInitials(user.name)}</div>
        <div>
          <div className="profile-name">{user.name}</div>
          <div className="profile-since">{user.isGuest ? 'Guest Session' : `Member since ${new Date().getFullYear()}`}</div>
          <div className="tag-row" style={{ marginTop:8, marginBottom:0 }}>
            <span className="tag">{watchlist.length} in watchlist</span>
            <span className="tag">{watchHistory.length} watched</span>
          </div>
        </div>
      </div>

      <div className="profile-tabs">
        {[['watchlist', '🔖 Watchlist'], ['history', '🕒 Watch History']].map(([id, label]) => (
          <button key={id} className={`profile-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="profile-empty">
          <div className="profile-empty-icon">{tab === 'watchlist' ? '🔖' : '🕒'}</div>
          <div className="profile-empty-text">
            {tab === 'watchlist' ? 'Your watchlist is empty. Browse and save titles.' : 'No watch history yet. Start watching!'}
          </div>
        </div>
      ) : (
        <div className="profile-grid">
          {items.map((item, i) => (
            <MovieCard key={`${item.id}_${i}`} item={item}
              onOpen={onOpen} onSave={onSave} onHistory={() => {}}
              isSaved={watchlist.some(w => w.id === item.id)}
              delay={i * 20} />
          ))}
        </div>
      )}

      <br />
      <button className="signout-btn" onClick={onSignOut}>⇠ Sign Out</button>
    </div>
  );
}
