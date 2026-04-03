import { useState, useEffect } from 'react';
import { CheckCircle2, Upload } from 'lucide-react';
import Modal from '../ui/Modal';
import { useApp } from '../../context/AppContext';
import { STAGES } from '../../utils/constants';

const ATS_OPTIONS = [
  { id: 'taleo', label: 'Taleo Oracle' },
  { id: 'sap', label: 'SAP SuccessFactors' },
  { id: 'workday', label: 'Workday' },
];

const STEPS = [
  'Conectando con Taleo API...',
  'Creando expediente del candidato...',
  'Asignando a oferta REQ-2025-0847...',
  'Perfil publicado correctamente',
];

export default function PublishModal({ isOpen, onClose, candidate, job }) {
  const { updateCandidate, moveCandidateStage, addToast } = useApp();

  const [selectedAts, setSelectedAts] = useState('taleo');
  const [publishing, setPublishing] = useState(false);
  const [stepsVisible, setStepsVisible] = useState([]);
  const [success, setSuccess] = useState(false);
  const [reference, setReference] = useState('');

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setPublishing(false);
        setStepsVisible([]);
        setSuccess(false);
        setReference('');
        setSelectedAts('taleo');
      }, 300);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setPublishing(true);
    setStepsVisible([]);

    // Animate steps one by one, 400ms apart
    for (let i = 0; i < STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 400));
      setStepsVisible(prev => [...prev, i]);
    }

    // Generate reference number
    const ref = `TAL-2025-${Math.floor(1000 + Math.random() * 9000)}`;
    setReference(ref);
    setSuccess(true);
  };

  const handleClose = () => {
    if (success && candidate) {
      const atsLabel = ATS_OPTIONS.find(o => o.id === selectedAts)?.label || selectedAts;
      updateCandidate(candidate.id, {
        publishedToATS: true,
        atsReference: reference,
        atsPublishedAt: new Date().toISOString(),
        atsSystem: atsLabel,
        atsRequisitionId: job?.requisitionId || null,
      });
      moveCandidateStage(candidate.id, STAGES.PUBLICADO);
      addToast(`Candidato publicado en ${atsLabel}. Referencia: ${reference}`, 'success');
    }
    onClose();
  };

  const recLabel = candidate?.interviewRecommendation;
  const recMap = {
    hire: 'Aprobado',
    second_interview: 'Revisión adicional',
    discard: 'No continúa',
  };

  const footerContent = !publishing && !success ? (
    <>
      <button className="btn btn-secondary" onClick={handleClose}>
        Cancelar
      </button>
      <button className="btn btn-primary" onClick={handleConfirm}>
        <Upload size={15} />
        Confirmar publicación
      </button>
    </>
  ) : success ? (
    <button className="btn btn-primary" onClick={handleClose}>
      <CheckCircle2 size={15} />
      Cerrar y guardar
    </button>
  ) : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={success ? handleClose : (!publishing ? handleClose : undefined)}
      title="Publicar candidato en Taleo Oracle"
      footer={footerContent}
    >
      <style>{`
        .pm-summary {
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 14px 16px;
          margin-bottom: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .pm-row {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }
        .pm-row-label {
          color: var(--text-3);
        }
        .pm-row-value {
          color: var(--text-1);
          font-weight: 500;
          text-align: right;
        }
        .pm-ats-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-2);
          margin-bottom: 10px;
          display: block;
        }
        .pm-radio-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .pm-radio-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius);
          cursor: pointer;
          transition: all var(--transition);
          font-size: 14px;
          color: var(--text-2);
        }
        .pm-radio-item:hover {
          border-color: var(--blue);
          background: var(--blue-subtle);
        }
        .pm-radio-item.selected {
          border-color: var(--blue);
          background: var(--blue-pale);
          color: var(--navy);
          font-weight: 500;
        }
        .pm-radio-item input[type="radio"] {
          accent-color: var(--blue);
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        /* Steps */
        .pm-steps {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 4px 0;
        }
        .pm-step {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: var(--text-2);
          animation: fadeIn 200ms ease both;
        }
        .pm-step-icon {
          color: var(--green);
          flex-shrink: 0;
        }

        /* Success */
        .pm-success {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
          padding: 12px 0;
        }
        .pm-success-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-1);
        }
        .pm-success-ref {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 15px;
          color: var(--blue);
          background: var(--blue-pale);
          padding: 6px 16px;
          border-radius: var(--radius);
          font-weight: 600;
        }
        .pm-success-sub {
          font-size: 13px;
          color: var(--text-3);
        }
      `}</style>

      {/* Normal state: summary + ATS picker */}
      {!publishing && !success && (
        <>
          <div className="pm-summary">
            <div className="pm-row">
              <span className="pm-row-label">Nombre</span>
              <span className="pm-row-value">{candidate?.name}</span>
            </div>
            <div className="pm-row">
              <span className="pm-row-label">Puesto</span>
              <span className="pm-row-value">{job?.title}</span>
            </div>
            <div className="pm-row">
              <span className="pm-row-label">Empresa</span>
              <span className="pm-row-value">{job?.company}</span>
            </div>
            <div className="pm-row">
              <span className="pm-row-label">Score IA</span>
              <span className="pm-row-value">{candidate?.interviewScore ?? candidate?.aiScore ?? '–'}</span>
            </div>
            {recLabel && (
              <div className="pm-row">
                <span className="pm-row-label">Recomendación</span>
                <span className="pm-row-value">{recMap[recLabel] ?? recLabel}</span>
              </div>
            )}
          </div>

          <span className="pm-ats-label">Sistema ATS de destino</span>
          <div className="pm-radio-list">
            {ATS_OPTIONS.map(opt => (
              <label
                key={opt.id}
                className={`pm-radio-item ${selectedAts === opt.id ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="ats"
                  value={opt.id}
                  checked={selectedAts === opt.id}
                  onChange={() => setSelectedAts(opt.id)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </>
      )}

      {/* Publishing steps */}
      {publishing && !success && (
        <div className="pm-steps">
          {STEPS.map((step, i) => (
            stepsVisible.includes(i) && (
              <div key={i} className="pm-step">
                <CheckCircle2 size={16} className="pm-step-icon" />
                {step}
              </div>
            )
          ))}
        </div>
      )}

      {/* Success state */}
      {success && (
        <div className="pm-success">
          <CheckCircle2 size={48} style={{ color: 'var(--green)' }} />
          <div className="pm-success-title">Candidato publicado en Taleo Oracle</div>
          <div className="pm-success-ref">Referencia: {reference}</div>
          <div className="pm-success-sub">
            El candidato ha sido asignado a la oferta REQ-2025-0847 correctamente.
          </div>
        </div>
      )}
    </Modal>
  );
}
