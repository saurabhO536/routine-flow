import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Check } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import type { Routine } from "@/store/appStore";

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.2 } },
};

function RoutineRow({ routine }: { routine: Routine }) {
  const { toggleRoutine, deleteRoutine, updateRoutine } = useAppStore();
  const [editing, setEditing] = useState(false);
  const [activity, setActivity] = useState(routine.activity);
  const [time, setTime] = useState(routine.time);

  const save = () => {
    updateRoutine(routine.id, { activity, time });
    setEditing(false);
  };

  return (
    <motion.div
      variants={item}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      layout
      className={`flex items-center h-16 px-4 gap-3 neon-border rounded-xl transition-all duration-200 ${
        routine.isCompleted ? "opacity-40" : ""
      }`}
    >
      <button
        onClick={() => toggleRoutine(routine.id)}
        aria-label={`Toggle ${routine.activity}`}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
          routine.isCompleted
            ? "border-accent-cyan bg-accent-cyan/20"
            : "border-muted-foreground/30 hover:border-primary"
        }`}
      >
        {routine.isCompleted && <Check className="h-3 w-3 text-accent-cyan" />}
      </button>

      {editing ? (
        <>
          <Input
            value={time}
            aria-label="Routine time"
            onChange={(e) => setTime(e.target.value)}
            className="w-24 h-8 text-xs bg-secondary"
          />
          <Input
            value={activity}
            aria-label="Routine activity"
            onChange={(e) => setActivity(e.target.value)}
            className="flex-1 h-8 text-xs bg-secondary"
            onKeyDown={(e) => e.key === "Enter" && save()}
          />
          <Button size="sm" variant="ghost" onClick={save}>Save</Button>
        </>
      ) : (
        <>
          <span className="text-sm text-muted-foreground mono-numbers w-20 shrink-0">{routine.time}</span>
          <span
            className={`flex-1 text-[15px] cursor-pointer ${routine.isCompleted ? "line-through" : ""}`}
            onClick={() => setEditing(true)}
          >
            {routine.activity}
          </span>
        </>
      )}

      <button aria-label={`Delete ${routine.activity}`} onClick={() => deleteRoutine(routine.id)} className="tap-target text-muted-foreground/40 hover:text-destructive transition-colors">
        <Trash2 className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export default function RoutinePage() {
  const { routines, addRoutine } = useAppStore();
  const [newTime, setNewTime] = useState("");
  const [newActivity, setNewActivity] = useState("");
  const [tab, setTab] = useState<"office" | "weekend">("office");

  const filtered = routines.filter((r) => r.type === tab);

  const handleAdd = () => {
    if (!newTime || !newActivity) return;
    addRoutine({
      time: newTime,
      activity: newActivity,
      type: tab,
      isCompleted: false,
    });
    setNewTime("");
    setNewActivity("");
  };

  return (
    <div className="page-narrow space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">Routine</h2>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "office" | "weekend")}>
        <TabsList className="glass-card w-full">
          <TabsTrigger value="office" className="flex-1">Office Day</TabsTrigger>
          <TabsTrigger value="weekend" className="flex-1">Weekend</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4 space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((r) => (
              <RoutineRow key={r.id} routine={r} />
            ))}
          </AnimatePresence>

          <div className="flex flex-wrap sm:flex-nowrap gap-2 mt-4">
            <Input
              placeholder="Time"
              aria-label="New routine time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-[110px] sm:w-28 bg-secondary"
            />
            <Input
              placeholder="Activity"
              aria-label="New routine activity"
              value={newActivity}
              onChange={(e) => setNewActivity(e.target.value)}
              className="flex-1 min-w-[180px] bg-secondary"
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <Button onClick={handleAdd} variant="glow" size="icon" className="tap-target" aria-label="Add routine">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
