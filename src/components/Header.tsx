import { useEffect, useRef, useState } from "react";
import { nav } from "../content";
import { Logo } from "./Logo";
import { Menu } from "./Menu";
import "./header.css";

export function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 400 && y > last.current + 2) setHidden(true);
      else if (y < last.current - 2 || y < 400) setHidden(false);
      setSolid(y > window.innerHeight * 0.6);
      last.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={`hdr ${hidden && !open ? "is-hidden" : ""} ${solid && !open ? "is-solid" : ""}`}>
        <a href="#top" className="hdr__logo" aria-label="Supercut Studios, back to top">
          <Logo />
        </a>
        <nav className="hdr__nav" aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="hdr__link">
              <span data-text={n.label}>{n.label}</span>
            </a>
          ))}
        </nav>
        <div className="hdr__end">
          <a href="#contact" className="hdr__cta">Start a project</a>
          <button
            type="button"
            className={`hdr__burger ${open ? "is-open" : ""}`}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>
      <Menu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
