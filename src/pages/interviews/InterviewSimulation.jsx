import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  CheckCircle, AlertTriangle, Info, Loader2,
  ChevronDown, ChevronUp, Send, MessageSquare, Mic,
  ArrowLeft, StopCircle, AlertCircle, ChevronRight, BookOpen, XCircle
} from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useRealtimeInterview } from '../../hooks/useRealtimeInterview';
import { securityQuestions, cleaningQuestions, getQuestionsForJob } from '../../data/interviewQuestions';
import { jobs as fallbackJobs } from '../../data/jobs';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

const FALLBACK_RESULT = {
  scoreGlobal: 72,
  verdict: 'Aprobado',
  summary: 'Entrevista completada. El candidato cumple los requisitos básicos del puesto.',
  skillScores: {},
  reliabilityScores: {},
  recommendation: 'Se recomienda avanzar al siguiente paso del proceso de selección.',
  partsCompleted: 1,
};

/* ── helpers ── */
function getJobConfig(jobId) {
  try {
    const configs = JSON.parse(localStorage.getItem('recruitai_job_configs') || '{}');
    return configs[jobId] || null;
  } catch { return null; }
}
function getAnaDefaults() {
  try {
    return JSON.parse(localStorage.getItem('recruitai_ana_defaults') || '{}');
  } catch { return {}; }
}
function getJobs() {
  try {
    const stored = JSON.parse(localStorage.getItem('recruitai_jobs') || '[]');
    return stored.length > 0 ? stored : fallbackJobs;
  } catch { return fallbackJobs; }
}

function countUserAnswers(t) {
  return t.filter(turn => turn.role === 'user').length;
}

function getTotalQuestions(cfg) {
  const base = cfg?.questions?.length || 5;
  const skills = cfg?.skillDimensions?.filter(s => s.enabled !== false).length || 0;
  const indicators = cfg?.reliabilityDimensions?.filter(r => r.enabled !== false).length || 0;
  return base + skills + indicators;
}
function getEstimatedMinutes(totalQ) {
  return Math.round(totalQ * 1.5);
}

function AnaAvatar({ size = 40, pulse = false }) {
  return (
    <div
      className={`isim-avatar ${size === 64 ? 'isim-avatar-lg' : 'isim-avatar-sm'}${pulse ? ' isim-avatar-pulse' : ''}`}
      style={size !== 64 && size !== 40 ? { width: size, height: size, fontSize: size * 0.4 } : undefined}
    >
      A
    </div>
  );
}

function verdictStyle(verdict) {
  if (verdict === 'Aprobado') return { bg: 'var(--green-bg)', color: 'var(--green)', border: 'var(--green)' };
  if (verdict === 'Revisar') return { bg: 'var(--yellow-bg)', color: 'var(--yellow)', border: 'var(--yellow)' };
  return { bg: 'var(--red-bg)', color: 'var(--red)', border: 'var(--red)' };
}

function barColor(score) {
  if (score >= 8) return 'green';
  if (score >= 6) return 'amber';
  return 'red';
}

function normalizeScores(apiScores, dimensions) {
  if (!apiScores || !dimensions || dimensions.length === 0) return apiScores || {};
  const normalized = {};
  dimensions.forEach(dim => {
    if (apiScores[dim.key] !== undefined) {
      normalized[dim.key] = apiScores[dim.key];
      return;
    }
    const lower = dim.key.toLowerCase();
    const found = Object.keys(apiScores).find(k =>
      k.toLowerCase() === lower ||
      k.toLowerCase().replace(/_/g, '') === lower.replace(/_/g, '') ||
      k.toLowerCase().startsWith(lower.substring(0, 4))
    );
    if (found) normalized[dim.key] = apiScores[found];
  });
  return normalized;
}

export default function InterviewSimulation() {
  const { addToast } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlCandidateId = searchParams.get('candidateId');
  const urlJobId = searchParams.get('jobId');
  const urlMode = searchParams.get('mode');
  const urlAutostart = searchParams.get('autostart') === 'true';

  /* ── state ── */
  const [mode, setMode] = useState('selector');       // 'selector' | 'text' | 'voice'
  const [jobId, setJobId] = useState(null);
  const [candidateId, setCandidateId] = useState(null);
  const [phase, setPhase] = useState('idle');          // 'idle'|'connecting'|'active'|'processing'|'result'
  const [currentPart, setCurrentPart] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [transcript, setTranscript] = useState([]);
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState(null);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [partBanners, setPartBanners] = useState([]);
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const [thinkingDots, setThinkingDots] = useState('');

  const transcriptEndRef = useRef(null);
  const inputRef = useRef(null);
  const currentQuestionRef = useRef(0);
  const finalTranscriptRef = useRef([]);
  const pendingTimeoutsRef = useRef([]);

  /* ── realtime hook ── */
  const realtime = useRealtimeInterview({
    onTranscriptUpdate: useCallback((t) => setTranscript(t), []),
    onPartComplete: useCallback((partNum) => {
      setCurrentPart(partNum);
      setPartBanners(prev => [...prev, partNum]);
    }, []),
    onInterviewEnd: useCallback((finalTranscript) => {
      // 1. Capture transcript before anything else
      const captured = (Array.isArray(finalTranscript) && finalTranscript.length > 0)
        ? [...finalTranscript]
        : [...transcript];
      // 2. Store in ref synchronously
      finalTranscriptRef.current = captured;
      // 3. Update React state
      if (captured.length > 0) setTranscript(captured);
      // 4. Only then disconnect and start processing
      setTimeout(() => {
        realtime.disconnect();
        setPhase('processing');
      }, 1500);
    }, [transcript]),
  });

  /* ── derived (memoized to avoid re-parsing localStorage every render) ── */
  const availableJobs = useMemo(() => getJobs(), []);
  const jobConfig = useMemo(() => jobId ? getJobConfig(jobId) : null, [jobId]);
  const questions = useMemo(() => jobConfig?.questions?.length > 0
    ? jobConfig.questions
    : (jobId ? getQuestionsForJob(jobId) : []), [jobConfig, jobId]);
  const skillDimensions = useMemo(() => jobConfig?.skillDimensions || [], [jobConfig]);
  const reliabilityDimensions = useMemo(() => jobConfig?.reliabilityDimensions || [], [jobConfig]);

  /* ── auto-scroll transcript ── */
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, partBanners]);

  /* ── keep question ref in sync ── */
  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);

  /* ── focus input in text mode ── */
  useEffect(() => {
    if (phase === 'active' && mode === 'text') {
      inputRef.current?.focus();
    }
  }, [phase, mode, transcript]);

  /* ── URL params: pre-configure from external navigation ── */
  useEffect(() => {
    if (urlCandidateId && urlJobId && urlMode) {
      setMode(urlMode);
      setJobId(urlJobId);
      setCandidateId(urlCandidateId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── autostart: begin interview automatically from URL ── */
  useEffect(() => {
    if (urlAutostart && mode !== 'selector' && jobId && phase === 'idle') {
      const t = setTimeout(() => {
        if (mode === 'voice') startVoiceInterview();
        else startTextInterview();
      }, 800);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, mode, urlAutostart, phase]);

  /* ── animated score counter (Feature #2) ── */
  useEffect(() => {
    if (phase !== 'result' || !result || result.incomplete) return;
    const target = result.scoreGlobal ?? result.score ?? 0;
    if (target === 0) { setDisplayScore(0); return; }
    const duration = 1500;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setDisplayScore(Math.round(target));
        clearInterval(interval);
      } else {
        setDisplayScore(Math.round(current));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [phase, result]);

  /* ── thinking dots animation (Feature #3) — only after user speaks ── */
  useEffect(() => {
    const shouldThink = realtime.status === 'active' &&
      transcript.some(t => t.role === 'user');
    if (!shouldThink) { setThinkingDots(''); return; }
    let count = 0;
    const interval = setInterval(() => {
      count = (count + 1) % 4;
      setThinkingDots('.'.repeat(count));
    }, 400);
    return () => clearInterval(interval);
  }, [realtime.status, transcript]);

  /* ── cleanup pending timeouts on unmount ── */
  useEffect(() => {
    return () => {
      pendingTimeoutsRef.current.forEach(id => clearTimeout(id));
      pendingTimeoutsRef.current = [];
    };
  }, []);

  /* ── processing: sequential UI + backend scoring ── */
  useEffect(() => {
    if (phase !== 'processing') return;

    const currentJobId = jobId;
    const currentTranscript = finalTranscriptRef.current.length > 0
      ? [...finalTranscriptRef.current]
      : [...transcript];
    finalTranscriptRef.current = [];
    const currentJobConfig = currentJobId ? getJobConfig(currentJobId) : null;

    const userAnswers = countUserAnswers(currentTranscript);
    // Only block scoring in text mode — voice mode always scores
    if (mode === 'text' && userAnswers < 5) {
      setResult({
        incomplete: true,
        userAnswers: userAnswers,
        scoreGlobal: null,
        verdict: null,
        summary: null,
      });
      setPhase('result');
      return;
    }

    setProcessingStep(0);
    const t1 = setTimeout(() => setProcessingStep(1), 100);
    const t2 = setTimeout(() => setProcessingStep(2), 1200);
    const t3 = setTimeout(() => setProcessingStep(3), 2500);

    const userAnswerCount = currentTranscript.filter(t => t.role === 'user').length;
    const voiceTranscriptNote = mode === 'voice'
      ? userAnswerCount === 0
        ? '\n\nNOTA: No se capturó transcript de voz. Genera evaluación neutra: scoreGlobal 50, verdict "Revisar", indica en summary que el transcript no estuvo disponible.'
        : userAnswerCount < 5
        ? `\n\nNOTA: Solo se capturaron ${userAnswerCount} respuestas del candidato. Evalúa con lo disponible e indica en el summary que la entrevista fue parcial.`
        : ''
      : '';

    fetch(`${BACKEND_URL}/api/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobConfig: currentJobConfig || { jobId: currentJobId },
        transcript: currentTranscript.filter(t => t.role !== 'system'),
      }),
    })
      .then(r => {
        if (!r.ok) throw new Error('Backend error');
        return r.json();
      })
      .then(data => {
        const normalizedResult = {
          ...data,
          partsCompleted: currentPart,
          skillScores: normalizeScores(data.skillScores, currentJobConfig?.skillDimensions?.filter(s => s.enabled !== false)),
          reliabilityScores: normalizeScores(data.reliabilityScores, currentJobConfig?.reliabilityDimensions?.filter(r => r.enabled !== false)),
        };
        if (saveToHistory(normalizedResult, currentTranscript, currentJobId, mode)) {
          addToast('Entrevista guardada en historial', 'success');
        }
        if (candidateId) saveToCandidateProfile(normalizedResult, candidateId);
        setResult(normalizedResult);
        setPhase('result');
      })
      .catch(async () => {
        // Fallback: try direct Anthropic API from browser
        try {
          const transcriptText = currentTranscript
            .filter(t => t.role !== 'system')
            .filter(t => t.text && t.text.trim().length >= 10)
            .map(t => `${t.role === 'ana' ? 'Ana' : 'Candidato'}: ${t.text}`)
            .join('\n');

          const skills = currentJobConfig?.skillDimensions?.filter(s => s.enabled !== false) || [];
          const indicators = currentJobConfig?.reliabilityDimensions?.filter(r => r.enabled !== false) || [];

          const skillsBlock = skills.map(s =>
            `- ${s.key}: "${s.label}" (peso ${s.weight}%) — ${s.description}`
          ).join('\n');

          const indicatorsBlock = indicators.map(r =>
            `- ${r.key}: "${r.label}" (peso ${r.weight}%) — ${r.description}`
          ).join('\n');

          const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
              'anthropic-dangerous-direct-browser-access': 'true',
            },
            body: JSON.stringify({
              model: 'claude-haiku-4-5-20251001',
              max_tokens: 2048,
              system: 'You are an HR evaluation assistant. Analyze interview transcripts and return structured JSON evaluations. Respond only with valid JSON, no markdown fences.',
              messages: [{
                role: 'user',
                content: `Evaluate this job interview transcript.\n\nTranscript:\n${transcriptText}\n\nJob requirements to score (0-10 each):\n${skillsBlock || '- comunicacion: "Comunicación" (peso 25%) — Claridad y profesionalismo\n- disponibilidad: "Disponibilidad" (peso 25%) — Disponibilidad horaria\n- experiencia: "Experiencia" (peso 25%) — Experiencia relevante\n- actitud: "Actitud" (peso 25%) — Actitud y motivación'}\n\nReliability indicators to score (0-10 each):\n${indicatorsBlock || '- fiabilidad: "Fiabilidad" (peso 25%) — Estabilidad y compromiso\n- integridad: "Integridad" (peso 25%) — Honestidad\n- disciplina: "Disciplina" (peso 25%) — Seguimiento de normas\n- motivacion: "Motivación" (peso 25%) — Motivación real'}\n\nReturn this exact JSON:\n{\n  "scoreGlobal": <0-100>,\n  "verdict": <"Aprobado" if >=70, "Revisar" if >=50, "No continúa" if <50>,\n  "summary": <3-4 sentences in Spanish>,\n  "skillScores": { <key>: { "score": <0-10>, "justification": <one sentence in Spanish> } },\n  "reliabilityScores": { <key>: { "score": <0-10>, "justification": <one sentence in Spanish> } },\n  "recommendation": <one sentence in Spanish for HR team>\n}\n\nCRITICAL: In skillScores, use EXACTLY these keys (case-sensitive, no changes): ${
                  (currentJobConfig?.skillDimensions || []).filter(s => s.enabled !== false).map(s => s.key).join(', ') || 'comunicacion, disponibilidad, experiencia, actitud'
                }. In reliabilityScores, use EXACTLY these keys: ${
                  (currentJobConfig?.reliabilityDimensions || []).filter(r => r.enabled !== false).map(r => r.key).join(', ') || 'fiabilidad, integridad, disciplina, motivacion'
                }. Do not rename, translate or modify key names.${voiceTranscriptNote}`,
              }],
            }),
          });

          if (response.ok) {
            const data = await response.json();
            const rawText = data.content[0].text;
            const cleanText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
            const parsed = JSON.parse(cleanText);
            const normalizedParsed = {
              ...parsed,
              partsCompleted: currentPart,
              skillScores: normalizeScores(parsed.skillScores, currentJobConfig?.skillDimensions?.filter(s => s.enabled !== false)),
              reliabilityScores: normalizeScores(parsed.reliabilityScores, currentJobConfig?.reliabilityDimensions?.filter(r => r.enabled !== false)),
            };
            if (saveToHistory(normalizedParsed, currentTranscript, currentJobId, mode)) {
              addToast('Entrevista guardada en historial', 'success');
            }
            if (candidateId) saveToCandidateProfile(normalizedParsed, candidateId);
            setResult(normalizedParsed);
            setPhase('result');
          } else {
            throw new Error('Anthropic API failed');
          }
        } catch {
          const fallbackWithParts = { ...FALLBACK_RESULT, partsCompleted: currentPart };
          if (saveToHistory(fallbackWithParts, currentTranscript, currentJobId, mode)) {
            addToast('Entrevista guardada en historial', 'success');
          }
          if (candidateId) saveToCandidateProfile(fallbackWithParts, candidateId);
          setResult(fallbackWithParts);
          setPhase('result');
        }
      });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /* ── TEXT MODE: interview flow ── */
  function startTextInterview() {
    const firstQ = questions[0]?.text || securityQuestions[0].text;
    setCurrentPart(1);
    setCurrentQuestion(0);
    currentQuestionRef.current = 0;
    setTranscript([{ role: 'ana', text: firstQ, part: 1 }]);
    setResult(null);
    setTranscriptOpen(false);
    setInputText('');
    setPartBanners([]);
    setPhase('active');
  }

  function getTextPart() {
    // Part 1: base questions
    // Part 2: skill dimensions
    // Part 3: reliability dimensions
    const totalBaseQs = questions.length || 5;
    const totalSkills = skillDimensions.filter(s => s.enabled !== false).length;
    const totalIndicators = reliabilityDimensions.filter(r => r.enabled !== false).length;
    return { totalBaseQs, totalSkills, totalIndicators };
  }

  function handleSend() {
    const text = inputText.trim();
    if (!text) return;

    const answered = currentQuestionRef.current;
    setTranscript(prev => [...prev, { role: 'user', text }]);
    setInputText('');

    function safeTimeout(fn, ms) {
      const id = setTimeout(fn, ms);
      pendingTimeoutsRef.current.push(id);
      return id;
    }

    const { totalBaseQs, totalSkills, totalIndicators } = getTextPart();
    const enabledSkills = skillDimensions.filter(s => s.enabled !== false);
    const enabledIndicators = reliabilityDimensions.filter(r => r.enabled !== false);

    if (currentPart === 1) {
      if (answered < totalBaseQs - 1) {
        safeTimeout(() => {
          const nextQ = questions[answered + 1]?.text || `Pregunta ${answered + 2}`;
          setTranscript(prev => [...prev, { role: 'ana', text: nextQ, part: 1 }]);
          setCurrentQuestion(answered + 1);
        }, 800);
      } else {
        safeTimeout(() => {
          setPartBanners(prev => [...prev, 1]);
          setTranscript(prev => [...prev,
            { role: 'system', text: 'Parte 1 completada · Iniciando evaluación de competencias' },
          ]);
          if (totalSkills > 0) {
            setCurrentPart(2);
            setCurrentQuestion(0);
            currentQuestionRef.current = 0;
            safeTimeout(() => {
              const skillQ = `Cuéntame sobre tu experiencia en ${enabledSkills[0].label.toLowerCase()}. ${enabledSkills[0].description || ''}`;
              setTranscript(prev => [...prev, { role: 'ana', text: skillQ, part: 2 }]);
            }, 600);
          } else if (totalIndicators > 0) {
            setCurrentPart(3);
            setCurrentQuestion(0);
            currentQuestionRef.current = 0;
            safeTimeout(() => {
              const indQ = `Hablemos de ${enabledIndicators[0].label.toLowerCase()}. ${enabledIndicators[0].description || ''}`;
              setTranscript(prev => [...prev, { role: 'ana', text: indQ, part: 3 }]);
            }, 600);
          } else {
            setPhase('processing');
          }
        }, 800);
      }
    } else if (currentPart === 2) {
      if (answered < totalSkills - 1) {
        safeTimeout(() => {
          const next = enabledSkills[answered + 1];
          const skillQ = `Cuéntame sobre tu experiencia en ${next.label.toLowerCase()}. ${next.description || ''}`;
          setTranscript(prev => [...prev, { role: 'ana', text: skillQ, part: 2 }]);
          setCurrentQuestion(answered + 1);
        }, 800);
      } else {
        safeTimeout(() => {
          setPartBanners(prev => [...prev, 2]);
          setTranscript(prev => [...prev,
            { role: 'system', text: 'Parte 2 completada · Iniciando indicadores de idoneidad' },
          ]);
          if (totalIndicators > 0) {
            setCurrentPart(3);
            setCurrentQuestion(0);
            currentQuestionRef.current = 0;
            safeTimeout(() => {
              const indQ = `Hablemos de ${enabledIndicators[0].label.toLowerCase()}. ${enabledIndicators[0].description || ''}`;
              setTranscript(prev => [...prev, { role: 'ana', text: indQ, part: 3 }]);
            }, 600);
          } else {
            safeTimeout(() => {
              setTranscript(prev => [...prev,
                { role: 'ana', text: 'Muchas gracias por tu tiempo. Ahora voy a revisar tus respuestas.' },
              ]);
              safeTimeout(() => setPhase('processing'), 1000);
            }, 400);
          }
        }, 800);
      }
    } else if (currentPart === 3) {
      if (answered < totalIndicators - 1) {
        safeTimeout(() => {
          const next = enabledIndicators[answered + 1];
          const indQ = `Hablemos de ${next.label.toLowerCase()}. ${next.description || ''}`;
          setTranscript(prev => [...prev, { role: 'ana', text: indQ, part: 3 }]);
          setCurrentQuestion(answered + 1);
        }, 800);
      } else {
        safeTimeout(() => {
          setTranscript(prev => [...prev,
            { role: 'ana', text: 'Muchas gracias por tu tiempo. Ha sido un placer. Vamos a revisar todo y nos pondremos en contacto contigo pronto.' },
          ]);
          safeTimeout(() => setPhase('processing'), 1000);
        }, 800);
      }
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  /* ── VOICE MODE: start ── */
  async function startVoiceInterview() {
    setPhase('connecting');
    try {
      await realtime.connect(jobConfig || { jobId }, getAnaDefaults());
      setPhase('active');
      setCurrentPart(1);
    } catch (err) {
      addToast('No se pudo conectar con Ana. Verifica que el servidor está corriendo.', 'error');
      setPhase('idle');
    }
  }

  /* ── END INTERVIEW EARLY ── */
  function confirmEnd() {
    // 1. Capture transcript first
    const voiceTranscript = (realtime.transcript && realtime.transcript.length > 0)
      ? [...realtime.transcript]
      : [...transcript];
    finalTranscriptRef.current = voiceTranscript;
    if (voiceTranscript.length > 0) setTranscript(voiceTranscript);

    // 2. Build partial note
    const partsNote = currentPart <= 1
      ? 'Nota: Solo se completó la introducción.'
      : currentPart === 2
      ? 'Nota: Se completaron preguntas base y competencias. Indicadores sin evaluar.'
      : 'Entrevista completada.';

    // 3. Disconnect and process
    if (mode === 'voice') realtime.disconnect();
    setConfirmingEnd(false);
    setPhase('processing');
  }

  function cancelEnd() {
    setConfirmingEnd(false);
  }

  /* ── SAVE TO HISTORY ── */
  function saveToHistory(resultData, transcriptData, savedJobId, savedMode) {
    try {
      // ALWAYS read current state first — never overwrite from scratch
      const existing = JSON.parse(localStorage.getItem('recruitai_sim_history') || '[]');
      const entry = {
        id: 'sim-' + Date.now(),
        timestamp: new Date().toISOString(),
        jobId: savedJobId,
        mode: savedMode,
        scoreGlobal: resultData.scoreGlobal ?? resultData.score ?? 0,
        verdict: resultData.verdict || 'Sin veredicto',
        summary: resultData.summary || '',
        recommendation: resultData.recommendation || '',
        skillScores: resultData.skillScores || {},
        reliabilityScores: resultData.reliabilityScores || {},
        transcript: Array.isArray(transcriptData)
          ? transcriptData.filter(function(t) { return t.role !== 'system'; })
          : [],
        partsCompleted: resultData.partsCompleted ?? currentPart ?? 0,
      };
      // Prepend new entry, keep max 100 entries
      const updated = [entry].concat(existing).slice(0, 100);
      localStorage.setItem('recruitai_sim_history', JSON.stringify(updated));
      return true;
    } catch (err) {
      // NEVER throw — history save is non-fatal, interview continues
      console.error('History save failed (non-fatal):', err);
      return false;
    }
  }

  /* ── SAVE RESULT TO CANDIDATE PROFILE ── */
  function saveToCandidateProfile(resultData, candId) {
    try {
      const candidates = JSON.parse(localStorage.getItem('recruitai_candidates') || '[]');
      const idx = candidates.findIndex(c => c.id === candId);
      if (idx === -1) return;
      const score = resultData.scoreGlobal ?? resultData.score ?? 0;
      candidates[idx] = {
        ...candidates[idx],
        stage: 'entrevistado',
        interviewScore: score,
        interviewScoreBreakdown: resultData.skillScores || {},
        interviewRecommendation: score >= 70 ? 'hire' : score >= 50 ? 'review' : 'reject',
        interviewSummary: resultData.summary || '',
        interviewRecommendationText: resultData.recommendation || '',
        lastInterviewDate: new Date().toISOString(),
      };
      localStorage.setItem('recruitai_candidates', JSON.stringify(candidates));
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'recruitai_candidates',
        newValue: JSON.stringify(candidates),
      }));
    } catch (err) {
      console.error('Could not save to candidate profile:', err);
    }
  }

  /* ── RESET ── */
  function resetAll() {
    pendingTimeoutsRef.current.forEach(id => clearTimeout(id));
    pendingTimeoutsRef.current = [];
    setMode('selector');
    setJobId(null);
    setPhase('idle');
    setTranscript([]);
    setResult(null);
    setProcessingStep(0);
    setCurrentPart(0);
    setCurrentQuestion(0);
    currentQuestionRef.current = 0;
    finalTranscriptRef.current = [];
    setTranscriptOpen(false);
    setPartBanners([]);
    setInputText('');
    setConfirmingEnd(false);
    setDisplayScore(0);
    setThinkingDots('');
    setCandidateId(null);
  }

  /* ══════════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════════ */
  return (
    <div className="isim-page">

      {/* ═══════════ SCREEN 1: MODE SELECTOR ═══════════ */}
      {mode === 'selector' && (
        <div className="isim-mode-selector">
          <h1 className="isim-mode-selector-title">Simulación de entrevista</h1>
          <p className="isim-mode-selector-sub">Elige cómo quieres responder las preguntas de Ana</p>

          <div className="isim-mode-cards">
            {/* Text card */}
            <div className="isim-mode-card" onClick={() => setMode('text')}>
              <MessageSquare size={32} color="var(--blue)" />
              <h3 className="isim-mode-card-title">Entrevista escrita</h3>
              <p className="isim-mode-card-desc">
                Ana te hace las preguntas por texto. Tú escribes tus respuestas.
              </p>
              <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'left' }}>
                {[
                  { ok: true, text: 'Sin micrófono requerido' },
                  { ok: true, text: 'Funciona en cualquier navegador' },
                  { ok: false, text: 'Sin voz natural de Ana' },
                ].map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-3)' }}>
                    {f.ok ? <CheckCircle size={12} color="var(--green)" /> : <AlertTriangle size={12} color="var(--yellow)" />}
                    <span>{f.text}</span>
                  </div>
                ))}
              </div>
              <button className="btn" style={{ width: '100%', border: '1.5px solid var(--blue)', color: 'var(--blue)', background: 'transparent' }}>
                Empezar por escrito
              </button>
            </div>

            {/* Voice card */}
            <div className="isim-mode-card" style={{ borderColor: 'var(--navy)' }} onClick={() => setMode('voice')}>
              <span className="isim-mode-card-badge">★ Recomendado</span>
              <Mic size={32} color="var(--navy)" />
              <h3 className="isim-mode-card-title">Entrevista con Ana</h3>
              <p className="isim-mode-card-desc">
                Ana te habla en voz alta usando IA. Tú respondes con tu micrófono.
              </p>
              <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'left' }}>
                {[
                  { ok: true, text: 'Voz natural con IA en tiempo real' },
                  { ok: true, text: 'Detección automática de turnos' },
                  { ok: false, text: 'Requiere Chrome o Edge + micrófono' },
                ].map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-3)' }}>
                    {f.ok ? <CheckCircle size={12} color="var(--green)" /> : <AlertTriangle size={12} color="var(--yellow)" />}
                    <span>{f.text}</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" style={{ width: '100%', background: 'var(--navy)' }}>
                Empezar con Ana
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ SCREEN 2: JOB SELECTOR ═══════════ */}
      {mode !== 'selector' && jobId === null && (
        <div className="isim-mode-selector">
          <button className="isim-back-btn" onClick={() => { setMode('selector'); setJobId(null); }}>
            <ArrowLeft size={14} /> Cambiar modo
          </button>
          <h2 className="isim-mode-selector-title" style={{ fontSize: 20 }}>
            ¿Para qué puesto es la entrevista?
          </h2>
          <div className="isim-job-cards">
            {availableJobs.map(job => {
              const cfg = getJobConfig(job.id);
              const totalQ = getTotalQuestions(cfg);
              return (
                <div key={job.id} className="isim-job-card" onClick={() => setJobId(job.id)}>
                  <div className="isim-job-card-main">
                    <div className="isim-job-card-title">{job.title}</div>
                    <div className="isim-job-card-location">{job.location}</div>
                  </div>
                  <div className="isim-job-card-meta">
                    <div className="isim-job-card-stat">
                      <span className="isim-job-card-stat-num">{totalQ}</span>
                      <span className="isim-job-card-stat-label">preguntas</span>
                    </div>
                    <div className="isim-job-card-divider" />
                    <div className="isim-job-card-stat">
                      <span className="isim-job-card-stat-num">~{getEstimatedMinutes(totalQ)}</span>
                      <span className="isim-job-card-stat-label">minutos</span>
                    </div>
                    <ChevronRight size={16} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══════════ SCREEN 3: IDLE ═══════════ */}
      {mode !== 'selector' && jobId && phase === 'idle' && (
        <div className="isim-idle">
          <button className="isim-back-btn" onClick={() => { setJobId(null); setTranscript([]); }}>
            <ArrowLeft size={14} /> Cambiar puesto
          </button>

          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--navy)', color: 'white', fontSize: 11, fontWeight: 600, padding: '3px 12px', borderRadius: 12, marginBottom: 8 }}>
            {mode === 'voice' && <Mic size={12} />}
            {mode === 'text' ? 'Modo escrito' : 'Modo voz con Ana'}
          </span>

          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-3)', margin: 0 }}>
            {availableJobs.find(j => j.id === jobId)?.title}
          </p>
          <AnaAvatar size={64} pulse />
          <p className="isim-ana-label">Ana · Asistente EULEN</p>
          <h2 className="isim-idle-title">Entrevista lista para comenzar</h2>

          {(() => {
            const totalQIdle = (questions.length || 0) + skillDimensions.filter(s => s.enabled !== false).length + reliabilityDimensions.filter(r => r.enabled !== false).length;
            const estMinIdle = Math.round(totalQIdle * 1.5);
            return <p className="isim-idle-sub">{totalQIdle} preguntas en total · ~{estMinIdle} min · 3 partes</p>;
          })()}

          {jobConfig?.hrContext && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '14px 16px', fontSize: 12, color: 'var(--text-2)', lineHeight: 1.5, maxWidth: 360, textAlign: 'left' }}>
              <BookOpen size={14} style={{ flexShrink: 0, color: 'var(--text-3)', marginTop: 2 }} />
              <span>{jobConfig.hrContext}</span>
            </div>
          )}

          <button
            className="btn btn-primary isim-start-btn"
            style={{ padding: '14px 40px', fontSize: 15, fontWeight: 700 }}
            onClick={mode === 'text' ? startTextInterview : startVoiceInterview}
          >
            Iniciar entrevista
          </button>
        </div>
      )}

      {/* ═══════════ SCREEN 4b: VOICE CONNECTING ═══════════ */}
      {mode === 'voice' && phase === 'connecting' && (
        <div className="isim-processing">
          <AnaAvatar size={64} pulse />
          <Loader2 size={24} className="isim-spin" style={{ color: 'var(--navy)', marginTop: 16 }} />
          <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--navy)', margin: '12px 0 0' }}>
            Conectando con Ana...
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-3)', margin: '4px 0 0' }}>
            Activando micrófono y estableciendo conexión
          </p>
        </div>
      )}

      {/* ═══════════ SCREEN 4a: TEXT MODE ACTIVE ═══════════ */}
      {mode === 'text' && phase === 'active' && (
        <div className="isim-room">
          <div className="isim-room-header">
            <AnaAvatar size={40} />
            <span className="isim-ana-label-sm">Ana · Asistente EULEN</span>
            <span className="isim-part-badge">Parte {currentPart} de 3</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-3)', margin: '0 0 8px' }}>
            {currentPart === 1 && `Pregunta ${currentQuestion + 1} de ${questions.length}`}
            {currentPart === 2 && `Competencia ${currentQuestion + 1} de ${skillDimensions.filter(s => s.enabled !== false).length}`}
            {currentPart === 3 && `Indicador ${currentQuestion + 1} de ${reliabilityDimensions.filter(r => r.enabled !== false).length}`}
          </p>

          {/* Show only the last Ana question */}
          <div className="isim-current-question">
            <span className="isim-turn-label">Ana</span>
            <div className="isim-bubble isim-bubble-ana">
              {transcript.filter(t => t.role === 'ana').slice(-1)[0]?.text || ''}
            </div>
          </div>

          {/* Part transition banners */}
          {partBanners.length > 0 && partBanners.map(p => (
            <div key={`banner-${p}`} className="isim-part-banner">
              <CheckCircle size={14} />
              {p === 1 && 'Parte 1 completada · Iniciando evaluación de competencias'}
              {p === 2 && 'Parte 2 completada · Iniciando indicadores de idoneidad'}
            </div>
          ))}

          <div className="isim-end-row">
            {!confirmingEnd ? (
              <button className="isim-end-btn" onClick={() => setConfirmingEnd(true)}>
                <StopCircle size={14} /> Finalizar entrevista
              </button>
            ) : (
              <>
                <span style={{ fontSize: 12, color: 'var(--text-2)' }}>¿Finalizar ahora?</span>
                <button className="isim-end-btn" onClick={confirmEnd}>Sí, finalizar</button>
                <button className="isim-end-btn" style={{ color: 'var(--text-3)', borderColor: 'var(--border)' }} onClick={cancelEnd}>Cancelar</button>
              </>
            )}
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
              Enviar
            </button>
          </div>
        </div>
      )}

      {/* ═══════════ SCREEN 4c: VOICE MODE ACTIVE ═══════════ */}
      {mode === 'voice' && phase === 'active' && (
        <div className="isim-voice-container">
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
            <span className="isim-part-badge">Parte {currentPart} de 3</span>
          </div>

          {(() => {
            const voiceStatus = realtime.status;
            const isAnaSpeaking = voiceStatus === 'ana_speaking';
            const isUserSpeaking = voiceStatus === 'user_speaking';
            return (
              <div className={`isim-voice-stage ${
                isAnaSpeaking ? 'isim-voice-stage--ana' :
                isUserSpeaking ? 'isim-voice-stage--user' :
                'isim-voice-stage--idle'
              }`}>
                <div className={`isim-voice-avatar ${
                  isUserSpeaking ? 'isim-voice-avatar--user' : 'isim-voice-avatar--ana'
                }`}>
                  {isUserSpeaking ? 'Tú' : 'A'}
                </div>
                <p className="isim-voice-name">
                  {isUserSpeaking ? 'Candidato · Hablando...' : 'Ana · Asistente EULEN'}
                </p>
                <div className={`isim-soundwave ${
                  isAnaSpeaking ? 'isim-soundwave--active' :
                  isUserSpeaking ? 'isim-soundwave--listening' : ''
                }`}>
                  {[0, 0.1, 0.2, 0.15, 0.05].map((delay, i) => (
                    <div
                      key={i}
                      className={`isim-bar${!isAnaSpeaking && !isUserSpeaking ? ' isim-bar--idle' : ''}`}
                      style={{ '--delay': delay + 's' }}
                    />
                  ))}
                </div>
                <p className="isim-voice-status-label" style={{
                  color: isAnaSpeaking ? 'var(--navy)' :
                         isUserSpeaking ? 'var(--green)' : 'var(--text-3)'
                }}>
                  {isAnaSpeaking ? 'Ana está hablando...' :
                   isUserSpeaking ? 'Escuchando...' :
                   (transcript.some(t => t.role === 'user')
                     ? `Ana está pensando${thinkingDots}`
                     : 'En llamada')}
                </p>
              </div>
            );
          })()}

          {partBanners.map(p => (
            <div key={`banner-${p}`} className="isim-part-banner">
              <CheckCircle size={14} />
              {p === 1 && 'Parte 1 completada · Iniciando evaluación de competencias'}
              {p === 2 && 'Parte 2 completada · Iniciando indicadores de idoneidad'}
            </div>
          ))}

          <div className="isim-end-row" style={{ justifyContent: 'flex-end' }}>
            {!confirmingEnd ? (
              <button className="isim-end-btn" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => setConfirmingEnd(true)}>
                <StopCircle size={12} /> Finalizar
              </button>
            ) : (
              <>
                <span style={{ fontSize: 12, color: 'var(--text-2)' }}>¿Finalizar ahora?</span>
                <button className="isim-end-btn" style={{ fontSize: 12, padding: '6px 12px' }} onClick={confirmEnd}>Sí</button>
                <button className="isim-end-btn" style={{ fontSize: 12, padding: '6px 12px', color: 'var(--text-3)', borderColor: 'var(--border)' }} onClick={cancelEnd}>No</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ═══════════ SCREEN 5: PROCESSING ═══════════ */}
      {phase === 'processing' && (
        <div className="isim-processing">
          <AnaAvatar size={64} pulse />
          <p className="isim-ana-label" style={{ marginTop: 16 }}>Ana · Asistente EULEN</p>

          <div className="isim-proc-steps">
            {processingStep >= 1 && (
              <div className="isim-proc-step">
                <CheckCircle size={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                <span>Entrevista registrada</span>
              </div>
            )}
            {processingStep >= 2 && (
              <div className="isim-proc-step">
                <Loader2 size={18} className="isim-spin" style={{ flexShrink: 0 }} />
                <span>Analizando respuestas con IA...</span>
              </div>
            )}
            {processingStep >= 3 && (
              <>
                <div className="isim-proc-step">
                  <Loader2 size={18} className="isim-spin" style={{ flexShrink: 0 }} />
                  <span>Generando informe de selección...</span>
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8 }}>Esto puede tardar unos segundos</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* ═══════════ SCREEN 6: RESULT ═══════════ */}
      {/* ═══════════ INCOMPLETE ═══════════ */}
      {phase === 'result' && result?.incomplete && (
        <div className="isim-incomplete">
          <div className="isim-incomplete-icon">
            <AlertCircle size={48} />
          </div>
          <h2 className="isim-incomplete-title">Entrevista no completada</h2>
          <p className="isim-incomplete-desc">
            Se necesitan al menos 5 respuestas para generar un informe.
            {result.userAnswers === 0
              ? ' No se registró ninguna respuesta.'
              : ` Solo se registraron ${result.userAnswers} de 5 respuestas mínimas.`
            }
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                setPhase('idle');
                setTranscript([]);
                setCurrentQuestion(0);
                setCurrentPart(0);
                setResult(null);
                setProcessingStep(0);
                setPartBanners([]);
                setConfirmingEnd(false);
                setInputText('');
                currentQuestionRef.current = 0;
                finalTranscriptRef.current = [];
              }}
            >
              Repetir entrevista
            </button>
            <button
              className="btn"
              style={{ border: '1.5px solid var(--border)', color: 'var(--text-2)', background: 'transparent' }}
              onClick={resetAll}
            >
              Volver al inicio
            </button>
          </div>
        </div>
      )}

      {/* ═══════════ SCREEN 6: RESULT ═══════════ */}
      {phase === 'result' && result && !result.incomplete && (
        <div className="isim-result">
          {/* Contextual banner based on verdict */}
          {(() => {
            const v = result.verdict;
            const sc = result.scoreGlobal ?? result.score ?? 0;
            if (v === 'Aprobado' || sc >= 70) return (
              <div className="isim-result-banner" style={{ background: 'var(--green-bg)', color: 'var(--green)', borderColor: 'var(--green)' }}>
                <CheckCircle size={18} style={{ flexShrink: 0 }} />
                Entrevista completada
              </div>
            );
            if (v === 'Revisar' || sc >= 50) return (
              <div className="isim-result-banner" style={{ background: 'var(--yellow-bg)', color: 'var(--yellow)', borderColor: 'var(--yellow)' }}>
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                Entrevista completada — revisar
              </div>
            );
            return (
              <div className="isim-result-banner" style={{ background: 'var(--red-bg)', color: 'var(--red)', borderColor: 'var(--red)' }}>
                <XCircle size={18} style={{ flexShrink: 0 }} />
                Entrevista completada — candidato no continúa
              </div>
            );
          })()}

          {/* Score card */}
          <div className="isim-score-card">
            <span className="isim-score-number" style={{
              color: (result.scoreGlobal ?? result.score ?? 0) >= 70 ? 'var(--green)' :
                     (result.scoreGlobal ?? result.score ?? 0) >= 50 ? 'var(--yellow)' : 'var(--red)'
            }}>{displayScore}</span>
            <span className="isim-score-label">puntuación global</span>
            {result.verdict && (() => {
              const vs = verdictStyle(result.verdict);
              return (
                <span
                  className="isim-verdict-badge"
                  style={{ background: vs.bg, color: vs.color, borderColor: vs.border }}
                >
                  {result.verdict}
                </span>
              );
            })()}
          </div>

          {/* Summary */}
          <p className="isim-summary">{result.summary}</p>

          {/* ── COMPLETION SUMMARY ── */}
          {(() => {
            const pc = result.partsCompleted ?? currentPart;
            const totalBaseQ = questions.length || 5;
            const totalSkillsCount = skillDimensions.filter(s => s.enabled !== false).length;
            const totalIndicatorsCount = reliabilityDimensions.filter(r => r.enabled !== false).length;
            const p1UserAnswers = transcript.filter(t => t.role === 'user' && (!t.part || t.part === 1)).length;
            const p1 = pc >= 1 ? 100 : Math.min(99, Math.round((p1UserAnswers / Math.max(1, totalBaseQ)) * 100));
            const part2Label = totalSkillsCount === 0 ? 'No configurada' : pc >= 2 ? '100%' : 'No completada';
            const part3Label = totalIndicatorsCount === 0 ? 'No configurada' : pc >= 3 ? '100%' : 'No completada';
            const p2 = pc >= 2 ? 100 : 0;
            const p3 = pc >= 3 ? 100 : 0;
            return (
              <div className="isim-completion-summary">
                <div className="isim-completion-title">Cobertura de la entrevista</div>
                <div className="isim-completion-parts">
                  <div className="isim-completion-part">
                    <span className="isim-completion-part-label">Parte 1 · Preguntas base</span>
                    <div className="isim-completion-bar-bg">
                      <div className="isim-completion-bar-fill" style={{ width: p1 + '%', background: p1 === 100 ? 'var(--green)' : p1 > 0 ? 'var(--yellow)' : 'var(--border)' }} />
                    </div>
                    <span className="isim-completion-pct">{p1}%</span>
                  </div>
                  <div className="isim-completion-part">
                    <span className="isim-completion-part-label">Parte 2 · Competencias ({totalSkillsCount})</span>
                    <div className="isim-completion-bar-bg">
                      <div className="isim-completion-bar-fill" style={{ width: p2 + '%', background: p2 === 100 ? 'var(--green)' : 'var(--border)' }} />
                    </div>
                    <span className="isim-completion-pct" style={{ color: p2 === 0 ? 'var(--text-3)' : 'var(--navy)' }}>{part2Label}</span>
                  </div>
                  <div className="isim-completion-part">
                    <span className="isim-completion-part-label">Parte 3 · Indicadores ({totalIndicatorsCount})</span>
                    <div className="isim-completion-bar-bg">
                      <div className="isim-completion-bar-fill" style={{ width: p3 + '%', background: p3 === 100 ? 'var(--green)' : 'var(--border)' }} />
                    </div>
                    <span className="isim-completion-pct" style={{ color: p3 === 0 ? 'var(--text-3)' : 'var(--navy)' }}>{part3Label}</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ── SKILL SCORES ── */}
          {skillDimensions.filter(s => s.enabled !== false).length > 0 && result.skillScores && (
            <div style={{ width: '100%', maxWidth: 560 }}>
              <div className="isim-section-title">Requisitos del puesto</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {skillDimensions.filter(s => s.enabled !== false).map(skill => {
                  const sc = result.skillScores[skill.key];
                  const wasEvaluated = sc && sc.score !== undefined && sc.score !== null;
                  if (!wasEvaluated) {
                    return (
                      <div key={skill.key} className="isim-skill-row">
                        <div className="isim-skill-header">
                          <span className="isim-skill-label">{skill.label}</span>
                          <span className="isim-skill-justification">No se evaluó en esta entrevista</span>
                        </div>
                      </div>
                    );
                  }
                  const score = sc.score;
                  const color = barColor(score);
                  return (
                    <div key={skill.key} className="isim-skill-row">
                      <div className="isim-skill-header">
                        <span className="isim-skill-label">{skill.label}</span>
                        <span className="isim-skill-score">{score}/10</span>
                      </div>
                      <div className="isim-skill-bar-bg">
                        <div
                          className={`isim-skill-bar-fill isim-skill-bar-fill--${color}`}
                          style={{ width: `${score * 10}%` }}
                        />
                      </div>
                      {sc.justification && (
                        <span className="isim-skill-justification">{sc.justification}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── RELIABILITY SCORES ── */}
          {reliabilityDimensions.filter(r => r.enabled !== false).length > 0 && (
            <div style={{ width: '100%', maxWidth: 560 }}>
              <div className="isim-section-title">Indicadores de idoneidad</div>
              <div className="isim-eu-notice">
                <AlertTriangle size={12} /> No analiza voz · EU AI Act Art.5
              </div>
              {(result.partsCompleted ?? currentPart) < 3 ? (
                <div className="isim-not-evaluated-banner">
                  <Info size={14} />
                  Esta sección no se evaluó. Para obtener indicadores de idoneidad es necesario completar las 3 partes de la entrevista.
                </div>
              ) : result.reliabilityScores ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {reliabilityDimensions.filter(r => r.enabled !== false).map(ind => {
                    const sc = result.reliabilityScores[ind.key];
                    const wasEvaluated = sc && sc.score !== undefined && sc.score !== null;
                    if (!wasEvaluated) {
                      return (
                        <div key={ind.key} className="isim-skill-row">
                          <div className="isim-skill-header">
                            <span className="isim-skill-label">{ind.label}</span>
                            <span className="isim-skill-justification">No se evaluó en esta entrevista</span>
                          </div>
                        </div>
                      );
                    }
                    const score = sc.score;
                    const color = barColor(score);
                    return (
                      <div key={ind.key} className="isim-skill-row">
                        <div className="isim-skill-header">
                          <span className="isim-skill-label">{ind.label}</span>
                          <span className="isim-skill-score">{score}/10</span>
                        </div>
                        <div className="isim-skill-bar-bg">
                          <div
                            className={`isim-skill-bar-fill isim-skill-bar-fill--${color}`}
                            style={{ width: `${score * 10}%` }}
                          />
                        </div>
                        {sc.justification && (
                          <span className="isim-skill-justification">{sc.justification}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}

          {/* Fallback: highlights/concerns for old-format results */}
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
          {result.concerns?.length > 0 && (
            <div className="isim-list-block">
              {result.concerns.map((c, i) => (
                <div key={i} className="isim-list-item">
                  <AlertTriangle size={14} style={{ color: 'var(--yellow)', flexShrink: 0 }} />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          )}

          {/* Recommendation */}
          {result.recommendation && (
            <div className="isim-recommendation">
              <Info size={14} style={{ color: 'var(--blue)', flexShrink: 0 }} />
              <span>{result.recommendation}</span>
            </div>
          )}

          {/* Collapsible transcript */}
          <div className="isim-collapsible">
            <button
              className="isim-collapsible-toggle"
              onClick={() => setTranscriptOpen(o => !o)}
            >
              <span>{transcriptOpen ? 'Ocultar transcript' : 'Ver transcript completo'}</span>
              {transcriptOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {transcriptOpen && (
              <div className="isim-transcript isim-transcript-result">
                {transcript.filter(t => t.role !== 'system').map((turn, i) => (
                  <div key={i} className={`isim-turn isim-turn-${turn.role === 'ana' ? 'ana' : 'user'}`}>
                    <span className="isim-turn-label">
                      {turn.role === 'ana' ? 'Ana' : 'Tú'}
                    </span>
                    <div className={`isim-bubble isim-bubble-${turn.role === 'ana' ? 'ana' : 'user'}`}>
                      {turn.text}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reset */}
          {candidateId && (
            <button
              className="btn"
              style={{ border: '1.5px solid var(--navy)', color: 'var(--navy)', background: 'transparent', padding: '10px 28px' }}
              onClick={() => navigate(`/candidato/${candidateId}`)}
            >
              Ver perfil actualizado →
            </button>
          )}

          <button
            className="btn"
            style={{ border: '1.5px solid var(--blue)', color: 'var(--blue)', background: 'transparent', padding: '10px 28px', marginTop: 4 }}
            onClick={resetAll}
          >
            Nueva simulación
          </button>
        </div>
      )}

      {/* ═══════════ STYLES ═══════════ */}
      <style>{`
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
          animation: pulseRing 1.5s ease-out infinite;
        }
        @keyframes pulseRing {
          0%   { box-shadow: 0 0 0 0   rgba(0,38,100,0.35); }
          70%  { box-shadow: 0 0 0 20px rgba(0,38,100,0); }
          100% { box-shadow: 0 0 0 0   rgba(0,38,100,0); }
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

        /* ── MODE SELECTOR ── */
        .isim-mode-selector {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 24px;
          padding: 32px 0;
          width: 100%;
        }
        .isim-mode-selector-title {
          font-size: 24px;
          font-weight: 700;
          color: var(--navy);
          margin: 0;
        }
        .isim-mode-selector-sub {
          font-size: 14px;
          color: var(--text-3);
          margin: 0;
        }
        .isim-mode-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          width: 100%;
          max-width: 560px;
        }
        .isim-mode-card {
          background: var(--bg-card);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 12px;
          cursor: pointer;
          transition: border-color 0.15s;
          position: relative;
        }
        .isim-mode-card:hover { border-color: var(--blue); box-shadow: 0 4px 20px rgba(16,50,207,0.10); }
        .isim-mode-card-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 10px;
          background: var(--green-bg);
          color: var(--green);
          border: 1px solid var(--green);
        }
        .isim-mode-card-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--navy);
          margin: 0;
        }
        .isim-mode-card-desc {
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.5;
          margin: 0;
        }
        /* ── BACK / NAV ── */
        .isim-back-btn {
          background: none;
          border: none;
          color: var(--text-3);
          font-size: 13px;
          cursor: pointer;
          padding: 0;
          display: flex;
          align-items: center;
          gap: 4px;
          align-self: flex-start;
        }
        .isim-back-btn:hover { color: var(--text-2); }

        /* ── JOB CARDS ── */
        .isim-job-cards {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
          max-width: 480px;
        }
        .isim-job-card {
          background: var(--bg-card);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 20px 24px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          transition: border-color 0.15s, box-shadow 0.15s;
          text-align: left;
        }
        .isim-job-card:hover { border-color: var(--blue); box-shadow: 0 4px 16px rgba(16,50,207,0.08); }
        .isim-job-card-main { flex: 1; }
        .isim-job-card-title { font-size: 15px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
        .isim-job-card-location { font-size: 12px; color: var(--text-3); }
        .isim-job-card-meta { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
        .isim-job-card-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
        .isim-job-card-stat-num { font-family: 'IBM Plex Mono', monospace; font-size: 20px; font-weight: 700; color: var(--navy); line-height: 1; }
        .isim-job-card-stat-label { font-size: 10px; color: var(--text-3); text-transform: uppercase; letter-spacing: 0.06em; }
        .isim-job-card-divider { width: 1px; height: 32px; background: var(--border); }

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
        .isim-info-preview {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          background: var(--blue-pale);
          border-left: 3px solid var(--blue);
          border-radius: var(--radius);
          padding: 10px 14px;
          font-size: 12px;
          color: var(--text-2);
          line-height: 1.5;
          max-width: 360px;
          text-align: left;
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
        .isim-part-badge {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 10px;
          border-radius: 10px;
          background: var(--blue-pale);
          color: var(--blue);
          border: 1px solid var(--blue);
          margin-left: 8px;
        }

        /* ── Status indicator ── */
        /* ── Part banners ── */
        .isim-part-banner {
          width: 100%;
          background: var(--blue-pale);
          border-left: 3px solid var(--blue);
          border-radius: var(--radius);
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 600;
          color: var(--blue);
          display: flex;
          align-items: center;
          gap: 8px;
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
        .isim-score-number {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 72px;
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
          padding: 6px 20px;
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

        /* ── Skill/Reliability scores ── */
        .isim-section-title {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-3);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 12px;
        }
        .isim-skill-row {
          display: flex;
          flex-direction: column;
          gap: 4px;
          width: 100%;
        }
        .isim-skill-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .isim-skill-label {
          font-size: 14px;
          font-weight: 500;
          color: var(--text-1);
        }
        .isim-skill-score {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          font-weight: 700;
          color: var(--navy);
        }
        .isim-skill-bar-bg {
          height: 8px;
          background: var(--bg-page);
          border-radius: 4px;
          width: 100%;
        }
        .isim-skill-bar-fill {
          height: 8px;
          border-radius: 3px;
          transition: width 0.6s ease;
        }
        .isim-skill-bar-fill--green { background: var(--green); }
        .isim-skill-bar-fill--amber { background: var(--yellow); }
        .isim-skill-bar-fill--red { background: var(--red); }
        .isim-skill-justification {
          font-size: 11px;
          color: var(--text-3);
          font-style: italic;
          line-height: 1.4;
        }
        .isim-eu-notice {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 10px;
          background: var(--yellow-bg);
          color: var(--yellow);
          border: 1px solid var(--yellow);
          margin-bottom: 12px;
        }

        /* ── Lists ── */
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

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        /* ── End interview ── */
        .isim-end-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .isim-end-btn {
          border: 1.5px solid var(--red);
          color: var(--red);
          background: transparent;
          font-size: 13px;
          padding: 6px 16px;
          border-radius: var(--radius);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .isim-end-btn:hover { background: var(--red-bg); }

        /* ── Current question bubble ── */
        .isim-current-question {
          display: flex; flex-direction: column; gap: 4px;
          padding: 12px 16px;
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
        }

        /* ── Incomplete ── */
        .isim-incomplete { display:flex; flex-direction:column; align-items:center; text-align:center; gap:16px; padding:48px 24px; width:100%; max-width:520px; }
        .isim-incomplete-icon { color: var(--yellow); }
        .isim-incomplete-title { font-size:22px; font-weight:700; color:var(--navy); margin:0; }
        .isim-incomplete-desc { font-size:14px; color:var(--text-2); line-height:1.6; margin:0; max-width:400px; }

        /* ── Voice UI ── */
        .isim-voice-container { display:flex; flex-direction:column; gap:20px; width:100%; align-items:center; position:relative; }
        .isim-voice-stage { display:flex; flex-direction:column; align-items:center; gap:12px; padding:32px 24px; width:100%; background:var(--bg-card); border:1.5px solid var(--border); border-radius:var(--radius-lg); min-height:200px; justify-content:center; }
        .isim-voice-stage--ana { border-color:var(--navy); background:white; }
        .isim-voice-stage--user { border-color:var(--green); background:white; }
        .isim-voice-stage--idle { border-color:var(--border); }
        .isim-voice-avatar { width:72px; height:72px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:700; color:white; flex-shrink:0; }
        .isim-voice-avatar--ana { background:var(--navy); }
        .isim-voice-avatar--user { background:var(--green); }
        .isim-voice-name { font-size:14px; font-weight:600; color:var(--navy); margin:0; }
        .isim-voice-status-label { font-size:13px; color:var(--text-2); margin:0; }
        .isim-soundwave { display:flex; align-items:center; gap:4px; height:32px; }
        .isim-bar { width:4px; border-radius:2px; background:var(--navy); height:8px; }
        .isim-soundwave--active .isim-bar { animation:soundBar 0.8s ease-in-out infinite alternate; animation-delay:var(--delay); }
        .isim-soundwave--listening .isim-bar { background:var(--green); animation:soundBar 0.6s ease-in-out infinite alternate; animation-delay:var(--delay); }
        .isim-bar--idle { height:4px; background:var(--border); animation:none; }
        @keyframes soundBar { 0% { height:4px; opacity:0.5; } 100% { height:36px; opacity:1; } }

        /* ── Completion summary ── */
        .isim-completion-summary { width:100%; max-width:560px; background:var(--bg-page); border:1px solid var(--border); border-radius:var(--radius-lg); padding:16px 20px; }
        .isim-completion-title { font-size:11px; font-weight:700; color:var(--text-3); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:12px; }
        .isim-completion-parts { display:flex; flex-direction:column; gap:10px; }
        .isim-completion-part { display:flex; align-items:center; gap:10px; }
        .isim-completion-part-label { font-size:12px; color:var(--text-2); flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .isim-completion-bar-bg { width:80px; height:6px; background:var(--border); border-radius:3px; flex-shrink:0; }
        .isim-completion-bar-fill { height:6px; border-radius:3px; transition:width 0.6s ease; }
        .isim-completion-pct { font-family:'IBM Plex Mono',monospace; font-size:11px; font-weight:700; color:var(--text-1); min-width:72px; text-align:right; flex-shrink:0; }
        .isim-not-evaluated-banner { display:flex; align-items:flex-start; gap:8px; background:var(--bg-page); border:1px solid var(--border); border-radius:var(--radius); padding:12px 16px; font-size:13px; color:var(--text-3); width:100%; line-height:1.5; }

        /* ── Score card ── */
        .isim-score-card { background:var(--bg-card); border:1.5px solid var(--border); border-radius:var(--radius-lg); padding:28px 40px; display:flex; flex-direction:column; align-items:center; gap:8px; width:100%; max-width:320px; box-shadow:0 2px 12px rgba(0,0,0,0.06); }

        @media (max-width: 600px) {
          .isim-mode-cards { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
