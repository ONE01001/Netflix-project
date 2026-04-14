import { useState, useEffect } from 'react';
import './OnlineBanner.css';

export default function OnlineBanner({ isOnline }) {
  const [visible, setVisible] = useState(true);
  
  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setVisible(false), isOnline ? 3000 : Infinity);
    return () => clearTimeout(t);
  }, [isOnline]);

  if (!visible) return null;
  return (
    <div className={`online-banner ${isOnline ? 'online' : 'offline'}`}>
      <div className={`status-dot ${isOnline ? 'green' : 'red'}`} />
      {isOnline ? '✓ Back online – content refreshed' : '⚠ You are offline. Showing cached content.'}
    </div>
  );
}
