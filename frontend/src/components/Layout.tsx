import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import "./Layout.css";

export default function Layout() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-icon">🌾</span>
          <span>
            {t('app.title')}
            <small>Bangalore · Earth-smart farming</small>
          </span>
        </Link>
        <nav className="nav">
          <NavLink to="/">{t('nav.dashboard')}</NavLink>
          <NavLink to="/scan">{t('nav.disease')}</NavLink>
          <NavLink to="/crops">Crops</NavLink>
          <NavLink to="/weather">Weather</NavLink>
        </nav>
        <div className="user-area">
          <button 
            type="button" 
            className="btn lang-toggle" 
            onClick={() => setLang(lang === 'en' ? 'kn' : 'en')}
            style={{ marginRight: '1rem', background: 'transparent', border: '1px solid #ccc', borderRadius: '4px', padding: '0.2rem 0.5rem', cursor: 'pointer' }}
          >
            {lang === 'en' ? 'ಕನ್ನಡ' : 'English'}
          </button>
          <span className="user-name">{user?.name}</span>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            {t('nav.logout')}
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
