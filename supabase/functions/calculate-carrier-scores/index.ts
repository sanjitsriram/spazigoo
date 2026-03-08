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

    const { company_id } = await req.json().catch(() => ({ company_id: null }));

    // Get all transport companies
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "transport_company");

    const companyIds = company_id ? [company_id] : (roles || []).map((r: any) => r.user_id);

    const results = [];

    for (const cid of companyIds) {
      // Fetch bookings for this company
      const { data: bookings } = await supabase
        .from("bookings")
        .select("id, status, created_at, confirmed_at, cancelled_at, rejected_at")
        .eq("transport_company_id", cid);

      // Fetch loads for this company
      const { data: loads } = await supabase
        .from("loads")
        .select("id, status, pickup_date, delivered_at, delivery_date")
        .eq("company_id", cid);

      // Fetch reviews for this company
      const { data: reviews } = await supabase
        .from("reviews")
        .select("rating")
        .eq("transport_company_id", cid);

      const allBookings = bookings || [];
      const allLoads = loads || [];
      const allReviews = reviews || [];

      const totalBookings = allBookings.length;
      const totalDeliveries = allLoads.filter((l: any) => l.status === "delivered").length;
      const totalReviews = allReviews.length;

      // On-time rate: delivered loads where delivered_at <= delivery_date (or within 1 day)
      let onTimeCount = 0;
      const deliveredLoads = allLoads.filter((l: any) => l.status === "delivered" && l.delivered_at);
      deliveredLoads.forEach((l: any) => {
        if (!l.delivery_date) { onTimeCount++; return; }
        const delivered = new Date(l.delivered_at).getTime();
        const expected = new Date(l.delivery_date).getTime() + 86400000; // +1 day grace
        if (delivered <= expected) onTimeCount++;
      });
      const onTimeRate = deliveredLoads.length > 0 ? (onTimeCount / deliveredLoads.length) * 100 : 100;

      // Cancellation rate
      const cancelledBookings = allBookings.filter((b: any) => b.status === "cancelled" || b.status === "rejected");
      const cancellationRate = totalBookings > 0 ? (cancelledBookings.length / totalBookings) * 100 : 0;

      // Average review rating
      const avgRating = totalReviews > 0
        ? allReviews.reduce((s: number, r: any) => s + r.rating, 0) / totalReviews
        : 0;

      // Response time (avg time from booking created to confirmed/rejected)
      let totalResponseMs = 0;
      let responseCount = 0;
      allBookings.forEach((b: any) => {
        const responseTime = b.confirmed_at || b.rejected_at;
        if (responseTime && b.created_at) {
          totalResponseMs += new Date(responseTime).getTime() - new Date(b.created_at).getTime();
          responseCount++;
        }
      });
      const responseTimeHours = responseCount > 0 ? totalResponseMs / responseCount / 3600000 : 24;

      // Overall score calculation (weighted)
      const onTimeScore = onTimeRate; // 0-100
      const cancelScore = Math.max(0, 100 - cancellationRate * 5); // Penalize cancellations heavily
      const reviewScore = avgRating > 0 ? (avgRating / 5) * 100 : 50; // Normalize to 0-100
      const responseScore = Math.max(0, 100 - (responseTimeHours / 24) * 50); // Faster = better
      const volumeBonus = Math.min(10, totalDeliveries * 0.5); // Up to 10 bonus points

      const overallScore = Math.min(100, Math.round(
        onTimeScore * 0.30 +
        cancelScore * 0.20 +
        reviewScore * 0.30 +
        responseScore * 0.10 +
        volumeBonus +
        10 // base
      ));

      // Upsert into carrier_scores
      const { error } = await supabase.from("carrier_scores").upsert({
        company_id: cid,
        overall_score: overallScore,
        on_time_rate: Math.round(onTimeRate * 10) / 10,
        cancellation_rate: Math.round(cancellationRate * 10) / 10,
        avg_review_rating: Math.round(avgRating * 10) / 10,
        total_deliveries: totalDeliveries,
        total_bookings: totalBookings,
        total_reviews: totalReviews,
        response_time_hours: Math.round(responseTimeHours * 10) / 10,
        updated_at: new Date().toISOString(),
      }, { onConflict: "company_id" });

      if (error) console.error(`Score update failed for ${cid}:`, error);
      results.push({ company_id: cid, overall_score: overallScore });
    }

    return new Response(JSON.stringify({ scores: results, count: results.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("calculate-carrier-scores error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
