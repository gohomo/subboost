import { getCurrentAdmin, isSetupRequired } from "@local/lib/auth";
import { json } from "@local/lib/http";
import { getDb } from "@local/lib/db";

export async function GET() {
  const [setupRequired, admin] = await Promise.all([isSetupRequired(), getCurrentAdmin()]);
  const [subscriptionCount, templateCount] = admin
    ? await Promise.all([
        getDb().orm.public.Subscription
          .where({ ownerId: admin.id })
          .aggregate((aggregate) => ({ total: aggregate.count() }))
          .then((totals) => totals.total),
        getDb().orm.public.LocalTemplate
          .where({ ownerId: admin.id })
          .aggregate((aggregate) => ({ total: aggregate.count() }))
          .then((totals) => totals.total),
      ])
    : [0, 0];
  const now = new Date().toISOString();
  return json({
    setupRequired,
    authenticated: Boolean(admin),
    user: admin
      ? {
          id: admin.id,
          username: admin.username,
          name: admin.username,
          avatarUrl: null,
          trustLevel: 4,
          aiAssistantEnabled: false,
          isAdmin: false,
          isBanned: false,
          active: true,
          silenced: false,
          saveRequirementSatisfied: true,
          saveRequirementSatisfiedAt: now,
          createdAt: now,
          updatedAt: now,
          accounts: [],
          quota: {
            maxSubscriptions: 9999,
            maxNodesPerSubscription: 10000,
            maxCustomTemplates: 9999,
            maxImportSourcesPerType: 9999,
            canUseSubscriptionLink: true,
          },
          subscriptionCount,
          templateCount,
        }
      : null,
  });
}
