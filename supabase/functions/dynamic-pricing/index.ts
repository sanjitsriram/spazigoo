import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { origin_city, destination_city, weight_kg, volume_cbm, equipment_type } = await req.json();

    if (!origin_city || !destination_city) {
      return new Response(JSON.stringify({ error: "origin_city and destination_city required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const originLower = origin_city.toLowerCase().trim();
    const destLower = destination_city.toLowerCase().trim();

    // Fetch historical bookings for this route (or similar)
    const { data: bookings } = await supabase
      .from("bookings")
      .select("offered_price, weight_kg, volume_cbm, status, created_at")
      .or(`pickup_city.ilike.%${originLower}%,delivery_city.ilike.%${destLower}%`)
      .not("offered_price", "is", null);

    // Fetch current supply (available free spaces)
    const { data: spaces } = await supabase
      .from("free_spaces")
      .select("price_flat, price_per_kg, available_capacity_kg, departure_date")
      .eq("status", "available")
      .or(`origin_city.ilike.%${originLower}%,destination_city.ilike.%${destLower}%`);

    // Exact route matches
    const { data: exactBookings } = await supabase
      .from("bookings")
      .select("offered_price, created_at, status")
      .ilike("pickup_city", `%${originLower}%`)
      .ilike("delivery_city", `%${destLower}%`)
      .not("offered_price", "is", null);

    const { data: exactSpaces } = await supabase
      .from("free_spaces")
      .select("price_flat, departure_date")
      .eq("status", "available")
      .ilike("origin_city", `%${originLower}%`)
      .ilike("destination_city", `%${destLower}%`);

    const allPrices = [
      ...(exactBookings || []).map((b: any) => Number(b.offered_price)).filter(p => p > 0),
      ...(exactSpaces || []).map((s: any) => Number(s.price_flat)).filter(p => p > 0),
    ];

    const broaderPrices = [
      ...(bookings || []).map((b: any) => Number(b.offered_price)).filter(p => p > 0),
      ...(spaces || []).map((s: any) => Number(s.price_flat)).filter(p => p > 0),
    ];

    const prices = allPrices.length >= 3 ? allPrices : broaderPrices;

    if (prices.length === 0) {
      return new Response(JSON.stringify({
        suggested_price_low: null,
        suggested_price_high: null,
        avg_price: null,
        market_data: false,
        message: "No pricing data available for this route yet. Set your own competitive price.",
        demand_score: 50,
        supply_count: (exactSpaces || []).length,
        tips: ["Check competitor routes for similar distances", "Consider fuel costs + margins"],
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    prices.sort((a, b) => a - b);
    const avg = prices.reduce((s, p) => s + p, 0) / prices.length;
    const median = prices[Math.floor(prices.length / 2)];
    const min = prices[0];
    const max = prices[prices.length - 1];
    const p25 = prices[Math.floor(prices.length * 0.25)];
    const p75 = prices[Math.floor(prices.length * 0.75)];

    // Demand/supply analysis
    const supplyCount = (exactSpaces || []).length;
    const recentBookings = (exactBookings || []).filter((b: any) => {
      const age = Date.now() - new Date(b.created_at).getTime();
      return age < 30 * 86400000; // last 30 days
    });
    const demandScore = Math.min(100, Math.max(0,
      50 + (recentBookings.length * 10) - (supplyCount * 5)
    ));

    // Adjust price based on demand
    const demandMultiplier = 1 + ((demandScore - 50) / 200); // ±25% max
    const suggestedLow = Math.round(p25 * demandMultiplier);
    const suggestedHigh = Math.round(p75 * demandMultiplier);

    // Weight-based adjustment
    let weightAdjustment = "";
    if (weight_kg && avg > 0) {
      const avgWeightPerBooking = (bookings || []).reduce((s: number, b: any) => s + (Number(b.weight_kg) || 0), 0) / Math.max(1, (bookings || []).length);
      if (weight_kg > avgWeightPerBooking * 1.5) weightAdjustment = "Your cargo is heavier than average — consider pricing 10-15% above market average.";
      if (weight_kg < avgWeightPerBooking * 0.5) weightAdjustment = "Light cargo — you may get competitive rates below market average.";
    }

    // Tips
    const tips = [];
    if (demandScore > 70) tips.push("High demand route — you can price at the upper range");
    if (demandScore < 30) tips.push("Low demand — competitive pricing will attract more bookings");
    if (supplyCount > 5) tips.push("Good supply available — compare multiple options");
    if (supplyCount === 0) tips.push("No current listings — early listing advantage");
    if (weightAdjustment) tips.push(weightAdjustment);

    // Upsert route_pricing cache
    await supabase.from("route_pricing").upsert({
      origin_city: origin_city.trim(),
      destination_city: destination_city.trim(),
      avg_price: Math.round(avg),
      min_price: min,
      max_price: max,
      demand_score: demandScore,
      supply_count: supplyCount,
      booking_count: recentBookings.length,
      suggested_price_low: suggestedLow,
      suggested_price_high: suggestedHigh,
      updated_at: new Date().toISOString(),
    }, { onConflict: "origin_city,destination_city" });

    return new Response(JSON.stringify({
      suggested_price_low: suggestedLow,
      suggested_price_high: suggestedHigh,
      avg_price: Math.round(avg),
      median_price: Math.round(median),
      min_price: min,
      max_price: max,
      demand_score: demandScore,
      supply_count: supplyCount,
      recent_bookings: recentBookings.length,
      sample_size: prices.length,
      market_data: true,
      tips,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("dynamic-pricing error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
