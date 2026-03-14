import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { PetType, WidgetType } from "@/lib/navigation";

interface UiState {
  uiSize: "small" | "big";
  petType: PetType;
  notificationsEnabled: boolean;
  use3dPet: boolean;
  pinnedWidgets: WidgetType[];
  setUiSize: (size: "small" | "big") => void;
  setPetType: (petType: PetType) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setUse3dPet: (enabled: boolean) => void;
  togglePinnedWidget: (widget: WidgetType) => void;
  setPinnedWidgets: (widgets: WidgetType[]) => void;
}

const defaultWidgets: WidgetType[] = ["dailyProgress", "streak", "nextTask", "exercise"];

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      uiSize: "big",
      petType: "cat",
      notificationsEnabled: true,
      use3dPet: true,
      pinnedWidgets: defaultWidgets,
      setUiSize: (size) => set({ uiSize: size }),
      setPetType: (petType) => set({ petType }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setUse3dPet: (enabled) => set({ use3dPet: enabled }),
      togglePinnedWidget: (widget) =>
        set((state) => ({
          pinnedWidgets: state.pinnedWidgets.includes(widget)
            ? state.pinnedWidgets.filter((w) => w !== widget)
            : [...state.pinnedWidgets, widget],
        })),
      setPinnedWidgets: (widgets) => set({ pinnedWidgets: widgets }),
    }),
    {
      name: "routineflow-ui",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
