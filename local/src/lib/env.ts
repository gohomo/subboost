import { appInput, tryAppInput } from "./app-config";

type RequiredConfigName = "DATABASE_URL" | "ENCRYPTION_KEY" | "JWT_SECRET" | "APP_URL";

const LOCAL_DEVELOPMENT_DEFAULTS: Record<RequiredConfigName, string> = {
  DATABASE_URL:
    "postgresql://subboost_local_dev:subboost_local_dev_password@localhost:5432/subboost_local_dev?schema=public",
  ENCRYPTION_KEY: "subboost-local-dev-encryption-key-0001",
  JWT_SECRET: "subboost-local-dev-jwt-secret-00000001",
  APP_URL: "http://127.0.0.1:3001",
};

function configuredValue(name: RequiredConfigName): string | undefined {
  if (name === "DATABASE_URL") return process.env.DATABASE_URL?.trim() || undefined;
  const input = tryAppInput();
  if (!input) return undefined;
  if (name === "ENCRYPTION_KEY") return input.encryptionKey?.expose();
  if (name === "JWT_SECRET") return input.jwtSecret?.expose();
  return input.appUrl;
}

export function requireEnv(name: RequiredConfigName): string {
  const value = configuredValue(name);
  if (typeof value === "string" && value.trim().length > 0) return value.trim();
  if (process.env.NODE_ENV === "development") return LOCAL_DEVELOPMENT_DEFAULTS[name];
  throw new Error(`${name} is required`);
}

export function getAppUrl(): string {
  return requireEnv("APP_URL").replace(/\/+$/, "");
}

export function isHttpsAppUrl(): boolean {
  return getAppUrl().startsWith("https://");
}

export function isTrustedProxyHeadersEnabled(): boolean {
  return appInputSafeFlag("trustProxyHeaders");
}

function appInputSafeFlag(name: "trustProxyHeaders" | "allowUnauthenticatedCron"): boolean {
  const value = tryAppInput()?.[name];
  return value === "true";
}

export function isAllowUnauthenticatedCron(): boolean {
  return appInputSafeFlag("allowUnauthenticatedCron");
}
