import { useAnimations, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import characterAsset from "@/assets/models/iridium-mascot.glb.asset.json";

function AnimatedCharacter({ stage }: { stage: React.RefObject<HTMLDivElement | null> }) {
  const { scene, animations } = useGLTF(characterAsset.url, false, true);
  const rig = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const character = useMemo(() => clone(scene), [scene]);
  const { actions } = useAnimations(animations, rig);
  const framing = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(character);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const largest = Math.max(size.x, size.y, size.z);
    return { offset: new THREE.Vector3(-center.x, -bounds.min.y, -center.z), scale: largest > 0 ? 1.9 / largest : 1 };
  }, [character]);

  useLayoutEffect(() => {
    character.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }, [character]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const rect = stage.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      pointer.current = {
        x: Math.max(-1, Math.min(1, (event.clientX - cx) / (window.innerWidth / 2))),
        y: Math.max(-1, Math.min(1, (event.clientY - cy) / (window.innerHeight / 2))),
      };
    };
    const leave = () => { pointer.current = { x: 0, y: 0 }; };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [stage]);

  useEffect(() => {
    const idleName = ["idle", "idle v2", "idle v2 (from run)"].find((name) => actions[name]);
    const idle = idleName ? actions[idleName] : Object.values(actions)[0];
    idle?.reset().fadeIn(0.3).play();
    return () => {
      idle?.fadeOut(0.2);
    };
  }, [actions]);

  useFrame((state, delta) => {
    const group = rig.current;
    if (!group) return;
    const smoothing = 1 - Math.exp(-5 * Math.min(delta, 0.05));
    target.current.x += (pointer.current.x - target.current.x) * smoothing;
    target.current.y += (pointer.current.y - target.current.y) * smoothing;
    group.rotation.y = target.current.x * 0.42;
    group.rotation.x = target.current.y * -0.08;
    group.rotation.z = target.current.x * -0.035;
    group.position.x = target.current.x * 0.1;
    group.position.y = -1.15 + Math.sin(state.clock.elapsedTime * 1.4) * 0.045;
  });

  return (
    <group ref={rig} position={[0, -1.15, 0]}>
      <group position={framing.offset} scale={framing.scale}>
        <primitive object={character} />
      </group>
    </group>
  );
}

useGLTF.preload(characterAsset.url, false, true);

export default function CharacterScene() {
  const stage = useRef<HTMLDivElement>(null);

  return (
    <div ref={stage} className="character-scene" aria-label="Animated 3D character" data-scene-ready>
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 34 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.7} />
        <directionalLight position={[3, 5, 6]} intensity={2.2} />
        <directionalLight position={[-4, 2, -3]} intensity={1.1} />
        <AnimatedCharacter stage={stage} />
      </Canvas>
    </div>
  );
}