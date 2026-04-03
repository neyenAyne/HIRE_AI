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
          // Local fallback: rule-based scoring for known jobs
          let fallbackResult = null;
          if (job.id === 'job-001') {
            const score = candidate.hasTIP ? 70 : 25;
            const rec = candidate.hasTIP ? 'advance' : 'discard';
            fallbackResult = { score, recommendation: rec, summary: 'Evaluación automática por reglas (sin conexión IA).' };
          } else if (job.id === 'job-002') {
            const expText = (candidate.experience || []).map(e => `${e.role || ''} ${e.description || ''}`).join(' ');
            const hasRelevant = /hotel|limpieza|pisos|camarero/i.test(expText);
            const score = hasRelevant ? 65 : 30;
            const rec = hasRelevant ? 'advance' : 'discard';
            fallbackResult = { score, recommendation: rec, summary: 'Evaluación automática por reglas (sin conexión IA).' };
          }

          if (fallbackResult) {
            updateCandidate(candidate.id, {
              aiScore: fallbackResult.score,
              aiSummary: fallbackResult.summary,
              aiRecommendation: fallbackResult.recommendation,
            });
            moveCandidateStage(candidate.id, STAGES.FILTRADO_IA);
            if (fallbackResult.recommendation === 'advance') advanced++;
            else discarded++;
            setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
            return { candidateId: candidate.id, score: fallbackResult.score, recommendation: fallbackResult.recommendation, fallback: true };
          }

          errors++;
          setProgress((prev) => ({ ...prev, done: prev.done + 1 }));
          return { candidateId: candidate.id, error: err.message };
        }

        // Parse JSON response
        let parsed = null;
        try {
          // Strip possible markdown code fences
          const cleaned = raw.replace(/```json?\n?/gi, '').replace(/```/g, '').trim();
          parsed = JSON.parse(cleaned);
        } catch {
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
          // Codex audit fix: keep optional CV criteria breakdown when the model returns it.
          aiScoreBreakdown: parsed.criteria ?? null,
          aiRecommendation: parsed.recommendation ?? null,
        });

        // Move all evaluated candidates to FILTRADO_IA
        moveCandidateStage(candidate.id, STAGES.FILTRADO_IA);

        if (parsed.recommendation === 'advance' || parsed.recommendation === 'review') {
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
    const processed = total - errors;
    if (errors > 0) {
      addToast(
        `Preselección automática completada: ${processed} evaluados, ${advanced} para avanzar, ${discarded} candidaturas cerradas. ${errors} error(es).`,
        'warning'
      );
    } else {
      addToast(
        `Preselección automática completada: ${advanced} candidaturas pasan a entrevista y ${discarded} se cierran en esta fase, sobre ${total} evaluadas.`,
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
