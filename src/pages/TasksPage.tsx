import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Check, Clock } from "lucide-react";
import { useAppStore } from "@/store/appStore";

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.2 } },
};

export default function TasksPage() {
  const { tasks, addTask, toggleTask, deleteTask } = useAppStore();
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");

  const handleAdd = () => {
    if (!title) return;
    addTask({ title, time: time || undefined, completed: false });
    setTitle("");
    setTime("");
  };

  const completed = tasks.filter((t) => t.completed);
  const pending = tasks.filter((t) => !t.completed);

  return (
    <div className="page-narrow space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">Tasks</h2>

      {/* Add task */}
      <div className="flex flex-wrap sm:flex-nowrap gap-2">
        <Input
          placeholder="Task title"
          aria-label="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 min-w-[180px] bg-secondary"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Input
          placeholder="Time"
          aria-label="Task time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-[110px] sm:w-28 bg-secondary"
        />
        <Button onClick={handleAdd} variant="glow" size="icon" className="tap-target" aria-label="Add task">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Pending */}
      <div>
        <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mb-2">
          Pending ({pending.length})
        </p>
        <AnimatePresence mode="popLayout">
          {pending.map((task) => (
            <motion.div
              key={task.id}
              variants={item}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              exit="exit"
              layout
              className="flex items-center h-14 px-4 gap-3 neon-border rounded-xl mb-2"
            >
              <button
                onClick={() => toggleTask(task.id)}
                aria-label={`Mark ${task.title} complete`}
                className="tap-target w-6 h-6 rounded-full border-2 border-muted-foreground/30 hover:border-primary flex items-center justify-center transition-all"
              />
              <span className="flex-1 text-[15px]">{task.title}</span>
              {task.time && (
                <span className="text-xs text-muted-foreground mono-numbers flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {task.time}
                </span>
              )}
              <button aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)} className="tap-target text-muted-foreground/40 hover:text-destructive transition-colors">
                <Trash2 className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mb-2">
            Completed ({completed.length})
          </p>
          {completed.map((task) => (
            <motion.div
              key={task.id}
              variants={item}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              layout
              className="flex items-center h-14 px-4 gap-3 neon-border rounded-xl mb-2 opacity-40"
            >
              <button
                onClick={() => toggleTask(task.id)}
                aria-label={`Mark ${task.title} pending`}
                className="tap-target w-6 h-6 rounded-full border-2 border-accent-cyan bg-accent-cyan/20 flex items-center justify-center"
              >
                <Check className="h-3 w-3 text-accent-cyan" />
              </button>
              <span className="flex-1 text-[15px] line-through">{task.title}</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
