import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, KeyRound, LogOut, Save } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUiStore } from "@/store/uiStore";
import { useAppStore, type Profile } from "@/store/appStore";
import { triggerHaptic } from "@/lib/haptics";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { WidgetType } from "@/lib/navigation";

const widgetOptions: { key: WidgetType; label: string }[] = [
  { key: "dailyProgress", label: "Daily progress" },
  { key: "streak", label: "Streak" },
  { key: "nextTask", label: "Next task" },
  { key: "exercise", label: "Exercise" },
];

const panelMotion = {
  hidden: { opacity: 0, y: 14, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.35 } },
};

const initialProfile: Profile = {
  displayName: "",
  name: "",
  email: "",
  phone: "",
  height: null,
  weight: null,
  avatarUrl: null,
  streakCount: 0,
  longestStreak: 0,
  xpPoints: 0,
};

export default function SettingsPage() {
  const { uiSize, notificationsEnabled, pinnedWidgets, setUiSize, setNotificationsEnabled, togglePinnedWidget } = useUiStore();
  const { profile, updateProfile, resetData, exportDataJson } = useAppStore();
  const { user, signOut } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState<Profile>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        ...initialProfile,
        ...profile,
        email: profile.email ?? user?.email ?? "",
      });
    } else if (user?.email) {
      setForm((prev) => ({ ...prev, email: user.email ?? "" }));
    }
  }, [profile, user?.email]);

  const initials = useMemo(() => {
    const base = form.name || form.displayName || form.email || "U";
    return base.slice(0, 2).toUpperCase();
  }, [form.displayName, form.email, form.name]);

  const pinnedLabel = useMemo(
    () => widgetOptions.filter((widget) => pinnedWidgets.includes(widget.key)).map((widget) => widget.label).join(", "),
    [pinnedWidgets]
  );

  const uploadAvatar = async (file: File) => {
    if (!user) return;

    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const uploadRes = await supabase.storage.from("avatars").upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });

      if (uploadRes.error) throw uploadRes.error;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);

      setForm((prev) => ({ ...prev, avatarUrl: publicUrl }));
      toast({ title: "Avatar uploaded", description: "Save profile to apply avatar." });
    } catch (error) {
      console.error(error);
      toast({ title: "Upload failed", description: "Could not upload avatar. Check storage bucket policy." });
    } finally {
      setUploading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({
        displayName: form.displayName || form.name || "",
        name: form.name,
        email: form.email,
        phone: form.phone,
        height: form.height,
        weight: form.weight,
        avatarUrl: form.avatarUrl,
      });

      if (user?.email && form.email && form.email !== user.email) {
        const { error } = await supabase.auth.updateUser({ email: form.email });
        if (error) {
          toast({ title: "Email update pending", description: error.message });
        }
      }

      triggerHaptic("task-complete");
      toast({ title: "Profile saved", description: "Profile details updated successfully." });
    } catch (error) {
      console.error(error);
      toast({ title: "Save failed", description: "Could not update profile." });
    } finally {
      setSaving(false);
    }
  };

  const sendResetPassword = async () => {
    const email = form.email || user?.email;
    if (!email) return;

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });

    if (error) {
      toast({ title: "Reset failed", description: error.message });
      return;
    }

    triggerHaptic("button");
    toast({ title: "Reset email sent", description: "Check your inbox for reset instructions." });
  };

  const exportData = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `routineflow-export-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    triggerHaptic("button");
  };

  const resetAllData = async () => {
    const confirmed = window.confirm("Reset all user data? This cannot be undone.");
    if (!confirmed) return;

    await resetData();
    triggerHaptic("streak");
    toast({ title: "Data reset complete", description: "Default plans have been restored." });
  };

  return (
    <div className="page-narrow space-y-4">
      <motion.div variants={panelMotion} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }}>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage profile, theme, account controls, and app preferences.</p>
      </motion.div>

      <motion.section variants={panelMotion} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} className="glass-card p-5 space-y-5">
        <div>
          <Label className="text-sm font-semibold">Profile</Label>
          <p className="text-xs text-muted-foreground mt-1">Your account details are managed here.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="h-20 w-20 border border-white/30">
            <AvatarImage src={form.avatarUrl || undefined} alt="Profile avatar" />
            <AvatarFallback className="text-lg font-bold">{initials}</AvatarFallback>
          </Avatar>

          <div className="space-y-2">
            <Button
              type="button"
              variant="secondary"
              className="tap-target"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              aria-label="Upload profile picture"
            >
              <Camera className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload picture"}
            </Button>
            <p className="text-xs text-muted-foreground">JPG or PNG recommended.</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadAvatar(file);
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            aria-label="Full name"
            placeholder="Name"
            value={form.name || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value, displayName: e.target.value }))}
            className="bg-background/60"
          />
          <Input
            aria-label="Email"
            placeholder="Email"
            type="email"
            value={form.email || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            className="bg-background/60"
          />
          <Input
            aria-label="Phone"
            placeholder="Phone"
            value={form.phone || ""}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            className="bg-background/60"
          />
          <Input
            aria-label="Height"
            placeholder="Height (cm)"
            type="number"
            value={form.height ?? ""}
            onChange={(e) => setForm((prev) => ({ ...prev, height: e.target.value ? Number(e.target.value) : null }))}
            className="bg-background/60"
          />
          <Input
            aria-label="Weight"
            placeholder="Weight (kg)"
            type="number"
            value={form.weight ?? ""}
            onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value ? Number(e.target.value) : null }))}
            className="bg-background/60 md:col-span-2"
          />
        </div>

        <div className="flex flex-wrap gap-2 [&>button]:w-full sm:[&>button]:w-auto">
          <Button onClick={saveProfile} className="tap-target" disabled={saving} aria-label="Save profile">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save profile"}
          </Button>
          <Button type="button" variant="outline" className="tap-target" onClick={sendResetPassword} aria-label="Reset password">
            <KeyRound className="h-4 w-4" />
            Reset password
          </Button>
        </div>
      </motion.section>

      <motion.section variants={panelMotion} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="glass-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Label className="text-sm font-semibold">Theme</Label>
            <p className="text-xs text-muted-foreground">Follows system by default. Toggle manually when needed.</p>
          </div>
          <ThemeToggle />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-semibold">UI size</Label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={uiSize === "small" ? "default" : "outline"}
              className="tap-target"
              onClick={() => {
                setUiSize("small");
                triggerHaptic("button");
              }}
              aria-pressed={uiSize === "small"}
            >
              Small
            </Button>
            <Button
              type="button"
              variant={uiSize === "big" ? "default" : "outline"}
              className="tap-target"
              onClick={() => {
                setUiSize("big");
                triggerHaptic("button");
              }}
              aria-pressed={uiSize === "big"}
            >
              Big
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border/60 p-3">
          <div>
            <Label className="text-sm font-semibold">Notifications</Label>
            <p className="text-xs text-muted-foreground">Enable productivity reminders and activity insights.</p>
          </div>
          <Switch
            checked={notificationsEnabled}
            onCheckedChange={(checked) => {
              setNotificationsEnabled(checked);
              triggerHaptic("button");
            }}
            aria-label="Toggle notifications"
          />
        </div>
      </motion.section>

      <motion.section variants={panelMotion} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="glass-card p-5 space-y-3">
        <div>
          <Label className="text-sm font-semibold">Pinned widgets</Label>
          <p className="text-xs text-muted-foreground mt-1">Choose lockscreen-style widgets shown on dashboard.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {widgetOptions.map((widget) => {
            const active = pinnedWidgets.includes(widget.key);
            return (
              <button
                key={widget.key}
                type="button"
                onClick={() => {
                  togglePinnedWidget(widget.key);
                  triggerHaptic("button");
                }}
                aria-pressed={active}
                className={`tap-target rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active ? "border-primary bg-primary/10" : "border-border/70"
                }`}
              >
                <span className="text-sm font-medium">{widget.label}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">Active: {pinnedLabel || "None"}</p>
      </motion.section>

      <motion.section variants={panelMotion} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="glass-card p-5 space-y-3">
        <Label className="text-sm font-semibold">Data & account</Label>
        <div className="flex flex-wrap gap-2 [&>button]:w-full sm:[&>button]:w-auto">
          <Button variant="outline" onClick={exportData} className="tap-target" aria-label="Export data JSON">
            Export data JSON
          </Button>
          <Button variant="destructive" onClick={resetAllData} className="tap-target" aria-label="Reset all data">
            Reset data
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              await signOut();
              triggerHaptic("button");
            }}
            className="tap-target"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </motion.section>
    </div>
  );
}
