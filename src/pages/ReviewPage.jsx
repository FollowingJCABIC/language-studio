import { useOutletContext } from "react-router-dom";

export default function ReviewPage() {
  const { progressSummary, startReview, pronunciation } = useOutletContext();

  return (
    <section className="card review-page">
      <div className="card-header">
        <div>
          <h2>Review Queue</h2>
          <p className="muted">
            {progressSummary.dueCount > 0
              ? `${progressSummary.dueCount} items are due now.`
              : "No items due. Complete lessons to seed review."}
          </p>
        </div>
        <button
          className="pill primary"
          type="button"
          onClick={startReview}
          disabled={progressSummary.dueCount === 0}
        >
          Start review
        </button>
      </div>

      {progressSummary.dueCount > 0 && (
        <div className="item-grid">
          {progressSummary.dueItems.map((item) => (
            <article key={item.id} className="item-card">
              <div className="item-head">
                <h3>{item.text}</h3>
                <div className="item-head-actions">
                  <span className="item-type">due</span>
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
      )}
    </section>
  );
}
