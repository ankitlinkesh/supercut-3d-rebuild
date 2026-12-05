import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { caseStudies } from "../content";

const COUNT = caseStudies.length;
const CARD_W = 2.9;
const CARD_H = (CARD_W * 3) / 4;

const wrapIndex = (n: number) => ((Math.round(n) % COUNT) + COUNT) % COUNT;

/** Shortest signed distance between a card and the continuous carousel position. */
function offsetFor(i: number, p: number) {
  let d = (((i - p) % COUNT) + COUNT) % COUNT;
  if (d > COUNT / 2) d -= COUNT;
  return d;
}

type Props = { active: number; onSelect: (i: number) => void };

/**
 * Case-study cards arranged on a curved 3D rail. Drag to spin, click a card to
 * bring it forward. The continuous position is animated in the render loop so
 * React only re-renders when the selected study changes.
 */
function Cards({ active, onSelect }: Props) {
  const textures = useLoader(THREE.TextureLoader, caseStudies.map((c) => c.image));
  const refs = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const current = useRef(active);
  const target = useRef(active);
  const drag = useRef({ down: false, x: 0, moved: 0 });
  const { gl, size, camera } = useThree();

  useEffect(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    });
  }, [textures]);

  // Ease toward the selected card along the shortest way around the ring.
  useEffect(() => {
    const cur = current.current;
    let d = (((active - cur) % COUNT) + COUNT) % COUNT;
    if (d > COUNT / 2) d -= COUNT;
    target.current = cur + d;
  }, [active]);

  // Fit the ring into narrow stages.
  useEffect(() => {
    camera.position.z = size.width < 560 ? 8.2 : 6.15;
    camera.updateProjectionMatrix();
  }, [camera, size.width]);

  useEffect(() => {
    const el = gl.domElement;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.down = true;
      d.x = e.clientX;
      d.moved = 0;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!d.down) return;
      const dx = e.clientX - d.x;
      d.x = e.clientX;
      d.moved += Math.abs(dx);
      current.current -= dx / 190;
      target.current = current.current;
    };
    const up = () => {
      if (!d.down) return;
      d.down = false;
      if (d.moved > 8) onSelect(wrapIndex(current.current));
      else target.current = Math.round(current.current);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, onSelect]);

  useFrame((state, dt) => {
    const k = 1 - Math.exp(-dt * 6);
    if (!drag.current.down) current.current += (target.current - current.current) * k;
    const p = current.current;
    const t = state.clock.elapsedTime;

    caseStudies.forEach((_, i) => {
      const g = refs.current[i];
      if (!g) return;
      const off = offsetFor(i, p);
      const abs = Math.abs(off);
      g.position.x = off * 1.35;
      g.position.y = Math.sin(t * 0.7 + i) * 0.035;
      g.position.z = -abs * 0.9;
      g.rotation.y = -off * 0.36;
      g.scale.setScalar(1 - Math.min(abs, 4) * 0.05);
      g.visible = abs < 3.6;
      const m = mats.current[i];
      if (m) m.color.setScalar(1 - Math.min(abs, 3) * 0.2);
    });
  });

  return (
    <group position={[0, 0.05, 0]}>
      {caseStudies.map((c, i) => (
        <group
          key={c.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          visible={false}
        >
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[CARD_W + 0.07, CARD_H + 0.07]} />
            <meshBasicMaterial color={c.accent} toneMapped={false} />
          </mesh>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              if (drag.current.moved < 8) onSelect(i);
            }}
            onPointerOver={() => (gl.domElement.style.cursor = "pointer")}
            onPointerOut={() => (gl.domElement.style.cursor = "grab")}
          >
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshBasicMaterial
              ref={(m) => {
                mats.current[i] = m;
              }}
              map={textures[i]}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function CaseStudyScene({ active, onSelect, live }: Props & { live: boolean }) {
  return (
    <Canvas
      frameloop={live ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.15, 6.4], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      style={{ cursor: "grab", touchAction: "pan-y" }}
    >
      <Suspense fallback={null}>
        <Cards active={active} onSelect={onSelect} />
        <ContactShadows position={[0, -1.3, 0]} opacity={0.55} scale={9} blur={2.8} far={4} />
      </Suspense>
    </Canvas>
  );
}
