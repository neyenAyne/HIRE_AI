import { Link, useNavigate } from 'react-router-dom';
import { getInitials } from '../../utils/formatters';
import { useApp } from '../../context/AppContext';

function getCardStyle(candidate, stageColor) {
  if (candidate.interviewRecommendation === 'hire')
    return { borderLeft: '3px solid #16A34A' };
  if (candidate.publishedToATS)
    return { borderLeft: '3px solid #16A34A', background: '#F0FDF4' };
  if (candidate.stage === 'entrevistaPendiente')
    return { borderLeft: '3px solid #D97706' };
  return { borderLeft: `3px solid ${stageColor}` };
}

function buildChips(candidate) {
  const chips = [];
  const isSecurityJob = candidate.jobId === 'job-001';

  if (isSecurityJob) {
    if (candidate.hasTIP) {
      chips.push({ label: '✓ TIP', type: 'ok' });
    } else {
      chips.push({ label: '✗ Sin TIP', type: 'bad' });
    }
    if (candidate.hasLicense) {
      chips.push({ label: '✓ Carnet B', type: 'ok' });
    } else {
      chips.push({ label: 'Sin carnet', type: 'neutral' });
    }
  }

  if (candidate.distanceKm > 25) {
    chips.push({ label: `↗ ${candidate.distanceKm}km`, type: 'amber' });
  }

  return chips;
}

function chipStyle(type) {
  switch (type) {
    case 'ok':
      return { background: 'var(--green-bg)', color: 'var(--green)', border: '1px solid var(--green)' };
    case 'bad':
      return { background: '#FEF2F2', color: '#DC2626', border: '1px solid #DC2626' };
    case 'amber':
      return { background: '#FFFBEB', color: '#D97706', border: '1px solid #D97706' };
    default:
      return { background: 'var(--bg-page)', color: 'var(--text-3)', border: '1px solid var(--border)' };
  }
}

function Chips({ candidate }) {
  const chips = buildChips(candidate);
  if (chips.length === 0) return null;
  return (
    <div className="card-chips">
      {chips.map((chip, i) => (
        <span key={i} className="card-chip" style={chipStyle(chip.type)}>
          {chip.label}
        </span>
      ))}
    </div>
  );
}

function ScoreBar({ score, color }) {
  return (
    <div className="card-score-row">
      <div className="card-bar-track">
        <div
          className="card-bar-fill"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
      <span className="card-score-num" style={{ color }}>
        {score}
      </span>
    </div>
  );
}

function RecommendationBadge({ value }) {
  if (!value) return null;
  const map = {
    hire: { label: 'Aprobado', style: { background: 'var(--green-bg)', color: 'var(--green)', border: '1px solid var(--green)' } },
    second_interview: { label: 'Revisión adicional', style: { background: 'var(--review-bg)', color: 'var(--review)', border: '1px solid var(--review-border)' } },
    discard: { label: 'No continúa', style: { background: 'var(--closed-bg)', color: 'var(--closed)', border: '1px solid var(--closed-border)' } },
  };
  const config = map[value];
  if (!config) return null;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        marginTop: 6,
        ...config.style,
      }}
    >
      {config.label}
    </span>
  );
}

// --- Stage content components ---

function StageNuevo({ candidate }) {
  return <Chips candidate={candidate} />;
}

function StageFiltradoIA({ candidate, onOpenDrawer, onSendToInterview, isFiltering, budgetPaused }) {
  const cardNavigate = useNavigate();
  const score = candidate.aiScore ?? null;
  const scoreColor =
    score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--yellow)' : 'var(--red)';

  return (
    <>
      {score !== null && <ScoreBar score={score} color={scoreColor} />}
      <Chips candidate={candidate} />
      <div className="card-actions" onClick={(e) => e.stopPropagation()}>
        {budgetPaused ? (
          <div style={{ flex: 1 }}>
            <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--yellow)' }}>
              Límite alcanzado
            </span>
            <span style={{ display: 'block', fontSize: 10, color: 'var(--text-3)', lineHeight: 1.3 }}>
              Amplía el límite en Ofertas activas
            </span>
          </div>
        ) : (
          <button
            className="btn btn-primary btn-sm card-action-btn"
            onClick={() => cardNavigate(
              `/entrevistas/simulacion?candidateId=${candidate.id}&jobId=${candidate.jobId}&mode=voice&autostart=true`
            )}
            disabled={isFiltering}
          >
            Entrevistar con Ana
          </button>
        )}
        <button
          className="btn btn-ghost btn-sm card-action-arrow"
          onClick={() => onOpenDrawer(candidate)}
          title="Ver perfil"
        >
          →
        </button>
      </div>
    </>
  );
}

function StageEntrevistaPendiente({ candidate, updateCandidate, addToast }) {
  const linkDate = candidate.interviewLinkSentAt
    ? new Date(candidate.interviewLinkSentAt)
    : null;
  const reminderDate = candidate.lastReminderSentAt
    ? new Date(candidate.lastReminderSentAt)
    : null;
  const sentDate = reminderDate || linkDate;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let dayCount = null;
  let sentLabel = null;
  let sentToday = false;

  if (linkDate) {
    const d = new Date(linkDate);
    d.setHours(0, 0, 0, 0);
    dayCount = Math.floor((today - d) / 86400000);
    sentLabel = linkDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  }
  if (sentDate) {
    const d = new Date(sentDate);
    d.setHours(0, 0, 0, 0);
    sentToday = Math.floor((today - d) / 86400000) === 0;
  }

  return (
    <>
      <Chips candidate={candidate} />
      {sentDate && (
        <div
          style={{
            background: '#FFFBEB',
            border: '1px solid #FDE68A',
            borderRadius: 6,
            padding: '6px 8px',
            marginBottom: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#D97706', flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: '#92400E', flex: 1 }}>
            Invitación enviada el {sentLabel}
          </span>
          {dayCount !== null && dayCount > 0 && (
            <span style={{ fontSize: 10, color: '#B45309', fontWeight: 600 }}>
              {dayCount}d
            </span>
          )}
        </div>
      )}
      <div className="card-actions" onClick={(e) => e.stopPropagation()}>
        <button
          className="btn btn-ghost btn-sm card-action-btn"
          disabled={sentToday}
          title={sentToday ? 'Ya se envió un recordatorio hoy' : 'Enviar recordatorio'}
          onClick={() => {
            updateCandidate(candidate.id, { lastReminderSentAt: new Date().toISOString() });
            addToast(`Recordatorio enviado a ${candidate.name}`, 'success');
          }}
        >
          Enviar recordatorio
        </button>
      </div>
    </>
  );
}

function StageEntrevistado({ candidate }) {
  const score = candidate.interviewScore ?? candidate.aiScore ?? null;
  const scoreColor =
    score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--yellow)' : 'var(--red)';

  return (
    <>
      {score !== null && (
        <>
          <div className="card-score-big-row">
            <span className="card-score-big" style={{ color: scoreColor }}>
              {score}
            </span>
            <span className="card-score-of">/100</span>
          </div>
          <ScoreBar score={score} color={scoreColor} />
        </>
      )}
      {candidate.interviewSummary && (
        <p className="card-summary">{candidate.interviewSummary}</p>
      )}
      <RecommendationBadge value={candidate.interviewRecommendation} />
      <div className="card-actions" onClick={(e) => e.stopPropagation()}>
        <Link
          to={`/candidato/${candidate.id}`}
          className="btn btn-primary btn-sm card-action-btn"
          onClick={(e) => e.stopPropagation()}
          style={{ justifyContent: 'center' }}
        >
          Ver resultado →
        </Link>
      </div>
    </>
  );
}

function StagePublicado({ candidate }) {
  return (
    <>
      {candidate.atsReference && (
        <div className="card-ats-ref">{candidate.atsReference}</div>
      )}
      <span className="card-ats-badge-inline">En Taleo</span>
    </>
  );
}

// --- Main component ---

export default function CandidateCard({
  candidate,
  stage,
  stageColor,
  onOpenDrawer,
  onSendToInterview,
  onDiscard,
  isFiltering,
  isSelected,
  onToggleSelect,
  hasSelection,
  privacyMode,
}) {
  const { getOrchestrationForJob, updateCandidate, addToast } = useApp();
  const orch = getOrchestrationForJob(candidate.jobId);
  const budgetPaused = orch?.mappingStatus === 'paused_limit';

  const cardStyle = getCardStyle(candidate, stageColor);

  const displayName = privacyMode
    ? candidate.name.split(' ').map(w => w[0] + '.').slice(0, 2).join(' ')
    : candidate.name;
  const displayCity = privacyMode ? '•••' : candidate.city;
  const displayDistance = privacyMode ? '— km' : `${candidate.distanceKm} km`;

  function renderStageContent() {
    switch (stage) {
      case 'nuevo':
        return <StageNuevo candidate={candidate} />;
      case 'filtradoIA':
        return (
          <StageFiltradoIA
            candidate={candidate}
            onOpenDrawer={onOpenDrawer}
            onSendToInterview={onSendToInterview}
            isFiltering={isFiltering}
            budgetPaused={budgetPaused}
          />
        );
      case 'entrevistaPendiente':
        return <StageEntrevistaPendiente candidate={candidate} updateCandidate={updateCandidate} addToast={addToast} />;
      case 'entrevistado':
        return <StageEntrevistado candidate={candidate} />;
      case 'publicado':
        return <StagePublicado candidate={candidate} />;
      default:
        return <Chips candidate={candidate} />;
    }
  }

  return (
    <div
      className="candidate-card"
      style={cardStyle}
      onClick={() => onOpenDrawer(candidate)}
    >
      {isFiltering && (
        <div className="card-filtering-overlay">
          <span className="card-spinner" />
        </div>
      )}

      <div className="card-header-row">
        <div className="card-avatar" style={{ background: 'var(--navy)' }}>
          {getInitials(candidate.name)}
        </div>
        <div className="card-info">
          <div className="card-name">{displayName}</div>
          <div className="card-meta">
            {displayCity} · {displayDistance}
          </div>
        </div>
      </div>

      {renderStageContent()}

      <style>{`
        .candidate-card {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 0 var(--radius) var(--radius) 0;
          padding: 12px;
          cursor: pointer;
          position: relative;
          transition: box-shadow var(--transition), transform var(--transition);
        }
        .candidate-card:hover {
          box-shadow: var(--shadow-md);
          transform: translateY(-1px);
        }
        .card-header-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }
        .card-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          color: white;
          font-size: 11px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .card-info {
          flex: 1;
          min-width: 0;
        }
        .card-name {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-1);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
        }
        .card-meta {
          font-size: 11px;
          color: var(--text-3);
        }
        .card-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-bottom: 6px;
        }
        .card-chip {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
        }
        .card-score-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }
        .card-bar-track {
          flex: 1;
          height: 4px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .card-bar-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 600ms ease-out;
        }
        .card-score-num {
          font-size: 13px;
          font-weight: 700;
          font-family: 'IBM Plex Mono', monospace;
          flex-shrink: 0;
        }
        .card-score-big-row {
          display: flex;
          align-items: baseline;
          gap: 4px;
          margin: 8px 0 4px;
        }
        .card-score-big {
          font-size: 28px;
          font-weight: 700;
          font-family: 'IBM Plex Mono', monospace;
          line-height: 1;
        }
        .card-score-of {
          font-size: 11px;
          color: var(--text-3);
        }
        .card-summary {
          font-size: 11px;
          color: var(--text-2);
          line-height: 1.45;
          margin-top: 5px;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        .card-actions {
          display: flex;
          gap: 6px;
          margin-top: 8px;
        }
        .card-action-btn {
          flex: 1;
          justify-content: center;
          font-size: 12px;
        }
        .card-action-arrow {
          flex-shrink: 0;
          padding: 5px 10px;
        }
        .card-ats-ref {
          font-size: 10px;
          color: var(--text-3);
          font-family: 'IBM Plex Mono', monospace;
          margin: 5px 0 3px;
        }
        .card-ats-badge-inline {
          display: inline-flex;
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          background: var(--green-bg);
          color: var(--green);
          border: 1px solid var(--green);
          margin-top: 4px;
        }
        .card-filtering-overlay {
          position: absolute;
          inset: 0;
          background: rgba(255, 255, 255, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: inherit;
          z-index: 5;
        }
        .card-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid var(--border);
          border-top-color: var(--blue);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
      `}</style>
    </div>
  );
}
