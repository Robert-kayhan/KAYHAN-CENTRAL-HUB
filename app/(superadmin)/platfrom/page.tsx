"use client";

import { useEffect, useState } from "react";
import { KeyCell, Modal, platformStyles } from "../../../components/common";
import type { Confirmation, Platform, PlatformForm } from "../../../components/common";

const makeKey = (prefix: string): string => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return prefix + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};

const SEED: Platform[] = [
    { id: "plt_1001", name: "Web Store", description: "Main shopping website", publicKey: "pk_live_demo_web_8f2a91c4", secretKey: "sk_live_demo_web_51be07da", revoked: false },
    { id: "plt_1002", name: "Mobile App", description: "Android and iOS app", publicKey: "pk_live_demo_app_3c7d20ab", secretKey: "sk_live_demo_app_9e14f6c2", revoked: false },
];

const { input, primary, secondary } = platformStyles;

export default function PlatformsPage() {
    const [platforms, setPlatforms] = useState(SEED);
    const [menu, setMenu] = useState<{ id: string; top: number; left: number } | null>(null);
    const [form, setForm] = useState<PlatformForm | null>(null);
    const [confirm, setConfirm] = useState<Confirmation | null>(null);

    // close the dots menu on scroll, resize or Escape
    useEffect(() => {
        const close = () => setMenu(null);
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
        window.addEventListener("scroll", close, true);
        window.addEventListener("resize", close);
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("scroll", close, true);
            window.removeEventListener("resize", close);
            window.removeEventListener("keydown", onKey);
        };
    }, []);

    const openMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
        const r = e.currentTarget.getBoundingClientRect();
        setMenu({ id, top: r.bottom + 4, left: r.right - 144 });
    };

    const save = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!form) return;
        const name = form.name.trim();
        const description = form.description.trim();
        if (!name) return;

        if (form.id) {
            setPlatforms((list) => list.map((p) => (p.id === form.id ? { ...p, name, description } : p)));
        } else {
            setPlatforms((list) => [
                ...list,
                { id: makeKey("plt_").slice(0, 12), name, description, publicKey: makeKey("pk_live_"), secretKey: makeKey("sk_live_"), revoked: false },
            ]);
        }
        setForm(null);
    };

    const runConfirm = () => {
        if (!confirm) return;
        const { type, platform } = confirm;
        setPlatforms((list) =>
            type === "delete"
                ? list.filter((p) => p.id !== platform.id)
                : list.map((p) => (p.id === platform.id ? { ...p, revoked: true } : p))
        );
        setConfirm(null);
    };

    const selected = platforms.find((p) => p.id === menu?.id);

    return (
        <main className="p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">
                <div className="mb-5 flex items-end justify-between gap-4">
                    <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Workspace / Settings</p><h1 className="text-xl font-semibold tracking-tight text-slate-900">Platforms</h1><p className="mt-1 text-xs text-slate-500">Manage storefront credentials and access.</p></div>
                    <button className={primary} onClick={() => setForm({ name: "", description: "" })}>＋ Create platform</button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                            <tr>
                                {["Platform ID", "Platform name", "Description", "Publish key", "Secret key"].map((h) => (
                                    <th key={h} className="px-4 py-2.5 text-xs font-semibold">{h}</th>
                                ))}
                                <th className="px-4 py-2.5"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {platforms.map((p) => (
                                <tr key={p.id}>
                                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">{p.id}</td>
                                    <td className="px-4 py-2.5 font-medium text-slate-900">
                                        {p.name}
                                        {p.revoked && <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-xs text-red-700">Revoked</span>}
                                    </td>
                                    <td className="px-4 py-2.5 text-xs text-slate-600">{p.description}</td>
                                    <td className="px-4 py-2.5"><KeyCell value={p.publicKey} disabled={p.revoked} /></td>
                                    <td className="px-4 py-2.5"><KeyCell value={p.secretKey} secret disabled={p.revoked} /></td>
                                    <td className="px-4 py-2.5 text-right">
                                        <button aria-label={`Actions for ${p.name}`} className="rounded px-2 py-1 text-lg text-slate-600 hover:bg-slate-100" onClick={(e) => openMenu(e, p.id)}>
                                            ⋮
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {platforms.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">No platforms yet. Create one to get your keys.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selected && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                    <div className="fixed z-20 w-36 rounded-md border border-slate-200 bg-white py-1 text-sm shadow-lg" style={{ top: menu!.top, left: menu!.left }}>
                        <button className="block w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-100" onClick={() => { setForm(selected); setMenu(null); }}>
                            Edit
                        </button>
                        <button className="block w-full px-4 py-2 text-left text-amber-700 hover:bg-amber-50 disabled:opacity-40" disabled={selected.revoked} onClick={() => { setConfirm({ type: "revoke", platform: selected }); setMenu(null); }}>
                            Revoke
                        </button>
                        <button className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50" onClick={() => { setConfirm({ type: "delete", platform: selected }); setMenu(null); }}>
                            Delete
                        </button>
                    </div>
                </>
            )}

            {form && (
                <Modal title={form.id ? "Edit platform" : "Create platform"} onClose={() => setForm(null)}>
                    <form onSubmit={save} className="space-y-4">
                        <label className="block text-sm text-slate-700">
                            Platform name
                            <input autoFocus required className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        </label>
                        <label className="block text-sm text-slate-700">
                            Description
                            <textarea rows={3} className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </label>
                        <div className="flex justify-end gap-2">
                            <button type="button" className={secondary} onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" className={primary}>{form.id ? "Save changes" : "Create platform"}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {confirm && (
                <Modal title={confirm.type === "delete" ? "Delete platform?" : "Revoke keys?"} onClose={() => setConfirm(null)}>
                    <p className="mb-5 text-sm text-slate-600">
                        {confirm.type === "delete"
                            ? `${confirm.platform.name} and its keys will be removed.`
                            : `The keys for ${confirm.platform.name} will stop being usable. This can't be undone.`}
                    </p>
                    <div className="flex justify-end gap-2">
                        <button className={secondary} onClick={() => setConfirm(null)}>Cancel</button>
                        <button className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700" onClick={runConfirm}>
                            {confirm.type === "delete" ? "Delete platform" : "Revoke keys"}
                        </button>
                    </div>
                </Modal>
            )}
        </main>
    );
}
