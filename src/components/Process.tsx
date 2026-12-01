import { useEffect, useRef } from "react";
import { process } from "../content";
import { gsap } from "../lib/scroll";
import "./process.css";

/** Five steps on a horizontal track that the page scrolls sideways (desktop); stacked on phones. */
export function Process() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector<HTMLElement>(".pr__track")!;
      const distance = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current!.querySelector(".pr__pin"),
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray<HTMLElement>(".pr__step", root.current!).forEach((step) => {
        gsap.from(step.querySelector(".pr__big"), {
          yPercent: 60,
          opacity: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: step, containerAnimation: tween, start: "left 95%", end: "left 55%", scrub: true },
        });
      });
      gsap.to(".pr__progress i", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: root.current!.querySelector(".pr__pin"), start: "top top", end: () => `+=${distance()}`, scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="process" ref={root} className="pr" aria-labelledby="pr-title">
      <div className="pr__pin">
        <div className="pr__track">
          <div className="pr__intro wrap">
            <p className="label">(05) Process</p>
            <h2 id="pr-title" className="display pr__title">
              Idea<br />to <span>impact</span>
            </h2>
            <p className="pr__lede">Five stages, one producer, no surprises. Most films ship in three to six weeks.</p>
          </div>
          {process.map((s) => (
            <article key={s.n} className="pr__step">
              <span className="pr__big" aria-hidden="true">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
          <div className="pr__end">
            <a href="#contact" className="btn">
              <span>Start with a free concept</span>
              <span className="dot" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        <div className="pr__progress wrap" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
