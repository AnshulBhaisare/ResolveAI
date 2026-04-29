import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const THEME_ICONS = { dark: '🌙', light: '☀️', system: '💻' };
const THEME_LABELS = { dark: 'Dark', light: 'Light', system: 'System' };

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { mode, cycleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="navbar__logo">ResolveAI</Link>
      <ul className="navbar__links">
        {!user && (
          <>
            <li><a href="#features">Features</a></li>
            <li>
              <button className="theme-toggle" onClick={cycleTheme} title={`Theme: ${THEME_LABELS[mode]}`}>
                {THEME_ICONS[mode]} <span className="theme-toggle__label">{THEME_LABELS[mode]}</span>
              </button>
            </li>
            <li><Link to="/login" className="btn btn--outline btn--sm">Sign In</Link></li>
            <li><Link to="/signup/company" className="btn btn--primary btn--sm">Get Started</Link></li>
          </>
        )}
        {user && user.type === 'company' && (
          <>
            <li><Link to="/company/dashboard">Dashboard</Link></li>
            <li><Link to="/company/tickets">Tickets</Link></li>
            <li><Link to="/company/teams">Teams</Link></li>
            <li>
              <button className="theme-toggle" onClick={cycleTheme} title={`Theme: ${THEME_LABELS[mode]}`}>
                {THEME_ICONS[mode]}
              </button>
            </li>
            <li>
              <button className="btn btn--outline btn--sm" onClick={logout}>Logout</button>
            </li>
          </>
        )}
        {user && user.type === 'team_member' && (
          <>
            <li><Link to="/team/dashboard">Dashboard</Link></li>
            <li><Link to="/team/tickets">Tickets</Link></li>
            <li>
              <button className="theme-toggle" onClick={cycleTheme} title={`Theme: ${THEME_LABELS[mode]}`}>
                {THEME_ICONS[mode]}
              </button>
            </li>
            <li>
              <button className="btn btn--outline btn--sm" onClick={logout}>Logout</button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
