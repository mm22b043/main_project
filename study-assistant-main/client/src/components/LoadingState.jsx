function LoadingState({ mode }) {
  return (
    <div className="state-panel loading-state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>Generating your {mode === "quiz" ? "quiz" : "flashcards"}… this can take up to 20s.</p>
    </div>
  );
}

export default LoadingState;
