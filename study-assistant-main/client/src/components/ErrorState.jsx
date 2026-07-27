function ErrorState({ message, onRetry }) {
  return (
    <div className="state-panel error-state" role="alert">
      <p className="error-title">Something went wrong.</p>
      <p className="error-message">{message}</p>
      <button onClick={onRetry}>Try again</button>
    </div>
  );
}

export default ErrorState;
