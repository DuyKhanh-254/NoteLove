import { webServerEnvSchema } from "@ka/types";

let cachedEnv: ReturnType<typeof webServerEnvSchema.parse> | null = null;

function formatEnvError(error: string): string {
  return `Invalid web environment configuration: ${error}`;
}

export function getServerEnv() {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = webServerEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY
  });

  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(formatEnvError(message));
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getSiteUrl(): string {
  return getServerEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
}
