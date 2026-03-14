import { Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const isDark = (theme === "system" ? resolvedTheme : theme) === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      className={cn("relative h-11 w-11 rounded-full glass-panel", className)}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <motion.div
        key={isDark ? "moon" : "sun"}
        initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 30, opacity: 0, scale: 0.7 }}
        transition={{ duration: 0.2 }}
        className="absolute"
      >
        {isDark ? <Moon className="h-5 w-5 text-cyan-300" /> : <Sun className="h-5 w-5 text-amber-500" />}
      </motion.div>
      <span className="sr-only">Switch between dark and light theme</span>
    </Button>
  );
}
