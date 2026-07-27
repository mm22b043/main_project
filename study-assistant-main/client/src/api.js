const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8787";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function generateStudyMaterial({ input, mode, count, signal }) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input, mode, count }),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Couldn't reach the server. Is it running?", 0);
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // response wasn't JSON at all
  }

  if (!response.ok) {
    throw new ApiError(body?.error || `Request failed (${response.status}).`, response.status);
  }
  return body;
}
