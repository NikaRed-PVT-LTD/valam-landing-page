import { type FocusEvent, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { SlashLink as Link } from "@/components/ui/SlashLink";
import { site } from "@/lib/content";
import { appHref, usePlatform } from "@/lib/usePlatform";
import { Button, Icon } from "@/components/ui";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const cta = appHref(usePlatform());

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Escape closes the open menu and hands focus back to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  // Tabbing out of the header (menu and toggle) closes the menu.
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
  };

  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={`header ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`} onBlur={onBlur}>
        <div className="container header__row">
          <Link to="/" className="brand" aria-label={`${site.name} home`}>
            <img src={site.logo} alt="" width={36} height={36} />
            {site.name}
          </Link>
          <div className="header__end">
            <Button href={cta} size="sm" className="header__cta">{site.cta.label}</Button>
            <button ref={toggle} className="menu-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
              <Icon name={open ? "x" : "menu"} />
            </button>
          </div>
          <nav id="main-nav" aria-label="Main" className={`nav ${open ? "is-open" : ""}`} onClick={() => setOpen(false)}>
            {site.nav.map((n) => (
              <Link key={n.href} className="link" to={n.href} aria-current={current(n.href) ? "page" : undefined}>{n.label}</Link>
            ))}
            <Button href={cta} size="sm">{site.cta.label}</Button>
          </nav>
        </div>
      </header>
      {open && <div className="nav-scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
    </>
  );
}
