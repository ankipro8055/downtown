"use client";

import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import TableMap from "@/app/components/TableMap";
import type { Table } from "@/app/types";

const statusList: { value: Table["status"]; label: string; color: string; bg: string }[] = [
  { value: "free",     label: "Free",     color: "text-emerald-300", bg: "bg-emerald-500/20 border-emerald-500/30" },
  { value: "reserved", label: "Reserved", color: "text-amber-300",  bg: "bg-amber-500/20 border-amber-500/30" },
  { value: "occupied", label: "Occupied", color: "text-rose-300",   bg: "bg-rose-500/20 border-rose-500/30" },
  { value: "soon",     label: "Booked",   color: "text-orange-300", bg: "bg-orange-500/20 border-orange-500/30" },
];

const statusOptions: { value: Table["status"] | "all"; label: string; color: string }[] = [
  { value: "all",      label: "All",      color: "text-white/60" },
  { value: "free",     label: "Free",     color: "text-emerald-300" },
  { value: "occupied", label: "Occupied", color: "text-rose-300" },
  { value: "reserved", label: "Reserved", color: "text-amber-300" },
  { value: "soon",     label: "Soon",     color: "text-orange-300" },
];

const columnOptions: { value: 1 | 2 | 3 | "all"; label: string }[] = [
  { value: "all", label: "All Columns" },
  { value: 1,     label: "Column 1" },
  { value: 2,     label: "Column 2" },
  { value: 3,     label: "Column 3" },
];

export default function AdminTablesPage() {
  const { state, occupyTable, releaseTable, reserveTable, setTableStatus } = useApp();
  const [selected, setSelected] = useState<Table | null>(null);
  const [filterStatus, setFilterStatus] = useState<Table["status"] | "all">("all");
  const [filterColumn, setFilterColumn] = useState<1 | 2 | 3 | "all">("all");
  const [editStatus, setEditStatus] = useState<Table["status"] | "">("");
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editParty, setEditParty] = useState("");
  const [editTime, setEditTime] = useState("");

  // Stats
  const stats = useMemo(() => {
    const tables = state.tables;
    return {
      total: tables.length,
      free: tables.filter((t) => t.status === "free").length,
      occupied: tables.filter((t) => t.status === "occupied").length,
      reserved: tables.filter((t) => t.status === "reserved").length,
      soon: tables.filter((t) => t.status === "soon").length,
      twoSeater: tables.filter((t) => t.capacity === 2).length,
      fourSeater: tables.filter((t) => t.capacity === 4).length,
      totalCapacity: tables.reduce((a, t) => a + t.capacity, 0),
      occupiedCapacity: tables.filter((t) => t.status === "occupied").reduce((a, t) => a + t.capacity, 0),
    };
  }, [state.tables]);

  // Column breakdown
  const colBreakdown = useMemo(() => {
    return [1, 2, 3].map((col) => {
      const ct = state.tables.filter((t) => t.column === col);
      return {
        col,
        total: ct.length,
        free: ct.filter((t) => t.status === "free").length,
        occupied: ct.filter((t) => t.status === "occupied").length,
        reserved: ct.filter((t) => t.status === "reserved" || t.status === "soon").length,
      };
    });
  }, [state.tables]);

  // Active orders at tables
  const tableOrders = useMemo(() => {
    const map = new Map<string, number>();
    state.orders
      .filter((o) => o.type === "dine-in" && !["delivered", "served", "cancelled"].includes(o.status))
      .forEach((o) => {
        if (o.tableId) map.set(o.tableId, (map.get(o.tableId) || 0) + 1);
      });
    return map;
  }, [state.orders]);

  // Reset editing fields when selection changes
  const resetEdit = (t: Table | null) => {
    if (!t) { setEditStatus(""); setEditName(""); setEditPhone(""); setEditParty(""); setEditTime(""); return; }
    setEditStatus(t.status);
    setEditName(t.occupiedBy || t.reservedName || "");
    setEditPhone("");
    setEditParty(t.reservedParty ? String(t.reservedParty) : "");
    setEditTime(t.reservedFor || "");
  };

  // Pending service requests per table
  const tableRequests = useMemo(() => {
    const map = new Map<string, number>();
    state.serviceRequests
      .filter((r) => r.status === "pending")
      .forEach((r) => {
        map.set(r.tableId, (map.get(r.tableId) || 0) + 1);
      });
    return map;
  }, [state.serviceRequests]);

  const handleSaveTable = async () => {
    if (!selected || !editStatus) return;
    const data: any = { status: editStatus };
    if (editStatus === "occupied") data.occupiedBy = editName || "Walk-in";
    if (editStatus === "reserved" || editStatus === "soon") {
      data.reservedName = editName || "Guest";
      data.reservedParty = editParty ? Number(editParty) : undefined;
      data.reservedFor = editTime || undefined;
    }
    if (editStatus === "free") {
      data.occupiedBy = undefined;
      data.reservedName = undefined;
      data.reservedParty = undefined;
      data.reservedFor = undefined;
    }
    await setTableStatus(selected.id, data);
    setSelected(null);
  };

  const handleBulkRelease = (col: number) => {
    const occupied = state.tables.filter((t) => t.column === col && t.status === "occupied");
    occupied.forEach((t) => releaseTable(t.id));
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Tables</p>
          <h1 className="mt-1.5 font-display text-3xl text-[#f5efe6]">Table Management</h1>
          <p className="mt-1 text-xs text-white/45">
            {stats.total} tables · {stats.totalCapacity} total seats · {stats.occupiedCapacity} currently seated
          </p>
        </div>
        <div className="flex items-center gap-2 text-[9px] text-white/30">
          <span>Real-time sync · 4s intervals</span>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid max-w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {[
          { label: "Total", value: stats.total, color: "border-white/15", textColor: "text-[#f5efe6]" },
          { label: "Available", value: stats.free, color: "border-emerald-500/30", textColor: "text-emerald-300" },
          { label: "Occupied", value: stats.occupied, color: "border-rose-500/30", textColor: "text-rose-300" },
          { label: "Reserved", value: stats.reserved, color: "border-amber-500/30", textColor: "text-amber-300" },
          { label: "Arriving", value: stats.soon, color: "border-orange-500/30", textColor: "text-orange-300" },
        ].map((card) => (
          <div key={card.label} className={`rounded-lg border ${card.color} bg-[#0a0a0a] p-4`}>
            <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">{card.label}</p>
            <p className={`mt-2 font-display text-3xl ${card.textColor}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Column breakdown */}
      <div className="mt-4 grid max-w-full grid-cols-3 gap-3 overflow-x-auto">
        {colBreakdown.map(({ col, total, free, occupied, reserved }) => (
          <div key={col} className="rounded-lg border border-white/8 bg-[#0a0a0a] p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">
                Column {col}
              </p>
              <span className="text-[9px] text-white/30">{col <= 2 ? "2-Seater" : "4-Seater"}</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1">
                <div className="flex h-2 overflow-hidden rounded-full bg-white/5">
                  <div className="bg-emerald-400/60 transition-all" style={{ width: `${(free / total) * 100}%` }} />
                  <div className="bg-rose-400/60 transition-all" style={{ width: `${(occupied / total) * 100}%` }} />
                  <div className="bg-amber-400/60 transition-all" style={{ width: `${(reserved / total) * 100}%` }} />
                </div>
              </div>
              <span className="text-xs tabular-nums text-white/55">{free}/{total}</span>
            </div>
            {occupied > 0 && (
              <button
                onClick={() => handleBulkRelease(col)}
                className="mt-3 rounded px-3 py-1.5 text-[9px] font-medium uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/10 border border-rose-500/20"
              >
                Release all ({occupied})
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-6 flex w-full flex-wrap items-center gap-3 border-b border-white/8 pb-4">
        <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/40">Status:</span>
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilterStatus(opt.value)}
            className={`rounded-full px-3 py-2 text-[10px] uppercase tracking-[0.18em] transition min-h-[44px] sm:py-1.5 ${
              filterStatus === opt.value
                ? `border border-[#c9a961]/60 bg-[#c9a961]/10 ${opt.color}`
                : "border border-white/8 text-white/40 hover:border-white/20"
            }`}
          >
            {opt.label}
          </button>
        ))}
        <div className="mx-2 h-4 w-px bg-white/10" />
        <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/40">Column:</span>
        {columnOptions.map((opt) => (
          <button
            key={String(opt.value)}
            onClick={() => setFilterColumn(opt.value)}
            className={`rounded-full px-3 py-2 text-[10px] uppercase tracking-[0.18em] transition min-h-[44px] sm:py-1.5 ${
              filterColumn === opt.value
                ? "border border-[#c9a961]/60 bg-[#c9a961]/10 text-[#c9a961]"
                : "border border-white/8 text-white/40 hover:border-white/20"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Main content: Map + Detail panel */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Floor plan */}
        <div>
          <TableMap
            selectedId={selected?.id}
            onSelect={(t) => { setSelected(t); resetEdit(t); }}
            filterStatus={filterStatus}
            filterColumn={filterColumn}
            isAdmin
          />
        </div>

        {/* Detail panel */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.25 }}
                className="rounded-xl border border-[#c9a961]/25 bg-[#0a0a0a] overflow-hidden"
              >
                {/* Panel header */}
                <div className="border-b border-white/8 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">
                        Table {selected.number}
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-[#f5efe6]">
                        {selected.capacity} seats
                      </h3>
                      <p className="mt-1 text-xs text-white/45">
                        {selected.column && `Column ${selected.column}`} {selected.section && `· Section ${selected.section}`} · {selected.shape}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider ${
                        selected.status === "free" ? "bg-emerald-500/20 text-emerald-300" :
                        selected.status === "occupied" ? "bg-rose-500/20 text-rose-300" :
                        selected.status === "reserved" ? "bg-amber-500/20 text-amber-300" :
                        "bg-orange-500/20 text-orange-300"
                      }`}
                    >
                      {selected.status}
                    </span>
                  </div>
                </div>

                {/* Status selector */}
                <div className="border-b border-white/8 p-6">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-3">Table Status</p>
                  <div className="flex flex-wrap gap-2">
                    {statusList.map((s) => (
                      <button key={s.value} onClick={() => setEditStatus(s.value)}
                        className={`rounded-lg px-4 py-3 text-[10px] font-medium uppercase tracking-wider transition min-h-[44px] sm:py-2 ${
                          editStatus === s.value ? s.bg + " " + s.color : "border border-white/10 text-white/40 hover:border-white/25"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customer details */}
                {(editStatus === "occupied" || editStatus === "reserved" || editStatus === "soon") && (
                  <div className="border-b border-white/8 p-6 space-y-4">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">Customer Details</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[9px] text-white/35 mb-1">{editStatus === "occupied" ? "Guest name" : "Reserved under"}</p>
                        <input value={editName} onChange={(e) => setEditName(e.target.value)}
                          placeholder="Enter name" className="w-full rounded border border-white/8 bg-black/40 px-3 py-2 text-xs text-[#f5efe6] outline-none focus:border-[#c9a961]/60" />
                      </div>
                      {editStatus !== "occupied" && (
                        <>
                          <div>
                            <p className="text-[9px] text-white/35 mb-1">Party size</p>
                            <input type="number" value={editParty} onChange={(e) => setEditParty(e.target.value)}
                              placeholder="Guests" min="1" className="w-full rounded border border-white/8 bg-black/40 px-3 py-2 text-xs text-[#f5efe6] outline-none focus:border-[#c9a961]/60" />
                          </div>
                          <div>
                            <p className="text-[9px] text-white/35 mb-1">Time</p>
                            <input value={editTime} onChange={(e) => setEditTime(e.target.value)}
                              placeholder="e.g. 7:30 PM" className="w-full rounded border border-white/8 bg-black/40 px-3 py-2 text-xs text-[#f5efe6] outline-none focus:border-[#c9a961]/60" />
                          </div>
                          <div>
                            <p className="text-[9px] text-white/35 mb-1">Phone (optional)</p>
                            <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)}
                              placeholder="+91..." className="w-full rounded border border-white/8 bg-black/40 px-3 py-2 text-xs text-[#f5efe6] outline-none focus:border-[#c9a961]/60" />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Save / actions */}
                <div className="border-b border-white/8 p-6">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleSaveTable}
                      className="rounded bg-[#c9a961] px-5 py-2.5 text-[10px] font-medium uppercase tracking-wider text-[#0a0a0a] hover:bg-[#e8c87a] transition">
                      Save Changes
                    </button>
                    <button onClick={() => setSelected(null)}
                      className="rounded-lg border border-white/10 px-5 py-2.5 text-[10px] uppercase tracking-wider text-white/50 hover:text-white/70 hover:border-white/20">
                      Deselect
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="p-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/8 bg-black/30 p-4">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">Table Info</p>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between"><dt className="text-white/55">Number</dt><dd className="text-[#f5efe6]">{selected.number}</dd></div>
                        <div className="flex justify-between"><dt className="text-white/55">Capacity</dt><dd className="text-[#f5efe6]">{selected.capacity} seats</dd></div>
                        <div className="flex justify-between"><dt className="text-white/55">Shape</dt><dd className="text-[#f5efe6] capitalize">{selected.shape}</dd></div>
                        <div className="flex justify-between"><dt className="text-white/55">Column</dt><dd className="text-[#f5efe6]">{selected.column || "—"}</dd></div>
                        <div className="flex justify-between"><dt className="text-white/55">Section</dt><dd className="text-[#f5efe6]">{selected.section || "—"}</dd></div>
                      </dl>
                    </div>
                    <div className="rounded-lg border border-white/8 bg-black/30 p-4">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">Live Data</p>
                      <dl className="mt-3 space-y-2 text-xs">
                        {selected.occupiedBy && (
                          <div className="flex justify-between"><dt className="text-white/55">Occupant</dt><dd className="text-rose-300">{selected.occupiedBy}</dd></div>
                        )}
                        {selected.reservedName && (
                          <div className="flex justify-between"><dt className="text-white/55">Guest</dt><dd className="text-amber-300">{selected.reservedName}</dd></div>
                        )}
                        {selected.reservedFor && (
                          <div className="flex justify-between"><dt className="text-white/55">Time</dt><dd className="text-amber-300">{selected.reservedFor}</dd></div>
                        )}
                        {selected.reservedParty && (
                          <div className="flex justify-between"><dt className="text-white/55">Party</dt><dd className="text-[#f5efe6]">{selected.reservedParty}</dd></div>
                        )}
                        {tableOrders.has(selected.id) && (
                          <div className="flex justify-between"><dt className="text-white/55">Active orders</dt><dd className="text-[#c9a961]">{tableOrders.get(selected.id)}</dd></div>
                        )}
                        {tableRequests.has(selected.id) && (
                          <div className="flex justify-between">
                            <dt className="text-white/55">Pending calls</dt>
                            <dd className="flex items-center gap-1.5 text-amber-300">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-70" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-400" />
                              </span>
                              {tableRequests.get(selected.id)}
                            </dd>
                          </div>
                        )}
                        {!selected.occupiedBy && !selected.reservedName && selected.status === "free" && (
                          <p className="text-emerald-300/70 text-center py-2">Table is available</p>
                        )}
                      </dl>
                    </div>
                  </div>

                  {/* Ambience tags */}
                  {selected.ambience.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-white/45 mb-2">Ambience</p>
                      <div className="flex flex-wrap gap-2">
                        {selected.ambience.map((a) => (
                          <span key={a} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-white/60">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-white/8 border-dashed bg-[#0a0a0a]/50 p-12 text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5 text-2xl text-white/25">
                  ⊞
                </div>
                <p className="mt-4 text-sm text-white/40">
                  Select a table on the floor plan
                </p>
                <p className="mt-1 text-xs text-white/25">
                  Click any table to view details, manage status, and see active orders
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
