"use client";

import { useEffect, useState } from "react";
import { FileBarChart, TrendingUp, TrendingDown, Lightbulb } from "lucide-react";

type ReportData = {
  overallSentiment: number;
  summary: string;
  topComplaints: { theme: string; count: number; examples: string[] }[];
  topPraise: { theme: string; count: number; examples: string[] }[];
  recommendations: string[];
  stats: { total: number; positive: number; neutral: number; negative: number; avgRating: number | null };
};

type Report = {
  id: number;
  summaryJson: ReportData;
  generatedAt: string;
  business: { name: string };
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);

  useEffect(() => {
    fetch("/api/reports").then((r) => r.json()).then(setReports);
  }, []);

  const data = selected?.summaryJson;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Reportes</h2>

      {!selected ? (
        <div className="grid gap-3">
          {reports.map((r) => (
            <button key={r.id} onClick={() => setSelected(r)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-left hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileBarChart size={20} className="text-blue-400" />
                  <div>
                    <h3 className="font-medium">{r.business.name}</h3>
                    <p className="text-xs text-zinc-500">{new Date(r.generatedAt).toLocaleDateString("es-AR")}</p>
                  </div>
                </div>
                <span className="text-sm text-zinc-400">{r.summaryJson.stats?.total || 0} reseñas</span>
              </div>
            </button>
          ))}
          {reports.length === 0 && (
            <p className="text-zinc-500 text-sm text-center py-8">
              Sin reportes aún. Los reportes se generan semanalmente cuando hay reseñas nuevas.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <button onClick={() => setSelected(null)} className="text-sm text-blue-400 hover:text-blue-300">
            Volver a reportes
          </button>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-1">{selected.business.name}</h3>
            <p className="text-xs text-zinc-500 mb-4">{new Date(selected.generatedAt).toLocaleDateString("es-AR")}</p>
            <p className="text-sm text-zinc-300">{data?.summary}</p>
          </div>

          {data?.stats && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: "Total", value: data.stats.total, color: "text-white" },
                { label: "Positivas", value: data.stats.positive, color: "text-green-400" },
                { label: "Neutrales", value: data.stats.neutral, color: "text-yellow-400" },
                { label: "Negativas", value: data.stats.negative, color: "text-red-400" },
                { label: "Rating", value: data.stats.avgRating?.toFixed(1) || "—", color: "text-blue-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-zinc-500">{label}</p>
                </div>
              ))}
            </div>
          )}

          {data?.topComplaints && data.topComplaints.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h4 className="font-medium flex items-center gap-2 mb-3">
                <TrendingDown size={16} className="text-red-400" /> Principales quejas
              </h4>
              <div className="space-y-2">
                {data.topComplaints.map((c) => (
                  <div key={c.theme} className="bg-zinc-800 rounded-lg p-3">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{c.theme}</span>
                      <span className="text-xs text-zinc-500">{c.count} menciones</span>
                    </div>
                    <p className="text-xs text-zinc-400 italic">"{c.examples[0]}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data?.topPraise && data.topPraise.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h4 className="font-medium flex items-center gap-2 mb-3">
                <TrendingUp size={16} className="text-green-400" /> Lo más elogiado
              </h4>
              <div className="space-y-2">
                {data.topPraise.map((p) => (
                  <div key={p.theme} className="bg-zinc-800 rounded-lg p-3">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{p.theme}</span>
                      <span className="text-xs text-zinc-500">{p.count} menciones</span>
                    </div>
                    <p className="text-xs text-zinc-400 italic">"{p.examples[0]}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data?.recommendations && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h4 className="font-medium flex items-center gap-2 mb-3">
                <Lightbulb size={16} className="text-yellow-400" /> Recomendaciones
              </h4>
              <ul className="space-y-2">
                {data.recommendations.map((r, i) => (
                  <li key={i} className="text-sm text-zinc-300 flex gap-2">
                    <span className="text-blue-400 font-bold">{i + 1}.</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
