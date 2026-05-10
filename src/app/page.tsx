import Link from "next/link";
import { Star, BarChart3, Bell, Brain, Globe, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <h1 className="text-xl font-bold text-blue-500">ReviewPulse</h1>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors">Entrar</Link>
          <Link href="/login" className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 rounded-lg font-medium">Empezar gratis</Link>
        </div>
      </nav>

      <section className="text-center px-6 py-24 max-w-4xl mx-auto">
        <div className="inline-block px-3 py-1 bg-blue-600/20 text-blue-400 text-xs rounded-full mb-6">
          Análisis de reseñas con IA
        </div>
        <h2 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
          Entendé lo que tus clientes dicen de vos —{" "}
          <span className="text-blue-500">automáticamente</span>
        </h2>
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-8">
          Analizamos tus reseñas de Google Maps, MercadoLibre y TripAdvisor con IA.
          Recibí reportes semanales con insights accionables.
        </p>
        <Link href="/login" className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-medium text-lg transition-colors">
          Crear cuenta gratis
        </Link>
      </section>

      <section className="px-6 py-20 max-w-6xl mx-auto">
        <h3 className="text-2xl font-bold text-center mb-12">Todo lo que necesitás</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Globe, title: "Multi-plataforma", desc: "Google Maps, MercadoLibre, TripAdvisor y Facebook. Todas tus reseñas en un solo lugar." },
            { icon: Brain, title: "Análisis con IA", desc: "GPT analiza el sentimiento, detecta temas recurrentes y genera insights automáticamente." },
            { icon: BarChart3, title: "Reportes semanales", desc: "Cada lunes recibís un reporte con quejas, elogios y recomendaciones accionables." },
            { icon: Bell, title: "Alertas instantáneas", desc: "Notificación inmediata cuando aparece una reseña negativa para actuar rápido." },
            { icon: Star, title: "Seguimiento de rating", desc: "Monitorea tu rating promedio y la evolución del sentimiento a lo largo del tiempo." },
            { icon: TrendingUp, title: "Recomendaciones", desc: "La IA te sugiere acciones concretas para mejorar basándose en los datos reales." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
              <Icon size={24} className="text-blue-500 mb-4" />
              <h4 className="font-semibold mb-2">{title}</h4>
              <p className="text-sm text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 py-20 max-w-4xl mx-auto">
        <h3 className="text-2xl font-bold text-center mb-12">Precios simples</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Free", price: "$0", features: ["1 negocio", "Análisis básico", "Reporte mensual"], cta: "Empezar gratis", highlight: false },
            { name: "Starter", price: "$19", features: ["5 negocios", "Análisis con IA", "Reportes semanales", "Alertas de negativas"], cta: "Elegir Starter", highlight: true },
            { name: "Pro", price: "$49", features: ["Negocios ilimitados", "Todo de Starter", "Comparación con competidores", "Soporte prioritario"], cta: "Elegir Pro", highlight: false },
          ].map(({ name, price, features, cta, highlight }) => (
            <div key={name} className={`rounded-xl p-6 border ${highlight ? "bg-blue-600/10 border-blue-600/50" : "bg-zinc-900 border-zinc-800"}`}>
              <h4 className="font-semibold mb-1">{name}</h4>
              <p className="text-3xl font-bold mb-4">{price}<span className="text-sm text-zinc-500 font-normal">/mes</span></p>
              <ul className="space-y-2 mb-6">
                {features.map((f) => (
                  <li key={f} className="text-sm text-zinc-400 flex gap-2"><span className="text-blue-500">-</span> {f}</li>
                ))}
              </ul>
              <Link href="/login" className={`block text-center px-4 py-2 rounded-lg text-sm font-medium ${highlight ? "bg-blue-600 hover:bg-blue-700" : "bg-zinc-800 hover:bg-zinc-700"}`}>{cta}</Link>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-800 px-6 py-8 text-center text-sm text-zinc-500">
        <p>ReviewPulse by <span className="text-zinc-400 font-medium">Ubrabyte</span> - {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
