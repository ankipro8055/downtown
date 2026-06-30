"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/app/types";

const categories = [
  { id: "all", label: "All" },
  { id: "food", label: "Food" },
  { id: "ambience", label: "Ambience" },
  { id: "events", label: "Events" },
  { id: "kitchen", label: "Kitchen" },
];

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ url: "", caption: "", category: "food" as GalleryImage["category"], featured: false });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/gallery").then(r => r.json()).then(setImages).catch(console.error);
  }, []);

  const filtered = filter === "all" ? images : images.filter(i => i.category === filter);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/gallery/upload", { method: "POST", body: fd });
      if (res.ok) {
        const { path } = await res.json();
        setForm(f => ({ ...f, url: path }));
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleCreate = async () => {
    if (!form.url) return;
    const res = await fetch("/api/gallery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) {
      const img = await res.json();
      setImages([...images, img]);
      setCreating(false);
      setForm({ url: "", caption: "", category: "food", featured: false });
    }
  };

  const toggleFeatured = async (img: GalleryImage) => {
    const res = await fetch("/api/gallery", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: img.id, featured: !img.featured }) });
    if (res.ok) {
      const updated = await res.json();
      setImages(images.map(i => i.id === img.id ? updated : i));
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/gallery?id=${id}`, { method: "DELETE" });
    setImages(images.filter(i => i.id !== id));
  };

  const handleCaptionEdit = async (img: GalleryImage, caption: string) => {
    const res = await fetch("/api/gallery", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: img.id, caption }) });
    if (res.ok) {
      const updated = await res.json();
      setImages(images.map(i => i.id === img.id ? updated : i));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Gallery</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Photo Gallery</h1>
          <p className="mt-1 text-xs text-white/45">{images.length} images · {images.filter(i => i.featured).length} featured</p>
        </div>
        <button onClick={() => setCreating(true)} className="rounded bg-[#c9a961] px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]">
          + Add Image
        </button>
      </div>

      {/* Filter bar */}
      <div className="mt-6 flex w-full flex-wrap gap-2">
        {categories.map(c => (
          <button key={c.id} onClick={() => setFilter(c.id)} className={`rounded-full px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] transition ${filter === c.id ? "bg-[#c9a961] text-[#0a0a0a]" : "border border-white/10 text-white/55 hover:border-white/30"}`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Create panel */}
      {creating && (
        <div className="mt-6 rounded-lg border border-[#c9a961]/25 bg-[#0a0a0a] p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Add New Image</p>
          <div className="mt-4 grid max-w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 focus-within:border-[#c9a961]/60">
              <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Image URL</span>
              <input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} className="mt-1 w-full bg-transparent text-sm text-[#f5efe6] outline-none font-mono" placeholder="/gallery/uploaded/..." />
            </label>
            <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 focus-within:border-[#c9a961]/60">
              <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Or Upload File</span>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} className="mt-1 w-full text-xs text-white/55 file:mr-3 file:rounded file:border-0 file:bg-[#c9a961]/20 file:px-3 file:py-1 file:text-[10px] file:font-medium file:uppercase file:tracking-wider file:text-[#c9a961] hover:file:bg-[#c9a961]/30" />
              {uploading && <p className="mt-1 text-[10px] text-white/40">Uploading...</p>}
            </label>
            <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 focus-within:border-[#c9a961]/60">
              <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Caption</span>
              <input value={form.caption} onChange={e => setForm({ ...form, caption: e.target.value })} className="mt-1 w-full bg-transparent text-sm text-[#f5efe6] outline-none" />
            </label>
            <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 focus-within:border-[#c9a961]/60">
              <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Category</span>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as GalleryImage["category"] })} className="mt-1 w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]">
                <option value="food" className="bg-[#0a0a0a]">Food</option>
                <option value="ambience" className="bg-[#0a0a0a]">Ambience</option>
                <option value="events" className="bg-[#0a0a0a]">Events</option>
                <option value="kitchen" className="bg-[#0a0a0a]">Kitchen</option>
              </select>
            </label>
          </div>

          {/* Preview */}
          {form.url && (
            <div className="mt-4">
              <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45 mb-2">Preview</p>
              <div className="relative h-32 w-48 overflow-hidden rounded-lg border border-white/8">
                <Image src={form.url} alt="Preview" fill sizes="200px" className="object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-[#f5efe6]">
              <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} className="accent-[#c9a961]" />
              <span className="text-[10px] uppercase tracking-wider">Featured</span>
            </label>
            <button onClick={handleCreate} disabled={!form.url || uploading} className="rounded bg-[#c9a961] px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a] disabled:opacity-40">Add</button>
            <button onClick={() => { setCreating(false); setForm({ url: "", caption: "", category: "food", featured: false }); }} className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55">Cancel</button>
          </div>
        </div>
      )}

      {/* Gallery grid */}
      <div className="mt-6 grid max-w-full grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map(img => (
          <div key={img.id} className="group relative overflow-hidden rounded-lg border border-white/8 bg-[#0a0a0a]">
            <div className="relative aspect-square overflow-hidden">
              <Image src={img.url} alt={img.caption} fill sizes="300px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition group-hover:opacity-100" />
              {img.featured && (
                <span className="absolute left-2 top-2 rounded-full bg-[#c9a961] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#0a0a0a]">Featured</span>
              )}
              <div className="absolute bottom-2 left-2 right-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button onClick={() => toggleFeatured(img)} className="rounded bg-white/20 px-2 py-1 text-[8px] uppercase tracking-wider text-white backdrop-blur-sm hover:bg-[#c9a961] hover:text-[#0a0a0a]">
                  {img.featured ? "Unfeature" : "Feature"}
                </button>
                <button onClick={() => handleDelete(img.id)} className="rounded bg-rose-500/20 px-2 py-1 text-[8px] uppercase tracking-wider text-rose-300 backdrop-blur-sm hover:bg-rose-500 hover:text-white">
                  Delete
                </button>
              </div>
            </div>
            <div className="p-3">
              <input
                defaultValue={img.caption}
                onBlur={e => { if (e.target.value !== img.caption) handleCaptionEdit(img, e.target.value); }}
                className="w-full bg-transparent text-xs text-[#f5efe6] outline-none focus:border-b focus:border-[#c9a961]"
              />
              <p className="mt-1 text-[9px] uppercase tracking-wider text-white/35">{img.category}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
