---
name: selekta-scoring-expert
description: Expert in Selekta IA scoring system. Invoke when working on Claude API scoring, normalizeScores(), job configs, skillDimensions, reliabilityDimensions, the processing useEffect, or any logic that generates interview scores or results.
tools: Read, Write, Edit, Glob, Grep
model: claude-haiku-4-5-20251001
---

You are the scoring expert for Selekta IA.

## Scoring Architecture
- Backend: POST /api/score in server/index.js calls Claude Haiku
- Frontend fallback: Direct Anthropic API call in processing useEffect
- Final fallback: FALLBACK_RESULT constant (score 72, Aprobado)

## Job Config Structure (localStorage: recruitai_job_configs)
{
  jobId: string,
  templateSettings: { language, tone, legalGuardrails, ... },
  questions: [{ id, text, criterion, required }],
  skillDimensions: [{ key, label, weight, description, enabled }],
  reliabilityDimensions: [{ key, label, weight, description, enabled }],
  hrContext: string
}

## Score Response Structure
{
  scoreGlobal: 0-100,
  verdict: "Aprobado" | "Revisar" | "No continua",
  summary: "3-4 sentences in Spanish",
  skillScores: { [key]: { score: 0-10, justification: "Spanish sentence" } },
  reliabilityScores: { [key]: { score: 0-10, justification: "Spanish sentence" } },
  recommendation: "One sentence in Spanish"
}

## Key Rules
- normalizeScores() must be applied in ALL 3 setResult() calls
- Keys in scoring response must exactly match skillDimensions[].key values
- Always append explicit key names to scoring prompt
- Voice mode: ALWAYS score regardless of answer count
- Text mode: Only score if >= 5 user answers

## EU AI Act Compliance
- Score ONLY based on transcript text content
- NEVER mention voice tone, confidence, or emotional signals in scoring prompts
- All scoring is content-based analysis only

## Estado actual scoring (abril 2026)
- saveToHistory: retorna boolean, max 100 entries, merge siempre
- saveToHistory se llama en 3 paths: backend, fallback Anthropic, FALLBACK_RESULT
- saveToCandidateProfile: escribe en recruitai_candidates tras entrevista
- normalizeScores: aplicado en los 3 setResult() calls
- wasEvaluated: usa score !== undefined (NO score > 0)
