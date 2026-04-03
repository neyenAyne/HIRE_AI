import KanbanColumn from './KanbanColumn';
import { STAGE_ORDER, STAGE_LABELS } from '../../utils/constants';

const KPI_LABELS = ['Recibidos', 'Preselección IA', 'Pendientes de entrevista', 'Entrevistas completadas', 'En Taleo'];

export default function KanbanBoard({
  candidatesByStage,
  onCardClick,
  onSendToInterview,
  onDiscard,
  filteringIds,
  selectedIds,
  onToggleSelect,
  hasSelection,
  filterButton,
  privacyMode,
}) {
  return (
    <>
      <style>{`
        .kanban-root {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .kanban-kpi-strip {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .kanban-kpi-cell {
          padding: 10px 14px;
          text-align: center;
          border-right: 1px solid var(--border);
        }
        .kanban-kpi-cell:last-child {
          border-right: none;
        }
        .kanban-kpi-num {
          font-size: 20px;
          font-weight: 700;
          color: var(--navy);
          font-family: 'IBM Plex Mono', monospace;
          line-height: 1;
        }
        .kanban-kpi-label {
          font-size: 11px;
          color: var(--text-3);
          margin-top: 3px;
        }
        .kanban-board {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          overflow-x: auto;
          min-width: 0;
          -webkit-overflow-scrolling: touch;
        }
        @media (max-width: 900px) {
          .kanban-board {
            scroll-snap-type: x mandatory;
          }
        }
        .pipeline-flow-bar {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 7px 14px;
          background: var(--bg-card);
          border: 0.5px solid var(--border);
          border-radius: var(--radius);
          font-size: 11px;
          color: var(--text-3);
          flex-wrap: nowrap;
        }
        .pf-stage { white-space: nowrap; }
        .pf-stage-active { color: var(--navy); font-weight: 500; }
        .pf-arrow { color: var(--border-strong); font-size: 13px; flex-shrink: 0; }
      `}</style>

      <div className="kanban-root">
        {/* KPI strip */}
        <div className="kanban-kpi-strip">
          {STAGE_ORDER.map((stage, i) => {
            const count = (candidatesByStage[stage] ?? []).length;
            const kpiColor =
              stage === 'entrevistaPendiente'
                ? '#D97706'
                : stage === 'entrevistado' || stage === 'publicado'
                ? '#059669'
                : null;
            return (
              <div key={stage} className="kanban-kpi-cell">
                <div
                  className="kanban-kpi-num"
                  style={count > 0 && kpiColor ? { color: kpiColor } : {}}
                >
                  {count}
                </div>
                <div className="kanban-kpi-label">{KPI_LABELS[i]}</div>
              </div>
            );
          })}
        </div>

        {/* Pipeline flow bar */}
        <div className="pipeline-flow-bar" data-tour="pipeline-flow-bar">
          {[
            { key: 'nuevo', label: 'Recibidos' },
            { key: 'filtradoIA', label: 'Preselección IA' },
            { key: 'entrevistaPendiente', label: 'Pendientes' },
            { key: 'entrevistado', label: 'Completadas' },
            { key: 'publicado', label: 'En Taleo' },
          ].flatMap((s, i, arr) => {
            const count = (candidatesByStage[s.key] ?? []).length;
            const isActive = count > 0;
            const items = [
              <span key={s.key} className={`pf-stage${isActive ? ' pf-stage-active' : ''}`}>{s.label}</span>
            ];
            if (i < arr.length - 1) {
              items.push(<span key={`arrow-${i}`} className="pf-arrow">›</span>);
            }
            return items;
          })}
        </div>

        {/* Board */}
        <div className="kanban-board">
          {STAGE_ORDER.map((stage) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              candidates={candidatesByStage[stage] ?? []}
              onCardClick={onCardClick}
              onSendToInterview={onSendToInterview}
              onDiscard={onDiscard}
              filteringIds={filteringIds}
              selectedIds={selectedIds}
              onToggleSelect={onToggleSelect}
              hasSelection={hasSelection}
              filterButton={stage === 'nuevo' ? filterButton : undefined}
              privacyMode={privacyMode}
            />
          ))}
        </div>
      </div>
    </>
  );
}
