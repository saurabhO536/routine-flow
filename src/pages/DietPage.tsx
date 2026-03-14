import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/appStore";
import { RotateCcw } from "lucide-react";

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.3 } },
};

export default function DietPage() {
  const { diet, updateDiet, resetDiet } = useAppStore();

  return (
    <div className="page-narrow space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Diet Plan</h2>
        <Button variant="ghost" size="sm" onClick={resetDiet} className="text-muted-foreground tap-target" aria-label="Reset diet plan">
          <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
        </Button>
      </div>

      <div className="space-y-3">
        {diet.map((day) => (
          <motion.div
            key={day.day}
            variants={item}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="glass-card p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-gradient-cyan">{day.day}</h3>
            <div className="grid grid-cols-1 gap-2">
              {(
                [
                  ["Breakfast", "breakfast"],
                  ["Mid-Morning", "midMorning"],
                  ["Lunch", "lunch"],
                  ["Snack", "snack"],
                  ["Dinner", "dinner"],
                ] as const
              ).map(([label, key]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground w-24 shrink-0">
                    {label}
                  </span>
                  <Input
                    aria-label={`${day.day} ${label}`}
                    value={day[key]}
                    onChange={(e) => updateDiet(day.day, { [key]: e.target.value })}
                    className="h-8 text-xs bg-secondary border-0"
                  />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
