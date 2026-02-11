import { useEffect, useMemo, useState } from "react";
import { normalizeAnswer } from "../utils/lesson.js";
import { canSpeak, speakText } from "../utils/pronunciation.js";

const ACTIVITY_LABELS = {
  flashcard: "Flashcard",
  choice: "Multiple choice",
  type: "Type it",
};

export default function LessonRunner({ session, onExit, onRestart, onComplete }) {
  const { lesson, unit, language, languageLabel, levelLabel, activities, startedAt } = session;
  const total = activities.length;
  const [stepIndex, setStepIndex] = useState(0);
  const [responses, setResponses] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [status, setStatus] = useState(null);
  const [reported, setReported] = useState(false);

  useEffect(() => {
    setStepIndex(0);
    setResponses([]);
    setRevealed(false);
    setSelectedOption(null);
    setTypedAnswer("");
    setStatus(null);
    setReported(false);
  }, [session.id]);

  const current = activities[stepIndex];
  const completed = stepIndex >= total;

  useEffect(() => {
    if (completed && !reported) {
      onComplete?.({ responses, session });
      setReported(true);
    }
  }, [completed, reported, responses, session, onComplete]);

  const correctCount = useMemo(
    () => responses.filter((item) => item.correct).length,
    [responses]
  );

  const accuracy = useMemo(() => {
    if (responses.length === 0) return 0;
    return Math.round((correctCount / responses.length) * 100);
  }, [correctCount, responses.length]);

  const durationLabel = useMemo(() => {
    if (!startedAt) return "";
    const ms = Date.now() - new Date(startedAt).getTime();
    const minutes = Math.max(1, Math.round(ms / 60000));
    return `${minutes} min`;
  }, [startedAt, responses.length]);

  const progress = total === 0 ? 0 : Math.round((stepIndex / total) * 100);
  const speechSupported = canSpeak();
  const pronunciationText = current
    ? current.type === "type"
      ? current.answer
      : current.prompt
    : "";

  const resetStep = () => {
    setRevealed(false);
    setSelectedOption(null);
    setTypedAnswer("");
    setStatus(null);
  };

  const recordResponse = (payload) => {
    if (!current) return;
    setResponses((prev) => [
      ...prev,
      {
        activityId: current.id,
        activityType: current.type,
        prompt: current.prompt,
        answer: current.answer,
        itemId: current.item?.id,
        timestamp: Date.now(),
        ...payload,
      },
    ]);
  };

  const goNext = () => {
    setStepIndex((prev) => prev + 1);
    resetStep();
  };

  const handleSkip = () => {
    recordResponse({ correct: false, response: "skipped" });
    goNext();
  };

  const handleRate = (correct) => {
    recordResponse({ correct, response: correct ? "knew" : "again" });
    goNext();
  };

  const handleChoice = (option) => {
    if (status) return;
    const correct = option === current.answer;
    setSelectedOption(option);
    setStatus(correct ? "correct" : "incorrect");
    recordResponse({ correct, response: option });
  };

  const handleCheck = () => {
    if (status) return;
    const correct = normalizeAnswer(typedAnswer) === normalizeAnswer(current.answer);
    setStatus(correct ? "correct" : "incorrect");
    recordResponse({ correct, response: typedAnswer });
  };

  const headerLabel = session.mode === "review" ? "Review session" : "Lesson session";
  const headerTitle = session.title || lesson?.title || "Session";
  const subhead = unit?.title
    ? `${unit.title} · ${languageLabel} · ${levelLabel}`
    : `${languageLabel} · ${levelLabel}`;

  if (total === 0) {
    return (
      <section className="card lesson-runner">
        <div className="runner-header">
          <div>
            <p className="eyebrow">{headerLabel}</p>
            <h2>No activities available</h2>
            <p className="muted">This lesson does not have enough items yet.</p>
          </div>
          <div className="runner-actions">
            <button className="pill ghost" type="button" onClick={onExit}>
              Back to library
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (completed) {
    return (
      <section className="card lesson-runner">
        <div className="runner-header">
          <div>
            <p className="eyebrow">{session.mode === "review" ? "Review complete" : "Lesson complete"}</p>
            <h2>{headerTitle}</h2>
            <p className="muted">{subhead}</p>
          </div>
          <div className="runner-actions">
            <button className="pill ghost" type="button" onClick={onExit}>
              Back to library
            </button>
          </div>
        </div>
        <div className="summary-grid">
          <div className="summary-card">
            <p className="muted">Accuracy</p>
            <p className="summary-value">{accuracy}%</p>
          </div>
          <div className="summary-card">
            <p className="muted">Correct</p>
            <p className="summary-value">{correctCount}/{responses.length}</p>
          </div>
          <div className="summary-card">
            <p className="muted">Time</p>
            <p className="summary-value">{durationLabel || "-"}</p>
          </div>
        </div>
        <div className="runner-actions">
          <button className="pill primary" type="button" onClick={onRestart}>
            Restart session
          </button>
          <button className="pill" type="button" onClick={onExit}>
            Continue browsing
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card lesson-runner">
      <div className="runner-header">
        <div>
          <p className="eyebrow">{headerLabel}</p>
          <h2>{headerTitle}</h2>
          <p className="muted">{subhead}</p>
        </div>
        <div className="runner-actions">
          <button className="pill ghost" type="button" onClick={onExit}>
            Exit session
          </button>
        </div>
      </div>

      <div className="runner-progress">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-meta">
          <span>Step {stepIndex + 1} of {total}</span>
          <span>{accuracy}% accuracy</span>
        </div>
      </div>

      <div className="activity-card">
        <div className="activity-header">
          <span className="activity-label">{ACTIVITY_LABELS[current.type] ?? "Practice"}</span>
          <div className="item-head-actions">
            <span className="activity-tag">{current.item?.type ?? "phrase"}</span>
            <button
              type="button"
              className="speak-button"
              onClick={() => speakText({ text: pronunciationText, language })}
              disabled={!speechSupported || !pronunciationText}
              aria-label="Play pronunciation"
            >
              Play
            </button>
          </div>
        </div>
        <p className="activity-instruction">{current.instruction}</p>
        <h3 className="activity-prompt">{current.prompt}</h3>

        {current.type === "flashcard" && (
          <div className="activity-body">
            {revealed && <p className="activity-answer">{current.answer}</p>}
            <div className="activity-actions">
              {!revealed ? (
                <button className="pill primary" type="button" onClick={() => setRevealed(true)}>
                  Reveal meaning
                </button>
              ) : (
                <>
                  <button className="pill primary" type="button" onClick={() => handleRate(true)}>
                    I knew this
                  </button>
                  <button className="pill" type="button" onClick={() => handleRate(false)}>
                    Need practice
                  </button>
                </>
              )}
              <button className="pill ghost" type="button" onClick={handleSkip}>
                Skip
              </button>
            </div>
          </div>
        )}

        {current.type === "choice" && (
          <div className="activity-body">
            <div className="option-grid">
              {current.options.map((option) => {
                const isSelected = selectedOption === option;
                const isCorrect = status && option === current.answer;
                const isIncorrect = status && isSelected && option !== current.answer;
                return (
                  <button
                    key={option}
                    className={`option-button ${isSelected ? "selected" : ""} ${
                      isCorrect ? "correct" : ""
                    } ${isIncorrect ? "incorrect" : ""}`}
                    type="button"
                    disabled={Boolean(status)}
                    onClick={() => handleChoice(option)}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {status && (
              <div className={`feedback ${status}`}>
                {status === "correct" ? "Correct!" : `Correct answer: ${current.answer}`}
              </div>
            )}
            <div className="activity-actions">
              <button className="pill ghost" type="button" onClick={handleSkip}>
                Skip
              </button>
              {status && (
                <button className="pill primary" type="button" onClick={goNext}>
                  Next
                </button>
              )}
            </div>
          </div>
        )}

        {current.type === "type" && (
          <div className="activity-body">
            <input
              className="activity-input"
              type="text"
              value={typedAnswer}
              placeholder={`Type in ${languageLabel}`}
              onChange={(event) => setTypedAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleCheck();
                }
              }}
            />
            {status && (
              <div className={`feedback ${status}`}>
                {status === "correct" ? "Correct!" : `Correct answer: ${current.answer}`}
              </div>
            )}
            <div className="activity-actions">
              <button
                className="pill primary"
                type="button"
                onClick={handleCheck}
                disabled={!typedAnswer.trim() || Boolean(status)}
              >
                Check
              </button>
              <button className="pill ghost" type="button" onClick={handleSkip}>
                Skip
              </button>
              {status && (
                <button className="pill" type="button" onClick={goNext}>
                  Next
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
