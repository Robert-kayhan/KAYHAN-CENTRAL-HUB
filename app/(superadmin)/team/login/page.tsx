"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { defaultMembers, defaultRoles, type Session } from "../../../../components/common/access-control";

type Member = (typeof defaultMembers)[number];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const storedMembers = localStorage.getItem("northstar-team");
      const members = storedMembers ? JSON.parse(storedMembers) as Member[] : defaultMembers;
      if (!storedMembers) localStorage.setItem("northstar-team", JSON.stringify(defaultMembers));
      if (!localStorage.getItem("northstar-roles")) localStorage.setItem("northstar-roles", JSON.stringify(defaultRoles));
      const member = members.find(item => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password && item.active);
      if (!member) { setError("Email or password is incorrect, or this account is disabled."); return; }
      const session: Session = { memberId: member.id, name: member.name, email: member.email, roleId: member.roleId };
      localStorage.setItem("northstar-session", JSON.stringify(session));
      setError("");
      router.replace("/dashboard");
    } catch { setError("Could not read the local team accounts. Open Team & permissions to restore the demo accounts."); }
  }

  return <main className="grid min-h-[calc(100vh-56px)] place-items-center bg-slate-50 p-4"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="mb-6 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white">N</span><div><b className="text-sm text-slate-900">Northstar Commerce</b><small className="mt-0.5 block text-[10px] text-slate-500">Admin workspace</small></div></div><h1 className="text-xl font-bold text-slate-900">Sign in</h1><p className="mt-1 text-xs text-slate-500">Use your team account to open your assigned workspace.</p><form onSubmit={login} className="mt-5 space-y-3"><label className="block text-xs font-medium text-slate-700">Email<input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/></label><label className="block text-xs font-medium text-slate-700">Password<input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/></label>{error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}<button className="mt-2 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Sign in</button></form><div className="mt-5 rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-600"><b className="text-slate-800">Demo accounts</b><br/>Super admin: alex@northstar.io / admin123<br/>Product manager: priya@northstar.io / demo123<br/>Store manager: daniel@northstar.io / demo123<br/>Employee: sam@northstar.io / demo123</div><p className="mt-4 text-[10px] leading-4 text-slate-400">Demo sign-in and role checks are stored in this browser. Connect a server authentication provider before using this app for real customer or business data.</p></section></main>;
}
