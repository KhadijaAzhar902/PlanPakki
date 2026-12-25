"use client";

export default function ErrorPage() {
  return (
    <main className="stack">
      <h1>That did not work</h1>
      <p role="alert">Something went wrong on our side. What you saved earlier is still there.</p>
      <button type="button" className="button" onClick={() => window.location.reload()}>
        Load the page again
      </button>
    </main>
  );
}
