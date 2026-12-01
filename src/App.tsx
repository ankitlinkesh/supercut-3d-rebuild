import { useEffect } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Manifesto } from "./components/Manifesto";
import { Services } from "./components/Services";
import { CaseStudies } from "./components/CaseStudies";
import { Showcase } from "./components/Showcase";
import { Process } from "./components/Process";
import { Media } from "./components/Media";
import { Faq } from "./components/Faq";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { startSmoothScroll, scrollToHash, ScrollTrigger } from "./lib/scroll";

export default function App() {
  useEffect(() => {
    startSmoothScroll();
    // In-page links go through Lenis so the pinned sections stay in sync.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href^='#']");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const hash = a.getAttribute("href")!;
      if (hash.length < 2) return;
      e.preventDefault();
      scrollToHash(hash);
    };
    document.addEventListener("click", onClick);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    if (location.hash) setTimeout(() => scrollToHash(location.hash), 300);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
    };
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Manifesto />
        <CaseStudies />
        <Services />
        <Showcase />
        <Process />
        <Media />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
