import { useEffect } from "react";
import { Reorder, motion } from "framer-motion";
import { GripVertical } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { useUiStore } from "@/store/uiStore";
import { supabase } from "@/integrations/supabase/client";
import { DailyProgressWidget } from "@/components/widgets/DailyProgressWidget";
import { StreakWidget } from "@/components/widgets/StreakWidget";
import { NextTaskWidget } from "@/components/widgets/NextTaskWidget";
import { ExerciseWidget } from "@/components/widgets/ExerciseWidget";
import type { WidgetType } from "@/lib/navigation";

export default function WidgetBoard() {
  const { tasks, routines, exercises, profile, loadAllData } = useAppStore();
  const { pinnedWidgets, setPinnedWidgets } = useUiStore();

  useEffect(() => {
    const channel = supabase
      .channel("dashboard-widgets-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => loadAllData())
      .on("postgres_changes", { event: "*", schema: "public", table: "routines" }, () => loadAllData())
      .on("postgres_changes", { event: "*", schema: "public", table: "exercises" }, () => loadAllData())
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => loadAllData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAllData]);

  const renderWidget = (widget: WidgetType) => {
    switch (widget) {
      case "dailyProgress":
        return <DailyProgressWidget tasks={tasks} routines={routines} exercises={exercises} />;
      case "streak":
        return <StreakWidget profile={profile} />;
      case "nextTask":
        return <NextTaskWidget tasks={tasks} />;
      case "exercise":
        return <ExerciseWidget exercises={exercises} />;
      default:
        return null;
    }
  };

  if (pinnedWidgets.length === 0) {
    return <p className="text-sm text-muted-foreground">No pinned widgets. Add them in settings.</p>;
  }

  return (
    <Reorder.Group
      axis="y"
      values={pinnedWidgets}
      onReorder={(values) => setPinnedWidgets(values as WidgetType[])}
      className="grid grid-cols-1 md:grid-cols-2 gap-3"
    >
      {pinnedWidgets.map((widget) => (
        <Reorder.Item key={widget} value={widget} className="focus-visible:outline-none" whileDrag={{ scale: 1.02 }}>
          <motion.div
            layout
            initial={{ opacity: 0, y: 12, filter: "blur(3px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            <div className="absolute right-3 top-3 z-10 rounded-full bg-black/5 dark:bg-white/10 p-1.5 text-muted-foreground pointer-events-none">
              <GripVertical className="h-3.5 w-3.5" />
            </div>
            {renderWidget(widget)}
          </motion.div>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
