// The Compute service declaration for the Next.js app. App code imports it to
// read its database binding (`service.load()`) and its input (`service.input()`).
import { compute } from "@prisma/composer-prisma-cloud";
import { postgres, dataContract } from "@prisma/composer-prisma-cloud/orm";
import nextjsBuild from "@prisma/composer/nextjs";
import { field, secretString } from "@prisma/composer/arktype";
import { type } from "arktype";
import contractJson from "./src/prisma/contract.json" with { type: "json" };

export const dbContract = dataContract(contractJson);

const input = type({
  // Secrets
  jwtSecret: secretString(),
  encryptionKey: secretString(),
  cronSecret: secretString(),
  localSetupToken: secretString(),
  // Plain values
  appUrl: field(type("string")),
  "trustProxyHeaders?": field(type("string")),
  "allowUnauthenticatedCron?": field(type("string")),
  "githubToken?": field(type("string")),
});

export const web = compute({
  name: "web",
  deps: { db: postgres(dbContract) },
  input,
  build: nextjsBuild({ module: import.meta.url, appDir: "." }),
});

export default web;
