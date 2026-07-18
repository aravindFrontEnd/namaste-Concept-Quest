import { Award, RotateCcw, Star } from "lucide-react";
import type { CompletionResult } from "../../../simulation/scoring/shortPollingScoring";

export function CompletionModal({
  open,
  result,
  onClose,
  onRetry,
  onNext,
}: {
  open: boolean;
  result: CompletionResult;
  onClose: () => void;
  onRetry: () => void;
  onNext: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur">
      <div className="panel w-full max-w-2xl rounded-lg p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded bg-emerald-300/15 text-emerald-200">
            <Award aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-emerald-200">Mission complete</p>
            <h2 className="text-3xl font-black text-white">Architecture Score: {result.score}/100</h2>
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          {Array.from({ length: result.score >= 90 ? 3 : result.score >= 75 ? 2 : 1 }).map((_, index) => (
            <Star key={index} className="fill-amber-300 text-amber-300" aria-hidden="true" />
          ))}
        </div>
        <div className="mt-5 rounded border border-slate-700 bg-slate-950/50 p-4">
          <h3 className="font-black text-white">Run feedback</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
            {(result.feedback.length > 0 ? result.feedback : ["Your configuration balanced correctness and operational tradeoffs."]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-2 rounded border border-slate-600 px-4 py-3 font-bold text-slate-200"
          >
            <RotateCcw size={17} aria-hidden="true" />
            Retry mission
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-600 px-4 py-3 font-bold text-slate-200"
          >
            Review run
          </button>
          <button
            type="button"
            onClick={onNext}
            className="rounded bg-cyan-300 px-4 py-3 font-black text-slate-950"
          >
            Next level
          </button>
        </div>
      </div>
    </div>
  );
}
