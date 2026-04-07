import { useState } from 'react';
import {
  Clock, CheckCircle, AlertTriangle, XCircle,
  ChevronDown, ChevronUp, Trash2, MessageSquare, Mic, ClipboardList
} from 'lucide-react';

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem('recruitai_sim_history') || '[]');
  } catch { return []; }
}

function getJobTitle(jobId) {
  try {
    const jobs = JSON.parse(localStorage.getItem('recruitai_jobs') || '[]');
    return jobs.find(j => j.id === jobId)?.title || jobId;
  } catch { return jobId; }
}

function getDimensionLabel(jobId, key, type) {
  try {
    const configs = JSON.parse(localStorage.getItem('recruitai_job_configs') || '{}');
    const config = configs[jobId];
    if (!config) return key;
    const dims = type === 'skill' ? config.skillDimensions : config.reliabilityDimensions;
    return dims?.find(d => d.key === key)?.label || key;
  } catch { return key; }
}

function verdictColor(verdict) {
  if (verdict === 'Aprobado') return 'var(--green)';
  if (verdict === 'Revisar') return 'var(--yellow)';
  return 'var(--red)';
}
function verdictBg(verdict) {
  if (verdict === 'Aprobado') return 'var(--green-bg)';
  if (verdict === 'Revisar') return 'var(--yellow-bg)';
  return 'var(--red-bg)';
}

export default function InterviewHistory() {
  const [history, setHistory] = useState(getHistory);
  const [expanded, setExpanded] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  function deleteEntry(id) {
    const updated = history.filter(e => e.id !== id);
    localStorage.setItem('recruitai_sim_history', JSON.stringify(updated));
    setHistory(updated);
    setConfirmDelete(null);
    setExpanded(null);
  }

  function clearAll() {
    localStorage.removeItem('recruitai_sim_history');
    setHistory([]);
    setConfirmClearAll(false);
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <style>{`
        .ih-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:24px; }
        .ih-title { font-size:22px; font-weight:700; color:var(--navy); margin:0 0 4px; }
        .ih-sub { font-size:13px; color:var(--text-3); margin:0; }
        .ih-empty { text-align:center; padding:48px 24px; color:var(--text-3); }
        .ih-empty-icon { font-size:40px; margin-bottom:12px; }
        .ih-list { display:flex; flex-direction:column; gap:12px; }
        .ih-card { background:var(--bg-card); border:1.5px solid var(--border); border-radius:var(--radius-lg); overflow:hidden; }
        .ih-card-header { display:flex; align-items:center; gap:12px; padding:16px 20px; cursor:pointer; transition:background 0.15s; }
        .ih-card-header:hover { background:var(--bg-page); }
        .ih-score { font-family:'IBM Plex Mono',monospace; font-size:28px; font-weight:700; color:var(--navy); line-height:1; min-width:48px; }
        .ih-meta { flex:1; }
        .ih-job-title { font-size:14px; font-weight:600; color:var(--navy); }
        .ih-date { font-size:12px; color:var(--text-3); margin-top:2px; display:flex; align-items:center; gap:4px; }
        .ih-verdict { font-size:12px; font-weight:700; padding:3px 10px; border-radius:10px; border:1.5px solid; white-space:nowrap; }
        .ih-mode-badge { font-size:11px; color:var(--text-3); display:flex; align-items:center; gap:3px; }
        .ih-expand-btn { background:none; border:none; cursor:pointer; color:var(--text-3); padding:4px; }
        .ih-body { border-top:1px solid var(--border); padding:16px 20px; display:flex; flex-direction:column; gap:16px; }
        .ih-summary { font-size:13px; color:var(--text-2); line-height:1.6; }
        .ih-section-title { font-size:11px; font-weight:700; color:var(--text-3); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:8px; }
        .ih-skill-row { display:flex; flex-direction:column; gap:3px; }
        .ih-skill-header { display:flex; justify-content:space-between; align-items:center; }
        .ih-skill-label { font-size:13px; color:var(--text-1); }
        .ih-skill-score { font-family:'IBM Plex Mono',monospace; font-size:12px; font-weight:700; color:var(--navy); }
        .ih-bar-bg { height:4px; background:var(--bg-page); border-radius:2px; width:100%; }
        .ih-bar-fill { height:4px; border-radius:2px; }
        .ih-bar-green { background:var(--green); }
        .ih-bar-amber { background:var(--yellow); }
        .ih-bar-red { background:var(--red); }
        .ih-justification { font-size:11px; color:var(--text-3); font-style:italic; }
        .ih-transcript { background:var(--bg-page); border-radius:var(--radius); padding:12px; display:flex; flex-direction:column; gap:10px; max-height:300px; overflow-y:auto; }
        .ih-turn { display:flex; flex-direction:column; gap:2px; max-width:80%; }
        .ih-turn-ana { align-self:flex-start; }
        .ih-turn-user { align-self:flex-end; align-items:flex-end; }
        .ih-turn-label { font-size:10px; font-weight:700; color:var(--text-3); text-transform:uppercase; letter-spacing:0.04em; }
        .ih-bubble { padding:8px 12px; border-radius:10px; font-size:13px; line-height:1.4; }
        .ih-bubble-ana { background:var(--bg-card); border:1px solid var(--border); color:var(--text-1); border-radius:4px 10px 10px 10px; }
        .ih-bubble-user { background:var(--navy); color:white; border-radius:10px 4px 10px 10px; }
        .ih-actions { display:flex; justify-content:flex-end; gap:8px; }
        .ih-del-btn { font-size:12px; color:var(--red); background:none; border:1px solid var(--red); border-radius:var(--radius); padding:4px 12px; cursor:pointer; display:flex; align-items:center; gap:4px; }
        .ih-del-btn:hover { background:#FEF2F2; }
        .ih-clear-btn { font-size:12px; color:var(--text-3); background:none; border:1px solid var(--border); border-radius:var(--radius); padding:6px 14px; cursor:pointer; }
        .ih-clear-btn:hover { color:var(--red); border-color:var(--red); }
        .ih-rec { background:var(--blue-pale); border-left:3px solid var(--blue); border-radius:var(--radius); padding:10px 14px; font-size:12px; color:var(--text-2); }
      `}</style>

      <div className="ih-header">
        <div>
          <h1 className="ih-title">Historial de simulaciones</h1>
          <p className="ih-sub">
            {history.length === 0
              ? 'Sin simulaciones todavía'
              : `${history.length} entrevista${history.length !== 1 ? 's' : ''} guardada${history.length !== 1 ? 's' : ''} en este dispositivo`
            }
          </p>
        </div>
        {history.length > 0 && (
          !confirmClearAll ? (
            <button className="ih-clear-btn" onClick={() => setConfirmClearAll(true)}>
              Borrar todo
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--red)', fontWeight: 600 }}>
                ¿Borrar las {history.length} entrevistas? No se puede deshacer.
              </span>
              <button
                className="ih-clear-btn"
                style={{ color: 'var(--red)', borderColor: 'var(--red)' }}
                onClick={(e) => { e.stopPropagation(); clearAll(); }}
              >
                Sí, borrar todo
              </button>
              <button
                className="ih-clear-btn"
                onClick={(e) => { e.stopPropagation(); setConfirmClearAll(false); }}
              >
                Cancelar
              </button>
            </div>
          )
        )}
      </div>

      {history.length === 0 ? (
        <div className="ih-empty">
          <div className="ih-empty-icon"><ClipboardList size={40} color="var(--text-3)" /></div>
          <p style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: 4 }}>Sin simulaciones todavía</p>
          <p style={{ fontSize: 13 }}>Las entrevistas de simulación aparecerán aquí al terminar.</p>
        </div>
      ) : (
        <div className="ih-list">
          {history.map(entry => {
            const isOpen = expanded === entry.id;
            const skills = Object.entries(entry.skillScores || {});
            const indicators = Object.entries(entry.reliabilityScores || {});
            const entryTranscript = entry.transcript || [];
            return (
              <div key={entry.id} className="ih-card">
                <div className="ih-card-header" onClick={() => setExpanded(isOpen ? null : entry.id)}>
                  <span className="ih-score">{entry.scoreGlobal ?? '—'}</span>
                  <div className="ih-meta">
                    <div className="ih-job-title">{getJobTitle(entry.jobId)}</div>
                    <div className="ih-date">
                      <Clock size={11} />
                      {formatDate(entry.timestamp)}
                      <span className="ih-mode-badge" style={{ marginLeft: 6 }}>
                        {entry.mode === 'voice'
                          ? <><Mic size={11} /> Voz</>
                          : <><MessageSquare size={11} /> Escrita</>
                        }
                      </span>
                    </div>
                  </div>
                  <span
                    className="ih-verdict"
                    style={{ color: verdictColor(entry.verdict), background: verdictBg(entry.verdict), borderColor: verdictColor(entry.verdict) }}
                  >
                    {entry.verdict}
                  </span>
                  <button className="ih-expand-btn">
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>

                {isOpen && (
                  <div className="ih-body">
                    {/* Part completion badges */}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      {[1, 2, 3].map(p => (
                        <span key={p} style={{
                          fontSize: 11, padding: '2px 8px', borderRadius: 10,
                          background: (entry.partsCompleted ?? 0) >= p ? 'var(--green-bg)' : 'var(--bg-page)',
                          color: (entry.partsCompleted ?? 0) >= p ? 'var(--green)' : 'var(--text-3)',
                          border: '1px solid',
                          borderColor: (entry.partsCompleted ?? 0) >= p ? 'var(--green)' : 'var(--border)',
                          fontWeight: 600,
                        }}>
                          Parte {p} {(entry.partsCompleted ?? 0) >= p ? '\u2713' : '\u2014'}
                        </span>
                      ))}
                    </div>

                    {entry.summary && <p className="ih-summary">{entry.summary}</p>}

                    {skills.length > 0 && (
                      <div>
                        <div className="ih-section-title">Requisitos del puesto</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          {skills.map(([key, sc]) => {
                            const score = sc?.score ?? 0;
                            const colorClass = score >= 8 ? 'ih-bar-green' : score >= 6 ? 'ih-bar-amber' : 'ih-bar-red';
                            return (
                              <div key={key} className="ih-skill-row">
                                <div className="ih-skill-header">
                                  <span className="ih-skill-label">{getDimensionLabel(entry.jobId, key, 'skill')}</span>
                                  <span className="ih-skill-score">{score}/10</span>
                                </div>
                                <div className="ih-bar-bg">
                                  <div className={`ih-bar-fill ${colorClass}`} style={{ width: `${score * 10}%` }} />
                                </div>
                                {sc?.justification && <span className="ih-justification">{sc.justification}</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {indicators.length > 0 && (
                      <div>
                        <div className="ih-section-title">Indicadores de idoneidad</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          {indicators.map(([key, sc]) => {
                            const score = sc?.score ?? 0;
                            const colorClass = score >= 8 ? 'ih-bar-green' : score >= 6 ? 'ih-bar-amber' : 'ih-bar-red';
                            return (
                              <div key={key} className="ih-skill-row">
                                <div className="ih-skill-header">
                                  <span className="ih-skill-label">{getDimensionLabel(entry.jobId, key, 'indicator')}</span>
                                  <span className="ih-skill-score">{score}/10</span>
                                </div>
                                <div className="ih-bar-bg">
                                  <div className={`ih-bar-fill ${colorClass}`} style={{ width: `${score * 10}%` }} />
                                </div>
                                {sc?.justification && <span className="ih-justification">{sc.justification}</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {entry.recommendation && (
                      <div className="ih-rec">{entry.recommendation}</div>
                    )}

                    <div>
                      <div className="ih-section-title">Transcript de la entrevista</div>
                      {entryTranscript.length > 0 ? (
                        <div className="ih-transcript">
                          {entryTranscript.map((turn, i) => (
                            <div key={i} className={`ih-turn ${turn.role === 'ana' ? 'ih-turn-ana' : 'ih-turn-user'}`}>
                              <span className="ih-turn-label">{turn.role === 'ana' ? 'Ana' : 'Tú'}</span>
                              <div className={`ih-bubble ${turn.role === 'ana' ? 'ih-bubble-ana' : 'ih-bubble-user'}`}>
                                {turn.text}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: 13, color: 'var(--text-3)', fontStyle: 'italic', padding: '8px 0', margin: 0 }}>
                          Transcript no disponible para esta sesión.
                        </p>
                      )}
                    </div>

                    <div className="ih-actions">
                      {confirmDelete === entry.id ? (
                        <>
                          <span style={{ fontSize: 12, color: 'var(--text-2)', alignSelf: 'center' }}>¿Borrar esta entrevista?</span>
                          <button className="ih-del-btn" onClick={(e) => { e.stopPropagation(); deleteEntry(entry.id); }}>Sí, borrar</button>
                          <button className="ih-del-btn" style={{ color: 'var(--text-3)', borderColor: 'var(--border)' }} onClick={(e) => { e.stopPropagation(); setConfirmDelete(null); }}>Cancelar</button>
                        </>
                      ) : (
                        <button className="ih-del-btn" onClick={(e) => { e.stopPropagation(); setConfirmDelete(entry.id); }}>
                          <Trash2 size={12} /> Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
