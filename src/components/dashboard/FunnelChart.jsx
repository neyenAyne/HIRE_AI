import { useApp } from '../../context/AppContext';
import { STAGES, STAGE_ORDER, FUNNEL_STAGE_LABELS, FUNNEL_STAGE_DESCRIPTIONS, STAGE_COLORS } from '../../utils/constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ChevronRight } from 'lucide-react';

export default function FunnelChart() {
  const { candidates } = useApp();
  const isMobile = useMediaQuery('(max-width: 700px)');

  const counts = [
    candidates.length,
    candidates.filter(c => c.aiScore !== null && c.aiScore !== undefined).length,
    candidates.filter(c => c.stage === STAGES.ENTREVISTADO || c.stage === STAGES.ENTREVISTA_PENDIENTE).length,
    candidates.filter(c => c.humanApproved !== null && c.humanApproved !== undefined).length,
    candidates.filter(c => c.publishedToATS === true).length,
  ];

  const stages = STAGE_ORDER.map((stage, i) => ({
    key: stage,
    label: FUNNEL_STAGE_LABELS[stage],
    description: FUNNEL_STAGE_DESCRIPTIONS[stage],
    count: counts[i],
    color: STAGE_COLORS[stage],
  }));

  function getConversionRate(i) {
    if (counts[i] === 0) return null;
    return Math.round((counts[i + 1] / counts[i]) * 100);
  }

  function getRateColor(rate) {
    if (rate >= 50) return 'var(--green)';
    if (rate >= 25) return 'var(--yellow)';
    return 'var(--red)';
  }

  const connectorWidth = isMobile ? 32 : 52;

  return (
    <div className="card card-body funnel-card">
      <div className="funnel-header">
        <h3 className="funnel-title">Pipeline de selección</h3>
        <p className="funnel-subtitle">Distribución de candidatos por etapa</p>
      </div>

      <div className={`funnel-scroll-wrapper${isMobile ? ' funnel-scroll-wrapper--mobile' : ''}`}>
        <div className="funnel-container">
          {stages.map((stage, i) => {
            const rate = i < stages.length - 1 ? getConversionRate(i) : null;

            return (
              <div key={stage.key} className="funnel-stage-group">
                <div
                  className="funnel-stage"
                  style={{
                    borderTop: `3px solid ${stage.color}`,
                    minWidth: isMobile ? '120px' : undefined,
                    scrollSnapAlign: isMobile ? 'start' : undefined,
                  }}
                >
                  <div
                    className="funnel-stage-dot"
                    style={{ background: stage.color }}
                  />
                  <span className="funnel-stage-count">{stage.count}</span>
                  <span className="funnel-stage-label">{stage.label}</span>
                  <div className="funnel-tooltip">
                    {stage.description}
                  </div>
                </div>

                {rate !== null && (
                  <div
                    className="funnel-connector"
                    style={{ width: `${connectorWidth}px`, flexShrink: 0 }}
                  >
                    <ChevronRight size={18} color="var(--border-strong)" strokeWidth={2} />
                    <span
                      className="funnel-rate"
                      style={{ color: getRateColor(rate) }}
                    >
                      {`→${rate}%`}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .funnel-card {
          margin-bottom: 0;
        }

        .funnel-header {
          display: flex;
          align-items: baseline;
          gap: 12px;
          margin-bottom: 20px;
        }

        .funnel-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--navy);
        }

        .funnel-subtitle {
          font-size: 13px;
          color: var(--text-3);
        }

        .funnel-scroll-wrapper {
          width: 100%;
        }

        .funnel-scroll-wrapper--mobile {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scroll-snap-type: x mandatory;
        }

        .funnel-container {
          display: flex;
          align-items: stretch;
          gap: 0;
        }

        .funnel-stage-group {
          display: flex;
          align-items: center;
          flex: 1;
        }

        .funnel-stage {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px 12px 16px;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          cursor: default;
          position: relative;
          transition: all var(--transition);
        }

        .funnel-stage:hover {
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }

        .funnel-stage-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-bottom: 10px;
          flex-shrink: 0;
        }

        .funnel-stage-count {
          font-size: 36px;
          font-weight: 700;
          color: var(--navy);
          font-family: 'IBM Plex Mono', monospace;
          line-height: 1;
          margin-bottom: 6px;
        }

        .funnel-stage-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-2);
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          line-height: 1.3;
        }

        .funnel-tooltip {
          position: absolute;
          bottom: calc(100% + 8px);
          left: 50%;
          transform: translateX(-50%);
          background: var(--navy);
          color: white;
          font-size: 12px;
          line-height: 1.5;
          padding: 8px 12px;
          border-radius: var(--radius);
          width: 220px;
          text-align: center;
          box-shadow: var(--shadow-md);
          z-index: 20;
          pointer-events: none;
          opacity: 0;
          transition: opacity var(--transition);
        }

        .funnel-stage:hover .funnel-tooltip {
          opacity: 1;
        }

        .funnel-connector {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          flex-shrink: 0;
        }

        .funnel-rate {
          font-size: 11px;
          font-weight: 600;
          font-family: 'IBM Plex Mono', monospace;
        }
      `}</style>
    </div>
  );
}
