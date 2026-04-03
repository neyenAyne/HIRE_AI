import CandidateCard from './CandidateCard';

const STAGE_COLORS = {
  nuevo: '#94A3B8',
  filtradoIA: '#1D4ED8',
  entrevistaPendiente: '#D97706',
  entrevistado: '#059669',
  publicado: '#16A34A',
};

const STAGE_LABELS = {
  nuevo: 'Recibidos',
  filtradoIA: 'Preselección IA',
  entrevistaPendiente: 'Pendientes de entrevista',
  entrevistado: 'Entrevistas completadas',
  publicado: 'En Taleo',
};

const STAGE_SUBTITLES = {
  nuevo: 'Evalúa los CVs con IA',
  filtradoIA: 'Envía la invitación a entrevista',
  entrevistaPendiente: 'Pendiente de respuesta del candidato',
  entrevistado: 'Revisa y valida cada resultado',
  publicado: 'Candidaturas enviadas a Taleo',
};

export default function KanbanColumn({
  stage,
  candidates,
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
  const accentColor = STAGE_COLORS[stage];
  const label = STAGE_LABELS[stage];

  return (
    <>
      <style>{`
        .kanban-column {
          flex: 1;
          min-width: 200px;
          max-width: 280px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          background: var(--bg-page);
          border-radius: var(--radius-lg);
          overflow: hidden;
          min-height: 300px;
        }
        .kanban-col-accent {
          height: 3px;
          width: 100%;
          flex-shrink: 0;
        }
        .kanban-col-header {
          padding: 10px 12px 8px;
          border-bottom: 1px solid var(--border);
        }
        .kanban-col-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-1);
        }
        .kanban-col-subtitle {
          font-size: 10px;
          color: var(--text-3);
          margin-top: 2px;
          display: block;
          line-height: 1.3;
        }
        .kanban-col-filter-btn {
          padding: 0 10px 4px;
        }
        .kanban-col-filter-btn .btn {
          width: 100%;
          justify-content: center;
          font-size: 12px;
          padding: 6px 10px;
        }
        .kanban-cards {
          padding: 0 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }
        .kanban-empty {
          text-align: center;
          color: var(--text-3);
          font-size: 12px;
          padding: 28px 12px;
          border: 1.5px dashed var(--border);
          border-radius: var(--radius);
          margin: 4px 0;
        }
        @media (max-width: 900px) {
          .kanban-column {
            flex: none !important;
            width: 220px;
            scroll-snap-align: start;
          }
        }
      `}</style>

      <div className="kanban-column">
        {/* Color accent bar */}
        <div className="kanban-col-accent" style={{ background: accentColor }} />

        {/* Header */}
        <div className="kanban-col-header">
          <span className="kanban-col-title">{label}</span>
          <span className="kanban-col-subtitle">{STAGE_SUBTITLES[stage]}</span>
        </div>

        {/* FilterButton slot — only in "nuevo" column when prop exists and there are candidates */}
        {filterButton && stage === 'nuevo' && candidates.length > 0 && (
          <div className="kanban-col-filter-btn">{filterButton}</div>
        )}

        {/* Cards */}
        <div className="kanban-cards">
          {candidates.length === 0 ? (
            <div className="kanban-empty">Ningún candidato en esta etapa</div>
          ) : (
            candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                stage={stage}
                stageColor={accentColor}
                onOpenDrawer={onCardClick}
                onSendToInterview={onSendToInterview}
                onDiscard={onDiscard}
                isFiltering={filteringIds?.has(candidate.id) ?? false}
                isSelected={selectedIds?.includes(candidate.id) ?? false}
                onToggleSelect={onToggleSelect}
                hasSelection={hasSelection}
                privacyMode={privacyMode}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
}
