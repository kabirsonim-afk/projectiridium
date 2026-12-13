import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Group } from "three";

const colors = {
  black: "#080808",
  charcoal: "#1C1C1C",
  red: "#D91F2C",
  white: "#F2F2F2",
} as const;

type Triple = [number, number, number];

function Block({
  size,
  position,
  color,
}: {
  size: Triple;
  position: Triple;
  color: string;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.78} flatShading />
    </mesh>
  );
}

function Avatar() {
  const root = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const lastScroll = useRef(0);
  const runBlend = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const prefersReducedMotion = useRef(false);
  const ready = useRef(false);
  const viewport = useThree((state) => state.viewport);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion.current = motionPreference.matches;
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion.current = event.matches;
    };
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.current.y = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    motionPreference.addEventListener("change", onMotionPreferenceChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  useFrame((state, frameDelta) => {
    const currentRoot = root.current;
    if (!currentRoot) return;

    const delta = Math.min(frameDelta, 0.05);
    const scrollY = window.scrollY;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
    const reduced = prefersReducedMotion.current;
    const sideToSide = reduced ? 0 : Math.sin(progress * Math.PI * 4.4) * 0.045;
    const x = viewport.width * (0.24 + sideToSide);
    const y = reduced ? viewport.height * 0.06 : viewport.height * (0.075 - progress * 0.22);
    currentRoot.position.set(x, y, 0);
    currentRoot.scale.setScalar(Math.min(0.84, viewport.height * 0.19));
    currentRoot.rotation.y = reduced ? 0 : pointer.current.x * 0.13;
    currentRoot.rotation.z = reduced ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.018;

    const scrollDelta = scrollY - lastScroll.current;
    lastScroll.current = scrollY;
    const targetRun = reduced
      ? 0
      : Math.min(1, Math.abs(scrollDelta) / Math.max(delta, 0.016) / 850);
    runBlend.current += (targetRun - runBlend.current) * (1 - Math.exp(-8 * delta));

    const run = runBlend.current;
    const idle = 1 - run;
    const stride = scrollY * 0.018 + state.clock.elapsedTime * 0.55;
    const armSwing = Math.sin(stride) * 0.8 * run;
    const idleSway = Math.sin(state.clock.elapsedTime * 1.7) * 0.045 * idle;

    if (torso.current) {
      torso.current.position.y = Math.sin(stride * 2) * 0.035 * run + idleSway * 0.4;
      torso.current.rotation.x = 0.1 * run;
    }
    if (head.current) {
      head.current.rotation.x = pointer.current.y * 0.07 + Math.cos(stride * 2) * 0.025 * run;
      head.current.rotation.y = pointer.current.x * 0.12;
    }
    if (leftArm.current) leftArm.current.rotation.x = armSwing + idleSway;
    if (rightArm.current) rightArm.current.rotation.x = -armSwing - idleSway;
    if (leftLeg.current) leftLeg.current.rotation.x = -armSwing * 0.82;
    if (rightLeg.current) rightLeg.current.rotation.x = armSwing * 0.82;

    const wrapper = state.gl.domElement.parentElement;
    if (wrapper) {
      if (!ready.current) {
        wrapper.dataset["sceneReady"] = "true";
        ready.current = true;
      }
      wrapper.dataset["characterMotion"] = run > 0.3 ? "running" : "idle";
      wrapper.dataset["scrollProgress"] = progress.toFixed(2);
    }
  });

  return (
    <group ref={root}>
      <group ref={torso}>
        {/* Jacket body, collar, zipper and chest insignia */}
        <Block size={[0.98, 1.02, 0.52]} position={[0, 0.12, 0]} color={colors.charcoal} />
        <Block size={[0.74, 0.67, 0.035]} position={[0, 0.13, 0.278]} color={colors.black} />
        <Block size={[0.035, 0.72, 0.03]} position={[0, 0.13, 0.305]} color={colors.red} />
        <Block size={[0.06, 0.42, 0.025]} position={[-0.41, 0.35, 0.27]} color={colors.red} />
        <Block size={[0.06, 0.42, 0.025]} position={[0.41, 0.35, 0.27]} color={colors.red} />
        <Block size={[0.43, 0.18, 0.55]} position={[0, 0.65, 0]} color={colors.black} />
        <Block size={[0.2, 0.15, 0.04]} position={[0.25, 0.37, 0.3]} color={colors.red} />
        <Block size={[0.13, 0.08, 0.025]} position={[0.25, 0.37, 0.33]} color={colors.black} />
        <Block size={[0.055, 0.035, 0.02]} position={[0.25, 0.37, 0.35]} color={colors.white} />
        <Block size={[0.98, 0.11, 0.55]} position={[0, -0.4, 0]} color={colors.black} />
        <Block size={[0.18, 0.08, 0.035]} position={[0, -0.4, 0.3]} color={colors.red} />
      </group>

      {/* Blocky sleeves, red cuffs, and gloves */}
      <group ref={leftArm} position={[-0.61, 0.56, 0]}>
        <Block size={[0.38, 0.36, 0.48]} position={[0, -0.1, 0]} color={colors.charcoal} />
        <Block size={[0.34, 0.48, 0.42]} position={[0, -0.48, 0]} color={colors.charcoal} />
        <Block size={[0.36, 0.09, 0.44]} position={[0, -0.74, 0]} color={colors.red} />
        <Block size={[0.31, 0.25, 0.38]} position={[0, -0.91, 0]} color={colors.black} />
        <Block size={[0.05, 0.2, 0.03]} position={[-0.12, -0.48, 0.22]} color={colors.white} />
      </group>
      <group ref={rightArm} position={[0.61, 0.56, 0]}>
        <Block size={[0.38, 0.36, 0.48]} position={[0, -0.1, 0]} color={colors.charcoal} />
        <Block size={[0.34, 0.48, 0.42]} position={[0, -0.48, 0]} color={colors.charcoal} />
        <Block size={[0.36, 0.09, 0.44]} position={[0, -0.74, 0]} color={colors.red} />
        <Block size={[0.31, 0.25, 0.38]} position={[0, -0.91, 0]} color={colors.black} />
        <Block size={[0.05, 0.2, 0.03]} position={[0.12, -0.48, 0.22]} color={colors.red} />
      </group>

      {/* Dark trousers, scarlet outer seams, and squared boots */}
      <group ref={leftLeg} position={[-0.24, -0.43, 0]}>
        <Block size={[0.4, 0.75, 0.48]} position={[0, -0.34, 0]} color={colors.charcoal} />
        <Block size={[0.055, 0.59, 0.025]} position={[-0.16, -0.34, 0.25]} color={colors.red} />
        <Block size={[0.44, 0.22, 0.62]} position={[0, -0.81, 0.05]} color={colors.black} />
        <Block size={[0.46, 0.05, 0.63]} position={[0, -0.94, 0.05]} color={colors.red} />
      </group>
      <group ref={rightLeg} position={[0.24, -0.43, 0]}>
        <Block size={[0.4, 0.75, 0.48]} position={[0, -0.34, 0]} color={colors.charcoal} />
        <Block size={[0.055, 0.59, 0.025]} position={[0.16, -0.34, 0.25]} color={colors.red} />
        <Block size={[0.44, 0.22, 0.62]} position={[0, -0.81, 0.05]} color={colors.black} />
        <Block size={[0.46, 0.05, 0.63]} position={[0, -0.94, 0.05]} color={colors.red} />
      </group>

      {/* Face, swept hair and headset */}
      <Block size={[0.3, 0.2, 0.3]} position={[0, 0.72, 0]} color={colors.white} />
      <group ref={head} position={[0, 1.2, 0]}>
        <Block size={[0.8, 0.78, 0.74]} position={[0, 0, 0]} color={colors.white} />
        <Block size={[0.84, 0.18, 0.78]} position={[0, 0.43, 0]} color={colors.black} />
        <Block size={[0.49, 0.14, 0.08]} position={[-0.1, 0.29, 0.39]} color={colors.black} />
        <Block size={[0.07, 0.09, 0.025]} position={[0.08, 0.29, 0.445]} color={colors.red} />
        <Block size={[0.12, 0.13, 0.04]} position={[-0.17, 0.04, 0.39]} color={colors.black} />
        <Block size={[0.12, 0.13, 0.04]} position={[0.17, 0.04, 0.39]} color={colors.black} />
        <Block size={[0.045, 0.055, 0.025]} position={[-0.17, 0.045, 0.417]} color={colors.red} />
        <Block size={[0.045, 0.055, 0.025]} position={[0.17, 0.045, 0.417]} color={colors.red} />
        <Block size={[0.06, 0.04, 0.02]} position={[-0.17, 0.065, 0.432]} color={colors.white} />
        <Block size={[0.06, 0.04, 0.02]} position={[0.17, 0.065, 0.432]} color={colors.white} />
        <Block size={[0.13, 0.035, 0.025]} position={[-0.17, 0.16, 0.39]} color={colors.black} />
        <Block size={[0.13, 0.035, 0.025]} position={[0.17, 0.16, 0.39]} color={colors.black} />
        <Block size={[0.25, 0.045, 0.035]} position={[0, -0.2, 0.39]} color={colors.black} />
        <Block size={[0.05, 0.035, 0.025]} position={[-0.11, -0.17, 0.407]} color={colors.black} />
        <Block size={[0.05, 0.035, 0.025]} position={[0.11, -0.17, 0.407]} color={colors.black} />
        <Block size={[0.13, 0.3, 0.4]} position={[-0.46, 0.01, 0]} color={colors.black} />
        <Block size={[0.13, 0.3, 0.4]} position={[0.46, 0.01, 0]} color={colors.black} />
        <Block size={[0.04, 0.11, 0.025]} position={[0.46, 0.01, 0.22]} color={colors.red} />
      </group>
    </group>
  );
}

export default function CharacterScene() {
  return (
    <div className="character-scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 32 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        onCreated={({ gl }) => gl.setClearColor(colors.black, 0)}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[3, 5, 8]} intensity={2.2} color={colors.white} />
        <Avatar />
      </Canvas>
    </div>
  );
}