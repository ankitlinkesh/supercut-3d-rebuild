import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { kit } from "../content";
import { canRun3D } from "../lib/device";
import "./showcase.css";

const ShowcaseScene = lazy(() => import("../three/ShowcaseScene"));

/** Interactive 3D product showcase: drag the camera, pick a part to learn how we work. */
export function Showcase() {
  const ref = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    // start loading a screen early, render only while on screen
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "800px" });
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, []);

  const current = kit.find((k) => k.id === selected);

  return (
    <section ref={ref} className="kit" aria-labelledby="kit-title">
      <div className="kit__stage">
        {canRun3D && near ? (
          <Suspense fallback={null}>
            <ShowcaseScene selected={selected} onSelect={setSelected} active={visible} />
          </Suspense>
        ) : (
          <img src="/img/camera-still.webp" alt="Supercut cinema camera rig" className="kit__still" loading="lazy" />
        )}
        {canRun3D && <p className="kit__hint label">Drag to rotate · tap a number</p>}
      </div>

      <div className="kit__panel">
        <p className="label">(04) The kit</p>
        <h2 id="kit-title" className="display kit__title">
          Built like<br />a film set
        </h2>
        <p className="kit__lede">One studio for the whole job. Pick a part of the rig to see what it means for your project.</p>
        <ol className="kit__list">
          {kit.map((k, i) => (
            <li key={k.id}>
              <button
                type="button"
                className={selected === k.id ? "is-on" : ""}
                aria-pressed={selected === k.id}
                onClick={() => setSelected(selected === k.id ? null : k.id)}
              >
                <span className="kit__n">{i + 1}</span>
                <span className="kit__l">{k.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="kit__detail" aria-live="polite">
          {current ? (
            <>
              <h3>{current.title}</h3>
              <p>{current.text}</p>
            </>
          ) : (
            <>
              <h3>Shoot, edit, animate, deliver</h3>
              <p>Live action and animation share one producer, one schedule and one review process.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
