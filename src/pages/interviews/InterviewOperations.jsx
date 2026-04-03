import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, Plus, Layers3 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useMediaQuery } from '../../hooks/useMediaQuery';

function statusBadge(status) {
  if (status === 'paused') return { label: 'Pausado', color: 'var(--text-3)', bg: 'var(--bg-page)' };
  if (status === 'paused_limit') return { label: 'Límite alcanzado', color: 'var(--yellow)', bg: 'var(--yellow-bg)' };
  return { label: 'Activa', color: 'var(--green)', bg: 'var(--green-bg)' };
}

function formatShortDate(value) {
  if (!value) return 'Sin fecha';
  return new Date(value).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
  });
}

function KpiCard({ label, value, tone = 'neutral', meta = '' }) {
  const colors = {
    neutral: 'var(--text-1)',
    green: 'var(--green)',
    amber: 'var(--yellow)',
    blue: 'var(--blue)',
  };

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-page) 100%)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: 18,
        minHeight: 112,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color: colors[tone], lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{meta}</div>
    </div>
  );
}

export default function InterviewOperations() {
  const { orchestrations, getCandidatesForJob, getJob, updateOrchestration, expandInterviewBudget, addToast } = useApp();
  const [expandingId, setExpandingId] = useState(null);
  const [newLimit, setNewLimit] = useState(0);
  const isTablet = useMediaQuery('(max-width: 1320px)');
  const isMobile = useMediaQuery('(max-width: 860px)');

  const activeRows = useMemo(
    () => orchestrations.filter(orch => orch.mappingStatus === 'active' || orch.mappingStatus === 'paused_limit' || orch.mappingStatus === 'paused'),
    [orchestrations]
  );

  const rows = activeRows.map(orch => {
    const candidates = orch.mappedJobId ? getCandidatesForJob(orch.mappedJobId) : [];
    const sent = candidates.filter(candidate => candidate.stage === 'entrevistaPendiente' || candidate.stage === 'entrevistado' || candidate.stage === 'publicado').length;
    const completed = candidates.filter(candidate => candidate.stage === 'entrevistado' || candidate.stage === 'publicado').length;
    const pending = candidates.filter(candidate => candidate.stage === 'entrevistaPendiente').length;
    const templateTitle = getJob(orch.mappedTemplateJobId)?.title || 'Plantilla asignada';
    const offerTitle = orch.activationDraft?.internalTitle || orch.externalTitle;
    const lastActivity = orch.validatedAt || orch.lastSyncAt;
    const nextAction = orch.mappingStatus === 'paused_limit'
      ? 'Ampliar límite'
      : orch.mappingStatus === 'paused'
      ? 'Reactivar oferta'
      : pending > 0
        ? 'Revisar respuestas pendientes'
        : completed > 0
          ? 'Revisar entrevistas completadas'
          : 'Sin acción pendiente';

    return {
      ...orch,
      sent,
      completed,
      pending,
      templateTitle,
      offerTitle,
      lastActivity,
      nextAction,
    };
  });

  const sentCount = rows.reduce((sum, row) => sum + row.sent, 0);
  const completedCount = rows.reduce((sum, row) => sum + row.completed, 0);
  const pendingCount = rows.reduce((sum, row) => sum + row.pending, 0);
  const usedCount = rows.reduce((sum, row) => sum + row.interviewBudgetUsed, 0);
  const maxCount = rows.reduce((sum, row) => sum + row.interviewBudgetMax, 0);
  const pausedCount = rows.filter(row => row.mappingStatus === 'paused_limit' || row.mappingStatus === 'paused').length;

  function handlePause(id) {
    updateOrchestration(id, { mappingStatus: 'paused' });
    addToast('Oferta pausada por revisión manual.', 'info');
  }

  function handleReactivate(id) {
    const row = rows.find(item => item.id === id);
    if (!row) return;
    if (row.interviewBudgetUsed >= row.interviewBudgetMax) {
      addToast('Amplía el límite antes de reactivar esta oferta.', 'error');
      return;
    }
    updateOrchestration(id, { mappingStatus: 'active' });
    addToast('Oferta reactivada.', 'success');
  }

  function handleConfirmLimit(id) {
    expandInterviewBudget(id, newLimit);
    setExpandingId(null);
    addToast('Límite ampliado correctamente.', 'success');
  }

  return (
    <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, #f4f8ff 100%)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: 24,
          display: 'grid',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 720 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 10px',
                borderRadius: 999,
                background: 'var(--bg-page)',
                border: '1px solid var(--border)',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--text-2)',
                marginBottom: 14,
              }}
            >
              <Layers3 size={14} />
              Seguimiento operativo
            </div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: 'var(--navy)', lineHeight: 1.1 }}>Seguimiento de Ana</h1>
            <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--text-3)', lineHeight: 1.6 }}>
              Supervisa el volumen de entrevistas por oferta, detecta los procesos pausados y amplía el límite cuando haga falta.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/entrevistas/mapeo" className="btn btn-ghost btn-sm">
              Mapeo y activación
            </Link>
            <Link to="/entrevistas/plantillas" className="btn btn-ghost btn-sm">
              Plantillas
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <KpiCard label="Activas" value={rows.length - pausedCount} tone="green" meta={`${pausedCount} pausadas por límite`} />
          <KpiCard label="Invitaciones enviadas" value={sentCount} tone="blue" meta="Total acumulado en procesos activos" />
          <KpiCard label="Completadas" value={completedCount} tone="neutral" meta="Entrevistas ya resueltas" />
          <KpiCard label="Pendientes de respuesta" value={pendingCount} tone="amber" meta="Candidaturas esperando contestación" />
          <KpiCard label="Entrevistas utilizadas" value={usedCount} tone="neutral" meta={`${maxCount || 0} disponibles entre todas las ofertas`} />
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {rows.map(row => {
          const badge = statusBadge(row.mappingStatus);
          const usagePercent = row.interviewBudgetMax > 0 ? Math.min(100, Math.round((row.interviewBudgetUsed / row.interviewBudgetMax) * 100)) : 0;
          const rowGridColumns = isMobile
            ? '1fr'
            : isTablet
              ? 'minmax(0, 1fr) minmax(0, 1fr)'
              : 'minmax(0, 1.2fr) minmax(0, 1fr) 180px 180px auto';
          return (
            <div key={row.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <div style={{ padding: 16, display: 'grid', gridTemplateColumns: rowGridColumns, gap: 16, alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-1)' }}>{row.offerTitle}</div>
                    <span className="badge" style={{ background: badge.bg, color: badge.color, border: `1px solid ${badge.color}33` }}>
                      {badge.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{row.location}</div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Plantilla y uso</div>
                  <div style={{ fontSize: 13, color: 'var(--text-1)', fontWeight: 600, marginBottom: 6 }}>
                    {row.templateTitle}
                  </div>
                  <div style={{ height: 6, borderRadius: 6, background: 'var(--border)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${usagePercent}%`,
                        height: '100%',
                        background: row.mappingStatus === 'paused_limit' ? 'var(--yellow)' : usagePercent >= 80 ? 'var(--yellow)' : 'var(--green)',
                      }}
                    />
                  </div>
                  <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-3)' }}>
                    {row.interviewBudgetUsed} / {row.interviewBudgetMax} entrevistas utilizadas
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>Actividad</div>
                  <div style={{ fontSize: 13, color: 'var(--text-1)' }}>{row.sent} enviadas · {row.completed} completadas</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{row.pending} pendientes de respuesta</div>
                </div>

                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>Siguiente acción</div>
                  <div style={{ fontSize: 13, color: row.mappingStatus === 'paused_limit' ? 'var(--yellow)' : 'var(--text-1)', fontWeight: 600 }}>{row.nextAction}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
                    Última actividad {formatShortDate(row.lastActivity)}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: isTablet ? 'flex-start' : 'flex-end', flexWrap: 'wrap', gridColumn: isTablet ? '1 / -1' : 'auto', paddingTop: isTablet ? 4 : 0 }}>
                  {row.mappedJobId && (
                    <Link className="btn btn-ghost btn-sm" to={`/oferta/${row.mappedJobId}`}>
                      Ver oferta
                    </Link>
                  )}
                  {row.mappingStatus === 'active' ? (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => handlePause(row.id)}>
                      <Pause size={13} style={{ marginRight: 4 }} />
                      Pausar
                    </button>
                  ) : (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleReactivate(row.id)}>
                      <Play size={13} style={{ marginRight: 4 }} />
                      Reactivar
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setExpandingId(row.id);
                      setNewLimit(Math.max(row.interviewBudgetUsed + 1, row.interviewBudgetMax + 2));
                    }}
                  >
                    <Plus size={13} style={{ marginRight: 4 }} />
                    Ampliar límite
                  </button>
                </div>
              </div>

              {expandingId === row.id && (
                <div style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-page)', padding: 14, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-2)' }}>Nuevo límite</span>
                  <input
                    type="number"
                    min={row.interviewBudgetUsed + 1}
                    value={newLimit}
                    onChange={(e) => setNewLimit(Number(e.target.value))}
                    style={{ width: 90, padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13 }}
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConfirmLimit(row.id)}>
                    Confirmar
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExpandingId(null)}>
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {rows.length === 0 && (
          <div
            style={{
              padding: 28,
              borderRadius: 'var(--radius-lg)',
              border: '1px dashed var(--border-strong)',
              background: 'var(--bg-card)',
              textAlign: 'center',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--navy)' }}>Todavía no hay ofertas activas</h2>
            <p style={{ margin: '8px auto 16px', maxWidth: 480, fontSize: 14, color: 'var(--text-3)', lineHeight: 1.6 }}>
              Cuando actives una oferta desde el mapeo, aparecerá aquí con su volumen de entrevistas, su plantilla y el límite disponible.
            </p>
            <Link to="/entrevistas/mapeo" className="btn btn-primary">
              Ir a mapeo y activación
            </Link>
          </div>
        )}
      </section>

    </div>
  );
}
