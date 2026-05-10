"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Star } from "lucide-react";

type Alert = {
  id: number;
  type: string;
  sentAt: string;
  review: {
    text: string;
    rating: number | null;
    platform: string;
    author: string | null;
    business: { name: string };
  };
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    fetch("/api/alerts").then((r) => r.json()).then(setAlerts);
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Alertas</h2>
      <div className="grid gap-3">
        {alerts.map((a) => (
          <div key={a.id} className="bg-zinc-900 border border-red-900/30 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-red-400" />
                <span className="text-sm font-medium">{a.review.business.name}</span>
                <span className="text-xs text-zinc-500 capitalize">({a.review.platform})</span>
              </div>
              <div className="flex items-center gap-2">
                {a.review.rating && (
                  <span className="flex items-center gap-1 text-xs text-red-400">
                    <Star size={12} /> {a.review.rating}
                  </span>
                )}
                <span className="text-xs text-zinc-500">
                  {new Date(a.sentAt).toLocaleDateString("es-AR")}
                </span>
              </div>
            </div>
            <p className="text-sm text-zinc-300">{a.review.text}</p>
            {a.review.author && (
              <p className="text-xs text-zinc-500 mt-1">— {a.review.author}</p>
            )}
          </div>
        ))}
        {alerts.length === 0 && (
          <p className="text-zinc-500 text-sm text-center py-8">
            Sin alertas. Cuando se detecten reseñas negativas, aparecerán aquí.
          </p>
        )}
      </div>
    </div>
  );
}
