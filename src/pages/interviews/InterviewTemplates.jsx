import { useEffect, useMemo, useState } from 'react';
import { Plus, Settings, Sparkles, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useClaude } from '../../hooks/useClaude';
import JobSettingsDrawer from '../../components/pipeline/JobSettingsDrawer';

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

function getTemplateSettings(config = {}, job = null) {
  return {
    language: config?.templateSettings?.language || job?.language || 'es-es',
    tone: config?.templateSettings?.tone || 'profesional',
    depth: config?.templateSettings?.depth || 'estandar',
    legalGuardrails: config?.templateSettings?.legalGuardrails ?? true,
    askForClarifications: config?.templateSettings?.askForClarifications ?? true,
    defaultInterviewLimit: config?.templateSettings?.defaultInterviewLimit || 10,
    inviteExpiryDays: config?.templateSettings?.inviteExpiryDays || 5,
  };
}

function languageLabel(value) {
  if (value === 'es-latam') return 'Español (LatAm)';
  if (value === 'en') return 'English';
  return 'Español (España)';
}

function cloneConfig(config, language) {
  const templateSettings = getTemplateSettings(config, { language });
  return {
    templateSettings,
    questions: (config?.questions ?? []).map(question => ({ ...question })),
    skillDimensions: (config?.skillDimensions ?? []).map(dimension => ({ ...dimension })),
    reliabilityDimensions: (config?.reliabilityDimensions ?? []).map(dimension => ({ ...dimension })),
    hrContext: config?.hrContext ?? '',
  };
}

function duplicateTemplatePayload(job, config) {
  const templateSettings = getTemplateSettings(config, job);
  return {
    title: `${job.title} — copia`,
    description: job.description,
    language: templateSettings.language,
    config: {
      templateSettings: { ...templateSettings },
      questions: (config?.questions ?? []).map(question => ({ ...question })),
      skillDimensions: (config?.skillDimensions ?? []).map(dimension => ({ ...dimension })),
      reliabilityDimensions: (config?.reliabilityDimensions ?? []).map(dimension => ({ ...dimension })),
      hrContext: config?.hrContext ?? '',
    },
  };
}

function buildFallbackTemplate(roleName, language) {
  return {
    templateSettings: {
      language,
      tone: 'profesional',
      depth: 'estandar',
      legalGuardrails: true,
      askForClarifications: true,
      defaultInterviewLimit: 10,
      inviteExpiryDays: 5,
    },
    questions: [
      { id: 'q1', text: `Antes de empezar, ¿puedes resumirme tu experiencia más relevante para ${roleName.toLowerCase()}?`, criterion: 'relevant_experience', required: true },
      { id: 'q2', text: '¿Qué tipo de situaciones del puesto manejas con más soltura y cuáles te requieren más atención?', criterion: 'situational_fit', required: false },
      { id: 'q3', text: '¿Tienes alguna restricción importante de horarios, turnos o contexto operativo?', criterion: 'availability', required: false },
    ],
    skillDimensions: [
      { key: 'experienciaBase', label: 'Experiencia base', weight: 35, description: 'Trayectoria relevante para el puesto y contexto operativo.', enabled: true },
      { key: 'ajusteOperativo', label: 'Ajuste operativo', weight: 35, description: 'Encaje con ritmo, entorno y requisitos del puesto.', enabled: true },
      { key: 'disponibilidad', label: 'Disponibilidad', weight: 30, description: 'Disponibilidad real para el horario y las condiciones del puesto.', enabled: true },
    ],
    reliabilityDimensions: [
      { key: 'fiabilidad', label: 'Fiabilidad', weight: 34, description: 'Compromiso con asistencia y horarios.', enabled: true },
      { key: 'criterio', label: 'Criterio profesional', weight: 33, description: 'Capacidad de responder con criterio al contexto del puesto.', enabled: true },
      { key: 'motivacionReal', label: 'Motivación real', weight: 33, description: 'Interés genuino por el puesto y continuidad esperable.', enabled: true },
    ],
    hrContext: `Usar esta plantilla como base inicial para ${roleName.toLowerCase()} y ajustar preguntas, skills e indicadores antes de reutilizarla.`,
  };
}

function Card({ children }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 18 }}>
      {children}
    </div>
  );
}

function NewTemplateModal({ isOpen, onClose, templateOptions, getJobConfig, onCreate }) {
  const { call, isLoading } = useClaude();
  const [form, setForm] = useState({
    title: '',
    description: '',
    basedOnJobId: '',
    language: 'es-es',
  });
  const [generatedConfig, setGeneratedConfig] = useState(null);

  if (!isOpen) return null;

  async function handleGenerate() {
    if (!form.title.trim()) return;
    const response = await call({
      system: `Devuelve solo JSON válido sin markdown con esta forma:
{
  "description": "string",
  "questions": [{"text":"string","criterion":"string","required":true}],
  "skillDimensions": [{"label":"string","description":"string","weight":number}],
  "reliabilityDimensions": [{"label":"string","description":"string","weight":number}],
  "hrContext": "string"
}

Reglas:
- UI en español
- máximo 5 preguntas
- máximo 5 skills
- máximo 5 indicadores
- pesos enteros que sumen aproximadamente 100
- tono profesional de RRHH`,
      messages: [
        {
          role: 'user',
          content: `Nombre de plantilla: ${form.title}\nDescripción breve: ${form.description || 'Sin descripción previa'}\nIdioma: ${form.language}`,
        },
      ],
      maxTokens: 900,
    });

    const parsed = parseClaudeJson(response);
    if (!parsed) return;

    const normalized = {
      templateSettings: {
        language: form.language,
        tone: 'profesional',
        depth: 'estandar',
        legalGuardrails: true,
        askForClarifications: true,
        defaultInterviewLimit: 10,
        inviteExpiryDays: 5,
      },
      description: parsed.description || form.description || `Plantilla base para ${form.title}.`,
      questions: (parsed.questions || []).slice(0, 5).map((question, index) => ({
        id: `q${index + 1}`,
        text: question.text,
        criterion: question.criterion || `criterion_${index + 1}`,
        required: Boolean(question.required),
      })),
      skillDimensions: (parsed.skillDimensions || []).slice(0, 5).map((dimension, index) => ({
        key: `skill${index + 1}`,
        label: dimension.label,
        description: dimension.description,
        weight: Number(dimension.weight) || 20,
        enabled: true,
      })),
      reliabilityDimensions: (parsed.reliabilityDimensions || []).slice(0, 5).map((dimension, index) => ({
        key: `rel${index + 1}`,
        label: dimension.label,
        description: dimension.description,
        weight: Number(dimension.weight) || 20,
        enabled: true,
      })),
      hrContext: parsed.hrContext || '',
    };

    setForm(prev => ({ ...prev, description: normalized.description }));
    setGeneratedConfig(normalized);
  }

  function handleCreate() {
    if (!form.title.trim()) return;
    const baseConfig = form.basedOnJobId ? cloneConfig(getJobConfig(form.basedOnJobId), form.language) : null;
    onCreate({
      title: form.title.trim(),
      description: form.description.trim() || generatedConfig?.description || `Plantilla base para ${form.title.trim()}.`,
      language: form.language,
      config: generatedConfig || baseConfig || buildFallbackTemplate(form.title.trim(), form.language),
    });
    setForm({
      title: '',
      description: '',
      basedOnJobId: '',
      language: 'es-es',
    });
    setGeneratedConfig(null);
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 430 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(14, 23, 38, 0.2)' }} />
      <div style={{ position: 'absolute', top: '50%', left: '50%', width: 'min(680px, calc(100vw - 32px))', transform: 'translate(-50%, -50%)', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: 'var(--navy)' }}>Nueva plantilla</div>
            <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>
              Crea una plantilla completa con criterios y estilo de conversación ya incluidos.
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 22, display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
              Nombre de plantilla
              <input value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13 }} />
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
              Idioma de Ana
              <select value={form.language} onChange={(e) => setForm(prev => ({ ...prev, language: e.target.value }))} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13 }}>
                <option value="es-es">Español (España)</option>
                <option value="es-latam">Español (LatAm)</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>

          <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
            Basada en
            <select value={form.basedOnJobId} onChange={(e) => setForm(prev => ({ ...prev, basedOnJobId: e.target.value }))} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13 }}>
              <option value="">Crear desde cero</option>
              {templateOptions.map(template => (
                <option key={template.id} value={template.id}>{template.title}</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
            Resumen
            <textarea rows={3} value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, lineHeight: 1.5, resize: 'vertical' }} />
          </label>

          <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14, background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-1)' }}>Autocompletar con IA</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
                Genera preguntas, skills, indicadores y contexto inicial para la plantilla.
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleGenerate} disabled={!form.title.trim() || isLoading}>
              <Sparkles size={14} style={{ marginRight: 4 }} />
              {isLoading ? 'Generando…' : 'Autocompletar'}
            </button>
          </div>
        </div>

        <div style={{ padding: '18px 22px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn btn-primary" onClick={handleCreate}>Crear plantilla</button>
        </div>
      </div>
    </div>
  );
}

export default function InterviewTemplates() {
  const {
    getTemplateJobs,
    getJobConfig,
    createInterviewTemplate,
    deleteInterviewTemplate,
    orchestrations,
    addToast,
  } = useApp();
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [newTemplateOpen, setNewTemplateOpen] = useState(false);

  const templateJobs = useMemo(() => getTemplateJobs(), [getTemplateJobs]);
  const usageCount = useMemo(() => {
    return templateJobs.reduce((acc, job) => {
      acc[job.id] = orchestrations.filter(orch => orch.mappedTemplateJobId === job.id && orch.isVisibleInActiveOffers).length;
      return acc;
    }, {});
  }, [templateJobs, orchestrations]);

  useEffect(() => {
    if (!templateJobs.length) {
      setSelectedTemplateId(null);
      return;
    }
    if (!selectedTemplateId || !templateJobs.some(job => job.id === selectedTemplateId)) {
      setSelectedTemplateId(templateJobs[0].id);
    }
  }, [templateJobs, selectedTemplateId]);

  const selectedTemplate = templateJobs.find(job => job.id === selectedTemplateId) || null;
  const selectedConfig = selectedTemplate ? getJobConfig(selectedTemplate.id) : null;
  const effectiveSettings = getTemplateSettings(selectedConfig, selectedTemplate);

  function handleCreateTemplate(payload) {
    const newTemplateId = createInterviewTemplate({
      title: payload.title,
      company: 'Grupo EULEN — Plantilla interna',
      location: 'Plantilla reutilizable',
      description: payload.description,
      language: payload.language,
      config: payload.config,
    });
    setNewTemplateOpen(false);
    setSelectedTemplateId(newTemplateId);
    setEditingTemplateId(newTemplateId);
    addToast('Plantilla creada. Ya puedes terminar de ajustarla.', 'success');
  }

  function handleDuplicateTemplate(job) {
    const config = getJobConfig(job.id);
    const payload = duplicateTemplatePayload(job, config);
    const duplicatedId = createInterviewTemplate({
      title: payload.title,
      company: 'Grupo EULEN — Plantilla interna',
      location: 'Plantilla reutilizable',
      description: payload.description,
      language: payload.language,
      config: payload.config,
    });
    setSelectedTemplateId(duplicatedId);
    setEditingTemplateId(duplicatedId);
    addToast('Plantilla duplicada. Ya puedes editar la nueva versión.', 'success');
  }

  function handleDeleteTemplate(jobId) {
    const confirmed = window.confirm('¿Quieres eliminar esta plantilla? Se perderá su configuración reutilizable si no está en uso.');
    if (!confirmed) return;
    const result = deleteInterviewTemplate(jobId);
    if (!result.ok) {
      addToast('No puedes borrar una plantilla que ya está usada por una oferta activa.', 'error');
      return;
    }
    addToast('Plantilla eliminada.', 'success');
    setSelectedTemplateId(null);
    setEditingTemplateId(null);
  }

  return (
    <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: 'var(--navy)' }}>Plantillas</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--text-3)' }}>
            Cada plantilla incluye preguntas, criterios y también cómo habla Ana para ese tipo de propuesta.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setNewTemplateOpen(true)}>
          <Plus size={15} style={{ marginRight: 4 }} />
          Nueva plantilla
        </button>
      </div>

      <section style={{ display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 16, alignItems: 'start' }}>
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>Plantillas base</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-3)' }}>
                La plantilla ya incluye la forma de entrevistar, el idioma y el límite recomendado por defecto.
              </p>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {templateJobs.map(job => {
                const config = getJobConfig(job.id);
                const templateSettings = getTemplateSettings(config, job);
                const questions = config?.questions?.length ?? 0;
                const skills = config?.skillDimensions?.filter(dim => dim.enabled !== false).length ?? 0;
                const indicators = config?.reliabilityDimensions?.filter(dim => dim.enabled !== false).length ?? 0;
                const selected = job.id === selectedTemplateId;
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(job.id)}
                    style={{
                      border: selected ? '1px solid var(--blue)' : '1px solid var(--border)',
                      borderRadius: 'var(--radius-lg)',
                      padding: 16,
                      background: selected ? 'var(--blue-subtle)' : 'var(--bg-page)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>{job.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{job.description}</div>
                      </div>
                      <span className="badge" style={{ background: 'var(--bg-card)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                        {languageLabel(templateSettings.language)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="badge" style={{ background: 'var(--bg-card)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>{questions} preguntas</span>
                      <span className="badge" style={{ background: 'var(--bg-card)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>{skills} skills</span>
                      <span className="badge" style={{ background: 'var(--bg-card)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>{indicators} indicadores</span>
                      <span className="badge" style={{ background: 'var(--bg-card)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>{usageCount[job.id] || 0} ofertas activas</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--text-3)' }}>
                      <span>{templateSettings.tone === 'formal' ? 'Tono formal' : templateSettings.tone === 'directo' ? 'Tono directo' : 'Profesional y cercano'}</span>
                      <span>Límite recomendado: {templateSettings.defaultInterviewLimit}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <div style={{ display: 'grid', gap: 16 }}>
          <Card>
            {selectedTemplate ? (
              <>
                <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>Resumen de la plantilla</h2>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-3)' }}>
                      Usa el panel único de configuración de plantillas para editar preguntas, skills, indicadores, instrucciones y la tab de Ana.
                    </p>
                  </div>
                  <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                    {selectedTemplate.title}
                  </span>
                </div>

                <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>{languageLabel(effectiveSettings.language)}</span>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>{effectiveSettings.tone === 'formal' ? 'Tono formal' : effectiveSettings.tone === 'directo' ? 'Tono directo' : 'Profesional y cercano'}</span>
                    <span className="badge" style={{ background: 'var(--bg-page)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>Profundidad {effectiveSettings.depth}</span>
                  </div>

                    <div style={{ display: 'grid', gap: 8, fontSize: 13, color: 'var(--text-2)' }}>
                      <div><strong>Límite por defecto:</strong> {effectiveSettings.defaultInterviewLimit} entrevistas</div>
                      <div><strong>Caducidad de invitación:</strong> {effectiveSettings.inviteExpiryDays} días</div>
                      <div><strong>Refuerzo legal:</strong> {effectiveSettings.legalGuardrails ? 'Activo' : 'Desactivado'}</div>
                      <div><strong>Aclaraciones por requisitos clave:</strong> {effectiveSettings.askForClarifications ? 'Activas' : 'Desactivadas'}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
                  <button type="button" className="btn btn-primary" onClick={() => setEditingTemplateId(selectedTemplate.id)}>
                    <Settings size={14} style={{ marginRight: 4 }} />
                    Editar plantilla
                  </button>
                  {(usageCount[selectedTemplate.id] || 0) === 0 ? (
                    <button type="button" className="btn btn-ghost" onClick={() => handleDeleteTemplate(selectedTemplate.id)} style={{ color: 'var(--red)' }}>
                      <Trash2 size={14} style={{ marginRight: 4 }} />
                      Borrar plantilla
                    </button>
                  ) : (
                    <div style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.5, width: '100%' }}>
                      Esta plantilla ya está en uso por {usageCount[selectedTemplate.id]} oferta{usageCount[selectedTemplate.id] === 1 ? '' : 's'} activa{usageCount[selectedTemplate.id] === 1 ? '' : 's'}. Puedes seguir editándola para futuras asignaciones, pero no puedes borrarla mientras siga referenciada.
                    </div>
                  )}
                  <button type="button" className="btn btn-ghost" onClick={() => handleDuplicateTemplate(selectedTemplate)}>
                    <Plus size={14} style={{ marginRight: 4 }} />
                    Duplicar plantilla
                  </button>
                </div>

                <div style={{ marginTop: 14, fontSize: 12, color: 'var(--text-3)', lineHeight: 1.5 }}>
                  Las ofertas activas conservan su propia copia de configuración. Si editas esta plantilla ahora, afectará solo a futuras asignaciones y no cambiará entrevistas ya lanzadas.
                </div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--text-3)' }}>
                Selecciona una plantilla para revisar su configuración.
              </div>
            )}
          </Card>
        </div>
      </section>

      <JobSettingsDrawer
        jobId={editingTemplateId}
        isOpen={Boolean(editingTemplateId)}
        initialTab="questions"
        onClose={() => setEditingTemplateId(null)}
      />
      <NewTemplateModal
        isOpen={newTemplateOpen}
        onClose={() => setNewTemplateOpen(false)}
        templateOptions={templateJobs}
        getJobConfig={getJobConfig}
        onCreate={handleCreateTemplate}
      />
    </div>
  );
}
