import { Link, useOutletContext } from "react-router-dom";
import { useMemo } from "react";

export default function LearnHome() {
  const { manifest, status, languages, getLanguageLabel } = useOutletContext();

  const levelCountByLanguage = useMemo(() => {
    const map = new Map();
    languages.forEach((code) => {
      const count = new Set(
        manifest.filter((entry) => entry.language === code).map((entry) => entry.level)
      ).size;
      map.set(code, count);
    });
    return map;
  }, [manifest, languages]);

  return (
    <section className="card learn-home">
      <div className="card-header">
        <div>
          <h2>Language tracks</h2>
          <p className="muted">Open a language to start lessons and review.</p>
        </div>
      </div>

      <div className="language-entry-grid">
        {languages.map((code) => (
          <Link key={code} className="language-entry-card" to={`/learn/${code}`}>
            <p className="eyebrow">Language</p>
            <h2>{getLanguageLabel(code)}</h2>
            <p className="muted">
              {levelCountByLanguage.get(code) || 0} level{levelCountByLanguage.get(code) === 1 ? "" : "s"}
              {" "}
              available
            </p>
          </Link>
        ))}
      </div>

      {status === "loading" && <p className="muted">Loading manifest...</p>}
      {status === "error" && (
        <p className="muted">Could not load <code>public/data/processed/manifest.json</code>.</p>
      )}
    </section>
  );
}
