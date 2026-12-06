import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type CharacterPalette = {
  signal: string;
  light: string;
  ink: string;
  dark: string;
  panel: string;
  muted: string;
};

type JourneyState = {
  progress: number;
  lastScrollAt: number;
  reducedMotion: boolean;
};

function readColorToken(token: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

function useCharacterPalette() {
  const [palette, setPalette] = useState<CharacterPalette | null>(null);

  useEffect(() => {
    setPalette({
      signal: readColorToken("--signal"),
      light: readColorToken("--foreground"),
      ink: readColorToken("--background"),
      dark: readColorToken("--card"),
      panel: readColorToken("--panel-raised"),
      muted: readColorToken("--muted-foreground"),
    });
  }, []);

  return palette;
}

function IridiumCharacter({
  palette,
  journey,
  stage,
}: {
  palette: CharacterPalette;
  journey: React.RefObject<JourneyState>;
  stage: React.RefObject<HTMLDivElement | null>;
}) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const motion = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const targetPointer = useRef({ x: 0, y: 0 });
  const lastMode = useRef<"idle" | "run" | null>(null);
  const firstFrame = useRef(false);

  useEffect(() => {
    const updatePointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.current.y = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    const resetPointer = () => {
      pointer.current = { x: 0, y: 0 };
    };
    window.addEventListener("pointermove", updatePointer, { passive: true });
    document.addEventListener("pointerleave", resetPointer);
    return () => {
      window.removeEventListener("pointermove", updatePointer);
      document.removeEventListener("pointerleave", resetPointer);
    };
  }, []);

  useFrame((state, delta) => {
    const actor = root.current;
    if (!actor) return;

    const settings = journey.current;
    const now = performance.now();
    const running = !settings.reducedMotion && now - settings.lastScrollAt < 420;
    const desiredMotion = running ? 1 : 0;
    const smoothing = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    motion.current += (desiredMotion - motion.current) * smoothing;
    targetPointer.current.x += (pointer.current.x - targetPointer.current.x) * smoothing;
    targetPointer.current.y += (pointer.current.y - targetPointer.current.y) * smoothing;

    const progress = settings.reducedMotion ? 0 : settings.progress;
    const runBlend = motion.current;
    const phase = state.clock.elapsedTime;
    const stride = Math.sin(phase * 9.2) * runBlend;
    const breathe = Math.sin(phase * 1.7) * (1 - runBlend);
    const pathX = 1.12 + Math.sin(progress * Math.PI * 3) * 0.28;
    const pathY = settings.reducedMotion ? 0 : 0.48 - progress * 1.03;

    actor.position.x = THREE.MathUtils.damp(actor.position.x, pathX, 2.8, Math.min(delta, 0.05));
    actor.position.y = pathY + breathe * 0.025 + Math.abs(stride) * 0.055;
    actor.rotation.y = Math.sin(progress * Math.PI * 2) * 0.11 + targetPointer.current.x * 0.18;
    actor.rotation.z = targetPointer.current.x * -0.035;
    actor.scale.setScalar(window.innerWidth < 760 ? 0.78 : 0.9);

    if (torso.current) {
      torso.current.rotation.x = runBlend * 0.055 + targetPointer.current.y * -0.035;
      torso.current.position.y = 0.4 + Math.abs(stride) * 0.025;
    }
    if (head.current) {
      head.current.rotation.y = targetPointer.current.x * 0.13;
      head.current.rotation.x = targetPointer.current.y * 0.045 + Math.sin(phase * 1.7) * 0.012;
    }
    if (leftArm.current) leftArm.current.rotation.x = -stride * 0.62 + breathe * 0.035;
    if (rightArm.current) rightArm.current.rotation.x = stride * 0.62 - breathe * 0.035;
    if (leftLeg.current) leftLeg.current.rotation.x = stride * 0.52;
    if (rightLeg.current) rightLeg.current.rotation.x = -stride * 0.52;

    const mode = running ? "run" : "idle";
    if (lastMode.current !== mode) {
      lastMode.current = mode;
      if (stage.current) stage.current.dataset["characterMotion"] = mode;
    }
    if (!firstFrame.current) {
      firstFrame.current = true;
      if (stage.current) stage.current.dataset["sceneReady"] = "true";
    }
  });

  return (
    <group ref={root} position={[1.12, 0.48, 0]}>
      <group ref={torso} position={[0, 0.4, 0]}>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.37, 0.52, 6, 14]} />
          <meshStandardMaterial color={palette.dark} roughness={0.68} />
        </mesh>
        <mesh position={[0, -0.48, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.35, 0.22, 12]} />
          <meshStandardMaterial color={palette.ink} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.54, 0.015]} castShadow>
          <boxGeometry args={[0.7, 0.18, 0.48]} />
          <meshStandardMaterial color={palette.panel} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.54, 0.265]}>
          <boxGeometry args={[0.38, 0.045, 0.018]} />
          <meshStandardMaterial color={palette.signal} emissive={palette.signal} emissiveIntensity={0.16} />
        </mesh>
        <mesh position={[0, 0.02, 0.356]}>
          <boxGeometry args={[0.022, 0.58, 0.022]} />
          <meshStandardMaterial color={palette.signal} />
        </mesh>
        <mesh position={[-0.19, 0.25, 0.361]}>
          <boxGeometry args={[0.15, 0.11, 0.025]} />
          <meshStandardMaterial color={palette.ink} />
        </mesh>
        <mesh position={[-0.19, 0.25, 0.378]}>
          <boxGeometry args={[0.085, 0.018, 0.008]} />
          <meshStandardMaterial color={palette.signal} />
        </mesh>
        <mesh position={[0.22, 0.3, 0.335]} rotation={[0, 0, -0.48]}>
          <boxGeometry args={[0.07, 0.33, 0.028]} />
          <meshStandardMaterial color={palette.signal} roughness={0.5} />
        </mesh>
        <mesh position={[-0.2, 0.3, 0.335]} rotation={[0, 0, 0.48]}>
          <boxGeometry args={[0.07, 0.33, 0.028]} />
          <meshStandardMaterial color={palette.signal} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.2, 12]} />
          <meshStandardMaterial color={palette.muted} roughness={0.82} />
        </mesh>

        <group ref={leftArm} position={[-0.45, 0.62, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.145, 0.31, 5, 10]} />
            <meshStandardMaterial color={palette.dark} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <cylinderGeometry args={[0.15, 0.14, 0.09, 12]} />
            <meshStandardMaterial color={palette.signal} />
          </mesh>
          <mesh position={[0, -0.67, 0.01]} castShadow>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshStandardMaterial color={palette.ink} roughness={0.56} />
          </mesh>
          <mesh position={[0.03, -0.68, 0.11]}>
            <boxGeometry args={[0.09, 0.055, 0.025]} />
            <meshStandardMaterial color={palette.panel} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.45, 0.62, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.145, 0.31, 5, 10]} />
            <meshStandardMaterial color={palette.dark} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.54, 0]}>
            <cylinderGeometry args={[0.15, 0.14, 0.09, 12]} />
            <meshStandardMaterial color={palette.signal} />
          </mesh>
          <mesh position={[0, -0.67, 0.01]} castShadow>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshStandardMaterial color={palette.ink} roughness={0.56} />
          </mesh>
          <mesh position={[-0.03, -0.68, 0.11]}>
            <boxGeometry args={[0.09, 0.055, 0.025]} />
            <meshStandardMaterial color={palette.panel} />
          </mesh>
        </group>
      </group>

      <group ref={leftLeg} position={[-0.2, -0.17, 0]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <capsuleGeometry args={[0.155, 0.34, 5, 10]} />
          <meshStandardMaterial color={palette.ink} roughness={0.76} />
        </mesh>
        <mesh position={[0, -0.18, 0.135]}>
          <boxGeometry args={[0.24, 0.055, 0.03]} />
          <meshStandardMaterial color={palette.panel} />
        </mesh>
        <mesh position={[0, -0.72, 0.075]} castShadow>
          <boxGeometry args={[0.3, 0.18, 0.49]} />
          <meshStandardMaterial color={palette.dark} roughness={0.48} />
        </mesh>
        <mesh position={[0, -0.64, 0.19]}>
          <boxGeometry args={[0.21, 0.025, 0.025]} />
          <meshStandardMaterial color={palette.signal} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.2, -0.17, 0]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <capsuleGeometry args={[0.155, 0.34, 5, 10]} />
          <meshStandardMaterial color={palette.ink} roughness={0.76} />
        </mesh>
        <mesh position={[0, -0.18, 0.135]}>
          <boxGeometry args={[0.24, 0.055, 0.03]} />
          <meshStandardMaterial color={palette.panel} />
        </mesh>
        <mesh position={[0, -0.72, 0.075]} castShadow>
          <boxGeometry args={[0.3, 0.18, 0.49]} />
          <meshStandardMaterial color={palette.dark} roughness={0.48} />
        </mesh>
        <mesh position={[0, -0.64, 0.19]}>
          <boxGeometry args={[0.21, 0.025, 0.025]} />
          <meshStandardMaterial color={palette.signal} />
        </mesh>
      </group>

      <group ref={head} position={[0, 1.38, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.3, 20, 16]} />
          <meshStandardMaterial color={palette.light} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.19, -0.035]} castShadow>
          <sphereGeometry args={[0.31, 16, 10]} />
          <meshStandardMaterial color={palette.ink} roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.07, 0.245]}>
          <boxGeometry args={[0.24, 0.11, 0.045]} />
          <meshStandardMaterial color={palette.ink} />
        </mesh>
        <mesh position={[-0.105, 0.015, 0.258]}>
          <sphereGeometry args={[0.039, 12, 10]} />
          <meshStandardMaterial color={palette.ink} roughness={0.35} />
        </mesh>
        <mesh position={[0.105, 0.015, 0.258]}>
          <sphereGeometry args={[0.039, 12, 10]} />
          <meshStandardMaterial color={palette.ink} roughness={0.35} />
        </mesh>
        <mesh position={[-0.105, 0.015, 0.294]}>
          <sphereGeometry args={[0.014, 10, 8]} />
          <meshStandardMaterial color={palette.signal} emissive={palette.signal} emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0.105, 0.015, 0.294]}>
          <sphereGeometry args={[0.014, 10, 8]} />
          <meshStandardMaterial color={palette.signal} emissive={palette.signal} emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[-0.105, 0.075, 0.264]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.09, 0.018, 0.02]} />
          <meshStandardMaterial color={palette.ink} />
        </mesh>
        <mesh position={[0.105, 0.075, 0.264]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.09, 0.018, 0.02]} />
          <meshStandardMaterial color={palette.ink} />
        </mesh>
        <mesh position={[0, -0.045, 0.28]}>
          <boxGeometry args={[0.042, 0.07, 0.05]} />
          <meshStandardMaterial color={palette.muted} roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.135, 0.25]}>
          <boxGeometry args={[0.105, 0.018, 0.02]} />
          <meshStandardMaterial color={palette.ink} />
        </mesh>
        <mesh position={[-0.29, -0.02, 0]}>
          <sphereGeometry args={[0.075, 12, 10]} />
          <meshStandardMaterial color={palette.light} roughness={0.72} />
        </mesh>
        <mesh position={[0.29, -0.02, 0]}>
          <sphereGeometry args={[0.075, 12, 10]} />
          <meshStandardMaterial color={palette.light} roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
}

export default function CharacterScene() {
  const stage = useRef<HTMLDivElement>(null);
  const palette = useCharacterPalette();
  const journey = useRef<JourneyState>({ progress: 0, lastScrollAt: -Infinity, reducedMotion: false });

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateProgress = (markMotion: boolean) => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      journey.current.progress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      journey.current.reducedMotion = motionQuery.matches;
      if (markMotion) journey.current.lastScrollAt = performance.now();
    };
    const onScroll = () => updateProgress(true);
    const onResize = () => updateProgress(false);
    updateProgress(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    motionQuery.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motionQuery.removeEventListener("change", onResize);
    };
  }, []);

  return (
    <div ref={stage} className="character-scene" aria-label="Original animated Iridium character">
      <Canvas
        camera={{ position: [0, 0, 7.2], fov: 32 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.45} />
        <directionalLight position={[3, 5, 6]} intensity={2.2} />
        <directionalLight position={[-4, 2, -3]} intensity={1.15} />
        {palette && <pointLight position={[1, 2, 3]} color={palette.signal} intensity={0.6} />}
        {palette && <IridiumCharacter palette={palette} journey={journey} stage={stage} />}
      </Canvas>
    </div>
  );
}