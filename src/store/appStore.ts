import { create } from "zustand";
import { supabase } from "@/integrations/supabase/client";
import { triggerHaptic } from "@/lib/haptics";

export interface Task {
  id: string;
  title: string;
  time?: string | null;
  completed: boolean;
}

export interface Routine {
  id: string;
  time: string;
  activity: string;
  diet?: string | null;
  type: "office" | "weekend";
  isCompleted: boolean;
  sortOrder?: number;
}

export interface DietDay {
  day: string;
  breakfast: string;
  midMorning: string;
  lunch: string;
  snack: string;
  dinner: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  duration: string;
  completed: boolean;
}

export interface Profile {
  id?: string;
  displayName: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  height?: number | null;
  weight?: number | null;
  avatarUrl?: string | null;
  streakCount: number;
  longestStreak: number;
  xpPoints: number;
}

export interface Badge {
  badgeName: string;
  badgeIcon: string;
  earnedAt: string;
}

export type PetAnimation = "idle" | "walk" | "sleep" | "jump" | "celebrate";

type ProfileRow = {
  id: string;
  display_name: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  height: number | null;
  weight: number | null;
  avatar_url: string | null;
  streak_count: number | null;
  longest_streak: number | null;
  xp_points: number | null;
};

const defaultOfficeRoutines: Omit<Routine, "id">[] = [
  { time: "6:30 AM", activity: "Wake up", type: "office", isCompleted: false },
  { time: "6:40 AM", activity: "Exercise", type: "office", isCompleted: false },
  { time: "7:10 AM", activity: "Study", type: "office", isCompleted: false },
  { time: "8:00 AM", activity: "Bath", type: "office", isCompleted: false },
  { time: "9:10 AM", activity: "Leave for office", type: "office", isCompleted: false },
  { time: "2:00 PM", activity: "Lunch break", type: "office", isCompleted: false },
  { time: "8:00 PM", activity: "Logout", type: "office", isCompleted: false },
  { time: "9:00 PM", activity: "Dinner", type: "office", isCompleted: false },
  { time: "9:30 PM", activity: "Study", type: "office", isCompleted: false },
];

const defaultWeekendRoutines: Omit<Routine, "id">[] = [
  { time: "7:30 AM", activity: "Wake up", type: "weekend", isCompleted: false },
  { time: "8:00 AM", activity: "Exercise", type: "weekend", isCompleted: false },
  { time: "9:00 AM", activity: "Breakfast", type: "weekend", isCompleted: false },
  { time: "10:00 AM", activity: "Personal learning", type: "weekend", isCompleted: false },
  { time: "1:00 PM", activity: "Lunch", type: "weekend", isCompleted: false },
  { time: "4:00 PM", activity: "Outdoor walk", type: "weekend", isCompleted: false },
  { time: "7:00 PM", activity: "Relax", type: "weekend", isCompleted: false },
  { time: "10:30 PM", activity: "Sleep", type: "weekend", isCompleted: false },
];

const defaultDiet: DietDay[] = [
  { day: "Monday", breakfast: "Oatmeal + Banana", midMorning: "Green Tea + Almonds", lunch: "Grilled Chicken Salad", snack: "Protein Bar", dinner: "Salmon + Veggies" },
  { day: "Tuesday", breakfast: "Eggs + Toast", midMorning: "Fruit Smoothie", lunch: "Quinoa Bowl", snack: "Greek Yogurt", dinner: "Tofu Stir-fry" },
  { day: "Wednesday", breakfast: "Avocado Toast", midMorning: "Mixed Nuts", lunch: "Turkey Wrap", snack: "Hummus + Carrots", dinner: "Grilled Fish" },
  { day: "Thursday", breakfast: "Granola + Berries", midMorning: "Coffee + Biscuit", lunch: "Pasta Primavera", snack: "Apple + PB", dinner: "Chicken Curry" },
  { day: "Friday", breakfast: "Pancakes", midMorning: "Trail Mix", lunch: "Sushi Bowl", snack: "Dark Chocolate", dinner: "Pizza (Homemade)" },
  { day: "Saturday", breakfast: "French Toast", midMorning: "Fresh Juice", lunch: "Burger + Salad", snack: "Popcorn", dinner: "BBQ Chicken" },
  { day: "Sunday", breakfast: "Smoothie Bowl", midMorning: "Coconut Water", lunch: "Biryani", snack: "Fruit Salad", dinner: "Soup + Bread" },
];

const defaultExercises: Omit<Exercise, "id">[] = [
  { name: "Push-ups", sets: 3, reps: 15, duration: "5 min", completed: false },
  { name: "Squats", sets: 3, reps: 20, duration: "5 min", completed: false },
  { name: "Plank", sets: 3, reps: 1, duration: "3 min", completed: false },
  { name: "Jump Rope", sets: 3, reps: 50, duration: "10 min", completed: false },
  { name: "Stretching", sets: 1, reps: 1, duration: "10 min", completed: false },
];

function generatePetPrompt(state: Pick<AppState, "tasks" | "routines" | "exercises">) {
  const hasNoExercise = state.exercises.length > 0 && state.exercises.every((e) => !e.completed);
  if (hasNoExercise) return "Let's do pushups!";

  const pendingMeal = state.routines.some((r) => !r.isCompleted && /lunch|dinner|breakfast/i.test(r.activity));
  if (pendingMeal) return "Don't forget lunch!";

  const openTasks = state.tasks.some((t) => !t.completed);
  if (openTasks) return "One quick task and we build streak momentum.";

  return "Great pace. Keep your streak alive.";
}

interface AppState {
  tasks: Task[];
  routines: Routine[];
  diet: DietDay[];
  exercises: Exercise[];
  profile: Profile | null;
  badges: Badge[];
  loading: boolean;
  aiSuggestions: string[];
  aiLoading: boolean;
  petPrompt: string | null;
  petAnimation: PetAnimation;
  lastPetInteraction: number;

  loadAllData: () => Promise<void>;
  seedDefaults: () => Promise<void>;

  addTask: (task: Omit<Task, "id">) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  toggleRoutine: (id: string) => Promise<void>;
  addRoutine: (routine: Omit<Routine, "id">) => Promise<void>;
  updateRoutine: (id: string, updates: Partial<Routine>) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;

  updateDiet: (day: string, updates: Partial<DietDay>) => Promise<void>;
  resetDiet: () => Promise<void>;

  toggleExercise: (id: string) => Promise<void>;

  updateStreak: () => Promise<void>;
  fetchAiSuggestions: () => Promise<void>;

  setPetPrompt: (prompt: string | null, animation?: PetAnimation) => void;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  resetData: () => Promise<void>;
  exportDataJson: () => string;
}

export const useAppStore = create<AppState>((set, get) => ({
  tasks: [],
  routines: [],
  diet: [],
  exercises: [],
  profile: null,
  badges: [],
  loading: true,
  aiSuggestions: [],
  aiLoading: false,
  petPrompt: null,
  petAnimation: "idle",
  lastPetInteraction: Date.now(),

  loadAllData: async () => {
    set({ loading: true });
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      set({ loading: false });
      return;
    }

    const [tasksRes, routinesRes, dietRes, exercisesRes, profileRes, badgesRes] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at"),
      supabase.from("routines").select("*").order("sort_order"),
      supabase.from("diet_plan").select("*"),
      supabase.from("exercises").select("*").order("created_at"),
      supabase.from("profiles").select("*").eq("user_id", user.id).single(),
      supabase.from("badges").select("*").order("earned_at", { ascending: false }),
    ]);

    const tasks: Task[] = (tasksRes.data || []).map((t) => ({
      id: t.id,
      title: t.title,
      time: t.time,
      completed: t.completed ?? false,
    }));

    const routines: Routine[] = (routinesRes.data || []).map((r) => ({
      id: r.id,
      time: r.time,
      activity: r.activity,
      diet: r.diet,
      type: r.day_type as "office" | "weekend",
      isCompleted: r.is_completed ?? false,
      sortOrder: r.sort_order ?? 0,
    }));

    const diet: DietDay[] = (dietRes.data || []).map((d) => ({
      day: d.day,
      breakfast: d.breakfast ?? "",
      midMorning: d.mid_morning ?? "",
      lunch: d.lunch ?? "",
      snack: d.snack ?? "",
      dinner: d.dinner ?? "",
    }));

    const exercises: Exercise[] = (exercisesRes.data || []).map((e) => ({
      id: e.id,
      name: e.name,
      sets: e.sets ?? 3,
      reps: e.reps ?? 10,
      duration: e.duration ?? "",
      completed: e.completed ?? false,
    }));

    const profileRaw = profileRes.data as ProfileRow | null;
    const profile: Profile | null = profileRaw
      ? {
          id: profileRaw.id,
          displayName: profileRaw.display_name ?? profileRaw.name ?? "",
          name: profileRaw.name ?? profileRaw.display_name ?? "",
          email: profileRaw.email ?? user.email ?? null,
          phone: profileRaw.phone ?? null,
          height: profileRaw.height ?? null,
          weight: profileRaw.weight ?? null,
          avatarUrl: profileRaw.avatar_url ?? null,
          streakCount: profileRaw.streak_count ?? 0,
          longestStreak: profileRaw.longest_streak ?? 0,
          xpPoints: profileRaw.xp_points ?? 0,
        }
      : null;

    const badges: Badge[] = (badgesRes.data || []).map((b) => ({
      badgeName: b.badge_name,
      badgeIcon: b.badge_icon ?? "Trophy",
      earnedAt: b.earned_at,
    }));

    if (routines.length === 0 && diet.length === 0 && exercises.length === 0) {
      set({ tasks, routines, diet, exercises, profile, badges, loading: false, petPrompt: generatePetPrompt({ tasks, routines, exercises }) });
      await get().seedDefaults();
      return;
    }

    set({
      tasks,
      routines,
      diet,
      exercises,
      profile,
      badges,
      loading: false,
      petPrompt: generatePetPrompt({ tasks, routines, exercises }),
    });
  },

  seedDefaults: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const allRoutines = [...defaultOfficeRoutines, ...defaultWeekendRoutines];
    const routineInserts = allRoutines.map((r, i) => ({
      user_id: user.id,
      time: r.time,
      activity: r.activity,
      day_type: r.type,
      is_completed: false,
      sort_order: i,
    }));
    await supabase.from("routines").insert(routineInserts).select();

    const dietInserts = defaultDiet.map((d) => ({
      user_id: user.id,
      day: d.day,
      breakfast: d.breakfast,
      mid_morning: d.midMorning,
      lunch: d.lunch,
      snack: d.snack,
      dinner: d.dinner,
    }));
    await supabase.from("diet_plan").insert(dietInserts).select();

    const exInserts = defaultExercises.map((e) => ({
      user_id: user.id,
      name: e.name,
      sets: e.sets,
      reps: e.reps,
      duration: e.duration,
      completed: false,
    }));
    await supabase.from("exercises").insert(exInserts).select();

    await get().loadAllData();
  },

  addTask: async (task) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("tasks")
      .insert({
        user_id: user.id,
        title: task.title,
        time: task.time ?? null,
        completed: false,
      })
      .select()
      .single();

    if (data) {
      set((s) => ({
        tasks: [...s.tasks, { id: data.id, title: data.title, time: data.time, completed: false }],
      }));
      triggerHaptic("button");
    }
  },

  toggleTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const newVal = !task.completed;
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, completed: newVal } : t)) }));
    await supabase.from("tasks").update({ completed: newVal }).eq("id", id);

    if (newVal) {
      triggerHaptic("task-complete");
      set({ petPrompt: "Nice work. Task complete.", petAnimation: "celebrate", lastPetInteraction: Date.now() });
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const nextXp = (get().profile?.xpPoints ?? 0) + 10;
        await supabase.from("profiles").update({ xp_points: nextXp }).eq("user_id", user.id);
        set((s) => ({
          profile: s.profile ? { ...s.profile, xpPoints: nextXp } : s.profile,
        }));
      }
    } else {
      set({ petPrompt: generatePetPrompt(get()), petAnimation: "idle", lastPetInteraction: Date.now() });
    }
  },

  deleteTask: async (id) => {
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
    await supabase.from("tasks").delete().eq("id", id);
  },

  toggleRoutine: async (id) => {
    const routine = get().routines.find((r) => r.id === id);
    if (!routine) return;

    const newVal = !routine.isCompleted;
    set((s) => ({ routines: s.routines.map((r) => (r.id === id ? { ...r, isCompleted: newVal } : r)) }));
    await supabase.from("routines").update({ is_completed: newVal }).eq("id", id);

    if (newVal) {
      triggerHaptic("task-complete");
      set({ petPrompt: "Routine locked in.", petAnimation: "celebrate", lastPetInteraction: Date.now() });
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const nextXp = (get().profile?.xpPoints ?? 0) + 5;
        await supabase.from("profiles").update({ xp_points: nextXp }).eq("user_id", user.id);
        set((s) => ({
          profile: s.profile ? { ...s.profile, xpPoints: nextXp } : s.profile,
        }));
      }
    }
  },

  addRoutine: async (routine) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("routines")
      .insert({
        user_id: user.id,
        time: routine.time,
        activity: routine.activity,
        day_type: routine.type,
        is_completed: false,
        sort_order: get().routines.length,
      })
      .select()
      .single();

    if (data) {
      set((s) => ({
        routines: [
          ...s.routines,
          {
            id: data.id,
            time: data.time,
            activity: data.activity,
            type: data.day_type as "office" | "weekend",
            isCompleted: false,
          },
        ],
      }));
      triggerHaptic("button");
    }
  },

  updateRoutine: async (id, updates) => {
    set((s) => ({ routines: s.routines.map((r) => (r.id === id ? { ...r, ...updates } : r)) }));

    const dbUpdates: Record<string, unknown> = {};
    if (updates.time !== undefined) dbUpdates.time = updates.time;
    if (updates.activity !== undefined) dbUpdates.activity = updates.activity;
    if (updates.isCompleted !== undefined) dbUpdates.is_completed = updates.isCompleted;
    await supabase.from("routines").update(dbUpdates).eq("id", id);
  },

  deleteRoutine: async (id) => {
    set((s) => ({ routines: s.routines.filter((r) => r.id !== id) }));
    await supabase.from("routines").delete().eq("id", id);
  },

  updateDiet: async (day, updates) => {
    set((s) => ({ diet: s.diet.map((d) => (d.day === day ? { ...d, ...updates } : d)) }));

    const dbUpdates: Record<string, unknown> = {};
    if (updates.breakfast !== undefined) dbUpdates.breakfast = updates.breakfast;
    if (updates.midMorning !== undefined) dbUpdates.mid_morning = updates.midMorning;
    if (updates.lunch !== undefined) dbUpdates.lunch = updates.lunch;
    if (updates.snack !== undefined) dbUpdates.snack = updates.snack;
    if (updates.dinner !== undefined) dbUpdates.dinner = updates.dinner;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("diet_plan").update(dbUpdates).eq("user_id", user.id).eq("day", day);
    }
  },

  resetDiet: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("diet_plan").delete().eq("user_id", user.id);
    const dietInserts = defaultDiet.map((d) => ({
      user_id: user.id,
      day: d.day,
      breakfast: d.breakfast,
      mid_morning: d.midMorning,
      lunch: d.lunch,
      snack: d.snack,
      dinner: d.dinner,
    }));
    await supabase.from("diet_plan").insert(dietInserts);
    set({ diet: defaultDiet });
  },

  toggleExercise: async (id) => {
    const ex = get().exercises.find((e) => e.id === id);
    if (!ex) return;

    const newVal = !ex.completed;
    set((s) => ({ exercises: s.exercises.map((e) => (e.id === id ? { ...e, completed: newVal } : e)) }));
    await supabase.from("exercises").update({ completed: newVal }).eq("id", id);

    if (newVal) {
      triggerHaptic("task-complete");
      set({ petPrompt: "Workout done. Strong move.", petAnimation: "celebrate", lastPetInteraction: Date.now() });
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const nextXp = (get().profile?.xpPoints ?? 0) + 15;
        await supabase.from("profiles").update({ xp_points: nextXp }).eq("user_id", user.id);
        set((s) => ({
          profile: s.profile ? { ...s.profile, xpPoints: nextXp } : s.profile,
        }));
      }
    }
  },

  updateStreak: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
    if (!profile) return;

    const now = new Date();
    const lastActive = profile.last_active_at ? new Date(profile.last_active_at) : null;
    const isToday = lastActive && lastActive.toDateString() === now.toDateString();

    if (isToday) return;

    const isYesterday = !!lastActive && now.getTime() - lastActive.getTime() < 2 * 24 * 60 * 60 * 1000;
    const newStreak = isYesterday ? (profile.streak_count ?? 0) + 1 : 1;
    const longest = Math.max(newStreak, profile.longest_streak ?? 0);

    await supabase
      .from("profiles")
      .update({
        streak_count: newStreak,
        longest_streak: longest,
        last_active_at: now.toISOString(),
      })
      .eq("user_id", user.id);

    set((s) => ({
      profile: s.profile ? { ...s.profile, streakCount: newStreak, longestStreak: longest } : s.profile,
    }));

    const milestones = [
      { count: 3, name: "3 Day Streak", icon: "Streak-3" },
      { count: 7, name: "7 Day Warrior", icon: "Streak-7" },
      { count: 14, name: "14 Day Master", icon: "Streak-14" },
      { count: 30, name: "30 Day Legend", icon: "Streak-30" },
      { count: 100, name: "100 Day Immortal", icon: "Streak-100" },
    ];

    for (const milestone of milestones) {
      if (newStreak >= milestone.count) {
        await supabase.from("badges").upsert(
          {
            user_id: user.id,
            badge_name: milestone.name,
            badge_icon: milestone.icon,
          },
          { onConflict: "user_id,badge_name" }
        );
      }
    }

    if (newStreak > 0 && newStreak % 7 === 0) {
      triggerHaptic("streak");
      set({ petPrompt: `Streak ${newStreak} days. This is elite consistency.`, petAnimation: "celebrate", lastPetInteraction: Date.now() });
    }
  },

  fetchAiSuggestions: async () => {
    set({ aiLoading: true });
    try {
      const { tasks, routines, exercises, profile } = get();
      const { data, error } = await supabase.functions.invoke("ai-suggestions", {
        body: {
          tasks: tasks.slice(0, 20),
          routines: routines.slice(0, 20),
          exercises,
          profile,
        },
      });
      if (error) throw error;
      set({ aiSuggestions: data?.suggestions || [], aiLoading: false });
    } catch (error) {
      console.error("AI suggestions error:", error);
      set({ aiSuggestions: ["Unable to load suggestions right now. Try again later."], aiLoading: false });
    }
  },

  setPetPrompt: (prompt, animation = "idle") => {
    set({ petPrompt: prompt, petAnimation: animation, lastPetInteraction: Date.now() });
  },

  updateProfile: async (updates) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const dbPayload: {
      display_name?: string | null;
      name?: string | null;
      email?: string | null;
      phone?: string | null;
      height?: number | null;
      weight?: number | null;
      avatar_url?: string | null;
    } = {};
    if (updates.displayName !== undefined) dbPayload.display_name = updates.displayName;
    if (updates.name !== undefined) dbPayload.name = updates.name;
    if (updates.email !== undefined) dbPayload.email = updates.email;
    if (updates.phone !== undefined) dbPayload.phone = updates.phone;
    if (updates.height !== undefined) dbPayload.height = updates.height;
    if (updates.weight !== undefined) dbPayload.weight = updates.weight;
    if (updates.avatarUrl !== undefined) dbPayload.avatar_url = updates.avatarUrl;

    await supabase.from("profiles").update(dbPayload).eq("user_id", user.id);

    set((state) => ({
      profile: state.profile
        ? {
            ...state.profile,
            ...updates,
            displayName: updates.displayName ?? state.profile.displayName,
          }
        : state.profile,
    }));
  },

  resetData: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await Promise.all([
      supabase.from("tasks").delete().eq("user_id", user.id),
      supabase.from("routines").delete().eq("user_id", user.id),
      supabase.from("diet_plan").delete().eq("user_id", user.id),
      supabase.from("exercises").delete().eq("user_id", user.id),
      supabase.from("badges").delete().eq("user_id", user.id),
      supabase
        .from("profiles")
        .update({ streak_count: 0, longest_streak: 0, xp_points: 0, last_active_at: null })
        .eq("user_id", user.id),
    ]);

    set({ tasks: [], routines: [], diet: [], exercises: [], badges: [] });
    await get().seedDefaults();
    await get().loadAllData();
  },

  exportDataJson: () => {
    const state = get();
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile: state.profile,
        tasks: state.tasks,
        routines: state.routines,
        diet: state.diet,
        exercises: state.exercises,
        badges: state.badges,
      },
      null,
      2
    );
  },
}));
