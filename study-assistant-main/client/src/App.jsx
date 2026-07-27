import { useCallback, useRef, useState } from "react";
import InputForm from "./components/InputForm";
import LoadingState from "./components/LoadingState";
import ErrorState from "./components/ErrorState";
import EmptyState from "./components/EmptyState";
import FlashcardDeck from "./components/FlashcardDeck";
import QuizView from "./components/QuizView";
import { generateStudyMaterial, ApiError } from "./api";
import "./App.css";

function App() {
  const [status, setStatus] = useState("idle"); // idle | loading | error | success
  const [data, setData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastMode, setLastMode] = useState("flashcards");
  const [lastSubmission, setLastSubmission] = useState(null);

  // Guards against a slow, superseded request overwriting a newer one:
  // we abort the in-flight network call AND check the request id before
  // committing any response to state.
  const requestIdRef = useRef(0);
  const abortRef = useRef(null);

  const runGenerate = useCallback(async (submission) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    setStatus("loading");
    setErrorMessage("");
    setLastMode(submission.mode);
    setLastSubmission(submission);

    try {
      const result = await generateStudyMaterial({ ...submission, signal: controller.signal });
      if (requestIdRef.current !== requestId) return; // a newer request has since started
      setData(result);
      setStatus("success");
    } catch (err) {
      if (err.name === "AbortError") return; // superseded — the newer request owns the UI now
      if (requestIdRef.current !== requestId) return;
      setStatus("error");
      setErrorMessage(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      );
    }
  }, []);

  const handleRetry = () => {
    if (lastSubmission) runGenerate(lastSubmission);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    requestIdRef.current++;
    setStatus("idle");
    setData(null);
    setErrorMessage("");
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Study Assistant</h1>
        <p>Paste notes or a topic. Get flashcards or a quiz you can actually study with.</p>
      </header>

      <InputForm onSubmit={runGenerate} disabled={status === "loading"} />

      <main className="app-main">
        {status === "idle" && <EmptyState />}
        {status === "loading" && <LoadingState mode={lastMode} />}
        {status === "error" && <ErrorState message={errorMessage} onRetry={handleRetry} />}
        {status === "success" &&
          data &&
          (data.type === "quiz" ? (
            <QuizView data={data} onReset={handleReset} />
          ) : (
            <FlashcardDeck data={data} onReset={handleReset} />
          ))}
      </main>
    </div>
  );
}

export default App;
