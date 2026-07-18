import { useState } from "react";

const beginnerCode = `import { useEffect, useState } from "react";

interface ScoreResponse {
  score: string;
  changed: boolean;
}

export function Scoreboard() {
  const [score, setScore] = useState("0/0");

  useEffect(() => {
    const fetchScore = async () => {
      const response = await fetch("/api/score");
      const data: ScoreResponse = await response.json();
      setScore(data.score);
    };

    fetchScore();
    const intervalId = window.setInterval(fetchScore, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  return <h1>{score}</h1>;
}`;

const productionCode = `useEffect(() => {
  let active = true;
  let inFlight = false;
  let controller: AbortController | null = null;

  async function fetchScore() {
    if (document.hidden || inFlight) return;

    controller?.abort();
    controller = new AbortController();
    inFlight = true;

    try {
      const response = await fetch("/api/score", {
        signal: controller.signal,
      });
      const data: ScoreResponse = await response.json();
      if (active) setScore(data.score);
    } finally {
      inFlight = false;
    }
  }

  const intervalId = window.setInterval(fetchScore, 5000);
  document.addEventListener("visibilitychange", fetchScore);

  return () => {
    active = false;
    controller?.abort();
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", fetchScore);
  };
}, []);`;

export function CodeLearningPanel({ conceptSummary }: { conceptSummary: string }) {
  const [tab, setTab] = useState<"beginner" | "production" | "explanation">("beginner");

  return (
    <section className="panel rounded-lg p-5">
      <div className="mb-4 flex flex-wrap gap-2">
        {(["beginner", "production", "explanation"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`rounded px-3 py-2 text-sm font-bold capitalize ${
              tab === item ? "bg-cyan-300 text-slate-950" : "border border-slate-600 text-slate-300"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      {tab === "explanation" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Explainer title="What happened" body="The browser initiated every request. The server responded even when the score did not change, which is why unchanged responses matter." />
          <Explainer title="What short polling means" body="Short polling is a technique where the browser sends requests at regular intervals to check whether the server has new information." />
          <Explainer title="Why it worked" body={conceptSummary} />
          <Explainer title="What could go wrong" body="Very short intervals create unnecessary requests, stale responses may overlap and failing servers can trigger retry storms." />
          <Explainer title="Production example" body="Order status, deployment progress, notification count, payment status and cricket scoreboards can all use cautious polling." />
          <Explainer title="When not to use it" body="Highly realtime experiences are often better with Server-Sent Events or WebSockets." />
        </div>
      ) : (
        <pre className="max-h-96 overflow-auto rounded border border-slate-700 bg-black/70 p-4 text-sm leading-6 text-cyan-50">
          <code>{tab === "beginner" ? beginnerCode : productionCode}</code>
        </pre>
      )}
    </section>
  );
}

function Explainer({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded border border-slate-700 bg-slate-950/50 p-4">
      <h3 className="font-black text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
    </div>
  );
}
