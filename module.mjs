// The Prisma Compute app root for subboost.
import { appRoot } from "@prisma/composer";
import { variable } from "@prisma/composer-prisma-cloud";
import { postgres } from "@prisma/composer-prisma-cloud/orm";
import { web, dbContract } from "./local/service.mjs";

export default appRoot("subboost", ({ provision }) => {
  const db = provision(postgres({ name: "db", contract: dbContract, config: "./prisma.config.ts" }));

  const jwtSecret = provision(variable.secret({ name: "JWT_SECRET" })); // Signs admin session JWTs.
  const encryptionKey = provision(variable.secret({ name: "ENCRYPTION_KEY" })); // Encrypts stored subscription data.
  const cronSecret = provision(variable.secret({ name: "CRON_SECRET" })); // Authenticates cron trigger requests.
  const localSetupToken = provision(variable.secret({ name: "LOCAL_SETUP_TOKEN" })); // Protects the first admin setup endpoint.
  const appUrl = provision(variable({ name: "APP_URL" })); // Builds absolute subscription URLs.
  const trustProxyHeaders = provision(variable({ name: "TRUST_PROXY_HEADERS" })); // Trusts reverse-proxy client IP headers for rate limiting.
  const allowUnauthenticatedCron = provision(variable({ name: "ALLOW_UNAUTHENTICATED_CRON" })); // Lets non-production deployments call cron without the secret.
  const githubToken = provision(variable({ name: "GITHUB_TOKEN" })); // Raises the GitHub API rate limit for rule catalog updates.

  provision(web, {
    deps: { db },
    input: {
      jwtSecret,
      encryptionKey,
      cronSecret,
      localSetupToken,
      appUrl,
      trustProxyHeaders,
      allowUnauthenticatedCron,
      githubToken,
    },
  });
});
