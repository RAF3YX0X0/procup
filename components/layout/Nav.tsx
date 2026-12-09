"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/Mark";
import { ProCupWordmark } from "@/components/brand/Wordmarks";
import { SoundToggle } from "./SoundToggle";
import { LiteToggle } from "./LiteToggle";
import { worlds, worldForPath } from "@/lib/worlds";
import { competitions, site } from "@/content/site";

const primary = [
  { href: "/about", label: "About" },
  { href: "/ambassadors", label: "Ambassadors" },
  { href: "/sponsor", label: "Sponsor" },
  { href: "/contact", label: "Contact" },
];

const worldLinks = [
  ...competitions.map((c) => ({ href: `/${c.id}`, label: c.name, sub: c.type, mark: c.mark, world: c.world })),
  { href: "/gg-night", label: "GG Night", sub: "Coming soon", mark: site.ggNight.mark, world: "ggnight" as const },
];

export function Nav() {
  const pathname = usePathname() || "/";
  const world = worlds[worldForPath(pathname)];
  const [open, setOpen] = useState(false);
  const [worldsOpen, setWorldsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const dd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setWorldsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!worldsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (dd.current && !dd.current.contains(e.target as Node)) setWorldsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setWorldsOpen(false);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [worldsOpen]);

  const comp = competitions.find((c) => pathname.startsWith(`/${c.id}`));
  const registerHref = comp ? `/register#${comp.id}` : "/register";

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-[100] bg-[var(--w-acc)] px-4 py-2 font-pixel font-bold text-black">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled || open ? "bg-[color-mix(in_srgb,var(--w-bg)_88%,transparent)] backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <nav aria-label="Main" className="container-x flex h-[var(--nav-h)] items-center gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="ProCUP 2027 home">
            <Mark src="/brand/procup-trophy.svg" size={30} priority />
            <ProCupWordmark className="text-[26px]" />
          </Link>

          {/* world indicator */}
          <span className="chip hidden whitespace-nowrap sm:inline-flex lg:hidden xl:inline-flex" title={`You are in the ${world.label}`}>
            <span className="block h-2.5 w-2.5" style={{ background: "var(--w-acc)", boxShadow: "0 0 8px var(--w-acc)" }} aria-hidden />
            <span className="sr-only">Current world: </span>
            {world.short}
          </span>

          <div className="ml-auto hidden items-center gap-0.5 lg:flex xl:gap-1">
            <Link href="/" className={navCls(pathname === "/")} aria-current={pathname === "/" ? "page" : undefined}>
              Home
            </Link>
            <div className="relative" ref={dd}>
              <button
                type="button"
                className={navCls(worldLinks.some((w) => pathname.startsWith(w.href)))}
                aria-expanded={worldsOpen}
                aria-controls="worlds-menu"
                onClick={() => setWorldsOpen((v) => !v)}
              >
                Worlds <span aria-hidden>▾</span>
              </button>
              {worldsOpen && (
                  <ul id="worlds-menu" className="panel absolute right-0 top-full mt-2 w-72 animate-[menu-drop_.15s_ease-out_both] p-2">
                    {worldLinks.map((w) => (
                      <li key={w.href}>
                        <Link
                          href={w.href}
                          className="flex items-center gap-3 p-2 hover:bg-white/5 focus-visible:bg-white/5"
                          aria-current={pathname.startsWith(w.href) ? "page" : undefined}
                        >
                          <Mark src={w.mark} size={32} />
                          <span>
                            <span className="block font-pixel text-lg font-bold leading-tight">{w.label}</span>
                            <span className="block text-xs text-[var(--w-muted)]">
                              {w.sub} · {worlds[w.world].short.toLowerCase()}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
            {primary.map((l) => (
              <Link key={l.href} href={l.href} className={navCls(pathname.startsWith(l.href))} aria-current={pathname.startsWith(l.href) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            <LiteToggle />
            <SoundToggle />
            <Link href={registerHref} className="btn btn-primary hidden shrink-0 whitespace-nowrap !min-h-[40px] !px-4 !py-2 !text-sm sm:inline-flex">
              Register
            </Link>
            <button
              ref={menuBtn}
              type="button"
              className="btn btn-ghost !min-h-[44px] !px-3 lg:!hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="grid gap-[4px]">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="block h-[4px] w-6 bg-current transition-transform"
                    style={{ transform: open ? (i === 0 ? "translateY(8px) rotate(45deg)" : i === 2 ? "translateY(-8px) rotate(-45deg)" : "scaleX(0)") : undefined }}
                  />
                ))}
              </span>
            </button>
          </div>
        </nav>
        <div className="h-[3px] w-full" style={{ background: "var(--w-strip)" }} aria-hidden />
      </header>

      {open && (
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 animate-[menu-wipe_.3s_cubic-bezier(.2,.8,.2,1)_both] overflow-y-auto bg-[var(--w-bg)] pb-10 pt-[calc(var(--nav-h)+16px)] lg:hidden"
          >
            <div className="container-x">
              <p className="eyebrow mb-3">Choose your world</p>
              <ul className="grid grid-cols-2 gap-2">
                {worldLinks.map((w, i) => (
                  <li key={w.href}>
                    <Link
                      ref={i === 0 ? firstLink : undefined}
                      href={w.href}
                      data-world={w.world}
                      className="panel flex h-full flex-col items-start gap-2 p-3"
                      aria-current={pathname.startsWith(w.href) ? "page" : undefined}
                    >
                      <Mark src={w.mark} size={36} />
                      <span className="font-pixel text-lg font-bold leading-tight">{w.label}</span>
                      <span className="text-xs text-[var(--w-muted)]">{w.sub}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 grid gap-1">
                {[{ href: "/", label: "Home" }, ...primary].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="flex min-h-[52px] items-center justify-between border-b-2 border-[var(--w-rule)] font-pixel text-2xl font-bold">
                      {l.label} <span aria-hidden className="text-[var(--w-acc)]">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={registerHref} className="btn btn-primary mt-6 w-full">
                Register now
              </Link>
            </div>
          </div>
        )}
    </>
  );
}

function navCls(active: boolean) {
  return `relative whitespace-nowrap px-2.5 py-2 font-pixel text-[17px] font-medium transition-colors hover:text-[var(--w-acc)] xl:px-3 ${
    active ? "text-[var(--w-acc)]" : "text-[var(--w-text)]"
  }`;
}
