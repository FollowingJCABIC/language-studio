import { useOutletContext } from "react-router-dom";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

export default function ProgressPage() {
  const { languageProgressEntries, progressSummary, summary } = useOutletContext();

  return (
    <section className="card progress-page">
      <div className="card-header">
        <div>
          <h2>Progress</h2>
          <p className="muted">Local progress stored on this browser for this language.</p>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <p className="muted">Tracked items</p>
          <p className="summary-value">{languageProgressEntries.length}</p>
        </div>
        <div className="summary-card">
          <p className="muted">Due now</p>
          <p className="summary-value">{progressSummary.dueCount}</p>
        </div>
        <div className="summary-card">
          <p className="muted">Total lessons</p>
          <p className="summary-value">{summary?.lessonCount ?? 0}</p>
        </div>
        <div className="summary-card">
          <p className="muted">Total items</p>
          <p className="summary-value">{summary?.itemCount ?? 0}</p>
        </div>
      </div>

      {languageProgressEntries.length === 0 && (
        <p className="muted">No tracked items yet. Run a lesson and complete activities.</p>
      )}

      {languageProgressEntries.length > 0 && (
        <div className="progress-list">
          {languageProgressEntries.slice(0, 50).map((entry) => (
            <article key={entry.itemId} className="progress-row">
              <div>
                <h3>{entry.text}</h3>
                <p className="muted">{entry.translation || "No translation stored"}</p>
              </div>
              <div className="progress-row-meta">
                <span className="meta-pill">{entry.accuracy}%</span>
                <span className="meta-pill">{entry.correct}/{entry.attempts}</span>
                <span className="meta-pill">S{entry.strength}</span>
                <span className="meta-pill">Due: {formatDate(entry.nextDue)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
