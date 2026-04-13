import { createClient } from "jsr:@supabase/supabase-js@2";

type EnvConfig = {
  supabaseUrl: string;
  serviceRoleKey: string;
};

function readEnv(): EnvConfig | null {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return {
    supabaseUrl,
    serviceRoleKey
  };
}

Deno.serve(async () => {
  const env = readEnv();

  if (!env) {
    return Response.json(
      {
        error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
      },
      { status: 500 }
    );
  }

  const supabase = createClient(env.supabaseUrl, env.serviceRoleKey);
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true });

  if (error) {
    return Response.json(
      {
        error: error.message
      },
      { status: 500 }
    );
  }

  return Response.json({
    ok: true,
    pendingNotificationCount: count ?? 0,
    message: "Reminder dispatch is wired against the Phase 2 notifications table and remains server-only."
  });
});
