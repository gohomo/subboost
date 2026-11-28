import { validateCronSecret } from "@subboost/server-core/cron-auth";
import { apiError } from "./http";
import { tryAppInput } from "./app-config";
import { isAllowUnauthenticatedCron } from "./env";

function getCronSecret(): string {
  return (tryAppInput()?.cronSecret?.expose() || "").trim();
}

function isDevelopmentBypassAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && isAllowUnauthenticatedCron();
}

export function requireLocalCronAuth(request: Request): ReturnType<typeof apiError> | null {
  const cronSecret = getCronSecret();
  const auth = validateCronSecret({
    cronSecret,
    authorization: request.headers.get("authorization"),
  });

  if (auth.ok) return null;

  if (auth.reason === "missing-secret") {
    if (isDevelopmentBypassAllowed()) return null;
    return apiError("CRON_SECRET not configured.", "CONFIGURATION_ERROR", 503);
  }

  return apiError("Invalid cron secret.", "UNAUTHORIZED", 401);
}

export function isLocalCronSecretConfigured(): boolean {
  return Boolean(getCronSecret());
}
