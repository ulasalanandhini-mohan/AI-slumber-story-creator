// Edge function: generate a personalized bedtime story via Lovable AI Gateway
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      childName = "Little One",
      age = 5,
      interests = "animals and adventures",
      favoriteCharacter = "a brave little explorer",
      todayActivity = "a fun day",
      voiceStyle = "gentle_mom",
    } = body ?? {};

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const voiceTone: Record<string, string> = {
      gentle_mom: "warm, soothing, motherly tone with gentle pacing",
      storyteller: "classic storyteller cadence, vivid and theatrical but calm",
      grandma: "cozy grandmother voice, full of warmth and old-fashioned wisdom",
    };
    const tone = voiceTone[voiceStyle] ?? voiceTone.gentle_mom;

    const systemPrompt = `You are DreamNest, a master of magical bedtime stories for children.
Write a complete, original 3–5 minute bedtime story (around 450-650 words).
- Calming, dreamy, age-appropriate for the child's age. Absolutely safe content.
- Personal: weave in the child's name, interests, today's activity, and favorite character naturally.
- Voice style: ${tone}.
- Soft ending that invites sleep. No violence, no scary elements.
- Return JSON with: title (string, magical 3-6 words), story (string, the full narrative with paragraph breaks).`;

    const userPrompt = `Child name: ${childName}
Age: ${age}
Interests: ${interests}
Favorite character: ${favoriteCharacter}
What happened today: ${todayActivity}

Create a magical bedtime story.`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "deliver_story",
              description: "Return the bedtime story",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  story: { type: "string" },
                },
                required: ["title", "story"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "deliver_story" } },
      }),
    });

    if (aiResp.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit reached. Please try again in a moment." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiResp.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Lovable workspace settings." }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!aiResp.ok) {
      const errText = await aiResp.text();
      console.error("AI error", aiResp.status, errText);
      return new Response(JSON.stringify({ error: "Failed to generate story" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiResp.json();
    const toolCall = data?.choices?.[0]?.message?.tool_calls?.[0];
    let title = "A Dreamy Adventure";
    let story = "";
    if (toolCall?.function?.arguments) {
      try {
        const parsed = JSON.parse(toolCall.function.arguments);
        title = parsed.title ?? title;
        story = parsed.story ?? "";
      } catch (e) {
        console.error("parse error", e);
      }
    }
    if (!story) {
      story = data?.choices?.[0]?.message?.content ?? "";
    }

    return new Response(JSON.stringify({ title, story }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-story error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
