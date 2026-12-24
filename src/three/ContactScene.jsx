import { SafeAsset } from "./SafeAsset";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { HeroObject } from "./HeroObject";
import { useTheme } from "../context/ThemeContext";

const SCENE_BG = { dark: "#0a0a0b", light: "#f3efe6" };

/**
 * A dimmer, static reprise of the hero sculpture for the contact section —
 * the site visually "loops back" to where it started.
 */
export function ContactScene({ quality = "high" }) {
  const { theme } = useTheme();
  const bg = SCENE_BG[theme];

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 9], fov: 40 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 7, 14]} />
      <Suspense fallback={null}>
        <HeroObject pointer={null} quality={quality} />
        <SafeAsset><Environment preset="city" environmentIntensity={0.35} /></SafeAsset>
      </Suspense>
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 4, 3]} intensity={0.9} color="#f2ede4" />
      <pointLight position={[-4, -2, -3]} intensity={1.2} color="#c9a876" />
    </Canvas>
  );
}
