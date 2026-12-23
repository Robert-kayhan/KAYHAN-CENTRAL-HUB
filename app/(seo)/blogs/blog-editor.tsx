"use client";

import { Editor } from "@tinymce/tinymce-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { blogPlatforms, blogSeed, blogStatuses, displayDate, newBlogDraft, slugify, toInputDate, type Blog, type BlogStatus } from "./blog-model";

const fieldClass = "mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";
const sectionClass = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";

export function BlogEditor({ blogId }: { blogId?: string }) {
  const router = useRouter();
  const [blogs, setBlogs] = useState(blogSeed);
  const [draft, setDraft] = useState(newBlogDraft());
  const [ready, setReady] = useState(false);
  const [found, setFound] = useState(!blogId);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // Restore browser-only blog data after hydration; server and first client render share the same seed.
    let savedBlogs = blogSeed;
    try { const saved = localStorage.getItem("northstar-blogs"); if (saved) { const parsed = JSON.parse(saved) as Partial<Blog>[]; savedBlogs = parsed.map(item => ({ ...newBlogDraft(), ...item, id: item.id ?? crypto.randomUUID(), date: item.date ?? "", postedDate: item.postedDate ?? toInputDate(item.date ?? ""), platforms: item.platforms ?? [], status: item.status ?? "Draft" })); } } catch { /* keep demo blogs */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBlogs(savedBlogs);
    if (blogId) { const blog = savedBlogs.find(item => item.id === blogId); if (blog) { setDraft({ ...newBlogDraft(), ...blog, postedDate: blog.postedDate || toInputDate(blog.date) }); setFound(true); } else setFound(false); }
    setReady(true);
  }, [blogId]);
  useEffect(() => { if (ready) localStorage.setItem("northstar-blogs", JSON.stringify(blogs)); }, [blogs, ready]);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.platforms.length) { setNotice("Select at least one platform for this blog post."); return; }
    const cleanSlug = slugify(draft.slug || draft.title);
    if (!cleanSlug) { setNotice("Enter a title or URL slug."); return; }
    const item: Blog = { ...draft, id: blogId ?? crypto.randomUUID(), title: draft.title.trim(), slug: cleanSlug, author: draft.author.trim(), category: draft.category.trim() || "General", excerpt: draft.excerpt.trim(), platforms: draft.platforms, status: draft.status, date: displayDate(draft.postedDate), postedDate: draft.postedDate, metaTitle: draft.metaTitle.trim() || draft.title.trim(), metaDescription: draft.metaDescription.trim(), imageAlt: draft.imageAlt.trim() };
    setBlogs(current => blogId ? current.map(blog => blog.id === blogId ? item : blog) : [item, ...current]);
    localStorage.setItem("northstar-blogs", JSON.stringify(blogId ? blogs.map(blog => blog.id === blogId ? item : blog) : [item, ...blogs]));
    router.push("/blogs");
  }
  function setImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setNotice("Choose an image smaller than 2 MB."); return; }
    const reader = new FileReader(); reader.onload = () => setDraft(current => ({ ...current, image: String(reader.result ?? "") })); reader.readAsDataURL(file);
  }
  function togglePlatform(value: string) { setDraft(current => ({ ...current, platforms: current.platforms.includes(value) ? current.platforms.filter(item => item !== value) : [...current.platforms, value] })); }
  if (!found) return <main className="min-h-[calc(100vh-56px)] bg-slate-50 p-8"><div className="mx-auto max-w-6xl"><button type="button" onClick={() => router.push("/blogs")} className="text-sm font-semibold text-slate-500">← Back to blogs</button><p className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">Blog post not found.</p></div></main>;

  return <main className="min-h-[calc(100vh-56px)] bg-slate-50 p-4 pb-24 sm:p-6 sm:pb-28"><div className="mx-auto max-w-6xl"><button type="button" onClick={() => router.push("/blogs")} className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Back to blogs</button><header className="mb-5 mt-4"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-600">SEO / Blog management</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{blogId ? "Edit blog post" : "Create blog post"}</h1><p className="mt-1 text-sm text-slate-500">Add your article, search metadata, image, and publishing options.</p></header>
    <form onSubmit={save} className="space-y-4">
      <section className={sectionClass}><h2 className="mb-4 text-base font-bold text-slate-900">Blog details</h2><div className="grid gap-x-4 gap-y-3 sm:grid-cols-2"><label className="text-xs font-medium text-slate-700">Title<input required value={draft.title} onChange={event => { const title = event.target.value; setDraft(current => ({ ...current, title, ...(!blogId && !current.slug ? { slug: slugify(title) } : {}) })); }} placeholder="Enter blog title" className={fieldClass}/></label><label className="text-xs font-medium text-slate-700">Meta Title<input value={draft.metaTitle} onChange={event => setDraft(current => ({ ...current, metaTitle: event.target.value }))} placeholder="Enter meta title" className={fieldClass}/></label><label className="text-xs font-medium text-slate-700">Author<input value={draft.author} onChange={event => setDraft(current => ({ ...current, author: event.target.value }))} placeholder="Enter author" className={fieldClass}/></label><label className="text-xs font-medium text-slate-700">Posted Date<input type="date" value={draft.postedDate} onChange={event => setDraft(current => ({ ...current, postedDate: event.target.value }))} className={fieldClass}/></label><label className="text-xs font-medium text-slate-700">Slug<input required value={draft.slug} onChange={event => setDraft(current => ({ ...current, slug: slugify(event.target.value) }))} placeholder="enter-blog-slug" className={fieldClass}/></label><label className="text-xs font-medium text-slate-700">Category<input value={draft.category} onChange={event => setDraft(current => ({ ...current, category: event.target.value }))} placeholder="e.g. Maintenance" className={fieldClass}/></label><label className="text-xs font-medium text-slate-700 sm:col-span-2">Meta Description<textarea rows={3} value={draft.metaDescription} onChange={event => setDraft(current => ({ ...current, metaDescription: event.target.value }))} placeholder="Enter meta description" className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"/></label><label className="text-xs font-medium text-slate-700">Image alt text<input value={draft.imageAlt} onChange={event => setDraft(current => ({ ...current, imageAlt: event.target.value }))} placeholder="Describe the image" className={fieldClass}/></label><label className="text-xs font-medium text-slate-700">Excerpt<input value={draft.excerpt} onChange={event => setDraft(current => ({ ...current, excerpt: event.target.value }))} placeholder="Short summary for the blog list" className={fieldClass}/></label></div></section>
      <section className={sectionClass}><h2 className="mb-3 text-base font-bold text-slate-900">Image</h2><div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_240px] sm:items-start"><label className="block text-xs font-medium text-slate-700">Choose image<input type="file" accept="image/*" onChange={setImage} className="mt-2 block w-full rounded-xl border border-slate-200 p-2 text-xs"/><small className="mt-1 block text-slate-500">Image is stored locally in this demo (2 MB maximum).</small></label>{draft.image && <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"><Image src={draft.image} alt={draft.imageAlt || "Blog cover preview"} width={600} height={300} unoptimized className="h-36 w-full object-cover"/><button type="button" onClick={() => setDraft(current => ({ ...current, image: "" }))} className="absolute right-2 top-2 rounded-full bg-slate-900/80 px-2 py-1 text-xs text-white">Remove</button></div>}</div></section>
      <section className={sectionClass}><h2 className="mb-3 text-base font-bold text-slate-900">Blog content</h2><Editor tinymceScriptSrc="/tinymce/tinymce.min.js" licenseKey="gpl" value={draft.content} onEditorChange={content => setDraft(current => ({ ...current, content }))} init={{ base_url: "/tinymce", suffix: ".min", height: 520, menubar: "file edit view insert format tools table help", plugins: "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table help wordcount", toolbar: "undo redo | blocks | fontfamily fontsize | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media table | removeformat code", branding: false, promotion: false, resize: true, content_style: "body { font-family: Arial, Helvetica, sans-serif; font-size: 14px; }" }}/></section>
      <section className={sectionClass}><div className="grid gap-4 sm:grid-cols-2"><fieldset><legend className="mb-2 text-xs font-semibold text-slate-700">Publish on platforms</legend><div className="flex flex-wrap gap-2">{blogPlatforms.map(value => <label key={value} className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs ${draft.platforms.includes(value) ? "border-red-500 bg-red-50 text-red-700" : "border-slate-200 text-slate-600"}`}><input type="checkbox" checked={draft.platforms.includes(value)} onChange={() => togglePlatform(value)} className="accent-red-600"/>{value}</label>)}</div></fieldset><label className="text-xs font-semibold text-slate-700">Status<select value={draft.status} onChange={event => setDraft(current => ({ ...current, status: event.target.value as BlogStatus }))} className={fieldClass}>{blogStatuses.map(value => <option key={value}>{value}</option>)}</select></label></div></section>
      {notice && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{notice}</p>}
      <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:left-56 sm:px-8"><div className="mx-auto flex max-w-6xl justify-end gap-2"><button type="button" onClick={() => router.push("/blogs")} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700">Cancel</button><button className="rounded-xl bg-red-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-700">{blogId ? "Save blog changes" : "Create blog"}</button></div></footer>
    </form></div></main>;
}
