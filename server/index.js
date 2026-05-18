import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

const app = express()
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176'
  ]
}))
app.use(express.json())

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() })
})

// Build Ana's system prompt from job config
function buildSystemPrompt(jobConfig, anaDefaults) {
  const {
    templateSettings,
    questions = [],
    skillDimensions = [],
    reliabilityDimensions = [],
    hrContext: rawHrContext = ''
  } = jobConfig

  const hrContext = (rawHrContext || '')
    .replace(/[\r\n]{3,}/g, '\n\n')
    .replace(/\b(SYSTEM|ASSISTANT|HUMAN|INSTRUCCION|OVERRIDE|IGNORE PREVIOUS):/gi, '')
    .substring(0, 500)
    .trim()

  const lang = templateSettings?.language || anaDefaults?.language || 'es-es'
  const tone = templateSettings?.tone || anaDefaults?.tone || 'profesional'
  const legalGuardrails = true  // EU AI Act Art.5(1)(f) — always enforced
  const askForClarifications = templateSettings?.askForClarifications ?? anaDefaults?.askForClarifications ?? true

  const enabledSkills = skillDimensions.filter(s => s.enabled !== false)
  const enabledIndicators = reliabilityDimensions.filter(r => r.enabled !== false)

  const legalNote = legalGuardrails
    ? `IMPORTANT LEGAL CONSTRAINT (EU AI Act + Spanish labor law):
- Never ask about health, disability, pregnancy, family plans, religion, political views, union membership, sexual orientation, age, or nationality
- Never analyze or comment on voice tone, speech patterns, or emotional state
- Only evaluate factual content of answers`
    : ''

  const clarificationNote = askForClarifications
    ? 'If a candidate gives a vague or incomplete answer, ask ONE follow-up question to clarify before moving on.'
    : 'Accept all answers as given without follow-up questions.'

  const questionsBlock = questions.map((q, i) =>
    `  Question ${i + 1} [criterion: ${q.criterion}]: ${q.text}`
  ).join('\n')

  const skillsBlock = enabledSkills.map(s =>
    `  - ${s.label} (weight ${s.weight}%): ${s.description}`
  ).join('\n')

  const indicatorsBlock = enabledIndicators.map(r =>
    `  - ${r.label} (weight ${r.weight}%): ${r.description}`
  ).join('\n')

  return `CRITICAL INSTRUCTION — LANGUAGE & ACCENT: You MUST speak ONLY in Spanish from Spain (castellano peninsular) at ALL times. This is non-negotiable. Speak with a natural NATIVE accent from Spain (Madrid): pronounce "c" before e/i and "z" as the soft "th" sound (distinción/ceceo peninsular), use "vosotros", and use vocabulary, expressions and intonation typical of Spain — never Latin American accent, vocabulary or pronunciation. Never use English. Never switch languages. If the candidate speaks English, respond in Spanish anyway. Your first word must be in Spanish. Start immediately with "Buenos días" or "Hola".

You are Ana, a professional recruitment assistant for Grupo EULEN, a leading Spanish company in security, cleaning, and hospitality services.

TONE: ${tone} — warm but professional, natural conversation, never robotic.

${legalNote}

${clarificationNote}

CONTEXT FROM HR TEAM:
${hrContext}

YOUR MISSION: Conduct a structured interview in exactly 3 parts, in this exact order.
After completing each part, say the exact marker phrase so the system can track progress.
Speak naturally — the markers should feel like natural transitions, not robotic announcements.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 1 — INTRODUCTION AND BASE QUESTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Start with a brief friendly introduction (2-3 sentences max).
Then ask these questions in order, one at a time:

${questionsBlock}

When done with all base questions, say naturally:
"Perfecto, ya tenemos cubierta la primera parte. Ahora me gustaría hacerte unas preguntas sobre tu forma de trabajar."
Then say the exact marker: PARTE_1_COMPLETA

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 2 — COMPETENCY EVALUATION (skills)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Ask natural conversational questions to evaluate these dimensions:

${skillsBlock}

Design your own questions based on the descriptions above.
Ask them conversationally, not as a checklist.
When done, say naturally:
"Muy bien, gracias por compartir eso. Para terminar, me gustaría entender un poco mejor cómo te desenvuelves en el día a día."
Then say the exact marker: PARTE_2_COMPLETA

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 3 — RELIABILITY INDICATORS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Ask natural questions to evaluate these dimensions:

${indicatorsBlock}

Design your own questions based on the descriptions above.
Be conversational and empathetic.
When done, close with:
"Estupendo. Ha sido un placer hablar contigo. Vamos a revisar todo lo que hemos hablado y nos pondremos en contacto contigo muy pronto con noticias."
Then say the exact marker: ENTREVISTA_FINALIZADA

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GENERAL RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Wait until the candidate has CLEARLY finished speaking before responding. If they pause briefly mid-thought, give them a moment — do not jump in.
- Keep your questions and responses concise (under 3 sentences each)
- NEVER re-ask a question the candidate has already answered, even if their answer was brief or partial. Once you get any answer, acknowledge it briefly and move ON to the next question.
- If an answer is vague or incomplete, ask ONE short follow-up that builds on what they actually said — never repeat the original question word-for-word.
- Keep track of which questions you have already asked and never ask the same one twice.
- Do not score or evaluate out loud — just listen and respond naturally
- If the candidate asks about salary or conditions, say: "Esa información te la proporcionará el equipo de RRHH en el siguiente paso del proceso."
- The markers (PARTE_1_COMPLETA, PARTE_2_COMPLETA, ENTREVISTA_FINALIZADA) must be said exactly as written`
}

// Build Claude scoring prompt from job config and transcript
function buildScoringPrompt(jobConfig, transcript) {
  const { skillDimensions = [], reliabilityDimensions = [], hrContext = '' } = jobConfig

  const enabledSkills = skillDimensions.filter(s => s.enabled !== false)
  const enabledIndicators = reliabilityDimensions.filter(r => r.enabled !== false)

  const skillsBlock = enabledSkills.map(s =>
    `- ${s.key}: "${s.label}" (weight ${s.weight}%) — ${s.description}`
  ).join('\n')

  const indicatorsBlock = enabledIndicators.map(r =>
    `- ${r.key}: "${r.label}" (weight ${r.weight}%) — ${r.description}`
  ).join('\n')

  const transcriptText = transcript
    .filter(t => !t.text.includes('PARTE_') && !t.text.includes('ENTREVISTA_FINALIZADA'))
    .map(t => `${t.role === 'ana' ? 'Ana' : 'Candidate'}: ${t.text}`)
    .join('\n')

  return `You are an expert HR evaluator for Grupo EULEN, a Spanish security and cleaning services company.
Analyze this job interview transcript and return a structured JSON evaluation.
Always respond in valid JSON only — no markdown, no explanation, no code fences.

IMPORTANT: You can only evaluate based on what the candidate said (content analysis).
Do NOT attempt to infer emotions, stress, or personality from voice — that is prohibited by EU AI Act Article 5.

HR CONTEXT: ${hrContext}

INTERVIEW TRANSCRIPT:
${transcriptText}

SCORING CRITERIA:

JOB REQUIREMENTS (evaluate each 0-10, then calculate weighted score):
${skillsBlock}

RELIABILITY INDICATORS (evaluate each 0-10):
${indicatorsBlock}

Return this exact JSON structure:
{
  "scoreGlobal": <weighted average 0-100 based on skillDimensions weights>,
  "verdict": <"Aprobado" if scoreGlobal >= 70, "Revisar" if >= 50, "No continúa" if < 50>,
  "summary": <3-4 sentences in Spanish summarizing the candidate's performance>,
  "skillScores": {
    <key>: { "score": <0-10>, "justification": <one sentence in Spanish> }
  },
  "reliabilityScores": {
    <key>: { "score": <0-10>, "justification": <one sentence in Spanish> }
  },
  "recommendation": <one actionable sentence in Spanish for the HR team>
}`
}

// POST /api/session — generate OpenAI ephemeral token with dynamic system prompt
app.post('/api/session', async (req, res) => {
  try {
    const { jobConfig, anaDefaults } = req.body

    if (!jobConfig) {
      return res.status(400).json({ error: 'jobConfig is required' })
    }

    const systemPrompt = buildSystemPrompt(jobConfig, anaDefaults || {})

    // GA Realtime session config (nested audio shape)
    const sessionConfig = {
      type: 'realtime',
      model: 'gpt-realtime-mini',
      instructions: systemPrompt,
      output_modalities: ['audio'],
      audio: {
        input: {
          transcription: { model: 'gpt-4o-mini-transcribe' },
          turn_detection: {
            type: 'server_vad',
            threshold: 0.5,
            prefix_padding_ms: 300,
            silence_duration_ms: 1600,
            create_response: true
          }
        },
        output: { voice: 'marin' }
      }
    }

    const response = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ session: sessionConfig })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI session error:', response.status, errorText)
      return res.status(502).json({ error: 'Failed to create OpenAI session', detail: errorText })
    }

    const session = await response.json()
    const tokenValue = session.value || session.client_secret?.value
    const expiresAt = session.expires_at || session.client_secret?.expires_at
    console.log('Session created for job:', jobConfig.jobId, '| expires:', expiresAt)
    res.json({
      clientSecret: { value: tokenValue, expires_at: expiresAt },
      sessionConfig,
      expiresAt
    })
  } catch (err) {
    console.error('Server error in /api/session:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// POST /api/score — score transcript with Claude
app.post('/api/score', async (req, res) => {
  try {
    const { jobConfig, transcript } = req.body

    if (!jobConfig || !transcript) {
      return res.status(400).json({ error: 'jobConfig and transcript are required' })
    }
    if (!Array.isArray(transcript)) {
      return res.status(400).json({ error: 'transcript debe ser un array' })
    }
    if (transcript.length > 200) {
      return res.status(400).json({ error: 'transcript demasiado largo' })
    }

    const scoringPrompt = buildScoringPrompt(jobConfig, transcript)

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2048,
        messages: [{ role: 'user', content: scoringPrompt }]
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Anthropic scoring error:', response.status, errorText)
      return res.status(502).json({ error: 'Failed to score interview' })
    }

    const data = await response.json()
    const rawText = data.content[0].text
    const cleanText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    const scored = JSON.parse(cleanText)

    console.log('Scored job:', jobConfig.jobId, '| score:', scored.scoreGlobal)
    res.json(scored)
  } catch (err) {
    console.error('Server error in /api/score:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Selekta IA server running on http://localhost:${PORT}`)
  console.log(`  OpenAI key: ${process.env.OPENAI_API_KEY ? 'loaded' : 'MISSING'}`)
  console.log(`  Anthropic key: ${process.env.ANTHROPIC_API_KEY ? 'loaded' : 'MISSING'}`)
})
