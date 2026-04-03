export const STAGES = {
  NUEVO: 'nuevo',
  FILTRADO_IA: 'filtradoIA',
  ENTREVISTA_PENDIENTE: 'entrevistaPendiente',
  ENTREVISTADO: 'entrevistado',
  PUBLICADO: 'publicado'
};

export const STAGE_ORDER = [
  STAGES.NUEVO,
  STAGES.FILTRADO_IA,
  STAGES.ENTREVISTA_PENDIENTE,
  STAGES.ENTREVISTADO,
  STAGES.PUBLICADO
];

export const STAGE_LABELS = {
  [STAGES.NUEVO]: 'Recibidos',
  [STAGES.FILTRADO_IA]: 'Preselección IA',
  [STAGES.ENTREVISTA_PENDIENTE]: 'Pendientes de entrevista',
  [STAGES.ENTREVISTADO]: 'Entrevistas completadas',
  [STAGES.PUBLICADO]: 'En Taleo'
};

export const FUNNEL_STAGE_LABELS = {
  [STAGES.NUEVO]: 'Recibidos',
  [STAGES.FILTRADO_IA]: 'Preselección IA',
  [STAGES.ENTREVISTA_PENDIENTE]: 'Pendientes de entrevista',
  [STAGES.ENTREVISTADO]: 'Entrevistas completadas',
  [STAGES.PUBLICADO]: 'En Taleo'
};

export const FUNNEL_STAGE_DESCRIPTIONS = {
  [STAGES.NUEVO]: 'Candidatos importados de Infojobs pendientes de revisión inicial',
  [STAGES.FILTRADO_IA]: 'Currículums evaluados automáticamente por IA según requisitos del puesto',
  [STAGES.ENTREVISTA_PENDIENTE]: 'Candidatos preseleccionados con invitación enviada para entrevista',
  [STAGES.ENTREVISTADO]: 'Entrevistas completadas y disponibles para revisión de RRHH',
  [STAGES.PUBLICADO]: 'Candidaturas enviadas al sistema ATS (Taleo Oracle)'
};

export const STAGE_COLORS = {
  [STAGES.NUEVO]: '#8A93A8',
  [STAGES.FILTRADO_IA]: '#1032CF',
  [STAGES.ENTREVISTA_PENDIENTE]: '#D97706',
  [STAGES.ENTREVISTADO]: '#0D9488',
  [STAGES.PUBLICADO]: '#059669'
};

export const SCORING_CRITERIA = {
  'job-001': {
    label: 'Vigilante de Seguridad',
    dimensions: [
      { key: 'tipValido', label: 'TIP en vigor', weight: 25, description: 'Posee habilitación profesional vigente de seguridad privada' },
      { key: 'experiencia', label: 'Experiencia en seguridad', weight: 20, description: 'Años de experiencia en vigilancia, control de accesos o seguridad' },
      { key: 'disponibilidad', label: 'Disponibilidad horaria', weight: 20, description: 'Acepta turnos rotativos incluyendo noches y fines de semana' },
      { key: 'criterioSituacional', label: 'Criterio situacional', weight: 20, description: 'Capacidad para tomar decisiones correctas ante incidencias' },
      { key: 'comunicacion', label: 'Comunicación clara', weight: 15, description: 'Expresa ideas con claridad y mantiene calma en situaciones difíciles' }
    ]
  },
  'job-002': {
    label: 'Auxiliar de Limpieza',
    dimensions: [
      { key: 'experienciaHotelera', label: 'Exp. hotelera', weight: 30, description: 'Experiencia específica en limpieza hotelera y estándares de calidad' },
      { key: 'ritmoTrabajo', label: 'Ritmo y organización', weight: 25, description: 'Capacidad para gestionar carga de habitaciones eficientemente' },
      { key: 'disponibilidad', label: 'Disponibilidad finde', weight: 20, description: 'Disponible sábados, domingos y festivos sin restricciones' },
      { key: 'calidadStandards', label: 'Estándares de calidad', weight: 15, description: 'Conocimiento de protocolos de habitaciones VIP vs estándar' },
      { key: 'actitud', label: 'Actitud y motivación', weight: 10, description: 'Muestra interés genuino por el puesto y el sector' }
    ]
  }
};

export const EVALUATION_CRITERIA = ['jobFit', 'availability', 'experience', 'communication', 'motivation'];

export const CRITERIA_LABELS = {
  jobFit: 'Adecuación al puesto',
  availability: 'Disponibilidad',
  experience: 'Experiencia',
  communication: 'Comunicación',
  motivation: 'Motivación'
};

export const CRITERIA_SHORT_LABELS = {
  jobFit: 'Adecuación',
  availability: 'Disponibilidad',
  experience: 'Experiencia',
  communication: 'Comunicación',
  motivation: 'Motivación'
};
