import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { loadProgress, saveProgress } from "../utils/progress.js";

const LANGUAGE_LABELS = {
  fr: "French",
  it: "Italian",
};

const loadJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.json();
};

const getLanguageLabel = (code) =>
  LANGUAGE_LABELS[code] ?? code?.toUpperCase?.() ?? "Language";

export default function Learn() {
  const [manifest, setManifest] = useState([]);
  const [status, setStatus] = useState("loading");
  const [progress, setProgress] = useState(() => loadProgress());
  const location = useLocation();

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        setStatus("loading");
        const data = await loadJson("/data/processed/manifest.json");
        if (!active) return;
        setManifest(data?.bundles ?? []);
        setStatus("ready");
      } catch (error) {
        console.error(error);
        if (!active) return;
        setManifest([]);
        setStatus("error");
      }
    };

    init();
    return () => {
      active = false;
    };
  }, []);

  const languages = useMemo(() => {
    const codes = Array.from(new Set(manifest.map((entry) => entry.language)));
    if (codes.length > 0) return codes;
    return Object.keys(LANGUAGE_LABELS);
  }, [manifest]);

  return (
    <div className="page learn-layout">
      <section className="card learn-overview">
        <div>
          <p className="eyebrow">Learning Workspace</p>
          <h1>Choose a track, then run sessions.</h1>
          <p className="lead">
            The app is now nested by route: language selection lives at <code>/learn</code>, and
            each language workspace lives at <code>/learn/:language/:level</code>.
          </p>
        </div>
        <div className="learn-overview-actions">
          <Link className={`pill ${location.pathname === "/learn" ? "active" : ""}`} to="/learn">
            All languages
          </Link>
          {languages.map((code) => (
            <Link
              key={code}
              className={`pill ${location.pathname.startsWith(`/learn/${code}`) ? "active" : ""}`}
              to={`/learn/${code}`}
            >
              {getLanguageLabel(code)}
            </Link>
          ))}
        </div>
        <p className="muted">Progress is stored locally in this browser.</p>
      </section>

      <Outlet
        context={{
          manifest,
          status,
          languages,
          progress,
          setProgress,
          getLanguageLabel,
        }}
      />
    </div>
  );
}
