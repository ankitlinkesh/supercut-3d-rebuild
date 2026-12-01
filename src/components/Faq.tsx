import { useState } from "react";
import { faqs } from "../content";
import "./faq.css";

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="faq wrap" aria-labelledby="faq-title">
      <div className="faq__side">
        <p className="label">(07) FAQ</p>
        <h2 id="faq-title" className="faq__title">Good questions, straight answers.</h2>
      </div>
      <div className="faq__list">
        {faqs.map((f, i) => (
          <div key={f.q} className={`faq__item ${open === i ? "is-open" : ""}`}>
            <h3>
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}
                <span aria-hidden="true" className="faq__icon" />
              </button>
            </h3>
            <div id={`faq-${i}`} className="faq__a" role="region">
              <p>{f.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
