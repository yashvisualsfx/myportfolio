import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, RoundedBox, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

const ACCENT = "#c9a876";

// Approximate 65%-layout key widths (in "u", 1u = one standard keycap),
// modeled after the Kreo Hive 65: compact rows, no numpad, arrow cluster
// tucked bottom-right, metal volume knob at the top-right corner.
const U = 0.34;
const ROW_PITCH = U * 1.02;
const CAP_H = 0.085;
const DECK_Y = 0.26;
const PRESS_DEPTH = 0.05;
const PRESS_DURATION = 0.22;

const MAIN_ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1, 1.25],
];

// Labels in exactly the order buildLayout() pushes keys: row0..row4, then
// the arrow cluster (Left, Down, Right, Up).
const LABELS = [
  "Esc", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Bksp",
  "Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\",
  "Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "Enter",
  "Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Shift",
  "Ctrl", "Win", "Alt", "Space", "Alt", "Fn", "Ctrl",
  "←", "↓", "→", "↑",
];

function buildLayout() {
  const keys = [];
  const rowZ = MAIN_ROWS.map((_, i) => (i - 2) * ROW_PITCH);
  let maxRight = 0;

  MAIN_ROWS.forEach((row, rowIndex) => {
    let x = 0;
    row.forEach((w) => {
      keys.push({ cx: x + (w * U) / 2, cz: rowZ[rowIndex], w });
      x += w * U;
    });
    maxRight = Math.max(maxRight, x);
  });

  let bottomRowEnd = 0;
  MAIN_ROWS[4].forEach((w) => (bottomRowEnd += w * U));

  const arrowStart = bottomRowEnd + U * 0.5;
  keys.push(
    { cx: arrowStart + U * 0.5, cz: rowZ[4], w: 1 },
    { cx: arrowStart + U * 1.5, cz: rowZ[4], w: 1 },
    { cx: arrowStart + U * 2.5, cz: rowZ[4], w: 1 },
    { cx: arrowStart + U * 1.5, cz: rowZ[4] - ROW_PITCH, w: 1 }
  );
  maxRight = Math.max(maxRight, arrowStart + U * 3);

  const knob = { cx: maxRight - U * 0.85, cz: rowZ[0] };
  const centerX = maxRight / 2;
  const centerZ = (rowZ[0] + rowZ[4]) / 2;

  return {
    keys: keys.map((k, i) => ({ ...k, cx: k.cx - centerX, cz: k.cz - centerZ, label: LABELS[i] || "" })),
    knob: { cx: knob.cx - centerX, cz: knob.cz - centerZ },
    width: maxRight,
    depth: rowZ[4] - rowZ[0] + ROW_PITCH,
  };
}

function makeLabelTexture(text) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "rgba(235, 235, 240, 0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const big = text.length <= 2;
  ctx.font = `${big ? "bold 60px" : "bold 28px"} "JetBrains Mono", monospace`;
  ctx.fillText(text, size / 2, size / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();

/**
 * The hero centerpiece: a stylized 65%-layout mechanical keyboard (echoing
 * the creator's own desk setup) with labeled keycaps, a rainbow RGB
 * underglow bleeding out from beneath them, a spinning metal volume knob,
 * a ring of glinting glass shards orbiting the deck, and a lone key firing
 * off every second or so like an invisible hand is typing.
 */
export function HeroObject({ pointer, quality = "high" }) {
  const groupRef = useRef(null);
  const capsRef = useRef(null);
  const glowRef = useRef(null);
  const knobRef = useRef(null);
  const knobDotRef = useRef(null);
  const shardsRef = useRef(null);
  const labelRefs = useRef([]);
  const pressRef = useRef({ index: 0, start: 0, next: 0 });
  const isLow = quality === "low";

  const layout = useMemo(buildLayout, []);
  const labelTextures = useMemo(() => layout.keys.map((k) => makeLabelTexture(k.label)), [layout]);

  const shardData = useMemo(() => {
    const count = isLow ? 4 : 7;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 3.0 + (i % 3) * 0.4;
      return {
        angle,
        radius,
        y: Math.sin(i * 1.7) * 0.85,
        speed: 0.15 + (i % 3) * 0.05,
        scale: 0.2 + (i % 4) * 0.07,
        tilt: i * 0.6,
      };
    });
  }, [isLow]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      const baseTiltX = 0.48;
      const baseYaw = 0.62;
      const targetX = baseTiltX + (pointer ? pointer.y.get() * 0.12 : 0);
      const targetY = baseYaw + (pointer ? pointer.x.get() * 0.2 : 0) + t * 0.05;
      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetX, 4, delta);
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetY, 4, delta);
    }

    const press = pressRef.current;
    if (t > press.next) {
      let next = Math.floor(Math.random() * layout.keys.length);
      if (next === press.index) next = (next + 1) % layout.keys.length;
      press.index = next;
      press.start = t;
      press.next = t + 0.55 + Math.random() * 0.55;
    }
    const pressElapsed = t - press.start;
    const pressAmount =
      pressElapsed >= 0 && pressElapsed < PRESS_DURATION
        ? Math.sin((pressElapsed / PRESS_DURATION) * Math.PI)
        : 0;

    if (capsRef.current && glowRef.current) {
      layout.keys.forEach((k, i) => {
        const dip = i === press.index ? pressAmount * PRESS_DEPTH : 0;

        dummy.position.set(k.cx, -dip, k.cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(k.w * U * 0.86, 1, U * 0.86);
        dummy.updateMatrix();
        capsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.scale.set(k.w * U * 0.98, 1, U * 0.98);
        dummy.updateMatrix();
        glowRef.current.setMatrixAt(i, dummy.matrix);

        const hue = (((t * 0.1 + (k.cx + k.cz) * 0.08) % 1) + 1) % 1;
        const boost = i === press.index ? pressAmount * 0.35 : 0;
        tmpColor.setHSL(hue, 0.85, Math.min(0.9, 0.55 + boost));
        glowRef.current.setColorAt(i, tmpColor);

        const label = labelRefs.current[i];
        if (label) label.position.y = DECK_Y + CAP_H / 2 + 0.002 - dip;
      });
      capsRef.current.instanceMatrix.needsUpdate = true;
      glowRef.current.instanceMatrix.needsUpdate = true;
      glowRef.current.instanceColor.needsUpdate = true;
    }

    if (knobRef.current) {
      knobRef.current.rotation.y = t * 0.6;
    }
    if (knobDotRef.current) {
      tmpColor.setHSL((t * 0.1) % 1, 0.9, 0.6);
      knobDotRef.current.material.color.copy(tmpColor);
    }

    if (shardsRef.current) {
      shardsRef.current.children.forEach((mesh, i) => {
        const d = shardData[i];
        if (!d) return;
        const a = d.angle + t * d.speed;
        mesh.position.set(Math.cos(a) * d.radius, d.y + Math.sin(t * 0.6 + i) * 0.25, Math.sin(a) * d.radius);
        mesh.rotation.x = t * 0.4 + d.tilt;
        mesh.rotation.y = t * 0.3 + d.tilt;
      });
    }
  });

  return (
    <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.35}>
      <group ref={groupRef} position={[1.9, -0.15, 0]} scale={0.42}>
        <RoundedBox
          args={[layout.width + U * 0.6, 0.32, layout.depth + U * 0.6]}
          radius={0.05}
          smoothness={4}
          position={[0, 0.02, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#151517" roughness={0.55} metalness={0.28} />
        </RoundedBox>

        <instancedMesh
          ref={glowRef}
          args={[null, null, layout.keys.length]}
          position={[0, DECK_Y - CAP_H * 0.6, 0]}
        >
          <boxGeometry args={[1, 0.03, 1]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        <instancedMesh ref={capsRef} args={[null, null, layout.keys.length]} position={[0, DECK_Y, 0]}>
          <boxGeometry args={[1, CAP_H, 1]} />
          <meshStandardMaterial color="#18181a" roughness={0.6} metalness={0.1} />
        </instancedMesh>

        {!isLow &&
          layout.keys.map((k, i) => (
            <mesh
              key={i}
              ref={(el) => (labelRefs.current[i] = el)}
              position={[k.cx, DECK_Y + CAP_H / 2 + 0.002, k.cz]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[U * 0.55, U * 0.48]} />
              <meshBasicMaterial
                map={labelTextures[i]}
                transparent
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          ))}

        <group position={[layout.knob.cx, DECK_Y + 0.11, layout.knob.cz]}>
          <mesh ref={knobRef} castShadow>
            <cylinderGeometry args={[0.16, 0.17, 0.16, 28]} />
            <meshStandardMaterial color="#c9cad0" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh ref={knobDotRef} position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.05, 20]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.1} toneMapped={false} />
          </mesh>
        </group>

        <group ref={shardsRef}>
          {shardData.map((d, i) => (
            <mesh key={i} scale={d.scale}>
              <octahedronGeometry args={[1, 0]} />
              {isLow ? (
                <meshStandardMaterial
                  color={ACCENT}
                  metalness={0.3}
                  roughness={0.15}
                  transparent
                  opacity={0.55}
                  emissive={ACCENT}
                  emissiveIntensity={0.15}
                />
              ) : (
                <MeshTransmissionMaterial
                  thickness={0.5}
                  roughness={0.05}
                  transmission={1}
                  ior={1.4}
                  chromaticAberration={0.04}
                  color={ACCENT}
                  distortion={0.1}
                  temporalDistortion={0.1}
                  envMapIntensity={1.2}
                />
              )}
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
}
