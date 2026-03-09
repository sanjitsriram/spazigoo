
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { phase } = await req.json();
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    if (phase === "driver_accounts") {
      // Create 3 driver auth accounts matching existing driver records
      const driverAccounts = [
        { email: "james.odhiambo-t1@spazigo.test", fullName: "James Odhiambo", driverRecordId: "cd194407-d709-4c5c-849c-a9a0341014e0" },
        { email: "mary.wanjiku-t2@spazigo.test", fullName: "Mary Wanjiku", driverRecordId: "0019d7cc-12ae-4d1a-b75b-d16161d2ab4a" },
        { email: "peter.kamau-t4@spazigo.test", fullName: "Peter Kamau", driverRecordId: "553294cb-6ca4-4982-8b91-a0cb004b6008" },
      ];

      const results = [];
      for (const d of driverAccounts) {
        // Create auth user
        const { data: userData, error: authErr } = await adminClient.auth.admin.createUser({
          email: d.email,
          password: "Test1234!",
          email_confirm: true,
          user_metadata: { full_name: d.fullName },
        });

        if (authErr) {
          if (authErr.message?.includes("already been registered")) {
            results.push({ email: d.email, status: "already_exists" });
            continue;
          }
          results.push({ email: d.email, error: authErr.message });
          continue;
        }

        const userId = userData.user!.id;

        // Assign driver role
        await adminClient.from("user_roles").upsert(
          { user_id: userId, role: "driver" },
          { onConflict: "user_id,role" }
        );

        // Create profile
        await adminClient.from("profiles").upsert(
          {
            user_id: userId,
            full_name: d.fullName,
            email: d.email,
            employee_id: "DR-" + String(Math.floor(Math.random() * 9999)).padStart(4, "0"),
          },
          { onConflict: "user_id" }
        );

        results.push({ email: d.email, userId, status: "created" });
      }

      return new Response(JSON.stringify({ success: true, results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown phase" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
