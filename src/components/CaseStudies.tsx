import { useEffect, useRef, useState, type CSSProperties } from "react";
import { caseStudies } from "../content";
import { gsap, ScrollTrigger, scrollToY } from "../lib/scroll";
import { reducedMotion } from "../lib/device";
import "./cases.css";

const N = caseStudies.length;

/**
 * Pinned, scroll-driven case studies: one featured project at a time.
 * Desktop pins the stage and scrubs between projects; small screens get a
 * stacked sequence with scroll-scrubbed image scaling instead of a pin.
 */
export function CaseStudies() {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const slides = gsap.utils.toArray<HTMLElement>(".cs__slide", el);
      gsap.set(slides.slice(1), { autoAlpha: 0 });
      gsap.set(slides.slice(1).map((s) => s.querySelector(".cs__frame")), { clipPath: "inset(100% 0% 0% 0%)" });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut", duration: 1 },
        scrollTrigger: {
          trigger: ".cs__pin",
          start: "top top",
          end: () => `+=${window.innerHeight * (N - 1) * 1.1}`,
          pin: true,
          scrub: 0.8,
          snap: { snapTo: 1 / (N - 1), duration: { min: 0.3, max: 0.8 }, delay: 0.08, ease: "power2.inOut" },
          onUpdate: (st) => setActive(Math.round(st.progress * (N - 1))),
        },
      });
      trigger.current = tl.scrollTrigger ?? null;

      slides.forEach((slide, i) => {
        if (i === 0) return;
        const prev = slides[i - 1];
        const at = i - 1;
        // out: previous project recedes and clears quickly
        tl.to(prev.querySelectorAll(".cs__reveal"), { yPercent: -110, stagger: 0.02, duration: 0.3, ease: "power2.in" }, at)
          .to(prev.querySelector(".cs__inset"), { yPercent: -40, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, at)
          .to(prev.querySelector(".cs__frame"), { scale: 0.88, autoAlpha: 0, duration: 0.55, ease: "power2.in" }, at + 0.05)
          .set(prev, { autoAlpha: 0 }, at + 0.62)
          // in: next project wipes up, image settles, copy and inset follow
          .set(slide, { autoAlpha: 1 }, at + 0.2)
          .to(slide.querySelector(".cs__frame"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "power3.inOut" }, at + 0.2)
          .fromTo(slide.querySelector(".cs__frame img"), { scale: 1.3 }, { scale: 1, duration: 0.8, ease: "power2.out" }, at + 0.2)
          .fromTo(slide.querySelector(".cs__copy"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, at + 0.5)
          .fromTo(slide.querySelectorAll(".cs__reveal"), { yPercent: 110 }, { yPercent: 0, stagger: 0.03, duration: 0.4, ease: "power3.out" }, at + 0.5)
          .fromTo(slide.querySelector(".cs__inset"), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out" }, at + 0.6)
          .to(el, { "--tone": caseStudies[i].tone, "--accent": caseStudies[i].accent, duration: 0.5 } as gsap.TweenVars, at + 0.2);
      });
      // a slow drift so every project stays alive while you read it
      slides.forEach((slide) =>
        gsap.to(slide.querySelector(".cs__inset img"), { yPercent: -12, ease: "none", duration: 6, yoyo: true, repeat: -1 }),
      );
      return () => (trigger.current = null);
    });

    mm.add("(max-width: 900px), (prefers-reduced-motion: reduce)", () => {
      if (reducedMotion) return;
      gsap.utils.toArray<HTMLElement>(".cs__slide", el).forEach((slide) => {
        gsap.fromTo(
          slide.querySelector(".cs__frame img"),
          { scale: 1.3 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: slide, start: "top bottom", end: "center center", scrub: true } },
        );
      });
    });

    return () => mm.revert();
  }, []);

  const jump = (i: number) => {
    const st = trigger.current;
    if (!st) {
      document.getElementById(`case-${caseStudies[i].id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    scrollToY(st.start + ((st.end - st.start) * i) / (N - 1) + 2);
  };

  const first = caseStudies[0];
  return (
    <section
      id="work"
      ref={root}
      className="cs"
      aria-labelledby="cs-title"
      style={{ "--tone": first.tone, "--accent": first.accent } as CSSProperties}
    >
      <header className="cs__head wrap">
        <p className="label">(02) Selected work</p>
        <h2 id="cs-title" className="display cs__title">
          Concept<br />films
        </h2>
        <p className="cs__note">
          Five concept projects showing how we approach a brief. Clients and projects are fictional and do not describe
          real engagements; photography is licensed stock.
        </p>
      </header>

      <div className="cs__pin">
        <div className="cs__ui wrap" aria-hidden="true">
          <div className="cs__count">
            <span className="cs__count-n">
              <span style={{ transform: `translateY(${-active}em)` }}>
                {caseStudies.map((_, i) => (
                  <b key={i}>0{i + 1}</b>
                ))}
              </span>
            </span>
            <span className="cs__count-t">/ 0{N}</span>
          </div>
          <div className="cs__bars">
            {caseStudies.map((c, i) => (
              <i key={c.id} className={i <= active ? "is-on" : ""} />
            ))}
          </div>
        </div>

        <nav className="cs__index wrap" aria-label="Case studies">
          {caseStudies.map((c, i) => (
            <button key={c.id} type="button" onClick={() => jump(i)} className={i === active ? "is-active" : ""} aria-current={i === active}>
              <span className="label">0{i + 1}</span> {c.client}
            </button>
          ))}
        </nav>

        <div className="cs__slides">
          {caseStudies.map((c, i) => (
            <article
              key={c.id}
              id={`case-${c.id}`}
              className={`cs__slide cs__slide--${i % 2 ? "b" : "a"}`}
              style={{ "--accent": c.accent } as CSSProperties}
              aria-label={`${c.client}: ${c.title}`}
            >
              <figure className="cs__frame">
                <img src={c.image} srcSet={`${c.imageSmall} 960w, ${c.image} 1920w`} sizes="(max-width: 900px) 100vw, 62vw" alt="" loading="eager" fetchPriority={i ? "low" : "auto"} />
                <figcaption className="cs__tag">Concept · fictional client</figcaption>
              </figure>
              <figure className="cs__inset" aria-hidden="true">
                <img src={c.inset} alt="" />
              </figure>
              <div className="cs__copy">
                <p className="cs__meta">
                  <span className="cs__mask"><span className="cs__reveal">{c.client}</span></span>
                  <span className="cs__mask"><span className="cs__reveal">{c.industry} — {c.service}</span></span>
                </p>
                <h3 className="cs__h">
                  <span className="cs__mask"><span className="cs__reveal">{c.title}</span></span>
                </h3>
                <div className="cs__mask">
                  <p className="cs__reveal cs__desc">{c.description}</p>
                </div>
                <div className="cs__mask">
                  <p className="cs__reveal cs__approach">
                    <span className="label">Approach</span> {c.approach}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
