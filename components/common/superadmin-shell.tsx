"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: "◫" },
  { label: "Platforms", href: "/platfrom", icon: "▣" },
  { label: "Products", href: "/products", icon: "◇" },
  { label: "Categories", href: "/categories", icon: "▤" },
  { label: "Vehicles", href: "/vehicles", icon: "▱" },
  { label: "Orders", href: "/orders", icon: "▤" },
  { label: "Audit log", href: "/audit", icon: "◷" },
  { label: "API keys", href: "/api-keys", icon: "⌘" },
  { label: "Coupons & gift cards", href: "/promotions", icon: "%" },
  { label: "Team & permissions", href: "/team", icon: "♙" },
];

export function SuperadminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white px-4 py-3 md:fixed md:inset-y-0 md:w-56 md:overflow-y-auto md:border-b-0 md:border-r md:px-3 md:py-5">
      <Link href="/dashboard" className="mb-5 flex items-center gap-2 px-2 font-semibold tracking-tight"><span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">N</span><span>northstar<small className="block text-[8px] font-normal tracking-[1.5px] text-slate-400">COMMERCE OS</small></span></Link>
      <div className="mb-5 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-2"><span className="grid h-7 w-7 place-items-center rounded bg-indigo-100 text-xs font-semibold text-indigo-700">N</span><span className="text-xs font-medium">Northstar Group<small className="block pt-1 text-[10px] font-normal text-slate-400">Central workspace</small></span></div>
      <p className="mb-2 px-2 text-[9px] font-semibold tracking-[1px] text-slate-400">WORKSPACE</p>
      <nav className="flex flex-wrap gap-1 md:flex-col">{navigation.map(item => <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-xs ${pathname === item.href || pathname.startsWith(`${item.href}/`) ? "bg-indigo-50 font-semibold text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}><span className="w-4 text-center">{item.icon}</span>{item.label}</Link>)}</nav>
      <div className="mt-5 hidden border-t border-slate-100 pt-4 md:mt-auto md:block"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-teal-50 text-[10px] font-semibold text-teal-800">AM</span><span className="text-[11px] font-semibold">Alex Morgan<small className="mt-1 block text-[10px] font-normal text-slate-400">Super admin</small></span></div></div>
    </aside>
    <div className="min-w-0 flex-1 md:ml-56"><header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7"><div className="text-[11px] text-slate-400">Workspace <span className="px-2 text-slate-300">/</span><b className="font-medium text-slate-700">{navigation.find(item => pathname.startsWith(item.href))?.label ?? "Admin"}</b></div><button type="button" aria-label="Notifications" className="relative rounded-full border border-slate-200 px-2 py-1 text-sm text-slate-600">♧<i className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-400"/></button></header><main>{children}</main></div>
  </div>;
}
