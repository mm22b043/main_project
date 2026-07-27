import { useState, useMemo } from "react";

function withIds(questions) {
  return questions.map((q, i) => ({ ...q, id: i }));
}

function QuizView({ data, onReset }) {
  const [pool, setPool] = useState(() => withIds(data.questions));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("answering");
  const [round, setRound] = useState(1);

  const current = pool[index];
  const total = pool.length;

  const score = useMemo(() => {
    if (phase !== "results") return null;
    return pool.filter((q) => answers[q.id] === q.correctIndex).length;
  }, [phase, pool, answers]);

  const handleNext = () => {
    const nextAnswers = { ...answers, [current.id]: selected };
    setAnswers(nextAnswers);
    setSelected(null);
    if (index === total - 1) {
      setPhase("results");
    } else {
      setIndex((i) => i + 1);
    }
  };

  const handleRetestWrong = () => {
    const wrong = pool.filter((q) => answers[q.id] !== q.correctIndex);
    setPool(wrong);
    setAnswers({});
    setIndex(0);
    setSelected(null);
    setPhase("answering");
    setRound((r) => r + 1);
  };

  const handleStartOver = () => {
    setPool(withIds(data.questions));
    setAnswers({});
    setIndex(0);
    setSelected(null);
    setPhase("answering");
    setRound(1);
  };

  if (phase === "answering") {
    return (
      <div className="quiz-view">
        <h2>
          {data.title} {round > 1 && <span className="round-badge">Round {round}</span>}
        </h2>
        <div className="quiz-progress">
          Question {index + 1} of {total}
        </div>
        <p className="quiz-question">{current.question}</p>
        <div className="quiz-options">
          {current.options.map((opt, i) => (
            <button
              key={i}
              className={`quiz-option ${selected === i ? "selected" : ""}`}
              onClick={() => setSelected(i)}
            >
              {opt}
            </button>
          ))}
        </div>
        <button className="quiz-next" disabled={selected === null} onClick={handleNext}>
          {index === total - 1 ? "Finish" : "Next"}
        </button>
      </div>
    );
  }

  return (
    <div className="quiz-results">
      <h2>
        {data.title} — Round {round} results
      </h2>
      <p className="quiz-score">
        {score} / {total} correct
      </p>
      <ul className="quiz-review">
        {pool.map((q) => {
          const yourAnswer = answers[q.id];
          const isCorrect = yourAnswer === q.correctIndex;
          return (
            <li key={q.id} className={isCorrect ? "correct" : "incorrect"}>
              <p className="quiz-review-q">{q.question}</p>
              <p>
                Your answer: {q.options[yourAnswer] ?? "(skipped)"} {isCorrect ? "✅" : "❌"}
              </p>
              {!isCorrect && <p>Correct answer: {q.options[q.correctIndex]}</p>}
              <p className="quiz-explanation">{q.explanation}</p>
            </li>
          );
        })}
      </ul>
      <div className="quiz-actions">
        {score < total && (
          <button onClick={handleRetestWrong}>
            Retest {total - score} wrong answer{total - score > 1 ? "s" : ""}
          </button>
        )}
        <button onClick={handleStartOver}>Start over</button>
        <button onClick={onReset} className="link-btn">
          New topic
        </button>
      </div>
    </div>
  );
}

export default QuizView;
