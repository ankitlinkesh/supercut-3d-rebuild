# Supercut Studios — 3D rebuild

A ground-up rebuild of the Supercut Studios website. The earlier versions
(`~/supercut-3d/site`, `~/projects/SUPERCUT 3D`) are untouched.

## Run

    npm install
    npm run dev        # http://127.0.0.1:5190
    npm run build      # typecheck + production build into dist/
    npm run preview    # http://127.0.0.1:4190

Testing helpers (Playwright Chromium):

    node scripts/interact.mjs http://127.0.0.1:4190/   # clicks every feature, 31 checks
    node scripts/shoot.mjs <url> 1440 900 desk          # screenshots into test-shots/
    node scripts/wheel.mjs "#work" 28 2 wcase           # wheel-scrolls a section like a visitor

URL switches: `?lite` forces the no-WebGL fallback, `?full` forces 3D.

## Stack

Vite + React 19 + TypeScript, Three.js via React Three Fiber and drei, GSAP
ScrollTrigger, Lenis smooth scroll. Plain CSS per component, no UI framework.

## Sections

| Section | File | Interaction |
| --- | --- | --- |
| Header / menu | `components/Header.tsx`, `Menu.tsx` | Hides on scroll down, full-screen menu on tablet/phone (Esc closes) |
| Hero | `components/Hero.tsx`, `three/HeroScene.tsx` | BlendKit cinema camera on a reflective floor; scroll slides it to centre and takes it apart |
| Studio statement | `components/Manifesto.tsx` | Words light up as you scroll |
| Case studies | `components/CaseStudies.tsx`, `three/CaseStudyScene.tsx` | Twelve projects on an interactive 3D card rail: drag to spin, click or use the index. Each story shows industry, problem, urgency, work, result and duration. CSS coverflow fallback on phones, reduced motion and devices without WebGL |
| Services | `components/Services.tsx` | Pinned list: all five film types start collapsed and drop down one at a time as you scroll |
| The kit (3D showcase) | `components/Showcase.tsx`, `three/ShowcaseScene.tsx` | Drag to rotate; hotspots and list rotate the camera to each part |
| Process | `components/Process.tsx` | Horizontal scroll on desktop, stacked on phones |
| Behind the scenes | `components/Media.tsx` | Layered parallax collage, scroll marquee |
| FAQ, Contact, Footer | `components/Faq.tsx`, `Contact.tsx`, `Footer.tsx` | Contact validates, then opens the visitor's email app with the brief |

All copy lives in `src/content.ts`.

## 3D assets (Blender)

**Camera (current):** "Movie camera" by Riad saidi, from BlendKit (royalty-free licence),
33 separate parts. Source: `blender/movie-camera.blend`, exported to
`blender/movie-camera-src.glb`, then compressed to `public/models/movie-camera.glb` (~614 KB):

    npx gltf-transform dedup blender/movie-camera-src.glb public/models/tmp.glb
    npx gltf-transform weld public/models/tmp.glb public/models/tmp.glb
    npx gltf-transform meshopt public/models/tmp.glb public/models/movie-camera.glb

In the hero the parts fly apart from the body as you scroll (`src/three/CameraModel.tsx`).
Check BlendKit's licence terms on serving a model file on a public website before launch.

**Earlier procedural camera (unused):**

`blender/build_camera.py` builds the cinema-camera rig procedurally and exports
a GLB; `blender/render_still.py` renders the hero still / fallback image.

    B=".../Tools/blender/blender-5.3.0-windows-x64/blender.exe"
    "$B" -b --factory-startup -P blender/build_camera.py -- <abs path>/blender/camera-src.glb
    npm run model     # dedup + weld + meshopt -> public/models/camera.glb (~320 KB)
    "$B" -b --factory-startup -P blender/render_still.py -- <abs path>/blender/camera-src.glb <abs path>/blender/still.png 96

Pass absolute paths; relative ones resolve against Blender's own folder.

## Performance and fallbacks

- No preloader. Text paints first; the 3D canvas loads lazily and fades in.
- Three.js only downloads when WebGL is used. Reduced motion, no WebGL2, or a
  low-end device (under 4 cores or under 3 GB memory) get the Blender still.
- Canvases stop rendering when off screen. DPR capped at 1.75.
- Production build is about 4.4 MB including all images and the model.

## Content notes

- **Case studies are fictional concepts.** Client names are invented, each
  story is labelled "Concept", and the result figures are illustrative rather
  than audited client results. Replace with real work when available.
- Photography is licensed Pexels stock (sources in `public/img/IMAGE-SOURCES.md`).
- The contact form has no backend. It opens an email to
  `hello@supercutstudios.com`; confirm that address before launch.
