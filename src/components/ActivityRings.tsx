import { motion } from "framer-motion";

interface RingConfig {
  label: string;
  value: number;
  color: string;
  radius: number;
  stroke: number;
}

export default function ActivityRings({ move, exercise, stand }: { move: number; exercise: number; stand: number }) {
  const rings: RingConfig[] = [
    { label: "Move", value: move, color: "#f43f5e", radius: 56, stroke: 11 },
    { label: "Exercise", value: exercise, color: "#22d3ee", radius: 41, stroke: 11 },
    { label: "Stand", value: stand, color: "#3b82f6", radius: 26, stroke: 11 },
  ];

  return (
    <div className="glass-card p-5 flex flex-col items-center gap-4">
      <svg width="160" height="160" viewBox="0 0 160 160" aria-label="Activity rings">
        {rings.map((ring) => {
          const circumference = 2 * Math.PI * ring.radius;
          const progress = Math.min(ring.value, 100);
          const offset = circumference * (1 - progress / 100);

          return (
            <g key={ring.label}>
              <circle
                cx="80"
                cy="80"
                r={ring.radius}
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth={ring.stroke}
                fill="none"
              />
              <motion.circle
                cx="80"
                cy="80"
                r={ring.radius}
                stroke={ring.color}
                strokeWidth={ring.stroke}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ filter: `drop-shadow(0 0 6px ${ring.color})` }}
                transform="rotate(-90 80 80)"
              />
            </g>
          );
        })}
      </svg>

      <div className="w-full grid grid-cols-3 gap-2">
        {rings.map((ring) => (
          <div key={ring.label} className="text-center">
            <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground">{ring.label}</p>
            <p className="font-semibold mono-numbers" style={{ color: ring.color }}>
              {Math.min(ring.value, 100)}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
