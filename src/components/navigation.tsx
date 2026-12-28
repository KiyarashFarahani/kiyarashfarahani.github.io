"use client";

import { useState, useEffect, useRef } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import Link from "./route-link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/lib/locale-context";
import { LANGUAGES } from "@/lib/locale-context";

const navControl = "inline-flex h-8 sm:h-9 items-center justify-center rounded-full transition-colors cursor-pointer";

export function Navigation() {
  const pathname = usePathname();
  const active = "/" + pathname.split("/")[1];
  const { locale, dict, setLocale } = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === locale) ?? LANGUAGES[0];

  useEffect(() => {
    if (pathname !== "/") delete document.documentElement.dataset.opening;
  }, [pathname]);

  useEffect(() => {
    let above = false;
    const handleScroll = () => {
      const next = window.scrollY > 50;
      if (above === next) return;
      above = next;
      setScrolled(next);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { label: dict.nav.home, href: "/" },
    { label: dict.nav.projects, href: "/projects" },
    { label: dict.nav.about, href: "/about" },
    { label: dict.nav.reach, href: "/reach" },
  ];

  if (active === "/admin") return null;
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-5 px-1 sm:px-4 pointer-events-none"
      style={{ paddingTop: "calc(1.25rem + env(safe-area-inset-top))" }}
    >
      <nav
        className={`pointer-events-auto flex items-center justify-center gap-0 min-[400px]:gap-1 sm:gap-2 rounded-full px-1 sm:px-3 py-2 sm:py-2 max-w-full min-w-0 transition-[background-color,box-shadow] duration-300 ${
          scrolled
            ? "bg-black/80 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
            : "bg-black/40 shadow-[0_4px_16px_rgba(0,0,0,0.2)]"
        }`}
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active === link.href ? "page" : undefined}
            className={`${navControl} relative px-1 min-[360px]:px-2 sm:px-4 text-[clamp(10px,2.7vw,14px)] sm:text-sm font-medium duration-200 whitespace-nowrap ${
              active === link.href ? "text-white bg-white/15" : "text-white/60 hover:text-white/90"
            }`}
          >
            <span className="relative z-10">{link.label}</span>
          </Link>
        ))}
        <div className="w-px h-5 bg-white/15 mx-0 sm:mx-1 shrink-0" />
        <div ref={menuRef} className="relative flex">
          <button
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Choose language"
            className={`${navControl} gap-1 sm:gap-2 px-2 sm:px-3 text-[11px] sm:text-xs font-bold bg-white/10 hover:bg-white/20 text-white shrink-0`}
          >
            <Globe size={12} className="opacity-80" />
            <span>{current.short}</span>
            <ChevronDown size={12} className={`opacity-60 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div
              role="menu"
              className={`absolute top-full mt-2 min-w-[180px] rounded-2xl bg-black/75 backdrop-blur-xl border border-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.45)] overflow-hidden p-2 ${locale === "fa" ? "left-0 right-auto" : "right-0"}`}
            >
              {LANGUAGES.map((lang) => {
                const active = locale === lang.code;
                return (
                  <button
                    key={lang.code}
                    role="menuitem"
                    onClick={() => {
                      setLocale(lang.code);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-sm transition-colors cursor-pointer ${
                      active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`text-xs font-bold w-7 text-center rounded-md py-1 ${active ? "bg-white text-black" : "bg-white/10 text-white/80"}`}>
                        {lang.short}
                      </span>
                      <span className="font-medium">{lang.native}</span>
                    </span>
                    {active && <Check size={16} className="text-white shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
