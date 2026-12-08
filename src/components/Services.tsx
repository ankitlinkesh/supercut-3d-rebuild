import { useEffect, useRef, useState } from "react";
import { services } from "../content";
import { gsap, ScrollTrigger, scrollToY, scrollToHash } from "../lib/scroll";
import "./services.css";

/** Five film types as oversized rows that drop down one at a time as the pinned list scrolls. */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  const scrolly = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const el = root.current!;
    const list = el.querySelector<HTMLElement>(".sv__list")!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".sv__row", {
        yPercent: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: list, start: "top 85%" },
      });
      // Reserve room for the tallest open panel so the pin spacer never undersizes.
      const fit = () => {
        // Measure parts, not the list itself: while pinned GSAP fixes the list's height.
        const rows = Array.from(list.querySelectorAll<HTMLElement>(".sv__btn"), (b) => b.offsetHeight + 1).reduce((a, b) => a + b, 0);
        const tallest = Math.max(...Array.from(list.querySelectorAll<HTMLElement>(".sv__panel-in"), (p) => p.scrollHeight));
        list.style.minHeight = `${rows + tallest + 24}px`;
      };
      fit();
      // Pinned list: all rows start collapsed, then each film type drops down in turn as you scroll.
      const n = services.length;
      scrolly.current = ScrollTrigger.create({
        trigger: list,
        start: () => `top ${Math.min(80, window.innerHeight * 0.08)}px`,
        end: () => `+=${window.innerHeight * 0.55 * n}`,
        pin: true,
        onRefreshInit: fit,
        onUpdate: (st) => setOpen(Math.min(n - 1, Math.floor(st.progress * n * 0.999))),
        onLeaveBack: () => setOpen(-1),
      });
      return () => {
        scrolly.current = null;
        list.style.minHeight = "";
      };
    });
    // Hero "five ways" links: jump here and open that type.
    const onOpen = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (scrolly.current) return jump(i);
      setOpen(i);
      scrollToHash(`#service-${services[i].id}`);
    };
    window.addEventListener("service:open", onOpen);
    return () => {
      mm.revert();
      window.removeEventListener("service:open", onOpen);
    };
  }, []);

  const jump = (i: number) => {
    const st = scrolly.current!;
    scrollToY(st.start + ((st.end - st.start) * (i + 0.5)) / services.length);
  };

  /** A click jumps the scroll position to that type (or toggles it when not pinned). */
  const choose = (i: number) => (scrolly.current ? jump(i) : setOpen(open === i ? -1 : i));

  return (
    <section id="services" ref={root} className="sv wrap" aria-labelledby="sv-title">
      <div className="section-head">
        <p className="label">(03) Services</p>
        <h2 id="sv-title" className="display sv__title">What we make</h2>
      </div>

      <ul className="sv__list">
        {services.map((s, i) => {
          const isOpen = open === i;
          return (
            <li key={s.id} id={`service-${s.id}`} className={`sv__row ${isOpen ? "is-open" : ""}`}>
              <h3>
                <button type="button" className="sv__btn" aria-expanded={isOpen} aria-controls={`sv-panel-${s.id}`} onClick={() => choose(i)}>
                  <span className="sv__n">0{i + 1}</span>
                  <span className="sv__name">{s.title}</span>
                  <span className="sv__line">{s.line}</span>
                  <span className="sv__plus" aria-hidden="true" />
                </button>
              </h3>
              <div id={`sv-panel-${s.id}`} className="sv__panel" role="region" aria-label={`${s.title} formats`}>
                <div className="sv__panel-in">
                  <img src={s.image} alt="" loading="lazy" className="sv__thumb" />
                  <ul className="sv__formats">
                    {s.formats.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <a href="#contact" className="btn btn--ghost sv__cta">
                    <span>Brief us on {s.title.toLowerCase()}</span>
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

    </section>
  );
}
