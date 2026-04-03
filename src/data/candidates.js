// Helper for relative dates — keeps demo data always fresh
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

// ============================================================================
// job-001: Vigilante de Seguridad TIP — 12 candidates across all stages
// ============================================================================

const securityCandidates = [
  // ── STAGE: nuevo (3) ──────────────────────────────────────────────────────
  {
    id: 'c-010', jobId: 'job-001',
    name: 'Kwame Asante Boateng', age: 29, city: 'Badalona', distanceKm: 9,
    phone: '+34 634 871 234', email: 'k.asante@gmail.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1500, availability: 'inmediata',
    experience: [
      { company: 'G4S Security', role: 'Vigilante de Seguridad', duration: '2 años (2022–2024)', description: 'Control de accesos en polígono industrial. Rondas nocturnas.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2026)', 'Carnet de conducir B'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'c-011', jobId: 'job-001',
    name: 'Dolores Torres Vega', age: 47, city: 'Santa Coloma de Gramenet', distanceKm: 14,
    phone: '+34 612 003 456', email: 'dolores.torres@hotmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1400, availability: '1 mes',
    experience: [
      { company: 'Vigilancia Baix Llobregat', role: 'Auxiliar de control', duration: '6 meses (2023)', description: 'Apoyo a vigilantes en acceso de vehículos.' }
    ],
    education: { level: 'ESO', certifications: ['Curso de vigilancia privada (sin habilitación)'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'c-012', jobId: 'job-001',
    name: 'Mihai Dumitru Constantin', age: 34, city: 'Cornellà de Llobregat', distanceKm: 18,
    phone: '+34 655 221 879', email: 'mihai.dumitru@yahoo.es',
    hasTIP: true, hasLicense: true, salaryExpectation: 1650, availability: '15 días',
    experience: [
      { company: 'Securitas Direct', role: 'Vigilante', duration: '4 años (2020–2024)', description: 'Vigilancia en centro logístico Amazon Castellbisbal.' },
      { company: 'Ejército de Rumanía', role: 'Soldado de infantería', duration: '2 años (2018–2020)', description: 'Formación militar y control de perímetros.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2027)', 'Carnet B', 'Primeros auxilios'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // ── STAGE: filtradoIA (3) ─────────────────────────────────────────────────
  {
    id: 'c-007', jobId: 'job-001',
    name: 'Amina Benali Fassi', age: 32, city: "L'Hospitalet de Llobregat", distanceKm: 8,
    phone: '+34 623 445 678', email: 'amina.benali@gmail.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1450, availability: 'inmediata',
    experience: [
      { company: 'Ilunion Seguridad', role: 'Vigilante de Seguridad', duration: '3 años (2021–2024)', description: 'Control de accesos en hospital universitari de Bellvitge. Gestión de incidencias.' },
      { company: 'Prosegur', role: 'Vigilante', duration: '1 año (2020–2021)', description: 'Vigilancia en sucursal bancaria.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2028)', 'Carnet de conducir B', 'Primeros auxilios certificado Cruz Roja'] },
    stage: 'filtradoIA',
    aiScore: 88,
    aiSummary: 'Candidata muy sólida. Cumple todos los requisitos obligatorios con TIP vigente hasta 2028. Experiencia directamente relevante en entornos de alta afluencia. Disponibilidad inmediata y pretensión salarial dentro del rango.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 9, disponibilidad: 10, criterioSituacional: null, comunicacion: null },
    aiRecommendation: 'advance',
    aiMeetsRequirements: true, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: true,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'c-008', jobId: 'job-001',
    name: 'Eva Ruiz Sánchez', age: 44, city: 'Sabadell', distanceKm: 24,
    phone: '+34 698 334 112', email: 'eva.ruiz.s@outlook.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1550, availability: '15 días',
    experience: [
      { company: 'Securitas España', role: 'Vigilante Senior', duration: '8 años (2016–2024)', description: 'Responsable de turno en CC La Maquinista. Supervisión de equipo de 4 vigilantes.' }
    ],
    education: { level: 'FP Grado Medio — Seguridad', certifications: ['TIP Seguridad Privada (vigente hasta 2026)', 'Carnet B', 'Defensa personal básica'] },
    stage: 'filtradoIA',
    aiScore: 74,
    aiSummary: 'Candidata con amplia experiencia y perfil senior. Penaliza la distancia (24km) y el plazo de incorporación de 15 días. Pretensión salarial en el límite superior del rango.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 10, disponibilidad: 7, criterioSituacional: null, comunicacion: null },
    aiRecommendation: 'review',
    aiMeetsRequirements: true, aiAvailabilityOk: false, aiSalaryFit: 'ok', aiDistanceOk: false,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'c-009', jobId: 'job-001',
    name: 'Mohamed Khalil Amrani', age: 35, city: 'Terrassa', distanceKm: 28,
    phone: '+34 611 782 345', email: 'm.khalil.amrani@gmail.com',
    hasTIP: true, hasLicense: false, salaryExpectation: 1400, availability: 'inmediata',
    experience: [
      { company: 'Control y Seguridad SA', role: 'Vigilante', duration: '2 años (2022–2024)', description: 'Vigilancia en polígono industrial. Rondas perimetrales.' }
    ],
    education: { level: 'ESO', certifications: ['TIP Seguridad Privada (vigente hasta 2025)', 'Sin carnet de conducir'] },
    stage: 'filtradoIA',
    aiScore: 52,
    aiSummary: 'Candidato con TIP en vigor pero que vence en menos de un año. No dispone de carnet de conducir, requisito del puesto. Distancia elevada (28km).',
    aiScoreBreakdown: { tipValido: 6, experiencia: 7, disponibilidad: 9, criterioSituacional: null, comunicacion: null },
    aiRecommendation: 'discard',
    aiMeetsRequirements: false, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: false,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // ── STAGE: entrevistado (4) ───────────────────────────────────────────────

  // Good — hire recommendation, pending human review
  {
    id: 'c-006', jobId: 'job-001',
    name: 'Sandra García López', age: 29, city: "Sant Adrià de Besòs", distanceKm: 6,
    phone: '+34 645 112 987', email: 'sandra.garcia.l@gmail.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1450, availability: 'inmediata',
    experience: [
      { company: 'Prosegur', role: 'Vigilante de Seguridad', duration: '2 años (2022–2024)', description: 'Control de accesos en CC Diagonal Mar. Gestión de incidentes con clientes.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2027)', 'Carnet B', 'Inglés básico A2'] },
    stage: 'entrevistado',
    aiScore: 85,
    aiSummary: 'Candidata excelente. TIP vigente, distancia mínima (6km), experiencia directamente relevante en centro comercial similar.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 9, disponibilidad: 10, criterioSituacional: null, comunicacion: null },
    interviewCompletedAt: daysAgo(0),
    interviewDurationMinutes: 9,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Buenos días Sandra, soy Ana de Grupo EULEN. ¿Tienes el TIP de Seguridad Privada en vigor?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Sí, vigente hasta 2027. Lo tengo al día.', timestamp: '00:12' },
      { speaker: 'ANA', text: 'Perfecto. ¿Cuéntame tu experiencia más reciente en seguridad?', timestamp: '00:20' },
      { speaker: 'CANDIDATO', text: 'Dos años en Prosegur, en el Diagonal Mar. Control de accesos, coordinación con sala de control y gestión directa de incidentes con clientes conflictivos. Un entorno muy parecido a Glòries.', timestamp: '00:28' },
      { speaker: 'ANA', text: 'Muy bien. ¿Tienes disponibilidad para turnos rotativos incluyendo noches?', timestamp: '01:05' },
      { speaker: 'CANDIDATO', text: 'Sí, total. Ya hacía rotativos en Prosegur y no me supone ningún problema.', timestamp: '01:14' },
      { speaker: 'ANA', text: 'Imagina que ves a alguien sospechoso en el centro comercial. ¿Cómo actuarías?', timestamp: '01:25' },
      { speaker: 'CANDIDATO', text: 'Lo primero sería observar discretamente y avisar a mi compañero por radio. Luego me acercaría con calma preguntando si necesita ayuda. Si la situación escala, contacto con el supervisor y, si hay peligro real, al 112.', timestamp: '01:35' },
      { speaker: 'ANA', text: 'Muchas gracias Sandra. ¡Hasta pronto!', timestamp: '02:20' }
    ],
    interviewScore: 80,
    interviewScoreBreakdown: {
      tipValido: { score: 10, comment: 'TIP vigente hasta 2027 confirmado.' },
      experiencia: { score: 8, comment: '2 años en centro comercial comparable. Experiencia directamente relevante.' },
      disponibilidad: { score: 10, comment: 'Disponibilidad total para rotativos confirmada.' },
      criterioSituacional: { score: 7, comment: 'Protocolo correcto: observación, radio, acercamiento, escalado.' },
      comunicacion: { score: 7, comment: 'Comunicación clara y natural. Respuestas concisas.' },
      reliabilityBlock: {
        fiabilidad: { score: 8, comment: 'Historial estable de 2 años en Prosegur, entorno comparable.' },
        integridad: { score: 7, comment: 'Respuesta situacional adecuada, sin indicios negativos.' },
        disciplina: { score: 8, comment: 'Describe procedimientos de forma ordenada y natural.' },
        gestionConflictos: { score: 7, comment: 'Protocolo de escalado correcto aunque sin detalles avanzados.' },
        motivacionReal: { score: 7, comment: 'Interés claro por el puesto pero sin preguntas destacadas al final.' }
      }
    },
    interviewRecommendation: 'hire',
    interviewSummary: 'Sandra tiene experiencia directamente relevante en un centro comercial similar (Diagonal Mar). Protocolo situacional correcto y disponibilidad total. Candidata recomendada para contratación.',
    interviewAlerts: [],
    questionsForReviewer: ['Verificar referencias de Prosegur antes de la incorporación.'],
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // Strong — hire
  {
    id: 'c-002', jobId: 'job-001',
    name: 'Ioan Constantin Dumitru', age: 41, city: 'Badalona', distanceKm: 10,
    phone: '+34 677 890 123', email: 'ioan.constantin@gmail.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1500, availability: 'inmediata',
    experience: [
      { company: 'Securitas España', role: 'Vigilante de Seguridad', duration: '5 años (2019–2024)', description: 'Vigilancia en IKEA Badalona. Control de accesos y gestión de alarmas.' },
      { company: 'Polícia Local (Rumanía)', role: 'Agente de orden público', duration: '3 años (2016–2019)', description: 'Patrullas preventivas y atención a incidencias.' }
    ],
    education: { level: 'Diplomatura en Ciencias de la Seguridad (Rumanía)', certifications: ['TIP Seguridad Privada (vigente hasta 2027)', 'Carnet B', 'Primeros auxilios', 'Inglés B1'] },
    stage: 'entrevistado',
    aiScore: 91,
    aiSummary: 'Candidato excepcional. Formación superior en seguridad, 8 años de experiencia combinada.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 10, disponibilidad: 10, criterioSituacional: null, comunicacion: null },
    interviewCompletedAt: daysAgo(2),
    interviewDurationMinutes: 11,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Buenos días, Ioan. Soy Ana, asistente de selección de Grupo EULEN. Antes de empezar, ¿puedes confirmarme que tienes el TIP de Seguridad Privada en vigor actualmente?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Sí, tengo el TIP en vigor hasta 2027. Lo renové el año pasado sin ningún problema.', timestamp: '00:18' },
      { speaker: 'ANA', text: 'Perfecto, muchas gracias. ¿Puedes contarme cuál ha sido tu experiencia más reciente en seguridad?', timestamp: '00:28' },
      { speaker: 'CANDIDATO', text: 'Estuve cinco años en Securitas, en el IKEA de Badalona. Era vigilante de piso, controlaba las cámaras, hacía rondas cada hora y gestionaba los accesos de proveedores. Antes de eso trabajé tres años como agente en Rumanía, en policía local.', timestamp: '00:35' },
      { speaker: 'ANA', text: 'Muy buena trayectoria. Este puesto requiere turnos rotativos incluyendo noches y fines de semana, ¿tienes disponibilidad total para eso?', timestamp: '01:12' },
      { speaker: 'CANDIDATO', text: 'Sí, totalmente. Estoy acostumbrado a rotativos. En IKEA hacía los tres turnos. No tengo ningún problema.', timestamp: '01:22' },
      { speaker: 'ANA', text: 'Imagina que estás de guardia y ves a alguien que lleva diez minutos en el mismo sitio mirando a otras personas de forma sospechosa. ¿Cómo actuarías?', timestamp: '01:40' },
      { speaker: 'CANDIDATO', text: 'Primero lo observo discretamente desde las cámaras para no alertarlo. Si el comportamiento continúa, me acerco de manera natural, sin uniforme de confrontación, y hago contacto visual. Le pregunto si necesita ayuda. Si no hay respuesta clara o la actitud es agresiva, llamo al supervisor y contacto con las fuerzas de seguridad si es necesario. Lo importante es no escalar innecesariamente.', timestamp: '01:52' },
      { speaker: 'ANA', text: 'Muy buena respuesta, Ioan. ¿Tienes alguna pregunta sobre el puesto o las condiciones?', timestamp: '02:48' },
      { speaker: 'CANDIDATO', text: 'Sí, ¿se hacen rondas en solitario o siempre en pareja? Y me gustaría saber si hay posibilidades de ascender a jefe de turno con el tiempo.', timestamp: '02:56' },
      { speaker: 'ANA', text: 'Muchas gracias Ioan, ha sido un placer hablar contigo. En breve recibirás noticias por parte de nuestro equipo. ¡Hasta pronto!', timestamp: '03:14' }
    ],
    interviewScore: 89,
    interviewScoreBreakdown: {
      tipValido: { score: 10, comment: 'Confirmó TIP vigente hasta 2027, renovado proactivamente.', transcriptRef: '00:18' },
      experiencia: { score: 9, comment: 'Experiencia directamente relevante en gran superficie y cuerpos de seguridad. 8 años totales.', transcriptRef: '00:35' },
      disponibilidad: { score: 10, comment: 'Disponibilidad total inmediata para turnos rotativos.', transcriptRef: '01:22' },
      criterioSituacional: { score: 9, comment: 'Respuesta ejemplar: observación discreta, escalado progresivo, evita confrontación innecesaria.', transcriptRef: '01:52' },
      comunicacion: { score: 8, comment: 'Se expresa con claridad y precisión. Hace preguntas pertinentes al final.', transcriptRef: null },
      reliabilityBlock: {
        fiabilidad: { score: 9, comment: 'Formación militar y 8 años de experiencia combinada indica alta fiabilidad.', transcriptRef: null },
        integridad: { score: 9, comment: 'Conoce los límites de actuación del vigilante.', transcriptRef: null },
        disciplina: { score: 10, comment: 'Cultura de cumplimiento de protocolos de origen militar.', transcriptRef: '00:35' },
        gestionConflictos: { score: 9, comment: 'Protocolo completo: radio, cobertura doble, separación, documentación.', transcriptRef: '01:52' },
        motivacionReal: { score: 8, comment: 'Pregunta por posibilidades de ascenso a jefe de turno.', transcriptRef: '02:56' },
      }
    },
    interviewRecommendation: 'hire',
    interviewSummary: 'Ioan demuestra una sólida comprensión del trabajo de vigilancia. Su respuesta ante la situación hipotética es exactamente la esperada: observación, desescalada y protocolo. Su experiencia previa en fuerzas de seguridad añade un valor diferencial. Candidato recomendado para contratación.',
    interviewAlerts: [],
    questionsForReviewer: [
      '¿El puesto ofrece posibilidades reales de ascenso a jefe de turno?',
      'Verificar homologación del título universitario rumano si fuera relevante.'
    ],
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // Medium — second_interview
  {
    id: 'c-003', jobId: 'job-001',
    name: 'Alba Puig Masnou', age: 26, city: 'Barcelona', distanceKm: 7,
    phone: '+34 620 334 556', email: 'alba.puig.masnou@gmail.com',
    hasTIP: true, hasLicense: false, salaryExpectation: 1420, availability: 'inmediata',
    experience: [
      { company: 'Ilunion Seguridad', role: 'Vigilante de Seguridad', duration: '1 año (2023–2024)', description: 'Control de accesos en Fira de Barcelona durante eventos.' }
    ],
    education: { level: 'FP Grado Superior — Integración Social', certifications: ['TIP Seguridad Privada (vigente hasta 2026)', 'Sin carnet de conducir'] },
    stage: 'entrevistado',
    aiScore: 69,
    aiSummary: 'Candidata joven con TIP vigente y disponibilidad inmediata. Penaliza la falta de carnet de conducir y la experiencia limitada.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 6, disponibilidad: 10, criterioSituacional: null, comunicacion: null },
    interviewCompletedAt: daysAgo(1),
    interviewDurationMinutes: 9,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Buenos días Alba, soy Ana de Grupo EULEN. ¿Tienes el TIP de Seguridad Privada en vigor?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Sí, lo tengo vigente hasta 2026.', timestamp: '00:14' },
      { speaker: 'ANA', text: 'Perfecto. ¿Cuéntame sobre tu experiencia más reciente en seguridad?', timestamp: '00:20' },
      { speaker: 'CANDIDATO', text: 'Estuve un año en Ilunion, en la Fira de Barcelona. Era trabajo muy estacional, solo durante eventos como el Mobile World Congress. Controlaba los accesos de visitantes y staff.', timestamp: '00:28' },
      { speaker: 'ANA', text: 'El puesto requiere turnos rotativos incluyendo noches. ¿Hay algún problema con eso?', timestamp: '01:02' },
      { speaker: 'CANDIDATO', text: 'No, ninguno. Estoy disponible desde ya y los turnos nocturnos no me importan.', timestamp: '01:10' },
      { speaker: 'ANA', text: 'Imagina que ves a alguien comportándose sospechosamente en el centro comercial, ¿cómo actuarías?', timestamp: '01:22' },
      { speaker: 'CANDIDATO', text: 'Primero intentaría acercarme con calma y preguntar si necesita ayuda. Si sigue comportándose raro, avisaría a mi compañero o al supervisor. No me metería sola en una situación peligrosa.', timestamp: '01:35' },
      { speaker: 'ANA', text: 'Noto que no tienes carnet de conducir, ¿tienes previsto sacártelo?', timestamp: '02:08' },
      { speaker: 'CANDIDATO', text: 'La verdad es que vivo muy cerca en transporte público. No tengo planes inmediatos pero si es necesario podría planteármelo.', timestamp: '02:18' },
      { speaker: 'ANA', text: 'Muchas gracias Alba. En breve te contactaremos. ¡Hasta pronto!', timestamp: '02:55' }
    ],
    interviewScore: 62,
    interviewScoreBreakdown: {
      tipValido: { score: 9, comment: 'TIP vigente confirmado, aunque vence en 2026.' },
      experiencia: { score: 5, comment: 'Solo 1 año de experiencia, en entorno estacional.' },
      disponibilidad: { score: 10, comment: 'Disponibilidad inmediata sin restricciones horarias.' },
      criterioSituacional: { score: 6, comment: 'Respuesta aceptable pero genérica. No mencionó observación previa ni protocolo de escalado.' },
      comunicacion: { score: 7, comment: 'Comunicación clara y directa. Tono tranquilo.' },
      reliabilityBlock: {
        fiabilidad: { score: 6, comment: 'Solo 1 año de experiencia en trabajo estacional — historial insuficiente para evaluar.' },
        integridad: { score: 7, comment: 'No se presentaron dilemas explícitos en la entrevista para evaluar.' },
        disciplina: { score: 6, comment: 'Respuesta genérica sobre protocolos, sin detalles específicos.' },
        gestionConflictos: { score: 6, comment: 'Menciona avisar al supervisor pero sin protocolo estructurado.' },
        motivacionReal: { score: 7, comment: 'Disponibilidad total confirmada pero sin preguntas propias al final.' }
      }
    },
    interviewRecommendation: 'second_interview',
    interviewSummary: 'Alba muestra buena actitud y disponibilidad total, pero su perfil tiene limitaciones: experiencia corta, sin carnet y respuesta situacional mejorable. Se recomienda segunda entrevista con el jefe de turno.',
    interviewAlerts: [
      'No dispone de carnet de conducir — requisito del puesto no cubierto',
      'TIP vence en 2026, verificar renovación a tiempo'
    ],
    questionsForReviewer: [
      '¿El carnet de conducir es estrictamente necesario o podría ser flexible?',
      'Valorar si la actitud y cercanía compensan la menor experiencia.'
    ],
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // Weak — discard (protocol ignorance, not missing TIP)
  {
    id: 'c-004', jobId: 'job-001',
    name: 'Laura Jiménez Robles', age: 52, city: 'Mataró', distanceKm: 38,
    phone: '+34 605 778 901', email: 'laura.jimenez1972@hotmail.com',
    hasTIP: true, hasLicense: false, salaryExpectation: 1600, availability: '1 mes',
    experience: [
      { company: 'Supermercados Mercadona', role: 'Reponedora', duration: '10 años (2014–2024)', description: 'Control de stock y atención al cliente.' }
    ],
    education: { level: 'ESO', certifications: ['TIP Seguridad Privada (vigente hasta 2027)', 'Sin carnet B'] },
    stage: 'entrevistado',
    aiScore: 28,
    aiSummary: 'Candidata con TIP pero sin experiencia en seguridad privada. Distancia elevada (38km). Perfil de bajo ajuste al puesto.',
    aiScoreBreakdown: { tipValido: 8, experiencia: 2, disponibilidad: 5, criterioSituacional: null, comunicacion: null },
    aiRecommendation: 'review',
    aiMeetsRequirements: false,
    aiAvailabilityOk: false, aiSalaryFit: 'high', aiDistanceOk: false,
    interviewCompletedAt: daysAgo(2),
    interviewDurationMinutes: 7,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Buenos días Laura, soy Ana de Grupo EULEN. ¿Tienes el TIP de Seguridad Privada en vigor?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Sí, lo saqué hace poco. Vigente hasta 2027.', timestamp: '00:12' },
      { speaker: 'ANA', text: 'Perfecto. ¿Cuéntame qué experiencia tienes relacionada con seguridad?', timestamp: '00:22' },
      { speaker: 'CANDIDATO', text: 'En Mercadona trabajaba de cara al público y a veces teníamos que estar pendientes de si alguien se llevaba algo sin pagar. No es exactamente seguridad pero algo de atención tenía.', timestamp: '00:32' },
      { speaker: 'ANA', text: 'Imagina que ves a alguien sospechoso en el centro comercial. ¿Cómo actuarías?', timestamp: '01:05' },
      { speaker: 'CANDIDATO', text: 'Pues llamaría a la policía directamente. Para eso están, ¿no? No me voy a poner yo a perseguir a nadie.', timestamp: '01:15' },
      { speaker: 'ANA', text: 'El puesto incluye turnos nocturnos. ¿Tienes disponibilidad?', timestamp: '01:40' },
      { speaker: 'CANDIDATO', text: 'Las noches me costarían bastante. Tengo a mi madre que cuidar por las noches.', timestamp: '01:50' },
      { speaker: 'ANA', text: 'Muchas gracias Laura por tu tiempo. ¡Hasta pronto!', timestamp: '02:10' }
    ],
    interviewScore: 22,
    interviewScoreBreakdown: {
      tipValido: { score: 8, comment: 'TIP en vigor, válido hasta 2027.' },
      experiencia: { score: 2, comment: 'Sin experiencia en seguridad. Solo retail.' },
      disponibilidad: { score: 5, comment: 'Disponibilidad en 1 mes, pero incompatibilidad con noches.' },
      criterioSituacional: { score: 1, comment: 'Respuesta incorrecta: llamar a policía directamente sin protocolo de desescalada.' },
      comunicacion: { score: 4, comment: 'Comunicación básica, nerviosa durante la entrevista.' },
      reliabilityBlock: {
        fiabilidad: { score: 3, comment: '10 años en un solo empleo en retail — sin movilidad laboral demostrada.' },
        integridad: { score: 5, comment: 'No se detectaron señales de alerta.' },
        disciplina: { score: 4, comment: 'Sin experiencia en entornos con protocolos estructurados.' },
        gestionConflictos: { score: 2, comment: 'Escaló inmediatamente sin intentar desescalar.' },
        motivacionReal: { score: 3, comment: 'No hizo preguntas sobre el puesto. Motivación económica únicamente.' }
      }
    },
    interviewRecommendation: 'discard',
    interviewSummary: 'Laura no demuestra conocimiento de los protocolos básicos de seguridad privada. Ante la situación hipotética, su respuesta fue llamar a la policía directamente sin intentar desescalar ni contactar con sala de control. Distancia de 38km es un riesgo de absentismo. No recomendada.',
    interviewAlerts: [
      'Sin conocimiento de protocolo de actuación',
      'Distancia elevada — riesgo de absentismo'
    ],
    questionsForReviewer: [
      '¿Existe algún puesto de control de accesos básico al que pudiera derivarse?'
    ],
    notes: [], inboxRead: true, remindersSent: 0,
    humanApproved: false, publishedToATS: false, atsReference: null
  },

  // ── STAGE: publicado (2) ──────────────────────────────────────────────────
  {
    id: 'c-001', jobId: 'job-001',
    name: 'Carlos Martínez Pérez', age: 38, city: 'Barcelona', distanceKm: 5,
    phone: '+34 612 345 678', email: 'carlos.martinez@email.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1500, availability: 'inmediata',
    experience: [
      { company: 'Securitas Direct', role: 'Vigilante de Seguridad', duration: '3 años (2021–2024)', description: 'Control de accesos y videovigilancia en CC Diagonal Mar.' },
      { company: 'Prosegur', role: 'Vigilante', duration: '2 años (2019–2021)', description: 'Rondas de vigilancia y gestión de alarmas en edificio de oficinas.' }
    ],
    education: { level: 'ESO', certifications: ['TIP Seguridad Privada (vigente hasta 2027)', 'Carnet de conducir B', 'Curso de primeros auxilios'] },
    stage: 'publicado',
    aiScore: 92,
    aiSummary: 'Candidato excelente. 5 años de experiencia directamente relevante en grandes superficies comerciales. TIP vigente, carnet B, disponibilidad inmediata.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 10, disponibilidad: 10, criterioSituacional: null, comunicacion: null },
    interviewCompletedAt: daysAgo(3),
    interviewDurationMinutes: 12,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Buenos días Carlos, soy Ana de Grupo EULEN. ¿Confirmas que tienes el TIP en vigor?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Sí, vigente hasta 2027. Lo tengo aquí mismo.', timestamp: '00:12' },
      { speaker: 'ANA', text: 'Perfecto. ¿Cuéntame tu experiencia más reciente?', timestamp: '00:18' },
      { speaker: 'CANDIDATO', text: 'Tres años en Securitas en el Diagonal Mar y dos años antes en Prosegur en unas oficinas del 22@. En el Diagonal gestionaba turnos, coordinaba con la sala de control y era el referente para incidencias.', timestamp: '00:25' },
      { speaker: 'ANA', text: 'Muy bien. ¿Sin problema con turnos rotativos?', timestamp: '01:05' },
      { speaker: 'CANDIDATO', text: 'Ninguno, llevo años con rotativos. Es lo que conozco.', timestamp: '01:12' },
      { speaker: 'ANA', text: 'Situación hipotética: detectas a alguien siguiendo a otra persona por el centro. ¿Cómo actúas?', timestamp: '01:22' },
      { speaker: 'CANDIDATO', text: 'Primero activo el seguimiento desde cámaras y alerto a mi compañero más cercano. Me posiciono en el trayecto probable sin intervenir todavía. Si hay contacto físico o acoso claro, intervengo verbalmente y llamo al 112. Documento todo para el informe.', timestamp: '01:32' },
      { speaker: 'ANA', text: 'Excelente. ¿Alguna pregunta sobre el puesto?', timestamp: '02:18' },
      { speaker: 'CANDIDATO', text: 'Solo confirmar que los turnos son de 8 horas y si existe plus por nocturnidad.', timestamp: '02:25' },
      { speaker: 'ANA', text: 'Muchas gracias Carlos. ¡Hasta pronto!', timestamp: '02:44' }
    ],
    interviewScore: 93,
    interviewScoreBreakdown: {
      tipValido: { score: 10, comment: 'TIP confirmado, vigente hasta 2027.' },
      experiencia: { score: 10, comment: '5 años en entornos de gran superficie directamente comparables.' },
      disponibilidad: { score: 10, comment: 'Disponibilidad total confirmada.' },
      criterioSituacional: { score: 9, comment: 'Protocolo completo: cámaras, posicionamiento, intervención, 112, documentación.' },
      comunicacion: { score: 9, comment: 'Respuestas concisas, seguras y ordenadas.' },
      reliabilityBlock: {
        fiabilidad: { score: 9, comment: 'Historial laboral estable con períodos de 2-3 años en cada empresa.' },
        integridad: { score: 9, comment: 'Describió con precisión las incidencias y su resolución sin minimizarlas.' },
        disciplina: { score: 9, comment: 'Menciona protocolos específicos de forma espontánea, sin que se le pregunte.' },
        gestionConflictos: { score: 9, comment: 'Respuesta situacional ordenada: observar, posicionarse, escalar progresivamente.' },
        motivacionReal: { score: 8, comment: 'Pregunta sobre estructura de turnos y plus nocturno — señal de interés concreto.' }
      }
    },
    interviewRecommendation: 'hire',
    interviewSummary: 'Carlos es el candidato más completo del proceso. Experiencia directamente relevante, protocolo de seguridad claro y madurez profesional. Se recomienda contratación prioritaria.',
    interviewAlerts: [],
    questionsForReviewer: ['Confirmar condiciones económicas: plus nocturnidad y estructura de turnos.'],
    humanApproved: true,
    humanApprovedAt: daysAgo(3),
    humanApprovedBy: 'Marta Solà — Técnica de RRHH',
    humanNote: 'Perfil validado. Experiencia directamente comparable al puesto. Recomiendo contratación inmediata.',
    publishedToATS: true,
    atsReference: 'TAL-2025-3847',
    atsPublishedAt: daysAgo(3),
    atsSystem: 'Taleo Oracle',
    atsRequisitionId: 'REQ-2025-0847',
    notes: [], inboxRead: true, remindersSent: 0
  },
  {
    id: 'c-005', jobId: 'job-001',
    name: 'Andrei Popescu Ionescu', age: 33, city: 'Sant Cugat del Vallès', distanceKm: 22,
    phone: '+34 634 556 789', email: 'andrei.popescu@outlook.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1480, availability: 'inmediata',
    experience: [
      { company: 'Trablisa Seguridad', role: 'Vigilante de Seguridad', duration: '4 años (2020–2024)', description: 'Vigilancia en hospital privado Teknon. Guardia de 12 horas.' },
      { company: 'Armata României', role: 'Cabo primero', duration: '4 años (2016–2020)', description: 'Mando de escuadra, control de instalaciones militares.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2026)', 'Carnet B+E', 'Defensa personal nivel II', 'Inglés B2'] },
    stage: 'publicado',
    aiScore: 87,
    aiSummary: 'Candidato con perfil sólido y formación militar. TIP vigente, experiencia en entorno de alta seguridad.',
    aiScoreBreakdown: { tipValido: 10, experiencia: 9, disponibilidad: 9, criterioSituacional: null, comunicacion: null },
    interviewCompletedAt: daysAgo(4),
    interviewDurationMinutes: 10,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Buenos días Andrei. ¿Tienes el TIP en vigor?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Sí, hasta 2026, y ya he empezado los trámites de renovación.', timestamp: '00:10' },
      { speaker: 'ANA', text: 'Muy bien. ¿Cuéntame tu experiencia reciente?', timestamp: '00:18' },
      { speaker: 'CANDIDATO', text: 'Cuatro años en el hospital Teknon. Guardia de 12 horas, control de accesos en urgencias, supervisión de cámaras y protocolos de seguridad con pacientes críticos. Antes estuve 4 años en el ejército rumano como cabo.', timestamp: '00:26' },
      { speaker: 'ANA', text: '¿Turnos rotativos incluyendo noches?', timestamp: '01:08' },
      { speaker: 'CANDIDATO', text: 'Sin problemas. En el hospital hacía dobles turnos de noche regularmente.', timestamp: '01:14' },
      { speaker: 'ANA', text: 'Situación hipotética: persona sospechosa siguiendo a alguien. ¿Qué haces?', timestamp: '01:25' },
      { speaker: 'CANDIDATO', text: 'Evaluación visual discreta primero. Comunico por radio a mi compañero para cobertura doble. Me aproximo con actitud neutral preguntando si necesita orientación. Si hay amenaza real, separo a las personas, llamo al 112 y aseguro el área. Siempre documentación posterior.', timestamp: '01:34' },
      { speaker: 'ANA', text: 'Muchas gracias Andrei. ¡Hasta pronto!', timestamp: '02:30' }
    ],
    interviewScore: 88,
    interviewScoreBreakdown: {
      tipValido: { score: 10, comment: 'TIP vigente hasta 2026 con renovación en trámite.' },
      experiencia: { score: 9, comment: 'Experiencia en entorno de alta seguridad y formación militar.' },
      disponibilidad: { score: 10, comment: 'Disponibilidad total confirmada.' },
      criterioSituacional: { score: 9, comment: 'Respuesta muy completa con radio, cobertura doble, separación y documentación.' },
      comunicacion: { score: 8, comment: 'Directo y preciso. Vocabulario técnico correcto.' },
      reliabilityBlock: {
        fiabilidad: { score: 9, comment: '4 años de servicio militar y 4 años en hospital privado — máxima estabilidad.' },
        integridad: { score: 9, comment: 'Protocolos de seguridad hospitalaria requieren máxima integridad con pacientes.' },
        disciplina: { score: 10, comment: 'Formación militar y experiencia en entorno sanitario regulado.' },
        gestionConflictos: { score: 9, comment: 'Respuesta muy estructurada: radio, cobertura doble, separación, documentación.' },
        motivacionReal: { score: 8, comment: 'Renovación TIP proactiva y consulta sobre incorporación — señales de compromiso.' }
      }
    },
    interviewRecommendation: 'hire',
    interviewSummary: 'Andrei destaca por su doble formación militar y en seguridad sanitaria. Protocolo situacional muy completo. Candidato recomendado para contratación.',
    interviewAlerts: ['TIP vence en 2026, verificar renovación completada antes de incorporación'],
    questionsForReviewer: ['¿Se puede incorporar antes de que venza el TIP actual?'],
    humanApproved: true,
    humanApprovedAt: daysAgo(4),
    humanApprovedBy: 'Marta Solà — Técnica de RRHH',
    humanNote: 'Perfil militar añade valor al equipo. Aprobado. Verificar renovación TIP.',
    publishedToATS: true,
    atsReference: 'TAL-2025-3851',
    atsPublishedAt: daysAgo(4),
    atsSystem: 'Taleo Oracle',
    atsRequisitionId: 'REQ-2025-0847',
    notes: [], inboxRead: true, remindersSent: 0
  },

  // ── STAGE: entrevistaPendiente (2) — added in session 11 ──────────────────
  {
    id: 'c-015', jobId: 'job-001',
    name: 'Rosa María Delgado Campos', age: 34, city: "L'Hospitalet de Llobregat", distanceKm: 5,
    phone: '+34 611 334 892', email: 'rosa.delgado.seg@gmail.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1500, availability: 'inmediata',
    experience: [
      { company: 'Prosegur', role: 'Vigilante de seguridad', duration: '3 años (2021–2024)', description: 'Control de accesos en centro logístico.' },
      { company: 'Securitas', role: 'Auxiliar de seguridad', duration: '2 años (2019–2021)', description: 'Rondas de vigilancia en parking.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2026)', 'Carnet B', 'Primeros auxilios'] },
    stage: 'entrevistaPendiente',
    aiScore: 85,
    aiSummary: 'Perfil muy ajustado. TIP vigente, experiencia directa en seguridad privada y disponibilidad inmediata. Recomendada para entrevista.',
    aiScoreBreakdown: { tipValido: { score: 10, comment: 'TIP vigente.' }, experiencia: { score: 9, comment: '5 años en sector.' }, disponibilidad: { score: 10, comment: 'Disponibilidad inmediata.' }, criterioSituacional: null, comunicacion: null },
    aiRecommendation: 'advance',
    aiMeetsRequirements: true, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: true,
    interviewLinkSentAt: daysAgo(3),
    interviewLinkExpiresAt: daysFromNow(4),
    interviewScore: null, interviewRecommendation: null, interviewSummary: null,
    interviewAlerts: [], interviewScoreBreakdown: null, interviewTranscript: null,
    interviewCompletedAt: null, interviewDurationMinutes: null,
    humanApproved: null, humanApprovedAt: null, humanApprovedBy: null,
    publishedToATS: false, atsReference: null,
    notes: [], inboxRead: false, remindersSent: 0, hidden: false,
    questionsForReviewer: null,
  },
  {
    id: 'c-016', jobId: 'job-001',
    name: 'Jordi Mas Puigvert', age: 28, city: 'Badalona', distanceKm: 7,
    phone: '+34 622 451 307', email: 'jordi.mas.seg@outlook.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1450, availability: 'inmediata',
    experience: [
      { company: 'G4S', role: 'Vigilante de seguridad', duration: '2 años (2022–2024)', description: 'Vigilancia en centro comercial y control de alarmas.' }
    ],
    education: { level: 'CFGM Seguridad y Medioambiente', certifications: ['TIP Seguridad Privada (vigente hasta 2027)', 'Carnet B'] },
    stage: 'entrevistaPendiente',
    aiScore: 79,
    aiSummary: 'Buen perfil junior. TIP vigente, experiencia en retail security. Distancia óptima.',
    aiScoreBreakdown: { tipValido: { score: 10, comment: 'TIP vigente.' }, experiencia: { score: 7, comment: '2 años de experiencia.' }, disponibilidad: { score: 10, comment: 'Inmediata.' }, criterioSituacional: null, comunicacion: null },
    aiRecommendation: 'advance',
    aiMeetsRequirements: true, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: true,
    interviewLinkSentAt: daysAgo(1),
    interviewLinkExpiresAt: daysFromNow(6),
    interviewScore: null, interviewRecommendation: null, interviewSummary: null,
    interviewAlerts: [], interviewScoreBreakdown: null, interviewTranscript: null,
    interviewCompletedAt: null, interviewDurationMinutes: null,
    humanApproved: null, humanApprovedAt: null, humanApprovedBy: null,
    publishedToATS: false, atsReference: null,
    notes: [], inboxRead: false, remindersSent: 0, hidden: false,
    questionsForReviewer: null,
  }
];

// ============================================================================
// job-002: Auxiliar de Limpieza Hotelera — 9 candidates across all stages
// ============================================================================

const cleaningCandidates = [
  // ── STAGE: nuevo (2) ──────────────────────────────────────────────────────
  {
    id: 'lc-001', jobId: 'job-002',
    name: 'Fatima El Amrani', age: 31, city: 'Badalona', distanceKm: 11,
    phone: '+34 645 889 123', email: 'fatima.elamrani@gmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1280, availability: 'inmediata',
    experience: [
      { company: 'NH Hotels Barcelona', role: 'Camarera de pisos', duration: '2 años (2022–2024)', description: 'Limpieza de habitaciones estándar. 16 habitaciones por turno.' }
    ],
    education: { level: 'ESO', certifications: ['Español B2', 'Prevención de riesgos laborales'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'lc-002', jobId: 'job-002',
    name: 'Gheorghe Stancu Barbu', age: 44, city: 'Cornellà de Llobregat', distanceKm: 19,
    phone: '+34 667 112 456', email: 'gheorghe.stancu@yahoo.es',
    hasTIP: false, hasLicense: false, salaryExpectation: 1350, availability: '15 días',
    experience: [
      { company: 'ISS Facility Services', role: 'Operario de limpieza', duration: '1 año (2023–2024)', description: 'Limpieza de oficinas corporativas en el 22@.' }
    ],
    education: { level: 'Certificado escolar', certifications: ['Español A2'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // ── STAGE: filtradoIA (2) ─────────────────────────────────────────────────
  {
    id: 'lc-003', jobId: 'job-002',
    name: 'María José Reyes Domínguez', age: 38, city: "L'Hospitalet de Llobregat", distanceKm: 7,
    phone: '+34 623 556 789', email: 'mjreyes@gmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1300, availability: 'inmediata',
    experience: [
      { company: 'Marriott Barcelona', role: 'Camarera de pisos', duration: '5 años (2019–2024)', description: 'Limpieza de habitaciones y suites. Estándares Marriott Bonvoy.' },
      { company: 'AC Hotels by Marriott', role: 'Auxiliar de limpieza', duration: '2 años (2017–2019)', description: 'Limpieza de zonas nobles y habitaciones.' }
    ],
    education: { level: 'FP Medio', certifications: ['Certificado de profesionalidad en limpieza', 'Manipulación de productos químicos'] },
    stage: 'filtradoIA',
    aiScore: 84,
    aiSummary: 'Experiencia excelente en dos cadenas hoteleras de nivel. Cumple todos los requisitos con distancia óptima. Disponibilidad inmediata.',
    aiScoreBreakdown: { experienciaHotelera: 9, ritmoTrabajo: 8, disponibilidad: 10, calidadStandards: 9, actitud: null },
    aiRecommendation: 'advance',
    aiMeetsRequirements: true, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: true,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'lc-004', jobId: 'job-002',
    name: 'Nadia Okonkwo Eze', age: 27, city: 'Sabadell', distanceKm: 26,
    phone: '+34 689 334 567', email: 'nadia.okonkwo@outlook.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1250, availability: '15 días',
    experience: [
      { company: 'Hotel Ibis Barcelona Centro', role: 'Auxiliar de limpieza', duration: '1 año (2023–2024)', description: 'Limpieza de habitaciones económicas. 20 habitaciones/turno.' },
      { company: 'Clece Limpieza Industrial', role: 'Operaria', duration: '1 año (2022–2023)', description: 'Limpieza industrial en naves logísticas.' }
    ],
    education: { level: 'Bachillerato', certifications: ['Español B1'] },
    stage: 'filtradoIA',
    aiScore: 58,
    aiSummary: 'Experiencia válida pero limitada a hoteles económicos. Declara restricción en festivos que choca con el requisito. Distancia elevada.',
    aiScoreBreakdown: { experienciaHotelera: 6, ritmoTrabajo: 7, disponibilidad: 5, calidadStandards: 4, actitud: null },
    aiRecommendation: 'review',
    aiMeetsRequirements: false, aiAvailabilityOk: false, aiSalaryFit: 'ok', aiDistanceOk: false,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // ── STAGE: entrevistaPendiente (2) ────────────────────────────────────────
  {
    id: 'lc-005', jobId: 'job-002',
    name: 'Rosa María Delgado Campos', age: 45, city: "Sant Adrià de Besòs", distanceKm: 5,
    phone: '+34 612 778 901', email: 'rosamaria.delgado@gmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1300, availability: 'inmediata',
    experience: [
      { company: 'Hotel W Barcelona', role: 'Camarera de pisos', duration: '3 años (2021–2024)', description: 'Limpieza de habitaciones y suites premium. Estándares W Hotels.' },
      { company: 'Hotel Hilton Diagonal Mar', role: 'Auxiliar de limpieza', duration: '2 años (2019–2021)', description: 'Zonas comunes y habitaciones estándar.' }
    ],
    education: { level: 'ESO', certifications: ['Curso de gobernanta de hotel', 'Español nativo'] },
    stage: 'entrevistaPendiente',
    aiScore: 79,
    aiSummary: 'Candidata con experiencia sólida en hoteles premium. Cercanía óptima y disponibilidad inmediata.',
    aiScoreBreakdown: { experienciaHotelera: 9, ritmoTrabajo: 8, disponibilidad: 10, calidadStandards: 8, actitud: null },
    aiRecommendation: 'advance',
    aiMeetsRequirements: true, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: true,
    interviewLinkSentAt: daysAgo(2),
    interviewLinkExpiresAt: daysFromNow(1),
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'lc-006', jobId: 'job-002',
    name: 'Luminița Toma Ionescu', age: 36, city: 'Badalona', distanceKm: 10,
    phone: '+34 634 001 234', email: 'luminita.toma@yahoo.es',
    hasTIP: false, hasLicense: false, salaryExpectation: 1280, availability: 'inmediata',
    experience: [
      { company: 'Hotel Catalonia Barcelona Plaza', role: 'Camarera de pisos', duration: '2 años (2022–2024)', description: 'Limpieza y preparación de habitaciones. 14 habitaciones/turno.' },
      { company: 'Particular', role: 'Empleada de hogar', duration: '3 años (2019–2022)', description: 'Limpieza doméstica en varias casas.' }
    ],
    education: { level: 'Bachillerato (Rumanía, homologado)', certifications: ['Español B2', 'Prevención de riesgos'] },
    stage: 'entrevistaPendiente',
    aiScore: 71,
    aiSummary: 'Candidata con experiencia hotelera reciente y disponibilidad inmediata. Distancia aceptable.',
    aiScoreBreakdown: { experienciaHotelera: 7, ritmoTrabajo: 7, disponibilidad: 9, calidadStandards: 6, actitud: null },
    aiRecommendation: 'advance',
    aiMeetsRequirements: true, aiAvailabilityOk: true, aiSalaryFit: 'ok', aiDistanceOk: true,
    interviewLinkSentAt: daysAgo(1),
    interviewLinkExpiresAt: daysFromNow(2),
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 1,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // ── STAGE: entrevistado (2) ───────────────────────────────────────────────

  // Strong — hire
  {
    id: 'lc-007', jobId: 'job-002',
    name: 'Sonia Herrera Blanco', age: 33, city: 'Barcelona', distanceKm: 8,
    phone: '+34 645 223 456', email: 'sonia.herrera.b@gmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1320, availability: 'inmediata',
    experience: [
      { company: 'Hilton Barcelona', role: 'Camarera de pisos senior', duration: '3 años (2021–2024)', description: 'Responsable de suites ejecutivas y habitaciones VIP. Formación a nuevas incorporaciones.' },
      { company: 'Meliá Hotels International', role: 'Camarera de pisos', duration: '1 año (2020–2021)', description: 'Limpieza de habitaciones estándar en Hotel Meliá Sarrià.' }
    ],
    education: { level: 'FP Medio — Hostelería', certifications: ['Protocolo de limpieza hotelera premium', 'Manipulación de productos químicos', 'Español nativo'] },
    stage: 'entrevistado',
    aiScore: 86,
    aiSummary: 'Candidata con experiencia directa en Meliá y Hilton. Conoce estándares premium. Cercanía óptima.',
    aiScoreBreakdown: { experienciaHotelera: 10, ritmoTrabajo: 9, disponibilidad: 10, calidadStandards: 9, actitud: null },
    interviewCompletedAt: daysAgo(1),
    interviewDurationMinutes: 10,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Hola Sonia, soy Ana de Grupo EULEN. ¿Puedes contarme tu experiencia en limpieza hotelera?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Claro. Llevo 4 años en hoteles. Empecé en Meliá Sarrià y luego pasé a Hilton donde me dieron las suites ejecutivas. Allí también formaba a las nuevas compañeras.', timestamp: '00:14' },
      { speaker: 'ANA', text: '¿Cuántas habitaciones hacías por turno y cómo te organizabas?', timestamp: '00:48' },
      { speaker: 'CANDIDATO', text: 'En Hilton hacía 12 habitaciones incluyendo 3-4 suites. Empezaba siempre por las salidas para que recepción pudiera vender rápido, y luego las estancias. Las suites me llevaban más porque hay que reponer amenities premium y dejar todo perfecto.', timestamp: '00:56' },
      { speaker: 'ANA', text: 'El puesto incluye sábados, domingos y festivos. ¿Tienes disponibilidad completa?', timestamp: '01:38' },
      { speaker: 'CANDIDATO', text: 'Sí, total. Es lo normal en hostelería, ya estoy acostumbrada.', timestamp: '01:46' },
      { speaker: 'ANA', text: '¿Has trabajado con habitaciones VIP o suites? ¿En qué se diferencia?', timestamp: '01:56' },
      { speaker: 'CANDIDATO', text: 'Sí, mucho. La diferencia es el nivel de detalle. En una VIP revisas las sábanas dos veces, los amenities son de marca premium, dejas las toallas dobladas en forma especial, revisas que no haya ni una mota de polvo. El baño tiene que brillar literalmente. Y si hay preferencias del huésped en el sistema, las aplicas.', timestamp: '02:06' },
      { speaker: 'ANA', text: 'Muchas gracias Sonia. ¡Hasta pronto!', timestamp: '02:55' }
    ],
    interviewScore: 82,
    interviewScoreBreakdown: {
      experienciaHotelera: { score: 9, comment: '4 años en hoteles de primera categoría incluyendo formación a personal nuevo.' },
      ritmoTrabajo: { score: 8, comment: 'Buena organización: prioriza salidas para liberar habitaciones rápido.' },
      disponibilidad: { score: 10, comment: 'Disponibilidad total confirmada para fines de semana y festivos.' },
      calidadStandards: { score: 9, comment: 'Conoce al detalle los protocolos VIP: amenities premium, toallas especiales, preferencias de huésped.' },
      actitud: { score: 8, comment: 'Demuestra pasión por el trabajo bien hecho y proactividad.' },
      reliabilityBlock: {
        fiabilidad: { score: 9, comment: '4 años continuados en hoteles de primera categoría. Alta estabilidad laboral.' },
        integridad: { score: 8, comment: 'Menciona formación a nuevas incorporaciones — indicador de responsabilidad.' },
        disciplina: { score: 9, comment: 'Organiza su trabajo por prioridades (salidas primero) sin necesidad de supervisión.' },
        gestionConflictos: { score: 7, comment: 'No se planteó situación conflictiva explícita en la entrevista.' },
        motivacionReal: { score: 8, comment: 'Tono entusiasta al describir los protocolos premium. Interés genuino por el sector.' }
      }
    },
    interviewRecommendation: 'hire',
    interviewSummary: 'Sonia tiene experiencia directa en Meliá (la misma cadena del puesto) y en Hilton a nivel de suites. Conoce los protocolos premium, se organiza eficientemente y tiene disponibilidad total. Candidata recomendada para contratación.',
    interviewAlerts: [],
    questionsForReviewer: ['Confirmar si el salario ofrecido es competitivo respecto a su puesto anterior en Hilton.'],
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },

  // Weak — discard
  {
    id: 'lc-008', jobId: 'job-002',
    name: 'Dragan Petrović Nikolić', age: 48, city: 'Mataró', distanceKm: 35,
    phone: '+34 678 445 678', email: 'dragan.petrovic@hotmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1400, availability: '15 días',
    experience: [
      { company: 'Clece Limpieza', role: 'Operario de limpieza', duration: '2 años (2022–2024)', description: 'Limpieza industrial en centros comerciales.' }
    ],
    education: { level: 'Certificado escolar', certifications: ['Español A2'] },
    stage: 'entrevistado',
    aiScore: 38,
    aiSummary: 'Sin experiencia hotelera. Nivel de español insuficiente. Distancia muy elevada.',
    aiScoreBreakdown: { experienciaHotelera: 2, ritmoTrabajo: 5, disponibilidad: 5, calidadStandards: 2, actitud: null },
    interviewCompletedAt: daysAgo(1),
    interviewDurationMinutes: 8,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Hola Dragan, soy Ana de Grupo EULEN. ¿Puedes contarme tu experiencia en limpieza hotelera?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'Hotel no, pero he limpiado centros comerciales dos años con Clece. Es parecido, ¿no? Limpieza es limpieza.', timestamp: '00:12' },
      { speaker: 'ANA', text: '¿Cuántas habitaciones hacías por turno y cómo te organizabas?', timestamp: '00:38' },
      { speaker: 'CANDIDATO', text: 'Pues habitaciones no he hecho nunca. En el centro comercial tenía una zona asignada y la limpiaba siguiendo un recorrido. Supongo que en un hotel es parecido.', timestamp: '00:48' },
      { speaker: 'ANA', text: 'El puesto incluye festivos. ¿Tienes disponibilidad?', timestamp: '01:18' },
      { speaker: 'CANDIDATO', text: 'Los festivos... preferiría no trabajar festivos. Los domingos sí podría pero festivos importantes como Navidad me gustaría estar libre.', timestamp: '01:28' },
      { speaker: 'ANA', text: '¿Conoces la diferencia entre limpiar una suite VIP y una habitación estándar?', timestamp: '01:56' },
      { speaker: 'CANDIDATO', text: 'Supongo que la suite es más grande y hay que limpiar más. Más metros cuadrados.', timestamp: '02:06' },
      { speaker: 'ANA', text: 'Muchas gracias Dragan. ¡Hasta pronto!', timestamp: '02:30' }
    ],
    interviewScore: 41,
    interviewScoreBreakdown: {
      experienciaHotelera: { score: 2, comment: 'Sin experiencia hotelera alguna. Equipara limpieza industrial con hotelera.' },
      ritmoTrabajo: { score: 5, comment: 'Experiencia en limpieza general pero sin conocimiento de ritmo hotelero.' },
      disponibilidad: { score: 4, comment: 'Declara restricción en festivos. No cumple el requisito.' },
      calidadStandards: { score: 2, comment: 'Desconoce completamente los protocolos VIP. Reduce la diferencia a metros cuadrados.' },
      actitud: { score: 5, comment: 'Actitud correcta pero sin motivación especial por el sector hotelero.' },
      reliabilityBlock: {
        fiabilidad: { score: 5, comment: 'Experiencia en limpieza industrial no demuestra compromiso con horarios hoteleros.' },
        integridad: { score: 5, comment: 'Sin indicios negativos pero sin datos suficientes para una evaluación completa.' },
        disciplina: { score: 4, comment: 'No describe método de trabajo estructurado. Asume que "limpieza es limpieza".' },
        gestionConflictos: { score: 4, comment: 'No se evaluó interacción con huéspedes. Sin experiencia en trato directo.' },
        motivacionReal: { score: 3, comment: 'Rechaza festivos y no muestra interés por el sector hotelero.' }
      }
    },
    interviewRecommendation: 'discard',
    interviewSummary: 'Dragan no tiene experiencia hotelera, desconoce los protocolos de calidad necesarios para un hotel 4 estrellas y declara incompatibilidad con festivos. No cumple el perfil requerido.',
    interviewAlerts: [
      'Sin experiencia hotelera',
      'Desconoce protocolos VIP',
      'Incompatibilidad con festivos'
    ],
    questionsForReviewer: ['¿Existe algún puesto de limpieza industrial al que pudiera derivarse?'],
    notes: [], inboxRead: true, remindersSent: 0,
    humanApproved: false, publishedToATS: false, atsReference: null
  },

  // ── STAGE: publicado (1) ──────────────────────────────────────────────────
  {
    id: 'lc-009', jobId: 'job-002',
    name: 'Ana Belén García Moreno', age: 29, city: 'Barcelona', distanceKm: 3,
    phone: '+34 612 667 890', email: 'anabelen.garcia@gmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1300, availability: 'inmediata',
    experience: [
      { company: 'W Hotel Barcelona', role: 'Camarera de pisos', duration: '3 años (2021–2024)', description: 'Limpieza de habitaciones premium y suites WOW. Estándares Marriott International.' },
      { company: 'Mandarin Oriental Barcelona', role: 'Auxiliar de pisos', duration: '2 años (2019–2021)', description: 'Apoyo en habitaciones y zonas nobles del hotel 5 estrellas GL.' }
    ],
    education: { level: 'FP Medio — Hostelería y Turismo', certifications: ['Certificado de profesionalidad en limpieza de superficies', 'Protocolo hotelero de lujo', 'Español nativo', 'Inglés B1'] },
    stage: 'publicado',
    aiScore: 93,
    aiSummary: 'Candidata excepcional. 5 años en hoteles de lujo (W y Mandarin Oriental). Cercanía óptima. Cumple todos los requisitos con amplio margen.',
    aiScoreBreakdown: { experienciaHotelera: 10, ritmoTrabajo: 9, disponibilidad: 10, calidadStandards: 10, actitud: null },
    interviewCompletedAt: daysAgo(5),
    interviewDurationMinutes: 11,
    interviewTranscript: [
      { speaker: 'ANA', text: 'Hola Ana Belén, soy Ana de Grupo EULEN. ¿Puedes contarme tu experiencia en limpieza hotelera?', timestamp: '00:00' },
      { speaker: 'CANDIDATO', text: 'He trabajado 5 años en hoteles de lujo. Empecé en el Mandarin Oriental como auxiliar y después pasé al W Hotel donde me encargaba de las suites WOW, que son las más exclusivas.', timestamp: '00:14' },
      { speaker: 'ANA', text: '¿Cuántas habitaciones hacías por turno?', timestamp: '00:48' },
      { speaker: 'CANDIDATO', text: 'En el W hacía 10-12 habitaciones más 2-3 suites. Siempre organizaba mi carrito la noche anterior y empezaba por las salidas VIP. Así recepción podía reasignar rápido.', timestamp: '00:56' },
      { speaker: 'ANA', text: '¿Disponibilidad para fines de semana y festivos?', timestamp: '01:30' },
      { speaker: 'CANDIDATO', text: 'Total. Es parte del trabajo y me gusta la hostelería. Los festivos incluso suelen ser los turnos más interesantes porque vienen huéspedes especiales.', timestamp: '01:38' },
      { speaker: 'ANA', text: '¿En qué se diferencia limpiar una suite de una habitación estándar?', timestamp: '02:00' },
      { speaker: 'CANDIDATO', text: 'Todo. En una suite revisas los amenities de marca, repones la minibar completa, las sábanas son de mayor gramaje y hay que plancharlas si tienen arruga mínima. Revisas el spa privado si lo tiene, las vistas, que los cristales estén impecables. Y siempre consultamos las preferencias del huésped en Opera: tipo de almohada, alergias, si quiere prensa en papel...', timestamp: '02:10' },
      { speaker: 'ANA', text: 'Muchas gracias Ana Belén. ¡Hasta pronto!', timestamp: '03:05' }
    ],
    interviewScore: 91,
    interviewScoreBreakdown: {
      experienciaHotelera: { score: 10, comment: '5 años en hoteles de lujo de máximo nivel (W y Mandarin Oriental).' },
      ritmoTrabajo: { score: 9, comment: 'Excelente organización. Prepara carrito la noche anterior, prioriza salidas VIP.' },
      disponibilidad: { score: 10, comment: 'Disponibilidad total, incluso entusiasmo por turnos festivos.' },
      calidadStandards: { score: 10, comment: 'Domina protocolos premium: amenities de marca, gramaje de sábanas, sistema Opera, preferencias de huésped.' },
      actitud: { score: 9, comment: 'Motivación genuina por el sector. Ve los festivos como una oportunidad, no una carga.' },
      reliabilityBlock: {
        fiabilidad: { score: 9, comment: '5 años continuados en hoteles de lujo. Máxima estabilidad y compromiso.' },
        integridad: { score: 10, comment: 'Menciona consultar preferencias de huésped y sistema Opera — respeto por la privacidad y protocolo.' },
        disciplina: { score: 9, comment: 'Prepara carrito la noche anterior, prioriza salidas VIP. Método autónomo y eficiente.' },
        gestionConflictos: { score: 8, comment: 'Experiencia en hotel de lujo implica trato frecuente con huéspedes exigentes.' },
        motivacionReal: { score: 9, comment: 'Entusiasmo visible al describir los turnos festivos y los protocolos premium.' }
      }
    },
    interviewRecommendation: 'hire',
    interviewSummary: 'Ana Belén es la candidata ideal. Experiencia de lujo directamente comparable, dominio de protocolos premium y actitud excepcional. Candidata recomendada para contratación prioritaria.',
    interviewAlerts: [],
    questionsForReviewer: ['Verificar que el salario ofrecido no sea muy inferior a su puesto anterior en W Hotel.'],
    humanApproved: true,
    humanApprovedAt: daysAgo(5),
    humanApprovedBy: 'Marta Solà — Técnica de RRHH',
    humanNote: 'Perfil excepcional para hotel 4 estrellas. Experiencia en 5 estrellas GL. Aprobada.',
    publishedToATS: true,
    atsReference: 'TAL-2025-3855',
    atsPublishedAt: daysAgo(5),
    atsSystem: 'Taleo Oracle',
    atsRequisitionId: 'REQ-2025-0851',
    notes: [], inboxRead: true, remindersSent: 0
  }
];

// ============================================================================
// Hidden pool — revealed on forced Infojobs sync from Integraciones page
// ============================================================================

const hiddenCandidates = [
  {
    id: 'c-013', jobId: 'job-001', hidden: true,
    name: 'Radu Munteanu Dobre', age: 36, city: 'Sant Boi de Llobregat', distanceKm: 16,
    phone: '+34 611 445 782', email: 'radu.munteanu@gmail.com',
    hasTIP: true, hasLicense: true, salaryExpectation: 1480, availability: 'inmediata',
    experience: [
      { company: 'Cobra Servicios Auxiliares', role: 'Vigilante de Seguridad', duration: '3 años (2021–2024)', description: 'Vigilancia en parque empresarial. Turnos nocturnos frecuentes.' }
    ],
    education: { level: 'Bachillerato', certifications: ['TIP Seguridad Privada (vigente hasta 2026)', 'Carnet B'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'c-014', jobId: 'job-001', hidden: true,
    name: 'Patricia Vázquez Llorente', age: 31, city: 'Mollet del Vallès', distanceKm: 21,
    phone: '+34 634 887 123', email: 'patricia.vazquez.l@outlook.com',
    hasTIP: false, hasLicense: true, salaryExpectation: 1400, availability: '15 días',
    experience: [
      { company: 'ISS Facility Services', role: 'Auxiliar de control de accesos', duration: '1 año (2023–2024)', description: 'Control de accesos en oficinas corporativas sin TIP.' }
    ],
    education: { level: 'FP Grado Medio', certifications: ['Sin TIP', 'Carnet B'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'lc-010', jobId: 'job-002', hidden: true,
    name: 'Ionela Cristea Bălan', age: 34, city: "L'Hospitalet de Llobregat", distanceKm: 7,
    phone: '+34 655 334 901', email: 'ionela.cristea@yahoo.es',
    hasTIP: false, hasLicense: false, salaryExpectation: 1250, availability: 'inmediata',
    experience: [
      { company: 'Marriott Barcelona', role: 'Camarera de pisos', duration: '4 años (2020–2024)', description: 'Limpieza de 18 habitaciones por turno. Formación en protocolo VIP.' }
    ],
    education: { level: 'ESO', certifications: ['Certificado limpieza hotelera Marriott', 'Manipulador de alimentos'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  },
  {
    id: 'lc-011', jobId: 'job-002', hidden: true,
    name: 'Abderrahim Bennis Tazi', age: 28, city: 'Badalona', distanceKm: 12,
    phone: '+34 622 775 340', email: 'a.bennis@gmail.com',
    hasTIP: false, hasLicense: false, salaryExpectation: 1300, availability: 'inmediata',
    experience: [
      { company: 'Hotel Arts Barcelona', role: 'Auxiliar de limpieza', duration: '2 años (2022–2024)', description: 'Limpieza en hotel 5 estrellas. Habitaciones estándar y suites.' }
    ],
    education: { level: 'ESO', certifications: ['Inglés B1'] },
    stage: 'nuevo',
    aiScore: null, aiSummary: null, aiScoreBreakdown: null,
    interviewTranscript: null, interviewScore: null, interviewScoreBreakdown: null,
    interviewRecommendation: null, interviewSummary: null, interviewAlerts: null, questionsForReviewer: null,
    notes: [], inboxRead: false, remindersSent: 0,
    humanApproved: null, publishedToATS: false, atsReference: null
  }
];

export const candidates = [...securityCandidates, ...cleaningCandidates, ...hiddenCandidates];
