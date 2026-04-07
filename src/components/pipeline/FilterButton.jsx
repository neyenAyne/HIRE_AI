import { useState, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { callClaude } from '../../services/claude';
import { buildCvFilterPrompt } from '../../services/prompts';
import { STAGES } from '../../utils/constants';

export default function FilterButton({ job, newCandidates, onFilteringChange }) {
  const { updateCandidate, moveCandidateStage, addToast } = useApp();
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const handleFilter = useCallback(async () => {
    if (newCandidates.length === 0) {
      addToast('No hay candidatos nuevos para evaluar.', 'info');
      return;
    }

    setIsRunning(true);
    setProgress({ done: 0, total: newCandidates.length });

    // Notify parent which IDs are being filtered
    if (onFilteringChange) {
      onFilteringChange(new Set(newCandidates.map((c) => c.id)));
    }

    let advanced = 0;
    let discarded = 0;
    let errors = 0;
    let usedFallback = false;

    function tryFallback(candidate) {
      // Use job-specific criteria from config
      let cfgData = null;
      try {
        const cfgs = JSON.parse(localStorage.getItem('recruitai_job_configs') || '{}');
        cfgData = cfgs[job.id];
      } catch { /* ignore */ }

      if (job.id === 'job-001') {
        const score = candidate.hasTIP ? 75 : 25;
        const rec = candidate.hasTIP ? 'advance' : 'discard';
        return { score, recommendation: rec, summary: candidate.hasTIP ? 'TIP confirmado — avanza.' : 'Sin TIP — descartado por regla.' };
      }
      if (job.id === 'job-002') {
        const candidateScore = candidate.score || candidate.aiScore || 0;
        if (candidateScore >= 60) return { score: candidateScore, recommendation: 'advance', summary: 'Score suficiente para avanzar.' };
        const expText = (candidate.experience || []).map(e => `${e.role || ''} ${e.description || ''}`).join(' ');
        const hasRelevant = /hotel|limpieza|pisos|camarero|housekeeping|habitaci/i.test(expText);
        const score = hasRelevant ? 65 : 30;
        return { score, recommendation: hasRelevant ? 'advance' : 'discard', summary: 'Evaluación automática por reglas.' };
      }
      // Generic fallback
      const genericScore = candidate.score || candidate.aiScore || 50;
      return { score: genericScore, recommendation: genericScore >= 60 ? 'advance' : 'discard', summary: 'Evaluación por score existente.' };
    }

    function applyFallback(candidate, result) {
      usedFallback = true;
      updateCandidate(candidate.id, {
        aiScore: result.score,
        aiSummary: result.summary,
        aiRecommendation: result.recommendation,
      });
      if (result.recommendation === 'advance') {
        moveCandidateStage(candidate.id, STAGES.FILTRADO_IA);
        advanced++;
      } else {
        discarded++;
      }
      setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
      return { candidateId: candidate.id, score: result.score, recommendation: result.recommendation, fallback: true };
    }

    const results = await Promise.allSettled(
      newCandidates.map(async (candidate) => {
        const prompt = buildCvFilterPrompt(job, candidate);

        let raw = null;
        try {
          raw = await callClaude({
            system: prompt.system,
            messages: prompt.messages,
            maxTokens: 512,
          });
        } catch (err) {
          const fb = tryFallback(candidate);
          if (fb) return applyFallback(candidate, fb);
          errors++;
          setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
          return { candidateId: candidate.id, error: err.message };
        }

        // Parse JSON response
        let parsed = null;
        try {
          const cleaned = raw.replace(/```json?\n?/gi, '').replace(/```/g, '').trim();
          parsed = JSON.parse(cleaned);
        } catch {
          const fb = tryFallback(candidate);
          if (fb) return applyFallback(candidate, fb);
          errors++;
          setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
          return { candidateId: candidate.id, error: 'Invalid JSON response' };
        }

        // Update candidate with AI data
        updateCandidate(candidate.id, {
          aiScore: parsed.score ?? null,
          aiSummary: parsed.summary ?? null,
          aiMeetsRequirements: parsed.meetsRequirements ?? null,
          aiSalaryFit: parsed.salaryFit ?? null,
          aiAvailabilityOk: parsed.availabilityOk ?? null,
          aiDistanceOk: parsed.distanceOk ?? null,
          aiScoreBreakdown: parsed.criteria ?? null,
          aiRecommendation: parsed.recommendation ?? null,
        });

        if (parsed.recommendation === 'advance' || parsed.recommendation === 'review') {
          moveCandidateStage(candidate.id, STAGES.FILTRADO_IA);
          advanced++;
        } else {
          discarded++;
        }

        setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
        return { candidateId: candidate.id, score: parsed.score, recommendation: parsed.recommendation };
      })
    );

    // Clear filtering overlay
    if (onFilteringChange) {
      onFilteringChange(new Set());
    }

    setIsRunning(false);

    // Summary toast
    const total = newCandidates.length;
    if (errors === total) {
      addToast('No se pudo evaluar. Revisa las candidaturas manualmente.', 'error');
    } else if (usedFallback) {
      addToast(
        `${total} evaluadas con criterios locales · ${advanced} avanzan · ${discarded} requieren revisión manual`,
        'info'
      );
    } else {
      addToast(
        `${total} candidaturas evaluadas · ${advanced} avanzan a preselección`,
        'success'
      );
    }
  }, [job, newCandidates, updateCandidate, moveCandidateStage, addToast, onFilteringChange]);

  const buttonLabel = isRunning
    ? `Evaluando ${progress.done} de ${progress.total}…`
    : 'Evaluar candidaturas con IA';

  return (
    <button
      className="btn btn-primary"
      onClick={handleFilter}
      disabled={isRunning}
      style={{ gap: 8 }}
    >
      {isRunning ? (
        <span className="filter-btn-spinner" />
      ) : (
        <Sparkles size={16} />
      )}
      {buttonLabel}

      <style>{`
        .filter-btn-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 600ms linear infinite;
          flex-shrink: 0;
        }
      `}</style>
    </button>
  );
}
