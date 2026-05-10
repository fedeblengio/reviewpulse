"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Globe, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type ReviewSource = { id: number; url: string; platform: string };
type Business = {
  id: number;
  name: string;
  category: string | null;
  sources: ReviewSource[];
  _count: { reviews: number; reports: number };
};

const platformColors: Record<string, string> = {
  google: "text-red-400",
  mercadolibre: "text-yellow-400",
  tripadvisor: "text-green-400",
  facebook: "text-blue-400",
};

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [addingSourceTo, setAddingSourceTo] = useState<number | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");

  useEffect(() => {
    fetch("/api/businesses").then((r) => r.json()).then(setBusinesses);
  }, []);

  const createBusiness = async () => {
    if (!name.trim()) return;
    const res = await fetch("/api/businesses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category: category || null }),
    });
    if (res.ok) {
      const b = await res.json();
      setBusinesses((prev) => [{ ...b, sources: [], _count: { reviews: 0, reports: 0 } }, ...prev]);
      setName("");
      setCategory("");
      setShowCreate(false);
      toast.success("Negocio creado");
    }
  };

  const addSource = async (businessId: number) => {
    if (!sourceUrl.trim()) return;
    const res = await fetch(`/api/businesses/${businessId}/sources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: sourceUrl }),
    });
    if (res.ok) {
      const source = await res.json();
      setBusinesses((prev) =>
        prev.map((b) => b.id === businessId ? { ...b, sources: [...b.sources, source] } : b)
      );
      setSourceUrl("");
      setAddingSourceTo(null);
      toast.success("Fuente agregada");
    } else {
      const err = await res.json();
      toast.error(err.error);
    }
  };

  const deleteSource = async (businessId: number, sourceId: number) => {
    await fetch(`/api/businesses/${businessId}/sources`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceId }),
    });
    setBusinesses((prev) =>
      prev.map((b) => b.id === businessId ? { ...b, sources: b.sources.filter((s) => s.id !== sourceId) } : b)
    );
    toast.success("Fuente eliminada");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Negocios</h2>
        <button onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm">
          <Plus size={16} /> Nuevo negocio
        </button>
      </div>

      {showCreate && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
          <input type="text" placeholder="Nombre del negocio" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
          <input type="text" placeholder="Categoría (ej: restaurante, hotel...)" value={category} onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
          <div className="flex gap-2">
            <button onClick={createBusiness} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm">Crear</button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm">Cancelar</button>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {businesses.map((b) => (
          <div key={b.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg">{b.name}</h3>
                {b.category && <span className="text-xs text-zinc-500">{b.category}</span>}
              </div>
              <div className="flex gap-3 text-xs text-zinc-500">
                <span>{b._count.reviews} reseñas</span>
                <span>{b._count.reports} reportes</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-zinc-500 font-medium">Fuentes de reseñas:</p>
              {b.sources.map((s) => (
                <div key={s.id} className="flex items-center justify-between bg-zinc-800 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Globe size={14} className={platformColors[s.platform] || "text-zinc-400"} />
                    <span className="text-sm capitalize">{s.platform}</span>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white">
                      <ExternalLink size={12} />
                    </a>
                  </div>
                  <button onClick={() => deleteSource(b.id, s.id)} className="text-zinc-500 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {b.sources.length === 0 && <p className="text-xs text-zinc-600">Sin fuentes. Agrega URLs de Google Maps, MercadoLibre, etc.</p>}

              {addingSourceTo === b.id ? (
                <div className="flex gap-2">
                  <input type="url" placeholder="URL de Google Maps, MercadoLibre, TripAdvisor..." value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    className="flex-1 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
                  <button onClick={() => addSource(b.id)} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm">Agregar</button>
                </div>
              ) : (
                <button onClick={() => setAddingSourceTo(b.id)}
                  className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                  <Plus size={12} /> Agregar fuente
                </button>
              )}
            </div>
          </div>
        ))}
        {businesses.length === 0 && !showCreate && (
          <p className="text-zinc-500 text-sm text-center py-8">Sin negocios. Agrega uno para empezar a analizar reseñas.</p>
        )}
      </div>
    </div>
  );
}
