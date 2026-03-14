import { memo, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store/appStore";
import { useUiStore } from "@/store/uiStore";

const suggestions = ["Time to workout!", "Drink water!", "Lunch time!"];

const petEmoji: Record<string, string> = {
  cat: "CAT",
  dog: "DOG",
  panda: "PANDA",
  fox: "FOX",
  dragon: "DRAGON",
};

function PetCompanionBase() {
  const { petType, notificationsEnabled } = useUiStore();
  const { petPrompt, petAnimation, setPetPrompt } = useAppStore();

  const [mode, setMode] = useState<"idle" | "walk" | "sleep" | "jump" | "celebrate">("idle");
  const [bubble, setBubble] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const lastActiveRef = useRef(Date.now());
  const idleTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    targetRef.current = { x: window.innerWidth - 160, y: window.innerHeight - 220 };
    currentRef.current = { ...targetRef.current };
    setPosition({ ...targetRef.current });

    const loop = () => {
      const current = currentRef.current;
      const target = targetRef.current;
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;

      setPosition({ x: current.x, y: current.y });
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    const handleMove = (x: number, y: number) => {
      targetRef.current = {
        x: Math.max(24, Math.min(window.innerWidth - 124, x - 54)),
        y: Math.max(60, Math.min(window.innerHeight - 160, y - 64)),
      };

      lastActiveRef.current = Date.now();
      setMode("walk");

      if (idleTimeoutRef.current) window.clearTimeout(idleTimeoutRef.current);
      idleTimeoutRef.current = window.setTimeout(() => setMode("idle"), 800);
    };

    const mouseHandler = (event: MouseEvent) => handleMove(event.clientX, event.clientY);
    const touchHandler = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) handleMove(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", mouseHandler, { passive: true });
    window.addEventListener("touchmove", touchHandler, { passive: true });

    return () => {
      if (idleTimeoutRef.current) window.clearTimeout(idleTimeoutRef.current);
      window.removeEventListener("mousemove", mouseHandler);
      window.removeEventListener("touchmove", touchHandler);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const inactiveFor = Date.now() - lastActiveRef.current;
      if (inactiveFor > 60000 && notificationsEnabled) {
        setMode("sleep");
        const next = suggestions[Math.floor(Math.random() * suggestions.length)];
        setBubble(next);
        setVisible(true);
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [notificationsEnabled]);

  useEffect(() => {
    if (!petPrompt) return;

    setBubble(petPrompt);
    setVisible(true);
    setMode(petAnimation);

    const timeout = window.setTimeout(() => {
      setVisible(false);
      setPetPrompt(null, "idle");
      setMode("idle");
    }, 4500);

    return () => window.clearTimeout(timeout);
  }, [petAnimation, petPrompt, setPetPrompt]);

  const animation = useMemo(() => {
    if (mode === "jump") {
      return { y: [0, -20, 0], scale: [1, 1.04, 1] };
    }
    if (mode === "sleep") {
      return { y: [0, -3, 0], rotate: [-2, 2, -2], opacity: 0.8 };
    }
    if (mode === "walk") {
      return { y: [0, -8, 0], rotate: [-4, 4, -4] };
    }
    if (mode === "celebrate") {
      return { y: [0, -14, 0], rotate: [0, -10, 10, 0], scale: [1, 1.08, 1] };
    }
    return { y: [0, -5, 0] };
  }, [mode]);

  return (
    <div className="pointer-events-none fixed inset-0 z-40" aria-hidden>
      <motion.div
        className="absolute pointer-events-auto"
        style={{ x: position.x, y: position.y }}
        onClick={() => {
          lastActiveRef.current = Date.now();
          setMode("jump");
          window.setTimeout(() => setMode("idle"), 700);
        }}
      >
        {visible && bubble && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full glass-panel px-3 py-1 text-xs shadow-lg"
          >
            {bubble}
          </motion.div>
        )}

        <motion.button
          type="button"
          aria-label="Pet companion"
          animate={animation}
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          className="tap-target h-16 w-16 rounded-full glass-panel text-[11px] font-bold tracking-[0.08em] text-primary"
        >
          {petEmoji[petType] ?? "PET"}
        </motion.button>
      </motion.div>
    </div>
  );
}

const PetCompanion = memo(PetCompanionBase);

export default PetCompanion;
