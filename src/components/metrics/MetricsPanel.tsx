import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MetricSnapshot, SimulationMetrics } from "../../types/simulation";

const metricHelp: Record<string, string> = {
  "Data staleness": "How old the score shown in the browser is compared with the latest score on the server.",
  "Server load": "How much of the server request capacity this polling setup is consuming.",
  "User satisfaction": "A combined signal for freshness, reliability and responsiveness.",
  "Battery usage": "An estimate of client-side battery impact from repeated background network activity.",
};

export function MetricsPanel({ metrics, history }: { metrics: SimulationMetrics; history: MetricSnapshot[] }) {
  return (
    <section className="panel rounded-lg p-5">
      <h2 className="font-black text-white">Live system metrics</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Metric label="Requests/min" value={metrics.requestsPerMinute.toLocaleString()} />
        <Metric label="Active requests" value={metrics.activeRequests.toString()} />
        <Metric label="Successful" value={metrics.successfulRequests.toLocaleString()} />
        <Metric label="Failed" value={metrics.failedRequests.toLocaleString()} />
        <Metric label="Changed" value={metrics.changedResponses.toLocaleString()} />
        <Metric label="Unchanged" value={metrics.unchangedResponses.toLocaleString()} />
        <Metric label="Average latency" value={`${metrics.averageLatencyMs}ms`} />
        <Metric label="Data staleness" value={`${(metrics.averageDataStalenessMs / 1_000).toFixed(1)}s`} />
        <Metric label="Server load" value={`${metrics.serverLoadPercentage}%`} />
        <Metric label="Bandwidth" value={`${metrics.bandwidthKb.toLocaleString()}KB/min`} />
        <Metric label="Estimated cost" value={`$${metrics.estimatedCost}`} />
        <Metric label="Battery usage" value={`${metrics.batteryImpact}%`} />
      </div>
      <div className="mt-4 rounded border border-slate-700/70 bg-slate-950/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-200">Requests, load and failures</span>
          <span className="text-sm font-black text-emerald-300">{metrics.userSatisfaction}% UX</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="requests" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.18)" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#020617", border: "1px solid #334155", color: "#e2e8f0" }} />
              <Area type="monotone" dataKey="requestsPerMinute" stroke="#22d3ee" fill="url(#requests)" />
              <Area type="monotone" dataKey="serverLoadPercentage" stroke="#f59e0b" fill="transparent" />
              <Area type="monotone" dataKey="failures" stroke="#fb7185" fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-slate-700/70 bg-slate-950/50 p-3" title={metricHelp[label] ?? label}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-black text-white">{value}</p>
    </div>
  );
}
