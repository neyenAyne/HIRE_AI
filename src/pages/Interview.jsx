import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Mic, Pause, Square, Play, Send, CheckCircle2, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSpeech } from '../hooks/useSpeech';
import { useClaude } from '../hooks/useClaude';
import { getQuestionsForJob } from '../data/interviewQuestions';
import { buildInterviewTurnPrompt, buildEvaluationPrompt } from '../services/prompts';
import { getInitials, formatElapsedTime } from '../utils/formatters';
import { STAGES } from '../utils/constants';
import { getSimulatedInterview, getSimulatedScore } from '../data/simulatedInterviews';
import ScoreRing from '../components/ui/ScoreRing';

// ── Voice indicator ───────────────────────────────────────────────────────────
function VoiceIndicator({ state }) {
  if (state === 'listening') {
    return (
      <div className="iv-listening-row">
        <div className="iv-rec-dot" />
        <span className="iv-rec-label">Grabando...</span>
      </div>
    );
  }
  if (state === 'processing') {
    return <div className="iv-spinner-indicator" />;
  }
  if (state === 'speaking') {
    return (
      <div className="iv-voice-bars">
        <div className="iv-bar iv-bar-speaking" style={{ animationDelay: '0s',   height: '12px' }} />
        <div className="iv-bar iv-bar-speaking" style={{ animationDelay: '0.10s', height: '20px' }} />
        <div className="iv-bar iv-bar-speaking" style={{ animationDelay: '0.20s', height: '16px' }} />
        <div className="iv-bar iv-bar-speaking" style={{ animationDelay: '0.30s', height: '22px' }} />
        <div className="iv-bar iv-bar-speaking" style={{ animationDelay: '0.40s', height: '14px' }} />
      </div>
    );
  }
  return (
    <div className="iv-voice-bars">
      <div className="iv-bar iv-bar-idle" style={{ height: '8px' }} />
      <div className="iv-bar iv-bar-idle" style={{ height: '8px' }} />
      <div className="iv-bar iv-bar-idle" style={{ height: '8px' }} />
      <div className="iv-bar iv-bar-idle" style={{ height: '8px' }} />
      <div className="iv-bar iv-bar-idle" style={{ height: '8px' }} />
    </div>
  );
}

// ── Chat message ──────────────────────────────────────────────────────────────
function ChatMessage({ speaker, text, isInterim, timestamp }) {
  const isAna = speaker === 'ANA' || speaker === 'ana';
  return (
    <div
      className={`iv-msg-row ${isAna ? 'iv-msg-ana' : 'iv-msg-candidate'}`}
      style={{ animation: 'messageIn 200ms ease both' }}
    >
      {isAna && <div className="iv-msg-avatar">A</div>}
      <div className="iv-msg-bubble-wrap">
        <div
          className={`iv-msg-bubble ${isAna ? 'iv-bubble-ana' : 'iv-bubble-candidate'}`}
          style={isInterim ? { opacity: 0.5, fontStyle: 'italic' } : undefined}
        >
          {text}
        </div>
        {timestamp && (
          <div className={`iv-msg-ts ${isAna ? '' : 'iv-msg-ts-right'}`}>{timestamp}</div>
        )}
      </div>
    </div>
  );
}

// ── Typing dots ───────────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="iv-msg-row iv-msg-ana" style={{ animation: 'messageIn 200ms ease both' }}>
      <div className="iv-msg-avatar">A</div>
      <div className="iv-bubble-ana iv-typing-dots">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Interview() {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const { getCandidate, getJob, updateCandidate, addToast, getJobConfig } = useApp();
  const { call: callClaude, isLoading: claudeLoading } = useClaude();
  const {
    isSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    getFinalTranscript,
  } = useSpeech();

  const candidate = getCandidate(candidateId);
  const job = candidate ? getJob(candidate.jobId) : null;
  const jobConfig = candidate ? getJobConfig(candidate.jobId) : null;
  const questions = jobConfig?.questions ?? (candidate ? getQuestionsForJob(candidate.jobId) : []);

  // Live interview state
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [fallbackText, setFallbackText] = useState('');

  // Simulation state
  const [simMode, setSimMode] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [simAnalyzing, setSimAnalyzing] = useState(false);
  const [simResult, setSimResult] = useState(null);
  const [simTyping, setSimTyping] = useState(false);
  const [simMessages, setSimMessages] = useState([]);
  const [simQuestionIndex, setSimQuestionIndex] = useState(0);
  const [simElapsed, setSimElapsed] = useState(0);

  const timerRef = useRef(null);
  const simTimerRef = useRef(null);
  const chatEndRef = useRef(null);
  const processingRef = useRef(false);
  const elapsedRef = useRef(0);
  const simAbortRef = useRef(false);

  const voiceState = isSpeaking
    ? 'speaking'
    : isListening
    ? 'listening'
    : claudeLoading
    ? 'processing'
    : 'idle';

  const voiceStateLabel = {
    speaking: 'Hablando (Ana)',
    listening: 'Escuchando',
    processing: 'Procesando',
    idle: 'Inactivo',
  }[voiceState];

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, simMessages, interimTranscript, simTyping]);

  // Live interview timer
  useEffect(() => {
    if (started && !paused && !finished && !simMode) {
      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(s => s + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [started, paused, finished, simMode]);

  // Simulation timer
  useEffect(() => {
    if (simRunning && !simAnalyzing && !simResult) {
      simTimerRef.current = setInterval(() => {
        setSimElapsed(s => s + 1);
      }, 1000);
    } else {
      clearInterval(simTimerRef.current);
    }
    return () => clearInterval(simTimerRef.current);
  }, [simRunning, simAnalyzing, simResult]);

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ── Simulation runner ───────────────────────────────────────────────────────
  const runSimulation = useCallback(async () => {
    if (!candidate || !job) return;
    simAbortRef.current = false;
    setSimMode(true);
    setSimRunning(true);
    setSimMessages([]);
    setSimQuestionIndex(0);
    setSimElapsed(0);
    setSimResult(null);
    setSimAnalyzing(false);

    const turns = getSimulatedInterview(candidate.jobId);
    const builtTranscript = [];

    for (let i = 0; i < turns.length; i++) {
      if (simAbortRef.current) return;

      setSimQuestionIndex(i);

      // Ana typing indicator
      setSimTyping(true);
      await sleep(1500);
      if (simAbortRef.current) return;
      setSimTyping(false);

      // Ana speaks
      const anaMsg = { speaker: 'ANA', text: turns[i].ana, timestamp: formatElapsedTime(simElapsed) };
      builtTranscript.push(anaMsg);
      setSimMessages(prev => [...prev, anaMsg]);

      await sleep(1000);
      if (simAbortRef.current) return;

      // Candidate interim (dim text)
      const candidateMsg = { speaker: 'CANDIDATO', text: turns[i].candidate, timestamp: '' };
      setSimMessages(prev => [...prev, { ...candidateMsg, isInterim: true }]);

      await sleep(800);
      if (simAbortRef.current) return;

      // Candidate confirmed
      setSimMessages(prev =>
        prev.map((m, idx) =>
          idx === prev.length - 1 ? { ...m, isInterim: false, timestamp: formatElapsedTime(simElapsed) } : m
        )
      );
      builtTranscript.push({ ...candidateMsg, timestamp: formatElapsedTime(simElapsed) });

      await sleep(1200);
      if (simAbortRef.current) return;
    }

    // Advance dots to end
    setSimQuestionIndex(turns.length);

    // Analyzing phase
    setSimAnalyzing(true);
    clearInterval(simTimerRef.current);
    await sleep(2000);
    if (simAbortRef.current) return;
    setSimAnalyzing(false);

    // Compute result
    const scoreData = getSimulatedScore(candidate.jobId);
    const finalElapsed = simElapsed;

    // Save to candidate
    updateCandidate(candidateId, {
      interviewTranscript: builtTranscript,
      interviewScore: scoreData.interviewScore,
      interviewScoreBreakdown: scoreData.interviewScoreBreakdown,
      interviewRecommendation: scoreData.interviewRecommendation,
      interviewSummary: scoreData.interviewSummary,
      interviewAlerts: scoreData.interviewAlerts,
      questionsForReviewer: scoreData.questionsForReviewer,
      interviewCompletedAt: new Date().toISOString(),
      interviewDurationMinutes: Math.round(finalElapsed / 60) || 1,
      stage: STAGES.ENTREVISTADO,
    });

    setSimResult(scoreData);
    addToast('Entrevista simulada completada. Evaluación guardada.', 'success');
  }, [candidate, job, candidateId, updateCandidate, addToast, simElapsed]);

  // ── Live interview ──────────────────────────────────────────────────────────
  const finishInterview = useCallback(
    async (finalTranscript) => {
      clearInterval(timerRef.current);
      stopListening();
      stopSpeaking();
      setCompleting(true);

      // Step 1: save transcript and move to entrevistado
      updateCandidate(candidateId, {
        interviewTranscript: finalTranscript,
        stage: STAGES.ENTREVISTADO,
        interviewCompletedAt: new Date().toISOString(),
        interviewDurationMinutes: Math.round(elapsedRef.current / 60) || 1,
      });

      // Step 2: call evaluation if we have the data
      if (job && candidate && finalTranscript.length > 0) {
        try {
          const evalPrompt = buildEvaluationPrompt(job, candidate, finalTranscript, jobConfig);
          const raw = await callClaude({
            system: evalPrompt.system,
            messages: evalPrompt.messages,
            maxTokens: 1000,
          });

          if (raw) {
            const clean = raw.replace(/```json|```/g, '').trim();
            const parsed = JSON.parse(clean);

            // Build scoreBreakdown — handle both old (criteria) and new (skillsBlock + reliabilityBlock) formats
            let scoreBreakdown = parsed.criteria ?? null;
            if (parsed.skillsBlock) {
              scoreBreakdown = { ...parsed.skillsBlock };
              if (parsed.reliabilityBlock) {
                scoreBreakdown.reliabilityBlock = parsed.reliabilityBlock;
              }
            }

            updateCandidate(candidateId, {
              interviewScore: parsed.finalScore ?? null,
              interviewRecommendation: parsed.recommendation ?? null,
              interviewSummary: parsed.executiveSummary ?? null,
              interviewAlerts: parsed.alerts ?? [],
              questionsForReviewer: parsed.questionsForReviewer ?? [],
              interviewScoreBreakdown: scoreBreakdown,
            });
          }
        } catch {
          addToast(
            'Entrevista guardada. La evaluación automática no pudo completarse.',
            'warning'
          );
        }
      }

      setCompleting(false);
      setFinished(true);
    },
    [candidateId, job, candidate, stopListening, stopSpeaking,
     updateCandidate, callClaude, addToast]
  );

  const processAnswer = useCallback(
    async (answerText, currentIndex, currentTranscript) => {
      if (processingRef.current) return;
      if (!answerText.trim()) return;
      processingRef.current = true;

      const candidateMsg = { speaker: 'CANDIDATO', text: answerText.trim() };
      const updatedTranscript = [...currentTranscript, candidateMsg];
      setTranscript(updatedTranscript);

      const nextIndex = currentIndex + 1;
      const isLast = nextIndex >= questions.length;
      const nextQuestion = isLast ? null : questions[nextIndex];

      const prompt = buildInterviewTurnPrompt(
        job,
        candidate,
        updatedTranscript,
        isLast ? '' : nextQuestion.text,
        currentIndex + 1,
        jobConfig
      );

      const anaResponse = await callClaude({
        system: prompt.system,
        messages: prompt.messages,
        maxTokens: 300,
      });

      const anaText =
        anaResponse ||
        `Muchas gracias por tu respuesta. ${isLast ? `Muchas gracias ${candidate.name.split(' ')[0]}, ha sido un placer hablar contigo. ¡Hasta pronto!` : 'Continuemos.'}`;

      const anaMsg = { speaker: 'ANA', text: anaText };
      const withAna = [...updatedTranscript, anaMsg];
      setTranscript(withAna);

      processingRef.current = false;

      if (isLast) {
        await speak(anaText);
        await finishInterview(withAna);
      } else {
        setQuestionIndex(nextIndex);
        await speak(anaText);
        if (!paused) {
          startListening(async () => {
            stopListening();
            const final = getFinalTranscript();
            await processAnswer(final, nextIndex, withAna);
          });
        }
      }
    },
    [questions, job, candidate, jobConfig, callClaude, speak, finishInterview, startListening, stopListening, getFinalTranscript, paused]
  );

  const handleStart = useCallback(async () => {
    if (!candidate || !job) return;
    setStarted(true);

    const firstQuestion = questions[0];
    const openingText = firstQuestion.text;
    const initialTranscript = [{ speaker: 'ANA', text: openingText }];

    setTranscript(initialTranscript);
    setQuestionIndex(0);

    await speak(openingText);

    if (isSupported) {
      startListening(async () => {
        stopListening();
        const final = getFinalTranscript();
        await processAnswer(final, 0, initialTranscript);
      });
    }
  }, [candidate, job, questions, speak, isSupported, startListening, stopListening, getFinalTranscript, processAnswer]);

  const handlePause = useCallback(() => {
    if (paused) {
      setPaused(false);
    } else {
      setPaused(true);
      stopListening();
      stopSpeaking();
    }
  }, [paused, stopListening, stopSpeaking]);

  const handleEnd = useCallback(async () => {
    stopListening();
    stopSpeaking();
    const firstName = candidate?.name?.split(' ')[0] || '';
    const closingMsg = `Muchas gracias ${firstName}, ha sido un placer hablar contigo. En breve recibirás noticias por parte de nuestro equipo. ¡Hasta pronto!`;
    const finalT = [...transcript, { speaker: 'ANA', text: closingMsg }];
    setTranscript(finalT);
    await finishInterview(finalT);
  }, [stopListening, stopSpeaking, transcript, finishInterview, candidate]);

  const handleFallbackSubmit = useCallback(async () => {
    if (!fallbackText.trim()) return;
    const text = fallbackText.trim();
    setFallbackText('');
    await processAnswer(text, questionIndex, transcript);
  }, [fallbackText, questionIndex, transcript, processAnswer]);

  if (!candidate || !job) {
    return (
      <div className="iv-error">
        <p>Candidato no encontrado.</p>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          Volver
        </button>
        <style>{`.iv-error { padding: 48px; display: flex; flex-direction: column; align-items: center; gap: 16px; }`}</style>
      </div>
    );
  }

  // Derived state
  const activeTranscript = simMode ? simMessages : transcript;
  const activeIndex = simMode ? simQuestionIndex : questionIndex;
  const activeElapsed = simMode ? simElapsed : elapsed;
  const currentQuestion = !simMode && questions[questionIndex];
  const progressPct = questions.length > 0 ? Math.round((activeIndex / questions.length) * 100) : 0;

  // Recommendation label
  const recMap = {
    hire: { label: 'Aprobado', cls: 'badge-success' },
    second_interview: { label: 'Revisión adicional', cls: 'badge-warning' },
    discard: { label: 'No continúa', cls: 'badge-danger' },
  };

  return (
    <>
      <style>{`
        /* Breadcrumb */
        .iv-breadcrumb {
          width: 100%;
          padding: 10px 0 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--text-3);
          flex-shrink: 0;
        }
        .iv-breadcrumb a {
          color: var(--blue);
          text-decoration: none;
          font-weight: 500;
        }
        .iv-breadcrumb a:hover { text-decoration: underline; }
        .iv-breadcrumb-sep { color: var(--border-strong); }
        .iv-breadcrumb-current { color: var(--text-2); font-weight: 500; }

        .iv-root {
          display: flex;
          flex-direction: column;
          height: calc(100vh - var(--header-h) - 48px);
          min-height: 580px;
          gap: 0;
        }
        .iv-panels {
          display: flex;
          flex: 1;
          gap: 16px;
          overflow: hidden;
          min-height: 0;
        }

        /* Simulation banner */
        .iv-sim-banner {
          width: 100%;
          background: var(--blue-subtle);
          border: 1px solid var(--blue-pale);
          border-radius: var(--radius);
          padding: 8px 16px;
          font-size: 13px;
          color: var(--blue);
          font-weight: 500;
          flex-shrink: 0;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .iv-sim-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--blue);
          animation: pulse 1.2s ease-in-out infinite;
          flex-shrink: 0;
        }

        /* Left */
        .iv-left {
          width: 38%;
          flex-shrink: 0;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
        }
        .iv-left-inner {
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          flex: 1;
        }
        .iv-avatar-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          text-align: center;
        }
        .iv-avatar-circle {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: var(--navy);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .iv-cand-name {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-1);
          line-height: 1.3;
        }
        .iv-cand-meta {
          font-size: 13px;
          color: var(--text-3);
        }
        .iv-cand-job {
          font-size: 13px;
          color: var(--text-2);
          font-weight: 500;
        }
        .iv-divider {
          height: 1px;
          background: var(--border);
          margin: 0 -20px;
        }
        .iv-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .iv-section-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: var(--text-3);
        }
        .iv-state-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .iv-state-text {
          font-size: 13px;
          color: var(--text-2);
          font-weight: 500;
        }
        .iv-voice-bars {
          display: flex;
          align-items: center;
          gap: 3px;
          height: 32px;
        }
        .iv-bar {
          width: 4px;
          border-radius: 2px;
        }
        .iv-bar-speaking {
          background: var(--blue);
          animation: speaking 0.6s ease-in-out infinite;
        }
        .iv-bar-idle {
          background: var(--border-strong);
        }
        .iv-listening-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .iv-rec-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--red);
          animation: pulse 1s ease-in-out infinite;
          flex-shrink: 0;
        }
        .iv-rec-label {
          font-size: 13px;
          color: var(--red);
          font-weight: 600;
        }
        .iv-spinner-indicator {
          width: 20px;
          height: 20px;
          border: 2px solid var(--border);
          border-top-color: var(--blue);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          flex-shrink: 0;
        }
        .iv-question-counter {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-1);
        }
        .iv-question-card {
          border-left: 3px solid var(--blue);
          background: var(--blue-subtle);
          padding: 12px 16px;
          border-radius: 0 var(--radius) var(--radius) 0;
          font-size: 14px;
          font-style: italic;
          color: var(--text-2);
          line-height: 1.6;
        }

        /* Right */
        .iv-right-wrapper {
          flex: 1;
          display: flex;
          flex-direction: column;
          position: relative;
          min-width: 0;
        }
        .iv-right {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          overflow: hidden;
          min-height: 0;
        }
        .iv-progress-header {
          padding: 16px 20px 12px;
          border-bottom: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex-shrink: 0;
        }
        .iv-progress-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .iv-dots {
          display: flex;
          align-items: center;
        }
        .iv-dot-wrap {
          display: flex;
          align-items: center;
        }
        .iv-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          flex-shrink: 0;
          transition: all 300ms ease;
        }
        .iv-dot-done { background: var(--blue); }
        .iv-dot-active {
          background: var(--blue);
          box-shadow: 0 0 0 3px var(--blue-pale);
        }
        .iv-dot-pending { background: var(--border); }
        .iv-dot-line {
          width: 28px;
          height: 2px;
          background: var(--border);
          flex-shrink: 0;
        }
        .iv-dot-line-done { background: var(--blue); }
        .iv-timer {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          color: var(--text-3);
        }
        .iv-prog-bar-wrap {
          height: 3px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .iv-prog-bar {
          height: 100%;
          background: var(--blue);
          border-radius: 2px;
          transition: width 600ms ease;
        }

        /* Chat */
        .iv-chat {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-height: 0;
        }
        .interview-pre-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 20px;
          padding: 40px 32px;
          text-align: center;
        }
        .interview-pre-icon {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: var(--blue-pale);
          color: var(--blue);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .interview-pre-title {
          font-size: 16px;
          font-weight: 500;
          color: var(--text-1);
        }
        .interview-pre-items {
          display: flex;
          gap: 24px;
        }
        .interview-pre-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: var(--text-3);
        }
        .interview-pre-num {
          font-size: 20px;
          font-weight: 700;
          color: var(--navy);
          font-family: 'IBM Plex Mono', monospace;
        }
        .interview-pre-hint {
          font-size: 12px;
          color: var(--text-3);
          max-width: 320px;
          line-height: 1.5;
        }
        .iv-msg-row {
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }
        .iv-msg-ana {
          align-self: flex-start;
          max-width: 85%;
        }
        .iv-msg-candidate {
          align-self: flex-end;
          flex-direction: row-reverse;
          max-width: 85%;
        }
        .iv-msg-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--navy);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .iv-msg-bubble-wrap {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .iv-msg-bubble {
          padding: 10px 14px;
          font-size: 14px;
          line-height: 1.6;
        }
        .iv-bubble-ana {
          background: var(--blue-pale);
          border-radius: 0 8px 8px 8px;
          color: var(--navy);
        }
        .iv-bubble-candidate {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 8px 0 8px 8px;
          color: var(--text-2);
        }
        .iv-msg-ts {
          font-size: 10px;
          color: var(--text-3);
          font-family: 'IBM Plex Mono', monospace;
          padding-left: 2px;
        }
        .iv-msg-ts-right {
          text-align: right;
          padding-left: 0;
          padding-right: 2px;
        }

        /* Typing dots */
        .iv-typing-dots {
          padding: 10px 16px;
          display: flex;
          align-items: center;
          gap: 4px;
          border-radius: 0 8px 8px 8px;
        }
        .iv-typing-dots span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--navy);
          animation: typingDot 1.2s ease-in-out infinite;
        }
        .iv-typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .iv-typing-dots span:nth-child(3) { animation-delay: 0.4s; }

        /* Analyzing overlay (inside chat) */
        .iv-analyzing {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 32px;
          animation: fadeIn 200ms ease;
        }
        .iv-analyzing-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid var(--border);
          border-top-color: var(--blue);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        .iv-analyzing-text {
          font-size: 14px;
          color: var(--text-2);
          font-weight: 500;
        }

        /* Result card */
        .iv-result-card {
          margin: 0 20px 16px;
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          animation: fadeIn 300ms ease;
          flex-shrink: 0;
        }
        .iv-result-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .iv-result-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-1);
        }
        .iv-result-summary {
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.5;
        }
        .iv-result-link {
          font-size: 13px;
          color: var(--blue);
          font-weight: 600;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;
        }
        .iv-result-link:hover { text-decoration: underline; }

        /* Fallback */
        .iv-fallback-banner {
          margin: 0 20px;
          padding: 12px 16px;
          background: var(--yellow-bg);
          border: 1px solid var(--yellow);
          border-radius: var(--radius);
          font-size: 13px;
          color: var(--yellow);
          line-height: 1.5;
          flex-shrink: 0;
        }
        .iv-fallback-input-area {
          display: flex;
          gap: 8px;
          padding: 12px 20px;
          flex-shrink: 0;
          border-top: 1px solid var(--border);
          align-items: flex-end;
        }
        .iv-fallback-textarea {
          flex: 1;
          padding: 9px 14px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius);
          font-size: 14px;
          resize: none;
          height: 72px;
          color: var(--text-1);
          background: var(--bg);
          transition: border-color var(--transition);
          font-family: inherit;
        }
        .iv-fallback-textarea:focus {
          outline: none;
          border-color: var(--blue);
          box-shadow: 0 0 0 3px var(--blue-pale);
        }

        /* Completion overlay */
        .iv-complete-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 38, 100, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          animation: fadeIn 200ms ease;
          border-radius: var(--radius-lg);
        }
        .iv-complete-card {
          background: var(--bg);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          padding: 40px 48px;
          text-align: center;
          max-width: 400px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          animation: fadeIn 300ms ease;
        }
        .iv-complete-spinner {
          width: 36px;
          height: 36px;
          border: 3px solid var(--border);
          border-top-color: var(--blue);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        .iv-complete-title {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-1);
        }
        .iv-complete-sub {
          font-size: 14px;
          color: var(--text-3);
        }

        /* Footer */
        .iv-footer {
          padding: 16px 0 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          flex-shrink: 0;
        }

        /* Keyframes */
        @keyframes speaking {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes messageIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Ana avatar */
        .ana-avatar-wrap { display: flex; flex-direction: column; align-items: center; margin-bottom: 20px; }
        .ana-avatar { position: relative; width: 72px; height: 72px; }
        .ana-ring { position: absolute; inset: -6px; border-radius: 50%; border: 2.5px solid var(--blue); opacity: 0; transition: opacity 0.3s; }
        .ana-ring.active { opacity: 1; animation: ring-pulse 1.2s ease-in-out infinite; }
        @keyframes ring-pulse { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.08); opacity: 0.3; } }
        .ana-circle { width: 72px; height: 72px; border-radius: 50%; background: var(--navy); color: white; font-size: 26px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
        .ana-label { font-size: 12px; color: var(--text-3); text-align: center; margin-top: 8px; }
        @keyframes anaPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(16,50,207,0.35); }
          50% { box-shadow: 0 0 0 10px rgba(16,50,207,0); }
        }
        .ana-speaking { animation: anaPulse 1.5s ease-in-out infinite; }

        /* Pre-interview candidate context */
        .pre-score-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 8px 0 4px;
          font-size: 11px;
          color: var(--text-2);
        }
        .pre-score-bar-track {
          flex: 1;
          height: 4px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .pre-score-bar-fill {
          height: 100%;
          background: var(--green);
          border-radius: 2px;
          transition: width 600ms ease-out;
        }
        .pre-score-label {
          white-space: nowrap;
          font-size: 11px;
        }
        .pre-reqs {
          display: flex;
          flex-direction: column;
          gap: 2px;
          margin-bottom: 8px;
        }
        .pre-req-item {
          display: flex;
          align-items: flex-start;
          gap: 4px;
          font-size: 11px;
          color: var(--text-3);
          line-height: 1.4;
        }
        .pre-req-dot { flex-shrink: 0; }

        /* Decision panel */
        .iv-decision-panel { margin-top: 20px; padding: 16px; background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius-lg); }
        .iv-decision-title { font-size: 14px; font-weight: 600; color: var(--navy); margin-bottom: 12px; }

        /* Current message highlight */
        .iv-msg-current .iv-msg-bubble { border-left: 3px solid var(--blue); background: var(--blue-subtle); }

        /* ── Responsive — mobile ─────────────────────────────────────── */
        @media (max-width: 768px) {
          .iv-panels {
            flex-direction: column;
            overflow: visible;
          }
          .iv-left {
            width: 100%;
            flex-shrink: unset;
            overflow-y: visible;
            max-height: none;
          }
          .iv-right-wrapper {
            width: 100%;
            min-height: 400px;
          }
          .interview-pre-items {
            flex-wrap: wrap;
            justify-content: center;
            gap: 16px;
          }
          .iv-footer {
            flex-wrap: wrap;
            padding: 12px 0 0;
            gap: 8px;
          }
          .iv-footer .btn {
            font-size: 13px;
            padding: 8px 14px;
          }
          .iv-root {
            height: auto;
            min-height: unset;
          }
        }
      `}</style>

      <div className="iv-root">
        {/* Breadcrumb */}
        <div className="iv-breadcrumb">
          <Link to="/">Dashboard</Link>
          <ChevronRight size={13} className="iv-breadcrumb-sep" />
          <Link to={`/oferta/${candidate?.jobId}`}>{job.title}</Link>
          <ChevronRight size={13} className="iv-breadcrumb-sep" />
          <span className="iv-breadcrumb-current">Entrevista — {candidate.name}</span>
        </div>

        {/* Simulation banner */}
        {simMode && (
          <div className="iv-sim-banner">
            <div className="iv-sim-dot" />
            Modo simulación activo — reproduciendo entrevista de ejemplo
          </div>
        )}

        <div className="iv-panels">
          {/* Left panel */}
          <div className="iv-left">
            <div className="iv-left-inner">
              <div className="iv-avatar-block">
                <div className="iv-avatar-circle">{getInitials(candidate.name)}</div>
                <div>
                  <div className="iv-cand-name">{candidate.name}</div>
                  <div className="iv-cand-meta">{candidate.age} años · {candidate.city}</div>
                  <div className="iv-cand-job">{job.title}</div>
                </div>
              </div>

              {/* Candidate context — show aiScore and job requirements before interview starts */}
              {!started && candidate?.aiScore != null && (
                <div className="pre-score-wrap">
                  <div className="pre-score-bar-track">
                    <div className="pre-score-bar-fill" style={{ width: candidate.aiScore + '%' }} />
                  </div>
                  <span className="pre-score-label">{candidate.aiScore}/100 · Preseleccionado por IA</span>
                </div>
              )}
              {!started && job?.requirements?.length > 0 && (
                <div className="pre-reqs">
                  {job.requirements.slice(0, 3).map((req, i) => (
                    <div key={i} className="pre-req-item">
                      <span className="pre-req-dot">·</span>
                      <span>{req.label || req}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="iv-divider" />

              <div className="iv-section">
                <div className="ana-avatar-wrap">
                  <div className="ana-avatar">
                    <div className={`ana-ring ${isSpeaking ? 'active' : ''}`} />
                    <div className={`ana-circle ${(isSpeaking || voiceState === 'speaking' || (simMode && simTyping)) ? 'ana-speaking' : ''}`}>A</div>
                  </div>
                  <div className="ana-label">
                    {isSpeaking
                      ? 'Ana está hablando...'
                      : isListening
                      ? 'Escuchando...'
                      : 'Ana · Asistente EULEN'}
                  </div>
                </div>
                {simMode && (
                  <div className="iv-state-row">
                    <div className="iv-sim-dot" style={{ width: 10, height: 10 }} />
                    <span className="iv-state-text" style={{ color: 'var(--blue)' }}>
                      {simAnalyzing ? 'Analizando...' : simResult ? 'Completada' : 'Simulando'}
                    </span>
                  </div>
                )}
              </div>

              <div className="iv-divider" />

              <div className="iv-section">
                <div className="iv-section-label">Pregunta actual</div>
                {(simMode || started) && !finished ? (
                  <>
                    <div className="iv-question-counter">
                      Pregunta {Math.min(activeIndex + 1, questions.length)} de {questions.length}
                    </div>
                    {!simMode && currentQuestion && (
                      <div className="iv-question-card">{currentQuestion.text}</div>
                    )}
                    {simMode && (
                      <div className="iv-question-card">
                        {simAnalyzing
                          ? 'Analizando respuestas...'
                          : simResult
                          ? 'Entrevista completada'
                          : 'Reproduciendo entrevista simulada'}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="iv-question-card" style={{ fontStyle: 'normal', color: 'var(--text-3)' }}>
                    {finished || simResult
                      ? 'Entrevista finalizada'
                      : 'Inicia la entrevista para comenzar'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div className="iv-right-wrapper">
            <div className="iv-right">
              {/* Progress header */}
              <div className="iv-progress-header">
                <div className="iv-progress-top">
                  <div className="iv-dots">
                    {questions.map((_, i) => (
                      <div key={i} className="iv-dot-wrap">
                        {i > 0 && (
                          <div className={`iv-dot-line ${i <= activeIndex ? 'iv-dot-line-done' : ''}`} />
                        )}
                        <div
                          className={`iv-dot ${
                            i < activeIndex
                              ? 'iv-dot-done'
                              : i === activeIndex
                              ? 'iv-dot-active'
                              : 'iv-dot-pending'
                          }`}
                          title={questions[i]?.ana ? questions[i].ana.slice(0, 80) : questions[i]?.text ? questions[i].text.slice(0, 80) : `Pregunta ${i + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="iv-timer">{formatElapsedTime(activeElapsed)}</div>
                </div>
                <div className="iv-prog-bar-wrap">
                  <div className="iv-prog-bar" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              {/* Chat area */}
              {!started && !simMode && simMessages.length === 0 && (
                <div className="interview-pre-state">
                  <div className="interview-pre-icon">
                    <Mic size={28} />
                  </div>
                  <div className="interview-pre-title">
                    Entrevista lista para comenzar
                  </div>
                  <div className="interview-pre-items">
                    <div className="interview-pre-item">
                      <span className="interview-pre-num">{questions.length}</span>
                      <span>preguntas configuradas</span>
                    </div>
                    <div className="interview-pre-item">
                      <span className="interview-pre-num">~{Math.ceil(questions.length * 1.5)} min</span>
                      <span>duración estimada</span>
                    </div>
                    {(() => {
                      const lang = jobConfig?.templateSettings?.language || 'es-es';
                      const code = lang === 'es-es' ? 'ES' : lang === 'en' ? 'EN' : lang.toUpperCase().substring(0, 2);
                      const label = lang === 'es-es' ? 'Español (España)' : lang === 'es-latam' ? 'Español (LatAm)' : lang === 'en' ? 'English' : lang;
                      return (
                        <div className="interview-pre-item">
                          <span className="interview-pre-num">{code}</span>
                          <span>{label}</span>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="interview-pre-hint">
                    Pulsa "Iniciar entrevista" para empezar con voz real,
                    o "Simular" para ver una demo automática.
                  </div>
                </div>
              )}

              {!simAnalyzing && (started || simMode || simMessages.length > 0) && (
                <div className="iv-chat">
                  {activeTranscript.map((msg, i) => (
                    <div key={i} className={i === activeTranscript.length - 1 && !msg.isInterim ? 'iv-msg-current' : undefined}>
                      <ChatMessage
                        speaker={msg.speaker || msg.role}
                        text={msg.text}
                        isInterim={msg.isInterim}
                        timestamp={msg.timestamp}
                      />
                    </div>
                  ))}
                  {simTyping && <TypingDots />}
                  {!simMode && isListening && interimTranscript && (
                    <ChatMessage speaker="CANDIDATO" text={interimTranscript} isInterim />
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* Analyzing state */}
              {simAnalyzing && (
                <div className="iv-chat">
                  <div className="iv-analyzing">
                    <div className="iv-analyzing-spinner" />
                    <div className="iv-analyzing-text">Analizando respuestas...</div>
                  </div>
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* Sim result card */}
              {simResult && (
                <div className="iv-result-card">
                  <ScoreRing score={simResult.interviewScore} size={96} strokeWidth={7} />
                  <div className="iv-result-info">
                    <div className="iv-result-title">Evaluación completada</div>
                    {simResult.interviewRecommendation && recMap[simResult.interviewRecommendation] && (
                      <span className={`badge ${recMap[simResult.interviewRecommendation].cls}`}>
                        {recMap[simResult.interviewRecommendation].label}
                      </span>
                    )}
                    <div className="iv-result-summary">{simResult.interviewSummary}</div>
                    <Link to={`/candidato/${candidateId}`} className="iv-result-link">
                      Ver perfil completo →
                    </Link>
                  </div>
                </div>
              )}

              {/* Decision panel — shown after sim result */}
              {simResult && !completing && (
                <div style={{ padding: '0 20px 4px' }}>
                  <div className="iv-decision-panel">
                    <div className="iv-decision-title">¿Qué acción deseas registrar?</div>
                    {candidate.humanApproved === null || candidate.humanApproved === undefined ? (
                      <>
                        <button
                          className="btn"
                          style={{ background: 'var(--green)', color: 'white', width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            updateCandidate(candidateId, {
                              humanApproved: true,
                              humanApprovedAt: new Date().toISOString(),
                              humanApprovedBy: 'Equipo de RRHH',
                            });
                            addToast('Candidato aprobado', 'success');
                          }}
                        >
                          Aprobar
                        </button>
                        <button
                          className="btn"
                          style={{ width: '100%', justifyContent: 'center', marginTop: 6, background: 'transparent', color: 'var(--text-2)', border: '1px solid var(--border-strong)' }}
                          onClick={() => {
                            updateCandidate(candidateId, { humanApproved: false });
                            addToast('Candidatura cerrada para esta fase', 'info');
                          }}
                        >
                          No continuar
                        </button>
                      </>
                    ) : (
                      <div style={{ fontSize: 13, color: candidate.humanApproved ? 'var(--green)' : 'var(--text-2)', fontWeight: 600 }}>
                        {candidate.humanApproved ? '✓ Aprobado' : '• No continúa'}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* No-speech fallback banner */}
              {!isSupported && started && !finished && !simMode && (
                <div className="iv-fallback-banner">
                  Tu navegador no soporta reconocimiento de voz. Escribe las respuestas del
                  candidato manualmente para continuar la simulación.
                </div>
              )}

              {/* No-speech fallback input */}
              {!isSupported && started && !finished && !simMode && (
                <div className="iv-fallback-input-area">
                  <textarea
                    className="iv-fallback-textarea"
                    placeholder="Escribe la respuesta del candidato..."
                    value={fallbackText}
                    onChange={e => setFallbackText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleFallbackSubmit();
                      }
                    }}
                    disabled={claudeLoading}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleFallbackSubmit}
                    disabled={claudeLoading || !fallbackText.trim()}
                  >
                    <Send size={15} />
                    Enviar respuesta
                  </button>
                </div>
              )}
            </div>

            {/* Completion overlay (live interview) */}
            {finished && !simMode && (
              <div className="iv-complete-overlay">
                <div className="iv-complete-card">
                  {completing ? (
                    <div className="iv-complete-spinner" />
                  ) : (
                    <CheckCircle2 size={48} style={{ color: 'var(--green)' }} />
                  )}
                  <div className="iv-complete-title">Entrevista completada</div>
                  <div className="iv-complete-sub">
                    {completing ? 'Guardando transcripción...' : 'Analizando respuestas...'}
                  </div>
                  {!completing && (
                    <>
                      <button
                        className="btn btn-primary btn-lg"
                        onClick={() => navigate(`/candidato/${candidateId}`)}
                      >
                        Ver resultado completo →
                      </button>
                      <div className="iv-decision-panel" style={{ width: '100%', marginTop: 0 }}>
                        <div className="iv-decision-title">¿Qué acción deseas registrar?</div>
                        {candidate.humanApproved === null || candidate.humanApproved === undefined ? (
                          <>
                            <button
                              className="btn"
                              style={{ background: 'var(--green)', color: 'white', width: '100%', justifyContent: 'center' }}
                              onClick={() => {
                                updateCandidate(candidateId, {
                                  humanApproved: true,
                                  humanApprovedAt: new Date().toISOString(),
                                  humanApprovedBy: 'Equipo de RRHH',
                                });
                                addToast('Candidato aprobado', 'success');
                              }}
                            >
                              Aprobar
                            </button>
                            <button
                              className="btn"
                              style={{ width: '100%', justifyContent: 'center', marginTop: 6, background: 'transparent', color: 'var(--text-2)', border: '1px solid var(--border-strong)' }}
                              onClick={() => {
                                updateCandidate(candidateId, { humanApproved: false });
                                addToast('Candidatura cerrada para esta fase', 'info');
                              }}
                            >
                              No continuar
                            </button>
                          </>
                        ) : (
                          <div style={{ fontSize: 13, color: candidate.humanApproved ? 'var(--green)' : 'var(--text-2)', fontWeight: 600 }}>
                            {candidate.humanApproved ? '✓ Aprobado' : '• No continúa'}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer controls */}
        <div className="iv-footer">
          {!started && !simMode && (
            <>
              <button
                className="btn btn-primary"
                data-tour="sim-button"
                style={{ padding: '12px 24px', fontSize: 15 }}
                onClick={runSimulation}
                disabled={claudeLoading}
              >
                ▶ Simular entrevista
              </button>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button
                  className="btn btn-ghost"
                  onClick={handleStart}
                  disabled={claudeLoading}
                >
                  <Mic size={16} />
                  Iniciar entrevista
                </button>
                <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Requiere micrófono del navegador</span>
              </div>
            </>
          )}
          {started && !finished && !simMode && (
            <>
              <button className="btn btn-secondary" onClick={handlePause} disabled={claudeLoading}>
                {paused ? <Play size={15} /> : <Pause size={15} />}
                {paused ? 'Reanudar' : 'Pausar'}
              </button>
              <button className="btn btn-danger" onClick={handleEnd} disabled={claudeLoading}>
                <Square size={13} fill="currentColor" />
                Terminar entrevista
              </button>
            </>
          )}
          {simMode && simResult && (
            <Link to={`/candidato/${candidateId}`} className="btn btn-primary btn-lg">
              Ver perfil completo →
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
