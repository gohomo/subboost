// Access to the Compute service declaration: the wired database binding and
// the service's declared input. Everything arrives through the service node —
// never from process.env.
import { web as service } from "../../service.mjs";

type SecretBox = { expose(): string };

export type AppServiceInput = {
  jwtSecret: SecretBox;
  encryptionKey: SecretBox;
  cronSecret: SecretBox;
  localSetupToken: SecretBox;
  appUrl: string;
  trustProxyHeaders?: string;
  allowUnauthenticatedCron?: string;
  githubToken?: string;
};

let cachedInput: AppServiceInput | null = null;

/** The service's validated input. Throws outside a Composer runtime. */
export function appInput(): AppServiceInput {
  if (!cachedInput) {
    cachedInput = service.input() as AppServiceInput;
  }
  return cachedInput;
}

/** The service's input, or null when the app runs outside a Composer runtime (plain `next dev`/`next build`). */
export function tryAppInput(): AppServiceInput | null {
  try {
    return appInput();
  } catch {
    return null;
  }
}
