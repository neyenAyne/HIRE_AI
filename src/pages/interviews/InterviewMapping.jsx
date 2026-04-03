import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, ChevronRight, Clock, Download, Globe, Grip, MapPin, Search, Sparkles, Target, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useClaude } from '../../hooks/useClaude';
import { useMediaQuery } from '../../hooks/useMediaQuery';

function formatDateTime(dateString) {
  if (!dateString) return 'Sin fecha';
  return new Date(dateString).toLocaleString('es-ES', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function parseClaudeJson(text) {
  if (!text) return null;
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function statusConfig(status) {
  switch (status) {
    case 'draft_ready':
      return { label: 'Lista para activar', color: 'var(--blue)', bg: 'var(--blue-subtle)' };
    case 'suggested':
      return { label: 'Plantilla sugerida', color: 'var(--blue)', bg: 'var(--blue-subtle)' };
    case 'paused_limit':
      return { label: 'Pausada por límite', color: 'var(--yellow)', bg: 'var(--yellow-bg)' };
    case 'active':
      return { label: 'Activa', color: 'var(--green)', bg: 'var(--green-bg)' };
    default:
      return { label: 'Nueva', color: 'var(--text-2)', bg: 'var(--bg-page)' };
  }
}

function KpiCard({ label, value, tone = 'neutral' }) {
  const colors = {
    neutral: 'var(--text-1)',
    blue: 'var(--blue)',
    green: 'var(--green)',
    amber: 'var(--yellow)',
  };
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 16 }}>
      <div style={{ fontSize: 26, fontWeight: 700, color: colors[tone] }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{label}</div>
    </div>
  );
}

function normalizeText(value = '') {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function detectRoleFamily({ title = '', description = '', requirements = [] }) {
  const haystack = normalizeText([title, description, ...(requirements || [])].join(' '));
  if (/(vigil|seguridad|tip|control de accesos|rondas|hipermercado)/.test(haystack)) return 'security';
  if (/(limpieza|limpiador|hotel|pisos|gobernanta|habitaciones|camarero de pisos)/.test(haystack)) return 'cleaning';
  return 'unknown';
}

function familyLabel(family) {
  if (family === 'security') return 'Vigilancia';
  if (family === 'cleaning') return 'Limpieza hotelera';
  return 'General';
}

function SearchField({ value, onChange, placeholder, label }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 12px',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <Search size={14} color="var(--text-3)" />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={label}
        style={{
          width: '100%',
          border: 'none',
          background: 'transparent',
          outline: 'none',
          fontSize: 13,
          color: 'var(--text-1)',
        }}
      />
    </div>
  );
}

function InstructionBanner({ stacked = false }) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, var(--blue-subtle) 0%, #f8fbff 100%)',
        border: '1px dashed var(--blue-pale)',
        borderRadius: 'var(--radius-lg)',
        padding: 18,
        display: 'grid',
        gridTemplateColumns: stacked ? '1fr' : '1.15fr 0.85fr',
        gap: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', width: 54, height: 54 }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 16,
              background: 'rgba(41, 77, 255, 0.09)',
              color: 'var(--blue)',
              display: 'grid',
              placeItems: 'center',
              animation: 'mappingPulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite',
            }}
          >
            <Grip size={20} />
          </div>
          <div
            style={{
              position: 'absolute',
              right: -6,
              bottom: -4,
              padding: '4px 8px',
              borderRadius: 999,
              background: 'white',
              border: '1px solid rgba(41, 77, 255, 0.18)',
              color: 'var(--blue)',
              fontSize: 10,
              fontWeight: 700,
              animation: 'mappingFloat 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite',
            }}
          >
            Soltar
          </div>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)' }}>Arrastra y suelta para asignar</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
            Lleva una oferta importada a una plantilla base. Si el cruce no parece correcto, te pediremos confirmación antes de abrir la activación.
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: stacked ? 'column' : 'row',
          alignItems: stacked ? 'stretch' : 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: 14,
          borderRadius: 'var(--radius)',
          border: '1px solid rgba(41, 77, 255, 0.14)',
          background: 'rgba(255,255,255,0.65)',
        }}
      >
        {['Importadas', 'Plantillas', 'Activación'].map((label, index) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
            <div
              style={{
                minWidth: 34,
                height: 34,
                borderRadius: 12,
                background: 'white',
                border: '1px solid rgba(41, 77, 255, 0.14)',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--blue)',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {index + 1}
            </div>
            <div style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 700 }}>{label}</div>
            {index < 2 && <ArrowRight size={14} color="var(--blue)" style={{ marginLeft: 'auto' }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function AiButton({ loading, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="btn btn-ghost btn-sm"
      style={{ color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
    >
      <Sparkles size={13} />
      {loading ? 'Generando…' : 'Generar'}
    </button>
  );
}

function ActivationDrawer({
  offer,
  template,
  draft,
  setDraft,
  loadingKey,
  isLoading,
  onGenerate,
  onBudgetSelect,
  validationNotes,
  setValidationNotes,
  onSaveDraft,
  onActivate,
  onClose,
  isActivating,
}) {
  if (!offer) return null;

  const templateLabel = template
    ? template.title
    : 'Sin plantilla';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 410, pointerEvents: 'none' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(14, 23, 38, 0.18)', pointerEvents: 'auto' }} />
      <aside
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          height: '100%',
          width: 'min(520px, 100vw)',
          background: 'var(--bg-card)',
          borderLeft: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'auto',
        }}
      >
        <div style={{ padding: '22px 22px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--navy)' }}>Activación de oferta</div>
            <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>
              Completa los ajustes finales antes de publicar esta oferta en Selekta IA.
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Cerrar activación">
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 22, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 16, background: 'var(--bg-page)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10, alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Oferta importada</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)', marginTop: 4 }}>{offer.externalTitle}</div>
              </div>
              <ArrowRight size={15} color="var(--text-3)" />
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Plantilla base</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-1)', marginTop: 4 }}>{templateLabel}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Título interno</label>
              <input
                value={draft.internalTitle}
                onChange={(e) => setDraft(prev => ({ ...prev, internalTitle: e.target.value }))}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: 13 }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Resumen del puesto</label>
                <AiButton loading={isLoading && loadingKey === 'summary'} onClick={() => onGenerate('summary')} />
              </div>
              <textarea
                rows={3}
                value={draft.summary}
                onChange={(e) => setDraft(prev => ({ ...prev, summary: e.target.value }))}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.5, resize: 'vertical' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Notas para Ana</label>
                <AiButton loading={isLoading && loadingKey === 'anaNotes'} onClick={() => onGenerate('anaNotes')} />
              </div>
              <textarea
                rows={3}
                value={draft.anaNotes}
                onChange={(e) => setDraft(prev => ({ ...prev, anaNotes: e.target.value }))}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.5, resize: 'vertical' }}
              />
            </div>

            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14, background: 'var(--bg-page)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>Límite de entrevistas IA</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[5, 10, 15, 20].map(value => (
                  <button
                    key={value}
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onBudgetSelect(value)}
                    style={{
                      borderColor: offer.interviewBudgetMax === value ? 'var(--blue)' : 'var(--border)',
                      background: offer.interviewBudgetMax === value ? 'var(--blue-subtle)' : 'transparent',
                      color: offer.interviewBudgetMax === value ? 'var(--blue)' : 'var(--text-2)',
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-3)' }}>
                Cuando se alcance este límite, la oferta dejará de enviar nuevas entrevistas hasta ampliarlo o reactivarlo.
              </div>
            </div>

            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>Resumen de activación</div>
              <div style={{ display: 'grid', gap: 6, fontSize: 12, color: 'var(--text-2)' }}>
                <div><strong>Plantilla:</strong> {templateLabel}</div>
                <div><strong>Guía:</strong> Plantilla aplicada</div>
                <div><strong>Límite:</strong> {offer.interviewBudgetMax} entrevistas</div>
                <div><strong>Visible en Ofertas activas:</strong> sí, tras activar</div>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Notas de validación RRHH</label>
              <textarea
                rows={3}
                value={validationNotes}
                onChange={(e) => setValidationNotes(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.5, resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        <div style={{ padding: 22, borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onSaveDraft}>
            Guardar borrador
          </button>
          <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={onActivate} disabled={isActivating}>
            {isActivating ? 'Activando…' : 'Activar oferta'}
          </button>
        </div>
      </aside>
    </div>
  );
}

function MismatchModal({ offer, template, onCancel, onConfirm }) {
  if (!offer || !template) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 420 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(14, 23, 38, 0.24)' }} onClick={onCancel} />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(520px, calc(100vw - 32px))',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: 22, borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div
            style={{
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: 14,
              background: 'var(--yellow-bg)',
              color: 'var(--yellow)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <AlertTriangle size={18} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-1)' }}>Revisión de asignación</div>
            <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4, lineHeight: 1.55 }}>
              Esta oferta parece de <strong>{familyLabel(detectRoleFamily({ title: offer.externalTitle, description: offer.description, requirements: offer.requirements }))}</strong>,
              pero la plantilla seleccionada corresponde a <strong>{familyLabel(detectRoleFamily({ title: template.title, description: template.description }))}</strong>.
            </div>
          </div>
        </div>

        <div style={{ padding: 22, display: 'grid', gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg-page)', fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>
            Si continúas, la oferta heredará las preguntas, los skills y el estilo de Ana de esa plantilla, aunque no parezca el encaje natural.
          </div>
        </div>

        <div style={{ padding: '18px 22px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Revisar asignación
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            Continuar igualmente
          </button>
        </div>
      </div>
    </div>
  );
}

export default function InterviewMapping() {
  const {
    orchestrations,
    getTemplateJobs,
    assignTemplateToOrchestration,
    saveOrchestrationDraft,
    updateOrchestration,
    activateOrchestration,
    addToast,
    importInterviewOffers,
  } = useApp();
  const { call, isLoading } = useClaude();
  const isTablet = useMediaQuery('(max-width: 1180px)');
  const isMobile = useMediaQuery('(max-width: 860px)');

  const templateJobs = useMemo(() => getTemplateJobs(), [getTemplateJobs]);
  const importedOffers = useMemo(
    () => orchestrations.filter(offer => !offer.isVisibleInActiveOffers),
    [orchestrations]
  );
  const [selectedId, setSelectedId] = useState(importedOffers[0]?.id || null);
  const [draggedOfferId, setDraggedOfferId] = useState(null);
  const [dropTemplateId, setDropTemplateId] = useState(null);
  const [offerSearch, setOfferSearch] = useState('');
  const [templateSearch, setTemplateSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState({ internalTitle: '', summary: '', anaNotes: '' });
  const [validationNotes, setValidationNotes] = useState('');
  const [loadingKey, setLoadingKey] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [mismatchState, setMismatchState] = useState(null);
  const [pendingOffer, setPendingOffer] = useState(null);
  const [pendingTemplate, setPendingTemplate] = useState(null);

  useEffect(() => {
    if (!importedOffers.find(offer => offer.id === selectedId)) {
      setSelectedId(importedOffers[0]?.id || null);
    }
  }, [importedOffers, selectedId]);

  const selectedOffer = importedOffers.find(offer => offer.id === selectedId) || null;
  const selectedTemplate = selectedOffer
    ? templateJobs.find(job => job.id === selectedOffer.mappedTemplateJobId)
    : null;
  const filteredOffers = useMemo(() => {
    const query = normalizeText(offerSearch);
    if (!query) return importedOffers;
    return importedOffers.filter(offer =>
      normalizeText(`${offer.externalTitle} ${offer.company} ${offer.location}`).includes(query)
    );
  }, [importedOffers, offerSearch]);
  const filteredTemplates = useMemo(() => {
    const query = normalizeText(templateSearch);
    if (!query) return templateJobs;
    return templateJobs.filter(job =>
      normalizeText(`${job.title} ${job.description}`).includes(query)
    );
  }, [templateJobs, templateSearch]);

  useEffect(() => {
    if (!selectedOffer) {
      setDraft({ internalTitle: '', summary: '', anaNotes: '' });
      setValidationNotes('');
      return;
    }
    setDraft({
      internalTitle: selectedOffer.activationDraft?.internalTitle || selectedOffer.externalTitle,
      summary: selectedOffer.activationDraft?.summary || selectedOffer.description,
      anaNotes: selectedOffer.activationDraft?.anaNotes || '',
    });
    setValidationNotes(selectedOffer.notes || '');
  }, [selectedOffer]);

  const importedCount = importedOffers.length;
  const pendingCount = importedOffers.filter(offer => !offer.mappedTemplateJobId).length;
  const activeCount = orchestrations.filter(offer => offer.isVisibleInActiveOffers && offer.mappingStatus === 'active').length;
  const pausedCount = orchestrations.filter(offer => offer.isVisibleInActiveOffers && offer.mappingStatus === 'paused_limit').length;
  const latestSync = useMemo(() => {
    const allDates = orchestrations.map(offer => offer.lastSyncAt).filter(Boolean).sort().reverse();
    return allDates[0] || null;
  }, [orchestrations]);

  function needsMismatchConfirmation(offerId, templateJobId) {
    const offer = importedOffers.find(item => item.id === offerId);
    const template = templateJobs.find(item => item.id === templateJobId);
    if (!offer || !template) return false;
    const offerFamily = detectRoleFamily({ title: offer.externalTitle, description: offer.description, requirements: offer.requirements });
    const templateFamily = detectRoleFamily({ title: template.title, description: template.description });
    if (offerFamily === 'unknown' || templateFamily === 'unknown') return false;
    return offerFamily !== templateFamily;
  }

  async function generateField(field) {
    if (!selectedOffer) return;
    setLoadingKey(field);
    try {
      const system = field === 'summary'
        ? 'Devuelve solo JSON válido sin markdown con la forma {"summary":"string"}. En español de España, máximo 180 caracteres, orientado a ficha interna de RRHH.'
        : 'Devuelve solo JSON válido sin markdown con la forma {"anaNotes":"string"}. En español de España, máximo 220 caracteres, orientado a notas operativas para Ana.';
      const response = await call({
        system,
        messages: [
          {
            role: 'user',
            content: `Oferta: ${selectedOffer.externalTitle}\nDescripción: ${selectedOffer.description}\nRequisitos: ${selectedOffer.requirements.join(', ')}`,
          },
        ],
        maxTokens: 220,
      });
      const parsed = parseClaudeJson(response);
      if (field === 'summary' && parsed?.summary) {
        setDraft(prev => ({ ...prev, summary: parsed.summary }));
      }
      if (field === 'anaNotes' && parsed?.anaNotes) {
        setDraft(prev => ({ ...prev, anaNotes: parsed.anaNotes }));
      }
    } finally {
      setLoadingKey('');
    }
  }

  function openActivation(offerId, templateJobId) {
    const offer = importedOffers.find(o => o.id === offerId);
    const template = templateJobs.find(t => t.id === templateJobId);
    setPendingOffer(offer);
    setPendingTemplate(template);
  }

  function handleConfirmActivation() {
    if (!pendingOffer || !pendingTemplate) return;
    assignTemplateToOrchestration(pendingOffer.id, pendingTemplate.id);
    setSelectedId(pendingOffer.id);
    setDropTemplateId(pendingTemplate.id);
    setDrawerOpen(true);
    setPendingOffer(null);
    setPendingTemplate(null);
    addToast('✓ Entrevista activada — Ana lista para ' + pendingOffer.externalTitle, 'success');
  }

  function closeActivation() {
    setPendingOffer(null);
    setPendingTemplate(null);
  }

  function handleDrop(templateJobId) {
    if (!draggedOfferId) return;
    if (needsMismatchConfirmation(draggedOfferId, templateJobId)) {
      setMismatchState({ offerId: draggedOfferId, templateJobId });
      setDraggedOfferId(null);
      setDropTemplateId(null);
      return;
    }
    openActivation(draggedOfferId, templateJobId);
    setDraggedOfferId(null);
  }

  function handleFallbackAssign(templateJobId) {
    if (!selectedOffer) {
      addToast('Selecciona primero una oferta importada o arrástrala sobre una plantilla.', 'info');
      return;
    }
    if (needsMismatchConfirmation(selectedOffer.id, templateJobId)) {
      setMismatchState({ offerId: selectedOffer.id, templateJobId });
      return;
    }
    openActivation(selectedOffer.id, templateJobId);
  }

  function handleBudgetSelect(value) {
    if (!selectedOffer) return;
    updateOrchestration(selectedOffer.id, {
      interviewBudgetMax: value,
      mappingStatus: selectedOffer.mappedTemplateJobId && draft.internalTitle.trim()
        ? 'draft_ready'
        : selectedOffer.mappingStatus,
    });
    saveOrchestrationDraft(selectedOffer.id, draft);
  }

  function handleSaveDraft() {
    if (!selectedOffer) return;
    saveOrchestrationDraft(selectedOffer.id, draft);
    updateOrchestration(selectedOffer.id, { notes: validationNotes });
    addToast('Borrador guardado.', 'success');
  }

  function handleActivate() {
    if (!selectedOffer?.mappedTemplateJobId) {
      addToast('Asigna una plantilla base antes de activar la oferta.', 'error');
      return;
    }
    if (!draft.internalTitle.trim()) {
      addToast('El título interno es obligatorio para activar la oferta.', 'error');
      return;
    }
    if (!selectedOffer.interviewBudgetMax) {
      addToast('Selecciona un límite de entrevistas antes de activar la oferta.', 'error');
      return;
    }
    if (isActivating) return;
    setIsActivating(true);
    saveOrchestrationDraft(selectedOffer.id, draft);
    updateOrchestration(selectedOffer.id, { notes: validationNotes });
    activateOrchestration(selectedOffer.id, 'Equipo RRHH');
    setDrawerOpen(false);
    setDropTemplateId(null);
    addToast('Oferta activada. Ya aparece en Ofertas activas.', 'success');
    setTimeout(() => setIsActivating(false), 250);
  }

  return (
    <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <style>{`
        @keyframes mappingPulse {
          0%, 100% { transform: translateY(0); box-shadow: 0 0 0 0 rgba(41,77,255,0.08); }
          50% { transform: translateY(-1px); box-shadow: 0 10px 26px -18px rgba(41,77,255,0.5); }
        }
        @keyframes mappingFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: 'var(--navy)' }}>Mapeo y activación</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--text-3)' }}>
            Arrastra una oferta importada sobre una plantilla base y termina la activación en el panel lateral.
          </p>
        </div>
        <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
          Última sincronización: {latestSync ? formatDateTime(latestSync) : 'Sin datos'}
        </span>
      </div>

      <InstructionBanner stacked={isTablet} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <KpiCard label="Importadas nuevas" value={importedCount} />
        <KpiCard label="Pendientes de asignación" value={pendingCount} tone="blue" />
        <KpiCard label="Activas" value={activeCount} tone="green" />
        <KpiCard label="Pausadas por límite" value={pausedCount} tone="amber" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: 18, alignItems: 'start' }}>
        <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 18, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 620 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>Ofertas importadas</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-3)' }}>Llegadas desde InfoJobs y listas para asignar a una plantilla.</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={importInterviewOffers}>
              <Download size={14} style={{ marginRight: 4 }} />
              Importar ofertas
            </button>
          </div>

          <SearchField
            value={offerSearch}
            onChange={(e) => setOfferSearch(e.target.value)}
            placeholder="Buscar por oferta, empresa o ubicación"
            label="Buscar ofertas importadas"
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredOffers.map(offer => {
              const status = statusConfig(offer.mappingStatus);
              const selected = offer.id === selectedId;
              const family = detectRoleFamily({ title: offer.externalTitle, description: offer.description, requirements: offer.requirements });
              return (
                <button
                  key={offer.id}
                  type="button"
                  draggable
                  onDragStart={() => {
                    setDraggedOfferId(offer.id);
                    setSelectedId(offer.id);
                  }}
                  onDragEnd={() => {
                    setDraggedOfferId(null);
                    setDropTemplateId(null);
                  }}
                  onClick={() => setSelectedId(offer.id)}
                  style={{
                    textAlign: 'left',
                    border: selected ? '1px solid var(--blue)' : '1px solid var(--border)',
                    background: selected ? 'var(--blue-subtle)' : 'var(--bg)',
                    borderRadius: 'var(--radius)',
                    padding: 12,
                    cursor: 'grab',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.35 }}>{offer.externalTitle}</div>
                    <span className="badge" style={{ background: status.bg, color: status.color, border: `1px solid ${status.color}33`, whiteSpace: 'nowrap' }}>
                      {status.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{offer.company}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-3)' }}>
                    <MapPin size={12} />
                    {offer.location}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                      {familyLabel(family)}
                    </span>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                      {offer.source === 'infojobs' ? 'InfoJobs' : offer.source}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--text-3)' }}>
                    <span>Sync {formatDateTime(offer.lastSyncAt)}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Grip size={12} />
                      Arrastrar
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredOffers.length === 0 && (
              <div style={{ padding: 18, borderRadius: 'var(--radius)', border: '1px dashed var(--border-strong)', background: 'var(--bg-page)', fontSize: 13, color: 'var(--text-3)', textAlign: 'center' }}>
                No hay ofertas importadas que coincidan con esta búsqueda.
              </div>
            )}
          </div>
        </section>

        <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 18, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 620 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>Plantillas base</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-3)' }}>
                Suelta una oferta aquí para relacionarla y abrir la activación.
              </p>
            </div>
            <Link to="/entrevistas/plantillas" className="btn btn-ghost btn-sm">
              Gestionar plantillas
            </Link>
          </div>

          <SearchField
            value={templateSearch}
            onChange={(e) => setTemplateSearch(e.target.value)}
            placeholder="Buscar por nombre o tipo de plantilla"
            label="Buscar plantillas base"
          />

          <div style={{ display: 'grid', gap: 14 }}>
            {filteredTemplates.map(job => {
              const usageCount = orchestrations.filter(offer => offer.isVisibleInActiveOffers && offer.mappedTemplateJobId === job.id).length;
              const isDraggingOffer = Boolean(draggedOfferId);
              const isDropTarget = dropTemplateId === job.id;
              const family = detectRoleFamily({ title: job.title, description: job.description });
              return (
                <div
                  key={job.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropTemplateId(job.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDrop(job.id);
                  }}
                  style={{
                    border: dropTemplateId === job.id ? '1px solid var(--blue)' : '1px dashed var(--border)',
                    background: dropTemplateId === job.id ? 'var(--blue-subtle)' : 'var(--bg)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 16,
                    minHeight: 156,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                    transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease',
                    transform: isDropTarget ? 'translateY(-2px)' : 'translateY(0)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>{job.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4, lineHeight: 1.5 }}>{job.description}</div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                      {usageCount} ofertas activas
                    </span>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                      Reutilizable
                    </span>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                      {familyLabel(family)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontSize: 12, color: isDropTarget ? 'var(--blue)' : 'var(--text-3)', fontWeight: isDropTarget ? 600 : 500 }}>
                      {isDropTarget
                        ? 'Suelta aquí para asignar'
                        : isDraggingOffer
                          ? 'Listo para recibir una oferta'
                          : 'Arrastra una oferta o usa la seleccionada'}
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => handleFallbackAssign(job.id)}>
                      Usar oferta seleccionada
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredTemplates.length === 0 && (
              <div style={{ padding: 18, borderRadius: 'var(--radius)', border: '1px dashed var(--border-strong)', background: 'var(--bg-page)', fontSize: 13, color: 'var(--text-3)', textAlign: 'center' }}>
                No hay plantillas que coincidan con esta búsqueda.
              </div>
            )}
          </div>

          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
            Las preguntas, skills, indicadores y la configuración de Ana se editan una sola vez desde Plantillas.
          </div>
        </section>
      </div>

      {drawerOpen && selectedOffer && (
        <ActivationDrawer
          offer={selectedOffer}
          template={selectedTemplate}
          draft={draft}
          setDraft={setDraft}
          loadingKey={loadingKey}
          isLoading={isLoading}
          onGenerate={generateField}
          onBudgetSelect={handleBudgetSelect}
          validationNotes={validationNotes}
          setValidationNotes={setValidationNotes}
          onSaveDraft={handleSaveDraft}
          onActivate={handleActivate}
          isActivating={isActivating}
          onClose={() => {
            setDrawerOpen(false);
            setDropTemplateId(null);
          }}
        />
      )}

      {pendingOffer && pendingTemplate && (
        <div className="activation-modal-backdrop" onClick={closeActivation}>
          <div className="activation-modal" onClick={e => e.stopPropagation()}>
            <div className="activation-modal-header">
              <div>
                <span className="activation-badge-cruce">
                  <CheckCircle2 size={13} />
                  Cruce detectado
                </span>
                <h2>Activar proceso de entrevista</h2>
              </div>
              <button className="btn-icon" onClick={closeActivation}>
                <X size={18} />
              </button>
            </div>

            <div className="activation-modal-body">
              <div className="activation-columns">
                <div className="activation-col">
                  <span className="activation-col-label">OFERTA</span>
                  <div className="activation-col-name">{pendingOffer.externalTitle}</div>
                  <div className="activation-col-meta">
                    {pendingOffer.company || pendingOffer.source} · {pendingOffer.location || pendingOffer.city || 'España'}
                  </div>
                  <div className="activation-col-tags">
                    {(pendingOffer.tags || []).map(t => (
                      <span key={t} className="chip">{t}</span>
                    ))}
                  </div>
                  <div className="activation-col-sync">
                    Sync {formatDateTime(pendingOffer.lastSyncAt)}
                  </div>
                </div>

                <div className="activation-arrow">
                  <ChevronRight size={24} />
                </div>

                <div className="activation-col">
                  <span className="activation-col-label">PLANTILLA</span>
                  <div className="activation-col-name activation-col-name--blue">
                    {pendingTemplate.title}
                  </div>
                  <div className="activation-col-desc">
                    {pendingTemplate.description || 'Plantilla de entrevista configurada'}
                  </div>
                  <div className="activation-col-stats">
                    {pendingTemplate.questionCount || pendingTemplate.questions?.length || 5} preguntas ·{' '}
                    {pendingTemplate.skillCount || pendingTemplate.skills?.length || 5} skills · Español
                  </div>
                  <span className="chip chip--blue">Reutilizable</span>
                </div>
              </div>

              <div className="activation-metrics">
                <div className="activation-metric">
                  <Target size={15} />
                  <span>Límite: {pendingOffer.interviewBudgetMax || 10} entrevistas</span>
                </div>
                <div className="activation-metric">
                  <Clock size={15} />
                  <span>Caducidad enlace: {pendingOffer.linkExpiryDays || 5} días</span>
                </div>
                <div className="activation-metric">
                  <Globe size={15} />
                  <span>Idioma: Español España</span>
                </div>
              </div>

              {pendingOffer.mappingStatus === 'suggested' && (
                <div className="activation-banner-amber">
                  ⚡ Plantilla sugerida por IA — revisa el cruce antes de activar
                </div>
              )}
            </div>

            <div className="activation-modal-footer">
              <div className="activation-footer-hint">
                Podrás pausar o ampliar el límite desde Seguimiento
              </div>
              <div className="activation-footer-buttons">
                <button className="btn btn-ghost" onClick={closeActivation}>
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={handleConfirmActivation}>
                  <Zap size={15} />
                  Activar y lanzar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mismatchState && (
        <MismatchModal
          offer={importedOffers.find(item => item.id === mismatchState.offerId)}
          template={templateJobs.find(item => item.id === mismatchState.templateJobId)}
          onCancel={() => setMismatchState(null)}
          onConfirm={() => {
            openActivation(mismatchState.offerId, mismatchState.templateJobId);
            setMismatchState(null);
          }}
        />
      )}
    </div>
  );
}
