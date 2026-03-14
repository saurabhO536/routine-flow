import {
  LayoutDashboard,
  Clock,
  UtensilsCrossed,
  Dumbbell,
  CheckSquare,
  Flame,
  Settings,
} from "lucide-react";

export const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Routine", url: "/routine", icon: Clock },
  { title: "Diet", url: "/diet", icon: UtensilsCrossed },
  { title: "Exercise", url: "/exercise", icon: Dumbbell },
  { title: "Tasks", url: "/tasks", icon: CheckSquare },
  { title: "Analytics", url: "/analytics", icon: Flame },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

export type PetType = "cat" | "dog" | "panda" | "fox" | "dragon";

export type WidgetType = "dailyProgress" | "streak" | "nextTask" | "exercise";
