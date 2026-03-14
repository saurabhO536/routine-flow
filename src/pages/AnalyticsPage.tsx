import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.35 } },
};

const weekData = [
  { day: "Mon", tasks: 5, routines: 8 },
  { day: "Tue", tasks: 7, routines: 9 },
  { day: "Wed", tasks: 3, routines: 7 },
  { day: "Thu", tasks: 6, routines: 8 },
  { day: "Fri", tasks: 8, routines: 9 },
  { day: "Sat", tasks: 4, routines: 6 },
  { day: "Sun", tasks: 2, routines: 5 },
];

// Generate heatmap data (last 12 weeks)
const heatmapData: { week: number; day: number; value: number }[] = [];
for (let w = 0; w < 12; w++) {
  for (let d = 0; d < 7; d++) {
    heatmapData.push({ week: w, day: d, value: Math.random() });
  }
}

function getHeatmapColor(value: number) {
  if (value === 0) return "bg-secondary";
  if (value < 0.25) return "bg-primary/20";
  if (value < 0.5) return "bg-primary/50";
  if (value < 0.75) return "bg-accent-cyan/70";
  return "bg-accent-cyan shadow-[0_0_8px_rgba(34,211,238,0.4)]";
}

export default function AnalyticsPage() {
  return (
    <div className="page-container space-y-6">
      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }}>
        <h2 className="text-2xl font-bold tracking-tight">Analytics</h2>
        <p className="text-sm text-muted-foreground mt-1">Your productivity insights</p>
      </motion.div>

      {/* Stats row */}
      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold mono-numbers text-gradient-blue">87%</p>
          <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mt-1">Routine</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold mono-numbers text-gradient-pink">35</p>
          <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mt-1">Tasks Done</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold mono-numbers text-gradient-cyan">5/7</p>
          <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mt-1">Exercise</p>
        </div>
      </motion.div>

      {/* Bar chart */}
      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="glass-card p-4">
        <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mb-4">Weekly Activity</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 15%, 15%)" />
            <XAxis dataKey="day" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(230, 15%, 8%)",
                border: "1px solid hsl(230, 15%, 15%)",
                borderRadius: "8px",
                color: "hsl(210, 40%, 98%)",
                fontSize: 12,
              }}
            />
            <Bar dataKey="tasks" fill="hsl(210, 100%, 60%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="routines" fill="hsl(180, 100%, 50%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Heatmap */}
      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="glass-card p-4">
        <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground mb-4">Activity Heatmap</p>
        <div className="flex gap-[3px] overflow-x-auto scrollbar-hide">
          {Array.from({ length: 12 }, (_, w) => (
            <div key={w} className="flex flex-col gap-[3px]">
              {Array.from({ length: 7 }, (_, d) => {
                const cell = heatmapData.find((c) => c.week === w && c.day === d);
                return (
                  <div
                    key={d}
                    className={`w-3 h-3 rounded-[2px] ${getHeatmapColor(cell?.value || 0)}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-[10px] text-muted-foreground">Less</span>
          <div className="w-3 h-3 rounded-[2px] bg-secondary" />
          <div className="w-3 h-3 rounded-[2px] bg-primary/20" />
          <div className="w-3 h-3 rounded-[2px] bg-primary/50" />
          <div className="w-3 h-3 rounded-[2px] bg-accent-cyan/70" />
          <div className="w-3 h-3 rounded-[2px] bg-accent-cyan" />
          <span className="text-[10px] text-muted-foreground">More</span>
        </div>
      </motion.div>
    </div>
  );
}
