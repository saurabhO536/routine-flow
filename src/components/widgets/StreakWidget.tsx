import { memo } from "react";
import { Flame } from "lucide-react";
import type { Profile } from "@/store/appStore";

export const StreakWidget = memo(function StreakWidget({ profile }: { profile: Profile | null }) {
  return (
    <article className="glass-card p-4 rounded-2xl min-h-[150px]" aria-label="Streak widget">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground font-semibold">Streak</p>
        <Flame className="h-4 w-4 text-accent" />
      </div>
      <p className="text-3xl font-bold mono-numbers text-gradient-pink">{profile?.streakCount ?? 0}d</p>
      <p className="text-xs text-muted-foreground mt-2">Longest: {profile?.longestStreak ?? 0} days</p>
      <p className="text-xs text-muted-foreground">XP: {profile?.xpPoints ?? 0}</p>
    </article>
  );
});
