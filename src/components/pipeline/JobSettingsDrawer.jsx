import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Settings, GripVertical, Pencil, Trash2, Sparkles, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useClaude } from '../../hooks/useClaude';

// ─── Saved indicator hook ────────────────────────────────────────────────────

function useSavedIndicator() {
  const [savedVisible, setSavedVisible] = useState(false);
  const timerRef = useRef(null);

  const showSaved = useCallback(() => {
    setSavedVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSavedVisible(false), 2000);
  }, []);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return [savedVisible, showSaved];
}

// ─── Toggle switch ────────────────────────────────────────────────────────────

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        flexShrink: 0,
        width: 36,
        height: 20,
        borderRadius: 10,
        border: 'none',
        background: checked ? 'var(--green, #22c55e)' : 'var(--border-strong, #cbd5e1)',
        cursor: 'pointer',
        padding: 0,
        position: 'relative',
        transition: 'background 200ms',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          left: checked ? 18 : 2,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 200ms',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  );
}

function toDimensionKey(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((part, index) => index === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('');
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

async function generateDimensionDraft({ title, mode, callClaude }) {
  const system = `Devuelve solo JSON válido sin markdown con esta forma:
{
  "label": "string",
  "description": "string"
}

Reglas:
- UI en español
- "label" debe ser corto y profesional
- "description" debe explicar con claridad qué hay que ${mode === 'skill' ? 'asegurar o comprobar en CV/preselección' : 'preguntar o detectar en entrevista'}
- máximo 180 caracteres en description
- no devuelvas texto extra`;

  const response = await callClaude({
    system,
    messages: [
      {
        role: 'user',
        content: `Título: ${title}`,
      }
    ],
    maxTokens: 180,
  });

  return parseClaudeJson(response);
}

// ─── Dimension row (shared by Skills and Reliability tabs) ───────────────────

function DimensionRow({ dim, descriptionLead, onChange, onEdit, onDelete }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '10px 0',
        borderBottom: '1px solid var(--border)',
        opacity: dim.enabled ? 1 : 0.4,
      }}
    >
      <Toggle checked={dim.enabled} onChange={(v) => onChange({ ...dim, enabled: v })} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            fontWeight: 500,
            fontSize: 14,
            color: 'var(--text-1)',
            textDecoration: dim.enabled ? 'none' : 'line-through',
            display: 'block',
          }}
        >
          {dim.label}
        </span>
        <span style={{ fontSize: 12, color: 'var(--text-3)', display: 'block', marginTop: 2 }}>
          <strong style={{ fontWeight: 600 }}>{descriptionLead}</strong> {dim.description}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <input
          type="number"
          min={1}
          max={100}
          value={dim.weight}
          onChange={(e) => {
            const v = Math.min(100, Math.max(1, Number(e.target.value) || 1));
            onChange({ ...dim, weight: v });
          }}
          style={{
            width: 60,
            textAlign: 'right',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '2px 6px',
            fontSize: 13,
            background: 'var(--bg)',
            color: 'var(--text-1)',
          }}
        />
        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>%</span>
        <button
          type="button"
          onClick={onEdit}
          title="Editar"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-3)',
            padding: '2px 4px',
            borderRadius: 'var(--radius)',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <Pencil size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          title="Eliminar"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-3)',
            padding: '2px 4px',
            borderRadius: 'var(--radius)',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function AddDimensionForm({ label, mode, initialValue, onSave, onCancel }) {
  const { call, isLoading } = useClaude();
  const [name, setName] = useState(initialValue?.label || '');
  const [description, setDescription] = useState(initialValue?.description || '');
  const [weight, setWeight] = useState(initialValue?.weight || 15);
  const guidanceLabel = mode === 'skill'
    ? 'Qué asegurar o comprobar'
    : 'Qué preguntar o detectar';

  useEffect(() => {
    setName(initialValue?.label || '');
    setDescription(initialValue?.description || '');
    setWeight(initialValue?.weight || 15);
  }, [initialValue]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      key: initialValue?.key || toDimensionKey(name) || `custom${Date.now()}`,
      label: name.trim(),
      description: description.trim() || (
        mode === 'skill'
          ? 'Indica qué hay que asegurar o comprobar en el CV o en la preselección.'
          : 'Indica qué hay que preguntar o detectar durante la entrevista.'
      ),
      weight: Math.min(100, Math.max(1, Number(weight) || 1)),
      enabled: true,
    });
  };

  const handleGenerate = async () => {
    if (!name.trim()) return;
    const generated = await generateDimensionDraft({
      title: name.trim(),
      mode,
      callClaude: call,
    });
    if (!generated) return;
    if (generated.label) setName(generated.label);
    if (generated.description) setDescription(generated.description);
  };

  return (
    <div
      style={{
        border: '1px solid var(--blue)',
        borderRadius: 'var(--radius)',
        padding: 12,
        marginTop: 10,
        background: 'var(--bg)',
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 10 }}>
        {label}
      </div>
      <input
        type="text"
        placeholder="Nombre"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{
          width: '100%',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '7px 9px',
          fontSize: 13,
          background: 'var(--bg-page)',
          color: 'var(--text-1)',
          marginBottom: 8,
          boxSizing: 'border-box',
          outline: 'none',
        }}
      />
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>
        {guidanceLabel}
      </div>
      <textarea
        placeholder={mode === 'skill'
          ? 'Describe qué hay que asegurar o comprobar en CV/preselección'
          : 'Describe qué hay que preguntar o detectar en entrevista'}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        style={{
          width: '100%',
          minHeight: 72,
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '7px 9px',
          fontSize: 13,
          resize: 'vertical',
          background: 'var(--bg-page)',
          color: 'var(--text-1)',
          marginBottom: 8,
          boxSizing: 'border-box',
          outline: 'none',
          fontFamily: 'inherit',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Peso</span>
        <input
          type="number"
          min={1}
          max={100}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          style={{
            width: 70,
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '5px 8px',
            fontSize: 13,
            background: 'var(--bg-page)',
            color: 'var(--text-1)',
          }}
        />
        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>%</span>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!name.trim() || isLoading}
          style={{
            background: 'var(--blue-subtle)',
            color: 'var(--blue)',
            border: '1px solid var(--blue)',
            borderRadius: 'var(--radius)',
            padding: '6px 14px',
            fontSize: 13,
            cursor: !name.trim() || isLoading ? 'not-allowed' : 'pointer',
            fontWeight: 500,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            opacity: !name.trim() || isLoading ? 0.55 : 1,
          }}
        >
          <Sparkles size={13} />
          {isLoading ? 'Generando...' : 'Generar con IA'}
        </button>
        <button
          type="button"
          onClick={handleSave}
          style={{
            background: 'var(--blue)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--radius)',
            padding: '6px 14px',
            fontSize: 13,
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          style={{
            background: 'none',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '6px 14px',
            fontSize: 13,
            cursor: 'pointer',
            color: 'var(--text-2)',
          }}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

// ─── Tab metadata ────────────────────────────────────────────────────────────

const TAB_DESCRIPTIONS = {
  preguntas: 'Preguntas que Ana hará durante la entrevista de voz, en el orden indicado.',
  skills: 'Criterios objetivos que el primer filtro de IA evalúa en el currículum. Deben dejar claro qué hay que asegurar o comprobar sin necesidad de entrevista.',
  confiabilidad: 'Dimensiones inferidas de la entrevista. Deben dejar claro qué hay que preguntar o detectar.',
  ana: 'Define cómo habla Ana para esta plantilla: idioma, tono, profundidad, guardrails y límites por defecto.',
  instrucciones: 'Contexto libre para orientar a Ana sobre qué insistir, qué validar o qué evitar durante la entrevista.',
};

const CRITERION_LABELS = {
  tip_verification: 'Verificación TIP',
  relevant_experience: 'Experiencia',
  schedule_availability: 'Disponibilidad',
  situational_judgment: 'Criterio situacional',
  candidate_interest: 'Cierre',
  physical_requirements: 'Requisitos físicos',
  closing: 'Cierre',
  hotel_experience: 'Exp. hotelera',
  work_pace: 'Ritmo trabajo',
  weekend_availability: 'Disponibilidad finde',
  quality_standards: 'Estándares calidad',
};

// ─── Tab 1: Preguntas ─────────────────────────────────────────────────────────

function QuestionsTab({ jobId, config, showSaved, readOnly = false }) {
  const { updateJobConfig } = useApp();
  const [questions, setQuestions] = useState(config.questions || []);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const confirmTimerRef = useRef(null);
  const [addingNew, setAddingNew] = useState(false);
  const [newText, setNewText] = useState('');
  const [newCriterion, setNewCriterion] = useState('');
  const [newRequired, setNewRequired] = useState(false);

  // Drag state
  const dragIndexRef = useRef(null);
  const dragOverIndexRef = useRef(null);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [dropLineIndex, setDropLineIndex] = useState(null);
  const cardRefs = useRef([]);

  const persist = useCallback((updated) => {
    setQuestions(updated);
    updateJobConfig(jobId, { questions: updated });
    showSaved();
  }, [jobId, updateJobConfig, showSaved]);

  // ── Edit ──
  const startEdit = (q) => {
    setEditingId(q.id);
    setEditDraft(q.text);
  };

  const commitEdit = useCallback(() => {
    if (!editingId) return;
    const updated = questions.map((q) =>
      q.id === editingId ? { ...q, text: editDraft.trim() || q.text } : q
    );
    setEditingId(null);
    persist(updated);
  }, [editingId, editDraft, questions, persist]);

  // ── Delete ──
  const requestDelete = (id) => {
    setConfirmDeleteId(id);
    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    confirmTimerRef.current = setTimeout(() => setConfirmDeleteId(null), 3000);
  };

  const confirmDelete = (id) => {
    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    setConfirmDeleteId(null);
    persist(questions.filter((q) => q.id !== id));
  };

  const cancelDelete = () => {
    if (confirmTimerRef.current) clearTimeout(confirmTimerRef.current);
    setConfirmDeleteId(null);
  };

  // ── Add new question ──
  const handleAddSave = () => {
    if (!newText.trim()) return;
    const newQ = {
      id: 'q' + Date.now(),
      text: newText.trim(),
      criterion: newCriterion.trim() || 'custom',
      required: newRequired,
    };
    const updated = [...questions, newQ];
    persist(updated);
    setNewText('');
    setNewCriterion('');
    setNewRequired(false);
    setAddingNew(false);
  };

  // ── Drag and drop ──
  const handleDragMouseDown = (e, index) => {
    // Only drag handle triggers drag
    e.preventDefault();
    dragIndexRef.current = index;
    setDraggingIndex(index);

    const onMouseMove = (me) => {
      // Find which card the mouse is over by checking Y positions
      let newOver = null;
      cardRefs.current.forEach((ref, i) => {
        if (!ref) return;
        const rect = ref.getBoundingClientRect();
        if (me.clientY >= rect.top && me.clientY <= rect.bottom) {
          newOver = i;
        }
      });
      if (newOver === null) {
        // Below all cards
        if (me.clientY > (cardRefs.current[cardRefs.current.length - 1]?.getBoundingClientRect().bottom ?? 0)) {
          newOver = questions.length - 1;
        }
      }
      dragOverIndexRef.current = newOver;
      setDropLineIndex(newOver);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);

      const from = dragIndexRef.current;
      const to = dragOverIndexRef.current;

      setDraggingIndex(null);
      setDropLineIndex(null);
      dragIndexRef.current = null;
      dragOverIndexRef.current = null;

      if (from === null || to === null || from === to) return;
      // Don't allow moving the first (required) question
      if (from === 0) return;

      const reordered = [...questions];
      const [item] = reordered.splice(from, 1);
      // Don't allow dropping before the required first question
      const insertAt = Math.max(1, to);
      reordered.splice(insertAt, 0, item);
      persist(reordered);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 16, lineHeight: 1.5 }}>
        Ana hará estas preguntas en el orden indicado. La primera pregunta siempre es la de apertura y no puede eliminarse.
      </p>

      {questions.map((q, index) => (
        <div
          key={q.id}
          ref={(el) => (cardRefs.current[index] = el)}
          style={{
            background: 'var(--bg)',
            border: `1px solid ${dropLineIndex === index && draggingIndex !== null && draggingIndex !== index ? 'var(--blue)' : 'var(--border)'}`,
            borderRadius: 'var(--radius)',
            padding: 12,
            marginBottom: 8,
            opacity: draggingIndex === index ? 0.5 : 1,
            position: 'relative',
            zIndex: draggingIndex === index ? 10 : 1,
            outline: dropLineIndex === index && draggingIndex !== null && draggingIndex !== index
              ? '2px solid var(--blue)'
              : 'none',
            outlineOffset: -1,
          }}
        >
          {/* Top row */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            {/* Drag handle */}
            <span
              onMouseDown={readOnly || index === 0 ? undefined : (e) => handleDragMouseDown(e, index)}
              style={{
                color: 'var(--text-3)',
                cursor: readOnly || index === 0 ? 'default' : 'grab',
                flexShrink: 0,
                paddingTop: 2,
                opacity: index === 0 ? 0.3 : 1,
              }}
            >
              <GripVertical size={14} />
            </span>

            {/* Number badge */}
            <span
              style={{
                flexShrink: 0,
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: 'var(--bg-page)',
                border: '1px solid var(--border)',
                fontSize: 11,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-2)',
              }}
            >
              {index + 1}
            </span>

            {/* Text or textarea */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {editingId === q.id ? (
                <textarea
                  autoFocus
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commitEdit(); }
                    if (e.key === 'Escape') { setEditingId(null); }
                  }}
                  style={{
                    width: '100%',
                    minHeight: 72,
                    border: '1px solid var(--blue)',
                    borderRadius: 'var(--radius)',
                    padding: '4px 8px',
                    fontSize: 13,
                    resize: 'vertical',
                    background: 'var(--bg)',
                    color: 'var(--text-1)',
                    fontFamily: 'inherit',
                    outline: 'none',
                  }}
                />
              ) : (
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    color: 'var(--text-1)',
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {q.text}
                </p>
              )}
            </div>
          </div>

          {/* Below row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 8,
              paddingLeft: 42,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{CRITERION_LABELS[q.criterion] || q.criterion}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 4 }}>
                <span style={{ fontSize: 11, color: q.required ? 'var(--blue)' : 'var(--text-3)', fontWeight: 500 }}>
                  Obligatoria
                </span>
                <Toggle checked={q.required} onChange={(required) => persist(
                  questions.map((item) => item.id === q.id ? { ...item, required } : item)
                )} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {/* Edit button */}
              {editingId !== q.id && (
                <button
                  type="button"
                  onClick={() => startEdit(q)}
                  title="Editar"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-3)',
                    padding: '2px 4px',
                    borderRadius: 'var(--radius)',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <Pencil size={13} />
                </button>
              )}

              {/* Delete */}
              {!q.required && confirmDeleteId !== q.id && (
                <button
                  type="button"
                  onClick={() => requestDelete(q.id)}
                  title="Eliminar"
                  className="delete-btn"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-3)',
                    padding: '2px 4px',
                    borderRadius: 'var(--radius)',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <Trash2 size={13} />
                </button>
              )}

              {/* Inline confirm delete */}
              {confirmDeleteId === q.id && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-2)' }}>¿Eliminar?</span>
                  <button
                    type="button"
                    onClick={() => confirmDelete(q.id)}
                    style={{
                      background: 'var(--red, #ef4444)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 4,
                      padding: '1px 8px',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                  >
                    Sí
                  </button>
                  <button
                    type="button"
                    onClick={cancelDelete}
                    style={{
                      background: 'var(--bg-page)',
                      color: 'var(--text-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 4,
                      padding: '1px 8px',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                  >
                    No
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Add question */}
      {addingNew ? (
        <div
          style={{
            border: '1px solid var(--blue)',
            borderRadius: 'var(--radius)',
            padding: 12,
            marginTop: 8,
            background: 'var(--bg)',
          }}
        >
          <textarea
            autoFocus
            placeholder="Escribe la pregunta..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            style={{
              width: '100%',
              minHeight: 72,
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '6px 8px',
              fontSize: 13,
              resize: 'vertical',
              background: 'var(--bg-page)',
              color: 'var(--text-1)',
              fontFamily: 'inherit',
              marginBottom: 8,
              boxSizing: 'border-box',
              outline: 'none',
            }}
          />
          <input
            type="text"
            placeholder="Criterio (p.ej. schedule_availability)"
            value={newCriterion}
            onChange={(e) => setNewCriterion(e.target.value)}
            style={{
              width: '100%',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '5px 8px',
              fontSize: 12,
              background: 'var(--bg-page)',
              color: 'var(--text-1)',
              marginBottom: 10,
              boxSizing: 'border-box',
              outline: 'none',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 500 }}>Obligatoria</span>
            <Toggle checked={newRequired} onChange={setNewRequired} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={handleAddSave}
              style={{
                background: 'var(--blue)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius)',
                padding: '5px 14px',
                fontSize: 13,
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => { setAddingNew(false); setNewText(''); setNewCriterion(''); setNewRequired(false); }}
              style={{
                background: 'none',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '5px 14px',
                fontSize: 13,
                cursor: 'pointer',
                color: 'var(--text-2)',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAddingNew(true)}
          style={{
            marginTop: 8,
            background: 'none',
            border: '1px dashed var(--border-strong)',
            borderRadius: 'var(--radius)',
            padding: '8px 16px',
            fontSize: 13,
            cursor: 'pointer',
            color: 'var(--text-3)',
            width: '100%',
            textAlign: 'center',
          }}
        >
          + Añadir pregunta
        </button>
      )}
    </div>
  );
}

// ─── Tab 2: Skills ────────────────────────────────────────────────────────────

function SkillsTab({ jobId, config, showSaved }) {
  const { updateJobConfig } = useApp();
  const [dims, setDims] = useState(config.skillDimensions || []);
  const [editorState, setEditorState] = useState({ mode: null, index: null });

  const persist = useCallback((newDims) => {
    setDims(newDims);
    updateJobConfig(jobId, { skillDimensions: newDims });
    showSaved();
  }, [jobId, updateJobConfig, showSaved]);

  const handleChange = useCallback((index, updated) => {
    const newDims = dims.map((d, i) => (i === index ? updated : d));
    persist(newDims);
  }, [dims, persist]);

  const handleDelete = useCallback((index) => {
    persist(dims.filter((_, i) => i !== index));
  }, [dims, persist]);

  const handleAdd = useCallback((newDim) => {
    if (editorState.mode === 'edit' && editorState.index !== null) {
      const current = dims[editorState.index];
      const nextKey = dims.some((d, i) => i !== editorState.index && d.key === newDim.key)
        ? `${newDim.key}${Date.now()}`
        : newDim.key;
      const updated = dims.map((dim, index) => index === editorState.index ? { ...current, ...newDim, key: nextKey, enabled: current.enabled } : dim);
      persist(updated);
    } else {
      const uniqueKey = dims.some(d => d.key === newDim.key)
        ? `${newDim.key}${Date.now()}`
        : newDim.key;
      persist([...dims, { ...newDim, key: uniqueKey }]);
    }
    setEditorState({ mode: null, index: null });
  }, [dims, persist, editorState]);

  const totalWeight = dims.reduce((sum, d) => sum + (d.enabled ? d.weight : 0), 0);

  return (
    <div>
      {dims.map((dim, index) => (
        <DimensionRow
          key={dim.key}
          dim={dim}
          descriptionLead="Qué asegurar:"
          onChange={(updated) => handleChange(index, updated)}
          onEdit={() => setEditorState({ mode: 'edit', index })}
          onDelete={() => handleDelete(index)}
        />
      ))}

      {editorState.mode ? (
        <AddDimensionForm
          label={editorState.mode === 'edit' ? 'Editar skill' : 'Nueva skill'}
          mode="skill"
          initialValue={editorState.mode === 'edit' && editorState.index !== null ? dims[editorState.index] : null}
          onSave={handleAdd}
          onCancel={() => setEditorState({ mode: null, index: null })}
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditorState({ mode: 'add', index: null })}
          style={{
            marginTop: 10,
            background: 'none',
            border: '1px dashed var(--border-strong)',
            borderRadius: 'var(--radius)',
            padding: '8px 16px',
            fontSize: 13,
            cursor: 'pointer',
            color: 'var(--text-3)',
            width: '100%',
            textAlign: 'center',
          }}
        >
          + Añadir skill
        </button>
      )}

      <div
        className="drawer-weight-total"
        style={{ color: totalWeight === 100 ? 'var(--green)' : 'var(--red)' }}
      >
        Peso total activo: {totalWeight}%
      </div>
    </div>
  );
}

// ─── Tab 3: Indicadores de idoneidad ────────────────────────────────────────────

function ReliabilityTab({ jobId, config, showSaved }) {
  const { updateJobConfig } = useApp();
  const [dims, setDims] = useState(config.reliabilityDimensions || []);
  const [editorState, setEditorState] = useState({ mode: null, index: null });

  const persist = useCallback((newDims) => {
    setDims(newDims);
    updateJobConfig(jobId, { reliabilityDimensions: newDims });
    showSaved();
  }, [jobId, updateJobConfig, showSaved]);

  const handleChange = useCallback((index, updated) => {
    const newDims = dims.map((d, i) => (i === index ? updated : d));
    persist(newDims);
  }, [dims, persist]);

  const handleDelete = useCallback((index) => {
    persist(dims.filter((_, i) => i !== index));
  }, [dims, persist]);

  const handleAdd = useCallback((newDim) => {
    if (editorState.mode === 'edit' && editorState.index !== null) {
      const current = dims[editorState.index];
      const nextKey = dims.some((d, i) => i !== editorState.index && d.key === newDim.key)
        ? `${newDim.key}${Date.now()}`
        : newDim.key;
      const updated = dims.map((dim, index) => index === editorState.index ? { ...current, ...newDim, key: nextKey, enabled: current.enabled } : dim);
      persist(updated);
    } else {
      const uniqueKey = dims.some(d => d.key === newDim.key)
        ? `${newDim.key}${Date.now()}`
        : newDim.key;
      persist([...dims, { ...newDim, key: uniqueKey }]);
    }
    setEditorState({ mode: null, index: null });
  }, [dims, persist, editorState]);

  const totalWeight = dims.reduce((sum, d) => sum + (d.enabled ? d.weight : 0), 0);

  return (
    <div>
      {dims.map((dim, index) => (
        <DimensionRow
          key={dim.key}
          dim={dim}
          descriptionLead="Qué preguntar o detectar:"
          onChange={(updated) => handleChange(index, updated)}
          onEdit={() => setEditorState({ mode: 'edit', index })}
          onDelete={() => handleDelete(index)}
        />
      ))}

      {editorState.mode ? (
        <AddDimensionForm
          label={editorState.mode === 'edit' ? 'Editar indicador de ajuste' : 'Nuevo indicador de ajuste'}
          mode="reliability"
          initialValue={editorState.mode === 'edit' && editorState.index !== null ? dims[editorState.index] : null}
          onSave={handleAdd}
          onCancel={() => setEditorState({ mode: null, index: null })}
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditorState({ mode: 'add', index: null })}
          style={{
            marginTop: 10,
            background: 'none',
            border: '1px dashed var(--border-strong)',
            borderRadius: 'var(--radius)',
            padding: '8px 16px',
            fontSize: 13,
            cursor: 'pointer',
            color: 'var(--text-3)',
            width: '100%',
            textAlign: 'center',
          }}
        >
          + Añadir indicador
        </button>
      )}

      <div
        className="drawer-weight-total"
        style={{ color: totalWeight === 100 ? 'var(--green)' : 'var(--red)', marginBottom: 20 }}
      >
        Peso total activo: {totalWeight}%
      </div>
    </div>
  );
}

function AdditionalInstructionsTab({ jobId, config, showSaved }) {
  const { updateJobConfig } = useApp();
  const [hrContext, setHrContext] = useState(config.hrContext || '');

  useEffect(() => {
    setHrContext(config.hrContext || '');
  }, [config.hrContext]);

  const handleBlur = () => {
    updateJobConfig(jobId, { hrContext });
    showSaved();
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 16, lineHeight: 1.5 }}>
        Texto libre para orientar a Ana. Úsalo para indicar prioridades, temas que debe validar, matices del puesto o puntos que conviene no dejar sin preguntar.
      </p>

      <label
        style={{
          display: 'block',
          fontSize: 13,
          fontWeight: 500,
          color: 'var(--text-2)',
          marginBottom: 6,
        }}
      >
        Notas para Ana
      </label>
      <textarea
        value={hrContext}
        onChange={(e) => setHrContext(e.target.value)}
        onBlur={handleBlur}
        placeholder="Escribe aquí instrucciones, prioridades o matices que Ana deba tener en cuenta durante la entrevista."
        style={{
          width: '100%',
          minHeight: 180,
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '10px 12px',
          fontSize: 13,
          resize: 'vertical',
          background: 'var(--bg)',
          color: 'var(--text-1)',
          fontFamily: 'inherit',
          boxSizing: 'border-box',
          outline: 'none',
          lineHeight: 1.6,
        }}
      />

      <div
        style={{
          marginTop: 10,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          fontSize: 11,
          color: 'var(--text-3)',
          lineHeight: 1.5,
          overflowWrap: 'anywhere',
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 999,
            background: 'var(--yellow-bg)',
            color: 'var(--yellow)',
            border: '1px solid rgba(217, 119, 6, 0.18)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginTop: 1,
          }}
        >
          <AlertTriangle size={12} />
        </div>
        <div>
          <strong style={{ color: 'var(--text-2)', fontWeight: 600 }}>
            Ana ya está preparada para no solicitar datos sensibles ni formular preguntas que no estén permitidas por la normativa.
          </strong>
          {' '}
          <a
            href="https://data.europa.eu/eli/reg/2016/679/oj"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--yellow)', fontWeight: 600, textDecoration: 'none' }}
          >
            RGPD
          </a>
          {' '}
          ·
          {' '}
          <a
            href="https://data.europa.eu/eli/reg/2024/1689/oj"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--yellow)', fontWeight: 600, textDecoration: 'none' }}
          >
            Reglamento de IA UE
          </a>
        </div>
      </div>
    </div>
  );
}

function AnaTab({ jobId, config, showSaved }) {
  const { updateJobConfig } = useApp();
  const [settings, setSettings] = useState({
    language: config?.templateSettings?.language || 'es-es',
    tone: config?.templateSettings?.tone || 'profesional',
    depth: config?.templateSettings?.depth || 'estandar',
    legalGuardrails: config?.templateSettings?.legalGuardrails ?? true,
    askForClarifications: config?.templateSettings?.askForClarifications ?? true,
    defaultInterviewLimit: config?.templateSettings?.defaultInterviewLimit || 10,
    inviteExpiryDays: config?.templateSettings?.inviteExpiryDays || 5,
  });

  useEffect(() => {
    setSettings({
      language: config?.templateSettings?.language || 'es-es',
      tone: config?.templateSettings?.tone || 'profesional',
      depth: config?.templateSettings?.depth || 'estandar',
      legalGuardrails: config?.templateSettings?.legalGuardrails ?? true,
      askForClarifications: config?.templateSettings?.askForClarifications ?? true,
      defaultInterviewLimit: config?.templateSettings?.defaultInterviewLimit || 10,
      inviteExpiryDays: config?.templateSettings?.inviteExpiryDays || 5,
    });
  }, [config]);

  const persist = useCallback((nextSettings) => {
    updateJobConfig(jobId, {
      templateSettings: {
        ...nextSettings,
        defaultInterviewLimit: Math.max(1, Number(nextSettings.defaultInterviewLimit) || 1),
        inviteExpiryDays: Math.max(1, Number(nextSettings.inviteExpiryDays) || 1),
      },
    });
    showSaved();
  }, [jobId, updateJobConfig, showSaved]);

  const patchSettings = (updates) => {
    const next = { ...settings, ...updates };
    setSettings(next);
    persist(next);
  };

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
        Idioma de Ana
        <select
          value={settings.language}
          onChange={(e) => patchSettings({ language: e.target.value })}
          style={{ padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, background: 'var(--bg)' }}
        >
          <option value="es-es">Español (España)</option>
          <option value="es-latam">Español (LatAm)</option>
          <option value="en">English</option>
        </select>
      </label>

      <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
        Tono
        <select
          value={settings.tone}
          onChange={(e) => patchSettings({ tone: e.target.value })}
          style={{ padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, background: 'var(--bg)' }}
        >
          <option value="profesional">Profesional y cercano</option>
          <option value="formal">Formal</option>
          <option value="directo">Directo</option>
        </select>
      </label>

      <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
        Profundidad
        <select
          value={settings.depth}
          onChange={(e) => patchSettings({ depth: e.target.value })}
          style={{ padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, background: 'var(--bg)' }}
        >
          <option value="breve">Breve</option>
          <option value="estandar">Estándar</option>
          <option value="profunda">Profunda</option>
        </select>
      </label>

      <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
        Límite de entrevistas por defecto
        <input
          type="number"
          min={1}
          value={settings.defaultInterviewLimit}
          onChange={(e) => patchSettings({ defaultInterviewLimit: Number(e.target.value) || 1 })}
          style={{ padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, background: 'var(--bg)' }}
        />
      </label>

      <label style={{ display: 'grid', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
        Caducidad de invitación (días)
        <input
          type="number"
          min={1}
          value={settings.inviteExpiryDays}
          onChange={(e) => patchSettings({ inviteExpiryDays: Number(e.target.value) || 1 })}
          style={{ padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 13, background: 'var(--bg)' }}
        />
      </label>

      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'var(--text-2)' }}>
        Refuerzo legal
        <Toggle checked={settings.legalGuardrails} onChange={(value) => patchSettings({ legalGuardrails: value })} />
      </label>

      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'var(--text-2)' }}>
        Pedir aclaraciones si faltan requisitos clave
        <Toggle checked={settings.askForClarifications} onChange={(value) => patchSettings({ askForClarifications: value })} />
      </label>
    </div>
  );
}

// ─── Main drawer ──────────────────────────────────────────────────────────────

export default function JobSettingsDrawer({ jobId, isOpen, onClose, configJobId = null, initialTab = 'questions', readOnly = false, readOnlyReason = '' }) {
  const { getJob, getJobConfig } = useApp();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [savedVisible, showSaved] = useSavedIndicator();

  const job = getJob(jobId);
  const targetJobId = configJobId || jobId;
  const configJob = getJob(targetJobId);
  const config = getJobConfig(targetJobId);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab, targetJobId]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const tabs = [
    { key: 'questions', label: 'Preguntas' },
    { key: 'skills', label: 'Skills' },
    { key: 'reliability', label: 'Indicadores de idoneidad' },
    { key: 'ana', label: 'Ana' },
    { key: 'instructions', label: 'Instrucciones adicionales' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,38,100,0.3)',
          zIndex: 500,
        }}
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Configuración de entrevista"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: 'min(640px, 100vw)',
          height: '100vh',
          background: 'var(--bg)',
          borderLeft: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg, 0 20px 60px rgba(0,0,0,0.18))',
          zIndex: 501,
          display: 'flex',
          flexDirection: 'column',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 300ms ease',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 20px 14px',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Settings size={16} style={{ color: 'var(--text-3)' }} />
              <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--navy)' }}>
                Configuración de entrevista
              </span>
              {savedVisible && (
                <span
                  style={{
                    fontSize: 12,
                    color: 'var(--green, #22c55e)',
                    fontWeight: 500,
                    marginLeft: 4,
                  }}
                >
                  Guardado
                </span>
              )}
              {readOnly && (
                <span
                  style={{
                    fontSize: 12,
                    color: 'var(--yellow)',
                    fontWeight: 600,
                    marginLeft: 4,
                  }}
                >
                  Solo lectura
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-3)',
                padding: 4,
                borderRadius: 'var(--radius)',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {job && (
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.3 }}>
                {job.title}
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-3)' }}>
                {job.company}
              </p>
              {configJobId && configJob && configJob.id !== job?.id && (
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>
                  Estás editando la plantilla base: {configJob.title}
                </p>
              )}
              {readOnly && (
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--yellow)', fontWeight: 600, lineHeight: 1.5 }}>
                  {readOnlyReason || 'Esta configuración pertenece a una oferta activa y se muestra solo para consulta. Los cambios en la plantilla base no alteran esta copia.'}
                </p>
              )}
            </div>
          )}

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, marginTop: 14, borderBottom: '1px solid var(--border)' }}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.key ? '2px solid var(--navy)' : '2px solid transparent',
                  padding: '8px 12px',
                  fontSize: 12,
                  fontWeight: activeTab === tab.key ? 600 : 500,
                  color: activeTab === tab.key ? 'var(--navy)' : 'var(--text-3)',
                  cursor: 'pointer',
                  marginBottom: -1,
                  transition: 'color 150ms, border-color 150ms',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.2,
                  textAlign: 'center',
                  flex: 1,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 20px 32px',
          }}
        >
          {!config ? (
            <p style={{ fontSize: 13, color: 'var(--text-3)' }}>
              No hay configuración disponible para esta oferta.
            </p>
          ) : (
            <>
              <p className="drawer-tab-desc">
                {TAB_DESCRIPTIONS[
                  activeTab === 'questions' ? 'preguntas'
                  : activeTab === 'reliability' ? 'confiabilidad'
                  : activeTab
                ]}
              </p>
              <fieldset
                disabled={readOnly}
                className={readOnly ? 'drawer-readonly' : ''}
                style={{
                  border: 'none',
                  margin: 0,
                  padding: 0,
                  minWidth: 0,
                }}
              >
                {activeTab === 'questions' && (
                  <QuestionsTab jobId={targetJobId} config={config} showSaved={showSaved} readOnly={readOnly} />
                )}
                {activeTab === 'skills' && (
                  <SkillsTab jobId={targetJobId} config={config} showSaved={showSaved} />
                )}
                {activeTab === 'reliability' && (
                  <ReliabilityTab jobId={targetJobId} config={config} showSaved={showSaved} />
                )}
                {activeTab === 'ana' && (
                  <AnaTab jobId={targetJobId} config={config} showSaved={showSaved} />
                )}
                {activeTab === 'instructions' && (
                  <AdditionalInstructionsTab jobId={targetJobId} config={config} showSaved={showSaved} />
                )}
              </fieldset>
            </>
          )}
        </div>
      </div>

      <style>{`
        .delete-btn:hover {
          color: var(--red, #ef4444) !important;
        }
        .drawer-tab-desc {
          font-size: 12px;
          color: var(--text-3);
          margin: 8px 0 14px;
          line-height: 1.4;
        }
        .drawer-weight-total {
          font-size: 12px;
          font-weight: 600;
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid var(--border);
        }
        .drawer-readonly input,
        .drawer-readonly textarea,
        .drawer-readonly select {
          background: var(--bg-page) !important;
          color: var(--text-2) !important;
          cursor: not-allowed !important;
          opacity: 0.88;
        }
        .drawer-readonly button:not([aria-label="Cerrar"]) {
          opacity: 0.62;
        }
        .drawer-readonly [role="switch"] {
          opacity: 0.62;
        }
      `}</style>
    </>
  );
}
