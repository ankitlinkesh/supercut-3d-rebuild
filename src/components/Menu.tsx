import { useEffect, useRef, type CSSProperties } from "react";
import { nav, CONTACT_EMAIL } from "../content";
import { lockScroll } from "../lib/scroll";

const thumbs = ["/img/policy-960.webp", "/img/enterprise-960.webp", "/img/marketing-960.webp", "/img/plant-960.webp", "/img/logistics-960.webp"];

/** Full-screen overlay menu, opened from the header button on small screens. */
export function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    ref.current?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={ref}
      id="site-menu"
      className={`menu ${open ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      inert={!open}
    >
      <nav className="menu__nav" aria-label="Menu">
        {nav.map((n, i) => (
          <a key={n.href} href={n.href} onClick={onClose} style={{ "--i": i } as CSSProperties}>
            <span className="menu__n">0{i + 1}</span>
            <span className="menu__t">{n.label}</span>
            <img src={thumbs[i]} alt="" loading="lazy" />
          </a>
        ))}
      </nav>
      <div className="menu__foot">
        <a href={`mailto:${CONTACT_EMAIL}`} className="link-line">{CONTACT_EMAIL}</a>
        <a href="#contact" onClick={onClose} className="btn">
          <span>Get a free concept</span>
          <span className="dot" aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}
