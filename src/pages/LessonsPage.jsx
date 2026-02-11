import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  buildLessonWorksheet,
  downloadWorksheetMarkdown,
  worksheetToMarkdown,
} from "../utils/worksheet.js";

const readStoredValue = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const writeStoredValue = (key, value) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors.
  }
};

function CollapsibleCard({
  title,
  subtitle,
  className = "",
  isOpen,
  onToggle,
  actions = null,
  children,
}) {
  return (
    <section className={`card collapsible-card ${className}`.trim()}>
      <div className="card-header collapsible-header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        <div className="collapsible-actions">
          {actions}
          <button
            type="button"
            className="pill ghost section-toggle"
            onClick={onToggle}
            aria-expanded={isOpen}
          >
            {isOpen ? "Collapse" : "Expand"}
          </button>
        </div>
      </div>
      {isOpen && <div className="collapsible-content">{children}</div>}
    </section>
  );
}

export default function LessonsPage() {
  const {
    language,
    activeLevel,
    lessons,
    activeLesson,
    setActiveLessonId,
    startLesson,
    pronunciation,
    isFundamentalsMode,
    languageLabel,
    levelLabel,
  } = useOutletContext();

  const visibleLessons = isFundamentalsMode ? lessons.slice(0, 6) : lessons;
  const storagePrefix = useMemo(
    () => `language-studio:lessons:${language}:${activeLevel}`,
    [language, activeLevel]
  );

  const [lessonQuery, setLessonQuery] = useState("");
  const [isGuideOpen, setIsGuideOpen] = useState(true);
  const [isLessonRailOpen, setIsLessonRailOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [isWorksheetOpen, setIsWorksheetOpen] = useState(false);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [worksheetSeed, setWorksheetSeed] = useState(() => Date.now());
  const [collapsedUnits, setCollapsedUnits] = useState({});

  useEffect(() => {
    setLessonQuery(readStoredValue(`${storagePrefix}:lessonQuery`, ""));
    setIsGuideOpen(readStoredValue(`${storagePrefix}:guideOpen`, true));
    setIsLessonRailOpen(readStoredValue(`${storagePrefix}:railOpen`, true));
    setIsPreviewOpen(readStoredValue(`${storagePrefix}:previewOpen`, true));
    setIsWorksheetOpen(readStoredValue(`${storagePrefix}:worksheetOpen`, false));
    setIncludeAnswerKey(readStoredValue(`${storagePrefix}:includeAnswerKey`, true));
    setCollapsedUnits(readStoredValue(`${storagePrefix}:collapsedUnits`, {}));
  }, [storagePrefix]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:lessonQuery`, lessonQuery);
  }, [storagePrefix, lessonQuery]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:guideOpen`, isGuideOpen);
  }, [storagePrefix, isGuideOpen]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:railOpen`, isLessonRailOpen);
  }, [storagePrefix, isLessonRailOpen]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:previewOpen`, isPreviewOpen);
  }, [storagePrefix, isPreviewOpen]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:worksheetOpen`, isWorksheetOpen);
  }, [storagePrefix, isWorksheetOpen]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:includeAnswerKey`, includeAnswerKey);
  }, [storagePrefix, includeAnswerKey]);

  useEffect(() => {
    writeStoredValue(`${storagePrefix}:collapsedUnits`, collapsedUnits);
  }, [storagePrefix, collapsedUnits]);

  const filteredLessons = useMemo(() => {
    const query = lessonQuery.trim().toLowerCase();
    if (!query) return visibleLessons;

    return visibleLessons.filter((lesson) => {
      const itemCorpus = (lesson.items ?? [])
        .slice(0, 8)
        .map((item) => `${item.text} ${item.translation}`)
        .join(" ");
      const haystack = `${lesson.title} ${lesson.unitTitle} ${itemCorpus}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [visibleLessons, lessonQuery]);

  const unitGroups = useMemo(() => {
    const byUnit = new Map();
    filteredLessons.forEach((lesson) => {
      const unitId = lesson.unitId ?? lesson.unitTitle ?? "general";
      const unitTitle = lesson.unitTitle ?? "General";
      if (!byUnit.has(unitId)) {
        byUnit.set(unitId, {
          id: unitId,
          title: unitTitle,
          lessons: [],
        });
      }
      byUnit.get(unitId).lessons.push(lesson);
    });

    return [...byUnit.values()];
  }, [filteredLessons]);

  useEffect(() => {
    if (!filteredLessons.length) return;
    const activeVisible = filteredLessons.some((lesson) => lesson.id === activeLesson?.id);
    if (!activeVisible) {
      setActiveLessonId(filteredLessons[0].id);
    }
  }, [filteredLessons, activeLesson?.id, setActiveLessonId]);

  const worksheet = useMemo(
    () =>
      buildLessonWorksheet({
        lesson: activeLesson,
        languageLabel,
        levelLabel,
        seed: worksheetSeed,
      }),
    [activeLesson, languageLabel, levelLabel, worksheetSeed]
  );

  const worksheetText = useMemo(
    () =>
      worksheet
        ? worksheetToMarkdown(worksheet, {
            includeAnswerKey,
          })
        : "",
    [worksheet, includeAnswerKey]
  );

  const handleDownloadWorksheet = () => {
    if (!worksheet) return;
    downloadWorksheetMarkdown(worksheet, { includeAnswerKey });
  };

  const toggleUnit = (unitId) => {
    setCollapsedUnits((previous) => ({
      ...previous,
      [unitId]: !previous[unitId],
    }));
  };

  const collapseAllUnits = () => {
    const next = {};
    unitGroups.forEach((unit) => {
      next[unit.id] = true;
    });
    setCollapsedUnits(next);
  };

  const expandAllUnits = () => {
    setCollapsedUnits({});
  };

  return (
    <div className="page lessons-page">
      {isFundamentalsMode && (
        <CollapsibleCard
          className="fundamentals-teach-card"
          title={`${languageLabel} ${levelLabel}: what this screen teaches`}
          subtitle="Focus on one lesson. Hear phrases first, then run the practice session."
          isOpen={isGuideOpen}
          onToggle={() => setIsGuideOpen((previous) => !previous)}
        >
          <ol className="starter-steps">
            <li>Pick a lesson from the left list.</li>
            <li>Review phrase and translation pairs on the right.</li>
            <li>Use `Play` for pronunciation, then press `Start lesson`.</li>
          </ol>
        </CollapsibleCard>
      )}

      <section className="language-grid-simple">
        <CollapsibleCard
          className="lesson-rail-card"
          title="Lessons"
          subtitle={`${filteredLessons.length} matching lessons`}
          isOpen={isLessonRailOpen}
          onToggle={() => setIsLessonRailOpen((previous) => !previous)}
        >
          <div className="lesson-rail-toolbar">
            <input
              className="lesson-search-input"
              type="search"
              value={lessonQuery}
              onChange={(event) => setLessonQuery(event.target.value)}
              placeholder="Filter by lesson, unit, or phrase..."
            />
            <div className="lesson-rail-tools">
              <button className="pill ghost" type="button" onClick={expandAllUnits}>
                Expand units
              </button>
              <button className="pill ghost" type="button" onClick={collapseAllUnits}>
                Collapse units
              </button>
            </div>
          </div>
          <p className="muted lesson-rail-meta">
            {filteredLessons.length} of {visibleLessons.length} shown.
          </p>

          {unitGroups.length === 0 && (
            <p className="muted">No lessons match this filter. Try a broader search.</p>
          )}

          {unitGroups.length > 0 && (
            <div className="unit-groups">
              {unitGroups.map((unit) => {
                const isCollapsed = Boolean(collapsedUnits[unit.id]);
                return (
                  <section key={unit.id} className="unit-group">
                    <button
                      type="button"
                      className="unit-group-header"
                      onClick={() => toggleUnit(unit.id)}
                      aria-expanded={!isCollapsed}
                    >
                      <span className="unit-group-title">{unit.title}</span>
                      <span className="unit-group-meta">
                        {unit.lessons.length} lessons · {isCollapsed ? "collapsed" : "expanded"}
                      </span>
                    </button>
                    {!isCollapsed && (
                      <div className="lesson-list">
                        {unit.lessons.map((lesson) => (
                          <button
                            key={lesson.id}
                            type="button"
                            className={`lesson-button ${lesson.id === activeLesson?.id ? "active" : ""}`}
                            onClick={() => setActiveLessonId(lesson.id)}
                          >
                            <span className="lesson-title">{lesson.title}</span>
                            <span className="lesson-count">{lesson.items.length} items</span>
                            <span className="lesson-subtitle">{lesson.unitTitle}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          {isFundamentalsMode && lessons.length > visibleLessons.length && (
            <p className="muted">
              Showing the first {visibleLessons.length} beginner-friendly lessons. Switch to
              advanced mode to view all.
            </p>
          )}
        </CollapsibleCard>

        <CollapsibleCard
          className="lesson-preview-card"
          title={activeLesson ? activeLesson.title : "Lesson preview"}
          subtitle={
            activeLesson
              ? `${activeLesson.items.length} items in this lesson`
              : "Select a lesson to preview its items."
          }
          isOpen={isPreviewOpen}
          onToggle={() => setIsPreviewOpen((previous) => !previous)}
          actions={
            <button
              className="pill primary"
              type="button"
              onClick={startLesson}
              disabled={!activeLesson}
            >
              Start lesson
            </button>
          }
        >
          <div className="item-grid">
            {activeLesson?.items?.slice(0, 8).map((item) => (
              <article key={item.id} className="item-card">
                <div className="item-head">
                  <h3>{item.text}</h3>
                  <div className="item-head-actions">
                    <span className="item-type">{item.type}</span>
                    <button
                      type="button"
                      className="speak-button"
                      onClick={() => pronunciation.speak(item.text)}
                      disabled={!pronunciation.supported}
                      aria-label={`Play pronunciation for ${item.text}`}
                    >
                      Play
                    </button>
                  </div>
                </div>
                <p className="item-translation">{item.translation}</p>
                <div className="item-meta">
                  <span className="meta-pill">{item.pos}</span>
                  <span className="meta-pill">{item.source}</span>
                </div>
              </article>
            ))}
          </div>

          {activeLesson && activeLesson.items.length > 8 && (
            <p className="muted">Showing first 8 items. Start the lesson to practice the full set.</p>
          )}
        </CollapsibleCard>
      </section>

      <CollapsibleCard
        className="worksheet-card"
        title={activeLesson ? `Worksheet generator: ${activeLesson.title}` : "Worksheet generator"}
        subtitle="Build printable drills directly from the active lesson."
        isOpen={isWorksheetOpen}
        onToggle={() => setIsWorksheetOpen((previous) => !previous)}
      >
        {!activeLesson && <p className="muted">Select a lesson to generate a worksheet.</p>}

        {activeLesson && (
          <>
            <div className="worksheet-controls">
              <label className="worksheet-check" htmlFor="include-answer-key">
                <input
                  id="include-answer-key"
                  type="checkbox"
                  checked={includeAnswerKey}
                  onChange={(event) => setIncludeAnswerKey(event.target.checked)}
                />
                Include answer key
              </label>
              <button className="pill" type="button" onClick={() => setWorksheetSeed(Date.now())}>
                Regenerate worksheet
              </button>
              <button className="pill primary" type="button" onClick={handleDownloadWorksheet}>
                Download worksheet
              </button>
            </div>
            <pre className="worksheet-preview">{worksheetText}</pre>
          </>
        )}
      </CollapsibleCard>
    </div>
  );
}
