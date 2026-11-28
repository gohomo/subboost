import { withCurrentAdmin } from "@local/lib/api-auth";
import { apiError, json, jsonBodyError, LOCAL_JSON_BODY_LIMITS, readJsonBody } from "@local/lib/http";
import { getDb } from "@local/lib/db";

export async function GET() {
  return withCurrentAdmin(async (admin) => {
    const settings = await getDb().orm.public.LocalAdmin
      .select("allowUnsafeSubscriptionSources")
      .first({ id: admin.id });

    if (!settings) return apiError("Local admin not found.", "NOT_FOUND", 404);
    return json(settings);
  });
}

export async function PATCH(request: Request) {
  return withCurrentAdmin(async (admin) => {
    const parsedBody = await readJsonBody(request, LOCAL_JSON_BODY_LIMITS.small);
    if (!parsedBody.ok) return jsonBodyError(parsedBody);
    const body = parsedBody.value;

    const allowUnsafeSubscriptionSources =
      typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>).allowUnsafeSubscriptionSources
        : undefined;
    if (typeof allowUnsafeSubscriptionSources !== "boolean") {
      return apiError("allowUnsafeSubscriptionSources must be a boolean.", "VALIDATION_ERROR", 400);
    }

    const settings = await getDb().orm.public.LocalAdmin
      .where({ id: admin.id })
      .select("allowUnsafeSubscriptionSources")
      .update({ allowUnsafeSubscriptionSources });

    return json(settings);
  });
}
