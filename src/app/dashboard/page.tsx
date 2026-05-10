import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Building2, Star, TrendingUp, AlertTriangle } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const userId = Number(session!.user.id);

  const [businessCount, reviewCount, avgRating, negativeCount] = await Promise.all([
    prisma.business.count({ where: { userId } }),
    prisma.review.count({ where: { business: { userId } } }),
    prisma.review.aggregate({ where: { business: { userId }, rating: { not: null } }, _avg: { rating: true } }),
    prisma.review.count({ where: { business: { userId }, sentimentLabel: "negative" } }),
  ]);

  const stats = [
    { label: "Negocios", value: businessCount, icon: Building2, color: "text-blue-400" },
    { label: "Reseñas", value: reviewCount, icon: Star, color: "text-yellow-400" },
    { label: "Rating promedio", value: avgRating._avg.rating?.toFixed(1) || "—", icon: TrendingUp, color: "text-green-400" },
    { label: "Negativas", value: negativeCount, icon: AlertTriangle, color: "text-red-400" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-400">{label}</span>
              <Icon size={18} className={color} />
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
