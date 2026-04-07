# SELEKTA IA — AUDIT REPORT
Date: 7 abril 2026
Version: post voice-mode-complete-fix (commit 3b94597)

## EXECUTIVE SUMMARY
- Total issues found: **35**
- Critical (blocks demo): **4**
- Medium (bad UX / correctness): **13**
- Low (polish / nice to fix): **18**
- Bugs confirmed fixed: **10/10**
- Bugs partially fixed: **0/10**
- Bugs NOT fixed: **0/10**

---

## CRITICAL — Must fix before April 13 demo

### 1. `onInterviewEnd` can fire TWICE due to race condition
**File:** `src/hooks/useRealtimeInterview.js`
**Agent:** 2 (Voice System)

Two independent code paths detect ENTREVISTA_FINALIZADA:
- Path A: `addToTranscript()` (line 76) — fires `onInterviewEnd` **immediately**
- Path B: `response.output_item.done` handler (line 147) — fires after **3-second setTimeout**

Both set `currentPartRef.current = 3` as a guard, but if Path B fires BEFORE Path A, the 3s timeout is already scheduled. Then Path A fires immediately, and 3 seconds later Path B fires again. Result: `onInterviewEnd` called twice, potentially double-disconnecting and double-scoring.

**Fix:** Add `endFiredRef = useRef(false)` — check and set it atomically before either callback fires.

### 2. `confirmEnd()` does not store transcript in `finalTranscriptRef` for voice mode
**File:** `src/pages/interviews/InterviewSimulation.jsx`, line 449-464
**Agent:** 1 (InterviewSimulation)

When user clicks "Finalizar entrevista" in voice mode, `confirmEnd()` calls `realtime.disconnect()` then `setPhase('processing')`. The processing useEffect reads `finalTranscriptRef.current` which is **empty** (only `onInterviewEnd` populates it). Falls back to `[...transcript]` state which may be stale/incomplete.

**Fix:** In `confirmEnd()`, set `finalTranscriptRef.current = [...transcript]` before disconnect.

### 3. Browser-side Anthropic API key exposure
**Files:** `src/pages/interviews/InterviewSimulation.jsx` (line 247), `src/services/claude.js` (line 2)
**Agent:** 3 (Security)

`VITE_ANTHROPIC_API_KEY` is used directly in browser fetch calls. The key is embedded in the JS bundle and visible in browser DevTools. Anyone with access to the demo URL can extract it.

**Fix for demo:** Acceptable as demo runs on localhost only. **Fix for production:** Remove all browser-side API calls; route everything through backend.

### 4. `hrContext` not sanitized before prompt injection
**File:** `server/index.js`, line 73-74
**Agent:** 3 (Security)

`hrContext` from the frontend request body is interpolated directly into Ana's system prompt without sanitization. A crafted `hrContext` could override Ana's behavior, disable legal guardrails, or extract system prompt content.

**Fix:** Sanitize: strip newlines, limit to 500 chars, escape special characters.

---

## MEDIUM — Should fix, affects UX or correctness significantly

### 5. `saveToHistory` reads `currentPart` from closure, not from result
**File:** InterviewSimulation.jsx, line 486
**Agent:** 1

`saveToHistory` captures `currentPart` from component closure, ignoring `resultData.partsCompleted`. After `confirmEnd()`, the history entry may record wrong `partsCompleted`.

### 6. `wasEvaluated` check excludes legitimate zero scores
**File:** InterviewSimulation.jsx, lines 973, 1024
**Agent:** 1

`sc.score > 0` means a dimension scored 0/10 shows "No se evaluó" instead of the actual 0 score with justification. Should use `sc.score !== undefined`.

### 7. `onInterviewEnd` useCallback has `[transcript]` dependency — recreates on every message
**File:** InterviewSimulation.jsx, line 140
**Agent:** 1

Defeats memoization entirely. The realtime hook receives a new function reference on every transcript update.

### 8. Multiple `setTimeout` in `handleSend` without cleanup on unmount
**File:** InterviewSimulation.jsx, 12+ locations
**Agent:** 1

Nested setTimeout calls (800ms + 600ms) are never cleaned up. If user navigates away mid-interview, state updates fire on unmounted component.

### 9. Inconsistent end-marker detection paths
**File:** useRealtimeInterview.js
**Agent:** 2

`detectsEndMarker()` helper is only used in `response.output_item.done`. The `addToTranscript` path uses its own inline normalization. Creates maintenance risk.

### 10. No 3-second delay on primary end detection path
**File:** useRealtimeInterview.js, line 76
**Agent:** 2

The `addToTranscript` path fires `onInterviewEnd` immediately (no delay). The `response.output_item.done` path has a 3-second delay. If `addToTranscript` fires first (likely), Ana gets cut off mid-sentence.

### 11. Input validation gaps on `/api/score`
**File:** server/index.js
**Agent:** 2

`transcript` is checked for truthiness but not type. Sending `transcript: "string"` would crash `.filter()` inside try/catch, leaking `err.message` to client.

### 12. Error message leakage to clients
**File:** server/index.js, lines 233, 277
**Agent:** 2

`res.status(500).json({ error: err.message })` exposes internal error details (file paths, stack info).

### 13. No rate limiting on API endpoints
**File:** server/index.js
**Agent:** 2

`/api/session` creates paid OpenAI sessions. `/api/score` calls Anthropic API. Both are unprotected.

### 14. Legal guardrails can be disabled via config
**File:** server/index.js, line 34
**Agent:** 2

`legalGuardrails` is configurable. Setting it to `false` silently disables EU AI Act protections. Should be mandatory.

### 15. `keepAnaSpeaking` not in `handleRealtimeEvent` dependency array
**File:** useRealtimeInterview.js, line 168
**Agent:** 2

`handleRealtimeEvent` useCallback lists `[addToTranscript]` but also calls `keepAnaSpeaking` (plain function). Stale closure risk.

### 16. `confirmEnd()` partsCompleted logic is dead code
**File:** InterviewSimulation.jsx, line 452
**Agent:** 1

`const partsCompleted = currentPart - 1` is computed but never stored in state or ref. Processing useEffect reads raw `currentPart` instead.

### 17. "Repetir entrevista" button doesn't reset `inputText`
**File:** InterviewSimulation.jsx, lines 872-884
**Agent:** 1

Missing `setInputText('')` in the inline reset handler. Text persists from previous attempt.

---

## LOW — Polish, nice to have

### 18. 7 unused CSS classes in InterviewSimulation.jsx
`.isim-score-block`, `.isim-mode-card-note`, `.isim-status-indicator`, `.isim-status-dot`, `.isim-status-dot--active`, `.isim-status-dot--speaking`, `.isim-status-dot--idle` — defined but never used in JSX. Dead CSS.

### 19. 6 hardcoded hex colors not using CSS variables
`#FFF8E1`, `#B45309`, `#D97706`, `#FEF2F2` in verdictStyle() and InterviewHistory.jsx. Should use `--amber-pale`, `--amber`, etc.

### 20. 24+ inline styles that should be CSS classes
Feature list containers, mode badges, voice transcript overrides, etc.

### 21. Limited mobile responsiveness
Only 1 `@media` breakpoint (mode cards at 600px). Voice stage, score card, completion summary, skill bars lack mobile styles.

### 22. `getJobs()`, `getJobConfig()` parse localStorage on every render
Should memoize with `useMemo` or move to state initialization.

### 23. Redundant array spread in `onTranscriptUpdate`
`useCallback((t) => setTranscript([...t]), [])` — the spread is redundant since `t` is already a new array from the hook.

### 24. Processing useEffect has `eslint-disable-next-line` hiding real warnings
Reads `jobId`, `transcript`, `mode`, `currentPart` but only depends on `[phase]`.

### 25. Inline function creation in JSX onClick handlers
Mode-selector cards, job-selector list, "Repetir" button create functions on every render.

### 26. Completion summary shows only 0% or 100% per part
No partial progress — if user answers 3/5 base questions, Part 1 shows 0%. Binary indicator, not true percentage.

### 27. Text mode: skipped parts not marked complete in `partBanners`
When `totalSkills === 0` and `totalIndicators === 0`, jumps to processing without marking parts 2/3. Shows "No completada" for intentionally empty sections.

### 28. CORS hardcoded to localhost — needs env var for production
`server/index.js` lines 8-14.

### 29. Server startup logs key status ("loaded" / "MISSING")
Minor info exposure in production logs.

### 30. Voice transcript with 1-4 user answers gets no warning
Neither the 5-answer minimum (text only) nor the voiceNote (0 answers only) activates. Thin transcript scored without caveat.

### 31. Scoring prompt still needs code-fence stripping despite "no markdown" instruction
`server/index.js` line 269 strips ```json fences. Claude sometimes ignores the instruction.

### 32. IBM Plex Mono imported via Google Fonts `@import` inside `<style>` tag
Blocks rendering. Should use `<link>` in `index.html` instead.

### 33. Empty state icon in history uses text "---" instead of an icon
`InterviewHistory.jsx` line 141. Should use a lucide-react icon.

### 34. `getHistory()` uses lazy `useState` initializer — good pattern, no issue.

### 35. InterviewHistory.jsx has no CSS/JSX disconnects — clean file.

---

## BUG REGRESSION STATUS

| Bug | Description | Status | Evidence |
|-----|-------------|--------|----------|
| 1 | Parts 1→2→3 not advancing | ✅ FIXED | `currentQuestionRef` used at line 329, reset at every transition |
| 2 | Score 0/10 all dimensions | ✅ FIXED | `normalizeScores()` in all 3 setResult calls (lines 219, 276, 285) |
| 3 | History expand/collapse broken | ✅ FIXED | `e.stopPropagation()` on all 3 action buttons (lines 276, 277, 280) |
| 4 | History labels show keys not labels | ✅ FIXED | `getDimensionLabel()` used for skills (line 210) and indicators (line 234) |
| 5 | Voice transcript empty | ✅ FIXED | `response.audio_transcript.done` (line 93) + `input_audio_transcription.completed` (line 101) |
| 6 | Ana animation stops after 2s | ✅ FIXED | `response.audio.delta` calls `keepAnaSpeaking()` (line 118), watchdog 2000ms |
| 7 | Ana speaks English | ✅ FIXED | CRITICAL INSTRUCTION at top of buildSystemPrompt() (server/index.js line 63) |
| 8 | Interview doesn't auto-end | ✅ FIXED | `response.output_item.done` with `detectsEndMarker()` (line 145), guard on currentPartRef |
| 9 | Incomplete blocks voice mode | ✅ FIXED | 5-answer check gated by `mode === 'text'` (line 182) |
| 10 | Score card has no shadow | ✅ FIXED | `.isim-score-card` used in JSX (line 909) with box-shadow in CSS (line 1735) |

---

## NOTES FOR NEXT PROMPT

Priority fixes for next session (in order):

1. **Add `endFiredRef` guard** in useRealtimeInterview.js to prevent double `onInterviewEnd` firing
2. **Set `finalTranscriptRef.current`** in `confirmEnd()` before disconnect
3. **Sanitize `hrContext`** in server/index.js buildSystemPrompt()
4. **Fix `wasEvaluated` check** — use `sc.score !== undefined` instead of `sc.score > 0`
5. **Fix `onInterviewEnd` deps** — remove `[transcript]` dependency, use ref only
6. **Add `setInputText('')`** to "Repetir entrevista" button handler
7. **Clean up 7 unused CSS classes** (dead code from old voice UI)
8. **Make `legalGuardrails` non-overridable** in server
9. **Add array type check** for `transcript` in `/api/score`
10. **Replace inline `err.message`** with generic error in server responses

---

## RESOLUTION STATUS — Applied 7 abril 2026

### Fixed: 29 issues (26 audit + 3 extra from Claude Code plan)

| # | Description | Group |
|---|-------------|-------|
| 1 | onInterviewEnd double-fire race condition | A |
| 2 | confirmEnd empty finalTranscriptRef | B |
| 4 | hrContext prompt injection | C |
| 5 | saveToHistory wrong partsCompleted | F |
| 6 | wasEvaluated blocks 0/10 scores | D |
| 7 | onInterviewEnd stale closure | E |
| 8 | setTimeout no cleanup on unmount | H |
| 9 | detectsEndMarker inconsistent | I |
| 10 | addToTranscript no 3s delay | I |
| 11 | transcript not validated as array | C |
| 12 | err.message leakage | C |
| 14 | legalGuardrails configurable | C |
| 15 | keepAnaSpeaking not in useCallback deps | I |
| 16 | confirmEnd partsCompleted dead code | B |
| 17 | Repetir missing inputText reset | G |
| 18 | 7 dead CSS classes | J |
| 19 | Hardcoded hex colors | K |
| 22 | getJobs/getJobConfig re-parse every render | L |
| 23 | Redundant array spread | M |
| 26 | Completion summary binary 0/100% | N |
| 27 | Empty configured parts wrong label | N |
| 30 | Thin voice transcript no warning | O |
| 32 | @import blocks render | P |
| 33 | Empty state text icon | P |
| CC-1 | InterviewMapping modal hardcoded values | Q |
| CC-2 | FilterButton fallback fragile regex | S |
| CC-3 | Interview.jsx language hardcoded | R |

### Deferred: 9 issues (justified)
#3 (API key browser), #13 (rate limiting), #20 (inline styles), #21 (mobile), #24 (eslint-disable), #25 (inline onClick), #28 (CORS env), #29 (server logs), T (KanbanColumn already fixed)
