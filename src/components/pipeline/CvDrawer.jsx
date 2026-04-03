import { useEffect, useRef } from 'react';
import { X, Phone, Mail, MapPin, Calendar, Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import ScoreRing from '../ui/ScoreRing';
import { getInitials, getScoreColor, getScoreBgColor } from '../../utils/formatters';
import { STAGE_LABELS, STAGE_COLORS, STAGES, SCORING_CRITERIA } from '../../utils/constants';
import { useApp } from '../../context/AppContext';
import { getAuditTimelineDates } from '../../utils/auditTimeline';

export default function CvDrawer({
  candidate,
  job,
  isOpen,
  onClose,
  onSendToPreselection,
  onSendToInterview,
  onDiscard,
}) {
  const { getJobConfig, getOrchestrationForJob } = useApp();
  const drawerRef = useRef(null);

  const parseSalaryRange = (salaryText) => {
    if (!salaryText) return null;
    const matches = salaryText.match(/\d[\d.]*/g);
    if (!matches || matches.length < 2) return null;
    const values = matches.slice(0, 2).map(v => Number(v.replace(/\./g, '')));
    if (values.some(Number.isNaN)) return null;
    return { min: Math.min(...values), max: Math.max(...values) };
  };

  // Build label map for human-readable dimension names
  const jobConfig = candidate?.jobId ? getJobConfig(candidate.jobId) : null;
  const orch = candidate?.jobId ? getOrchestrationForJob(candidate.jobId) : null;
  const budgetPaused = orch?.mappingStatus === 'paused_limit';
  const labelMap = {};
  (jobConfig?.skillDimensions ?? SCORING_CRITERIA[candidate?.jobId]?.dimensions ?? [])
    .forEach(d => { labelMap[d.key] = d.label; });
  (jobConfig?.reliabilityDimensions ?? []).forEach(d => { labelMap[d.key] = d.label; });
  const fallbackLabels = {
    tipValido: 'TIP en vigor', experiencia: 'Experiencia', disponibilidad: 'Disponibilidad',
    criterioSituacional: 'Criterio situacional', comunicacion: 'Comunicación',
    experienciaHotelera: 'Exp. hotelera', ritmoTrabajo: 'Ritmo y organización',
    calidadStandards: 'Estándares de calidad', actitud: 'Actitud y motivación',
    fiabilidad: 'Fiabilidad', integridad: 'Integridad', disciplina: 'Disciplina y autonomía',
    gestionConflictos: 'Gestión de conflictos', motivacionReal: 'Motivación real',
  };

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!candidate) return null;

  const initials = getInitials(candidate.name);

  // Use interview data when available, otherwise fall back to AI data
  const hasInterviewScore = candidate.interviewScore != null;
  const displayScore = candidate.interviewScore ?? candidate.aiScore ?? null;
  const hasScore = displayScore != null;
  const scoreBreakdown = hasInterviewScore
    ? candidate.interviewScoreBreakdown
    : candidate.aiScoreBreakdown;

  const stageColor = STAGE_COLORS[candidate.stage];
  const stageLabel = STAGE_LABELS[candidate.stage];

  // Interview recommendation badge config
  const recommendationConfig = {
    hire: { label: 'Aprobado', color: 'var(--green)', bg: 'var(--green-bg)', border: 'var(--green)' },
    second_interview: { label: 'Revisión adicional', color: 'var(--review)', bg: 'var(--review-bg)', border: 'var(--review-border)' },
    discard: { label: 'No continúa', color: 'var(--closed)', bg: 'var(--closed-bg)', border: 'var(--closed-border)' },
  };
  const recConfig = candidate.interviewRecommendation
    ? recommendationConfig[candidate.interviewRecommendation] ?? null
    : null;

  const salaryFitLabel = {
    ok: 'Salario alineado',
    high: 'Salario a revisar',
    low: 'Salario por debajo del rango',
  };

  const salaryRange = parseSalaryRange(job?.salary);
  const salaryFitType = candidate.aiSalaryFit ?? (
    salaryRange && candidate.salaryExpectation != null
      ? candidate.salaryExpectation > salaryRange.max
        ? 'high'
        : candidate.salaryExpectation < salaryRange.min * 0.9
          ? 'low'
          : 'ok'
      : null
  );

  const distanceStatus = candidate.aiDistanceOk != null
    ? (candidate.aiDistanceOk ? 'ok' : 'review')
    : candidate.distanceKm != null
      ? candidate.distanceKm <= 20 ? 'ok' : 'review'
      : null;

  const availabilityStatus = candidate.aiAvailabilityOk != null
    ? (candidate.aiAvailabilityOk ? 'ok' : 'review')
    : typeof candidate.availability === 'string'
      ? candidate.availability.toLowerCase().includes('inmediata')
        ? 'ok'
        : candidate.availability.toLowerCase().includes('15 días')
          ? 'review'
          : null
      : null;

  const requirementsStatus = candidate.aiMeetsRequirements != null
    ? (candidate.aiMeetsRequirements ? 'ok' : 'fail')
    : candidate.jobId === 'job-001'
      ? (candidate.hasTIP && candidate.hasLicense ? 'ok' : 'fail')
      : null;

  const getPillStyle = (tone) => {
    if (tone === 'ok') return { background: 'var(--green-bg)', color: 'var(--green)', borderColor: 'var(--green)40' };
    if (tone === 'review') return { background: 'var(--yellow-bg)', color: 'var(--yellow)', borderColor: 'var(--yellow)' };
    if (tone === 'fail') return { background: 'var(--yellow-bg)', color: 'var(--yellow)', borderColor: 'var(--yellow)' };
    return { background: 'var(--bg-page)', color: 'var(--text-3)', borderColor: 'var(--border)' };
  };

  const criteriaPills = !hasInterviewScore ? [
    {
      key: 'salary',
      label: salaryFitType ? (salaryFitLabel[salaryFitType] || 'Salario por validar') : 'Salario por validar',
      tone: salaryFitType === 'ok' ? 'ok' : salaryFitType ? 'review' : 'neutral',
    },
    {
      key: 'distance',
      label: distanceStatus === 'ok' ? 'Distancia adecuada' : distanceStatus === 'review' ? 'Distancia a revisar' : 'Distancia por validar',
      tone: distanceStatus === 'ok' ? 'ok' : distanceStatus === 'review' ? 'review' : 'neutral',
      show: candidate.distanceKm != null,
    },
    {
      key: 'availability',
      label: availabilityStatus === 'ok' ? 'Disponibilidad confirmada' : availabilityStatus === 'review' ? 'Disponibilidad a revisar' : 'Disponibilidad por validar',
      tone: availabilityStatus === 'ok' ? 'ok' : availabilityStatus === 'review' ? 'review' : 'neutral',
    },
    {
      key: 'requirements',
      label: requirementsStatus === 'ok' ? 'Requisitos principales cumplidos' : requirementsStatus === 'fail' ? 'Requisitos principales pendientes' : 'Requisitos por validar',
      tone: requirementsStatus === 'ok' ? 'ok' : requirementsStatus === 'fail' ? 'fail' : 'neutral',
    },
  ].filter(pill => pill.show !== false) : [];

  const isPublishedStage = candidate.stage === STAGES.PUBLICADO;
  const isNewStage = candidate.stage === STAGES.NUEVO;
  const {
    importedAt,
    aiEvaluatedAt,
    interviewAt,
    approvalAt,
    atsAt,
  } = getAuditTimelineDates(candidate, job);

  const formatTimelineDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const processEvents = [
    {
      key: 'imported',
      label: `Importado desde Infojobs — ${job?.title ?? 'Candidatura'}`,
      date: importedAt,
      fallbackOrder: 1,
    },
    {
      key: 'preselection',
      label: candidate.aiScore != null
        ? `Preselección IA completada — Puntuación: ${candidate.aiScore}/100`
        : 'Preselección IA completada',
      date: aiEvaluatedAt,
      fallbackOrder: 2,
    },
    {
      key: 'interview',
      label: candidate.interviewCompletedAt || interviewAt
        ? `Entrevista completada — Duración: ${candidate.interviewDurationMinutes ?? '—'} min`
        : null,
      date: interviewAt,
      fallbackOrder: 3,
    },
    {
      key: 'approval',
      label: candidate.humanApprovedAt || approvalAt
        ? `Validación RRHH — ${candidate.humanApproved ? 'Aprobado para avanzar' : 'No continúa'}`
        : null,
      date: approvalAt,
      fallbackOrder: 4,
    },
    {
      key: 'ats',
      label: candidate.atsPublishedAt || atsAt
        ? `Envío a Taleo — ${candidate.atsReference ?? 'Referencia pendiente'}`
        : null,
      date: atsAt,
      fallbackOrder: 5,
    },
  ]
    .filter(event => event.label)
    .sort((a, b) => {
      const aTime = a.date ? new Date(a.date).getTime() : a.fallbackOrder;
      const bTime = b.date ? new Date(b.date).getTime() : b.fallbackOrder;
      return aTime - bTime;
    });

  return (
    <>
      {/* Backdrop */}
      <div
        className={`drawer-backdrop ${isOpen ? 'drawer-backdrop--visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        className={`cv-drawer ${isOpen ? 'cv-drawer--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={`Perfil de ${candidate.name}`}
      >
        {/* Header */}
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
            <div className="drawer-avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: 16, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {candidate.name}
              </h3>
              <span
                className="badge"
                style={{
                  background: `${stageColor}18`,
                  color: stageColor,
                  border: `1px solid ${stageColor}40`,
                  fontSize: 11,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: stageColor, display: 'inline-block' }} />
                {stageLabel}
              </span>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm drawer-close-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="drawer-body">
          {isPublishedStage ? (
            <>
              <section className="drawer-section drawer-section--ats">
                <div className="drawer-ats-header">
                  <h4 className="drawer-section-title">Resumen enviado a ATS</h4>
                  {candidate.atsReference && (
                    <span className="drawer-ats-ref">{candidate.atsReference}</span>
                  )}
                </div>
                <div className="drawer-ats-grid">
                  <div className="drawer-ats-item">
                    <div className="drawer-data-label">Sistema</div>
                    <div className="drawer-data-value">{candidate.atsSystem ?? 'Taleo Oracle'}</div>
                  </div>
                  <div className="drawer-ats-item">
                    <div className="drawer-data-label">Requisición</div>
                    <div className="drawer-data-value">{candidate.atsRequisitionId ?? '—'}</div>
                  </div>
                  <div className="drawer-ats-item">
                    <div className="drawer-data-label">Fecha de envío</div>
                    <div className="drawer-data-value">{formatTimelineDate(candidate.atsPublishedAt) ?? '—'}</div>
                  </div>
                  <div className="drawer-ats-item">
                    <div className="drawer-data-label">Validado por RRHH</div>
                    <div className="drawer-data-value">{candidate.humanApprovedBy ?? 'Equipo de RRHH'}</div>
                  </div>
                </div>
                {candidate.humanNote && (
                  <p className="drawer-ats-note">{candidate.humanNote}</p>
                )}
              </section>

              {hasScore && (
                <section className="drawer-section drawer-section--ai">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <h4 className="drawer-section-title">
                      <Sparkles size={14} color="var(--blue)" />
                      Resultado final del proceso
                    </h4>
                    {recConfig && (
                      <span
                        className="drawer-rec-badge"
                        style={{
                          background: recConfig.bg,
                          color: recConfig.color,
                          borderColor: recConfig.border,
                        }}
                      >
                        {recConfig.label}
                      </span>
                    )}
                  </div>
                  <div className="ai-eval-top">
                    <ScoreRing score={displayScore} size={80} strokeWidth={6} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {candidate.interviewSummary ? (
                        <p className="ai-summary">{candidate.interviewSummary}</p>
                      ) : candidate.aiSummary ? (
                        <p className="ai-summary">{candidate.aiSummary}</p>
                      ) : null}
                    </div>
                  </div>
                </section>
              )}

              <section className="drawer-section">
                <h4 className="drawer-section-title">Historial</h4>
                <div className="drawer-process-list">
                  {processEvents.map((event, index) => (
                    <div key={event.key} className="drawer-process-item">
                      <div className="drawer-process-marker" />
                      {index < processEvents.length - 1 && <div className="drawer-process-line" />}
                      <div className="drawer-process-content">
                        <div className="drawer-process-label">{event.label}</div>
                        {event.date && <div className="drawer-process-date">{formatTimelineDate(event.date)}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <>

          {/* Datos personales */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">Datos personales</h4>
            <div className="drawer-data-grid">
              <div className="drawer-data-item">
                <MapPin size={13} color="var(--text-3)" />
                <div>
                  <div className="drawer-data-label">Ciudad</div>
                  <div className="drawer-data-value">{candidate.city}</div>
                </div>
              </div>
              <div className="drawer-data-item">
                <Calendar size={13} color="var(--text-3)" />
                <div>
                  <div className="drawer-data-label">Edad</div>
                  <div className="drawer-data-value">{candidate.age} años</div>
                </div>
              </div>
              <div className="drawer-data-item">
                <MapPin size={13} color="var(--text-3)" />
                <div>
                  <div className="drawer-data-label">Distancia</div>
                  <div className="drawer-data-value">{candidate.distanceKm} km</div>
                </div>
              </div>
              <div className="drawer-data-item">
                <Briefcase size={13} color="var(--text-3)" />
                <div>
                  <div className="drawer-data-label">Disponibilidad</div>
                  <div className="drawer-data-value">{candidate.availability}</div>
                </div>
              </div>
              <div className="drawer-data-item">
                <Phone size={13} color="var(--text-3)" />
                <div>
                  <div className="drawer-data-label">Teléfono</div>
                  <div className="drawer-data-value">{candidate.phone}</div>
                </div>
              </div>
              <div className="drawer-data-item">
                <Mail size={13} color="var(--text-3)" />
                <div>
                  <div className="drawer-data-label">Email</div>
                  <div className="drawer-data-value" style={{ wordBreak: 'break-all' }}>{candidate.email}</div>
                </div>
              </div>
            </div>
          </section>

          {/* Experiencia laboral */}
          {candidate.experience.length > 0 && (
            <section className="drawer-section">
              <h4 className="drawer-section-title">
                <Briefcase size={14} />
                Experiencia laboral
              </h4>
              <div className="exp-timeline">
                {candidate.experience.map((exp, i) => (
                  <div key={i} className="exp-item">
                    <div className="exp-marker" />
                    {i < candidate.experience.length - 1 && <div className="exp-line" />}
                    <div className="exp-content">
                      <div className="exp-role">{exp.role}</div>
                      <div className="exp-company">{exp.company}</div>
                      <div className="exp-duration">{exp.duration}</div>
                      {exp.description && (
                        <div className="exp-description">{exp.description}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Formación */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">
              <GraduationCap size={14} />
              Formación
            </h4>
            <div style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-1)', fontWeight: 500 }}>
                {candidate.education.level}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-2)', marginLeft: 6 }}>
                — {candidate.education.details}
              </span>
            </div>
            {candidate.education.certifications.length > 0 && (
              <div className="cert-pills">
                {candidate.education.certifications.map((cert, i) => (
                  <span key={i} className="cert-pill">{cert}</span>
                ))}
              </div>
            )}
          </section>

          {/* Evaluación asistida / Resultado de entrevista */}
          {hasScore && (
            <section className="drawer-section drawer-section--ai">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <h4 className="drawer-section-title">
                  <Sparkles size={14} color="var(--blue)" />
                  {hasInterviewScore ? 'Resultado de entrevista' : 'Preselección IA'}
                </h4>
                {recConfig && (
                  <span
                    className="drawer-rec-badge"
                    style={{
                      background: recConfig.bg,
                      color: recConfig.color,
                      borderColor: recConfig.border,
                    }}
                  >
                    {recConfig.label}
                  </span>
                )}
              </div>
              <div className="ai-eval-top">
                <ScoreRing score={displayScore} size={80} strokeWidth={6} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {!hasInterviewScore && (
                    <div className="ai-summary-note">Análisis automático del CV recibido desde InfoJobs.</div>
                  )}
                  {hasInterviewScore && candidate.interviewSummary ? (
                    <p className="ai-summary">{candidate.interviewSummary}</p>
                  ) : candidate.aiSummary ? (
                    <p className="ai-summary">{candidate.aiSummary}</p>
                  ) : null}
                </div>
              </div>

              {/* Score breakdown when available */}
              {scoreBreakdown && Object.keys(scoreBreakdown).length > 0 && (
                <div className="drawer-breakdown">
                  {Object.entries(scoreBreakdown).map(([key, value]) => {
                    if (key === 'reliabilityBlock') return null;
                    if (value == null) return null;
                    const score = typeof value === 'object' ? value.score : value;
                    const comment = typeof value === 'object' ? value.comment : null;
                    if (score == null) return null;
                    const label = labelMap[key] ?? fallbackLabels[key] ?? key;
                    const pct = Math.min(100, Math.round((score / 10) * 100));
                    const barColor = score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
                    return (
                      <div key={key} className="breakdown-row">
                        <div className="breakdown-header">
                          <span className="breakdown-key">{label}</span>
                          <span className="breakdown-score mono" style={{ color: barColor }}>{score}/10</span>
                        </div>
                        <div className="breakdown-bar-track">
                          <div className="breakdown-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
                        </div>
                        {comment && <div className="breakdown-comment">{comment}</div>}
                      </div>
                    );
                  })}
                  {scoreBreakdown.reliabilityBlock && (
                    <>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                        Indicadores de idoneidad
                      </div>
                      {Object.entries(scoreBreakdown.reliabilityBlock).map(([key, value]) => {
                        if (value == null) return null;
                        const score = typeof value === 'object' ? value.score : value;
                        const comment = typeof value === 'object' ? value.comment : null;
                        if (score == null) return null;
                        const label = labelMap[key] ?? fallbackLabels[key] ?? key;
                        const pct = Math.min(100, Math.round((score / 10) * 100));
                        const barColor = score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
                        return (
                          <div key={key} className="breakdown-row">
                            <div className="breakdown-header">
                              <span className="breakdown-key">{label}</span>
                              <span className="breakdown-score mono" style={{ color: barColor }}>{score}/10</span>
                            </div>
                            <div className="breakdown-bar-track">
                              <div className="breakdown-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
                            </div>
                            {comment && <div className="breakdown-comment">{comment}</div>}
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}

              {!hasInterviewScore && (
                <div className="ai-criteria-grid">
                  {criteriaPills.map(pill => (
                    <div
                      key={pill.key}
                      className="ai-criteria-pill"
                      style={getPillStyle(pill.tone)}
                    >
                      {pill.label}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

            </>
          )}

        </div>

        {/* Action footer */}
        {!isPublishedStage && (
          <div className="drawer-footer">
            {isNewStage ? (
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => { onSendToPreselection(candidate); onClose(); }}
              >
                Enviar a preselección IA
              </button>
            ) : budgetPaused ? (
              <div style={{ flex: 1 }}>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--yellow)' }}>Límite alcanzado</span>
                <span style={{ display: 'block', fontSize: 11, color: 'var(--text-3)' }}>Amplía el límite en Ofertas activas</span>
              </div>
            ) : (
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => { onSendToInterview(candidate); onClose(); }}
                disabled={
                  candidate.stage === STAGES.ENTREVISTA_PENDIENTE ||
                  candidate.stage === STAGES.ENTREVISTADO
                }
              >
                Enviar a entrevista
              </button>
            )}
            <button
              className="btn"
              style={{ color: 'var(--text-2)', border: '1px solid var(--border-strong)', background: 'transparent' }}
              onClick={() => {
                onDiscard(candidate);
                onClose();
              }}
            >
              No continuar
            </button>
          </div>
        )}
      </div>

      <style>{`
        .drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,38,100,0.15);
          z-index: 200;
          opacity: 0;
          pointer-events: none;
          transition: opacity 200ms ease;
        }
        .drawer-backdrop--visible {
          opacity: 1;
          pointer-events: auto;
        }
        .cv-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 420px;
          max-width: 100vw;
          background: var(--bg-card);
          box-shadow: var(--shadow-lg);
          z-index: 201;
          display: flex;
          flex-direction: column;
          transform: translateX(100%);
          transition: transform 250ms cubic-bezier(0.4, 0, 0.2, 1);
        }
        .cv-drawer--open {
          transform: translateX(0);
        }
        .drawer-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 20px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .drawer-avatar {
          width: 48px;
          height: 48px;
          min-width: 48px;
          background: var(--navy);
          color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        .drawer-close-btn {
          color: var(--text-3);
          flex-shrink: 0;
          padding: 6px;
        }
        .drawer-close-btn:hover {
          color: var(--text-1);
          background: var(--bg-page);
        }
        .drawer-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .drawer-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .drawer-section--ats {
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 16px;
        }
        .drawer-section--ai {
          background: var(--blue-subtle);
          border: 1px solid var(--blue-pale);
          border-radius: var(--radius-lg);
          padding: 16px;
        }
        .drawer-section-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-1);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .drawer-data-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .drawer-data-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }
        .drawer-data-label {
          font-size: 11px;
          color: var(--text-3);
          line-height: 1.3;
        }
        .drawer-data-value {
          font-size: 13px;
          color: var(--text-1);
          font-weight: 500;
          line-height: 1.3;
        }
        .drawer-ats-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .drawer-ats-ref {
          font-size: 11px;
          font-weight: 700;
          color: var(--blue);
          background: var(--blue-pale);
          border: 1px solid var(--blue);
          border-radius: 999px;
          padding: 3px 10px;
          flex-shrink: 0;
        }
        .drawer-ats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px 16px;
        }
        .drawer-ats-item {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .drawer-ats-note {
          font-size: 12px;
          color: var(--text-2);
          line-height: 1.6;
          padding-top: 4px;
          border-top: 1px solid var(--border);
        }

        /* Experience timeline */
        .exp-timeline {
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .exp-item {
          position: relative;
          padding-left: 22px;
          padding-bottom: 16px;
        }
        .exp-item:last-child {
          padding-bottom: 0;
        }
        .exp-marker {
          position: absolute;
          left: 0;
          top: 4px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--navy);
          border: 2px solid var(--bg-card);
          box-shadow: 0 0 0 2px var(--navy);
          z-index: 1;
        }
        .exp-line {
          position: absolute;
          left: 4px;
          top: 16px;
          bottom: 0;
          width: 2px;
          background: var(--border);
        }
        .exp-content {
          padding-left: 4px;
        }
        .exp-role {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-1);
          line-height: 1.3;
        }
        .exp-company {
          font-size: 12px;
          color: var(--blue);
          margin-top: 1px;
        }
        .exp-duration {
          font-size: 11px;
          color: var(--text-3);
          margin-top: 2px;
        }
        .exp-description {
          font-size: 12px;
          color: var(--text-2);
          margin-top: 4px;
          line-height: 1.5;
        }

        /* Certifications */
        .cert-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .cert-pill {
          font-size: 12px;
          padding: 3px 10px;
          border-radius: 20px;
          border: 1px solid var(--border-strong);
          color: var(--text-2);
          background: var(--bg-card);
        }

        /* AI evaluation */
        .ai-eval-top {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }
        .ai-summary {
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.6;
          flex: 1;
          margin: 0;
        }
        .ai-summary-note {
          font-size: 11px;
          color: var(--text-3);
          line-height: 1.5;
        }
        .ai-criteria-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-auto-rows: 1fr;
          gap: 8px;
        }
        .ai-criteria-pill {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 56px;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.35;
          padding: 10px 12px;
          border-radius: var(--radius);
          border: 1px solid;
          text-align: center;
          text-wrap: balance;
        }

        /* Recommendation badge */
        .drawer-rec-badge {
          font-size: 11px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 20px;
          border: 1px solid;
          flex-shrink: 0;
          white-space: nowrap;
        }

        /* Score breakdown */
        .drawer-breakdown {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 4px;
        }
        .breakdown-row {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .breakdown-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .breakdown-key {
          font-size: 12px;
          color: var(--text-2);
          font-weight: 500;
          text-transform: lowercase;
        }
        .breakdown-score {
          font-size: 12px;
          font-weight: 700;
        }
        .breakdown-bar-track {
          width: 100%;
          height: 4px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .breakdown-bar-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 500ms ease-out;
        }
        .breakdown-comment {
          font-size: 11px;
          color: var(--text-3);
          line-height: 1.5;
          font-style: italic;
        }
        .drawer-process-list {
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .drawer-process-item {
          position: relative;
          padding-left: 22px;
          padding-bottom: 16px;
        }
        .drawer-process-item:last-child {
          padding-bottom: 0;
        }
        .drawer-process-marker {
          position: absolute;
          left: 0;
          top: 4px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--blue);
          border: 2px solid var(--bg-card);
          box-shadow: 0 0 0 2px var(--blue);
          z-index: 1;
        }
        .drawer-process-line {
          position: absolute;
          left: 4px;
          top: 16px;
          bottom: 0;
          width: 2px;
          background: var(--border);
        }
        .drawer-process-content {
          padding-left: 4px;
        }
        .drawer-process-label {
          font-size: 13px;
          color: var(--text-1);
          font-weight: 500;
          line-height: 1.4;
        }
        .drawer-process-date {
          font-size: 11px;
          color: var(--text-3);
          margin-top: 3px;
        }

        /* Footer */
        .drawer-footer {
          display: flex;
          gap: 10px;
          padding: 16px 20px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
          background: var(--bg-card);
        }
      `}</style>
    </>
  );
}
