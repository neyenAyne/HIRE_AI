import { Link } from 'react-router-dom';
import { MapPin, Banknote, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { STAGE_ORDER, STAGE_COLORS } from '../../utils/constants';

function MiniPipeline({ candidates }) {
  const stageCounts = STAGE_ORDER.map(stage =>
    candidates.filter(c => c.stage === stage).length
  );

  return (
    <div className="mini-pipeline">
      {STAGE_ORDER.map((stage, i) => {
        const hasCount = stageCounts[i] > 0;
        return (
          <div key={stage} className="mini-stage-wrap">
            {i > 0 && (
              <div
                className="mini-connector"
                style={{
                  background: hasCount ? STAGE_COLORS[stage] : 'var(--border)',
                  opacity: hasCount ? 0.5 : 1,
                }}
              />
            )}
            <div
              className="mini-dot"
              title={`${stageCounts[i]} en ${stage}`}
              style={{
                background: hasCount ? STAGE_COLORS[stage] : 'var(--border)',
                boxShadow: hasCount ? `0 0 0 3px ${STAGE_COLORS[stage]}22` : 'none',
              }}
            >
              {hasCount && stageCounts[i] > 1 && (
                <span className="mini-dot-count">{stageCounts[i]}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SingleJobCard({ job, index }) {
  const { getCandidatesForJob } = useApp();
  const jobCandidates = getCandidatesForJob(job.id);

  return (
    <div
      className="job-card card card-body animate-fade-in"
      style={{ animationDelay: `${index * 80}ms`, opacity: 0 }}
    >
      <div className="job-card-top">
        <div className="job-card-title-row">
          <h4 className="job-card-title">{job.title}</h4>
          <span className="job-card-company">{job.company.split('—')[0].trim()}</span>
        </div>
      </div>

      <div className="job-card-meta">
        <span className="job-meta-item">
          <MapPin size={13} />
          {job.location}
        </span>
        <span className="job-meta-item">
          <Banknote size={13} />
          {job.salary}
        </span>
        <span className="job-meta-item">
          <Users size={13} />
          {job.applicationCount} candidatos
        </span>
      </div>

      <MiniPipeline candidates={jobCandidates} />

      <div className="job-card-footer">
        <Link to={`/oferta/${job.id}`} className="btn btn-secondary btn-sm job-cta">
          Ver candidatos →
        </Link>
      </div>
    </div>
  );
}

export default function JobCards() {
  const { jobs } = useApp();

  return (
    <>
      {jobs.map((job, i) => (
        <SingleJobCard key={job.id} job={job} index={i} />
      ))}

      <style>{`
        .job-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .job-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }
        .job-card-title-row {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .job-card-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--navy);
          line-height: 1.3;
        }
        .job-card-company {
          font-size: 12px;
          color: var(--text-3);
        }
        .job-card-meta {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .job-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          color: var(--text-2);
        }
        .job-meta-item svg {
          color: var(--text-3);
          flex-shrink: 0;
        }
        .mini-pipeline {
          display: flex;
          align-items: center;
          gap: 0;
          padding: 6px 0;
        }
        .mini-stage-wrap {
          display: flex;
          align-items: center;
          flex: 1;
        }
        .mini-stage-wrap:first-child {
          flex: 0;
        }
        .mini-connector {
          flex: 1;
          height: 2px;
          min-width: 8px;
        }
        .mini-dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          flex-shrink: 0;
          position: relative;
          transition: background var(--transition);
        }
        .mini-dot-count {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 9px;
          font-weight: 700;
          color: var(--text-2);
          white-space: nowrap;
        }
        .job-card-footer {
          margin-top: auto;
        }
        .job-cta {
          width: 100%;
          justify-content: center;
        }
      `}</style>
    </>
  );
}
