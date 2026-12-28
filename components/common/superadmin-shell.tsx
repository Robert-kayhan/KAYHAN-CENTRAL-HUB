"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { defaultMembers, defaultRoles, moduleForPath, normalizeRoles, permissionFor, type Member, type Role, type Session } from "./access-control";

const groups = [
  { name: "Overview", links: [{ label: "Dashboard", href: "/dashboard", icon: "▦" }, { label: "General enquiries", href: "/enquiries", icon: "▱" }] },
  { name: "Sales", links: [{ label: "Orders", href: "/orders", icon: "＄" }, { label: "Sales reports", href: "/reports/sales", icon: "▥" }] },
  {
    name: "Catalogue", links: [{ label: "Products", href: "/products", icon: "◇" },
    { label: "Vehicles", href: "/vehicles", icon: "▱" },
    { label: "Categories", href: "/categories", icon: "▤" },
    { label: "Variations", href: "/variation", icon: "☷" },
    { label: "Add-ons", href: "/add-ons", icon: "♧" },
    { label: "Discounts", href: "/promotions", icon: "%" }]
  },
  { name: "Customers", links: [{ label: "Users", href: "/users", icon: "♙" }, { label: "Wholesale requests", href: "/wholesale-requests", icon: "▣" }] },
  { name: "Seo", links: [{ label: "Redirect url", href: "/redirect-url", icon: "⌕" }, { label: "Blogs", href: "/blogs", icon: "▤" }] },
  { name: "Administration", links: [{ label: "Platforms", href: "/platfrom", icon: "▣" }, { label: "Audit log", href: "/audit", icon: "◷" }, { label: "API keys", href: "/api-keys", icon: "⌘" }, { label: "Team & permissions", href: "/team", icon: "♙" }] },
];

export function SuperadminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [identity, setIdentity] = useState<{ checked: boolean; member: Member | null; role: Role | null }>({ checked: false, member: null, role: null });

  useEffect(() => {
    if (pathname === "/team/login") return;
    let member: Member | null = null;
    let role: Role | null = null;
    try {
      const session = JSON.parse(localStorage.getItem("northstar-session") ?? "null") as Session | null;
      const members = JSON.parse(localStorage.getItem("northstar-team") ?? JSON.stringify(defaultMembers)) as Member[];
      const roles = normalizeRoles(JSON.parse(localStorage.getItem("northstar-roles") ?? JSON.stringify(defaultRoles)) as Role[]);
      member = session ? members.find(item => item.id === session.memberId && item.active) ?? null : null;
      role = member ? roles.find(item => item.id === member?.roleId) ?? null : null;
      if (member && !role) member = null;
    } catch { member = null; role = null; }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIdentity({ checked: true, member, role });
    if (!member) { localStorage.removeItem("northstar-session"); router.replace("/team/login"); }
  }, [pathname, router]);

  if (pathname === "/team/login") return <>{children}</>;
  if (!identity.checked || !identity.member || !identity.role) return <div className="grid min-h-screen place-items-center bg-slate-50 text-xs text-slate-500">Loading your workspace…</div>;
  const visibleGroups = groups.map(group => ({ ...group, links: group.links.filter(item => { const section = moduleForPath(item.href); return section ? permissionFor(identity.member!, identity.role!, section).view : false; }) })).filter(group => group.links.length > 0);
  const currentModule = moduleForPath(pathname);
  const canViewCurrent = currentModule ? permissionFor(identity.member, identity.role, currentModule).view : true;
  function signOut() { localStorage.removeItem("northstar-session"); setIdentity({ checked: true, member: null, role: null }); router.replace("/team/login"); }

  if (!canViewCurrent) return <div className="min-h-screen bg-slate-50 text-slate-900 md:flex"><aside className="hidden w-56 border-r border-slate-200 bg-white p-4 md:block"><b>{identity.member.name}</b><p className="mt-1 text-xs text-slate-500">{identity.role.name}</p><button onClick={signOut} className="mt-6 text-xs text-indigo-700">Sign out</button></aside><main className="grid flex-1 place-items-center p-6"><section className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center"><span className="text-3xl text-amber-500">⊘</span><h1 className="mt-3 text-lg font-semibold">You don&apos;t have access to this page</h1><p className="mt-2 text-xs leading-5 text-slate-500">Your {identity.role.name} role doesn&apos;t have permission to view this section. Ask an administrator to update your role.</p><button onClick={() => router.push("/dashboard")} className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">Go to dashboard</button></section></main></div>;

  return <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white px-4 py-3 md:fixed md:inset-y-0 md:w-56 md:overflow-y-auto md:border-b-0 md:border-r md:px-3 md:py-5">
      <Link href="/dashboard" className="mb-5 flex items-center gap-2 px-2 font-semibold tracking-tight"><span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">N</span><span>northstar<small className="block text-[8px] font-normal tracking-[1.5px] text-slate-400">COMMERCE OS</small></span></Link>
      <div className="mb-5 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-2"><span className="grid h-7 w-7 place-items-center rounded bg-indigo-100 text-xs font-semibold text-indigo-700">N</span><span className="text-xs font-medium">Northstar Group<small className="block pt-1 text-[10px] font-normal text-slate-400">Central workspace</small></span></div>
      <nav className="flex flex-wrap gap-1 md:flex-col">{visibleGroups.map(group => { const active = group.links.some(item => pathname === item.href || pathname.startsWith(`${item.href}/`)); const expanded = open[group.name] ?? active; return <section key={group.name} className="w-full"><button type="button" aria-expanded={expanded} onClick={() => setOpen(current => ({ ...current, [group.name]: !expanded }))} className="mb-1 mt-4 flex w-full items-center justify-between px-2 text-left text-[9px] font-bold uppercase tracking-[1.3px] text-slate-400 hover:text-slate-600"><span>{group.name}</span><span className={`text-xs transition-transform ${expanded ? "rotate-180" : ""}`}>⌄</span></button>{expanded && group.links.map(item => <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-xs ${pathname === item.href || pathname.startsWith(`${item.href}/`) ? "bg-indigo-50 font-semibold text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}><span className="w-4 text-center">{item.icon}</span>{item.label}</Link>)}</section> })}</nav>
      <div className="mt-5 hidden border-t border-slate-100 pt-4 md:mt-auto md:block"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-teal-50 text-[10px] font-semibold text-teal-800">{identity.member.name.split(" ").map(part => part[0]).slice(0, 2).join("")}</span><span className="min-w-0 flex-1 text-[11px] font-semibold">{identity.member.name}<small className="mt-1 block text-[10px] font-normal text-slate-400">{identity.role.name}</small></span><button type="button" onClick={signOut} className="text-[10px] font-medium text-slate-500 hover:text-rose-600">Sign out</button></div></div>
    </aside>
    <div className="min-w-0 flex-1 md:ml-56"><header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7"><div className="text-[11px] text-slate-400">Workspace <span className="px-2 text-slate-300">/</span><b className="font-medium text-slate-700">{groups.flatMap(group => group.links).find(item => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label ?? "Admin"}</b></div><button type="button" aria-label="Notifications" className="relative rounded-full border border-slate-200 px-2 py-1 text-sm text-slate-600">♧<i className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-400" /></button></header><main>{children}</main></div>
  </div>;
}
