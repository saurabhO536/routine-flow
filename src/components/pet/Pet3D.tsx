import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";
import { useUiStore } from "@/store/uiStore";
import { useAppStore } from "@/store/appStore";
import { useIsMobile } from "@/hooks/use-mobile";
import type { PetType } from "@/lib/navigation";

const reminders = ["Let's do a quick workout!", "Hydration time!", "Lunch time!"];

const modelUrls: Record<PetType, string> = {
  cat: new URL("../../assets/pets/cat.glb", import.meta.url).href,
  dog: new URL("../../assets/pets/dog.glb", import.meta.url).href,
  panda: new URL("../../assets/pets/panda.glb", import.meta.url).href,
  fox: new URL("../../assets/pets/fox.glb", import.meta.url).href,
  dragon: new URL("../../assets/pets/dragon.glb", import.meta.url).href, 
};

function Model({ petType, pointer, mode }: { petType: PetType; pointer: { x: number; y: number }; mode: string }) {
  const groupRef = useRef<THREE.Group | null>(null);
  const gltf = useGLTF(modelUrls[petType]) as { scene: THREE.Group };
  const clonedScene = useMemo(() => (gltf?.scene ? gltf.scene.clone(true) : null), [gltf?.scene]);
  const hasRenderableMesh = useMemo(() => {
    if (!clonedScene) return false;
    let found = false;
    clonedScene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) found = true;
    });
    return found;
  }, [clonedScene]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const targetX = pointer.x * 0.7;
    const targetY = -0.5 + pointer.y * 0.2;

    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, 0.05);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, 0.08);

    if (mode === "jump") {
      group.position.y = Math.sin(state.clock.elapsedTime * 8) * 0.2;
    }

    if (mode === "sleep") {
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0.2, 0.03);
      group.position.y = THREE.MathUtils.lerp(group.position.y, -0.8, 0.03);
    } else {
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, 0.04);
    }

    if (mode === "celebrate") {
      group.rotation.y += delta * 2;
    } else {
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, pointer.x * 0.8, 0.05);
    }

    if (mode === "walk") {
      group.position.y += Math.sin(state.clock.elapsedTime * 5) * 0.003;
    }
  });

  return (
    <group ref={groupRef} scale={1.4} position={[0, -0.5, 0]}>
      {clonedScene && hasRenderableMesh ? (
        <primitive object={clonedScene} />
      ) : (
        <group>
          <mesh castShadow>
            <sphereGeometry args={[0.42, 32, 32]} />
            <meshStandardMaterial color="#22d3ee" metalness={0.35} roughness={0.2} />
          </mesh>
          <mesh position={[-0.22, 0.32, 0]}>
            <coneGeometry args={[0.08, 0.18, 12]} />
            <meshStandardMaterial color="#67e8f9" />
          </mesh>
          <mesh position={[0.22, 0.32, 0]}>
            <coneGeometry args={[0.08, 0.18, 12]} />
            <meshStandardMaterial color="#67e8f9" />
          </mesh>
        </group>
      )}
    </group>
  );
}

function PetScene({
  petType,
  mode,
  pointer,
  isMobile,
}: {
  petType: PetType;
  mode: string;
  pointer: { x: number; y: number };
  isMobile: boolean;
}) {
  return (
    <Canvas camera={{ position: [0, 0.25, 2.8], fov: 40 }} shadows gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.75} />
      <directionalLight position={[2, 3, 2]} intensity={1.2} color="#a5f3fc" />
      <directionalLight position={[-2, 1, -1]} intensity={0.5} color="#fbcfe8" />
      <Model petType={petType} pointer={pointer} mode={mode} />
      <OrbitControls enablePan={false} enableZoom={false} enableRotate={!isMobile} maxPolarAngle={Math.PI / 2.15} minPolarAngle={Math.PI / 2.6} />
    </Canvas>
  );
}

export default function Pet3D() {
  const { petType, notificationsEnabled } = useUiStore();
  const { petPrompt, petAnimation, setPetPrompt } = useAppStore();
  const isMobile = useIsMobile();

  const [bubble, setBubble] = useState<string | null>(null);
  const [showBubble, setShowBubble] = useState(false);
  const [mode, setMode] = useState("idle");
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const lastActivity = useRef(Date.now());
  const idleTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const updatePointer = (clientX: number, clientY: number) => {
      setPointer({ x: (clientX / window.innerWidth) * 2 - 1, y: (clientY / window.innerHeight) * 2 - 1 });
      lastActivity.current = Date.now();
      setMode("walk");
      if (idleTimeoutRef.current) window.clearTimeout(idleTimeoutRef.current);
      idleTimeoutRef.current = window.setTimeout(() => setMode("idle"), 900);
    };

    const onMouseMove = (event: MouseEvent) => updatePointer(event.clientX, event.clientY);
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      if (idleTimeoutRef.current) window.clearTimeout(idleTimeoutRef.current);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!notificationsEnabled) return;
      if (Date.now() - lastActivity.current > 60000) {
        setMode("walk");
        setBubble(reminders[Math.floor(Math.random() * reminders.length)]);
        setShowBubble(true);
        window.setTimeout(() => setMode("sleep"), 3200);
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [notificationsEnabled]);

  useEffect(() => {
    if (!petPrompt) return;

    setBubble(petPrompt);
    setShowBubble(true);
    setMode(petAnimation);

    const timeout = window.setTimeout(() => {
      setShowBubble(false);
      setMode("idle");
      setPetPrompt(null, "idle");
    }, 4500);

    return () => window.clearTimeout(timeout);
  }, [petAnimation, petPrompt, setPetPrompt]);

  return (
    <div
      className="pointer-events-none fixed z-40 right-3 sm:right-4"
      style={{ bottom: isMobile ? "calc(env(safe-area-inset-bottom) + 5.2rem)" : "calc(env(safe-area-inset-bottom) + 1rem)" }}
    >
      {showBubble && bubble && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 ml-auto max-w-[200px] rounded-2xl glass-panel px-3 py-2 text-xs shadow-lg"
        >
          {bubble}
        </motion.div>
      )}

      <div
        className="pointer-events-auto h-[150px] w-[150px] sm:h-[240px] sm:w-[240px] rounded-full glass-card overflow-hidden"
        onClick={() => {
          lastActivity.current = Date.now();
          setMode("jump");
          window.setTimeout(() => setMode("idle"), 900);
        }}
        role="button"
        aria-label="3D pet companion"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setMode("jump");
            window.setTimeout(() => setMode("idle"), 900);
          }
        }}
      >
        <PetScene
          petType={petType}
          mode={mode}
          pointer={pointer}
          isMobile={isMobile}
        />
      </div>
    </div>
  );
}

useGLTF.preload(modelUrls.cat);
useGLTF.preload(modelUrls.dog);
useGLTF.preload(modelUrls.panda);
useGLTF.preload(modelUrls.fox);
useGLTF.preload(modelUrls.dragon);
