"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { Offer } from "@/app/types";

export default function AdminOffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Partial<Offer>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/offers").then(r => r.json()).then(setOffers).catch(console.error);
  }, []);

  const resetForm = () => {
    setForm({ title: "", description: "", discount: "", image: "", validFrom: new Date().toISOString().slice(0, 10), validTo: "2026-12-31", active: true, terms: "" });
  };

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/offers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) {
        const newOffer = await res.json();
        setOffers([...offers, newOffer]);
        setCreating(false);
        setForm({});
      }
    } catch (e) { console.error(e); }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    try {
      const res = await fetch("/api/offers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing, ...form }) });
      if (res.ok) {
        const updated = await res.json();
        setOffers(offers.map(o => o.id === editing ? updated : o));
        setSaved(true);
        setTimeout(() => { setSaved(false); setEditing(null); setForm({}); }, 800);
      }
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/offers?id=${id}`, { method: "DELETE" });
      setOffers(offers.filter(o => o.id !== id));
    } catch (e) { console.error(e); }
  };

  const handleToggle = async (id: string, active: boolean) => {
    try {
      const res = await fetch("/api/offers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, active: !active }) });
      if (res.ok) {
        const updated = await res.json();
        setOffers(offers.map(o => o.id === id ? updated : o));
      }
    } catch (e) { console.error(e); }
  };

  const isEditing = editing || creating;
  const formTarget = creating ? form : { ...offers.find(o => o.id === editing), ...form };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Offers</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Offers & Promotions</h1>
          <p className="mt-1 text-xs text-white/45">{offers.length} active offer{offers.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => { resetForm(); setCreating(true); setEditing(null); }} className="rounded bg-[#c9a961] px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]">
          + New Offer
        </button>
      </div>

      <div className="mt-8 grid max-w-full gap-6 lg:grid-cols-[1fr_400px]">
        {/* Offers list */}
        <div className="space-y-4">
          {offers.length === 0 ? (
            <p className="text-sm text-white/45 py-10 text-center">No offers yet. Create your first promotion!</p>
          ) : offers.map(offer => (
            <div key={offer.id} className={`rounded-lg border bg-[#0a0a0a] overflow-hidden transition ${editing === offer.id ? "border-[#c9a961]/40" : "border-white/8"}`}>
              <div className="flex items-center gap-4 p-5">
                {offer.image && (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded">
                    <Image src={offer.image} alt={offer.title} fill sizes="64px" className="object-cover" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base text-[#f5efe6] truncate">{offer.title}</h3>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] uppercase tracking-wider font-bold ${offer.active ? "bg-emerald-400/10 text-emerald-300 border border-emerald-400/30" : "bg-white/5 text-white/40 border border-white/10"}`}>
                      {offer.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/50 line-clamp-1">{offer.description}</p>
                  <p className="mt-1 text-[10px] text-white/35">{offer.validFrom} — {offer.validTo}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-display text-sm text-[#c9a961]">{offer.discount}</span>
                  <button onClick={() => handleToggle(offer.id, offer.active)} className="rounded border border-white/10 px-2.5 py-1.5 text-[9px] uppercase tracking-wider text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]">
                    {offer.active ? "Pause" : "Enable"}
                  </button>
                  <button onClick={() => { setEditing(offer.id); setCreating(false); setForm({}); }} className="rounded border border-white/10 px-2.5 py-1.5 text-[9px] uppercase tracking-wider text-white/55 hover:border-[#c9a961] hover:text-[#c9a961]">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(offer.id)} className="text-[9px] uppercase tracking-wider text-rose-400 hover:underline">
                    Del
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Editor panel */}
        {isEditing && (
          <div className="sticky top-8 rounded-lg border border-[#c9a961]/25 bg-[#0a0a0a] p-6 h-fit">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
              {creating ? "New Offer" : "Edit Offer"}
            </p>
            <div className="mt-4 space-y-4">
              <Field label="Title">
                <input value={formTarget.title || ""} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" placeholder="e.g. Buy 2 Get 1 Free" />
              </Field>
              <Field label="Description">
                <textarea value={formTarget.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full resize-none bg-transparent text-sm text-[#f5efe6] outline-none" />
              </Field>
              <Field label="Discount Label">
                <input value={formTarget.discount || ""} onChange={e => setForm({ ...form, discount: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" placeholder="e.g. 20% OFF" />
              </Field>
              <Field label="Image URL">
                <input value={formTarget.image || ""} onChange={e => setForm({ ...form, image: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none font-mono" placeholder="/dishes/..." />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Valid From">
                  <input type="date" value={formTarget.validFrom || ""} onChange={e => setForm({ ...form, validFrom: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]" />
                </Field>
                <Field label="Valid To">
                  <input type="date" value={formTarget.validTo || ""} onChange={e => setForm({ ...form, validTo: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none [color-scheme:dark]" />
                </Field>
              </div>
              <Field label="Terms">
                <input value={formTarget.terms || ""} onChange={e => setForm({ ...form, terms: e.target.value })} className="w-full bg-transparent text-sm text-[#f5efe6] outline-none" placeholder="Terms & conditions" />
              </Field>
              <div className="flex gap-3 pt-2">
                <button onClick={creating ? handleCreate : handleUpdate} className="rounded bg-[#c9a961] px-5 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a]">
                  {saved ? "Saved ✓" : creating ? "Create" : "Save"}
                </button>
                <button onClick={() => { setEditing(null); setCreating(false); setForm({}); }} className="rounded border border-white/10 px-5 py-2.5 text-[10px] uppercase tracking-wider text-white/55 hover:text-[#c9a961]">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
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
