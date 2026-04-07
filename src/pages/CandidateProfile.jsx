import { useState } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  HelpCircle,
  Info,
  Scale,
  Upload,
  CheckCircle,
  Mic,
  FileText,
  BarChart2,
  Download,
  Sparkles,
  Pencil,
  ChevronLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ScoreRing from '../components/ui/ScoreRing';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import PublishModal from '../components/candidate/PublishModal';
import NotesTab from '../components/candidate/NotesTab';
import { getInitials, getScoreColor, formatDate } from '../utils/formatters';
import { SCORING_CRITERIA } from '../utils/constants';
import { getAuditTimelineDates } from '../utils/auditTimeline';

// ── Recommendation badge ──────────────────────────────────────────────────────
function RecommendationBadge({ rec }) {
  if (rec === 'hire') return <span className="badge badge-success">Aprobado</span>;
  if (rec === 'second_interview') return <span className="badge badge-warning">Revisión adicional</span>;
  if (rec === 'discard') return <span className="badge badge-danger">No continúa</span>;
  return null;
}

// ── Score bar (6px tall, colored by score) ───────────────────────────────────
function ScoreBar({ score }) {
  const pct = (score / 10) * 100;
  const color = score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div className="cp-bar-wrap">
      <div className="cp-bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

// ── Left column: score + skill/reliability bars ───────────────────────────────
function LeftColumn({ candidate, skillDims, reliabilityDims, onTranscriptRef }) {
  const breakdown = candidate.interviewScoreBreakdown;
  const reliabilityData = breakdown?.reliabilityBlock ?? null;

  const hasInterviewScore = candidate.interviewScore !== null && candidate.interviewScore !== undefined;
  const hasAiScore = candidate.aiScore !== null && candidate.aiScore !== undefined;

  let ringScore = null;
  let ringLabel = null;

  if (hasInterviewScore) {
    ringScore = candidate.interviewScore;
    ringLabel = 'Valoración de entrevista';
  } else if (hasAiScore) {
    ringScore = candidate.aiScore;
    ringLabel = 'Valoración curricular';
  }

  return (
    <div className="cp-left">
      {/* Score ring */}
      <div className="cp-left-score-wrap">
        {ringScore !== null ? (
          <ScoreRing score={ringScore} size={88} strokeWidth={7} />
        ) : (
          <div className="cp-left-ring-empty">
            <svg width={88} height={88} viewBox="0 0 88 88">
              <circle cx={44} cy={44} r={40} fill="none" stroke="var(--border)" strokeWidth={7} />
            </svg>
            <span className="cp-left-ring-dash">—</span>
          </div>
        )}
        {ringLabel && <div className="cp-left-score-lbl">{ringLabel}</div>}
        {candidate.interviewRecommendation && (
          <div style={{ marginTop: 6 }}>
            <RecommendationBadge rec={candidate.interviewRecommendation} />
          </div>
        )}
      </div>

      {/* Skill dimensions */}
      {skillDims.length > 0 && breakdown && (
        <>
          <div className="cp-left-section-hdr">Requisitos del puesto</div>
          <div className="cp-left-dims">
            {skillDims.map(dim => {
              const entry = breakdown?.[dim.key];
              const score = entry?.score ?? 0;
              const scoreColor = score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
              return (
                <div key={dim.key} className="cp-left-dim-row">
                  <div className="cp-left-dim-top">
                    <span className="cp-left-dim-label">{dim.label}</span>
                    <span className="cp-left-dim-score mono" style={{ color: scoreColor }}>{score}/10</span>
                  </div>
                  <ScoreBar score={score} />
                  {entry?.comment && (
                    <p className="cp-left-dim-comment">{entry.comment}</p>
                  )}
                  {entry?.transcriptRef && (
                    <button
                      className="transcript-ref-chip"
                      onClick={() => onTranscriptRef(entry.transcriptRef)}
                    >
                      ▶ Min {entry.transcriptRef}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="cp-left-divider" />
        </>
      )}

      {/* Reliability dimensions */}
      {reliabilityData !== null && reliabilityDims.length > 0 && (
        <>
          <div className="cp-left-section-hdr" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span>Indicadores de idoneidad</span>
            <span className="cp-left-legal-chip">
              <Scale size={10} />
              No analiza voz · EU AI Act Art.5
            </span>
          </div>
          <div className="cp-left-dims">
            {reliabilityDims.map(dim => {
              const entry = reliabilityData?.[dim.key];
              const score = entry?.score ?? 0;
              const scoreColor = score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
              return (
                <div key={dim.key} className="cp-left-dim-row">
                  <div className="cp-left-dim-top">
                    <span className="cp-left-dim-label">{dim.label}</span>
                    <span className="cp-left-dim-score mono" style={{ color: scoreColor }}>{score}/10</span>
                  </div>
                  <ScoreBar score={score} />
                  {entry?.comment && (
                    <p className="cp-left-dim-comment">{entry.comment}</p>
                  )}
                  {entry?.transcriptRef && (
                    <button
                      className="transcript-ref-chip"
                      onClick={() => onTranscriptRef(entry.transcriptRef)}
                    >
                      ▶ Min {entry.transcriptRef}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ── Tab: CV completo ──────────────────────────────────────────────────────────
function TabCV({ candidate }) {
  return (
    <div className="cp-tab-cv">
      <div className="cp-cv-left">
        <div className="cp-section-title">Experiencia laboral</div>
        {candidate.experience.length === 0 ? (
          <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Sin experiencia registrada.</p>
        ) : (
          <div className="cp-timeline">
            {candidate.experience.map((exp, i) => (
              <div key={i} className="cp-tl-item">
                <div className="cp-tl-marker" />
                <div className="cp-tl-body">
                  <div className="cp-tl-company">{exp.company}</div>
                  <div className="cp-tl-role">{exp.role}</div>
                  <div className="cp-tl-duration">{exp.duration}</div>
                  {exp.description && <div className="cp-tl-desc">{exp.description}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="cp-cv-right">
        <div className="cp-section-title">Formación</div>
        <div className="cp-pills">
          <div className="cp-edu-pill">
            <div className="cp-pill-level">{candidate.education.level}</div>
            {candidate.education.details && (
              <div className="cp-pill-detail">{candidate.education.details}</div>
            )}
          </div>
        </div>

        {candidate.education.certifications && candidate.education.certifications.length > 0 && (
          <>
            <div className="cp-section-title" style={{ marginTop: 20 }}>Certificaciones</div>
            <div className="cp-pills">
              {candidate.education.certifications.map((cert, i) => (
                <div key={i} className="cp-cert-pill">{cert}</div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Tab: Entrevista ───────────────────────────────────────────────────────────
function TabInterview({ candidate, navigate }) {
  const transcript = candidate.interviewTranscript;

  if (!transcript || transcript.length === 0) {
    return (
      <EmptyState
        icon={Mic}
        title="Entrevista no realizada"
        description="Este candidato todavía no ha completado la entrevista con Ana."
        action={
          <Link to={`/entrevista/${candidate.id}`} className="btn btn-primary">
            <Mic size={15} />
            Ir a entrevista →
          </Link>
        }
      />
    );
  }

  const questionCount = transcript.filter(m => {
    const sp = m.speaker || m.role;
    return sp === 'ANA' || sp === 'ana';
  }).length;

  return (
    <div className="cp-tab-interview">
      {/* Stats line */}
      <div className="cp-int-header">
        <div className="cp-int-stat">
          <span className="cp-int-val">{questionCount}</span>
          <span className="cp-int-lbl">preguntas</span>
        </div>
        {candidate.interviewDurationMinutes != null && (
          <div className="cp-int-stat">
            <span className="cp-int-val">{candidate.interviewDurationMinutes} min</span>
            <span className="cp-int-lbl">duración</span>
          </div>
        )}
        {candidate.interviewCompletedAt && (
          <div className="cp-int-stat">
            <span className="cp-int-val">{formatDate(candidate.interviewCompletedAt)}</span>
            <span className="cp-int-lbl">fecha</span>
          </div>
        )}
      </div>

      {/* Simulated audio player */}
      <div className="interview-player">
        <button className="player-btn" disabled>▶</button>
        <div className="player-track">
          <div className="player-progress" style={{ width: '0%' }} />
        </div>
        <span className="player-time mono">{candidate.interviewDurationMinutes} min</span>
        <span className="player-note">Grabación no disponible en este entorno</span>
      </div>

      {/* Chat messages */}
      <div className="cp-int-chat">
        {transcript.map((msg, i) => {
          const sp = msg.speaker || msg.role;
          const isAna = sp === 'ANA' || sp === 'ana';
          const msgId = !isAna ? `msg-${msg.timestamp}` : undefined;
          return (
            <div
              key={i}
              id={msgId}
              className={`cp-int-row ${isAna ? 'cp-int-row-ana' : 'cp-int-row-cand'}`}
            >
              {isAna && <div className="cp-int-avatar">A</div>}
              <div className="cp-int-bubble-wrap">
                <div className={`cp-int-bubble ${isAna ? 'cp-int-bubble-ana' : 'cp-int-bubble-cand'}`}>
                  {msg.text}
                </div>
                {msg.timestamp && (
                  <div className={`cp-int-ts ${isAna ? '' : 'cp-int-ts-right'}`}>{msg.timestamp}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {(candidate.stage === 'filtradoIA' || candidate.stage === 'entrevistaPendiente') && (
        <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            style={{ background: 'var(--navy)', gap: 8, display: 'flex', alignItems: 'center' }}
            onClick={() => navigate(
              `/entrevistas/simulacion?candidateId=${candidate.id}&jobId=${candidate.jobId}&mode=voice&autostart=true`
            )}
          >
            <Mic size={16} />
            Entrevistar con Ana
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/entrevista/' + candidate.id)}
          >
            Sala de entrevista →
          </button>
        </div>
      )}
    </div>
  );
}

// ── Tab: Evaluación asistida (simplified — scores are in left column) ─────────
function TabEvaluation({ candidate }) {
  const hasData = candidate.interviewScore !== null && candidate.interviewScore !== undefined
    && candidate.interviewScoreBreakdown;

  if (!hasData) {
    return (
      <div className="cp-tab-eval">
        <EmptyState
          icon={BarChart2}
          title="Evaluación pendiente"
          description="Completa la entrevista para obtener la evaluación de IA."
        />
        <div className="cp-eval-skeleton">
          <Skeleton width="100%" height={120} borderRadius={8} />
          <Skeleton width="100%" height={80} borderRadius={8} />
          <Skeleton width="100%" height={80} borderRadius={8} />
        </div>
      </div>
    );
  }

  return (
    <div className="cp-tab-eval">
      {/* Legal disclaimer */}
      <div className="cp-eval-disclaimer">
        <strong>EVALUACIÓN GENERADA POR IA</strong> — Solo basada en contenido de respuestas.
        El tono de voz no fue analizado (Regl. IA UE Art.5)
      </div>

      {/* Executive summary */}
      {candidate.interviewSummary && (
        <p className="cp-eval-summary-text">{candidate.interviewSummary}</p>
      )}

      {/* Alerts */}
      {candidate.interviewAlerts && candidate.interviewAlerts.length > 0 && (
        <div className="cp-eval-alerts">
          <div className="cp-eval-alerts-hdr">
            <AlertTriangle size={16} style={{ color: 'var(--yellow)', flexShrink: 0 }} />
            <div className="cp-section-title" style={{ margin: 0 }}>Aspectos a revisar</div>
          </div>
          {candidate.interviewAlerts.map((alert, i) => (
            <div key={i} className="cp-alert-item">{alert}</div>
          ))}
        </div>
      )}

      {/* Reviewer questions */}
      {candidate.questionsForReviewer && candidate.questionsForReviewer.length > 0 && (
        <div className="cp-eval-questions">
          <div className="cp-eval-questions-hdr">
            <HelpCircle size={16} style={{ color: 'var(--blue)', flexShrink: 0 }} />
            <div className="cp-section-title" style={{ margin: 0 }}>Puntos para validación</div>
          </div>
          {candidate.questionsForReviewer.map((q, i) => (
            <div key={i} className="cp-reviewer-question">{q}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Audit log ─────────────────────────────────────────────────────────────────
function AuditLog({ candidate, job }) {
  const entries = [];
  const {
    importedAt,
    aiEvaluatedAt,
    interviewAt,
    approvalAt,
    atsAt,
  } = getAuditTimelineDates(candidate, job);

  if (candidate.jobId) {
    entries.push({
      icon: Download,
      color: 'var(--text-3)',
      date: importedAt,
      sortDate: importedAt,
      sortOrder: 1,
      description: `Importado desde Infojobs — ${job?.title || candidate.jobId}`,
    });
  }

  if (candidate.aiScore !== null && candidate.aiScore !== undefined) {
    entries.push({
      icon: Sparkles,
      color: 'var(--blue)',
      date: aiEvaluatedAt,
      sortDate: aiEvaluatedAt,
      sortOrder: 2,
      description: `Preseleccionado automáticamente — Puntuación: ${candidate.aiScore}/100`,
    });
  }

  if (candidate.interviewCompletedAt) {
    entries.push({
      icon: Mic,
      color: 'var(--navy)',
      date: candidate.interviewCompletedAt,
      sortDate: interviewAt,
      sortOrder: 3,
      description: `Entrevista completada — Duración: ${candidate.interviewDurationMinutes ?? '?'} min`,
    });
  }

  if (candidate.interviewScore !== null && candidate.interviewScore !== undefined) {
    const recMap = { hire: 'Aprobado', second_interview: 'Revisión adicional', discard: 'No continúa' };
    const recLabel = candidate.interviewRecommendation ? (recMap[candidate.interviewRecommendation] || candidate.interviewRecommendation) : '';
    entries.push({
      icon: Sparkles,
      color: 'var(--blue)',
      date: interviewAt,
      sortDate: interviewAt,
      sortOrder: 4,
      description: `Evaluación asistida generada — Puntuación: ${candidate.interviewScore}/100${recLabel ? ` — ${recLabel}` : ''}`,
    });
  }

  if (candidate.humanApprovedAt || approvalAt) {
    entries.push({
      icon: CheckCircle,
      color: 'var(--green)',
      date: approvalAt,
      sortDate: approvalAt,
      sortOrder: 5,
      description: `Revisión RRHH — Aprobado por ${candidate.humanApprovedBy || 'RRHH'}`,
    });
  }

  if (candidate.atsPublishedAt || atsAt) {
    entries.push({
      icon: Upload,
      color: 'var(--green)',
      date: atsAt,
      sortDate: atsAt,
      sortOrder: 6,
      description: `Publicado en ${candidate.atsSystem || 'ATS'} — REF: ${candidate.atsReference || '—'}`,
    });
  }

  if (candidate.notes && candidate.notes.length > 0) {
    candidate.notes.forEach(note => {
      entries.push({
        icon: Pencil,
        color: 'var(--text-3)',
        date: note.createdAt,
        sortDate: note.createdAt ? new Date(note.createdAt).getTime() : null,
        sortOrder: 7,
        description: `Nota añadida por ${note.author}`,
      });
    });
  }

  entries.sort((a, b) => {
    if (a.sortDate != null && b.sortDate != null && a.sortDate !== b.sortDate) {
      return a.sortDate - b.sortDate;
    }
    if (a.sortDate != null && b.sortDate == null) return -1;
    if (a.sortDate == null && b.sortDate != null) return 1;
    return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
  });

  return (
    <div className="cp-audit">
      <div className="cp-section-title">Historial</div>
      <div className="cp-audit-timeline">
        {entries.map((entry, i) => {
          const Icon = entry.icon;
          return (
            <div key={i} className="cp-audit-entry">
              <div className="cp-audit-left">
                <div className="cp-audit-dot" style={{ background: entry.color }} />
                {i < entries.length - 1 && <div className="cp-audit-line" />}
              </div>
              <div className="cp-audit-content">
                <Icon size={13} style={{ color: entry.color, flexShrink: 0, marginTop: 1 }} />
                <div className="cp-audit-text">
                  <span className="cp-audit-desc">{entry.description}</span>
                  {entry.date && (
                    <span className="cp-audit-date mono">{formatDate(entry.date)}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function CandidateProfile() {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const { getCandidate, getJob, updateCandidate, addToast, getJobConfig } = useApp();
  const [searchParams] = useSearchParams();

  const tabFromUrl = searchParams.get('tab');
  const initialTab =
    tabFromUrl === 'evaluacion' ? 'evaluation'
    : tabFromUrl === 'historial' || tabFromUrl === 'history' ? 'history'
    : tabFromUrl === 'notes' ? 'notes'
    : 'cv';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [publishOpen, setPublishOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null); // null | 'approve' | 'reject'

  const candidate = getCandidate(candidateId);
  const job = candidate ? getJob(candidate.jobId) : null;

  if (!candidate || !job) {
    return (
      <>
        <div className="cp-not-found">
          <p>Candidato no encontrado.</p>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>Volver</button>
        </div>
        <style>{`.cp-not-found { padding: 48px; display: flex; flex-direction: column; align-items: center; gap: 16px; }`}</style>
      </>
    );
  }

  const jobConfig = getJobConfig(candidate.jobId);
  const skillDims = jobConfig?.skillDimensions?.filter(d => d.enabled) ?? SCORING_CRITERIA[candidate.jobId]?.dimensions ?? [];
  const reliabilityDims = jobConfig?.reliabilityDimensions?.filter(d => d.enabled) ?? [];

  const tabs = [
    { id: 'cv', label: 'CV', Icon: FileText },
    { id: 'interview', label: 'Entrevista', Icon: Mic },
    { id: 'evaluation', label: 'Evaluación asistida', Icon: BarChart2 },
    { id: 'history', label: 'Historial', Icon: Info },
    { id: 'notes', label: 'Notas', Icon: Pencil },
  ];
  const isInterviewTab = activeTab === 'interview';

  // Header decision area logic
  const isPendingDecision = candidate.humanApproved === null && candidate.interviewScore !== null;

  const handleApprove = () => {
    updateCandidate(candidate.id, {
      humanApproved: true,
      humanApprovedAt: new Date().toISOString(),
      humanApprovedBy: 'Equipo de RRHH',
    });
    addToast(`${candidate.name} avanzada/o · Lista para publicar en Taleo`, 'success');
  };

  const handleDiscard = () => {
    updateCandidate(candidate.id, { humanApproved: false });
    addToast('Candidatura descartada. Quedará registrada en el historial.', 'info');
  };

  const handleConfirmAction = () => {
    if (confirmModal === 'approve') {
      handleApprove();
    } else if (confirmModal === 'reject') {
      handleDiscard();
    }
  };

  // Transcript ref chip handler: switches tab and scrolls to message
  const handleTranscriptRef = (ref) => {
    setActiveTab('interview');
    setTimeout(() => {
      document.getElementById(`msg-${ref}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  // Approved / published status badge for header
  function HeaderStatusBadge() {
    if (candidate.publishedToATS) {
      return (
        <span className="cp-hdr-status-badge cp-hdr-status-green">
          Publicado en {candidate.atsSystem || 'ATS'}
        </span>
      );
    }
    if (candidate.humanApproved === true) {
      return <span className="cp-hdr-status-badge cp-hdr-status-green">Aprobado por RRHH</span>;
    }
    if (candidate.humanApproved === false) {
      return <span className="cp-hdr-status-badge cp-hdr-status-neutral">No continúa</span>;
    }
    if (candidate.humanApproved === 'second') {
      return <span className="cp-hdr-status-badge cp-hdr-status-blue">Revisión adicional</span>;
    }
    return null;
  }

  return (
    <>
      <style>{`
        /* ── Layout ── */
        .cp-outer {
          display: flex;
          flex-direction: column;
          min-height: calc(100vh - var(--header-h, 56px) - 48px);
        }

        /* Flat header */
        .cp-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 24px;
          border-bottom: 1px solid var(--border);
          background: var(--bg-card, var(--bg));
          gap: 16px;
          flex-wrap: wrap;
        }
        .cp-hdr-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 0;
        }
        .cp-hdr-back {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: var(--text-3);
          text-decoration: none;
          flex-shrink: 0;
          transition: color var(--transition);
        }
        .cp-hdr-back:hover { color: var(--text-1); }
        .cp-hdr-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--navy);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .cp-hdr-info { min-width: 0; }
        .cp-hdr-name {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-1);
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cp-hdr-job {
          font-size: 13px;
          color: var(--text-2);
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cp-hdr-meta {
          font-size: 12px;
          color: var(--text-3);
        }
        .cp-hdr-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .cp-hdr-status-badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .cp-hdr-status-green {
          background: var(--green-bg, #f0fdf4);
          color: var(--green);
          border: 1px solid var(--green);
        }
        .cp-hdr-status-neutral {
          background: var(--closed-bg);
          color: var(--closed);
          border: 1px solid var(--closed-border);
        }
        .cp-hdr-status-blue {
          background: var(--review-bg);
          color: var(--review);
          border: 1px solid var(--review-border);
        }

        /* Two-column layout */
        .cp-layout {
          display: flex;
          gap: 0;
        }
        .cp-layout.cp-layout--interview {
          min-height: calc(100vh - var(--header-h, 56px) - 48px);
          flex: 1;
        }

        /* Left column */
        .cp-left {
          width: 340px;
          flex-shrink: 0;
          border-right: 1px solid var(--border);
          padding: 20px;
          overflow-y: auto;
          background: var(--bg-card, var(--bg));
        }
        .cp-left-score-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 8px 0 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border);
          gap: 6px;
        }
        .cp-left-ring-empty {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .cp-left-ring-dash {
          position: absolute;
          font-weight: 700;
          font-size: 22px;
          color: var(--text-3);
        }
        .cp-left-score-lbl {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          color: var(--text-3);
        }
        .cp-left-divider {
          height: 1px;
          background: var(--border);
          margin: 16px 0;
        }
        .cp-left-section-hdr {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: var(--text-3);
          margin-top: 4px;
          margin-bottom: 12px;
        }
        .cp-left-legal-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: var(--yellow-bg);
          color: var(--yellow);
          font-size: 10px;
          border-radius: 20px;
          padding: 2px 8px;
          font-weight: 500;
          text-transform: none;
          letter-spacing: 0;
        }
        .cp-left-dims {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .cp-left-dim-row {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .cp-left-dim-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .cp-left-dim-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-2);
        }
        .cp-left-dim-score {
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .cp-bar-wrap {
          height: 6px;
          background: var(--border);
          border-radius: 3px;
          overflow: hidden;
        }
        .cp-bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 600ms ease-out;
        }
        .cp-left-dim-comment {
          font-size: 11px;
          color: var(--text-3);
          font-style: italic;
          line-height: 1.5;
          margin: 0;
        }
        .transcript-ref-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: var(--blue-subtle);
          color: var(--blue);
          border: 1px solid var(--blue-pale);
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 8px;
          cursor: pointer;
          align-self: flex-start;
          transition: background var(--transition);
        }
        .transcript-ref-chip:hover {
          background: var(--blue-pale);
        }

        /* Right column */
        .cp-right {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          background: var(--bg-page, var(--bg));
        }

        /* Tab bar */
        .cp-tabs-bar {
          display: flex;
          align-items: center;
          background: var(--bg-card, var(--bg));
          border-bottom: 1px solid var(--border);
          padding: 0 8px;
        }
        .cp-tab-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 12px 16px;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-3);
          border: none;
          border-bottom: 2px solid transparent;
          background: none;
          cursor: pointer;
          transition: color var(--transition), border-color var(--transition);
          margin-bottom: -1px;
          white-space: nowrap;
        }
        .cp-tab-btn:hover { color: var(--text-2); }
        .cp-tab-btn.active {
          color: var(--blue);
          border-bottom-color: var(--blue);
        }
        .tab-count {
          font-size: 11px;
          color: var(--blue);
          font-weight: 600;
          margin-left: 2px;
        }
        .cp-tab-panel {
          padding: 20px 24px;
          animation: fadeIn 150ms ease;
        }
        .cp-tab-panel.cp-tab-panel--interview {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
        }

        /* Common */
        .cp-section-title {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: var(--text-3);
          margin-bottom: 12px;
        }

        /* CV tab */
        .cp-tab-cv {
          display: grid;
          grid-template-columns: 60% 1fr;
          gap: 28px;
        }
        .cp-timeline {
          border-left: 2px solid var(--border);
          padding-left: 20px;
          margin-left: 5px;
          display: flex;
          flex-direction: column;
        }
        .cp-tl-item {
          position: relative;
          padding-bottom: 24px;
        }
        .cp-tl-item:last-child { padding-bottom: 0; }
        .cp-tl-marker {
          position: absolute;
          left: -26px;
          top: 4px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--navy);
        }
        .cp-tl-company { font-size: 15px; font-weight: 600; color: var(--text-1); }
        .cp-tl-role { font-size: 14px; color: var(--text-2); }
        .cp-tl-duration { font-size: 12px; color: var(--text-3); margin-bottom: 4px; }
        .cp-tl-desc { font-size: 13px; color: var(--text-2); line-height: 1.6; }
        .cp-pills { display: flex; flex-wrap: wrap; gap: 8px; }
        .cp-edu-pill {
          border: 1.5px solid var(--border-strong);
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 13px;
        }
        .cp-pill-level { font-weight: 600; color: var(--text-1); }
        .cp-pill-detail { font-size: 12px; color: var(--text-3); }
        .cp-cert-pill {
          border: 1.5px solid var(--border-strong);
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 12px;
          color: var(--text-2);
          line-height: 1.4;
        }

        /* Interview tab */
        .cp-tab-interview {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .cp-int-header {
          display: flex;
          gap: 24px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--border);
        }
        .cp-int-stat { display: flex; flex-direction: column; gap: 2px; }
        .cp-int-val { font-size: 15px; font-weight: 700; color: var(--text-1); }
        .cp-int-lbl { font-size: 11px; color: var(--text-3); }

        /* Audio player */
        .interview-player {
          display: flex;
          align-items: center;
          gap: 10px;
          background: var(--bg-card, var(--bg));
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 10px 14px;
        }
        .player-btn {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: var(--border);
          color: var(--text-3);
          border: none;
          cursor: not-allowed;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          flex-shrink: 0;
        }
        .player-track {
          flex: 1;
          height: 4px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .player-progress {
          height: 100%;
          background: var(--blue);
          border-radius: 2px;
        }
        .player-time {
          font-size: 12px;
          color: var(--text-3);
          flex-shrink: 0;
        }
        .player-note {
          font-size: 11px;
          color: var(--text-3);
          font-style: italic;
          flex-shrink: 0;
        }

        .cp-int-chat {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding-right: 4px;
        }
        .cp-int-row { display: flex; align-items: flex-start; gap: 8px; }
        .cp-int-row-ana { align-self: flex-start; max-width: 80%; }
        .cp-int-row-cand {
          align-self: flex-end;
          flex-direction: row-reverse;
          max-width: 80%;
        }
        .cp-int-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--navy);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .cp-int-bubble-wrap {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .cp-int-bubble { padding: 10px 14px; font-size: 14px; line-height: 1.6; }
        .cp-int-bubble-ana {
          background: var(--blue-pale);
          border-radius: 0 8px 8px 8px;
          color: var(--navy);
        }
        .cp-int-bubble-cand {
          background: var(--bg, #fff);
          border: 1px solid var(--border);
          border-radius: 8px 0 8px 8px;
          color: var(--text-2);
        }
        .cp-int-ts {
          font-size: 10px;
          color: var(--text-3);
          font-family: 'IBM Plex Mono', monospace;
          padding-left: 2px;
        }
        .cp-int-ts-right { text-align: right; padding-left: 0; padding-right: 2px; }

        /* Evaluation tab */
        .cp-tab-eval {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .cp-eval-disclaimer {
          background: var(--blue-pale);
          border-left: 3px solid var(--blue);
          border-radius: var(--radius);
          padding: 10px 14px;
          font-size: 12px;
          color: var(--text-2);
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .cp-eval-summary-text {
          font-size: 14px;
          color: var(--text-2);
          line-height: 1.7;
          margin: 0;
        }
        .cp-eval-alerts {
          background: var(--yellow-bg);
          border-left: 3px solid var(--yellow);
          border-radius: 0 var(--radius) var(--radius) 0;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cp-eval-alerts-hdr {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 2px;
        }
        .cp-alert-item {
          font-size: 13px;
          color: var(--yellow);
          padding-left: 4px;
        }
        .cp-alert-item::before { content: '· '; font-weight: 700; }
        .cp-eval-questions {
          background: var(--blue-subtle);
          border-radius: var(--radius);
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cp-eval-questions-hdr {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 2px;
        }
        .cp-reviewer-question {
          font-size: 13px;
          color: var(--text-2);
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 10px 14px;
          line-height: 1.6;
        }
        .cp-eval-skeleton {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 8px;
        }

        /* Audit log */
        .cp-audit {
          padding: 0;
          background: transparent;
        }
        .cp-audit-timeline {
          display: flex;
          flex-direction: column;
        }
        .cp-audit-entry {
          display: flex;
          gap: 0;
          position: relative;
        }
        .cp-audit-left {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 24px;
          flex-shrink: 0;
          margin-right: 12px;
        }
        .cp-audit-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
          margin-top: 3px;
        }
        .cp-audit-line {
          flex: 1;
          width: 2px;
          background: var(--border);
          margin: 4px 0;
          min-height: 20px;
        }
        .cp-audit-content {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding-bottom: 16px;
          flex: 1;
        }
        .cp-audit-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .cp-audit-desc {
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.5;
        }
        .cp-audit-date {
          font-size: 11px;
          color: var(--text-3);
        }

        /* Utility */
        .mono { font-family: 'IBM Plex Mono', monospace; }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Mobile: stack columns */
        @media (max-width: 900px) {
          .cp-layout {
            flex-direction: column;
          }
          .cp-left {
            width: 100%;
            border-right: none;
            border-bottom: 1px solid var(--border);
          }
          .cp-tab-cv {
            grid-template-columns: 1fr;
          }
          .cp-hdr-name { font-size: 16px; }
        }

        /* Confirmation modal */
        .cp-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,38,100,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 600;
        }
        .cp-modal {
          background: var(--bg);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border);
          padding: 24px;
          width: min(460px, 90vw);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .cp-modal-title { margin: 0; font-size: 16px; font-weight: 700; color: var(--navy); }
        .cp-modal-body { margin: 0; font-size: 14px; color: var(--text-2); line-height: 1.6; }
        .cp-modal-footer { display: flex; justify-content: flex-end; gap: 8px; }
        .btn-danger {
          background: var(--red);
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: var(--radius);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
        }
        .btn-danger:hover { opacity: 0.9; }
      `}</style>

      <div className="cp-outer">
        {/* Flat header */}
        <div className="cp-header">
          <div className="cp-hdr-left">
            <Link to={`/oferta/${candidate.jobId}`} className="cp-hdr-back">
              <ChevronLeft size={16} />
              Volver
            </Link>
            <div className="cp-hdr-avatar">{getInitials(candidate.name)}</div>
            <div className="cp-hdr-info">
              <div className="cp-hdr-name">{candidate.name}</div>
              <div className="cp-hdr-job">{job.title}</div>
              <div className="cp-hdr-meta">{candidate.city}{candidate.distanceKm != null ? ` · ${candidate.distanceKm} km` : ''}</div>
            </div>
          </div>

          <div className="cp-hdr-right">
            {isPendingDecision ? (
              <>
                <button
                  className="btn btn-sm"
                  style={{ background: '#16A34A', color: '#fff', border: 'none' }}
                  onClick={() => setConfirmModal('approve')}
                >
                  Avanzar candidatura
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: 'transparent', color: 'var(--text-2)', border: '1px solid var(--border-strong)' }}
                  onClick={() => setConfirmModal('reject')}
                >
                  Descartar candidatura
                </button>
              </>
            ) : (
              <HeaderStatusBadge />
            )}
            {candidate.humanApproved === true && !candidate.publishedToATS && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setPublishOpen(true)}
              >
                <Upload size={13} />
                Enviar a ATS
              </button>
            )}
          </div>
        </div>

        {/* Two-column layout */}
        <div className={`cp-layout ${isInterviewTab ? 'cp-layout--interview' : ''}`}>
          {/* Left column */}
          <LeftColumn
            candidate={candidate}
            skillDims={skillDims}
            reliabilityDims={reliabilityDims}
            onTranscriptRef={handleTranscriptRef}
          />

          {/* Right column */}
          <div className="cp-right">
            {/* Tab bar */}
            <div className="cp-tabs-bar">
              {tabs.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  className={`cp-tab-btn ${activeTab === id ? 'active' : ''}`}
                  onClick={() => setActiveTab(id)}
                >
                  <Icon size={13} />
                  {label}
                  {id === 'notes' && (candidate.notes?.length > 0) && (
                    <span className="tab-count">({candidate.notes.length})</span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className={`cp-tab-panel ${isInterviewTab ? 'cp-tab-panel--interview' : ''}`}>
              {activeTab === 'cv' && <TabCV candidate={candidate} />}
              {activeTab === 'interview' && <TabInterview candidate={candidate} navigate={navigate} />}
              {activeTab === 'evaluation' && <TabEvaluation candidate={candidate} />}
              {activeTab === 'history' && <AuditLog candidate={candidate} job={job} />}
              {activeTab === 'notes' && <NotesTab candidate={candidate} />}
            </div>
          </div>
        </div>
      </div>

      {/* Publish modal */}
      <PublishModal
        isOpen={publishOpen}
        onClose={() => setPublishOpen(false)}
        candidate={candidate}
        job={job}
      />

      {/* Confirmation modal */}
      {confirmModal && (
        <div className="cp-modal-backdrop" onClick={() => setConfirmModal(null)}>
          <div className="cp-modal" onClick={e => e.stopPropagation()}>
            <h3 className="cp-modal-title">
              {confirmModal === 'approve' ? 'Avanzar candidatura' : 'Descartar candidatura'}
            </h3>
            <p className="cp-modal-body">
              {confirmModal === 'approve'
                ? `Vas a validar esta candidatura para que continúe en el proceso de selección para ${job?.title}. Pasará a estar lista para su publicación en Taleo.`
                : `Vas a cerrar esta candidatura para la oferta actual. Esta acción dejará constancia de la decisión de RRHH en el historial del proceso de selección.`}
            </p>
            <div className="cp-modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmModal(null)}>Cancelar</button>
              <button
                className={`btn btn-sm ${confirmModal === 'approve' ? 'btn-primary' : 'btn-danger'}`}
                onClick={() => { handleConfirmAction(); setConfirmModal(null); }}
              >
                {confirmModal === 'approve' ? 'Avanzar candidatura' : 'Descartar candidatura'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
