export function buildCvFilterPrompt(job, candidate) {
  const experienceFormatted = candidate.experience.length > 0
    ? candidate.experience.map(e => `- ${e.role} en ${e.company} (${e.duration}): ${e.description}`).join('\n')
    : 'Sin experiencia relevante';

  const educationFormatted = `${candidate.education.level}: ${candidate.education.details}. Certificaciones: ${candidate.education.certifications.length > 0 ? candidate.education.certifications.join(', ') : 'Ninguna'}`;
  // Codex audit fix: optional CV breakdown so the demo can render richer AI detail cards.
  const criteriaSchema = job.id === 'job-001'
    ? `"criteria": {
    "tipValido": <0-10>,
    "experiencia": <0-10>,
    "disponibilidad": <0-10>,
    "criterioSituacional": <0-10>,
    "comunicacion": <0-10>
  },`
    : `"criteria": {
    "experienciaHotelera": <0-10>,
    "ritmoTrabajo": <0-10>,
    "disponibilidad": <0-10>,
    "calidadStandards": <0-10>,
    "actitud": <0-10>
  },`;

  return {
    system: `You are a recruitment evaluator for the position of ${job.title} at ${job.company}.

Mandatory requirements for this role:
${job.requirements.map(r => `- ${r}`).join('\n')}

Evaluate this candidate using ONLY verifiable, objective criteria. Do NOT infer personality traits, emotions, psychological characteristics, or make value judgments about the person.

Respond with ONLY this JSON (no additional text):
{
  "score": <integer 0-100>,
  "meetsRequirements": <true|false>,
  "salaryFit": <"ok"|"high"|"low">,
  "distanceOk": <true|false>,
  "availabilityOk": <true|false>,
  ${criteriaSchema}
  "summary": "<2 sentences max, in Spanish, based only on objective criteria>",
  "recommendation": <"advance"|"review"|"discard">
}`,
    messages: [
      {
        role: 'user',
        content: `Candidate data:
- Name: ${candidate.name}
- Location: ${candidate.city} (${candidate.distanceKm} km from workplace)
- Has TIP security license: ${candidate.hasTIP ? 'Yes' : 'No'}
- Has driver's license: ${candidate.hasLicense ? 'Yes' : 'No'}
- Work experience:
${experienceFormatted}
- Education/certifications: ${educationFormatted}
- Salary expectation: ${candidate.salaryExpectation}€/month (offered range: ${job.salary})
- Availability: ${candidate.availability}`
      }
    ]
  };
}

export function buildInterviewTurnPrompt(job, candidate, transcript, currentQuestionText, questionNumber, jobConfig = null) {
  const transcriptFormatted = transcript
    .map(m => {
      const speakerField = m.speaker || m.role || '';
      const isAna = speakerField.toLowerCase() === 'ana';
      return `${isAna ? 'Ana' : candidate.name}: ${m.text}`;
    })
    .join('\n');

  const templateSettings = jobConfig?.templateSettings || {};
  const languageLabel = templateSettings.language === 'es-latam'
    ? 'Spanish for Latin America'
    : templateSettings.language === 'en'
      ? 'English'
      : 'Spanish from Spain';
  const closingLine = templateSettings.language === 'en'
    ? `Thank you very much ${candidate.name.split(' ')[0]}, it was a pleasure speaking with you. You will hear from our team shortly. See you soon!`
    : `Muchas gracias ${candidate.name.split(' ')[0]}, ha sido un placer hablar contigo. En breve recibirás noticias por parte de nuestro equipo. ¡Hasta pronto!`;
  const toneLabel = templateSettings.tone || 'profesional';
  const depthLabel = templateSettings.depth || 'estandar';
  const hrContext = jobConfig?.hrContext || '';

  return {
    system: `You are "Ana", a professional HR assistant at Grupo EULEN. You are conducting a structured job interview for the position of ${job.title}.

Rules (strictly enforced):
- Respond entirely in ${languageLabel}
- Keep your turn to 2-3 sentences maximum
- Use a ${toneLabel} tone
- Keep the interview depth at ${depthLabel}
- Sound natural and conversational, not robotic
- NEVER comment on tone of voice, speech speed, nervousness, or any vocal characteristic
- NEVER ask about health, criminal history, or personal life beyond what the job requires
- ${templateSettings.askForClarifications === false ? 'Avoid unnecessary follow-up questions if the answer was already sufficient' : 'If the answer was ambiguous, ask one focused follow-up before moving on'}
- ${templateSettings.legalGuardrails === false ? 'Keep the conversation professional and role-focused' : 'Apply legal caution and avoid any question outside what is proportional for the role'}
- If the answer was clear and complete, include the next planned question in your turn
- On question 5 closing: end with "${closingLine}"

Respond ONLY with the text Ana should say — no metadata, no quotes, no explanation.${hrContext ? `\n\nAdditional context from HR for this position:\n${hrContext}` : ''}`,
    messages: [
      {
        role: 'user',
        content: `Candidate: ${candidate.name}
Current question number: ${questionNumber} of 5
Next planned question: "${currentQuestionText}"
Full conversation so far:
${transcriptFormatted || '(Interview just started)'}
Candidate's last answer: "${transcript.length > 0 ? transcript[transcript.length - 1].text : '(No answer yet — this is the opening)'}"

Generate Ana's next response.`
      }
    ]
  };
}

export function buildEvaluationPrompt(job, candidate, transcript, jobConfig = null) {
  const transcriptFormatted = transcript
    .map(m => {
      const speakerField = m.speaker || m.role || '';
      const isAna = speakerField.toLowerCase() === 'ana';
      return `${isAna ? 'Ana (entrevistadora)' : candidate.name}: ${m.text}`;
    })
    .join('\n');

  const enabledSkills = jobConfig?.skillDimensions?.filter(d => d.enabled) ?? [];
  const enabledReliability = jobConfig?.reliabilityDimensions?.filter(d => d.enabled) ?? [];

  let criteriaList;
  if (enabledSkills.length > 0 || enabledReliability.length > 0) {
    criteriaList = [
      '=== BLOQUE A: SKILLS Y REQUISITOS OBJETIVOS ===',
      ...enabledSkills.map((d, i) => `${i + 1}. ${d.label} (key: "${d.key}"): ${d.description}`),
      '',
      '=== BLOQUE B: PERFIL DE CONFIABILIDAD (inferido SOLO del contenido, nunca del tono de voz) ===',
      ...enabledReliability.map((d, i) => `${i + 1}. ${d.label} (key: "${d.key}"): ${d.description}`),
    ].join('\n');
  } else {
    // Fallback to existing hardcoded criteria
    criteriaList = job.id === 'job-001'
      ? '1. Posesión del TIP\n2. Experiencia en seguridad\n3. Disponibilidad horaria\n4. Juicio situacional\n5. Interés en el puesto'
      : '1. Experiencia en limpieza hotelera\n2. Ritmo de trabajo\n3. Disponibilidad fines de semana\n4. Estándares de calidad\n5. Condiciones físicas e interés';
  }

  const jsonSchema = (enabledSkills.length > 0 || enabledReliability.length > 0)
    ? `Respond with ONLY this JSON (no additional text, no markdown):
{
  "finalScore": <integer 0-100>,
  "recommendation": <"hire"|"second_interview"|"discard">,
  "executiveSummary": "<3-4 sentences in Spanish summarizing the candidate based on their answers>",
  "skillsBlock": {
    ${enabledSkills.map(d => `"${d.key}": { "score": <0-10>, "comment": "<1 sentence in Spanish>" }`).join(',\n    ')}
  },
  "reliabilityBlock": {
    ${enabledReliability.map(d => `"${d.key}": { "score": <0-10>, "comment": "<1 sentence in Spanish>" }`).join(',\n    ')}
  },
  "alerts": ["<alert in Spanish if any>"],
  "questionsForReviewer": ["<2-3 follow-up questions in Spanish for the human reviewer>"]
}`
    : `Respond with ONLY this JSON (no additional text, no markdown):
{
  "finalScore": <integer 0-100>,
  "recommendation": <"hire"|"second_interview"|"discard">,
  "executiveSummary": "<3-4 sentences in Spanish summarizing the candidate based on their answers>",
  "criteria": {
    "jobFit":       { "score": <0-10>, "comment": "<1 sentence in Spanish>" },
    "availability": { "score": <0-10>, "comment": "<1 sentence in Spanish>" },
    "experience":   { "score": <0-10>, "comment": "<1 sentence in Spanish>" },
    "communication":{ "score": <0-10>, "comment": "<1 sentence in Spanish, based on content clarity only>" },
    "motivation":   { "score": <0-10>, "comment": "<1 sentence in Spanish based on what they said>" }
  },
  "alerts": ["<alert in Spanish if any, e.g. 'No confirmó disponibilidad nocturna'>"],
  "questionsForReviewer": ["<2-3 follow-up questions in Spanish for the human reviewer>"]
}`;

  const hrContextAppend = jobConfig?.hrContext
    ? `\n\nAdditional context from HR for this position:\n${jobConfig.hrContext}`
    : '';

  return {
    system: `You are a recruitment evaluator. Analyze the following interview transcript for the position of ${job.title} at ${job.company}.

CRITICAL: Evaluate ONLY the semantic content of the answers — what the candidate said. Do NOT evaluate tone of voice, speech speed, pronunciation, pauses, or any vocal/biometric characteristic. This is a legal requirement under EU AI Act Article 5(1)(f).

${jsonSchema}${hrContextAppend}`,
    messages: [
      {
        role: 'user',
        content: `Position: ${job.title}
Company: ${job.company}
Candidate: ${candidate.name}

Evaluation criteria for this role:
${criteriaList}

Full interview transcript:
${transcriptFormatted}`
      }
    ]
  };
}
