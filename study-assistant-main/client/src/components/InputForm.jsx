import { useState } from "react";

const MAX_LEN = 6000;

function InputForm({ onSubmit, disabled }) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("flashcards");
  const [count, setCount] = useState(8);

  const trimmedLength = input.trim().length;
  const canSubmit = trimmedLength > 0 && trimmedLength <= MAX_LEN && !disabled;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({ input: input.trim(), mode, count });
  };

  return (
    <form className="input-form" onSubmit={handleSubmit}>
      <label htmlFor="notes">Paste your notes, or describe a topic</label>
      <textarea
        id="notes"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="e.g. The French Revolution: causes, key events 1789-1799, major figures..."
        rows={6}
        maxLength={MAX_LEN}
        disabled={disabled}
      />
      <div className="input-form-row">
        <div className="mode-toggle" role="radiogroup" aria-label="Study mode">
          <button
            type="button"
            className={mode === "flashcards" ? "active" : ""}
            aria-pressed={mode === "flashcards"}
            onClick={() => setMode("flashcards")}
            disabled={disabled}
          >
            Flashcards
          </button>
          <button
            type="button"
            className={mode === "quiz" ? "active" : ""}
            aria-pressed={mode === "quiz"}
            onClick={() => setMode("quiz")}
            disabled={disabled}
          >
            Quiz
          </button>
        </div>
        <label className="count-field">
          Count
          <input
            type="number"
            min={3}
            max={15}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            disabled={disabled}
          />
        </label>
      </div>
      <button type="submit" className="generate-btn" disabled={!canSubmit}>
        {disabled ? "Generating…" : `Generate ${mode === "quiz" ? "quiz" : "flashcards"}`}
      </button>
      <div className="char-count">
        {trimmedLength}/{MAX_LEN}
      </div>
    </form>
  );
}

export default InputForm;
