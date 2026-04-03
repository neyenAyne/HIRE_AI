import { useState, useMemo, useCallback, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, DollarSign, Clock, Eye, EyeOff, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STAGES, STAGE_ORDER } from '../utils/constants';
import KanbanBoard from '../components/pipeline/KanbanBoard';
import FilterButton from '../components/pipeline/FilterButton';
import CvDrawer from '../components/pipeline/CvDrawer';
import ComparatorBar from '../components/pipeline/ComparatorBar';
import ComparatorModal from '../components/pipeline/ComparatorModal';
import JobSettingsDrawer from '../components/pipeline/JobSettingsDrawer';

export default function Pipeline() {
  const { jobId } = useParams();
  const { getJob, getCandidatesForJob, moveCandidateStage, updateCandidate, addToast, getOrchestrationForJob, incrementInterviewUsage, getJobConfig } = useApp();

  const job = getJob(jobId);
  const candidates = getCandidatesForJob(jobId);

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filteringIds, setFilteringIds] = useState(new Set());
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparatorOpen, setComparatorOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const templateSettings = jobId ? getJobConfig(jobId)?.templateSettings || {} : {};

  // Clear selections when the job changes
  useEffect(() => {
    setSelectedIds([]);
    setComparatorOpen(false);
  }, [jobId]);

  const handleToggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }, []);

  // Group candidates by stage
  const candidatesByStage = useMemo(() => {
    const grouped = {};
    for (const stage of STAGE_ORDER) {
      grouped[stage] = [];
    }
    for (const c of candidates) {
      if (grouped[c.stage]) {
        grouped[c.stage].push(c);
      }
    }
    return grouped;
  }, [candidates]);

  const newCandidates = useMemo(
    () => candidates.filter((c) => c.stage === STAGES.NUEVO),
    [candidates]
  );

  // Drawer handlers
  const handleOpenDrawer = useCallback((candidate) => {
    setSelectedCandidate(candidate);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedCandidate(null), 260);
  }, []);

  const handleSendToInterview = useCallback(
    (candidate) => {
      const orch = getOrchestrationForJob(candidate.jobId);
      if (orch?.mappingStatus === 'paused_limit') {
        addToast('El límite de entrevistas está agotado. Amplíalo desde Ofertas activas.', 'error');
        return;
      }
      const sentAt = new Date();
      const expiresAt = new Date(sentAt);
      expiresAt.setDate(expiresAt.getDate() + (templateSettings.inviteExpiryDays || 5));
      updateCandidate(candidate.id, {
        interviewLinkSentAt: sentAt.toISOString(),
        interviewLinkExpiresAt: expiresAt.toISOString(),
      });
      moveCandidateStage(candidate.id, STAGES.ENTREVISTA_PENDIENTE);
      if (orch) incrementInterviewUsage(orch.id);
      const firstName = candidate.name.split(' ')[0];
      addToast(`Enlace de entrevista enviado a ${firstName}`, 'success');
    },
    [getOrchestrationForJob, updateCandidate, moveCandidateStage, incrementInterviewUsage, addToast, templateSettings.inviteExpiryDays]
  );

  const handleSendToPreselection = useCallback(
    (candidate) => {
      updateCandidate(candidate.id, {
        aiEvaluatedAt: new Date().toISOString(),
      });
      moveCandidateStage(candidate.id, STAGES.FILTRADO_IA);
      const firstName = candidate.name.split(' ')[0];
      addToast(`${firstName} movido a preselección IA`, 'success');
    },
    [updateCandidate, moveCandidateStage, addToast]
  );

  const handleDiscard = useCallback(
    (candidate) => {
      const firstName = candidate.name.split(' ')[0];
      addToast(`${firstName} marcado como no seleccionado`, 'info');
    },
    [addToast]
  );

  if (!job) {
    return (
      <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-3)' }}>
        <p>Oferta no encontrada.</p>
        <Link to="/" className="btn btn-secondary btn-sm" style={{ marginTop: 16 }}>
          Volver al dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="pipeline-page">

      {/* Breadcrumb */}
      <nav className="pipeline-breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-link">Dashboard</Link>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-current">{job.title}</span>
      </nav>

      {/* Job header */}
      <div className="pipeline-job-header">
        <h1 className="pipeline-job-title">
          {job.title}
          <button
            className="btn btn-ghost pipeline-settings-btn"
            onClick={() => setSettingsOpen(true)}
            title="Ver configuración de esta entrevista"
          >
            <Settings size={15} />
            Configuración
          </button>
          <button className="btn btn-ghost pipeline-privacy-btn" onClick={() => setPrivacyMode(p => !p)}
            title={privacyMode ? 'Mostrar datos' : 'Ocultar datos personales'}>
            {privacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
            {privacyMode ? 'Mostrar' : 'Ocultar datos'}
          </button>
        </h1>
        <div className="pipeline-job-meta">
          <span><MapPin size={12} /> {job.location}</span>
          <span><DollarSign size={12} /> {job.salary}</span>
          <span><Clock size={12} /> {job.schedule}</span>
        </div>
      </div>

      {privacyMode && (
        <div className="pipeline-privacy-banner">
          <EyeOff size={13} />
          Modo privado activo — datos personales ocultos
        </div>
      )}

      {/* Kanban board */}
      <KanbanBoard
        candidatesByStage={candidatesByStage}
        onCardClick={handleOpenDrawer}
        onSendToInterview={handleSendToInterview}
        onDiscard={handleDiscard}
        filteringIds={filteringIds}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        hasSelection={selectedIds.length > 0}
        privacyMode={privacyMode}
        filterButton={
          <FilterButton job={job} newCandidates={newCandidates} onFilteringChange={setFilteringIds} />
        }
      />

      {/* Comparator bar */}
      <ComparatorBar
        selectedCount={selectedIds.length}
        onCompare={() => setComparatorOpen(true)}
        onClear={() => setSelectedIds([])}
      />

      {/* Comparator modal */}
      <ComparatorModal
        isOpen={comparatorOpen}
        onClose={() => setComparatorOpen(false)}
        candidateIds={selectedIds}
        jobId={jobId}
      />

      {/* CV Drawer */}
      <CvDrawer
        candidate={selectedCandidate}
        job={job}
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        onSendToPreselection={handleSendToPreselection}
        onSendToInterview={handleSendToInterview}
        onDiscard={handleDiscard}
      />

      <JobSettingsDrawer
        jobId={jobId}
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        initialTab="questions"
        readOnly
        readOnlyReason="Esta oferta ya está activa. Aquí puedes revisar exactamente qué preguntas, skills, indicadores, instrucciones y ajustes de Ana está usando esta entrevista, pero no modificarla."
      />

      <style>{`
        .pipeline-page {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          min-height: 0;
        }

        /* Breadcrumb */
        .pipeline-breadcrumb {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
        }
        .breadcrumb-link {
          color: var(--text-3);
          transition: color var(--transition);
        }
        .breadcrumb-link:hover {
          color: var(--blue);
        }
        .breadcrumb-sep {
          color: var(--border-strong);
          font-size: 12px;
        }
        .breadcrumb-current {
          color: var(--text-1);
          font-weight: 500;
        }

        /* Job header */
        .pipeline-job-header { padding: 0; margin-bottom: 4px; }
        .pipeline-job-title { font-size: 20px; font-weight: 700; color: var(--navy); display: flex; align-items: center; gap: 8px; margin: 0 0 6px; }
        .pipeline-settings-btn { font-size: 12px; font-weight: 500; color: var(--text-3); display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; }
        .pipeline-settings-btn:hover { color: var(--text-1); }
        .pipeline-privacy-btn { font-size: 12px; font-weight: 500; color: var(--text-3); display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; }
        .pipeline-privacy-btn:hover { color: var(--text-1); }
        .pipeline-privacy-banner { display: flex; align-items: center; gap: 6px; background: var(--yellow-bg); border: 1px solid var(--yellow); color: var(--yellow); font-size: 12px; font-weight: 500; padding: 6px 14px; border-radius: var(--radius); margin-bottom: 8px; }
        .pipeline-job-meta { display: flex; gap: 16px; font-size: 13px; color: var(--text-3); }
        .pipeline-job-meta span { display: inline-flex; align-items: center; gap: 4px; }
      `}</style>
    </div>
  );
}
