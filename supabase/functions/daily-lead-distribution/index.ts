import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const resendKey = Deno.env.get("RESEND_API_KEY");

    if (!supabaseUrl) throw new Error("SUPABASE_URL is missing.");
    if (!serviceRoleKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.");

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const body = await request.json().catch(() => ({}));

    if (body.manual) {
      const authHeader = request.headers.get("Authorization");
      if (!authHeader) throw new Error("You must be logged in.");
      if (!anonKey) throw new Error("SUPABASE_ANON_KEY is missing.");

      const userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });

      const {
        data: { user },
        error: userError,
      } = await userClient.auth.getUser();

      if (userError || !user) {
        throw new Error("Your session could not be verified.");
      }

      const { data: profile, error: profileError } = await userClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;
      if (profile?.role !== "admin") {
        throw new Error("Only an admin can run lead distribution manually.");
      }
    }

    const { data: settings, error: settingsError } = await admin
      .from("lead_distribution_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (settingsError) throw settingsError;

    if (!settings.auto_distribution_enabled && !body.manual) {
      return json({ message: "Automatic lead distribution is disabled." });
    }

    const { data: result, error: distributionError } = await admin.rpc(
      "distribute_daily_leads",
      { p_per_setter: settings.daily_leads_per_setter },
    );

    if (distributionError) throw distributionError;

    const summary = Array.isArray(result) ? result[0] : result;
    if (!summary) throw new Error("Lead distribution returned no result.");

    const needsWarning =
      !summary.distributed ||
      Number(summary.remaining_unassigned) <
        Number(summary.needed_for_next_run);

    let warningSent = false;
    let emailStatus = "not_needed";
    let emailError: string | null = null;
    let resendMessageId: string | null = null;

    if (needsWarning) {
      if (!resendKey) {
        emailStatus = "failed";
        emailError = "RESEND_API_KEY is missing from Supabase secrets.";
      } else if (!settings.warning_email) {
        emailStatus = "failed";
        emailError =
          "No warning email is saved in lead_distribution_settings.";
      } else {
        const shortage = Math.max(
          0,
          Number(summary.needed_for_next_run) -
            Number(summary.remaining_unassigned),
        );

        const resendResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from:
              "Cyber Hound OS <notifications@alerts.cyberhoundsec.com>",
            to: [settings.warning_email],
            subject: "Cyber Hound OS: upload more prospects",
            html: `
              <h2>Lead inventory warning</h2>
              <p>${summary.remaining_unassigned} unassigned prospects remain.</p>
              <p>The next distribution requires ${summary.needed_for_next_run} prospects (${summary.active_setters} active setters × ${summary.per_setter} each).</p>
              <p><strong>Upload at least ${shortage} more prospects before the next morning distribution.</strong></p>
            `,
          }),
        });

        const resendText = await resendResponse.text();
        let resendResult: Record<string, unknown> = {};

        try {
          resendResult = resendText ? JSON.parse(resendText) : {};
        } catch {
          resendResult = { message: resendText };
        }

        if (!resendResponse.ok) {
          emailStatus = "failed";
          emailError =
            typeof resendResult.message === "string"
              ? resendResult.message
              : `Resend rejected the email with status ${resendResponse.status}.`;

          console.error("Resend email failed:", {
            status: resendResponse.status,
            response: resendResult,
          });
        } else {
          warningSent = true;
          emailStatus = "sent";
          resendMessageId =
            typeof resendResult.id === "string" ? resendResult.id : null;
          console.log("Resend email accepted:", resendResult);
        }
      }
    }

    const message = summary.distributed
      ? `${summary.assigned_count} prospects were assigned. ${summary.remaining_unassigned} unassigned prospects remain.`
      : `No leads were assigned because ${summary.available_before} were available and ${summary.needed_today} were required.`;

    if (needsWarning) {
      await admin.from("notifications").insert({
        user_id: null,
        title: "Lead inventory is low",
        message,
      });
    }

    if (summary.distributed) {
      const { data: setters } = await admin
        .from("profiles")
        .select("id")
        .eq("role", "setter")
        .eq("is_active", true);
      if (setters?.length) {
        await admin.from("notifications").insert(
          setters.map((setter) => ({
            user_id: setter.id,
            title: "Today’s leads are ready",
            message: `${summary.per_setter} new prospects were added to your Today queue.`,
          })),
        );
      }
    }

    return json({
      ...summary,
      warning_sent: warningSent,
      email_status: emailStatus,
      email_error: emailError,
      resend_message_id: resendMessageId,
      message,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Daily distribution error:", error);
    return json({ error: message }, 400);
  }
});

function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value, null, 2), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
