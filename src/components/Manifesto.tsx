import { useEffect, useRef } from "react";
import { gsap } from "../lib/scroll";
import "./manifesto.css";

const TEXT =
  "We turn complex products, processes and change into films people actually watch. For banks, manufacturers, hospitals and the teams who have to brief, approve and ship the video.";
const HIGHLIGHT = new Set(["actually", "watch."]);

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".mf__w",
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: { trigger: ".mf__text", start: "top 78%", end: "bottom 45%", scrub: true },
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="studio" className="mf wrap" aria-labelledby="mf-title">
      <div className="mf__side">
        <p className="label">(01) The studio</p>
        <h2 id="mf-title" className="sr-only">About Supercut Studios</h2>
      </div>
      <p className="mf__text">
        {TEXT.split(" ").map((w, i) => (
          <span key={i} className={`mf__w ${HIGHLIGHT.has(w) ? "is-hi" : ""}`}>
            {w}{" "}
          </span>
        ))}
      </p>
      <dl className="mf__facts">
        <div>
          <dt className="label">Disciplines</dt>
          <dd>Live action, 2D animation, motion graphics, edit & grade</dd>
        </div>
        <div>
          <dt className="label">Sectors</dt>
          <dd>Banking, insurance, manufacturing, healthcare, retail, D2C</dd>
        </div>
        <div>
          <dt className="label">Free concept</dt>
          <dd>Brief us today, read a written concept tomorrow</dd>
        </div>
      </dl>
    </section>
  );
}
