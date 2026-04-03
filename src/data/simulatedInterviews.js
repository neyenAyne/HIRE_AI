// Pre-scripted interview turns for simulation mode.
// Each entry has: ana (what Ana says), candidate (what the candidate responds),
// criterion (evaluation key), timestamp (display time).

export const simulatedSecurityInterview = [
  {
    ana: 'Buenos días, soy Ana, asistente de selección de Grupo EULEN. Encantada de conocerte. Antes de empezar, ¿puedes confirmarme que tienes el TIP de Seguridad Privada en vigor?',
    candidate: 'Sí, lo tengo activo. Lo renové el año pasado y tiene validez hasta 2027.',
    criterion: 'tip_verification',
    timestamp: '00:00',
  },
  {
    ana: 'Perfecto, muchas gracias. Cuéntame, ¿cuál ha sido tu experiencia más reciente en seguridad o vigilancia?',
    candidate: 'Estuve tres años en una empresa de seguridad, haciendo guardias en un centro comercial. Controlaba accesos, gestionaba alarmas y hacía rondas. Antes trabajé dos años en vigilancia nocturna en un almacén.',
    criterion: 'relevant_experience',
    timestamp: '00:28',
  },
  {
    ana: 'Cinco años en el sector es una base muy sólida. El puesto en Glòries requiere turnos rotativos, incluyendo noches. ¿Cómo llevas ese tipo de horario?',
    candidate: 'Perfectamente, estoy muy acostumbrado. De hecho prefiero los rotativos. Las noches no me suponen ningún problema.',
    criterion: 'schedule_availability',
    timestamp: '01:15',
  },
  {
    ana: 'Situación real: observas que una persona lleva más de veinte minutos rondando una tienda sin comprar, mirando hacia los lados. ¿Qué harías?',
    candidate: 'Primero lo observo desde las cámaras sin que se dé cuenta. Si la conducta continúa, me acerco con normalidad. Si veo intención de robo, aviso por radio a mis compañeros. Nunca intervengo solo si hay riesgo.',
    criterion: 'situational_judgment',
    timestamp: '01:52',
  },
  {
    ana: 'Muy bien razonado. Una más: si un cliente se pone agresivo verbalmente, ¿qué haces?',
    candidate: 'Mantengo la calma, no subo el tono. Le explico la norma con educación. Si persiste, llamo a mi supervisor. No me engancho en discusiones.',
    criterion: 'situational_judgment',
    timestamp: '02:30',
  },
  {
    ana: '¿Por qué te interesa este puesto en concreto?',
    candidate: 'Me gusta la estabilidad de EULEN. El Glòries es un centro que conozco. Busco un contrato estable y poder optar a jefe de turno.',
    criterion: 'candidate_interest',
    timestamp: '03:10',
  },
  {
    ana: '¿Tienes alguna pregunta para mí?',
    candidate: '¿Se trabaja siempre en pareja o hay momentos en solitario? ¿Y cuál es el protocolo para incidencias graves de noche?',
    criterion: 'candidate_interest',
    timestamp: '03:45',
  },
  {
    ana: 'Los turnos nocturnos siempre van en pareja y hay sala de control 24h. Ha sido un placer, muchas gracias. Recibirás noticias pronto.',
    candidate: 'Gracias a usted, Ana. Ha sido muy agradable.',
    criterion: 'closing',
    timestamp: '04:10',
  },
];

export const simulatedCleaningInterview = [
  {
    ana: 'Hola, buenos días. Soy Ana de Grupo EULEN. Muchas gracias por atender esta entrevista. ¿Todo bien?',
    candidate: 'Sí, perfectamente. Estaba esperando con ganas.',
    criterion: 'closing',
    timestamp: '00:00',
  },
  {
    ana: '¿Tienes experiencia trabajando en limpieza de habitaciones en hoteles?',
    candidate: 'Sí, trabajé dos años en el Hotel Arts como camarera de pisos, y antes en un aparthotel en Sitges. Más de cuatro años en el sector.',
    criterion: 'experienciaHotelera',
    timestamp: '00:22',
  },
  {
    ana: '¿Cuántas habitaciones hacías en un turno normal?',
    candidate: 'Entre dieciséis y dieciocho en temporada alta. Aprendí a organizarme muy bien.',
    criterion: 'ritmoTrabajo',
    timestamp: '01:00',
  },
  {
    ana: 'El Meliá requiere estándares de lujo. ¿Cómo trabajas una suite?',
    candidate: 'Con una suite dedico más tiempo a los detalles: dobleces de toallas, presentación de amenities, preferencias del huésped en el sistema.',
    criterion: 'calidadStandards',
    timestamp: '01:35',
  },
  {
    ana: 'Situación: encuentras billetes en la mesita del huésped. ¿Qué haces?',
    candidate: 'No toco el dinero. Lo dejo como está, lo anoto en mi parte y aviso a gobernanta. Todo queda registrado.',
    criterion: 'actitud',
    timestamp: '02:10',
  },
  {
    ana: 'El horario es mañanas, 8 a 15h, con fines de semana rotativos. ¿Te encaja?',
    candidate: 'Sí, perfectamente. Ese horario me va muy bien.',
    criterion: 'disponibilidad',
    timestamp: '02:50',
  },
  {
    ana: '¿Alguna pregunta sobre el puesto?',
    candidate: '¿Cuántas personas hay en el equipo? ¿Se trabaja con carro propio?',
    criterion: 'actitud',
    timestamp: '03:20',
  },
  {
    ana: 'Doce personas en turno de mañana, cada una con su carro. La formación dura dos días. Ha sido un placer conocerte.',
    candidate: 'Gracias Ana, espero noticias.',
    criterion: 'closing',
    timestamp: '03:55',
  },
];

// Simulated scores after interview simulation completes
export const simulatedSecurityScore = {
  interviewScore: 81,
  interviewRecommendation: 'hire',
  interviewSummary: 'El candidato demuestra conocimiento sólido del trabajo de vigilancia con protocolo de desescalada correcto y experiencia relevante.',
  interviewScoreBreakdown: {
    tipValido: { score: 10, comment: 'TIP vigente confirmado hasta 2027.', transcriptRef: '00:00' },
    experiencia: { score: 8, comment: 'Experiencia relevante en centros comerciales.', transcriptRef: '00:28' },
    disponibilidad: { score: 10, comment: 'Disponibilidad total para turnos rotativos.', transcriptRef: '01:15' },
    criterioSituacional: { score: 7, comment: 'Protocolo correcto: observación, acercamiento, escalado.', transcriptRef: '01:52' },
    comunicacion: { score: 7, comment: 'Comunicación clara y directa.', transcriptRef: null },
    reliabilityBlock: {
      fiabilidad: { score: 8, comment: 'Historial laboral coherente.', transcriptRef: null },
      integridad: { score: 8, comment: 'Respuesta situacional apropiada.', transcriptRef: null },
      disciplina: { score: 8, comment: 'Menciona procedimientos de ronda.', transcriptRef: '00:28' },
      gestionConflictos: { score: 7, comment: 'Desescalada correcta pero algo genérica.', transcriptRef: '02:30' },
      motivacionReal: { score: 8, comment: 'Interés concreto con preguntas pertinentes.', transcriptRef: '03:45' },
    },
  },
  interviewAlerts: [],
  questionsForReviewer: ['Confirmar condiciones económicas y estructura de turnos.'],
};

export const simulatedCleaningScore = {
  interviewScore: 84,
  interviewRecommendation: 'hire',
  interviewSummary: 'La candidata demuestra experiencia sólida en hoteles de nivel, conoce los protocolos premium y se organiza eficientemente. Disponibilidad total confirmada.',
  interviewScoreBreakdown: {
    experienciaHotelera: { score: 9, comment: 'Experiencia en Hotel Arts y aparthotel, más de cuatro años.', transcriptRef: '00:22' },
    ritmoTrabajo: { score: 8, comment: 'Dieciséis a dieciocho habitaciones en temporada alta, buena organización.', transcriptRef: '01:00' },
    calidadStandards: { score: 9, comment: 'Conoce protocolos premium: dobleces, amenities, preferencias de huésped.', transcriptRef: '01:35' },
    actitud: { score: 8, comment: 'Integridad demostrada: no toca el dinero y lo registra de inmediato.', transcriptRef: '02:10' },
    disponibilidad: { score: 10, comment: 'Disponibilidad total para el horario propuesto.', transcriptRef: '02:50' },
    reliabilityBlock: {
      fiabilidad: { score: 8, comment: 'Experiencia continuada en el sector hotelero.', transcriptRef: null },
      integridad: { score: 9, comment: 'Respuesta ejemplar ante billetes del huésped.', transcriptRef: '02:10' },
      disciplina: { score: 9, comment: 'Describe método de organización con detalle.', transcriptRef: '01:00' },
      gestionConflictos: { score: 7, comment: 'Trato con huéspedes mencionado aunque sin situación concreta.', transcriptRef: null },
      motivacionReal: { score: 8, comment: 'Preguntas pertinentes sobre equipo y material de trabajo.', transcriptRef: '03:20' },
    },
  },
  interviewAlerts: [],
  questionsForReviewer: ['Verificar que el salario es competitivo con su puesto anterior.'],
};

export function getSimulatedInterview(jobId) {
  return jobId === 'job-001' ? simulatedSecurityInterview : simulatedCleaningInterview;
}

export function getSimulatedScore(jobId) {
  return jobId === 'job-001' ? simulatedSecurityScore : simulatedCleaningScore;
}
