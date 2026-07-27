import { useState, useEffect, useCallback } from "react";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function FlashcardDeck({ data, onReset }) {
  const [order, setOrder] = useState(() => data.cards.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [statuses, setStatuses] = useState(() =>
    Object.fromEntries(data.cards.map((_, i) => [i, null]))
  );
  const [reviewMode, setReviewMode] = useState(false);

  const activeOrder = reviewMode ? order.filter((i) => statuses[i] === "learning") : order;
  const total = activeOrder.length;
  const cardIdx = activeOrder[Math.min(index, total - 1)];
  const card = data.cards[cardIdx];

  useEffect(() => {
    setIndex(0);
    setShowAnswer(false);
  }, [reviewMode]);

  const goNext = useCallback(() => {
    setShowAnswer(false);
    setIndex((i) => Math.min(i + 1, total - 1));
  }, [total]);

  const goPrev = useCallback(() => {
    setShowAnswer(false);
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const mark = (status) => {
    setStatuses((s) => ({ ...s, [cardIdx]: status }));
    goNext();
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === " ") {
        e.preventDefault();
        setShowAnswer((s) => !s);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, goPrev]);

  const learningCount = Object.values(statuses).filter((s) => s === "learning").length;
  const knownCount = Object.values(statuses).filter((s) => s === "known").length;

  const handleShuffle = () => {
    setOrder((o) => shuffle(o));
    setIndex(0);
    setShowAnswer(false);
  };

  if (total === 0) {
    return (
      <div className="state-panel deck-empty">
        <p>Nice work — no cards left to review.</p>
        <button onClick={() => setReviewMode(false)}>Back to full deck</button>
      </div>
    );
  }

  return (
    <div className="flashcard-deck">
      <h2>{data.title}</h2>
      <div className="deck-stats">
        <span>
          {index + 1} / {total}
        </span>
        <span>✅ {knownCount} known</span>
        <span>🔁 {learningCount} learning</span>
      </div>

      <div
        className={`flashcard ${showAnswer ? "flipped" : ""}`}
        onClick={() => setShowAnswer((s) => !s)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter") setShowAnswer((s) => !s);
        }}
      >
        <div className="flashcard-inner">
          <div className="flashcard-face flashcard-front">
            <p>{card.question}</p>
          </div>
          <div className="flashcard-face flashcard-back">
            <p>{card.answer}</p>
          </div>
        </div>
      </div>
      <p className="hint">Tap card to flip · ← → to navigate · space to flip</p>

      <div className="deck-controls">
        <button onClick={goPrev} disabled={index === 0}>
          ← Prev
        </button>
        <button onClick={() => mark("learning")} className="learning-btn">
          Still learning
        </button>
        <button onClick={() => mark("known")} className="known-btn">
          Got it
        </button>
        <button onClick={goNext} disabled={index === total - 1}>
          Next →
        </button>
      </div>

      <div className="deck-footer">
        {!reviewMode && (
          <button onClick={handleShuffle} className="link-btn">
            Shuffle
          </button>
        )}
        {!reviewMode && learningCount > 0 && (
          <button onClick={() => setReviewMode(true)} className="link-btn">
            Re-test {learningCount} still-learning card{learningCount > 1 ? "s" : ""}
          </button>
        )}
        {reviewMode && (
          <button onClick={() => setReviewMode(false)} className="link-btn">
            Back to full deck
          </button>
        )}
        <button onClick={onReset} className="link-btn">
          New topic
        </button>
      </div>
    </div>
  );
}

export default FlashcardDeck;
