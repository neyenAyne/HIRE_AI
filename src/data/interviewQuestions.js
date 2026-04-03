export const securityQuestions = [
  {
    id: 1,
    text: 'Buenos días, me llamo Ana y soy asistente de selección de Grupo EULEN. Antes de empezar, ¿puedes confirmarme que tienes el TIP de Seguridad Privada en vigor actualmente?',
    criterion: 'tip_verification',
    followUpIf: (answer) => !answer.toLowerCase().includes('sí') && !answer.toLowerCase().includes('si')
  },
  {
    id: 2,
    text: 'Perfecto. ¿Cuál ha sido tu experiencia más reciente relacionada con seguridad o vigilancia? Cuéntame brevemente en qué consistía tu trabajo.',
    criterion: 'relevant_experience'
  },
  {
    id: 3,
    text: 'Este puesto requiere trabajar en turnos rotativos, incluyendo noches y fines de semana. ¿Tienes disponibilidad total para ese tipo de horario?',
    criterion: 'schedule_availability'
  },
  {
    id: 4,
    text: 'Imagina que estás de guardia y observas a una persona que lleva más de diez minutos en el mismo sitio, mirando a otras personas de forma sospechosa. ¿Qué harías exactamente?',
    criterion: 'situational_judgment'
  },
  {
    id: 5,
    text: '¿Tienes alguna pregunta sobre el puesto o las condiciones antes de terminar?',
    criterion: 'candidate_interest'
  }
];

export const cleaningQuestions = [
  {
    id: 1,
    text: 'Hola, soy Ana de Grupo EULEN. ¿Puedes contarme tu experiencia trabajando en limpieza hotelera? ¿En qué hoteles has trabajado y cuánto tiempo?',
    criterion: 'hotel_experience'
  },
  {
    id: 2,
    text: 'En tu trabajo anterior, ¿cuántas habitaciones solías limpiar en un turno normal? ¿Cómo organizabas tu tiempo?',
    criterion: 'work_pace'
  },
  {
    id: 3,
    text: 'El puesto incluye trabajar sábados, domingos y festivos. ¿Tienes disponibilidad completa para eso?',
    criterion: 'weekend_availability'
  },
  {
    id: 4,
    text: '¿Has trabajado alguna vez con habitaciones de categoría superior o suites? ¿En qué se diferencia limpiarlas de una habitación estándar?',
    criterion: 'quality_standards'
  },
  {
    id: 5,
    text: '¿Tienes alguna limitación física que debamos tener en cuenta, o alguna pregunta sobre el puesto?',
    criterion: 'closing'
  }
];

export function getQuestionsForJob(jobId) {
  return jobId === 'job-001' ? securityQuestions : cleaningQuestions;
}
