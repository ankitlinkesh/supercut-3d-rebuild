import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { caseStudies } from "../content";
import { canRun3D } from "../lib/device";
import "./cases.css";

const CaseStudyScene = lazy(() => import("../three/CaseStudyScene"));
const N = caseStudies.length;

/** CSS coverflow used when WebGL is unavailable, reduced motion is requested or the stage is far away. */
function Coverflow({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  return (
    <div className="cs3__cover">
      {caseStudies.map((c, i) => {
        let off = i - active;
        if (off > N / 2) off -= N;
        if (off < -N / 2) off += N;
        const abs = Math.abs(off);
        const hidden = abs > 2.6;
        return (
          <button
            key={c.id}
            type="button"
            className={`cs3__card ${off === 0 ? "is-on" : ""}`}
            onClick={() => onSelect(i)}
            aria-label={`Case study: ${c.client}, ${c.title}`}
            aria-current={off === 0}
            tabIndex={hidden ? -1 : 0}
            style={
              {
                "--card-accent": c.accent,
                transform: `translate(-50%, -50%) translateX(${off * 46}%) translateZ(${-abs * 150}px) rotateY(${-off * 30}deg) scale(${1 - Math.min(abs, 2.6) * 0.09})`,
                opacity: hidden ? 0 : 1,
                zIndex: 20 - Math.round(abs),
                pointerEvents: hidden ? "none" : "auto",
              } as CSSProperties
            }
          >
            <img src={c.image} alt="" loading={i < 3 ? "eager" : "lazy"} />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Case-study section: twelve concept projects on an interactive 3D carousel,
 * with the six-part story (industry, problem, urgency, work, result, duration)
 * in a DOM panel so the copy stays selectable and readable.
 */
export function CaseStudies() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [live, setLive] = useState(false);
  const c = caseStudies[active];

  useEffect(() => {
    const el = root.current!;
    // load the 3D chunk a screen early, render only while on screen
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "700px" });
    const vis = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "100px" });
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, []);

  const select = useCallback((i: number) => setActive(((i % N) + N) % N), []);
  const step = (d: number) => setActive((a) => (a + d + N) % N);

  return (
    <section
      id="work"
      ref={root}
      className="cs3"
      aria-labelledby="cs-title"
      style={{ "--accent": c.accent } as CSSProperties}
    >
      <header className="cs3__head wrap">
        <p className="label">(02) Selected work</p>
        <h2 id="cs-title" className="display cs3__title">
          Case<br />studies
        </h2>
        <p className="cs3__note">
          Twelve concept projects across the industries we work in. Clients and projects are fictional, and figures are
          illustrative rather than audited results.
        </p>
      </header>

      <div className="cs3__body wrap">
        <div className="cs3__stage">
          <div className="cs3__glow" aria-hidden="true" />
          <div className="cs3__canvas" aria-hidden="true">
            {canRun3D && near ? (
              <Suspense fallback={null}>
                <CaseStudyScene active={active} onSelect={select} live={live} />
              </Suspense>
            ) : (
              <Coverflow active={active} onSelect={select} />
            )}
          </div>

          <div className="cs3__nav">
            <p className="cs3__count">
              <b>{String(active + 1).padStart(2, "0")}</b>
              <span>/ {String(N).padStart(2, "0")}</span>
            </p>
            <div className="cs3__arrows">
              <button type="button" onClick={() => step(-1)} aria-label="Previous case study">
                ←
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next case study">
                →
              </button>
            </div>
          </div>
        </div>

        <div className="cs3__panel" aria-live="polite">
          <div key={c.id} className="cs3__detail">
            <p className="cs3__kicker">
              <span className="cs3__pill">{c.industry}</span>
              <span>{c.service}</span>
            </p>
            <h3 className="cs3__h">{c.title}</h3>
            <p className="cs3__client">
              {c.client} <span>· Concept</span>
            </p>

            <dl className="cs3__facts">
              <div className="cs3__fact">
                <dt>The problem</dt>
                <dd>{c.problem}</dd>
              </div>
              <div className="cs3__fact">
                <dt>Why it was urgent</dt>
                <dd>{c.urgent}</dd>
              </div>
              <div className="cs3__fact">
                <dt>What we did</dt>
                <dd>{c.did}</dd>
              </div>
              <div className="cs3__fact cs3__fact--result">
                <dt>The result</dt>
                <dd>
                  <span className="cs3__metric">{c.metric}</span>
                  <span className="cs3__metric-label">{c.metricLabel}</span>
                  <span className="cs3__result-text">{c.result}</span>
                </dd>
              </div>
              <div className="cs3__fact">
                <dt>How long it took</dt>
                <dd>{c.timeline}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <ol className="cs3__index wrap" aria-label="All case studies">
        {caseStudies.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setActive(i)}
              className={i === active ? "is-active" : ""}
              aria-current={i === active}
            >
              <span className="cs3__idx">{String(i + 1).padStart(2, "0")}</span>
              {s.client}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
