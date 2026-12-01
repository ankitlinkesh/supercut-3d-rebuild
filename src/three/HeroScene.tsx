import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshReflectorMaterial, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { CameraModel } from "./CameraModel";
import { StudioLights } from "./Studio";
import { heroState } from "./state";
import { isTouch } from "../lib/device";

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Rig({ onReady }: { onReady: () => void }) {
  const group = useRef<THREE.Group>(null);
  const explode = useRef(0);
  const spread = useRef({ x: 0.4, y: 0.3 });
  const { size, camera } = useThree();
  const intro = useRef(0);
  const narrow = size.width < 900;

  useEffect(() => {
    // tell the page the scene has rendered at least once
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [onReady]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    intro.current = Math.min(1, intro.current + dt / 1.6);
    const ease = 1 - Math.pow(1 - intro.current, 4);
    const p = heroState.progress;
    const centreOn = smooth(0.02, 0.32, p); // slides to the middle as the copy leaves
    const apart = smooth(0.3, 0.66, p); // then the camera comes apart, and holds
    const t = state.clock.elapsedTime;
    const px = isTouch ? 0 : state.pointer.x;
    const py = isTouch ? 0 : state.pointer.y;

    // Lens points along model +X. Yaw -2.3 aims it to the front-left; the exploded view turns side-on.
    const baseX = narrow ? 0 : 2.15;
    const baseY = narrow ? (size.height > size.width * 1.4 ? 1.45 : 1.05) : 0.55;
    // once apart, shift so the camera body (which sits behind the rig's centre) lands mid-screen
    const x = THREE.MathUtils.lerp(THREE.MathUtils.lerp(baseX, 0, centreOn), -0.19 * g.scale.x, apart);
    const y = THREE.MathUtils.lerp(baseY, narrow ? 0.35 : -0.05, centreOn) + Math.sin(t * 0.9) * 0.04;
    const yaw = THREE.MathUtils.lerp(-2.3, -3.0, apart) + (1 - ease) * 1.2 + px * 0.16 + t * 0.0;
    const pitch = THREE.MathUtils.lerp(0.18, 0.12, apart) - py * 0.08;
    const k = 1 - Math.exp(-dt * 8);
    g.position.x += (x - g.position.x) * k;
    g.position.y += (y - (1 - ease) * 0.6 - g.position.y) * k;
    g.rotation.y += (yaw - g.rotation.y) * k;
    g.rotation.x += (pitch - g.rotation.x) * k;
    // fit the 0.8 m rig to the visible width (portrait phones are narrow)
    const base = Math.min(5.4, (state.viewport.width * 0.82) / 0.8);
    const s = THREE.MathUtils.lerp(base, base * (narrow ? 0.85 : 0.95), apart);
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k);
    explode.current += (apart - explode.current) * k;
    // half the visible frame at the model's depth, converted to model units
    spread.current.x = (state.viewport.width / 2) / g.scale.x;
    spread.current.y = (state.viewport.height / 2) / g.scale.x;

    camera.position.z += (9 - camera.position.z) * k;
    camera.position.y += (0.25 - camera.position.y) * k;
    camera.lookAt(0, g.position.y * 0.35 * (1 - centreOn), 0);
  });

  return (
    <group ref={group} position={[1.75, -0.45, 0]} rotation={[0.18, -1.1, 0]} scale={5.4}>
      <CameraModel explode={explode} spread={spread} envIntensity={3} />
    </group>
  );
}

function Floor({ narrow }: { narrow: boolean }) {
  return narrow ? (
    <ContactShadows position={[0, -0.95, 0]} opacity={0.55} scale={10} blur={2.6} far={3} />
  ) : (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.1, 0]}>
      <planeGeometry args={[40, 40]} />
      <MeshReflectorMaterial
        resolution={512}
        blur={[400, 120]}
        mixBlur={1}
        mixStrength={18}
        roughness={0.9}
        depthScale={1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.3}
        color="#0b0a0f"
        metalness={0.6}
        mirror={0}
      />
    </mesh>
  );
}

export default function HeroScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  const narrow = typeof window !== "undefined" && window.innerWidth < 900;
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, narrow ? 1.5 : 1.75]}
      camera={{ position: [0, 0.25, 9], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.3;
      }}
    >
      <color attach="background" args={["#07060a"]} />
      <fog attach="fog" args={["#07060a", 10, 24]} />
      <StudioLights />
      <directionalLight position={[2, 3, 6]} intensity={1.6} color="#f4f0ff" />
      <Suspense fallback={null}>
        <Rig onReady={onReady} />
        <Floor narrow={narrow} />
      </Suspense>
    </Canvas>
  );
}
