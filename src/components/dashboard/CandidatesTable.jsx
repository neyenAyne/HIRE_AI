import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getInitials, getScoreColor, getScoreBgColor } from '../../utils/formatters';
import { STAGES, STAGE_LABELS, STAGE_COLORS, STAGE_ORDER } from '../../utils/constants';

function ScoreBadge({ score }) {
  if (score === null || score === undefined) {
    return (
      <span className="score-badge score-badge--empty">—</span>
    );
  }
  return (
    <span
      className="score-badge"
      style={{
        background: getScoreBgColor(score),
        color: getScoreColor(score),
        borderColor: getScoreColor(score),
      }}
    >
      {score}
    </span>
  );
}

function StagePill({ stage }) {
  const isPending = stage === STAGES.ENTREVISTA_PENDIENTE;
  return (
    <span
      className={`stage-pill${isPending ? ' stage-pill--pending' : ''}`}
      style={{
        background: STAGE_COLORS[stage] + '18',
        color: STAGE_COLORS[stage],
        borderColor: STAGE_COLORS[stage] + '44',
      }}
    >
      {isPending && <span className="stage-pill-dot" />}
      {STAGE_LABELS[stage]}
    </span>
  );
}

function CandidateAvatar({ name }) {
  return (
    <span className="candidate-avatar">
      {getInitials(name)}
    </span>
  );
}

export default function CandidatesTable() {
  const { candidates, jobs } = useApp();

  // Sort by stage progression descending (publicado first), then by best score descending
  const stageRank = Object.fromEntries(STAGE_ORDER.map((s, i) => [s, i]));
  const sorted = [...candidates].sort((a, b) => {
    const rankDiff = (stageRank[b.stage] ?? 0) - (stageRank[a.stage] ?? 0);
    if (rankDiff !== 0) return rankDiff;
    const aScore = (a.interviewScore ?? a.aiScore) ?? -1;
    const bScore = (b.interviewScore ?? b.aiScore) ?? -1;
    return bScore - aScore;
  });

  const jobMap = Object.fromEntries(jobs.map(j => [j.id, j]));

  return (
    <div className="candidates-table-card card">
      <div className="candidates-table-header">
        <h3 className="candidates-table-title">Candidatos recientes</h3>
        <span className="candidates-table-count">{candidates.length} candidatos</span>
      </div>

      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th>Candidato</th>
              <th className="col-oferta">Oferta</th>
              <th>Etapa</th>
              <th>Score IA</th>
              <th className="col-actividad">Última actividad</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((candidate, i) => {
              const job = jobMap[candidate.jobId];
              return (
                <tr
                  key={candidate.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${i * 40}ms`, opacity: 0 }}
                >
                  <td>
                    <div className="candidate-cell">
                      <CandidateAvatar name={candidate.name} />
                      <div className="candidate-info">
                        <span className="candidate-name">{candidate.name}</span>
                        <span className="candidate-city">{candidate.city}</span>
                        {/* Mobile sub-row: job title shown below candidate name */}
                        <span className="candidate-job-mobile">
                          {job ? job.title : candidate.jobId}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="col-oferta">
                    <span className="job-title-cell">
                      {job ? job.title : candidate.jobId}
                    </span>
                  </td>
                  <td>
                    <StagePill stage={candidate.stage} />
                  </td>
                  <td>
                    <ScoreBadge score={candidate.interviewScore ?? candidate.aiScore} />
                  </td>
                  <td className="col-actividad">
                    <span className="activity-time">
                      {candidate.interviewTranscript
                        ? 'Entrevista realizada'
                        : candidate.aiScore !== null
                        ? 'Score asignado'
                        : 'Importado'}
                    </span>
                  </td>
                  <td>
                    <Link
                      to={`/candidato/${candidate.id}`}
                      className="action-link"
                    >
                      Ver perfil →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <style>{`
        .candidates-table-card {
          overflow: hidden;
        }
        .candidates-table-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px 0;
        }
        .candidates-table-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--navy);
        }
        .candidates-table-count {
          font-size: 13px;
          color: var(--text-3);
        }
        .table-scroll {
          overflow-x: auto;
          margin-top: 8px;
        }
        .candidate-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .candidate-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: var(--blue-pale);
          color: var(--blue);
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .candidate-info {
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        .candidate-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--text-1);
          white-space: nowrap;
        }
        .candidate-city {
          font-size: 12px;
          color: var(--text-3);
        }
        .job-title-cell {
          font-size: 13px;
          color: var(--text-2);
          max-width: 180px;
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .score-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          font-size: 12px;
          font-weight: 600;
          border: 1.5px solid;
        }
        .score-badge--empty {
          background: var(--bg-page);
          color: var(--text-3);
          border-color: var(--border);
        }
        .stage-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
          border: 1px solid;
          white-space: nowrap;
        }
        .stage-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: currentColor;
          flex-shrink: 0;
          animation: pulse-dot 1.4s ease-in-out infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.7); }
        }
        .activity-time {
          font-size: 13px;
          color: var(--text-3);
          white-space: nowrap;
        }
        .action-link {
          font-size: 13px;
          font-weight: 500;
          color: var(--blue);
          white-space: nowrap;
          transition: color var(--transition);
        }
        .action-link:hover {
          color: var(--blue-hover);
        }
        /* Mobile sub-row: job title hidden by default, shown only on mobile */
        .candidate-job-mobile {
          display: none;
          font-size: 12px;
          color: var(--text-3);
          margin-top: 2px;
        }
        @media (max-width: 768px) {
          .col-actividad {
            display: none;
          }
          .col-oferta {
            display: none;
          }
          .candidate-job-mobile {
            display: block;
          }
        }
      `}</style>
    </div>
  );
}
