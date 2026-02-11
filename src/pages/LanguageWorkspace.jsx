import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useOutletContext, useParams } from "react-router-dom";
import LessonRunner from "../components/LessonRunner.jsx";
import { buildLessonActivities } from "../utils/lesson.js";
import {
  flattenBundleItems,
  makeItemKey,
  summarizeProgress,
  updateItemProgress,
} from "../utils/progress.js";
import { canSpeak, speakText } from "../utils/pronunciation.js";

const ACTIVE_LANGUAGE_KEY = "language-studio-active-language";
const LEARNING_MODE_KEY = "language-studio-learning-mode";
const DEFAULT_FUNDAMENTALS_LEVEL = "A1";

const LEVEL_LABELS = {
  A1: "A1",
  A2: "A2",
  B1: "B1",
  B2: "B2",
  C1: "C1",
};

const loadJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.json();
};

const normalizeLanguage = (value = "") => value.toLowerCase().trim();
const normalizeLevel = (value = "") => value.toUpperCase().trim();

const getStoredLearningMode = () => {
  if (typeof window === "undefined") return "fundamentals";
  const raw = window.localStorage.getItem(LEARNING_MODE_KEY);
  return raw === "advanced" ? "advanced" : "fundamentals";
};

const tallyResponses = (responses) => {
  const byItem = new Map();
  responses.forEach((response) => {
    if (!response.itemId) return;
    const entry = byItem.get(response.itemId) ?? { attempts: 0, correct: 0 };
    entry.attempts += 1;
    if (response.correct) entry.correct += 1;
    byItem.set(response.itemId, entry);
  });
  return byItem;
};

const buildLessonList = (bundle) => {
  if (!bundle?.units?.length) return [];
  return bundle.units.flatMap((unit) =>
    unit.lessons.map((lesson) => ({
      ...lesson,
      unitId: unit.id,
      unitTitle: unit.title,
    }))
  );
};

export default function LanguageWorkspace() {
  const { language: languageParam, level: levelParam } = useParams();
  const navigate = useNavigate();
  const { manifest, status: manifestStatus, languages, progress, setProgress, getLanguageLabel } =
    useOutletContext();

  const language = normalizeLanguage(languageParam);
  const routeLevel = normalizeLevel(levelParam);
  const languageLabel = getLanguageLabel(language);

  const [bundle, setBundle] = useState(null);
  const [bundleStatus, setBundleStatus] = useState("idle");
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [session, setSession] = useState(null);
  const [learningMode, setLearningMode] = useState(() => getStoredLearningMode());

  const languageExists = languages.includes(language);
  const isFundamentalsMode = learningMode !== "advanced";

  const levels = useMemo(() => {
    if (!languageExists) return [];
    return Array.from(
      new Set(
        manifest
          .filter((entry) => entry.language === language)
          .map((entry) => normalizeLevel(entry.level))
      )
    ).sort();
  }, [manifest, language, languageExists]);

  const activeLevel = useMemo(() => {
    if (routeLevel && levels.includes(routeLevel)) return routeLevel;
    if (levels.length > 0) return levels[0];
    return routeLevel || DEFAULT_FUNDAMENTALS_LEVEL;
  }, [routeLevel, levels]);

  const levelsForSwitcher = useMemo(() => {
    if (!isFundamentalsMode) return levels;
    if (levels.includes(DEFAULT_FUNDAMENTALS_LEVEL)) return [DEFAULT_FUNDAMENTALS_LEVEL];
    return levels.slice(0, 1);
  }, [levels, isFundamentalsMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LEARNING_MODE_KEY, learningMode);
  }, [learningMode]);

  useEffect(() => {
    if (!languageExists || manifestStatus !== "ready" || !levels.length) return;
    if (!levels.includes(routeLevel)) {
      navigate(`/learn/${language}/${levels[0]}/lessons`, { replace: true });
    }
  }, [languageExists, manifestStatus, levels, routeLevel, navigate, language]);

  useEffect(() => {
    if (!languageExists || manifestStatus !== "ready" || !levels.length) return;
    if (!isFundamentalsMode) return;
    if (!levels.includes(DEFAULT_FUNDAMENTALS_LEVEL)) return;
    if (activeLevel === DEFAULT_FUNDAMENTALS_LEVEL) return;

    navigate(`/learn/${language}/${DEFAULT_FUNDAMENTALS_LEVEL}/lessons`, { replace: true });
  }, [languageExists, manifestStatus, levels, isFundamentalsMode, activeLevel, navigate, language]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!language) return;
    window.localStorage.setItem(ACTIVE_LANGUAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    let active = true;

    const loadBundle = async () => {
      if (!languageExists || manifestStatus !== "ready") return;
      const entry = manifest.find(
        (item) => item.language === language && normalizeLevel(item.level) === activeLevel
      );
      if (!entry) {
        setBundle(null);
        setBundleStatus("empty");
        return;
      }

      try {
        setBundleStatus("loading");
        const data = await loadJson(`/data/processed/${entry.path}`);
        if (!active) return;
        setBundle(data);
        setBundleStatus("ready");
      } catch (error) {
        console.error(error);
        if (!active) return;
        setBundle(null);
        setBundleStatus("error");
      }
    };

    loadBundle();
    return () => {
      active = false;
    };
  }, [manifest, manifestStatus, language, activeLevel, languageExists]);

  useEffect(() => {
    setSession(null);
  }, [language, activeLevel]);

  const lessons = useMemo(() => buildLessonList(bundle), [bundle]);

  useEffect(() => {
    if (!lessons.length) {
      setActiveLessonId(null);
      return;
    }
    const exists = lessons.some((lesson) => lesson.id === activeLessonId);
    if (!exists) {
      setActiveLessonId(lessons[0].id);
    }
  }, [lessons, activeLessonId]);

  const activeLesson = useMemo(() => {
    if (!lessons.length) return null;
    return lessons.find((lesson) => lesson.id === activeLessonId) ?? lessons[0];
  }, [lessons, activeLessonId]);

  const allItems = useMemo(() => flattenBundleItems(bundle), [bundle]);

  const progressSummary = useMemo(
    () => summarizeProgress({ progress, items: allItems, language, now: Date.now() }),
    [progress, allItems, language]
  );

  const summary = useMemo(() => {
    if (!bundle?.units?.length) return null;
    const unitCount = bundle.units.length;
    const lessonCount = lessons.length;
    const itemCount = lessons.reduce((count, lesson) => count + lesson.items.length, 0);
    return { unitCount, lessonCount, itemCount };
  }, [bundle, lessons]);

  const languageProgressEntries = useMemo(() => {
    const prefix = `${language}:`;
    const itemLookup = new Map(allItems.map((item) => [item.id, item]));

    return Object.entries(progress.items ?? {})
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => {
        const itemId = key.slice(prefix.length);
        const item = itemLookup.get(itemId);
        const attempts = value.attempts ?? 0;
        const correct = value.correct ?? 0;
        const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
        return {
          itemId,
          text: item?.text ?? itemId,
          translation: item?.translation ?? "",
          attempts,
          correct,
          accuracy,
          strength: value.strength ?? 0,
          nextDue: value.nextDue ?? null,
          lastSeen: value.lastSeen ?? null,
          lastResult: value.lastResult ?? null,
          nextDueTs: value.nextDue ? new Date(value.nextDue).getTime() : Number.POSITIVE_INFINITY,
        };
      })
      .sort((a, b) => a.nextDueTs - b.nextDueTs);
  }, [progress, language, allItems]);

  const levelLabel = LEVEL_LABELS[activeLevel] ?? activeLevel;

  const pronunciation = useMemo(
    () => ({
      supported: canSpeak(),
      speak: (text) => speakText({ text, language }),
    }),
    [language]
  );

  const handleStartLesson = () => {
    if (!activeLesson) return;
    const activities = buildLessonActivities(activeLesson, languageLabel);
    setSession({
      id: `${activeLesson.id}-${Date.now()}`,
      mode: "lesson",
      title: activeLesson.title,
      language,
      languageLabel,
      level: activeLevel,
      levelLabel,
      unit: activeLesson.unitTitle ? { title: activeLesson.unitTitle } : null,
      lesson: activeLesson,
      activities,
      startedAt: new Date().toISOString(),
    });
  };

  const handleStartReview = () => {
    if (progressSummary.dueCount === 0) return;
    const reviewLesson = { items: progressSummary.dueItems };
    const activities = buildLessonActivities(reviewLesson, languageLabel);
    setSession({
      id: `review-${Date.now()}`,
      mode: "review",
      title: "Daily review",
      language,
      languageLabel,
      level: activeLevel,
      levelLabel,
      unit: { title: "Review queue" },
      lesson: { title: "Daily review" },
      activities,
      startedAt: new Date().toISOString(),
    });
  };

  const handleComplete = ({ responses }) => {
    if (!responses?.length) return;
    const tally = tallyResponses(responses);
    const now = Date.now();

    setProgress((previous) => {
      let next = previous;
      tally.forEach((entry, itemId) => {
        const ratio = entry.correct / entry.attempts;
        const correct = ratio >= 0.7;
        next = updateItemProgress({
          progress: next,
          itemKey: makeItemKey(language, itemId),
          correct,
          now,
        });
      });
      return next;
    });
  };

  if (manifestStatus === "loading") {
    return (
      <section className="card">
        <p className="muted">Loading manifest...</p>
      </section>
    );
  }

  if (manifestStatus === "error") {
    return (
      <section className="card">
        <p className="muted">Manifest failed to load. Check <code>public/data/processed</code>.</p>
      </section>
    );
  }

  if (!languageExists) {
    return (
      <section className="card">
        <h2>Language not found</h2>
        <p className="muted">
          Route <code>/learn/{language}</code> is not in the manifest.
        </p>
        <Link className="pill" to="/learn">
          Back to languages
        </Link>
      </section>
    );
  }

  return (
    <div className="page language-page">
      {session && (
        <LessonRunner
          session={session}
          onExit={() => setSession(null)}
          onRestart={session.mode === "review" ? handleStartReview : handleStartLesson}
          onComplete={handleComplete}
        />
      )}

      <section className="card language-header">
        <div>
          <p className="eyebrow">{languageLabel}</p>
          <h2>{languageLabel} workspace</h2>
          <p className="muted">
            Level {levelLabel}. Keep fundamentals mode on to stay in an A1-first teaching flow.
          </p>
        </div>
        <div className="hero-actions">
          <button
            className="pill primary"
            type="button"
            onClick={handleStartLesson}
            disabled={!activeLesson || bundleStatus !== "ready"}
          >
            Start lesson
          </button>
          {!isFundamentalsMode && (
            <button
              className="pill"
              type="button"
              onClick={handleStartReview}
              disabled={progressSummary.dueCount === 0}
            >
              Start review
            </button>
          )}
          <Link className="pill ghost" to="/learn">
            Change language
          </Link>
        </div>

        <div className="learning-mode-toggle">
          <button
            type="button"
            className={`pill ${isFundamentalsMode ? "active" : ""}`}
            onClick={() => setLearningMode("fundamentals")}
          >
            Fundamentals mode
          </button>
          <button
            type="button"
            className={`pill ${!isFundamentalsMode ? "active" : ""}`}
            onClick={() => setLearningMode("advanced")}
          >
            Advanced mode
          </button>
        </div>

        <div className="subpage-tabs">
          <NavLink
            to={`/learn/${language}/${activeLevel}/lessons`}
            className={({ isActive }) => `pill ${isActive ? "active" : ""}`}
          >
            Lessons
          </NavLink>
          {!isFundamentalsMode && (
            <NavLink
              to={`/learn/${language}/${activeLevel}/review`}
              className={({ isActive }) => `pill ${isActive ? "active" : ""}`}
            >
              Review
            </NavLink>
          )}
          {!isFundamentalsMode && (
            <NavLink
              to={`/learn/${language}/${activeLevel}/progress`}
              className={({ isActive }) => `pill ${isActive ? "active" : ""}`}
            >
              Progress
            </NavLink>
          )}
        </div>
      </section>

      <section className="card level-strip">
        <div className="toggle-row">
          {levelsForSwitcher.map((levelCode) => (
            <Link
              key={levelCode}
              className={`pill ${activeLevel === levelCode ? "active" : ""}`}
              to={`/learn/${language}/${levelCode}/lessons`}
            >
              {LEVEL_LABELS[levelCode] ?? levelCode}
            </Link>
          ))}
        </div>

        {isFundamentalsMode && levels.some((lvl) => lvl !== DEFAULT_FUNDAMENTALS_LEVEL) && (
          <p className="muted">
            Higher levels are available. Switch to advanced mode when you want A2-C1 access.
          </p>
        )}

        {summary && (
          <div className="summary-row">
            <span className="summary-pill">{summary.unitCount} units</span>
            <span className="summary-pill">{summary.lessonCount} lessons</span>
            <span className="summary-pill">{summary.itemCount} items</span>
            <span className="summary-pill">{progressSummary.dueCount} due</span>
          </div>
        )}
      </section>

      {bundleStatus === "loading" && (
        <section className="card">
          <p className="muted">Loading bundle...</p>
        </section>
      )}
      {bundleStatus === "error" && (
        <section className="card">
          <p className="muted">Bundle failed to load for this language/level.</p>
        </section>
      )}
      {bundleStatus === "empty" && (
        <section className="card">
          <p className="muted">No bundle found for this language/level.</p>
        </section>
      )}

      {bundleStatus === "ready" && (
        <Outlet
          context={{
            language,
            languageLabel,
            activeLevel,
            levelLabel,
            bundle,
            lessons,
            activeLesson,
            setActiveLessonId,
            allItems,
            summary,
            progressSummary,
            languageProgressEntries,
            pronunciation,
            isFundamentalsMode,
            startLesson: handleStartLesson,
            startReview: handleStartReview,
          }}
        />
      )}
    </div>
  );
}
