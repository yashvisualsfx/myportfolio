import { SafeAsset } from "./SafeAsset";
import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Sparkles, AdaptiveDpr } from "@react-three/drei";
import { HeroObject } from "./HeroObject";
import { useTheme } from "../context/ThemeContext";

const SCENE_BG = { dark: "#0a0a0b", light: "#f3efe6" };

function Rig({ emergeRef }) {
  useFrame((state) => {
    const emerge = emergeRef.current;
    state.camera.position.z = 8 - emerge * 2;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

function Lights({ emergeRef }) {
  const key = useRef(null);
  const rim = useRef(null);
  useFrame(() => {
    const e = emergeRef.current;
    if (key.current) key.current.intensity = 2.4 * e;
    if (rim.current) rim.current.intensity = 3.5 * e;
  });
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight ref={key} position={[4, 5, 4]} intensity={0} color="#f2ede4" />
      <pointLight ref={rim} position={[-4, -2, -3]} intensity={0} color="#c9a876" />
    </>
  );
}

/**
 * Full-bleed WebGL canvas for the hero. `emergeRef` is a mutable ref (0..1)
 * driven by the intro sequence so the object appears to rise out of darkness
 * without forcing React re-renders every frame.
 */
export function HeroScene({ pointer, emergeRef, quality, dpr }) {
  const { theme } = useTheme();
  const bg = SCENE_BG[theme];

  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 8], fov: 42 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 6, 13]} />
      <Suspense fallback={null}>
        <HeroObject pointer={pointer} quality={quality} />
        <SafeAsset><Environment preset="studio" environmentIntensity={0.85} /></SafeAsset>
        {quality !== "low" && (
          <Sparkles count={40} scale={[8, 5, 4]} size={1.5} speed={0.25} color="#c9a876" opacity={0.35} />
        )}
      </Suspense>
      <Lights emergeRef={emergeRef} />
      <Rig emergeRef={emergeRef} />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  );
}
