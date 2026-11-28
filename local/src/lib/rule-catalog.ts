import "server-only";

import { createRuleCatalogService } from "@subboost/server-core/rules";
import { tryAppInput } from "./app-config";

export const localRuleCatalogService = createRuleCatalogService({
  getGitHubToken: () => tryAppInput()?.githubToken,
  logger: console,
});

export const searchRules = localRuleCatalogService.searchRules;
export const refreshRuleIndex = localRuleCatalogService.refreshRuleIndex;
export const getCnRuleCandidateDiscovery = localRuleCatalogService.getCnRuleCandidateDiscovery;
