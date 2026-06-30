"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { restaurant } from "@/app/lib/data";

const navLinks = [
  {
    heading: "Menu",
    items: [
      { label: "Veg Pizza", href: "/menu" },
      { label: "Non-Veg Pizza", href: "/menu" },
      { label: "Pasta", href: "/menu" },
      { label: "Burgers & Wraps", href: "/menu" },
    ],
  },
  {
    heading: "Order",
    items: [
      { label: "Home delivery", href: "/delivery" },
      { label: "Track order", href: "/account#orders" },
      { label: "Dine-in", href: "/dine-in" },
      { label: "Catering", href: "/contact" },
    ],
  },
  {
    heading: "Combos",
    items: [
      { label: "Family Feast", href: "/experience" },
      { label: "Date Night Combo", href: "/experience" },
      { label: "Party Pack", href: "/experience" },
      { label: "Munchies Box", href: "/experience" },
    ],
  },
  {
    heading: "More",
    items: [
      { label: "Rewards", href: "/loyalty" },
      { label: "Gallery", href: "/gallery" },
      { label: "Account", href: "/account" },
      { label: "Contact us", href: "/contact" },
      { label: "Admin", href: "/admin" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer className="relative overflow-hidden bg-[#050505] pt-16 sm:pt-20 lg:pt-24">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(201,169,97,0.08), transparent 50%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col items-center gap-6 border-b border-white/8 pb-12 text-center sm:gap-8 sm:pb-16 lg:pb-20">
          <div className="eyebrow text-[10px] sm:text-xs">Pizza · Pasta · More</div>
          <h2 className="max-w-3xl font-display text-[clamp(1.5rem,5vw,4.5rem)] font-medium leading-[1.15] text-[#f5efe6]">
            Delicious pizza.{" "}
            <span className="gold-shimmer italic font-light">Affordable prices.</span>{" "}
            Fast delivery.
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-white/55 sm:text-sm">
            Fresh ingredients, bold flavours, and free home delivery. Pizza at duty-free rates!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <Link href="/delivery" className="btn-gold !px-4 !py-2 text-[10px] sm:!px-5 sm:!py-2.5 sm:text-xs">
              <span>Order now</span>
            </Link>
            <Link href="/menu" className="btn-ghost !px-4 !py-2 text-[10px] sm:!px-5 sm:!py-2.5 sm:text-xs">
              Browse the menu
            </Link>
            <Link href="/dine-in" className="btn-ghost !px-4 !py-2 text-[10px] sm:!px-5 sm:!py-2.5 sm:text-xs">
              Dine with us
            </Link>
          </div>
        </div>

        <div className="grid gap-8 py-12 sm:grid-cols-2 sm:gap-10 sm:py-16 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative">
                <img src="/logo.png" alt="Downtown Pizza" className="relative h-16 w-auto max-w-[140px] object-contain drop-shadow-[0_0_12px_rgba(201,169,97,0.4)] sm:h-20 sm:max-w-[180px] lg:h-28 lg:max-w-[220px]" />
              </div>
              <span className="font-display text-base text-[#f5efe6] sm:text-lg lg:text-xl">
                Downtown <span className="text-[#c9a961]">Pizza</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/50 sm:text-sm">
              Delicious pizza crafted with love, served with a smile. Free home delivery across Patna.
            </p>

            <div className="mt-5 space-y-2 text-xs text-white/55 sm:mt-6">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#c9a961] sm:text-[10px]">
                Hours
              </p>
              <p className="text-xs sm:text-sm">{restaurant.hours.dinner}</p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#c9a961] sm:mt-3 sm:text-[10px]">
                Address
              </p>
              <p className="text-xs sm:text-sm">{restaurant.address}</p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#c9a961] sm:mt-3 sm:text-[10px]">
                Call us
              </p>
              <p className="text-xs sm:text-sm">{restaurant.phone}</p>
            </div>
          </div>

          {navLinks.map((group) => (
            <div key={group.heading}>
              <h4 className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961] sm:text-[10px]">
                {group.heading}
              </h4>
              <ul className="mt-3 space-y-2 sm:mt-5 sm:space-y-2.5">
                {group.items.map((item) => (
                  <li key={`${group.heading}-${item.href}-${item.label}`}>
                    <Link
                      href={item.href}
                      className={`text-xs transition ${
                        pathname === item.href ? "text-[#c9a961]" : "text-white/55 hover:text-[#f5efe6]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

          <div className="flex flex-col items-start justify-between gap-4 border-t border-white/8 py-6 sm:flex-row sm:items-center sm:gap-6 sm:py-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[9px] uppercase tracking-[0.22em] text-white/40 sm:gap-4 sm:text-[10px]">
            <span>© {new Date().getFullYear()} Downtown Pizza</span>
            <span className="hidden sm:inline">·</span>
            <Link href="/" className="hover:text-[#c9a961]">Privacy</Link>
            <span>·</span>
            <Link href="/" className="hover:text-[#c9a961]">Terms</Link>
            <span>·</span>
            <Link href="/contact" className="hover:text-[#c9a961]">Contact</Link>
          </div>
          <div className="flex items-center gap-3">
            {[{ name: "instagram", url: "https://www.instagram.com/" }, { name: "zomato", url: "https://www.zomato.com/" }, { name: "whatsapp", url: "https://wa.me/" }].map((s) => (
              <Link
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-[#c9a961]/60 hover:text-[#c9a961] sm:h-9 sm:w-9 sm:min-h-0 sm:min-w-0"
              >
                <span className="text-[9px] font-medium uppercase tracking-wider sm:text-[10px]">{s.name[0]}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
