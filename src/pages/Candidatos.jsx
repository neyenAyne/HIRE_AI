import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STAGE_LABELS, STAGE_COLORS, STAGE_ORDER } from '../utils/constants';
import { getInitials } from '../utils/formatters';
import ScoreRing from '../components/ui/ScoreRing';

// ── Relative date helper ─────────────────────────────────────────────────────
function getRelativeDate(dateString) {
  if (!dateString) return null;
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Hoy';
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ── Recommendation badge ─────────────────────────────────────────────────────
function RecBadge({ value }) {
  if (!value) return <span style={{ color: 'var(--text-3)', fontSize: 13 }}>—</span>;

  const map = {
    hire:              { label: 'Aprobado',        bg: 'var(--green-bg)',  color: 'var(--green)',  border: 'var(--green)'  },
    second_interview:  { label: 'Revisión adicional', bg: 'var(--review-bg)', color: 'var(--review)', border: 'var(--review-border)' },
    discard:           { label: 'No continúa',        bg: 'var(--closed-bg)', color: 'var(--closed)', border: 'var(--closed-border)' },
  };

  const cfg = map[value];
  if (!cfg) return <span style={{ color: 'var(--text-3)', fontSize: 13 }}>—</span>;

  return (
    <span
      className="badge"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  );
}

// ── Stage pill ───────────────────────────────────────────────────────────────
function StagePill({ stage }) {
  const color = STAGE_COLORS[stage] ?? '#8A93A8';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 500,
        background: `${color}18`,
        color,
        border: `1px solid ${color}40`,
        whiteSpace: 'nowrap',
      }}
    >
      {STAGE_LABELS[stage] ?? stage}
    </span>
  );
}

// ── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ name }) {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: 'var(--navy)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 11,
        fontWeight: 600,
        flexShrink: 0,
        letterSpacing: 0.3,
      }}
    >
      {getInitials(name)}
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function Candidatos() {
  const { candidates, jobs } = useApp();
  const [searchParams] = useSearchParams();

  const [search,          setSearch]          = useState('');
  const [filterJob,       setFilterJob]       = useState('');
  const [filterStage,     setFilterStage]     = useState(() => {
    const param = searchParams.get('etapa');
    const validStages = ['nuevo', 'filtradoIA', 'entrevistaPendiente', 'entrevistado', 'publicado'];
    return param && validStages.includes(param) ? param : '';
  });
  const [filterRec,       setFilterRec]       = useState('');
  const [filterInterview, setFilterInterview] = useState('');

  const filtersActive =
    search !== '' ||
    filterJob !== '' ||
    filterStage !== '' ||
    filterRec !== '' ||
    filterInterview !== '';

  function clearFilters() {
    setSearch('');
    setFilterJob('');
    setFilterStage('');
    setFilterRec('');
    setFilterInterview('');
  }

  const filtered = useMemo(() => {
    let list = [...candidates];
    if (search)          list = list.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
    if (filterJob)       list = list.filter(c => c.jobId === filterJob);
    if (filterStage)     list = list.filter(c => c.stage === filterStage);
    if (filterRec)       list = list.filter(c => c.interviewRecommendation === filterRec);
    if (filterInterview === 'with')    list = list.filter(c => c.interviewScore !== null);
    if (filterInterview === 'without') list = list.filter(c => c.interviewScore === null);
    return list.sort((a, b) => {
      const aScore = a.interviewScore ?? a.aiScore ?? -1;
      const bScore = b.interviewScore ?? b.aiScore ?? -1;
      return bScore - aScore;
    });
  }, [candidates, search, filterJob, filterStage, filterRec, filterInterview]);

  const jobMap = useMemo(() => {
    const m = {};
    for (const j of jobs) m[j.id] = j.title;
    return m;
  }, [jobs]);

  return (
    <div className="candidatos-page">
      {/* ── Header ── */}
      <div className="candidatos-header">
        <h1 className="candidatos-title">Candidatos</h1>
        <span className="candidatos-count">
          {filtered.length} de {candidates.length} candidatos
        </span>
      </div>

      {/* ── Filter bar ── */}
      <div className="candidatos-filters">
        {/* Search */}
        <div className="candidatos-search-wrap">
          <Search size={15} className="candidatos-search-icon" />
          <input
            type="text"
            className="input candidatos-search-input"
            placeholder="Buscar por nombre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Oferta */}
        <select
          className="candidatos-select"
          value={filterJob}
          onChange={e => setFilterJob(e.target.value)}
          aria-label="Filtrar por oferta"
        >
          <option value="">Todas las ofertas</option>
          {jobs.map(j => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>

        {/* Etapa */}
        <select
          className="candidatos-select"
          value={filterStage}
          onChange={e => setFilterStage(e.target.value)}
          aria-label="Filtrar por etapa"
        >
          <option value="">Todas las etapas</option>
          {STAGE_ORDER.map(s => (
            <option key={s} value={s}>{STAGE_LABELS[s]}</option>
          ))}
        </select>

        {/* Recomendación */}
        <select
          className="candidatos-select"
          value={filterRec}
          onChange={e => setFilterRec(e.target.value)}
          aria-label="Filtrar por recomendación"
        >
          <option value="">Todas</option>
          <option value="hire">Aprobado</option>
          <option value="second_interview">Revisión adicional</option>
          <option value="discard">No continúa</option>
        </select>

        {/* Entrevista */}
        <select
          className="candidatos-select"
          value={filterInterview}
          onChange={e => setFilterInterview(e.target.value)}
          aria-label="Filtrar por entrevista"
        >
          <option value="">Todas</option>
          <option value="with">Con entrevista</option>
          <option value="without">Sin entrevista</option>
        </select>

        {/* Clear */}
        {filtersActive && (
          <button
            className="btn btn-secondary btn-sm candidatos-clear-btn"
            onClick={clearFilters}
            type="button"
          >
            <X size={13} />
            Limpiar filtros
          </button>
        )}
      </div>

      {/* ── Table card ── */}
      {filtered.length > 0 ? (
        <div className="card candidatos-table-card">
          <div className="candidatos-table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Candidato</th>
                  <th className="col-oferta">Oferta</th>
                  <th>Etapa</th>
                  <th>Score</th>
                  <th>Recomendacion</th>
                  <th className="col-actividad">Ultima actividad</th>
                  <th>Accion</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => {
                  const score       = c.interviewScore ?? c.aiScore ?? null;
                  const activityDate = c.interviewCompletedAt ?? c.atsPublishedAt ?? null;
                  const relDate     = getRelativeDate(activityDate);
                  const jobTitle    = jobMap[c.jobId] ?? '—';

                  return (
                    <tr key={c.id}>
                      {/* Candidato */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <Avatar name={c.name} />
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-1)', lineHeight: 1.3 }}>
                              {c.name}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.4 }}>
                              {c.city}
                              {c.distanceKm != null && ` · ${c.distanceKm} km`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Oferta */}
                      <td className="col-oferta" style={{ fontSize: 13, color: 'var(--text-2)' }}>
                        {jobTitle}
                      </td>

                      {/* Etapa */}
                      <td>
                        <StagePill stage={c.stage} />
                      </td>

                      {/* Score */}
                      <td>
                        {score !== null
                          ? <ScoreRing score={score} size={34} />
                          : <span style={{ color: 'var(--text-3)', fontSize: 13 }}>—</span>
                        }
                      </td>

                      {/* Recomendación */}
                      <td>
                        <RecBadge value={c.interviewRecommendation} />
                      </td>

                      {/* Última actividad */}
                      <td className="col-actividad" style={{ fontSize: 13, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                        {relDate ?? 'Sin actividad'}
                      </td>

                      {/* Acción */}
                      <td>
                        <Link
                          to={`/candidato/${c.id}`}
                          style={{ fontSize: 13, color: 'var(--blue)', fontWeight: 500 }}
                        >
                          Ver →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ── Empty state ── */
        <div className="candidatos-empty">
          <Search size={40} style={{ color: 'var(--text-3)' }} />
          <h3 style={{ marginTop: 16, fontSize: 16, fontWeight: 600, color: 'var(--text-1)' }}>
            Sin resultados
          </h3>
          <p style={{ fontSize: 14, color: 'var(--text-3)', marginTop: 6, textAlign: 'center', maxWidth: 320 }}>
            No hay candidatos que coincidan con los filtros aplicados
          </p>
          {filtersActive && (
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 16 }}
              onClick={clearFilters}
              type="button"
            >
              <X size={13} />
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      <style>{`
        /* ── Page layout ── */
        .candidatos-page {
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: fadeIn 200ms ease forwards;
        }

        /* ── Header ── */
        .candidatos-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .candidatos-title {
          font-size: 22px;
          font-weight: 700;
          color: var(--navy);
        }

        .candidatos-count {
          font-size: 13px;
          color: var(--text-3);
          flex-shrink: 0;
        }

        /* ── Filter bar ── */
        .candidatos-filters {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }

        /* Search wrapper */
        .candidatos-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 220px;
          flex-shrink: 0;
        }

        .candidatos-search-icon {
          position: absolute;
          left: 10px;
          color: var(--text-3);
          pointer-events: none;
        }

        .candidatos-search-input {
          width: 100%;
          padding-left: 32px;
          height: 36px;
          font-size: 13px;
        }

        /* Select */
        .candidatos-select {
          height: 36px;
          padding: 0 32px 0 10px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius);
          font-size: 13px;
          font-family: inherit;
          color: var(--text-1);
          background: var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238A93A8' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 10px center;
          appearance: none;
          -webkit-appearance: none;
          cursor: pointer;
          transition: border-color var(--transition);
        }

        .candidatos-select:focus {
          outline: none;
          border-color: var(--blue);
          box-shadow: 0 0 0 3px var(--blue-pale);
        }

        /* Clear button */
        .candidatos-clear-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
        }

        /* ── Table card ── */
        .candidatos-table-card {
          padding: 0;
          overflow: hidden;
        }

        .candidatos-table-wrap {
          overflow-x: auto;
        }

        /* ── Empty state ── */
        .candidatos-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 64px 24px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .col-oferta,
          .col-actividad {
            display: none;
          }

          .candidatos-search-wrap {
            width: 100%;
          }

          .candidatos-select {
            flex: 1 1 140px;
          }
        }
      `}</style>
    </div>
  );
}
