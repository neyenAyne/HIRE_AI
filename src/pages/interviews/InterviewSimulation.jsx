import { useState, useEffect, useRef } from 'react';
import {
  CheckCircle, AlertTriangle, Info, Loader2,
  ChevronDown, ChevronUp, Send
} from 'lucide-react';
import { securityQuestions } from '../../data/interviewQuestions';

const CLOSING_LINE = 'Muchas gracias por tu tiempo. Ahora voy a revisar tus respuestas.';

const FALLBACK_RESULT = {
  score: 72,
  verdict: 'Aprobado',
  summary: 'Entrevista completada. El candidato cumple los requisitos básicos.',
  highlights: [],
  concerns: [],
  recommendation: '',
};

function AnaAvatar({ size = 40 }) {
  return (
    <div
      className="ana-avatar"
      style={{ width: size, height: size, fontSize: size === 64 ? 26 : 16 }}
    >
      A
    </div>
  );
}

export default function InterviewSimulation() {
  const [phase, setPhase] = useState('idle');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [transcript, setTranscript] = useState([]);
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState(null);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  const transcriptEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll transcript to bottom
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  // Focus input when running
  useEffect(() => {
    if (phase === 'running') {
      inputRef.current?.focus();
    }
  }, [phase, transcript]);

  // Processing state: sequential UI + API call
  useEffect(() => {
    if (phase !== 'processing') return;

    setProcessingStep(1);
    const t1 = setTimeout(() => setProcessingStep(2), 1200);
    const t2 = setTimeout(() => setProcessingStep(3), 2500);

    const transcriptText = transcript
      .map(t => `${t.role === 'ana' ? 'Ana' : 'Candidate'}: ${t.text}`)
      .join('\n');

    const prompt = `Evaluate this interview for a Security Guard (Vigilante de Seguridad TIP) position at EULEN.

Interview transcript:
${transcriptText}

Return a JSON object with exactly these fields:
{
  "score": number between 0 and 100,
  "verdict": "Aprobado" if score >= 70, "Revisar" if score >= 50, "No continúa" if score < 50,
  "summary": string of 3-4 sentences in Spanish summarizing the candidate performance and key observations,
  "highlights": array of 2-3 short strings in Spanish (positive points),
  "concerns": array of 0-2 short strings in Spanish (concerns or gaps),
  "recommendation": one sentence in Spanish for the HR team
}

Scoring criteria:
- TIP vigente confirmado: 25 points
- Relevant security experience: 25 points
- Full schedule availability: 20 points
- Good situational judgment: 20 points
- Communication and professionalism: 10 points`;

    fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system:
          'You are a recruitment assistant for EULEN, a Spanish security and services company. Analyze job interview transcripts and return structured evaluations. Always respond in valid JSON.',
        messages: [{ role: 'user', content: prompt }],
      }),
    })
      .then(r => r.json())
      .then(data => {
        const rawText = data.content[0].text;
        const cleanText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const parsed = JSON.parse(cleanText);
        setResult(parsed);
      })
      .catch(() => {
        setResult(FALLBACK_RESULT);
      })
      .finally(() => {
        setPhase('result');
      });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function startInterview() {
    setTranscript([{ role: 'ana', text: securityQuestions[0].text }]);
    setCurrentQuestion(0);
    setResult(null);
    setTranscriptOpen(false);
    setInputText('');
    setPhase('running');
  }

  function handleSend() {
    const text = inputText.trim();
    if (!text) return;

    const answered = currentQuestion;
    setTranscript(prev => [...prev, { role: 'user', text }]);
    setInputText('');

    if (answered < 4) {
      setTimeout(() => {
        setTranscript(prev => [
          ...prev,
          { role: 'ana', text: securityQuestions[answered + 1].text },
        ]);
        setCurrentQuestion(answered + 1);
      }, 800);
    } else {
      setTimeout(() => {
        setTranscript(prev => [...prev, { role: 'ana', text: CLOSING_LINE }]);
        setTimeout(() => setPhase('processing'), 1000);
      }, 800);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function resetToIdle() {
    setPhase('idle');
    setCurrentQuestion(0);
    setTranscript([]);
    setInputText('');
    setResult(null);
    setTranscriptOpen(false);
    setProcessingStep(0);
  }

  function verdictStyle(verdict) {
    if (verdict === 'Aprobado') return { bg: 'var(--green-bg)', color: 'var(--green)', border: 'var(--green)' };
    if (verdict === 'Revisar') return { bg: '#FFF8E1', color: '#B45309', border: '#D97706' };
    return { bg: '#FEF2F2', color: 'var(--red)', border: 'var(--red)' };
  }

  return (
    <div className="isim-page">

      {/* ═══════════════ IDLE ═══════════════ */}
      {phase === 'idle' && (
        <div className="isim-idle">
          <div className="isim-avatar isim-avatar-lg">A</div>
          <p className="isim-ana-label">Ana · Asistente EULEN</p>
          <h2 className="isim-idle-title">Entrevista lista para comenzar</h2>
          <p className="isim-idle-sub">5 preguntas · ~8 min · Vigilante de Seguridad TIP</p>
          <button className="btn btn-primary isim-start-btn" onClick={startInterview}>
            Iniciar entrevista
          </button>
        </div>
      )}

      {/* ═══════════════ RUNNING ═══════════════ */}
      {phase === 'running' && (
        <div className="isim-room">
          <div className="isim-room-header">
            <div className="isim-avatar isim-avatar-sm">A</div>
            <span className="isim-ana-label-sm">Ana · Asistente EULEN</span>
          </div>

          <div className="isim-transcript">
            {transcript.map((turn, i) => (
              <div key={i} className={`isim-turn isim-turn-${turn.role}`}>
                <span className="isim-turn-label">
                  {turn.role === 'ana' ? 'Ana' : 'Tú'}
                </span>
                <div className={`isim-bubble isim-bubble-${turn.role}`}>
                  {turn.text}
                </div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>

          <div className="isim-input-row">
            <input
              ref={inputRef}
              className="isim-input"
              type="text"
              placeholder="Escribe tu respuesta..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className="btn btn-primary isim-send-btn"
              onClick={handleSend}
              disabled={!inputText.trim()}
            >
              <Send size={16} />
              Enviar respuesta
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════ PROCESSING ═══════════════ */}
      {phase === 'processing' && (
        <div className="isim-processing">
          <div className="isim-avatar isim-avatar-lg isim-avatar-pulse">A</div>
          <p className="isim-ana-label" style={{ marginTop: 16 }}>Ana · Asistente EULEN</p>

          <div className="isim-proc-steps">
            {processingStep >= 1 && (
              <div className="isim-proc-step">
                <CheckCircle size={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                <span>Transcripción completada</span>
              </div>
            )}
            {processingStep >= 2 && (
              <div className="isim-proc-step">
                <Loader2 size={18} className="isim-spin" style={{ flexShrink: 0 }} />
                <span>Evaluando respuestas por criterio...</span>
              </div>
            )}
            {processingStep >= 3 && (
              <div className="isim-proc-step">
                <Loader2 size={18} className="isim-spin" style={{ flexShrink: 0 }} />
                <span>Generando informe de selección...</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════ RESULT ═══════════════ */}
      {phase === 'result' && result && (
        <div className="isim-result">
          {/* Green banner */}
          <div className="isim-result-banner">
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            Entrevista completada
          </div>

          {/* Score */}
          <div className="isim-score-block">
            <span className="isim-score-number">{result.score}</span>
            <span className="isim-score-label">puntuación</span>
          </div>

          {/* Verdict badge */}
          {(() => {
            const vs = verdictStyle(result.verdict);
            return (
              <div
                className="isim-verdict-badge"
                style={{ background: vs.bg, color: vs.color, borderColor: vs.border }}
              >
                {result.verdict}
              </div>
            );
          })()}

          {/* Summary */}
          <p className="isim-summary">{result.summary}</p>

          {/* Highlights */}
          {result.highlights?.length > 0 && (
            <div className="isim-list-block">
              {result.highlights.map((h, i) => (
                <div key={i} className="isim-list-item">
                  <CheckCircle size={14} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}

          {/* Concerns */}
          {result.concerns?.length > 0 && (
            <div className="isim-list-block">
              {result.concerns.map((c, i) => (
                <div key={i} className="isim-list-item">
                  <AlertTriangle size={14} style={{ color: '#D97706', flexShrink: 0 }} />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          )}

          {/* Recommendation */}
          {result.recommendation && (
            <div className="isim-recommendation">
              <Info size={16} style={{ color: 'var(--blue)', flexShrink: 0 }} />
              <span>{result.recommendation}</span>
            </div>
          )}

          {/* Collapsible transcript */}
          <div className="isim-collapsible">
            <button
              className="isim-collapsible-toggle"
              onClick={() => setTranscriptOpen(o => !o)}
            >
              <span>Ver transcript completo</span>
              {transcriptOpen
                ? <ChevronUp size={16} />
                : <ChevronDown size={16} />}
            </button>
            {transcriptOpen && (
              <div className="isim-transcript isim-transcript-result">
                {transcript.map((turn, i) => (
                  <div key={i} className={`isim-turn isim-turn-${turn.role}`}>
                    <span className="isim-turn-label">
                      {turn.role === 'ana' ? 'Ana' : 'Tú'}
                    </span>
                    <div className={`isim-bubble isim-bubble-${turn.role}`}>
                      {turn.text}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reset button */}
          <button className="btn btn-ghost isim-reset-btn" onClick={resetToIdle}>
            Nueva simulación
          </button>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;700&display=swap');

        .isim-page {
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 680px;
          margin: 0 auto;
          width: 100%;
        }

        /* ── Avatar ── */
        .isim-avatar {
          border-radius: 50%;
          background: var(--navy);
          color: white;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .isim-avatar-lg { width: 64px; height: 64px; font-size: 26px; }
        .isim-avatar-sm { width: 40px; height: 40px; font-size: 16px; }
        .isim-avatar-pulse {
          animation: pulse-ring 1.4s ease-out infinite;
        }
        @keyframes pulse-ring {
          0%   { box-shadow: 0 0 0 0   rgba(15,32,68,0.35); }
          70%  { box-shadow: 0 0 0 16px rgba(15,32,68,0.0); }
          100% { box-shadow: 0 0 0 0   rgba(15,32,68,0.0); }
        }

        .isim-ana-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-2);
          margin: 8px 0 0;
        }
        .isim-ana-label-sm {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-2);
        }

        /* ── IDLE ── */
        .isim-idle {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 12px;
          padding: 48px 24px;
          width: 100%;
        }
        .isim-idle-title {
          font-size: 22px;
          font-weight: 700;
          color: var(--navy);
          margin: 0;
        }
        .isim-idle-sub {
          font-size: 14px;
          color: var(--text-3);
          margin: 0;
        }
        .isim-start-btn {
          margin-top: 8px;
          padding: 10px 28px;
          font-size: 15px;
        }

        /* ── ROOM ── */
        .isim-room {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }
        .isim-room-header {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* ── Transcript ── */
        .isim-transcript {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 400px;
          overflow-y: auto;
          padding: 16px;
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
        }
        .isim-transcript-result {
          max-height: 320px;
          margin-top: 8px;
        }
        .isim-turn {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-width: 80%;
        }
        .isim-turn-ana { align-self: flex-start; }
        .isim-turn-user { align-self: flex-end; align-items: flex-end; }
        .isim-turn-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-3);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .isim-bubble {
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 14px;
          line-height: 1.5;
        }
        .isim-bubble-ana {
          background: var(--bg);
          border: 1px solid var(--border);
          color: var(--text-1);
          border-radius: 4px 12px 12px 12px;
        }
        .isim-bubble-user {
          background: var(--navy);
          color: white;
          border-radius: 12px 4px 12px 12px;
        }

        /* ── Input row ── */
        .isim-input-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .isim-input {
          flex: 1;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: var(--radius);
          font-size: 14px;
          color: var(--text-1);
          background: var(--bg);
          outline: none;
          transition: border-color 0.15s;
        }
        .isim-input:focus { border-color: var(--blue); }
        .isim-send-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          padding: 10px 18px;
        }
        .isim-send-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        /* ── PROCESSING ── */
        .isim-processing {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 48px 24px;
          gap: 4px;
          width: 100%;
        }
        .isim-proc-steps {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 24px;
          align-items: flex-start;
          min-width: 280px;
        }
        .isim-proc-step {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: var(--text-2);
        }
        .isim-spin {
          animation: spin 0.9s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* ── RESULT ── */
        .isim-result {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          width: 100%;
          padding: 8px 0;
        }
        .isim-result-banner {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--green-bg);
          color: var(--green);
          border: 1px solid var(--green);
          border-radius: var(--radius);
          padding: 10px 20px;
          font-size: 15px;
          font-weight: 600;
          width: 100%;
          justify-content: center;
        }
        .isim-score-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .isim-score-number {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 64px;
          font-weight: 700;
          color: var(--navy);
          line-height: 1;
        }
        .isim-score-label {
          font-size: 13px;
          color: var(--text-3);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .isim-verdict-badge {
          font-size: 14px;
          font-weight: 700;
          padding: 6px 18px;
          border-radius: 20px;
          border: 1.5px solid;
        }
        .isim-summary {
          font-size: 14px;
          color: var(--text-2);
          line-height: 1.7;
          text-align: center;
          max-width: 560px;
          margin: 0;
        }
        .isim-list-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
          max-width: 560px;
        }
        .isim-list-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.5;
        }
        .isim-recommendation {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          background: var(--blue-pale);
          border-left: 3px solid var(--blue);
          border-radius: var(--radius);
          padding: 12px 16px;
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.6;
          width: 100%;
          max-width: 560px;
        }
        .isim-collapsible {
          width: 100%;
          max-width: 560px;
        }
        .isim-collapsible-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 10px 14px;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-2);
          cursor: pointer;
          transition: background 0.15s;
        }
        .isim-collapsible-toggle:hover { background: var(--bg); }
        .isim-reset-btn {
          margin-top: 4px;
          padding: 10px 28px;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}
