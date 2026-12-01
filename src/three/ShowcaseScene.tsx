import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";
import { CameraModel, type CameraParts } from "./CameraModel";
import { StudioLights } from "./Studio";
import { kit } from "../content";

/** Viewing angle for each kit item: yaw (rad), pitch (rad), zoom. */
const VIEWS: Record<string, [number, number, number]> = {
  // model lens points along +X; yaw rotates that toward the viewer
  idle: [-2.3, 0.2, 1],
  lens: [-1.85, 0.08, 1.12],
  monitor: [2.75, 0.42, 1.12],
  matte: [-1.4, 0.18, 1.1],
  rec: [0.55, 0.1, 1.12],
};

type Props = { selected: string | null; onSelect: (id: string) => void; active: boolean };

function Rig({ selected, onSelect }: Omit<Props, "active">) {
  const outer = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  const [spots, setSpots] = useState<{ id: string; pos: THREE.Vector3 }[]>([]);
  const drag = useRef({ down: false, x: 0, offset: 0, vel: 0 });
  const { gl, size } = useThree();

  // pointer drag to orbit (yaw offset with inertia)
  useEffect(() => {
    const el = gl.domElement;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.down = true;
      d.x = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!d.down) return;
      const dx = (e.clientX - d.x) / 180;
      d.x = e.clientX;
      d.offset += dx;
      d.vel = dx;
    };
    const up = () => (d.down = false);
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
  }, [gl]);

  // a new selection re-centres the view on that part
  useEffect(() => {
    drag.current.offset = 0;
    drag.current.vel = 0;
  }, [selected]);

  const onParts = useCallback((p: CameraParts) => {
    const root = model.current;
    if (!root) return;
    root.updateWorldMatrix(true, true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const centre = (name: string, nudge = new THREE.Vector3()) => {
      const n = p.nodes[name];
      if (!n) return new THREE.Vector3();
      return new THREE.Box3().setFromObject(n).getCenter(new THREE.Vector3()).applyMatrix4(inv).add(nudge);
    };
    setSpots(
      kit.map((k) => ({
        id: k.id,
        pos:
          k.id === "rec"
            ? centre("buttons_mesh")
            : k.id === "matte"
              ? centre("lens_hood_mesh", new THREE.Vector3(0, 0.07, 0))
              : k.id === "monitor"
                ? centre("viewfinder_mesh", new THREE.Vector3(0, 0.03, 0))
                : centre("lens_mesh", new THREE.Vector3(0, 0.06, 0)),
      })),
    );
  }, []);

  useFrame((state, dt) => {
    const g = outer.current;
    if (!g) return;
    const d = drag.current;
    if (!d.down) {
      d.offset += d.vel;
      d.vel *= 0.92;
    }
    const [yaw, pitch, zoom] = VIEWS[selected ?? "idle"];
    const idleSpin = selected ? 0 : state.clock.elapsedTime * 0.12;
    const k = 1 - Math.exp(-dt * 5);
    g.rotation.y += (yaw + d.offset + idleSpin - g.rotation.y) * k;
    g.rotation.x += (pitch - g.rotation.x) * k;
    const base = size.width < 700 ? 3.1 : 3.7;
    const s = base * zoom;
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k);
  });

  return (
    <group ref={outer} position={[0, 0.1, 0]} scale={4.6}>
      <group ref={model}>
        <CameraModel onParts={onParts} envIntensity={2.4} />
        {spots.map((s, i) => (
          <Html key={s.id} position={s.pos} center zIndexRange={[10, 0]}>
            <button
              type="button"
              className={`kit-spot ${selected === s.id ? "is-on" : ""}`}
              onClick={() => onSelect(s.id)}
              aria-label={kit[i].label}
            >
              <span>{i + 1}</span>
            </button>
          </Html>
        ))}
      </group>
    </group>
  );
}

export default function ShowcaseScene({ selected, onSelect, active }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.4, 8.5], fov: 28 }}
      gl={{ antialias: true }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        camera.lookAt(0, 0, 0);
      }}
      style={{ cursor: "grab", touchAction: "pan-y" }}
    >
      <StudioLights rim="#9ec5ff" />
      <Suspense fallback={null}>
        <Rig selected={selected} onSelect={onSelect} />
        <ContactShadows position={[0, -1.05, 0]} opacity={0.6} scale={9} blur={2.4} far={3} />
      </Suspense>
    </Canvas>
  );
}
