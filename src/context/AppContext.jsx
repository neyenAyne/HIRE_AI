import { createContext, useContext, useReducer, useCallback, useEffect, useState } from 'react';
import { candidates as initialCandidates } from '../data/candidates';
import { jobs as initialJobs } from '../data/jobs';
import { getDefaultJobConfigs } from '../data/jobConfigs';
import { getDefaultOrchestrations, getInterviewImportQueue } from '../data/orchestrations';

const AppContext = createContext(null);
const DEFAULT_TEMPLATE_JOB_IDS = ['job-001', 'job-002'];

// Candidate reducer
function candidateReducer(state, action) {
  switch (action.type) {
    case 'SET_CANDIDATES':
      return action.payload;
    case 'UPDATE_CANDIDATE':
      return state.map(c =>
        c.id === action.payload.id ? { ...c, ...action.payload.updates } : c
      );
    case 'MOVE_STAGE':
      return state.map(c =>
        c.id === action.payload.id ? { ...c, stage: action.payload.stage } : c
      );
    case 'REVEAL_HIDDEN':
      return state.map(c =>
        action.payload.includes(c.id) ? { ...c, hidden: false } : c
      );
    default:
      return state;
  }
}

// Schema version — bump this when candidate data shape changes to force localStorage refresh
const SCHEMA_VERSION = 11;

export function AppProvider({ children }) {
  // Clear stale localStorage on schema change
  useState(() => {
    try {
      const storedVersion = localStorage.getItem('recruitai_schema_version');
      if (storedVersion !== String(SCHEMA_VERSION)) {
        localStorage.removeItem('recruitai_candidates');
        localStorage.removeItem('recruitai_jobs');
        localStorage.removeItem('recruitai_imported');
        localStorage.removeItem('recruitai_api_key');
        localStorage.removeItem('recruitai_job_configs');
        localStorage.removeItem('recruitai_orchestrations');
        localStorage.removeItem('recruitai_template_job_ids');
        localStorage.removeItem('recruitai_ana_defaults');
        localStorage.setItem('recruitai_schema_version', String(SCHEMA_VERSION));
      }
    } catch {}
  });

  // Load persisted state
  const [dataImported, setDataImported] = useState(() => {
    try {
      const v = localStorage.getItem('recruitai_imported');
      return v === null ? true : v === 'true';
    } catch { return true; }
  });

  const [candidates, dispatchCandidates] = useReducer(candidateReducer, null, () => {
    try {
      const stored = localStorage.getItem('recruitai_candidates');
      return stored ? JSON.parse(stored) : initialCandidates;
    } catch {
      return initialCandidates;
    }
  });

  const [jobs, setJobs] = useState(() => {
    try {
      const stored = localStorage.getItem('recruitai_jobs');
      return stored ? JSON.parse(stored) : initialJobs;
    } catch {
      return initialJobs;
    }
  });

  // Job configs (editable by HR)
  const [jobConfigs, setJobConfigs] = useState(() => {
    try {
      const stored = localStorage.getItem('recruitai_job_configs');
      return stored ? JSON.parse(stored) : getDefaultJobConfigs();
    } catch {
      return getDefaultJobConfigs();
    }
  });

  const [orchestrations, setOrchestrations] = useState(() => {
    try {
      const stored = localStorage.getItem('recruitai_orchestrations');
      return stored ? JSON.parse(stored) : getDefaultOrchestrations();
    } catch {
      return getDefaultOrchestrations();
    }
  });

  const [templateJobIds, setTemplateJobIds] = useState(() => {
    try {
      const stored = localStorage.getItem('recruitai_template_job_ids');
      return stored ? JSON.parse(stored) : DEFAULT_TEMPLATE_JOB_IDS;
    } catch {
      return DEFAULT_TEMPLATE_JOB_IDS;
    }
  });

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Persist
  useEffect(() => {
    try { localStorage.setItem('recruitai_candidates', JSON.stringify(candidates)); } catch {}
  }, [candidates]);

  useEffect(() => {
    try { localStorage.setItem('recruitai_jobs', JSON.stringify(jobs)); } catch {}
  }, [jobs]);

  useEffect(() => {
    try { localStorage.setItem('recruitai_imported', String(dataImported)); } catch {}
  }, [dataImported]);

  useEffect(() => {
    try { localStorage.setItem('recruitai_job_configs', JSON.stringify(jobConfigs)); } catch {}
  }, [jobConfigs]);

  useEffect(() => {
    try { localStorage.setItem('recruitai_orchestrations', JSON.stringify(orchestrations)); } catch {}
  }, [orchestrations]);

  useEffect(() => {
    try { localStorage.setItem('recruitai_template_job_ids', JSON.stringify(templateJobIds)); } catch {}
  }, [templateJobIds]);

  // Actions
  const updateCandidate = useCallback((id, updates) => {
    dispatchCandidates({ type: 'UPDATE_CANDIDATE', payload: { id, updates } });
  }, []);

  const moveCandidateStage = useCallback((id, stage) => {
    dispatchCandidates({ type: 'MOVE_STAGE', payload: { id, stage } });
  }, []);

  const importData = useCallback(() => {
    setDataImported(true);
  }, []);

  const resetData = useCallback(() => {
    dispatchCandidates({ type: 'SET_CANDIDATES', payload: initialCandidates });
    setJobs(initialJobs);
    setJobConfigs(getDefaultJobConfigs());
    setOrchestrations(getDefaultOrchestrations());
    setTemplateJobIds(DEFAULT_TEMPLATE_JOB_IDS);
    setDataImported(true);
    try {
      localStorage.removeItem('recruitai_candidates');
      localStorage.removeItem('recruitai_jobs');
      localStorage.removeItem('recruitai_imported');
      localStorage.removeItem('recruitai_job_configs');
      localStorage.removeItem('recruitai_orchestrations');
      localStorage.removeItem('recruitai_template_job_ids');
      localStorage.removeItem('recruitai_ana_defaults');
      localStorage.setItem('recruitai_schema_version', String(SCHEMA_VERSION));
    } catch {}
  }, []);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const forceSync = useCallback(() => {
    const hiddenCandidates = candidates.filter(c => c.hidden);
    if (hiddenCandidates.length === 0) {
      addToast('No hay candidatos nuevos disponibles en Infojobs.', 'info');
      return 0;
    }
    dispatchCandidates({
      type: 'REVEAL_HIDDEN',
      payload: hiddenCandidates.map(c => c.id)
    });
    addToast(`${hiddenCandidates.length} candidatos nuevos importados desde Infojobs.`, 'success');
    return hiddenCandidates.length;
  }, [candidates, addToast]);

  // Computed — filter hidden candidates for all public-facing queries
  const getCandidatesForJob = useCallback((jobId) => {
    return candidates.filter(c => c.jobId === jobId && !c.hidden);
  }, [candidates]);

  const getCandidate = useCallback((id) => {
    return candidates.find(c => c.id === id);
  }, [candidates]);

  const getJob = useCallback((id) => {
    return jobs.find(j => j.id === id);
  }, [jobs]);

  const updateJobConfig = useCallback((jobId, updates) => {
    setJobConfigs(prev => ({
      ...prev,
      [jobId]: { ...prev[jobId], ...updates }
    }));
  }, []);

  const getJobConfig = useCallback((jobId) => {
    return jobConfigs[jobId] || null;
  }, [jobConfigs]);

  // Orchestration helpers
  const getOrchestrations = useCallback(() => orchestrations, [orchestrations]);

  const getOrchestration = useCallback((id) => {
    return orchestrations.find(o => o.id === id) ?? null;
  }, [orchestrations]);

  const updateOrchestration = useCallback((id, updates) => {
    setOrchestrations(prev =>
      prev.map(o => o.id === id ? { ...o, ...updates } : o)
    );
  }, []);

  const getOrchestrationForJob = useCallback((jobId) => {
    return orchestrations.find(o => o.mappedJobId === jobId) ?? null;
  }, [orchestrations]);

  const getTemplateJobs = useCallback(() => {
    return templateJobIds
      .map(id => jobs.find(job => job.id === id))
      .filter(Boolean);
  }, [templateJobIds, jobs]);

  const incrementInterviewUsage = useCallback((orchId) => {
    setOrchestrations(prev => prev.map(o => {
      if (o.id !== orchId) return o;
      const newUsed = o.interviewBudgetUsed + 1;
      const hitLimit = newUsed >= o.interviewBudgetMax;
      return {
        ...o,
        interviewBudgetUsed: newUsed,
        mappingStatus: hitLimit ? 'paused_limit' : o.mappingStatus,
      };
    }));
  }, []);

  const expandInterviewBudget = useCallback((orchId, newMax) => {
    setOrchestrations(prev => prev.map(o => {
      if (o.id !== orchId) return o;
      const newStatus = o.mappingStatus === 'paused_limit' ? 'active' : o.mappingStatus;
      return { ...o, interviewBudgetMax: newMax, mappingStatus: newStatus };
    }));
  }, []);

  const importInterviewOffers = useCallback(() => {
    let importedCount = 0;

    setOrchestrations(prev => {
      const existingIds = new Set(prev.map(o => o.id));
      const nextBatch = getInterviewImportQueue()
        .filter(offer => !existingIds.has(offer.id))
        .slice(0, 2)
        .map(offer => ({ ...offer, lastSyncAt: new Date().toISOString() }));

      importedCount = nextBatch.length;
      if (nextBatch.length === 0) return prev;
      return [...prev, ...nextBatch];
    });

    if (importedCount === 0) {
      addToast('No hay más ofertas nuevas disponibles para importar ahora mismo.', 'info');
      return 0;
    }

    addToast(`${importedCount} ofertas importadas desde InfoJobs.`, 'success');
    return importedCount;
  }, [addToast]);

  const createInterviewTemplate = useCallback(({ title, company, location, description, language, config }) => {
    const nextNumber = jobs
      .map(job => Number(job.id.replace('job-', '')))
      .filter(Number.isFinite)
      .reduce((max, value) => Math.max(max, value), 0) + 1;
    const newJobId = `job-${String(nextNumber).padStart(3, '0')}`;

    const newJob = {
      id: newJobId,
      title,
      company: company || 'Grupo EULEN — Plantilla interna',
      location: location || 'Plantilla reutilizable',
      salary: 'A definir',
      schedule: 'Configurable',
      requirements: [],
      description,
      source: 'internal-template',
      status: 'template',
      applicationCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
      requisitionId: `TPL-${Date.now()}`,
      language,
    };

    setJobs(prev => [...prev, newJob]);
    setJobConfigs(prev => ({
      ...prev,
      [newJobId]: {
        jobId: newJobId,
        templateSettings: config?.templateSettings ? structuredClone(config.templateSettings) : {
          language: language || 'es-es',
          tone: 'profesional',
          depth: 'estandar',
          legalGuardrails: true,
          askForClarifications: true,
          defaultInterviewLimit: 10,
          inviteExpiryDays: 5,
        },
        questions: config?.questions ? structuredClone(config.questions) : [],
        skillDimensions: config?.skillDimensions ? structuredClone(config.skillDimensions) : [],
        reliabilityDimensions: config?.reliabilityDimensions ? structuredClone(config.reliabilityDimensions) : [],
        hrContext: config?.hrContext ?? '',
      },
    }));
    setTemplateJobIds(prev => (prev.includes(newJobId) ? prev : [...prev, newJobId]));
    return newJobId;
  }, [jobs]);

  const deleteInterviewTemplate = useCallback((jobId) => {
    const activeUsage = orchestrations.some(orch => orch.isVisibleInActiveOffers && orch.mappedTemplateJobId === jobId);
    if (activeUsage) {
      return { ok: false, reason: 'in_use' };
    }

    setJobs(prev => prev.filter(job => job.id !== jobId));
    setJobConfigs(prev => {
      const next = { ...prev };
      delete next[jobId];
      return next;
    });
    setTemplateJobIds(prev => prev.filter(id => id !== jobId));
    setOrchestrations(prev => prev.map(orch => {
      if (orch.isVisibleInActiveOffers) return orch;
      if (orch.mappedTemplateJobId !== jobId && orch.suggestedTemplateJobId !== jobId) return orch;
      return {
        ...orch,
        mappedTemplateJobId: orch.mappedTemplateJobId === jobId ? null : orch.mappedTemplateJobId,
        suggestedTemplateJobId: orch.suggestedTemplateJobId === jobId ? null : orch.suggestedTemplateJobId,
        mappingStatus: 'pending',
      };
    }));

    return { ok: true };
  }, [orchestrations]);

  const activateOrchestration = useCallback((id, validatedBy) => {
    setOrchestrations(prev => prev.map(o => {
      if (o.id !== id) return o;

      let mappedJobId = o.mappedJobId;
      const templateJobId = o.mappedTemplateJobId || o.suggestedTemplateJobId;

      if (!mappedJobId && templateJobId) {
        const templateJob = jobs.find(job => job.id === templateJobId);
        const templateConfig = jobConfigs[templateJobId];
        const newJobId = `job-${o.id.split('-')[1]}`;
        mappedJobId = newJobId;

        const templateSettings = templateConfig?.templateSettings || {};
        const newJob = {
          id: newJobId,
          title: o.activationDraft?.internalTitle || o.externalTitle,
          company: o.company,
          location: o.location,
          salary: o.salaryRange,
          schedule: templateJob?.schedule || '',
          requirements: o.requirements,
          description: o.activationDraft?.summary || o.description,
          source: o.source,
          status: 'active',
          applicationCount: 0,
          createdAt: new Date().toISOString().split('T')[0],
          requisitionId: `REQ-${o.externalJobId}`,
          language: templateSettings.language || templateJob?.language || 'es-es',
        };
        setJobs(prev => (
          prev.some(job => job.id === newJobId)
            ? prev.map(job => (job.id === newJobId ? { ...job, ...newJob } : job))
            : [...prev, newJob]
        ));

        const newJobConfig = {
          jobId: newJobId,
          templateSettings: templateConfig?.templateSettings ? structuredClone(templateConfig.templateSettings) : {
            language: templateJob?.language || 'es-es',
            tone: 'profesional',
            depth: 'estandar',
            legalGuardrails: true,
            askForClarifications: true,
            defaultInterviewLimit: o.interviewBudgetMax || 10,
            inviteExpiryDays: 5,
          },
          questions: templateConfig?.questions ? structuredClone(templateConfig.questions) : [],
          skillDimensions: templateConfig?.skillDimensions ? structuredClone(templateConfig.skillDimensions) : [],
          reliabilityDimensions: templateConfig?.reliabilityDimensions ? structuredClone(templateConfig.reliabilityDimensions) : [],
          hrContext: [
            templateConfig?.hrContext,
            o.activationDraft?.anaNotes,
          ].filter(Boolean).join('\n\n'),
        };
        setJobConfigs(prev => ({ ...prev, [newJobId]: newJobConfig }));
      }

      return {
        ...o,
        mappedTemplateJobId: templateJobId,
        mappedJobId,
        mappingStatus: 'active',
        isInterviewEnabled: true,
        isVisibleInActiveOffers: true,
        validatedBy: validatedBy || 'Equipo RRHH',
        validatedAt: new Date().toISOString(),
      };
    }));
  }, [jobs, jobConfigs]);

  const saveOrchestrationDraft = useCallback((id, updates) => {
    setOrchestrations(prev => prev.map(o => {
      if (o.id !== id) return o;
      const nextDraft = { ...(o.activationDraft || {}), ...updates };
      const isReady = Boolean(o.mappedTemplateJobId && nextDraft.internalTitle?.trim() && o.interviewBudgetMax);
      return {
        ...o,
        activationDraft: nextDraft,
        mappingStatus: o.mappingStatus === 'active' || o.mappingStatus === 'paused_limit'
          ? o.mappingStatus
          : isReady
            ? 'draft_ready'
            : o.mappingStatus,
      };
    }));
  }, []);

  const assignTemplateToOrchestration = useCallback((id, templateJobId) => {
    setOrchestrations(prev => prev.map(o => {
      if (o.id !== id) return o;
      const templateDefaultLimit = jobConfigs[templateJobId]?.templateSettings?.defaultInterviewLimit;
      const nextInterviewBudgetMax = templateDefaultLimit || o.interviewBudgetMax;
      const hasMinimumDraft = Boolean(o.activationDraft?.internalTitle?.trim() && nextInterviewBudgetMax);
      const nextStatus = o.mappingStatus === 'active' || o.mappingStatus === 'paused_limit'
        ? o.mappingStatus
        : templateJobId && hasMinimumDraft
          ? 'draft_ready'
          : o.mappingConfidence > 0 || o.suggestedTemplateJobId
            ? 'suggested'
            : 'pending';
      return {
        ...o,
        mappedTemplateJobId: templateJobId,
        interviewBudgetMax: nextInterviewBudgetMax,
        mappingStatus: nextStatus,
      };
    }));
  }, [jobConfigs]);

  // Visible candidates (excludes hidden) for dashboard KPIs etc.
  const visibleCandidates = candidates.filter(c => !c.hidden);

  const value = {
    // State
    jobs,
    candidates: visibleCandidates,
    allCandidates: candidates,
    dataImported,
    toasts,
    jobConfigs,
    orchestrations,
    templateJobIds,
    // Actions
    updateCandidate,
    moveCandidateStage,
    importData,
    resetData,
    forceSync,
    addToast,
    removeToast,
    updateJobConfig,
    // Orchestration actions
    getOrchestrations,
    getOrchestration,
    updateOrchestration,
    saveOrchestrationDraft,
    assignTemplateToOrchestration,
    activateOrchestration,
    incrementInterviewUsage,
    expandInterviewBudget,
    importInterviewOffers,
    createInterviewTemplate,
    deleteInterviewTemplate,
    getOrchestrationForJob,
    getTemplateJobs,
    // Computed
    getCandidatesForJob,
    getCandidate,
    getJob,
    getJobConfig,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
