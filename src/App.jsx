import { useState } from 'react';
import SignInScreen from './components/SignInScreen';
import MainApp from './components/MainApp';
import './index.css';

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('sv_session') || 'null'); } catch { return null; }
  });

  const handleAuth = (u) => {
    sessionStorage.setItem('sv_session', JSON.stringify(u));
    setUser(u);
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('sv_session');
    setUser(null);
  };

  if (!user) return <SignInScreen onAuth={handleAuth} />;
  return <MainApp user={user} onSignOut={handleSignOut} />;
}
