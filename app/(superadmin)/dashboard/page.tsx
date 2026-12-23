"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { productSeed, variationSeed } from "../../(products)/products/product-model";
import { blogSeed } from "../../(seo)/blogs/blog-model";

type DashboardOrder = { id: string; customer: string; platform: string; date: string; total: number; status: string; payment: string };
type DashboardProduct = { id: string; name: string; sku: string; stock: number; status: string; category: string };
type DashboardBlog = { id: string; title: string; status: string };
const sampleOrders: DashboardOrder[] = [
  { id: "ORD-4821", customer: "Aarav Mehta", platform: "Car Retail", date: "2026-12-22", total: 12450, status: "Processing", payment: "Paid" },
  { id: "ORD-4820", customer: "Prime Auto Parts", platform: "Wholesale", date: "2026-12-22", total: 84200, status: "Pending", payment: "Pending" },
  { id: "ORD-4819", customer: "Isha Kapoor", platform: "Main Store", date: "2026-12-21", total: 3890, status: "Shipped", payment: "Paid" },
  { id: "ORD-4818", customer: "Rohan Shah", platform: "Car Retail", date: "2026-12-20", total: 7250, status: "Delivered", payment: "Paid" },
  { id: "ORD-4817", customer: "Metro Motors", platform: "Wholesale", date: "2026-12-20", total: 56400, status: "Processing", payment: "Paid" },
  { id: "ORD-4816", customer: "Neha Rao", platform: "Main Store", date: "2026-12-19", total: 3290, status: "Cancelled", payment: "Refunded" },
];
const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const statusClass = (status: string) => status === "Delivered" || status === "Paid" || status === "Active" ? "bg-emerald-50 text-emerald-700" : status === "Pending" || status === "Draft" ? "bg-amber-50 text-amber-700" : status === "Cancelled" || status === "Out of stock" ? "bg-rose-50 text-rose-700" : "bg-indigo-50 text-indigo-700";

export default function DashboardPage() {
  const [orders, setOrders] = useState(sampleOrders);
  const [products, setProducts] = useState<DashboardProduct[]>(productSeed);
  const [customers, setCustomers] = useState(8);
  const [pendingRequests, setPendingRequests] = useState(2);
  const [variations, setVariations] = useState(variationSeed);
  const [addOnCount, setAddOnCount] = useState(2);
  const [blogs, setBlogs] = useState<DashboardBlog[]>(blogSeed.map(({ id, title, status }) => ({ id, title, status })));

  useEffect(() => {
    // Load browser-local demo data after hydration so server and first client render match.
    try {
      const savedOrders = localStorage.getItem("northstar-orders");
      const savedProducts = localStorage.getItem("northstar-products");
      const savedUsers = localStorage.getItem("northstar-users");
      const savedRequests = localStorage.getItem("northstar-wholesale-requests");
      const savedVariations = localStorage.getItem("northstar-product-variations");
      const savedAddOns = localStorage.getItem("northstar-add-on-groups");
      const savedBlogs = localStorage.getItem("northstar-blogs");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (savedOrders) setOrders(JSON.parse(savedOrders) as DashboardOrder[]);
      if (savedProducts) setProducts(JSON.parse(savedProducts) as DashboardProduct[]);
      if (savedUsers) setCustomers((JSON.parse(savedUsers) as unknown[]).length);
      if (savedRequests) setPendingRequests((JSON.parse(savedRequests) as { status?: string }[]).filter(item => item.status === "Pending").length);
      if (savedVariations) setVariations(JSON.parse(savedVariations) as typeof variationSeed);
      if (savedAddOns) setAddOnCount((JSON.parse(savedAddOns) as unknown[]).length);
      if (savedBlogs) setBlogs(JSON.parse(savedBlogs) as DashboardBlog[]);
    } catch { /* keep dashboard demo values */ }
  }, []);

  const paidRevenue = orders.filter(order => order.payment === "Paid").reduce((total, order) => total + order.total, 0);
  const pendingOrders = orders.filter(order => order.status === "Pending").length;
  const lowStock = products.filter(product => product.stock > 0 && product.stock < 10).length;
  const recentOrders = [...orders].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const chart = useMemo(() => {
    const dates = [...new Set(orders.map(order => order.date))].sort().slice(-7);
    const values = dates.map(date => ({ date, total: orders.filter(order => order.date === date && order.payment === "Paid").reduce((sum, order) => sum + order.total, 0) }));
    const max = Math.max(1, ...values.map(item => item.total));
    return values.map(item => ({ ...item, height: Math.max(8, Math.round(item.total / max * 100)) }));
  }, [orders]);
  const cards = [
    { label: "Paid revenue", value: money(paidRevenue), note: "From paid orders", icon: "₹", href: "/orders", tone: "bg-emerald-50 text-emerald-700" },
    { label: "Orders", value: String(orders.length), note: `${pendingOrders} need attention`, icon: "▤", href: "/orders", tone: "bg-indigo-50 text-indigo-700" },
    { label: "Products", value: String(products.length), note: `${lowStock} low in stock`, icon: "◇", href: "/products", tone: "bg-amber-50 text-amber-700" },
    { label: "Customers", value: String(customers), note: "Customer and dealer accounts", icon: "♙", href: "/users", tone: "bg-sky-50 text-sky-700" },
  ];

  return <main className="min-h-[calc(100vh-56px)] bg-slate-50 p-4 sm:p-6 lg:p-8"><div className="mx-auto max-w-6xl">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Overview / Dashboard</p><h1 className="text-xl font-semibold tracking-tight text-slate-900">Good morning, Alex</h1><p className="mt-1 text-xs text-slate-500">Here&apos;s what&apos;s happening across your storefronts.</p></div><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">Central workspace · All platforms</span></header>
    <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map(card => <Link key={card.label} href={card.href} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"><div className="flex items-start justify-between"><div><p className="text-[11px] text-slate-500">{card.label}</p><b className="mt-1.5 block text-2xl tracking-tight text-slate-900">{card.value}</b></div><span className={`grid h-9 w-9 place-items-center rounded-lg text-sm font-bold ${card.tone}`}>{card.icon}</span></div><p className="mt-3 text-[10px] text-slate-400">{card.note}</p></Link>)}</section>
    <div className="mb-5 grid gap-4 xl:grid-cols-[1.5fr_1fr]"><section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><header className="mb-5 flex items-start justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Sales overview</h2><p className="mt-1 text-[10px] text-slate-500">Paid order totals by day</p></div><Link href="/orders" className="text-[10px] font-semibold text-indigo-700 hover:underline">View orders →</Link></header><div className="flex h-44 items-end gap-2 border-b border-slate-100 pb-2 sm:gap-4">{chart.map(item => <div key={item.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-[9px] font-medium text-slate-500">{item.total ? money(item.total) : "—"}</span><div title={`${item.date}: ${money(item.total)}`} className="w-full max-w-12 rounded-t-md bg-indigo-500 transition-all" style={{ height: `${item.height}%` }}/><span className="text-[9px] text-slate-400">{new Date(`${item.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" })}</span></div>)}</div><div className="mt-3 flex items-center justify-between text-[10px] text-slate-400"><span>{chart[0]?.date ?? ""}</span><span>{chart.at(-1)?.date ?? ""}</span></div></section>
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><header className="mb-4 flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Order status</h2><p className="mt-1 text-[10px] text-slate-500">Current fulfilment queue</p></div><Link href="/orders" className="text-[10px] font-semibold text-indigo-700 hover:underline">Manage →</Link></header><div className="space-y-3">{["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map(status => { const count = orders.filter(order => order.status === status).length; const width = orders.length ? Math.max(count ? 5 : 0, count / orders.length * 100) : 0; return <div key={status}><div className="mb-1 flex justify-between text-[10px]"><span className="text-slate-600">{status}</span><b className="text-slate-700">{count}</b></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${status === "Pending" ? "bg-amber-500" : status === "Delivered" ? "bg-emerald-500" : status === "Cancelled" ? "bg-rose-500" : "bg-indigo-500"}`} style={{ width: `${width}%` }}/></div></div>; })}</div><div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4"><div className="rounded-lg bg-slate-50 p-3"><span className="text-[9px] text-slate-500">Open wholesale requests</span><b className="mt-1 block text-lg text-slate-900">{pendingRequests}</b></div><div className="rounded-lg bg-slate-50 p-3"><span className="text-[9px] text-slate-500">Low stock items</span><b className="mt-1 block text-lg text-slate-900">{lowStock}</b></div></div></section></div>
    <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]"><section className="overflow-hidden rounded-xl border border-slate-200 bg-white"><header className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><h2 className="text-sm font-semibold text-slate-900">Recent orders</h2><p className="mt-1 text-[10px] text-slate-500">Latest activity across all platforms</p></div><Link href="/orders" className="text-[10px] font-semibold text-indigo-700 hover:underline">All orders →</Link></header><div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left"><thead className="bg-slate-50 text-[9px] font-semibold uppercase tracking-wide text-slate-400"><tr>{["Order", "Customer", "Platform", "Total", "Status"].map(value => <th key={value} className="px-3 py-2.5">{value}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{recentOrders.map(order => <tr key={order.id}><td className="px-3 py-3 text-[10px] font-semibold text-indigo-700">{order.id}</td><td className="px-3 py-3 text-[10px] text-slate-700">{order.customer}</td><td className="px-3 py-3 text-[10px] text-slate-500">{order.platform}</td><td className="px-3 py-3 text-[10px] font-medium">{money(order.total)}</td><td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-[9px] ${statusClass(order.status)}`}>{order.status}</span></td></tr>)}{recentOrders.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-xs text-slate-500">No orders yet.</td></tr>}</tbody></table></div></section>
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><header className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Catalogue activity</h2><p className="mt-1 text-[10px] text-slate-500">Manage the items customers see</p></div><Link href="/products" className="text-[10px] font-semibold text-indigo-700 hover:underline">Open catalogue →</Link></header><div className="space-y-2"><Link href="/products" className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50"><span><b className="block text-[11px] text-slate-700">Products</b><small className="text-[9px] text-slate-400">Catalog items and inventory</small></span><span className="text-xs font-semibold text-slate-700">{products.length}</span></Link><Link href="/variation" className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50"><span><b className="block text-[11px] text-slate-700">Variations</b><small className="text-[9px] text-slate-400">Product options and platform rules</small></span><span className="text-xs font-semibold text-slate-700">{variations.length}</span></Link><Link href="/add-ons" className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50"><span><b className="block text-[11px] text-slate-700">Add-on groups</b><small className="text-[9px] text-slate-400">Related products offered together</small></span><span className="text-xs font-semibold text-slate-700">{addOnCount}</span></Link><Link href="/blogs" className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50"><span><b className="block text-[11px] text-slate-700">Blog posts</b><small className="text-[9px] text-slate-400">Editorial content and SEO</small></span><span className="text-xs font-semibold text-slate-700">{blogs.length}</span></Link></div></section></div>
  </div></main>;
}
