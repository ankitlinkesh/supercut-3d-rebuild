import { useState, type FormEvent } from "react";
import { CONTACT_EMAIL, projectTypes, budgets, timelines } from "../content";
import "./contact.css";

type Fields = { name: string; company: string; email: string; type: string; budget: string; timeline: string; message: string };
const EMPTY: Fields = { name: "", company: "", email: "", type: "", budget: "", timeline: "", message: "" };

/**
 * Enquiry form. This is a static site with no backend, so submitting opens the
 * visitor's email app with the brief filled in, and says so on the button.
 */
export function Contact() {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [sent, setSent] = useState(false);

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setF((v) => ({ ...v, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!f.name.trim()) next.name = "Please add your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) next.email = "Please add a valid email.";
    if (!f.type) next.type = "Choose a project type.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`f-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    const body = [
      `Name: ${f.name}`,
      `Company: ${f.company || "-"}`,
      `Email: ${f.email}`,
      `Project type: ${f.type}`,
      `Budget: ${f.budget || "-"}`,
      `Timeline: ${f.timeline || "-"}`,
      "",
      f.message,
    ].join("\n");
    const subject = `Free concept request: ${f.type}${f.company ? ` for ${f.company}` : ""}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <span className="ct__err" id={`e-${k}`}>
        {errors[k]}
      </span>
    ) : null;

  return (
    <section id="contact" className="ct wrap" aria-labelledby="ct-title">
      <div className="ct__intro">
        <p className="label">(08) Start a project</p>
        <h2 id="ct-title" className="display ct__title">
          Got a hard<br />thing to <span>explain?</span>
        </h2>
        <p className="ct__lede">Tell us the goal. We send a written concept within one working day, free and with no commitment.</p>
        <ul className="ct__steps">
          <li><b>01</b> Tell us your goal</li>
          <li><b>02</b> Get a custom concept</li>
          <li><b>03</b> We create and deliver</li>
        </ul>
        <a href={`mailto:${CONTACT_EMAIL}`} className="ct__mail link-line">{CONTACT_EMAIL}</a>
      </div>

      <form className="ct__form" onSubmit={submit} noValidate>
        <div className="ct__row">
          <label className="ct__field">
            <span>Name *</span>
            <input id="f-name" value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
            {err("name")}
          </label>
          <label className="ct__field">
            <span>Company</span>
            <input id="f-company" value={f.company} onChange={set("company")} autoComplete="organization" />
          </label>
        </div>
        <label className="ct__field">
          <span>Work email *</span>
          <input id="f-email" type="email" value={f.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} />
          {err("email")}
        </label>

        <fieldset className="ct__chips">
          <legend>Project type *</legend>
          <div id="f-type" tabIndex={-1} aria-describedby={errors.type ? "e-type" : undefined}>
            {projectTypes.map((t) => (
              <label key={t} className={f.type === t ? "is-on" : ""}>
                <input type="radio" name="type" value={t} checked={f.type === t} onChange={set("type")} />
                {t}
              </label>
            ))}
          </div>
          {err("type")}
        </fieldset>

        <div className="ct__row">
          <label className="ct__field">
            <span>Budget</span>
            <select value={f.budget} onChange={set("budget")}>
              <option value="">Select</option>
              {budgets.map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          <label className="ct__field">
            <span>Timeline</span>
            <select value={f.timeline} onChange={set("timeline")}>
              <option value="">Select</option>
              {timelines.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <label className="ct__field">
          <span>What do you need to explain?</span>
          <textarea rows={4} value={f.message} onChange={set("message")} />
        </label>

        <button type="submit" className="btn ct__submit">
          <span>Send brief by email</span>
          <span className="dot" aria-hidden="true">→</span>
        </button>
        <p className="ct__fine" aria-live="polite">
          {sent
            ? `Your email app should open with the brief filled in. If it didn't, write to ${CONTACT_EMAIL}.`
            : "Opens your email app with the brief filled in. Nothing is stored on this site."}
        </p>
      </form>
    </section>
  );
}
