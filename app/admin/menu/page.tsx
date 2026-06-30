"use client";

import { useMemo, useState, useCallback } from "react";
import Image from "next/image";
import { menu as menuData, getDishCustomizations, type Dish, type CustomizationOption } from "@/app/lib/data";

const isVideoFile = (url?: string) => {
  if (!url) return false;
  return url.toLowerCase().endsWith(".mp4") || url.startsWith("data:video/") || url.includes(".mp4");
};

const categories = [
  { id: "all", label: "All" },
  { id: "veg-pizza", label: "Veg Pizza" },
  { id: "nonveg-pizza", label: "Non-Veg Pizza" },
  { id: "pasta", label: "Pasta" },
  { id: "chicken", label: "Chicken" },
  { id: "burgers", label: "Burgers" },
  { id: "appetizers", label: "Appetizers" },
  { id: "wraps", label: "Wraps" },
  { id: "beverages", label: "Beverages" },
];

const categoryList = ["veg-pizza", "nonveg-pizza", "pasta", "chicken", "burgers", "appetizers", "wraps", "beverages"] as const;

const viewportSizes = [
  { id: "sm" as const, label: "M", width: 320 },
  { id: "md" as const, label: "T", width: 480 },
  { id: "lg" as const, label: "D", width: 600 },
];

export default function AdminMenuPage() {
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [previewSize, setPreviewSize] = useState<"sm" | "md" | "lg">("md");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const filtered = useMemo(() => {
    return menuData.filter((d) => {
      if (filter !== "all" && d.category !== filter) return false;
      if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.id.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [filter, search, refreshKey]);

  const handleEdit = (id: string) => {
    if (creating) setCreating(false);
    setEditing(editing === id ? null : id);
  };

  const handleCreate = () => {
    if (editing) setEditing(null);
    setCreating(true);
  };

  const currentDish = editing ? menuData.find((d) => d.id === editing) : null;

  return (
    <div className="flex h-[calc(100vh-7rem)] max-w-full flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Menu</p>
            <h1 className="mt-1 font-display text-3xl text-[#f5efe6]">Canvas Editor</h1>
            <p className="mt-1 text-xs text-white/45">{menuData.length} items total</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="rounded border border-white/10 px-3 py-2 text-[10px] uppercase tracking-wider text-white/55 transition hover:border-[#c9a961] hover:text-[#c9a961]"
          >
            {sidebarOpen ? "Hide list" : "Show list"}
          </button>
          <button
            onClick={handleCreate}
            className="rounded bg-[#c9a961] px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] transition hover:bg-[#e8c87a]"
          >
            + Add Item
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-4 flex w-full shrink-0 flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or ID..."
          className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-[#f5efe6] outline-none placeholder:text-white/30 focus:border-[#c9a961] sm:w-64 sm:py-2.5"
        />
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`rounded-full px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] transition ${
                filter === c.id ? "bg-[#c9a961] text-[#0a0a0a]" : "border border-white/10 text-white/55 hover:border-white/30"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-4 flex flex-1 gap-4 overflow-hidden">
        {/* Left: Dish List */}
        <div
           className={`overflow-y-auto rounded-lg border border-white/8 bg-[#0a0a0a] transition-all duration-300 ${
            sidebarOpen ? "w-64 shrink-0 sm:w-72 lg:w-80" : "w-0 overflow-hidden border-0"
          }`}
        >
          {sidebarOpen && (
            filtered.length === 0 ? (
              <p className="p-6 text-center text-sm text-white/45">No items match your search.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {filtered.map((dish) => (
                  <button
                    key={dish.id}
                    onClick={() => handleEdit(dish.id)}
                    className={`group w-full px-4 py-3 text-left transition hover:bg-white/[0.02] ${
                      editing === dish.id ? "bg-[#c9a961]/8 border-l-2 border-[#c9a961]" : "border-l-2 border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-black/40">
                        {isVideoFile(dish.image) ? (
                          <video src={dish.image} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                        ) : (
                          <Image src={dish.image} alt={dish.name} fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-[#f5efe6] group-hover:text-[#c9a961]">{dish.name}</p>
                        <p className="truncate text-[10px] text-white/40 font-mono">{dish.id}</p>
                      </div>
                      <span className="shrink-0 font-display text-xs text-[#c9a961]">₹{dish.price}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-white/35">
                      <span>{dish.category.replace("-", " ")}</span>
                      {dish.subcategory && <><span>·</span><span>{dish.subcategory}</span></>}
                    </div>
                  </button>
                ))}
              </div>
            )
          )}
        </div>

        {/* Right: Canvas Editor */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-white/8 bg-[#0a0a0a]">
          {editing && currentDish ? (
            <EditorCanvas
              key={currentDish.id + refreshKey}
              dish={currentDish}
              previewSize={previewSize}
              onPreviewSizeChange={setPreviewSize}
              onClose={() => setEditing(null)}
              onSaved={() => setRefreshKey((k) => k + 1)}
            />
          ) : creating ? (
            <CreatePanel onClose={() => { setCreating(false); setRefreshKey((k) => k + 1); }} />
          ) : (
            <div className="flex flex-1 items-center justify-center p-12">
              <div className="max-w-md text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10">
                  <svg className="h-7 w-7 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <p className="mt-4 font-display text-xl text-white/40">Select a dish to edit</p>
                <p className="mt-2 text-xs text-white/30">
                  Pick an item from the list on the left, or click <strong className="text-[#c9a961]">+ Add Item</strong> to create a new one.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EditorCanvas({ dish, previewSize, onPreviewSizeChange, onClose, onSaved }: {
  dish: Dish;
  previewSize: "sm" | "md" | "lg";
  onPreviewSizeChange: (s: "sm" | "md" | "lg") => void;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState(() => ({ ...dish }));
  const [saved, setSaved] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const handleSave = () => {
    Object.assign(dish, form);
    setSaved(true);
    setTimeout(() => { setSaved(false); onSaved(); }, 1000);
  };

  const handleDelete = () => {
    const idx = menuData.indexOf(dish);
    if (idx !== -1) menuData.splice(idx, 1);
    onClose();
    onSaved();
  };

  const set = useCallback(<K extends keyof Dish>(key: K, value: Dish[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag as any)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag as any],
    }));
  };

  const custOpts = getDishCustomizations(form);
  const viewport = viewportSizes.find((v) => v.id === previewSize) ?? viewportSizes[1];

  return (
    <div className="flex h-full flex-col">
      {/* Canvas Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-3">
          <div className="relative h-8 w-8 overflow-hidden rounded sm:h-10 sm:w-10 bg-black/40">
            {isVideoFile(form.image) ? (
              <video src={form.image} autoPlay loop muted playsInline className="w-full h-full object-cover" />
            ) : (
              <Image src={form.image} alt={form.name} fill sizes="40px" className="object-cover" />
            )}
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
              Editing: <span className="font-mono text-[9px]">{dish.id}</span>
            </p>
            <p className="text-xs text-white/60 line-clamp-1">{form.name || "Untitled"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Viewport toggle */}
          <div className="hidden rounded-lg border border-white/8 p-0.5 sm:flex">
            {viewportSizes.map((s) => (
              <button
                key={s.id}
                onClick={() => onPreviewSizeChange(s.id)}
                className={`rounded px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                  previewSize === s.id ? "bg-[#c9a961] text-[#0a0a0a]" : "text-white/50 hover:text-white/80"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleSave}
            className="rounded bg-[#c9a961] px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] transition hover:bg-[#e8c87a]"
          >
            {saved ? "Saved ✓" : "Save"}
          </button>
          <button
            onClick={onClose}
            className="rounded border border-white/10 px-4 py-2 text-[10px] uppercase tracking-wider text-white/55 transition hover:border-[#c9a961] hover:text-[#c9a961]"
          >
            Close
          </button>
        </div>
      </div>

      {/* Scrollable Content: Form + Preview */}
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4 sm:p-6 lg:flex-row">
        {/* Left: Form */}
        <div className="flex w-full shrink-0 flex-col gap-6 lg:w-[400px] xl:w-[440px]">
          {/* Basic Info */}
          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Basic Info</p>
            <div className="space-y-4">
              <Field label="Name">
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                  placeholder="Dish name"
                />
              </Field>
              <Field label="Price (₹)">
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => set("price", Number(e.target.value))}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                />
              </Field>
              <Field label="ID">
                <input
                  value={form.id}
                  onChange={(e) => set("id", e.target.value)}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none font-mono"
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={3}
                  className="w-full resize-none bg-transparent text-sm text-[#f5efe6] outline-none"
                  placeholder="Describe the dish"
                />
              </Field>
            </div>
          </section>

          {/* Classification */}
          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Classification</p>
            <div className="space-y-4">
              <Field label="Category">
                <select
                  value={form.category}
                  onChange={(e) => set("category", e.target.value as Dish["category"])}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                >
                  {categoryList.map((c) => (
                    <option key={c} value={c} className="bg-[#0a0a0a]">{c.replace("-", " ")}</option>
                  ))}
                </select>
              </Field>
              <Field label="Subcategory">
                <input
                  value={form.subcategory ?? ""}
                  onChange={(e) => set("subcategory", e.target.value || undefined)}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                  placeholder="e.g. classic, signature, perfecto"
                />
              </Field>
              <div>
                <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {["spicy", "vegan", "protein", "budget", "popular"].map((t) => (
                    <button
                      key={t}
                      onClick={() => toggleTag(t)}
                      className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-wider transition ${
                        form.tags.includes(t as any) ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]" : "border-white/10 text-white/50 hover:border-white/30"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#f5efe6]">
                  <input
                    type="checkbox"
                    checked={form.signature ?? false}
                    onChange={(e) => set("signature", e.target.checked)}
                    className="accent-[#c9a961]"
                  />
                  <span className="text-[10px] uppercase tracking-wider">Signature</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#f5efe6]">
                  <input
                    type="checkbox"
                    checked={form.popular ?? false}
                    onChange={(e) => set("popular", e.target.checked)}
                    className="accent-[#c9a961]"
                  />
                  <span className="text-[10px] uppercase tracking-wider">Popular</span>
                </label>
              </div>
            </div>
          </section>

          {/* Image */}
          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Image</p>
            <div className="mb-3 flex gap-2">
              <button
                onClick={() => set("image", prompt("Enter image URL:") || form.image)}
                className="rounded border border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]"
              >
                URL
              </button>
              <label className="cursor-pointer rounded border border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]">
                Upload Media
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.mp4,video/mp4"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    try {
                      const res = await fetch("/api/menu/upload", { method: "POST", body: fd });
                      const data = await res.json();
                      if (data.path) set("image", data.path);
                    } catch { /* ignore */ }
                  }}
                />
              </label>
            </div>
            <Field label="Image path">
              <input
                value={form.image}
                onChange={(e) => set("image", e.target.value)}
                className="w-full bg-transparent text-sm text-[#f5efe6] outline-none font-mono"
                placeholder="/dishes/example.JPG or https://..."
              />
            </Field>
            <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded bg-black/40">
              {isVideoFile(form.image) ? (
                <video src={form.image} autoPlay loop muted playsInline className="w-full h-full object-cover" />
              ) : (
                <Image src={form.image} alt={form.name} fill sizes="400px" className="object-cover" />
              )}
            </div>
          </section>

          {/* Customizations */}
          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Customizations</p>
            <p className="mb-3 text-[10px] text-white/35">
              Auto-assigned based on dish category. Change category to modify which options appear.
            </p>
            {custOpts.length > 0 ? (
              <div className="space-y-3">
                {custOpts.map((opt) => (
                  <div key={opt.id}>
                    <p className="text-xs text-[#f5efe6]">
                      {opt.name}{" "}
                      <span className="text-[10px] text-white/40">
                        ({opt.type}{opt.required ? " · required" : ""}{opt.maxSelect ? ` · max ${opt.maxSelect}` : ""})
                      </span>
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {opt.options.map((o) => (
                        <span key={o.id} className="rounded-full border border-white/8 px-2 py-0.5 text-[10px] text-white/50">
                          {o.name}{o.price > 0 ? ` +₹${o.price}` : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/40">No customizations configured for this category.</p>
            )}
          </section>

          {/* Delete */}
          <section className="rounded-lg border border-rose-400/20 bg-rose-500/5 p-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-rose-400">Danger Zone</p>
            <p className="mt-1 text-[10px] text-white/40">Delete this dish permanently. This cannot be undone.</p>
            {showDelete ? (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-rose-300">Are you sure?</span>
                <button
                  onClick={handleDelete}
                  className="rounded bg-rose-500 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white transition hover:bg-rose-400"
                >
                  Yes, delete
                </button>
                <button
                  onClick={() => setShowDelete(false)}
                  className="rounded border border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/55"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowDelete(true)}
                className="mt-3 rounded border border-rose-400/30 px-3 py-1.5 text-[10px] uppercase tracking-wider text-rose-400 transition hover:bg-rose-400/10"
              >
                Delete item
              </button>
            )}
          </section>
        </div>

        {/* Right: Live Preview Canvas */}
        <div className="flex flex-1 flex-col items-center pt-2">
          <div className="flex items-center gap-2 sm:hidden">
            {viewportSizes.map((s) => (
              <button
                key={s.id}
                onClick={() => onPreviewSizeChange(s.id)}
                className={`rounded px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                  previewSize === s.id ? "bg-[#c9a961] text-[#0a0a0a]" : "border border-white/10 text-white/50"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div
            className="mt-4 flex w-full flex-col items-center justify-center rounded-lg border border-white/8 bg-gradient-to-br from-[#050505] to-[#0a0a0a] p-6 transition-all duration-300"
            style={{ maxWidth: viewport.width }}
          >
            <LivePreviewCard dish={form} />
          </div>
          <p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-white/25">
            Preview updates in real-time
          </p>
        </div>
      </div>
    </div>
  );
}

function LivePreviewCard({ dish }: { dish: Dish }) {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-md text-left">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/40">
        {isVideoFile(dish.image) ? (
          <video src={dish.image} autoPlay loop muted playsInline className="w-full h-full object-cover transition-transform duration-700" />
        ) : (
          <Image
            src={dish.image}
            alt={dish.name}
            fill
            sizes="600px"
            className="object-cover transition-transform duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        {dish.signature && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#c9a961]/50 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md">
            <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />
            </svg>
            Signature
          </span>
        )}
        {dish.popular && !dish.signature && (
          <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
            Popular tonight
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-[#c9a961] px-3 py-1 font-display text-sm text-[#0a0a0a]">
          ₹{dish.price}
        </span>
      </div>
      <div className="flex-1 border-x border-b border-white/8 bg-gradient-to-b from-white/[0.02] to-transparent p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg text-[#f5efe6]">{dish.name || "Untitled Dish"}</h3>
          {dish.popular && (
            <span className="shrink-0 text-[9px] uppercase tracking-[0.18em] text-[#c9a961]">★ Popular</span>
          )}
        </div>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
          {dish.description || "No description provided"}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {dish.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-white/50">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c9a961]/40 bg-[#c9a961]/10 py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">
          Customize & add
        </div>
      </div>
    </div>
  );
}

function CreatePanel({ onClose }: { onClose: () => void }) {
  const emptyDish: Dish = { id: "", name: "", description: "", price: 0, category: "veg-pizza", tags: [], image: "/dishes/placeholder.JPG" };
  const [form, setForm] = useState(emptyDish);
  const [saved, setSaved] = useState(false);
  const [previewSize, setPreviewSize] = useState<"sm" | "md" | "lg">("md");

  const handleCreate = () => {
    if (!form.id || !form.name) return;
    menuData.push({ ...form });
    setSaved(true);
    setTimeout(onClose, 800);
  };

  const set = useCallback(<K extends keyof Dish>(key: K, value: Dish[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag as any)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag as any],
    }));
  };

  const viewport = viewportSizes.find((v) => v.id === previewSize) ?? viewportSizes[1];

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 sm:px-6 sm:py-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-emerald-400">New Menu Item</p>
          <p className="text-xs text-white/60">{form.name || "Untitled"}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden rounded-lg border border-white/8 p-0.5 sm:flex">
            {viewportSizes.map((s) => (
              <button
                key={s.id}
                onClick={() => setPreviewSize(s.id)}
                className={`rounded px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                  previewSize === s.id ? "bg-[#c9a961] text-[#0a0a0a]" : "text-white/50 hover:text-white/80"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleCreate}
            disabled={!form.id || !form.name}
            className="rounded bg-emerald-400 px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] transition hover:bg-emerald-300 disabled:opacity-40"
          >
            {saved ? "Created ✓" : "Create"}
          </button>
          <button
            onClick={onClose}
            className="rounded border border-white/10 px-4 py-2 text-[10px] uppercase tracking-wider text-white/55 transition hover:border-[#c9a961]"
          >
            Cancel
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4 sm:p-6 lg:flex-row">
        <div className="flex w-full shrink-0 flex-col gap-6 lg:w-[400px] xl:w-[440px]">
          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Basic Info</p>
            <div className="space-y-4">
              <Field label="ID *">
                <input
                  value={form.id}
                  onChange={(e) => set("id", e.target.value)}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none font-mono"
                  placeholder="e.g. new-v1"
                />
              </Field>
              <Field label="Name *">
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                  placeholder="Item name"
                />
              </Field>
              <Field label="Price (₹)">
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => set("price", Number(e.target.value))}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none"
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={3}
                  className="w-full resize-none bg-transparent text-sm text-[#f5efe6] outline-none"
                  placeholder="Describe the dish"
                />
              </Field>
            </div>
          </section>

          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Classification</p>
            <div className="space-y-4">
              <Field label="Category">
                <select
                  value={form.category}
                  onChange={(e) => set("category", e.target.value as Dish["category"])}
                  className="w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]"
                >
                  {categoryList.map((c) => (
                    <option key={c} value={c} className="bg-[#0a0a0a]">{c.replace("-", " ")}</option>
                  ))}
                </select>
              </Field>
              <Field label="Image path">
                <div className="flex gap-2">
                  <input
                    value={form.image}
                    onChange={(e) => set("image", e.target.value)}
                    className="flex-1 bg-transparent text-sm text-[#f5efe6] outline-none font-mono"
                    placeholder="/dishes/example.JPG or https://..."
                  />
                  <label className="cursor-pointer rounded border border-white/10 px-2 py-1 text-[9px] uppercase tracking-wider text-white/55 hover:border-[#c9a961] hover:text-[#c9a961] whitespace-nowrap">
                    Upload Media
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.mp4,video/mp4"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        try {
                          const res = await fetch("/api/menu/upload", { method: "POST", body: fd });
                          const data = await res.json();
                          if (data.path) set("image", data.path);
                        } catch { /* ignore */ }
                      }}
                    />
                  </label>
                </div>
              </Field>
              <div>
                <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {["spicy", "vegan", "protein", "budget", "popular"].map((t) => (
                    <button
                      key={t}
                      onClick={() => toggleTag(t)}
                      className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-wider transition ${
                        form.tags.includes(t as any) ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]" : "border-white/10 text-white/50"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#f5efe6]">
                  <input type="checkbox" checked={form.signature ?? false} onChange={(e) => set("signature", e.target.checked)} className="accent-[#c9a961]" />
                  <span className="text-[10px] uppercase tracking-wider">Signature</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#f5efe6]">
                  <input type="checkbox" checked={form.popular ?? false} onChange={(e) => set("popular", e.target.checked)} className="accent-[#c9a961]" />
                  <span className="text-[10px] uppercase tracking-wider">Popular</span>
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-white/8 bg-black/30 p-5">
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">Customizations</p>
            {getDishCustomizations(form).length > 0 ? (
              <div className="space-y-3">
                {getDishCustomizations(form).map((opt) => (
                  <div key={opt.id}>
                    <p className="text-xs text-[#f5efe6]">{opt.name} <span className="text-[10px] text-white/40">({opt.type})</span></p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {opt.options.map((o) => (
                        <span key={o.id} className="rounded-full border border-white/8 px-2 py-0.5 text-[10px] text-white/50">
                          {o.name}{o.price > 0 ? ` +₹${o.price}` : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/40">Based on the category you select.</p>
            )}
          </section>
        </div>

        <div className="flex flex-1 flex-col items-center pt-2">
          <div className="flex items-center gap-2 sm:hidden">
            {viewportSizes.map((s) => (
              <button
                key={s.id}
                onClick={() => setPreviewSize(s.id)}
                className={`rounded px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                  previewSize === s.id ? "bg-[#c9a961] text-[#0a0a0a]" : "border border-white/10 text-white/50"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div
            className="mt-4 flex w-full flex-col items-center justify-center rounded-lg border border-white/8 bg-gradient-to-br from-[#050505] to-[#0a0a0a] p-6 transition-all duration-300"
            style={{ maxWidth: viewport.width }}
          >
            <LivePreviewCard dish={form} />
          </div>
          <p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-white/25">
            Preview updates in real-time
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 transition focus-within:border-[#c9a961]/60">
      <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
