import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SCORING_CRITERIA } from '../../utils/constants';
import { getInitials } from '../../utils/formatters';
import ScoreRing from '../ui/ScoreRing';
import RadarChart from '../ui/RadarChart';

function getDimensionScore(candidate, dimKey) {
  return (
    candidate.interviewScoreBreakdown?.[dimKey]?.score ??
    candidate.aiScoreBreakdown?.[dimKey] ??
    0
  );
}

function getReliabilityScore(candidate, dimKey) {
  return candidate.interviewScoreBreakdown?.reliabilityBlock?.[dimKey]?.score ?? null;
}

function DimensionBar({ score }) {
  const color =
    score >= 8 ? 'var(--green)' : score >= 5 ? 'var(--yellow)' : 'var(--red)';
  return (
    <div
      style={{
        height: 6,
        borderRadius: 3,
        background: 'var(--border)',
        marginTop: 4,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${(score / 10) * 100}%`,
          background: color,
          borderRadius: 3,
          transition: 'width 600ms ease-out',
        }}
      />
    </div>
  );
}

function RecommendationBadge({ recommendation }) {
  if (!recommendation) return null;
  const map = {
    hire: { label: 'Aprobado', color: 'var(--green)', bg: 'var(--green-bg)' },
    second_interview: { label: 'Revisión adicional', color: 'var(--review)', bg: 'var(--review-bg)' },
    discard: { label: 'No continúa', color: 'var(--closed)', bg: 'var(--closed-bg)' },
  };
  const style = map[recommendation];
  if (!style) return null;
  return (
    <span
      style={{
        display: 'inline-block',
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.color}`,
        borderRadius: 10,
        padding: '2px 10px',
        fontSize: 12,
        fontWeight: 600,
        marginTop: 6,
      }}
    >
      {style.label}
    </span>
  );
}

function CandidateColumn({ candidate, dimensions, reliabilityDimensions, showReliabilitySection, isBest, onApprove }) {
  const score = candidate.interviewScore ?? candidate.aiScore ?? 0;
  const initials = getInitials(candidate.name);

  const radarData = dimensions.map((dim) => ({
    label: dim.label,
    value: getDimensionScore(candidate, dim.key),
  }));

  const canApprove =
    candidate.humanApproved !== true &&
    candidate.interviewScore != null;

  return (
    <div
      className="comp-col"
      style={{
        border: isBest ? '2px solid var(--blue)' : '1px solid transparent',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: 'var(--bg-card)',
        position: 'relative',
      }}
    >
      {/* Best badge */}
      {isBest && (
        <div style={{ padding: '6px 16px 0', textAlign: 'center' }}>
          <span
            style={{
              display: 'inline-block',
              background: 'var(--blue-pale)',
              color: 'var(--blue)',
              borderRadius: 10,
              padding: '2px 10px',
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            Mejor puntuación
          </span>
        </div>
      )}

      {/* 1. Identity */}
      <div className="comp-section" style={{ textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--navy)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            fontWeight: 700,
            margin: '0 auto 10px',
          }}
        >
          {initials}
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
          {candidate.name}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-3)' }}>{candidate.city}</div>
        {candidate.distanceKm != null && (
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
            {candidate.distanceKm} km del centro
          </div>
        )}
      </div>

      {/* 2. Score */}
      <div className="comp-section" style={{ textAlign: 'center' }}>
        <ScoreRing score={score} size={72} />
        <RecommendationBadge recommendation={candidate.interviewRecommendation} />
      </div>

      {/* 3. Dimensions */}
      <div className="comp-section">
        {dimensions.map((dim) => {
          const dimScore = getDimensionScore(candidate, dim.key);
          return (
            <div key={dim.key} style={{ marginBottom: 10 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                }}
              >
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{dim.label}</span>
                <span
                  className="mono"
                  style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-1)' }}
                >
                  {dimScore}/10
                </span>
              </div>
              <DimensionBar score={dimScore} />
            </div>
          );
        })}
      </div>

      {/* 4. Radar chart */}
      <div className="comp-section" style={{ display: 'flex', justifyContent: 'center' }}>
        <RadarChart data={radarData} size={140} maxValue={10} />
      </div>

      {/* 5. Summary */}
      {(candidate.interviewSummary || candidate.aiSummary) && (
        <div className="comp-section">
          <div
            style={{
              fontSize: 13,
              color: 'var(--text-2)',
              lineHeight: 1.5,
            }}
          >
            {candidate.interviewSummary || candidate.aiSummary}
          </div>
        </div>
      )}

      {/* Codex audit fix: compact reliability block so the comparator reflects the richer interview scoring model. */}
      {showReliabilitySection && (
        <div className="comp-section">
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
            Indicadores de idoneidad
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {reliabilityDimensions.map((dim) => {
              const dimScore = getReliabilityScore(candidate, dim.key);
              if (dimScore == null) return null;
              return (
                <div key={dim.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{dim.label}</span>
                    <span className="mono" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-1)' }}>
                      {dimScore}/10
                    </span>
                  </div>
                  <DimensionBar score={dimScore} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Alerts */}
      {candidate.interviewAlerts?.length > 0 && (
        <div className="comp-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {candidate.interviewAlerts.map((alert, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'var(--yellow-bg)',
                  color: 'var(--yellow)',
                  border: '1px solid var(--yellow)',
                  borderRadius: 8,
                  padding: '4px 10px',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                <AlertTriangle size={12} />
                {alert}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 7. Experience */}
      {candidate.experience?.length > 0 && (
        <div className="comp-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {candidate.experience.map((exp, i) => (
              <div key={i} style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.4 }}>
                <span style={{ fontWeight: 500, color: 'var(--text-1)' }}>{exp.company}</span>
                {' · '}
                {exp.role}
                {exp.duration ? ` · ${exp.duration}` : ''}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Notes chip */}
      {candidate.notes?.length > 0 && (
        <div className="comp-section">
          <Link
            to={`/candidato/${candidate.id}?tab=notes`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--blue-pale)',
              color: 'var(--blue)',
              borderRadius: 8,
              padding: '4px 10px',
              fontSize: 12,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            {candidate.notes.length} nota{candidate.notes.length !== 1 ? 's' : ''} interna{candidate.notes.length !== 1 ? 's' : ''}
          </Link>
        </div>
      )}

      {/* 9. Actions */}
      <div className="comp-section comp-section--last" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {canApprove && (
          <button
            className="btn btn-primary btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => onApprove(candidate.id)}
          >
            Aprobar candidato
          </button>
        )}
        <Link
          to={`/candidato/${candidate.id}`}
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', justifyContent: 'center', textAlign: 'center' }}
        >
          Ver perfil completo →
        </Link>
      </div>
    </div>
  );
}

export default function ComparatorModal({ isOpen, onClose, candidateIds, jobId }) {
  const { getCandidate, getJob, updateCandidate, addToast, getJobConfig } = useApp();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const job = getJob(jobId);
  const candidates = candidateIds
    .map((id) => getCandidate(id))
    .filter(Boolean);

  const jobConfig = getJobConfig(jobId);
  const dimensions =
    jobConfig?.skillDimensions?.filter(d => d.enabled !== false)
    ?? SCORING_CRITERIA[jobId]?.dimensions
    ?? [];
  // Codex audit fix: only show reliability metrics when at least one compared candidate has them.
  const reliabilityDimensions = jobConfig?.reliabilityDimensions?.filter(d => d.enabled !== false) ?? [];
  const showReliabilitySection = reliabilityDimensions.some((dim) =>
    candidates.some((candidate) => getReliabilityScore(candidate, dim.key) != null)
  );

  // Determine best candidate by score
  const scores = candidates.map((c) => c.interviewScore ?? c.aiScore ?? 0);
  const maxScore = Math.max(...scores);
  const bestIndex = scores.indexOf(maxScore);

  const handleApprove = (id) => {
    updateCandidate(id, {
      humanApproved: true,
      humanApprovedAt: new Date().toISOString(),
      humanApprovedBy: 'Equipo de RRHH',
    });
    const candidate = getCandidate(id);
    const firstName = candidate?.name?.split(' ')[0] ?? 'Candidato';
    addToast(`${firstName} aprobado correctamente`, 'success');
  };

  const colCount = candidates.length;

  return (
    <>
      {/* Backdrop */}
      <div
        className="comp-backdrop"
        onClick={onClose}
        aria-label="Cerrar comparador"
      />

      {/* Panel */}
      <div
        className="comp-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Comparación de candidatos"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="comp-header">
          <div>
            <h2 className="comp-title">Comparación de candidatos</h2>
            {job && (
              <p className="comp-subtitle">{job.title}</p>
            )}
          </div>
          <button className="comp-close-btn" onClick={onClose} aria-label="Cerrar">
            ✕ Cerrar
          </button>
        </div>

        {/* Body grid */}
        <div
          className="comp-grid"
          style={{
            gridTemplateColumns: `repeat(${colCount}, 1fr)`,
          }}
        >
          {candidates.map((candidate, index) => (
            <CandidateColumn
              key={candidate.id}
              candidate={candidate}
              dimensions={dimensions}
              reliabilityDimensions={reliabilityDimensions}
              showReliabilitySection={showReliabilitySection}
              isBest={index === bestIndex && maxScore > 0}
              onApprove={handleApprove}
            />
          ))}
        </div>
      </div>

      <style>{`
        .comp-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 38, 100, 0.5);
          backdrop-filter: blur(4px);
          z-index: 1000;
        }

        .comp-panel {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: min(1100px, 95vw);
          max-height: 90vh;
          background: white;
          border-radius: var(--radius-lg);
          overflow-y: auto;
          z-index: 1001;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
        }

        .comp-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 24px 16px;
          border-bottom: 1px solid var(--border);
          position: sticky;
          top: 0;
          background: white;
          z-index: 2;
        }

        .comp-title {
          font-size: 18px;
          font-weight: 700;
          color: var(--navy);
          margin: 0 0 2px;
        }

        .comp-subtitle {
          font-size: 14px;
          color: var(--text-3);
          margin: 0;
        }

        .comp-close-btn {
          background: transparent;
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 8px 14px;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-2);
          cursor: pointer;
          white-space: nowrap;
          transition: border-color var(--transition), color var(--transition);
          font-family: inherit;
          flex-shrink: 0;
        }
        .comp-close-btn:hover {
          border-color: var(--border-strong);
          color: var(--text-1);
        }

        .comp-grid {
          display: grid;
          gap: 0;
          padding: 20px;
          gap: 16px;
          flex: 1;
        }

        .comp-col {
          border-right: 1px solid var(--border);
        }
        .comp-col:last-child {
          border-right: none;
        }

        .comp-section {
          padding: 16px;
          border-bottom: 1px solid var(--border);
        }

        .comp-section--last {
          border-bottom: none;
        }

        /* ── Responsive — mobile ─────────────────────────────────────── */
        @media (max-width: 768px) {
          .comp-panel {
            width: 95vw;
            max-width: 95vw;
            margin: 16px;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            max-height: 92vh;
          }
          .comp-grid {
            grid-template-columns: 1fr !important;
            padding: 12px;
            gap: 12px;
          }
          .comp-col {
            border-right: none;
            border-bottom: 1px solid var(--border);
          }
          .comp-col:last-child {
            border-bottom: none;
          }
          .comp-header {
            padding: 16px;
            flex-wrap: wrap;
          }
          .comp-title {
            font-size: 16px;
          }
        }
      `}</style>
    </>
  );
}
