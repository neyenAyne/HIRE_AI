export function getDefaultJobConfigs() {
  return {
    'job-001': {
      jobId: 'job-001',
      templateSettings: {
        language: 'es-es',
        tone: 'profesional',
        depth: 'estandar',
        legalGuardrails: true,
        askForClarifications: true,
        defaultInterviewLimit: 10,
        inviteExpiryDays: 5,
      },
      questions: [
        { id: 'q1', text: 'Buenos días, me llamo Ana y soy asistente de selección de Grupo EULEN. Antes de empezar, ¿puedes confirmarme que tienes el TIP de Seguridad Privada en vigor actualmente?', criterion: 'tip_verification', required: true },
        { id: 'q2', text: '¿Cuál ha sido tu experiencia más reciente relacionada con seguridad o vigilancia? Cuéntame brevemente en qué consistía tu trabajo.', criterion: 'relevant_experience', required: false },
        { id: 'q3', text: 'Este puesto requiere trabajar en turnos rotativos, incluyendo noches y fines de semana. ¿Tienes disponibilidad total para ese tipo de horario?', criterion: 'schedule_availability', required: false },
        { id: 'q4', text: 'Imagina que estás de guardia y observas a una persona que lleva más de diez minutos en el mismo sitio, mirando a otras personas de forma sospechosa. ¿Qué harías exactamente?', criterion: 'situational_judgment', required: false },
        { id: 'q5', text: '¿Tienes alguna pregunta sobre el puesto o las condiciones antes de terminar?', criterion: 'candidate_interest', required: false }
      ],
      skillDimensions: [
        { key: 'tipValido', label: 'TIP en vigor', weight: 25, description: 'Posee habilitación profesional vigente de seguridad privada', enabled: true },
        { key: 'experiencia', label: 'Experiencia en seguridad', weight: 20, description: 'Años de experiencia en vigilancia, control de accesos o seguridad', enabled: true },
        { key: 'disponibilidad', label: 'Disponibilidad horaria', weight: 20, description: 'Acepta turnos rotativos incluyendo noches y fines de semana', enabled: true },
        { key: 'criterioSituacional', label: 'Criterio situacional', weight: 20, description: 'Capacidad para tomar decisiones correctas ante incidencias', enabled: true },
        { key: 'comunicacion', label: 'Comunicación clara', weight: 15, description: 'Expresa ideas con claridad y mantiene calma en situaciones difíciles', enabled: true }
      ],
      reliabilityDimensions: [
        { key: 'fiabilidad', label: 'Fiabilidad', weight: 25, description: 'Probabilidad de asistir al trabajo regularmente y avisar ante imprevistos. Se infiere de la estabilidad laboral previa y cómo habla de sus compromisos.', enabled: true },
        { key: 'integridad', label: 'Integridad', weight: 25, description: 'Indicador de honestidad y comportamiento ético. Se infiere de cómo responde ante situaciones con conflicto de interés o dilemas morales.', enabled: true },
        { key: 'disciplina', label: 'Disciplina y autonomía', weight: 20, description: 'Capacidad de seguir protocolos y normas sin supervisión constante. Se infiere de cómo describe su forma de trabajar.', enabled: true },
        { key: 'gestionConflictos', label: 'Gestión de conflictos', weight: 15, description: 'Cómo reacciona ante situaciones tensas o clientes difíciles. Se infiere de la pregunta situacional.', enabled: true },
        { key: 'motivacionReal', label: 'Motivación real', weight: 15, description: 'Si el candidato quiere este trabajo de forma genuina. Se infiere de las preguntas que hace al final y de cómo habla del puesto.', enabled: true }
      ],
      hrContext: 'Puesto de vigilante de seguridad para centro comercial de alta afluencia. Priorizar candidatos con TIP vigente y experiencia en grandes superficies. El criterio situacional es clave — verificar que el candidato no escalaría innecesariamente ante situaciones ambiguas.'
    },
    'job-002': {
      jobId: 'job-002',
      templateSettings: {
        language: 'es-es',
        tone: 'profesional',
        depth: 'estandar',
        legalGuardrails: true,
        askForClarifications: true,
        defaultInterviewLimit: 8,
        inviteExpiryDays: 5,
      },
      questions: [
        { id: 'q1', text: 'Hola, soy Ana de Grupo EULEN. ¿Puedes contarme tu experiencia trabajando en limpieza hotelera? ¿En qué hoteles has trabajado y cuánto tiempo?', criterion: 'hotel_experience', required: true },
        { id: 'q2', text: 'En tu trabajo anterior, ¿cuántas habitaciones solías limpiar en un turno normal? ¿Cómo organizabas tu tiempo?', criterion: 'work_pace', required: false },
        { id: 'q3', text: 'El puesto incluye trabajar sábados, domingos y festivos. ¿Tienes disponibilidad completa para eso?', criterion: 'weekend_availability', required: false },
        { id: 'q4', text: '¿Has trabajado alguna vez con habitaciones de categoría superior o suites? ¿En qué se diferencia limpiarlas de una habitación estándar?', criterion: 'quality_standards', required: false },
        { id: 'q5', text: 'Este puesto requiere estar de pie y en movimiento durante turnos completos. ¿Tienes disponibilidad para ese ritmo de trabajo? ¿Tienes alguna pregunta sobre el puesto o las condiciones?', criterion: 'closing', required: false }
      ],
      skillDimensions: [
        { key: 'experienciaHotelera', label: 'Exp. hotelera', weight: 30, description: 'Experiencia específica en limpieza hotelera y estándares de calidad', enabled: true },
        { key: 'ritmoTrabajo', label: 'Ritmo y organización', weight: 25, description: 'Capacidad para gestionar carga de habitaciones eficientemente', enabled: true },
        { key: 'disponibilidad', label: 'Disponibilidad finde', weight: 20, description: 'Disponible sábados, domingos y festivos sin restricciones', enabled: true },
        { key: 'calidadStandards', label: 'Estándares de calidad', weight: 15, description: 'Conocimiento de protocolos de habitaciones VIP vs estándar', enabled: true },
        { key: 'actitud', label: 'Actitud y motivación', weight: 10, description: 'Muestra interés genuino por el puesto y el sector', enabled: true }
      ],
      reliabilityDimensions: [
        { key: 'fiabilidad', label: 'Fiabilidad', weight: 25, description: 'Regularidad en asistencia y compromiso con los horarios. Se infiere de la estabilidad laboral previa.', enabled: true },
        { key: 'integridad', label: 'Integridad', weight: 25, description: 'Respeto por la privacidad de los huéspedes y bienes en habitaciones. Se infiere de cómo habla de situaciones delicadas.', enabled: true },
        { key: 'disciplina', label: 'Autonomía y método', weight: 20, description: 'Capacidad de trabajar con independencia siguiendo estándares de calidad.', enabled: true },
        { key: 'gestionConflictos', label: 'Trato con personas', weight: 15, description: 'Cómo gestiona interacciones con huéspedes o quejas.', enabled: true },
        { key: 'motivacionReal', label: 'Motivación real', weight: 15, description: 'Interés genuino por el sector hotelero y el puesto.', enabled: true }
      ],
      hrContext: 'Puesto de limpieza hotelera en hotel 4 estrellas. Valorar especialmente la experiencia en habitaciones VIP y la disponibilidad total en fines de semana. El respeto por la intimidad de los huéspedes es un criterio diferencial.'
    }
  };
}
