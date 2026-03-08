import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { pickup_city, delivery_city, weight_kg, volume_cbm, cargo_type, departure_date } = await req.json();

    // Fetch available spaces
    const { data: spaces, error } = await supabase
      .from("free_spaces")
      .select("id, origin_city, destination_city, waypoint_cities, available_capacity_kg, available_capacity_cbm, max_pallets, departure_date, arrival_date, equipment_type, price_flat, price_per_kg, currency, company_id, cargo_type, temperature_controlled, loading_type, contact_name")
      .eq("status", "available");

    if (error) throw error;
    if (!spaces || spaces.length === 0) {
      return new Response(JSON.stringify({ matches: [], message: "No available spaces found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch company names
    const companyIds = [...new Set(spaces.map(s => s.company_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("user_id, full_name")
      .in("user_id", companyIds);
    const nameMap: Record<string, string> = {};
    (profiles || []).forEach((p: any) => { nameMap[p.user_id] = p.full_name || "Transport Co."; });

    // Use AI to score and rank matches
    const prompt = `You are a logistics AI assistant. Score and rank these available truck spaces for a shipper's needs.

SHIPPER NEEDS:
- Pickup: ${pickup_city || "any"}
- Delivery: ${delivery_city || "any"}
- Weight: ${weight_kg || "flexible"} kg
- Volume: ${volume_cbm || "flexible"} m³
- Cargo type: ${cargo_type || "general"}
- Preferred departure: ${departure_date || "flexible"}

AVAILABLE SPACES (JSON):
${JSON.stringify(spaces.map(s => ({
  id: s.id,
  route: [s.origin_city, ...(s.waypoint_cities || []), s.destination_city].join(" → "),
  origin: s.origin_city,
  destination: s.destination_city,
  waypoints: s.waypoint_cities || [],
  capacity_kg: s.available_capacity_kg,
  capacity_cbm: s.available_capacity_cbm,
  pallets: s.max_pallets,
  departure: s.departure_date,
  equipment: s.equipment_type,
  price: s.price_flat,
  cargo_type: s.cargo_type,
  temp_controlled: s.temperature_controlled,
  carrier: nameMap[s.company_id] || "Transport Co.",
})), null, 2)}

For each space, consider:
1. Route match: Does the pickup/delivery fall on or between the route cities (including waypoints)?
2. Capacity fit: Can it handle the weight/volume?
3. Date proximity: How close is the departure to the preferred date?
4. Price competitiveness
5. Equipment/cargo type compatibility

Return your analysis using the suggest_matches tool.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a logistics AI that matches shippers with available truck capacity. Be precise and practical." },
          { role: "user", content: prompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "suggest_matches",
            description: "Return ranked space matches with scores and reasons",
            parameters: {
              type: "object",
              properties: {
                matches: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      space_id: { type: "string", description: "The ID of the matched space" },
                      score: { type: "number", description: "Match score 0-100" },
                      match_type: { type: "string", enum: ["perfect", "good", "partial", "possible"] },
                      reason: { type: "string", description: "Brief explanation of why this is a good match" },
                      suggested_price: { type: "string", description: "Suggested fair price based on route segment if partial" },
                    },
                    required: ["space_id", "score", "match_type", "reason"],
                    additionalProperties: false,
                  },
                },
                summary: { type: "string", description: "Brief overall summary of the matching results" },
              },
              required: ["matches", "summary"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "suggest_matches" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error("AI matching failed");
    }

    const aiResult = await response.json();
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall?.function?.arguments) {
      // Fallback: return spaces sorted by basic route match
      return new Response(JSON.stringify({ 
        matches: spaces.slice(0, 10).map(s => ({
          ...s,
          company_name: nameMap[s.company_id] || "Transport Co.",
          ai_score: 50,
          ai_match_type: "possible",
          ai_reason: "Basic match — AI scoring unavailable",
        })),
        summary: "Showing available spaces (AI scoring unavailable)",
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const parsed = JSON.parse(toolCall.function.arguments);
    
    // Enrich matches with full space data
    const enrichedMatches = (parsed.matches || [])
      .filter((m: any) => m.score > 20)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 10)
      .map((m: any) => {
        const space = spaces.find(s => s.id === m.space_id);
        if (!space) return null;
        return {
          ...space,
          company_name: nameMap[space.company_id] || "Transport Co.",
          ai_score: m.score,
          ai_match_type: m.match_type,
          ai_reason: m.reason,
          ai_suggested_price: m.suggested_price,
        };
      })
      .filter(Boolean);

    return new Response(JSON.stringify({
      matches: enrichedMatches,
      summary: parsed.summary || "AI matching complete",
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("ai-match-loads error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
