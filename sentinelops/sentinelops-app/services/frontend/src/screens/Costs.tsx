import { useEffect, useState } from "react";

const MOCK_BY_NAMESPACE: Record<string, number> = {
  prod: 68200,
  staging: 29500,
  observability: 16800,
  kube_system: 9500,
};

const MOCK_SAVINGS = [
  {
    recommendation: "Downscale staging workloads outside business hours (KEDA cron trigger)",
    saving_pct: 18,
    saving_inr: "22,320 INR/mo",
  },
  {
    recommendation: "Right-size orders-service memory request from 1Gi to 512Mi (P99 at 380Mi)",
    saving_pct: 12,
    saving_inr: "14,880 INR/mo",
  },
  {
    recommendation: "Migrate non-critical batch jobs to spot instances",
    saving_pct: 8,
    saving_inr: "9,920 INR/mo",
  },
];

export default function Costs() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/costs")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .catch(() => {});
  }, []);

  const byNamespace: Record<string, number> =
    data?.by_namespace && Object.keys(data.by_namespace).length > 0
      ? data.by_namespace
      : MOCK_BY_NAMESPACE;

  const savings = Array.isArray(data?.top_savings) && data.top_savings.length > 0
    ? data.top_savings
    : MOCK_SAVINGS;

  const monthlyCost = data?.monthly_cost ?? "124,000";
  const savingsVsFixed = data?.savings_vs_fixed ?? "23";
  const totalNs = Object.values(byNamespace).reduce((a, b) => a + b, 0);

  return (
    <div className="p-6 max-w-5xl">
      {/* Page header */}
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold">
          Cost &amp; Capacity (FinOps)
        </h2>
        <p className="mt-1 text-sm font-semibold opacity-80">
          OpenCost cluster spend, KEDA autoscaling savings, and multi-cloud capacity headroom. All figures in INR.
        </p>
      </div>

      {/* KPI stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mb-8">
        {/* Monthly Cost */}
        <div className="card relative overflow-hidden border-t-2 border-blue-600">
          <span className="absolute top-3 right-3 text-xl opacity-40">💰</span>
          <p className="text-xs font-bold uppercase tracking-widest opacity-70">
            Monthly Cost
          </p>
          <p className="mt-2 text-2xl font-black">
            {monthlyCost} INR
          </p>
          <p className="mt-1 text-xs font-semibold opacity-70">this billing period</p>
        </div>

        {/* Savings vs Fixed */}
        <div className="card relative overflow-hidden border-t-2 border-green-600">
          <span className="absolute top-3 right-3 text-xl opacity-40">📉</span>
          <p className="text-xs font-bold uppercase tracking-widest opacity-70">
            Savings vs Fixed
          </p>
          <p className="mt-2 text-2xl font-black text-green-600">{savingsVsFixed}%</p>
          <p className="mt-1 text-xs font-semibold opacity-70">vs reserved baseline</p>
        </div>

        {/* KEDA Events */}
        <div className="card relative overflow-hidden border-t-2 border-purple-600">
          <span className="absolute top-3 right-3 text-xl opacity-40">⚡</span>
          <p className="text-xs font-bold uppercase tracking-widest opacity-70">
            KEDA Autoscale
          </p>
          <p className="mt-2 text-2xl font-black">47</p>
          <p className="mt-1 text-xs font-semibold opacity-70">events this week</p>
        </div>

        {/* Nodes Active */}
        <div className="card relative overflow-hidden border-t-2 border-blue-500">
          <span className="absolute top-3 right-3 text-xl opacity-40">📊</span>
          <p className="text-xs font-bold uppercase tracking-widest opacity-70">
            Nodes Active
          </p>
          <p className="mt-2 text-2xl font-black">3/5</p>
          <p className="mt-1 text-xs font-semibold opacity-70">2 on standby</p>
        </div>
      </div>

      {/* Cost by namespace */}
      <div className="card mb-6 max-w-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold">
            Cost by Namespace
          </h3>
          <span className="text-xs font-bold">
            Total: {totalNs.toLocaleString("en-IN")} INR
          </span>
        </div>
        <div className="stack gap-4">
          {Object.entries(byNamespace)
            .sort(([, a], [, b]) => b - a)
            .map(([ns, cost]) => {
              const pct = Math.round((cost / totalNs) * 100);
              return (
                <div key={ns}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-bold capitalize">{ns}</span>
                    <span className="text-sm font-bold">{cost.toLocaleString("en-IN")} INR</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-0.5 text-right text-xs font-semibold opacity-70">{pct}% of total spend</p>
                </div>
              );
            })}
        </div>
      </div>

      {/* Top savings recommendations */}
      <div className="max-w-2xl">
        <h3 className="mb-3 text-base font-extrabold">
          Top Savings Recommendations
        </h3>
        <div className="stack gap-3">
          {savings.map((s: any, i: number) => (
            <div
              key={i}
              className="card flex items-start gap-3 pl-4 border-l-4 border-l-green-600"
            >
              <span className="mt-0.5 text-lg">💡</span>
              <div className="flex-1">
                <p className="text-sm font-bold">{s.recommendation}</p>
                {s.saving_inr && (
                  <p className="text-xs font-semibold opacity-80 mt-0.5">
                    Projected reduction: <strong>{s.saving_inr}</strong>
                  </p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-1 text-xs font-extrabold text-green-800">
                Save {s.saving_pct}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
