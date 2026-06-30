"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useApp } from "@/app/providers/AppProvider";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/pizza-builder", label: "Pizza Builder" },
  { href: "/delivery", label: "Delivery" },
  { href: "/dine-in", label: "Dine-in" },
  { href: "/experience", label: "Combos" },
  { href: "/loyalty", label: "Rewards" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const { state } = useApp();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const isLoggedIn = status === "authenticated" && session?.user;
  const isAdmin = isLoggedIn && (session?.user as any)?.role === "admin";
  const userName = session?.user?.name || state.user.name;
  const userEmail = session?.user?.email || state.user.email;
  const initials = userName
    .split(" ")
    .map((p: string) => p[0])
    .join("")
    .slice(0, 2);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setUserOpen(false);
  }, [pathname]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleSignOut = useCallback(async () => {
    setUserOpen(false);
    await signOut({ redirect: false });
    window.location.href = "/";
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || pathname !== "/"
          ? "bg-[#050505]/85 backdrop-blur-xl border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-4 sm:h-20 md:h-24 md:px-6 lg:h-28 lg:px-10">
        <Link href="/" className="group flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
          <div className="relative flex items-center justify-center">
            <img src="/logo.png" alt="Downtown Pizza" className="relative h-8 w-auto max-w-[clamp(55px,20vw,70px)] object-contain drop-shadow-[0_0_12px_rgba(201,169,97,0.4)] transition duration-300 group-hover:drop-shadow-[0_0_20px_rgba(201,169,97,0.6)] sm:h-12 sm:max-w-[100px] md:h-16 md:max-w-[180px] lg:h-20 lg:max-w-[220px]" />
          </div>
          <div className="hidden flex-col leading-none xs:flex sm:hidden md:flex max-w-full overflow-hidden">
            <span className="font-display text-[clamp(8px,2.5vw,10px)] font-semibold tracking-wide text-[#f5efe6] sm:text-xs md:text-base lg:text-xl truncate">
              Downtown <span className="text-[#c9a961]">Pizza</span>
            </span>
            <span className="text-[clamp(6px,1.8vw,7px)] uppercase tracking-[0.28em] text-white/40 sm:text-[8px] md:text-[9px] lg:text-[10px]">
              Patna · Since 2018
            </span>
          </div>
        </Link>

        <ul className="hidden items-center gap-4 lg:flex xl:gap-7">
          {links.map((l) => {
            const active = pathname === l.href || pathname?.startsWith(l.href + "/");
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`group relative text-[10px] font-medium uppercase tracking-[0.22em] transition xl:text-[11px] ${
                    active ? "text-[#c9a961]" : "text-white/70 hover:text-[#f5efe6]"
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute -bottom-1.5 left-1/2 h-px -translate-x-1/2 bg-[#c9a961] transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/delivery"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#c9a961]/40 bg-[#c9a961]/5 px-2 py-1.5 text-[8px] font-medium uppercase tracking-[0.2em] text-[#c9a961] backdrop-blur-md transition hover:bg-[#c9a961]/15 hover:border-[#c9a961] sm:px-3 sm:py-2 sm:text-[9px] sm:min-h-0 md:gap-1.5 md:px-3.5 md:py-2 md:text-[10px] lg:gap-2 lg:px-4 lg:py-2.5"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c9a961] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#c9a961]" />
            </span>
            <span className="hidden sm:inline md:hidden lg:inline">Order Now</span>
            <span className="sm:hidden md:inline lg:hidden">Order</span>
          </Link>

          <button
            onClick={() => window.dispatchEvent(new Event("open-cart"))}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 text-white/70 transition hover:border-[#c9a961] hover:text-[#c9a961] sm:h-10 sm:w-10 sm:min-h-0 sm:min-w-0 lg:hidden"
            aria-label="Cart"
          >
            <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
          </button>

          {isLoggedIn ? (
            <div className="relative">
              <button
                onClick={() => setUserOpen((v) => !v)}
                className="flex min-h-[44px] items-center gap-1 rounded-full border border-white/10 pr-2 pl-1 transition hover:border-[#c9a961] sm:h-10 sm:min-h-0 sm:pr-3 sm:pl-1.5"
                aria-label="Account"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e] font-display text-[10px] text-[#0a0a0a] sm:h-7 sm:w-7 sm:text-xs">
                  {initials}
                </span>
                <span className="hidden text-[8px] font-medium uppercase tracking-[0.22em] text-white/70 sm:inline md:text-[9px]">
                  {state.user.loyaltyTier}
                </span>
              </button>
              {userOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserOpen(false)} />
                  <div className="absolute right-0 top-11 z-50 w-56 origin-top-right overflow-hidden rounded-md border border-white/10 bg-[#0a0a0a]/95 shadow-2xl backdrop-blur-xl sm:w-64">
                    <div className="border-b border-white/10 p-3 sm:p-4">
                      <p className="text-[9px] uppercase tracking-[0.24em] text-[#c9a961] sm:text-[10px]">
                        Signed in
                      </p>
                      <p className="mt-1 font-display text-sm text-[#f5efe6] truncate">{userName}</p>
                      <p className="text-[9px] text-white/50 truncate sm:text-[10px]">{userEmail}</p>
                      <div className="mt-2 flex items-center gap-2 sm:mt-3">
                        <span className="rounded-full bg-[#c9a961] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em] text-[#0a0a0a] sm:px-2 sm:text-[9px]">
                          {state.user.loyaltyTier}
                        </span>
                        <span className="text-[9px] text-white/55 sm:text-[10px]">
                          {state.user.loyaltyPoints.toLocaleString()} pts
                        </span>
                      </div>
                    </div>
                    <ul className="p-1 sm:p-2">
                      {[
                        { label: "My account", href: "/account" },
                        { label: "Order history", href: "/account#orders" },
                        { label: "Rewards & offers", href: "/loyalty" },
                        { label: "VIP menu", href: "/vip" },
                        { label: "Help & support", href: "/contact" },
                        ...(isAdmin
                          ? [{ label: "Admin panel", href: "/admin" }]
                          : []),
                      ].map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            className="block rounded px-2 py-2 text-[11px] text-white/70 transition hover:bg-white/5 hover:text-[#f5efe6] sm:px-3 sm:text-xs"
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-white/10 p-2 sm:p-3">
                      <button
                        onClick={handleSignOut}
                        className="w-full rounded-full border border-white/10 py-1.5 text-[9px] uppercase tracking-[0.18em] text-white/55 hover:border-rose-400 hover:text-rose-300 sm:py-2 sm:text-[10px]"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex min-h-[44px] items-center gap-1 rounded-full border border-white/10 px-3 text-[9px] font-medium uppercase tracking-[0.2em] text-white/70 transition hover:border-[#c9a961] hover:text-[#c9a961] sm:h-10 sm:min-h-0 sm:px-4 sm:text-[10px]"
            >
              Sign In
            </Link>
          )}

          <button
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 sm:h-10 sm:w-10 sm:min-h-0 sm:min-w-0 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span className="flex flex-col gap-1">
              <span className={`block h-px w-4 bg-white transition sm:w-5 ${open ? "rotate-45 translate-y-[3px]" : ""}`} />
              <span className={`block h-px w-4 bg-white transition sm:w-5 ${open ? "-rotate-45 -translate-y-[3px]" : ""}`} />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
          <div className="relative z-50 border-t border-white/5 bg-[#050505]/95 backdrop-blur-xl lg:hidden">
            <ul className="grid grid-cols-2 gap-px px-4 py-3 sm:px-6 sm:py-4">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="flex min-h-[44px] items-center rounded px-3 py-2 text-[11px] uppercase tracking-[0.22em] transition active:bg-white/5 sm:text-xs"
                    style={{
                      color: pathname === l.href ? "#c9a961" : "rgba(255,255,255,0.7)",
                    }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="col-span-2 mt-2 border-t border-white/5 pt-2">
                <Link
                  href="/menu"
                  className="flex min-h-[44px] items-center justify-center rounded-full bg-[#c9a961] px-4 text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a] active:bg-[#e8c87a] sm:text-[11px]"
                >
                  Browse full menu
                </Link>
              </li>
            </ul>
          </div>
        </>
      )}
    </header>
  );
}
