"use client";

import { ReactNode, useState } from "react";

export type Platform = { id: string; name: string; description: string; publicKey: string; secretKey: string; revoked: boolean };
export type PlatformForm = Pick<Platform, "name" | "description"> & { id?: string };
export type Confirmation = { type: "delete" | "revoke"; platform: Platform };

export const platformStyles = {
  input: "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500",
  primary: "rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700",
  secondary: "rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100",
  small: "rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100 disabled:opacity-40",
};

export function KeyCell({ value, secret = false, disabled = false }: { value: string; secret?: boolean; disabled?: boolean }) {
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState("Copy");
  async function copy() {
    try { await navigator.clipboard.writeText(value); setStatus("Copied"); }
    catch { setStatus("Failed"); }
    window.setTimeout(() => setStatus("Copy"), 1500);
  }
  return <div className="flex items-center gap-2 whitespace-nowrap"><code className={`text-xs ${disabled ? "text-slate-400 line-through" : "text-slate-700"}`}>{secret && !show ? `sk_••••••••${value.slice(-4)}` : value}</code>{secret && <button type="button" className={platformStyles.small} onClick={() => setShow(!show)} disabled={disabled}>{show ? "Hide" : "Show"}</button>}<button type="button" className={platformStyles.small} onClick={copy} disabled={disabled}>{status}</button></div>;
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold text-slate-900">{title}</h2><button type="button" aria-label="Close dialog" className="rounded px-2 text-xl text-slate-500 hover:bg-slate-100" onClick={onClose}>×</button></div>{children}</div></div>;
}
