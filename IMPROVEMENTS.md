# Q-Empire Lead Autopilot (mobile/) — Full Pass, Dec 29, 2026

Michelle's explicit approval to process all repos fully is on record ("Yes — process all my repos fully", Dec 29, 2026). Nothing pushed to GitHub; patch saved for parent review.

## ⚠️ AdMob flag (read first)

The app still ships **Google's TEST ad IDs** (publisher `3940256099942544`) in `mobile/app.json` (app IDs) and `mobile/src/config.ts` (banner unit IDs). Test ads render but earn **nothing**. They were **flagged, not replaced** — real IDs must come from Michelle's own AdMob account. Full checklist written to `mobile/docs/ADMOB_TODO.md`, and the app now detects test IDs at runtime (`isTestAdId`/`adMobUsesTestIds` in `src/config.ts`) and warns in dev builds (`AdBanner`). The same test publisher ID also appears in the react-native-google-mobile-ads plugin block in `app.json`.

Also unchanged and still true from the read-only pass: `extra.eas.projectId` in `mobile/app.json` is the string `"qempire-lead-autopilot"`, not a UUID — EAS project linking under Michelle's Expo account is still required before any build, and her Expo sign-in is still the gate. Play Billing wiring for the react-native-iap tiers was not touched.

## Baseline vs final (mobile/)

| Check | Baseline | Final |
|---|---|---|
| `tsc --noEmit` | **exit 2** — errors across 10 files (~25 distinct error sites, 76 log lines): missing `useCallback` import, unexported AI helpers, SDK 57 notification API breaks, `StyleSheet.absoluteFillObject` removed, missing `TextInput` import, WebApp deep-link props unusable as a tab component, `DashboardStats.emailsOpened` missing, `Lead.niche` missing, WebView ref typing, broken test imports, missing `vitest` module | **exit 0 — clean** |
| Vitest | **0 tests ran** — all 3 suites failed to even load (no test runner installed, `__DEV__` undefined, AsyncStorage ESM unparsable in Node, wrong import paths in store.test.ts) | **79 passed / 79 (5 files)** — 43 pre-existing + 36 new |
| Web root (`check`/`test`) | Not run | **Assess-only**: pnpm is not installed in this VM and the root monorepo install (Express/Drizzle/MySQL/Vite) is not a quick operation, so root check/test were not run. No root files were changed. |

## The 10-API AI layer (new: `mobile/src/ai/`)

Config-driven provider registry (`providers.ts`) + fallback client (`aiClient.ts`) + lead features (`leadAI.ts`) + on-device heuristics (`localAI.ts`). Keys come **only** from `app.json` `extra.aiKeys` (shipped as empty placeholders for all 10) or a runtime setter for a future Settings screen. **No real key is hardcoded anywhere.** With no key set, every AI feature falls back to the local heuristics, so the app works fully offline. Lead scoring (`scoreLeadWithAI`) and outreach drafting (`draftOutreachWithAI`) are wired through it: `useAI.enrichLead` now scores via the layer and records score/band/source/provider on the processed lead, and the AI screen's previously dead "Take Action" button now drafts real outreach for the insight's lead.

## Numbered improvements (honest count: 65)

### Provider integrations (10)
1. OpenAI provider registered (OpenAI-compatible adapter, `gpt-4o-mini`)
2. Anthropic Claude provider registered (Messages API adapter)
3. Google Gemini provider registered (generateContent adapter)
4. Mistral AI provider registered (OpenAI-compatible adapter)
5. Groq provider registered (OpenAI-compatible adapter)
6. DeepSeek provider registered (OpenAI-compatible adapter)
7. Cohere provider registered (v2 chat adapter)
8. Hugging Face provider registered (router, OpenAI-compatible adapter)
9. Stability AI provider registered (image-kind; excluded from chat priority)
10. Replicate provider registered (predictions adapter, `Prefer: wait`)

### AI layer core (19)
11. Provider registry module with 9-step chat priority order
12. Placeholder rejection — `YOUR_...`/empty config values never treated as keys
13. Runtime key override API (`setProviderApiKey`/`clearProviderApiKeys`) for a future Settings screen
14. Key resolution from `app.json` `extra.aiKeys` via expo-constants
15. `aiChat` fallback chain — first answering provider wins, all-fail returns null
16. OpenAI-compatible response adapter (shared by 5 providers)
17. Anthropic response adapter (text-block extraction)
18. Gemini response adapter (parts extraction, role mapping, system instruction)
19. Cohere response adapter (message content extraction)
20. Replicate response adapter (output array joining)
21. Per-request timeout via AbortController (default 20s)
22. `extractJson` + `aiChatJson` helpers for structured model replies
23. `scoreLeadWithAI` — cloud lead scoring with validated parsing
24. `parseCloudScore` — accepts number/string, normalizes 0–1 scale, clamps to 0–100
25. `draftOutreachWithAI` — cloud outreach drafting
26. `parseDraftText` — Subject/body splitting with first-line fallback
27. `localAI.ts` — heuristics extracted into a pure, exported, testable module
28. `localOutreachDraft` — on-device outreach draft generator (fallback)
29. `scoreBand`/`localLeadScore` helpers + `isValidEmail` validator

### Wiring (6)
30. `useAI.enrichLead` scores through the multi-provider layer (was pure local simulation)
31. Processed leads now record `leadScore`, `leadBand`, `scoreSummary`, `scoreSource`, `scoreProvider`
32. `AIProcessedLead` type extended with the score fields
33. `useAI.draftOutreach` exposed to screens
34. AI screen "Take Action" button wired (was a dead button with no onPress) — drafts outreach for the insight's lead, with loading state and accessibility label
35. `APP_CONFIG.ai` key-slot config + empty `extra.aiKeys` placeholders for all 10 providers in `app.json`

### Bug fixes (21)
36. `useAI.ts`: missing `useCallback` import (would crash `generateDashboardInsights`)
37. `useAI.ts`: AI helpers were unexported — existing tests couldn't import them; now exported via `localAI.ts`
38. `generateDashboardInsights` parameter typed (`any` → `DashboardStats`)
39. `enrichLead` clears stale error state before each run
40. `useNotifications`: SDK 57 `NotificationBehavior` — added required `shouldShowBanner`/`shouldShowList`
41. `useNotifications`: `useRef` given initial values (React 19 types)
42. `useNotifications`: cleanup switched from removed `removeNotificationSubscription` to `subscription.remove()`
43. `App.tsx`: WebApp tab now actually receives `deepLinkPath`/`onClearDeepLink` (deep links were silently dropped; component could not typecheck as a tab screen)
44. `DashboardStats.emailsOpened` added — Analytics conversion funnel referenced a nonexistent field
45. `LeadsScreen`: manual leads were missing required `Lead.niche` — added niche form field + industry fallback
46. `LeadsScreen`: add-lead form validation (name required, email format) — previously saved empty/garbage leads
47. `LeadsScreen`: score handler used hardcoded `'warm'` for every lead — now uses the real AI band + summary
48. `SplashScreen`: `StyleSheet.absoluteFillObject` (removed in current RN types) replaced
49. `WebAppScreen`: `StyleSheet.absoluteFillObject` ×2 replaced
50. `WebAppScreen`: WebView ref fixed via `React.ComponentRef<typeof WebView>` (react-native-webview generic class × React 19 types made every prop check fail)
51. `WebAppScreen`: `onError`/`onHttpError` handlers typed with `WebViewErrorEvent`/`WebViewHttpErrorEvent`
52. `SubscriptionScreen`: missing `TextInput` import (promo form would crash)
53. Sentiment scores clamped to ≤ 1.0 (keyword fallback could return 1.1+)
54. Role keyword matching is token-based — "Director" no longer matches the hidden substring 'cto', and the healthcare/compliance approach is reachable again
55. `FEATURE_TIERS['api-access']` fixed from `['elite']` to `['pro','elite']` — documented pricing gives Pro API access; Pro users were wrongly denied
56. AdMob test-ID runtime detection + dev-build warning in `AdBanner` + `mobile/docs/ADMOB_TODO.md`

### Test infrastructure & new tests (9)
57. Vitest added as a real devDependency; `test` and `typecheck` npm scripts added (mobile shipped tests with no runner)
58. `vitest.config.ts` — aliases native-only modules for Node
59. In-memory AsyncStorage mock for tests
60. expo-constants mock with mutable `extra` for config-key tests
61. Test setup file providing the `__DEV__` global
62. `store.test.ts`: broken import paths fixed (`../src/store/...` → `../store/...`)
63. `store.test.ts`: implicit-any parameters typed
64. New `ai-providers.test.ts` — 19 tests: registry completeness, no-hardcoded-key default state, placeholder rejection, config + runtime key resolution, priority order, fallback chain across providers, Anthropic/Gemini response shapes, `extractJson`
65. New `leadAI.test.ts` — 17 tests: score parsing/normalization/clamping, draft parsing, cloud-vs-local scoring and drafting fallback, local helpers

## Changed files (25, all inside `mobile/`)

New: `src/ai/providers.ts`, `src/ai/aiClient.ts`, `src/ai/leadAI.ts`, `src/ai/localAI.ts`, `src/__tests__/ai-providers.test.ts`, `src/__tests__/leadAI.test.ts`, `src/__tests__/asyncStorageMock.ts`, `src/__tests__/expoConstantsMock.ts`, `src/__tests__/setup.ts`, `vitest.config.ts`, `docs/ADMOB_TODO.md`
Modified: `App.tsx`, `app.json`, `package.json`, `package-lock.json`, `src/config.ts`, `src/hooks/useAI.ts`, `src/hooks/useNotifications.ts`, `src/components/AdBanner.tsx`, `src/screens/AIScreen.tsx`, `src/screens/LeadsScreen.tsx`, `src/screens/SplashScreen.tsx`, `src/screens/SubscriptionScreen.tsx`, `src/screens/WebAppScreen.tsx`, `src/store/useAIStore.ts`, `src/store/useAppStore.ts`, `src/store/useDataStore.ts`, `src/__tests__/store.test.ts`

Patch: `~/workspace/apps-build/lead-autopilot.patch` (git diff; new untracked files included via `git add -N` intent-to-add). Not pushed.
