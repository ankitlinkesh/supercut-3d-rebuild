import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";
import "./media.css";

const SHOTS = [
  { src: "/img/hero-bg.webp", alt: "Crew lighting an interview set", cap: "Interview lighting", speed: 8, cls: "m1" },
  { src: "/img/marketing-960.webp", alt: "Team reviewing research on a whiteboard", cap: "Discovery workshop", speed: 14, cls: "m2" },
  { src: "/img/behind-scenes.webp", alt: "Camera operator and monitors on set", cap: "On set", speed: -8, cls: "m3" },
  { src: "/img/logistics-960.webp", alt: "Warehouse worker scanning stock", cap: "Location scout", speed: 22, cls: "m4" },
  { src: "/img/ai-studio.webp", alt: "Edit suite with motion graphics on screen", cap: "Edit & motion", speed: -14, cls: "m5" },
];

const WORDS = ["Corporate films", "Explainers", "Industrial", "Training", "Animation", "Motion graphics", "Edit & grade"];

/** Behind-the-scenes collage with layered parallax, plus a scroll-linked marquee. */
export function Media() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".md__shot").forEach((el) => {
        const speed = Number(el.dataset.speed);
        gsap.fromTo(el, { yPercent: speed }, { yPercent: -speed, ease: "none", scrollTrigger: { trigger: ".md__grid", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(el.querySelector("img"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom center", scrub: true } });
      });
      gsap.to(".md__marquee-row", { xPercent: -30, ease: "none", scrollTrigger: { trigger: ".md__marquee", start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="md" aria-labelledby="md-title">
      <div className="md__marquee" aria-hidden="true">
        <div className="md__marquee-row display">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i}>
              {w} <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      <div className="wrap md__head">
        <p className="label">(06) Behind the scenes</p>
        <h2 id="md-title" className="md__title">
          Small crew. <em>Big</em> production values.
        </h2>
      </div>

      <div className="md__grid wrap">
        {SHOTS.map((s) => (
          <figure key={s.cls} className={`md__shot md__${s.cls}`} data-speed={s.speed}>
            <div className="md__img">
              <img src={s.src} alt={s.alt} loading="lazy" />
            </div>
            <figcaption className="label">{s.cap}</figcaption>
          </figure>
        ))}
      </div>
      <p className="wrap md__credit label">Photography: licensed stock, illustrative only.</p>
    </section>
  );
}
