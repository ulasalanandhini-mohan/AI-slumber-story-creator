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
      language = "English",
      theme = "",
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
    const themeLine = theme?.trim() ? theme.trim() : `${interests} — woven into a magical bedtime adventure`;

    const systemPrompt = `You are DreamNest, a master of magical bedtime stories for children.

LANGUAGE LOCK — STRICT:
- Write the ENTIRE output (title AND story) ONLY in ${language}.
- Use the native Unicode script of ${language}. Do NOT transliterate.
- Do NOT mix any other language, English words, or Latin-script words (except proper names the user provided).
- Every sentence must be in ${language}.

STORY RULES:
- Length: 300–500 words.
- Audience age: 4–8 (simple, child-friendly words).
- Tone: magical, calm, emotional, sleep-friendly. Voice style: ${tone}.
- Personalize naturally with the child's name, favorite character, today's activity, and theme.
- Absolutely NO horror, violence, scary themes, or sad endings.
- End softly to invite sleep, and include a short, gentle moral at the very end (1–2 sentences) in ${language}.
- Title: creative, 3–6 words, in ${language}.

Return ONLY via the deliver_story tool with fields: title (string, in ${language}) and story (string, in ${language}, with paragraph breaks; moral appended at end).`;

    const userPrompt = `Language: ${language}
Child name: ${childName}
Age: ${age}
Main character: ${favoriteCharacter}
Theme: ${themeLine}
Interests: ${interests}
What happened today: ${todayActivity}

Write the bedtime story in ${language} only.`;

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

    return new Response(JSON.stringify({ title, story, language }), {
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
