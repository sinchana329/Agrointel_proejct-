import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const links = [
  { to: "/", labelKey: "nav.home" },
  { to: "/disease", labelKey: "nav.disease" },
  { to: "/weather", labelKey: "nav.weather" },
  { to: "/analytics", labelKey: "nav.analytics" },
  { to: "/recommendations", labelKey: "nav.recommendations" },
  { to: "/history", labelKey: "nav.history" },
  { to: "/chatbot", labelKey: "nav.chatbot" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h1>{t("app.title")}</h1>
        <p className="tagline">Crop Disease & Weather AI</p>

        {/* Language Selection */}
        <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1.5rem" }}>
          <button
            onClick={() => setLang("en")}
            className={`btn ${lang === "en" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1, padding: "0.25rem 0.5rem", fontSize: "0.8rem", height: "30px" }}
          >
            English
          </button>
          <button
            onClick={() => setLang("kn")}
            className={`btn ${lang === "kn" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1, padding: "0.25rem 0.5rem", fontSize: "0.8rem", height: "30px" }}
          >
            ಕನ್ನಡ
          </button>
        </div>

        <nav>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {t(l.labelKey)}
            </NavLink>
          ))}
        </nav>
        <div style={{ marginTop: "2rem", fontSize: "0.85rem", opacity: 0.9 }}>
          <p>{user?.full_name}</p>
          <p style={{ opacity: 0.7 }}>{user?.email}</p>
          <button className="btn btn-secondary" style={{ marginTop: "0.75rem", width: "100%" }} onClick={handleLogout}>
            {t("nav.logout")}
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
