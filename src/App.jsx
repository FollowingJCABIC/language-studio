import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Learn from "./pages/Learn.jsx";
import LearnHome from "./pages/LearnHome.jsx";
import LanguageRedirect from "./pages/LanguageRedirect.jsx";
import LanguageWorkspace from "./pages/LanguageWorkspace.jsx";
import LessonsPage from "./pages/LessonsPage.jsx";
import ReviewPage from "./pages/ReviewPage.jsx";
import ProgressPage from "./pages/ProgressPage.jsx";

const NavLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = to === "/" ? location.pathname === to : location.pathname.startsWith(to);
  return (
    <Link className={isActive ? "active" : ""} to={to}>
      {children}
    </Link>
  );
};

const AppShell = () => (
  <div className="app">
    <div className="glow glow-one" />
    <div className="glow glow-two" />
    <div className="site-nav">
      <div className="brand">
        <span className="brand-mark">LS</span>
        <div>
          <p className="eyebrow">Language Studio</p>
          <p className="brand-sub">French + Italian learning journeys</p>
        </div>
      </div>
      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/learn">Learn</NavLink>
      </nav>
    </div>
    <main className="app-grid">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/learn" element={<Learn />}>
          <Route index element={<LearnHome />} />
          <Route path=":language" element={<LanguageRedirect />} />
          <Route path=":language/:level" element={<LanguageWorkspace />}>
            <Route index element={<Navigate to="lessons" replace />} />
            <Route path="lessons" element={<LessonsPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="progress" element={<ProgressPage />} />
          </Route>
        </Route>
      </Routes>
    </main>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
