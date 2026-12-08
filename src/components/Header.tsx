"use client";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { contactLinks } from "@/lib/contact";
import { LanguageSwitch } from "./LanguageSwitch";
import { Logo } from "./Logo";

const SECTIONS = ["import", "how", "cars", "faq", "contact"] as const;

/** Gets only the texts it needs: a client component's props are serialized into every page. */
export function Header({
  locale,
  nav,
  actions,
}: {
  locale: Locale;
  nav: Dictionary["nav"];
  actions: Dictionary["actions"];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const links = contactLinks();
  const solid = scrolled || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const navItems = (className: string) =>
    SECTIONS.map((id) => (
      <li key={id}>
        <a href={`/${locale}/#${id}`} onClick={() => setOpen(false)} className={className}>
          {nav[id]}
        </a>
      </li>
    ));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        solid ? "border-steel bg-black" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8 lg:h-20 xl:px-10">
        {/* On mobile the hero video already shows the logo, so the header logo waits until the header turns solid. */}
        <a
          href={`/${locale}/`}
          className={`glow shrink-0 rounded ${solid ? "visible" : "invisible lg:visible"}`}
        >
          <Logo className="h-10 w-auto lg:h-[52px]" />
        </a>

        <nav aria-label={nav.label} className="hidden lg:block">
          <ul className="flex gap-1 text-[0.9375rem]">
            {navItems("glow block rounded px-3 py-2 text-silver transition-colors hover:text-white")}
          </ul>
        </nav>

        <div className="flex items-center gap-2 lg:gap-4">
          <LanguageSwitch locale={locale} label={nav.language} />
          <a href={links.tel} className="btn btn-sm btn-primary glow hidden lg:inline-flex">
            {actions.call}
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="glow -mr-2 grid h-12 w-12 place-items-center rounded lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? nav.closeMenu : nav.openMenu}</span>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-menu" aria-label={nav.label} hidden={!open} className="bg-black px-5 pb-6 md:px-8 lg:hidden">
        <ul className="font-heading text-xl font-semibold">
          {navItems("glow flex min-h-12 items-center rounded text-silver-light")}
        </ul>
        <a href={links.tel} className="btn btn-primary glow mt-4 w-full">
          {actions.call}
        </a>
      </nav>
    </header>
  );
}
