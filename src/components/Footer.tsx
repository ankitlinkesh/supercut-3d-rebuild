import { nav, services, CONTACT_EMAIL } from "../content";
import { scrollToHash } from "../lib/scroll";
import "./footer.css";

export function Footer() {
  return (
    <footer className="ft">
      <div className="ft__top wrap">
        <div>
          <p className="label">Have a hard message to explain?</p>
          <a href="#contact" className="ft__big">Let's make it clear →</a>
        </div>
        <div className="ft__cols">
          <nav aria-label="Footer">
            <p className="label">Site</p>
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="link-line">{n.label}</a>
            ))}
          </nav>
          <div>
            <p className="label">Services</p>
            {services.map((s) => (
              <a key={s.id} href="#services" className="link-line">{s.title}</a>
            ))}
          </div>
          <div>
            <p className="label">Contact</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="link-line">{CONTACT_EMAIL}</a>
            <button type="button" className="link-line ft__top-btn" onClick={() => scrollToHash("#top")}>Back to top ↑</button>
          </div>
        </div>
      </div>
      <div className="ft__word" aria-hidden="true">
        <span className="logo__mark" />
      </div>
      <div className="ft__legal wrap">
        <span>© {new Date().getFullYear()} Supercut Studios LLP</span>
        <span>Case studies are fictional concepts. Photography is licensed stock. 3D camera: “Movie camera” by Riad saidi (BlendKit).</span>
      </div>
    </footer>
  );
}
