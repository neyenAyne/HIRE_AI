import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/formatters';
import ScoreRing from '../components/ui/ScoreRing';

const REC_LABELS = {
  hire: { label: 'Aprobado', color: 'var(--green)', bg: 'var(--green-bg)' },
  second_interview: { label: 'Revisión adicional', color: 'var(--review)', bg: 'var(--review-bg)' },
  discard: { label: 'No continúa', color: 'var(--closed)', bg: 'var(--closed-bg)' },
};

const ACCENT = { A: '#D97706', B: '#F97316', C: '#1D4ED8' };

export default function Inbox() {
  const { candidates, jobs, updateCandidate, moveCandidateStage, addToast } = useApp();
  const [actioned, setActioned] = useState(new Set());
  const [taleoConfirmCandidate, setTaleoConfirmCandidate] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(
    () => localStorage.getItem('selekta_inbox_banner_dismissed') === 'true'
  );

  const jobMap = useMemo(() => Object.fromEntries(jobs.map(j => [j.id, j])), [jobs]);

  const items = useMemo(() => {
    const list = [];

    candidates.forEach(c => {
      if (actioned.has(c.id)) return;

      // Type C: approved but not published
      if (c.humanApproved === true && !c.publishedToATS) {
        const approvedDays = c.humanApprovedAt
          ? Math.floor((Date.now() - new Date(c.humanApprovedAt)) / 86400000)
          : 0;
        list.push({
          type: 'C',
          candidate: c,
          priority: 3,
          daysAgo: 0,
          approvedDays,
          reason: c.humanApprovedAt
            ? `Aprobado hace ${approvedDays} días · Pendiente de publicar en Taleo`
            : 'Aprobado · Pendiente de publicar en Taleo',
          urgency: 'normal',
        });
        return;
      }

      // Type A: interview done, pending or already decided by RRHH
      if (c.interviewScore !== null) {
        const days = c.interviewCompletedAt
          ? Math.floor((Date.now() - new Date(c.interviewCompletedAt)) / 86400000)
          : 0;
        list.push({
          type: 'A',
          candidate: c,
          priority: 1,
          daysAgo: days,
          reason: days >= 3
            ? `Entrevista completada hace ${days} día${days > 1 ? 's' : ''} · Sin revisión`
            : days === 0
              ? 'Entrevista completada hoy · Pendiente de revisión'
              : `Entrevista completada hace ${days} día${days > 1 ? 's' : ''} · Pendiente de revisión`,
          urgency: days >= 3 ? 'high' : 'normal',
        });
        return;
      }

      // Type B: link sent, expiring soon or very old
      if (c.stage === 'entrevistaPendiente' && c.interviewLinkSentAt) {
        const sent = Math.floor((Date.now() - new Date(c.interviewLinkSentAt)) / 86400000);
        const expires = c.interviewLinkExpiresAt
          ? Math.ceil((new Date(c.interviewLinkExpiresAt) - Date.now()) / 86400000)
          : null;
        const isUrgent = (expires !== null && expires <= 2) || sent > 5;
        if (isUrgent) {
          list.push({
            type: 'B',
            candidate: c,
            priority: 2,
            daysAgo: sent,
            reason: expires <= 1
              ? 'La invitación vence mañana'
              : expires <= 2
                ? `La invitación vence en ${expires} días`
                : `Pendiente de respuesta desde hace ${sent} días`,
            urgency: expires !== null && expires <= 1 ? 'high' : 'normal',
          });
        }
      }
    });

    return list.sort((a, b) => {
      if (a.urgency === 'high' && b.urgency !== 'high') return -1;
      if (b.urgency === 'high' && a.urgency !== 'high') return 1;
      return a.priority - b.priority;
    });
  }, [candidates, actioned]);

  const urgentItems = items.filter(item =>
    (item.type === 'A' && item.daysAgo > 2 && item.candidate.humanApproved === null) ||
    (item.type === 'B' && item.urgency === 'high')
  );
  const pendingItems = items.filter(item =>
    !urgentItems.includes(item) && item.type !== 'C'
  );
  const readyItems = items.filter(item => item.type === 'C');

  function handleApprove(c) {
    updateCandidate(c.id, {
      humanApproved: true,
      humanApprovedAt: new Date().toISOString(),
      humanApprovedBy: 'Equipo de RRHH',
    });
    setActioned(prev => new Set([...prev, c.id]));
    addToast(`${c.name.split(' ')[0]} aprobado para notificar a Taleo`, 'success');
  }

  function handleDiscard(c) {
    updateCandidate(c.id, { humanApproved: false });
    setActioned(prev => new Set([...prev, c.id]));
    addToast(`${c.name.split(' ')[0]} no continúa en esta fase`, 'info');
  }

  function handleRemind(c) {
    updateCandidate(c.id, { remindersSent: (c.remindersSent || 0) + 1 });
    addToast(`Invitación reenviada a ${c.name.split(' ')[0]}`, 'info');
  }

  function renderItem(item) {
    const { candidate: c, type, reason } = item;
    const job = jobMap[c.jobId];
    const rec = REC_LABELS[c.interviewRecommendation];
    const initials = getInitials(c.name);

    return (
      <div
        key={c.id}
        className={`inbox-item${item.urgency === 'high' ? ' inbox-item--urgent' : ''}`}
        style={{ borderLeftColor: ACCENT[type] }}
      >
        <div className="inbox-avatar">{initials}</div>

        <div className="inbox-info">
          <div className="inbox-name">
            <Link to={`/candidato/${c.id}`} className="inbox-name-link">{c.name}</Link>
          </div>
          <div className="inbox-meta">{job?.title ?? c.jobId} · {c.city}</div>
          <div className={`inbox-reason${type === 'C' ? ' inbox-reason--approved' : ''}`}>{reason}</div>
        </div>

        <div className="inbox-actions">
          {type === 'A' && (
            <>
              <div className="inbox-score-wrap">
                <ScoreRing score={c.interviewScore} size={52} strokeWidth={4} />
                {rec && (
                  <span className="inbox-rec-badge" style={{ color: rec.color, background: rec.bg }}>
                    {rec.label}
                  </span>
                )}
              </div>
              <div className="inbox-btns">
                {c.humanApproved === null ? (
                  <>
                    <button className="btn inbox-btn-approve" onClick={() => handleApprove(c)}>
                      Aprobar
                    </button>
                    <button className="btn inbox-btn-discard" onClick={() => handleDiscard(c)}>
                      No continuar
                    </button>
                  </>
                ) : c.humanApproved === true ? (
                  <span className="inbox-decided inbox-decided--approved">✓ Aprobado</span>
                ) : (
                  <span className="inbox-decided inbox-decided--discarded">No continúa</span>
                )}
              </div>
            </>
          )}

          {type === 'B' && (
            <button className="btn btn-ghost btn-sm" onClick={() => handleRemind(c)}>
              Reenviar invitación
            </button>
          )}

          {type === 'C' && (
            <button className="btn btn-primary btn-sm" onClick={() => setTaleoConfirmCandidate(c)}>
              Enviar candidatura a Taleo
            </button>
          )}
        </div>
      </div>
    );
  }

  const allEmpty = urgentItems.length === 0 && pendingItems.length === 0 && readyItems.length === 0;

  return (
    <div className="inbox-page">
      <div className="inbox-header">
        <h1 className="inbox-title">Asistente de selección</h1>
        <p className="inbox-sub">
          {allEmpty
            ? 'La IA no detecta acciones urgentes en este momento.'
            : `La IA ha priorizado ${items.length} ${items.length === 1 ? 'acción' : 'acciones'} para ti`}
        </p>
      </div>

      {!bannerDismissed && (
        <div className="inbox-ai-banner">
          <span className="inbox-ai-icon">✦</span>
          <span>La IA analiza fechas límite, scores y el estado de cada oferta para ordenar lo que necesita tu atención primero.</span>
          <button
            className="inbox-banner-close"
            onClick={() => {
              setBannerDismissed(true);
              localStorage.setItem('selekta_inbox_banner_dismissed', 'true');
            }}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
      )}

      {allEmpty ? (
        <div className="inbox-empty">
          <CheckCircle size={40} style={{ color: 'var(--green)', marginBottom: 12 }} />
          <p className="inbox-empty-title">Todo al día</p>
          <p className="inbox-empty-sub">La IA no detecta acciones urgentes en este momento.</p>
        </div>
      ) : (
        <div className="inbox-list">
          {urgentItems.length > 0 && (
            <>
              <div className="inbox-group-header">Urgente · {urgentItems.length}</div>
              {urgentItems.map(item => renderItem(item))}
            </>
          )}
          {pendingItems.length > 0 && (
            <>
              <div className="inbox-group-header">Pendiente de revisión · {pendingItems.length}</div>
              {pendingItems.map(item => renderItem(item))}
            </>
          )}
          {readyItems.length > 0 && (
            <>
              <div className="inbox-group-header">Listos para publicar en Taleo · {readyItems.length}</div>
              {readyItems.map(item => renderItem(item))}
            </>
          )}
        </div>
      )}

      {taleoConfirmCandidate && (
        <div className="taleo-backdrop" onClick={() => setTaleoConfirmCandidate(null)}>
          <div className="taleo-modal" onClick={e => e.stopPropagation()}>
            <h3>Enviar candidatura a Taleo Oracle</h3>
            <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>
              Se enviará la candidatura al sistema ATS con la validación del proceso
              para <strong>{taleoConfirmCandidate.name}</strong>.
            </p>
            <div className="taleo-note">
              Esta integración envía la candidatura a Taleo. La decisión contractual final continúa dentro del sistema corporativo.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setTaleoConfirmCandidate(null)}>
                Cancelar
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const ref = `TAL-2026-${Math.floor(Math.random() * 9000 + 1000)}`;
                  updateCandidate(taleoConfirmCandidate.id, {
                    publishedToATS: true,
                    atsPublishedAt: new Date().toISOString(),
                    atsReference: ref,
                  });
                  moveCandidateStage(taleoConfirmCandidate.id, 'publicado');
                  setActioned(prev => new Set([...prev, taleoConfirmCandidate.id]));
                  addToast(`Ficha de ${taleoConfirmCandidate.name.split(' ')[0]} enviada a Taleo Oracle`, 'success');
                  setTaleoConfirmCandidate(null);
                }}
              >
                Confirmar notificación
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .inbox-page { max-width: 860px; display: flex; flex-direction: column; gap: 24px; }
        .inbox-title { font-size: 22px; font-weight: 700; color: var(--navy); margin: 0 0 2px; }
        .inbox-sub { font-size: 13px; color: var(--text-3); margin: 0; }

        .inbox-ai-banner {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--blue-pale);
          border: 1px solid var(--blue-pale);
          border-radius: var(--radius-lg);
          padding: 10px 14px;
          font-size: 12px;
          color: var(--navy);
          line-height: 1.5;
        }
        .inbox-ai-icon { color: var(--blue); font-size: 14px; flex-shrink: 0; }
        .inbox-banner-close {
          margin-left: auto;
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--text-3);
          font-size: 14px;
          padding: 2px 4px;
          flex-shrink: 0;
        }
        .inbox-banner-close:hover { color: var(--text-1); }

        .inbox-group-header {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-3);
          padding: 4px 0 4px;
          margin-top: 4px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 4px;
        }

        .inbox-list { display: flex; flex-direction: column; gap: 10px; }

        .inbox-item {
          display: flex;
          align-items: center;
          gap: 16px;
          background: var(--bg);
          border: 1px solid var(--border);
          border-left: 4px solid;
          border-radius: 0 var(--radius-lg) var(--radius-lg) 0;
          padding: 16px 20px;
          transition: box-shadow var(--transition);
        }
        .inbox-item:hover { box-shadow: var(--shadow-sm); }
        .inbox-item--urgent { background: var(--yellow-bg); }

        .inbox-avatar {
          width: 40px; height: 40px; min-width: 40px;
          border-radius: 50%;
          background: var(--navy); color: white;
          font-size: 13px; font-weight: 600;
          display: flex; align-items: center; justify-content: center;
        }
        .inbox-info { flex: 1; min-width: 0; }
        .inbox-name-link { font-size: 14px; font-weight: 600; color: var(--text-1); text-decoration: none; }
        .inbox-name-link:hover { color: var(--blue); }
        .inbox-meta { font-size: 12px; color: var(--text-3); margin-top: 2px; }
        .inbox-reason { font-size: 12px; color: var(--blue); font-weight: 500; margin-top: 3px; }
        .inbox-reason--approved { color: var(--green); font-weight: 400; }

        .inbox-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .inbox-score-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .inbox-rec-badge {
          font-size: 10px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 10px;
          white-space: nowrap;
        }
        .inbox-btns { display: flex; flex-direction: column; gap: 6px; }

        .inbox-btn-approve {
          background: var(--green);
          color: white;
          border: none;
          padding: 6px 14px;
          font-size: 13px;
          font-weight: 500;
          border-radius: var(--radius);
        }
        .inbox-btn-approve:hover { opacity: 0.9; }

        .inbox-btn-discard {
          background: transparent;
          color: var(--text-2);
          border: 1px solid var(--border-strong);
          padding: 5px 14px;
          font-size: 13px;
          font-weight: 500;
          border-radius: var(--radius);
        }
        .inbox-btn-discard:hover { background: var(--bg-page); }
        .inbox-decided {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 500;
          padding: 6px 12px;
          border-radius: 20px;
          white-space: nowrap;
        }
        .inbox-decided--approved {
          background: var(--green-bg);
          color: var(--green);
          border: 1px solid var(--green);
        }
        .inbox-decided--discarded {
          background: var(--bg-page);
          color: var(--text-3);
          border: 1px solid var(--border);
        }

        .inbox-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 80px 24px;
        }
        .inbox-empty-title { font-size: 16px; font-weight: 600; color: var(--text-1); margin-bottom: 6px; }
        .inbox-empty-sub { font-size: 13px; color: var(--text-3); }

        .taleo-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 38, 100, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 500;
        }
        .taleo-modal {
          background: var(--bg);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border);
          padding: 24px;
          width: min(480px, 90vw);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .taleo-modal h3 { margin: 0; font-size: 16px; font-weight: 700; color: var(--navy); }
        .taleo-note {
          font-size: 12px;
          color: var(--text-3);
          padding: 10px 12px;
          background: var(--bg-page);
          border-radius: var(--radius);
          border-left: 3px solid var(--border-strong);
          line-height: 1.5;
        }

        @media (max-width: 640px) {
          .inbox-item { flex-wrap: wrap; gap: 12px; }
          .inbox-actions { width: 100%; justify-content: flex-end; }
          .inbox-btns { width: 100%; align-items: flex-end; }
        }
      `}</style>
    </div>
  );
}
