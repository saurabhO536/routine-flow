import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { tasks, routines, exercises, profile } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const completedTasks = (tasks || []).filter((t: any) => t.completed).length;
    const pendingTasks = (tasks || []).filter((t: any) => !t.completed).length;
    const completedRoutines = (routines || []).filter((r: any) => r.isCompleted).length;
    const totalRoutines = (routines || []).length;
    const completedExercises = (exercises || []).filter((e: any) => e.completed).length;
    const totalExercises = (exercises || []).length;

    const prompt = `You are a productivity coach for the RoutineFlow app. Analyze this user's data and give exactly 3 short, actionable suggestions (1-2 sentences each). Be encouraging but data-driven. Use a slightly competitive tone.

User Data:
- Tasks: ${completedTasks} completed, ${pendingTasks} pending
- Routines: ${completedRoutines}/${totalRoutines} completed today
- Exercises: ${completedExercises}/${totalExercises} completed today
- Current streak: ${profile?.streakCount || 0} days
- XP: ${profile?.xpPoints || 0}

Return a JSON array of 3 suggestion strings. Nothing else.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a productivity coach. Return only a JSON array of strings." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ suggestions: ["Rate limited. Try again in a moment."] }), {
          status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ suggestions: ["AI credits depleted. Add credits in workspace settings."] }), {
          status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content || "[]";

    // Parse JSON from the response
    let suggestions: string[];
    try {
      // Try to extract JSON array from potential markdown code blocks
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      suggestions = jsonMatch ? JSON.parse(jsonMatch[0]) : [content];
    } catch {
      suggestions = [content];
    }

    return new Response(JSON.stringify({ suggestions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-suggestions error:", e);
    return new Response(JSON.stringify({ suggestions: ["Unable to generate suggestions. Try again later."] }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
