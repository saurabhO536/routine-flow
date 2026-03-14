import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, KeyRound, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppStore, type Profile } from "@/store/appStore";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { triggerHaptic } from "@/lib/haptics";

const motionItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28 } },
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

export default function ProfilePage() {
  const { profile, updateProfile } = useAppStore();
  const { user } = useAuth();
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

  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }} className="page-narrow space-y-4">
      <motion.div variants={motionItem} className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Profile</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your account details and biometric profile.</p>
        </div>
      </motion.div>

      <motion.section variants={motionItem} className="glass-card p-5 md:p-6 space-y-5">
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
    </motion.div>
  );
}
