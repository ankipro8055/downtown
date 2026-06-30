"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  createdAt: string;
};

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) setUsers(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleRole = async (user: AdminUser) => {
    const newRole = user.role === "admin" ? "customer" : "admin";
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });
    if (res.ok) fetchUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Admin / Users</p>
        <h1 className="mt-1 font-display text-3xl text-[#f5efe6]">User Management</h1>
        <p className="mt-1 text-xs text-white/45">Grant or revoke admin access for staff members</p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/8">
        <table className="w-full text-left text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-white/8 bg-white/[0.02]">
              <th className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Name</th>
              <th className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Email</th>
              <th className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Phone</th>
              <th className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Role</th>
              <th className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Joined</th>
              <th className="px-5 py-3 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-white/45">Loading users...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-white/45">No users found.</td></tr>
            ) : users.map((user) => (
              <tr key={user.id} className="transition hover:bg-white/[0.01]">
                <td className="px-5 py-4 text-sm text-[#f5efe6]">{user.name}</td>
                <td className="px-5 py-4 text-sm text-white/70">{user.email}</td>
                <td className="px-5 py-4 text-sm text-white/70">{user.phone || "—"}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                    user.role === "admin"
                      ? "bg-[#c9a961]/10 text-[#c9a961] border border-[#c9a961]/30"
                      : "bg-white/5 text-white/55 border border-white/10"
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-white/50">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-5 py-4">
                  {user.id !== session?.user?.id ? (
                    <button
                      onClick={() => toggleRole(user)}
                      className={`rounded px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider transition ${
                        user.role === "admin"
                          ? "border border-rose-400/30 text-rose-400 hover:bg-rose-400/10"
                          : "border border-[#c9a961]/30 text-[#c9a961] hover:bg-[#c9a961]/10"
                      }`}
                    >
                      {user.role === "admin" ? "Revoke Admin" : "Make Admin"}
                    </button>
                  ) : (
                    <span className="text-[10px] text-white/35 italic">You</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
