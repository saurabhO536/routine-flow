import type { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

export default function SafeAreaLayout({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn("safe-area-layout min-h-[100svh] w-full overflow-x-hidden", className)}
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {children}
    </div>
  );
}
