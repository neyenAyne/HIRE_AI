import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Globe, ChevronDown, ChevronRight, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const INITIAL_HISTORY = [
  { id: 1, text: 'Hoy 08:00 — 0 candidatos nuevos (ya estaban todos importados)' },
  { id: 2, text: 'Ayer 08:00 — 3 candidatos nuevos importados' },
  { id: 3, text: '31/03 08:00 — 5 candidatos nuevos importados' },
];

function getApiKeyStatus() {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (
    key &&
    key.startsWith('sk-ant-') &&
    key !== 'sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  ) {
    return 'configured';
  }
  return 'missing';
}

export default function Integraciones() {
  const { candidates, forceSync, addToast, orchestrations } = useApp();

  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null); // null | 'success_new' | 'success_none'
  const [syncCount, setSyncCount] = useState(0);
  const [lastSync, setLastSync] = useState('Hoy a las 08:00');
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [apiOpen, setApiOpen] = useState(false);

  const apiKeyStatus = getApiKeyStatus();
  const pendingImportedOffers = orchestrations.filter((orch) => !orch.isVisibleInActiveOffers).length;

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncStatus(null);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const count = forceSync();
    setSyncCount(count);
    setSyncing(false);

    if (count > 0) {
      setSyncStatus('success_new');
      setLastSync('Hace un momento');
      const newEntry = {
        id: Date.now(),
        text: `Hace un momento — ${count} candidatos nuevos importados`,
      };
      setHistory((prev) => [newEntry, ...prev]);
    } else {
      setSyncStatus('success_none');
    }
  };

  const handleLinkedInRequest = () => {
    addToast('Solicitud registrada. Te avisaremos pronto.', 'success');
  };

  return (
    <>
      <style>{`
        .int-page {
          max-width: 740px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .int-header h1 {
          font-size: 24px;
          font-weight: 700;
          color: var(--navy);
          margin: 0 0 4px;
        }
        .int-header p {
          font-size: 14px;
          color: var(--text-3);
          margin: 0;
        }
        .int-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .int-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .int-card-identity {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .int-card-name {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-1);
        }
        .int-pill-connected {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: var(--green-bg);
          color: var(--green);
          border: 1px solid var(--green);
          border-radius: 20px;
          padding: 3px 12px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        .int-pill-disconnected {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: var(--bg-page);
          color: var(--text-3);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 3px 12px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        .int-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px 24px;
        }
        .int-info-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .int-info-label {
          font-size: 12px;
          color: var(--text-3);
          font-weight: 500;
        }
        .int-info-value {
          font-size: 14px;
          color: var(--text-1);
          font-weight: 600;
        }
        .int-history-box {
          background: var(--bg-page);
          border-radius: var(--radius);
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .int-history-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.7px;
          color: var(--text-3);
          margin-bottom: 4px;
        }
        .int-history-entry {
          font-size: 13px;
          color: var(--text-2);
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .int-history-check {
          color: var(--green);
          font-size: 13px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .int-sync-row {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .int-sync-status {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
        }
        .int-sync-status-ok { color: var(--green); }
        .int-sync-btn-icon {
          animation: int-spin 1s linear infinite;
        }
        @keyframes int-spin {
          to { transform: rotate(360deg); }
        }

        /* LinkedIn card */
        .int-card-coming {
          opacity: 0.9;
        }
        .int-card-subtitle {
          font-size: 13px;
          color: var(--text-3);
          margin: 0;
        }
        .int-card-body {
          font-size: 14px;
          color: var(--text-2);
          line-height: 1.6;
          margin: 0;
        }

        /* API section */
        .int-api-toggle {
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-2);
          text-align: left;
          user-select: none;
          transition: color var(--transition);
        }
        .int-api-toggle:hover { color: var(--text-1); }
        .int-api-content {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          color: var(--text-2);
          background: var(--bg-page);
          border-radius: var(--radius);
          padding: 16px;
          line-height: 2;
          white-space: pre-wrap;
          word-break: break-all;
        }
        .int-api-demo-note {
          margin-top: 12px;
          display: inline-flex;
          align-items: flex-start;
          gap: 6px;
          background: var(--yellow-bg);
          color: var(--text-2);
          border: 1px solid color-mix(in srgb, var(--yellow) 35%, transparent);
          border-radius: var(--radius);
          padding: 8px 10px;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.5;
        }
        .int-api-configured { color: var(--green); font-weight: 700; }
        .int-api-missing { color: var(--yellow); font-weight: 700; }

        @media (max-width: 600px) {
          .int-info-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="int-page">
        {/* Header */}
        <div className="int-header">
          <h1>Integraciones</h1>
          <p>Fuentes de datos y sincronización de candidatos</p>
        </div>

        {/* Infojobs card */}
        <div className="int-card">
          <div className="int-card-top">
            <div className="int-card-identity">
              <Briefcase size={24} color="var(--blue)" />
              <span className="int-card-name">Infojobs</span>
            </div>
            <span className="int-pill-connected">
              <span style={{ fontSize: 10 }}>●</span> Conectado
            </span>
          </div>

          {/* Info grid */}
          <div className="int-info-grid">
            <div className="int-info-item">
              <span className="int-info-label">Última sincronización</span>
              <span className="int-info-value">{lastSync}</span>
            </div>
            <div className="int-info-item">
              <span className="int-info-label">Frecuencia</span>
              <span className="int-info-value">Diaria</span>
            </div>
            <div className="int-info-item">
              <span className="int-info-label">Candidatos importados</span>
              <span className="int-info-value">{candidates.length} en total</span>
            </div>
            <div className="int-info-item">
              <span className="int-info-label">Próxima sync</span>
              <span className="int-info-value">Mañana a las 08:00</span>
            </div>
          </div>

          {/* Sync history */}
          <div className="int-history-box">
            <div className="int-history-label">Historial de sincronizaciones</div>
            {history.map((entry) => (
              <div key={entry.id} className="int-history-entry">
                <span className="int-history-check">✓</span>
                <span>{entry.text}</span>
              </div>
            ))}
          </div>

          {pendingImportedOffers > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 'var(--radius)',
                background: 'var(--bg-page)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
                {pendingImportedOffers} ofertas importadas pendientes de activar en Ofertas activas.
              </div>
              <Link to="/entrevistas/mapeo" className="btn btn-ghost btn-sm">
                Ir a entrevistas
              </Link>
            </div>
          )}

          {/* Sync button + status */}
          <div className="int-sync-row">
            <button
              className="btn btn-primary"
              style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 8 }}
              onClick={handleSync}
              disabled={syncing}
            >
              <RefreshCw
                size={15}
                className={syncing ? 'int-sync-btn-icon' : ''}
              />
              {syncing ? 'Sincronizando con Infojobs...' : 'Forzar sincronización ahora'}
            </button>

            {!syncing && syncStatus === 'success_new' && (
              <div className="int-sync-status int-sync-status-ok">
                <CheckCircle2 size={15} />
                Sincronización completada — {syncCount} candidatos nuevos importados
              </div>
            )}
            {!syncing && syncStatus === 'success_none' && (
              <div className="int-sync-status int-sync-status-ok">
                <CheckCircle2 size={15} />
                No hay candidatos nuevos
              </div>
            )}
          </div>
        </div>

        {/* LinkedIn card */}
        <div className="int-card int-card-coming">
          <div className="int-card-top">
            <div className="int-card-identity">
              <Globe size={22} color="var(--text-3)" />
              <span className="int-card-name" style={{ color: 'var(--text-2)' }}>LinkedIn</span>
            </div>
            <span className="int-pill-disconnected">
              <span style={{ fontSize: 10 }}>○</span> No conectado
            </span>
          </div>

          <p className="int-card-subtitle">Red profesional — Integración en desarrollo</p>

          <p className="int-card-body">
            Esta integración estará disponible en una próxima versión. Permite importar candidatos
            directamente desde ofertas publicadas en LinkedIn.
          </p>

          <div>
            <button className="btn btn-secondary" onClick={handleLinkedInRequest}>
              Solicitar acceso anticipado
            </button>
          </div>
        </div>

        {/* API config — collapsible */}
        <div className="int-card">
          <button className="int-api-toggle" onClick={() => setApiOpen((v) => !v)}>
            {apiOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            Configuración técnica
          </button>

          {apiOpen && (
            <div className="int-api-content">
              {`Fuente de candidaturas: Infojobs Employer API v2\nAutenticación: OAuth 2.0 (simulado en modo demo)\nEndpoint: https://api.infojobs.net/api/9/resume (simulado)\n\nIntegración ATS: Taleo Oracle\nLa integración con Taleo Oracle envía notificaciones de recomendación al ATS.\nEl proceso contractual y de alta del candidato continúa dentro de Taleo por el equipo de RRHH.\n\nClave de IA (Anthropic):\nEn esta demo local, la clave se inyecta en el frontend desde un archivo .env.\nEn producción debe moverse al backend para no quedar expuesta en el bundle.\nEstado: `}
              {apiKeyStatus === 'configured' ? (
                <span className="int-api-configured">● Configurada</span>
              ) : (
                <span className="int-api-missing">⚠ No configurada — añade la clave en .env</span>
              )}
              {/* Codex audit fix: explicit demo-only note so the frontend-key risk is obvious in the UI. */}
              <div className="int-api-demo-note">
                <span>●</span>
                <span>Modo demo local: la clave vive en el frontend. No usar esta configuración en entornos compartidos o producción.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
