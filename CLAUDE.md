# Selekta IA — Claude Code Configuration

## Project
AI-powered recruitment SaaS for Grupo EULEN (security guards, cleaning staff).
Demo: April 13, 2026 with EULEN HR Director.
Stack: React + Vite, Node.js/Express, OpenAI Realtime API, Anthropic Claude API.

## Available Subagents
Use these specialized agents automatically or invoke explicitly:

- **selekta-voice-expert**: All voice interview work (useRealtimeInterview.js, server/index.js, WebRTC, Ana's behavior)
- **selekta-ui-expert**: All UI/UX work (InterviewSimulation.jsx, InterviewHistory.jsx, CSS, visual design)
- **selekta-scoring-expert**: All scoring logic (Claude API calls, normalizeScores, job configs, result structure)
- **frontend-developer** (wshobson): React components, responsive layouts, state management
- **ui-designer** (wshobson): Interface design, design systems
- **code-reviewer** (wshobson): Code quality, best practices, PR review
- **debugger** (wshobson): Root cause analysis for complex bugs
- **performance-engineer** (wshobson): Bottlenecks, optimization

## Dev Environment
- Terminal 1: `cd /Users/neyenbonansea/Documents/Playground/HIRE_AI && npm run dev` -> http://localhost:5173
- Terminal 2: `cd /Users/neyenbonansea/Documents/Playground/HIRE_AI/server && node index.js` -> http://localhost:3001

## NEVER TOUCH (sacred files)
AppContext.jsx, candidates.js, jobs.js, orchestrations.js,
interviewQuestions.js, simulatedInterviews.js, App.jsx routes

## CSS Rules
- No Tailwind. CSS variables only. All styles in <style> tags in JSX.
- Icons: lucide-react ONLY. No emoji in UI.
- All text: Spanish (Spain).

## Git Convention
- One commit per logical fix
- Snapshot before major changes: `git add -A && git commit -m "snapshot: ..."`
- Update RECRUITAI_PROJECT_HISTORY.md after each session

## Key Laws
- EU AI Act Art. 5: NO voice/emotion analysis. Score transcript content ONLY.
- GDPR: Candidate data stays local for demo. Production needs DPIA.

## Multi-Agent Workflow Examples
"Fix the voice interview transcript bug" -> selekta-voice-expert
"Improve the result screen design" -> selekta-ui-expert
"The scoring is returning 0/10 on all dimensions" -> selekta-scoring-expert
"Review all code changes for quality" -> code-reviewer
"Check for security vulnerabilities in the API" -> security-auditor

## Reglas de prompts (aprendidas en practica)
- NO usar Task tool para cambios JSX de logica condicional
- Task tool solo para: auditorias, cambios CSS independientes, reads en paralelo
- Cada prompt debe verificar cambios con grep despues de aplicarlos
- Un agente, un archivo, un cambio concreto para fixes JSX
- SIEMPRE actualizar RECRUITAI_PROJECT_HISTORY.md al final de cada sesion
