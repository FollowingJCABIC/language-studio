export default function Home() {
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Language Studio</p>
          <h1>Learn French and Italian with calm, daily momentum.</h1>
          <p className="lead">
            Follow a gentle path of short lessons, clear translations, and steady review.
            The goal is confidence, not cramming.
          </p>
          <div className="hero-actions">
            <a className="pill primary" href="/learn">
              Start learning
            </a>
            <a className="pill ghost" href="#how-it-works">
              How it works
            </a>
          </div>
        </div>
        <div className="hero-panel">
          <div className="panel-card">
            <h3>What you will practice</h3>
            <ul>
              <li>Everyday greetings and introductions</li>
              <li>Polite phrases and essentials</li>
              <li>Short, memorable sentence patterns</li>
            </ul>
          </div>
          <div className="panel-card alt">
            <h3>Built for beginners</h3>
            <p className="muted">
              Each item is tagged with its source and license, so we can scale content
              responsibly as the pipeline grows.
            </p>
          </div>
        </div>
      </section>

      <section className="feature-grid" id="how-it-works">
        <div className="feature-card">
          <h2>Pick a language</h2>
          <p>Choose French or Italian and start at A1 with curated lessons.</p>
        </div>
        <div className="feature-card">
          <h2>Learn in small steps</h2>
          <p>Each lesson is short, focused, and designed to be finished in minutes.</p>
        </div>
        <div className="feature-card">
          <h2>Review with confidence</h2>
          <p>Repetition and gentle review help phrases stick without pressure.</p>
        </div>
      </section>
    </div>
  );
}
