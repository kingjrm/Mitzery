"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0D0A14",
          color: "#F2EFF5",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#E5B85A",
            marginBottom: "12px",
          }}
        >
          MITZUKI // EXE
        </p>
        <h1 style={{ fontSize: "32px", margin: "0 0 12px" }}>
          Something went unexpectedly wrong
        </h1>
        <p
          style={{
            fontSize: "14px",
            color: "#B8AFC9",
            maxWidth: "420px",
            lineHeight: 1.6,
            margin: "0 0 24px",
          }}
        >
          The shrine encountered a temporary interruption. Please try reloading
          below.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            backgroundColor: "#7C3AED",
            color: "#F2EFF5",
            border: "2px solid #F2EFF5",
            padding: "12px 28px",
            fontSize: "14px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          Reload Shrine
        </button>
      </body>
    </html>
  );
}
