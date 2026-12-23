import Link from "next/link";

export default function SeoHomePage() {
  return <main className="min-h-[calc(100vh-56px)] bg-slate-50 p-4 sm:p-6 lg:p-8"><div className="mx-auto max-w-6xl"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Content / SEO</p><h1 className="mt-1 text-xl font-semibold">SEO management</h1><p className="mt-1 text-xs text-slate-500">Manage search visibility and editorial content across your storefronts.</p><Link href="/blogs" className="mt-5 inline-flex rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-indigo-700 hover:bg-slate-50">Manage blogs →</Link></div></main>;
}
