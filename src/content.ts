/** All site copy and data in one place. */

export const CONTACT_EMAIL = "hello@supercutstudios.com";

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Studio", href: "#studio" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#contact" },
];

export const services = [
  {
    id: "corporate",
    title: "Corporate Films",
    line: "Brand stories for customers, employees, partners and stakeholders.",
    image: "/img/enterprise-960.webp",
    formats: ["Brand films", "Product launches", "Company profiles", "Customer testimonials", "Campaign & social cut-downs"],
  },
  {
    id: "explainer",
    title: "Explainers",
    line: "Complex products and services, understood in ninety seconds.",
    image: "/img/loan-application.webp",
    formats: ["Product introductions", "Features & benefits", "Demonstrations", "Financial & insurance explainers", "Comparisons"],
  },
  {
    id: "industrial",
    title: "Industrial",
    line: "Processes, machines and safe work practices, shown clearly.",
    image: "/img/plant-960.webp",
    formats: ["Machine operation", "Maintenance procedures", "Workplace safety", "Installation guides", "Process films"],
  },
  {
    id: "training",
    title: "Training",
    line: "Onboarding and learning people actually finish.",
    image: "/img/cpr-960.webp",
    formats: ["Employee onboarding", "SOP videos", "Software training", "Compliance", "Internal communication"],
  },
  {
    id: "animation",
    title: "Animation",
    line: "Data, systems and ideas turned into motion.",
    image: "/img/ai-studio.webp",
    formats: ["2D animation", "Motion graphics", "Data visualisation", "Process animation", "Animated presentations"],
  },
];

/**
 * Case studies are FICTIONAL concept projects. Client names are invented and do not
 * refer to real companies. The UI labels every one of them as a concept.
 */
export const caseStudies = [
  {
    id: "calder",
    client: "Calder & Rye Assurance",
    industry: "Insurance",
    service: "Corporate Film",
    year: "Concept",
    title: "A policy launch people could follow",
    description:
      "A launch film that walks advisers and customers through a new life policy: who it is for, what it covers and how to apply, told through one family's week.",
    approach: "Documentary-style casting, adviser interviews and a 60-second social cut.",
    image: "/img/policy-1920.webp",
    imageSmall: "/img/policy-960.webp",
    inset: "/img/corporate-insurance.webp",
    accent: "#BED817",
    tone: "#16130f",
  },
  {
    id: "brightmoor",
    client: "Brightmoor Steel",
    industry: "Manufacturing",
    service: "Industrial Film",
    year: "Concept",
    title: "Lock-out, tag-out, on the plant floor",
    description:
      "A maintenance-safety film shot on a working line, pairing real equipment with animated overlays that isolate each energy source step by step.",
    approach: "Plant walk-through, macro inserts and on-screen procedure graphics.",
    image: "/img/plant-1920.webp",
    imageSmall: "/img/plant-960.webp",
    inset: "/img/industrial-manufacturing.webp",
    accent: "#F9486B",
    tone: "#0d1114",
  },
  {
    id: "aster",
    client: "Aster Valley Health",
    industry: "Healthcare",
    service: "Training Film",
    year: "Concept",
    title: "Hands-only CPR in four minutes",
    description:
      "A community training film teaching hands-only CPR with clear rhythm cues, filmed with trainees rather than actors, designed for clinician review before release.",
    approach: "Two-camera practical sessions and a metronome-led edit.",
    image: "/img/cpr-1920.webp",
    imageSmall: "/img/cpr-960.webp",
    inset: "/img/training-healthcare.webp",
    accent: "#9EC5FF",
    tone: "#0c0f17",
  },
  {
    id: "fennix",
    client: "Fennix Drinks Co.",
    industry: "D2C",
    service: "Brand Film",
    year: "Concept",
    title: "Three flavours, one loud launch",
    description:
      "A hero film and thirty platform cut-downs for a new sparkling range, built around colour, texture and a single kinetic product move.",
    approach: "High-speed product photography and a modular edit system.",
    image: "/img/beverage-1920.webp",
    imageSmall: "/img/beverage-960.webp",
    inset: "/img/beverage-launch.webp",
    accent: "#FFB23F",
    tone: "#160f0a",
  },
  {
    id: "quayline",
    client: "Quayline Logistics",
    industry: "Logistics",
    service: "Explainer",
    year: "Concept",
    title: "From scan to doorstep",
    description:
      "An explainer that follows a parcel from warehouse scan to last-mile delivery, so customers and support teams read tracking statuses the same way.",
    approach: "Live-action warehouse footage with animated tracking milestones.",
    image: "/img/logistics-1920.webp",
    imageSmall: "/img/logistics-960.webp",
    inset: "/img/logistics-tracking.webp",
    accent: "#7CF0C8",
    tone: "#0a1210",
  },
];

export const process = [
  { n: "01", title: "Discover", text: "We learn the audience, the message and what must change after people watch." },
  { n: "02", title: "Concept & script", text: "One clear idea, a script and a board you can approve in days, not weeks." },
  { n: "03", title: "Produce", text: "Crew, cast, locations and animation, run by one producer from first call to wrap." },
  { n: "04", title: "Edit & refine", text: "Cut, grade, sound and motion graphics, with review rounds built into the schedule." },
  { n: "05", title: "Launch", text: "Masters, platform cut-downs and captions, delivered ready to publish." },
];

export const kit = [
  {
    id: "lens",
    label: "Cinematography",
    title: "Shot like cinema",
    text: "Cinema cameras, prime lenses and lighting crews on every live-action shoot.",
    node: "Lens",
  },
  {
    id: "monitor",
    label: "Live review",
    title: "You see it on set",
    text: "Remote client monitoring, so approvals happen while we are still filming.",
    node: "Monitor",
  },
  {
    id: "matte",
    label: "Grade & finish",
    title: "Finished in-house",
    text: "Edit, colour, sound and motion graphics under one roof, so nothing gets lost in hand-offs.",
    node: "MatteBox",
  },
  {
    id: "rec",
    label: "Turnaround",
    title: "Concept in 24 hours",
    text: "Share a brief and receive a written creative concept within one working day, free.",
    node: "Body",
  },
];

export const faqs = [
  {
    q: "How long does a corporate film take?",
    a: "Most projects run three to six weeks from approved concept to final delivery. Animation-only work can be faster.",
  },
  {
    q: "Do you work outside our city?",
    a: "Yes. We travel with a core crew and hire local specialists where it makes sense.",
  },
  {
    q: "What does the free concept include?",
    a: "A short written treatment: the core idea, the structure, a tone reference and a suggested format. No commitment.",
  },
  {
    q: "Can you handle regulated content?",
    a: "We build legal, compliance and subject-expert review into the schedule for banking, insurance, healthcare and industrial safety work.",
  },
];

export const projectTypes = ["Corporate film", "Explainer", "Industrial", "Training", "Animation", "Not sure yet"];
export const budgets = ["Under $10k", "$10k–$25k", "$25k–$50k", "$50k+"];
export const timelines = ["ASAP", "1–2 months", "3+ months", "Flexible"];
