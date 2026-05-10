"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Building2, FileBarChart, Bell, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/businesses", label: "Negocios", icon: Building2 },
  { href: "/dashboard/reports", label: "Reportes", icon: FileBarChart },
  { href: "/dashboard/alerts", label: "Alertas", icon: Bell },
  { href: "/dashboard/settings", label: "Config", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex flex-col w-60 bg-zinc-900 border-r border-zinc-800 p-4 gap-1">
      <h1 className="text-xl font-bold text-blue-500 mb-6 px-3">ReviewPulse</h1>
      {links.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href}
          className={cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
            pathname === href ? "bg-blue-600/20 text-blue-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800")}>
          <Icon size={18} />
          {label}
        </Link>
      ))}
    </aside>
  );
}
