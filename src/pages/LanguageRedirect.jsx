import { useEffect, useMemo } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";

const normalizeLanguage = (value = "") => value.toLowerCase().trim();
const normalizeLevel = (value = "") => value.toUpperCase().trim();

export default function LanguageRedirect() {
  const { language: languageParam } = useParams();
  const navigate = useNavigate();
  const { manifest, status } = useOutletContext();

  const language = normalizeLanguage(languageParam);

  const levels = useMemo(() => {
    return Array.from(
      new Set(
        manifest
          .filter((entry) => entry.language === language)
          .map((entry) => normalizeLevel(entry.level))
      )
    ).sort();
  }, [manifest, language]);

  useEffect(() => {
    if (status !== "ready") return;
    if (levels.length === 0) return;
    navigate(`/learn/${language}/${levels[0]}/lessons`, { replace: true });
  }, [status, levels, navigate, language]);

  if (status === "loading") {
    return (
      <section className="card">
        <p className="muted">Loading language routes...</p>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="card">
        <p className="muted">Manifest failed to load. Check <code>public/data/processed</code>.</p>
      </section>
    );
  }

  if (levels.length === 0) {
    return (
      <section className="card">
        <h2>Language not found</h2>
        <p className="muted">No level metadata exists for this language route.</p>
        <Link className="pill" to="/learn">
          Back to languages
        </Link>
      </section>
    );
  }

  return (
    <section className="card">
      <p className="muted">Redirecting to the default level...</p>
    </section>
  );
}
