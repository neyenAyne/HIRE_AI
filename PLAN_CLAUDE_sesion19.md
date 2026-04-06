# Plan: Selekta IA — Sesión 19 — Correcciones post-auditoría
> Generado por Claude (Sonnet 4.6) — 2026-04-03

## Contexto
Codebase: `/Users/neyenbonansea/Documents/Playground/HIRE_AI`
Base commit: `c72e18f` (post-sesión 18)
Demo: 13 abril 2026 — directora RRHH EULEN

## RESTRICCIONES ABSOLUTAS
- NO tocar: `src/context/AppContext.jsx`, `src/data/*.js`, `src/App.jsx` (rutas)
- NO añadir dependencias npm

---

## BLOQUE 1 — Correcciones urgentes (bugs que bloquean la demo)

### B1-1: "Enviar recordatorio" sin onClick — BLOQUEANTE
**Archivo:** `src/components/pipeline/CandidateCard.jsx`
**Línea aprox.:** ~202-212 en `StageEntrevistaPendiente`
**Problema:** Botón con `disabled={sentToday}` pero sin handler `onClick`. Pulsar cuando `sentToday === false` no hace nada.
**Fix:** Añadir `onClick` que:
1. Llame a `updateCandidate(candidate.id, { reminderSentAt: new Date().toISOString() })` o el campo existente para recordatorio
2. Llame a `addToast('Recordatorio enviado a ' + candidate.name, 'success')`
**Nota:** Si no existe campo `reminderSentAt`, añadirlo solo como actualización local vía `updateCandidate`. Si `updateCandidate` no acepta campos arbitrarios, solo el toast es aceptable para la demo.

### B1-2: `handlePause` usa `paused_limit` para pausa manual — ALTA
**Archivo:** `src/pages/interviews/InterviewOperations.jsx`
**Línea aprox.:** ~95
**Problema:** La pausa manual establece `mappingStatus: 'paused_limit'`, mismo valor que cuando se agota el presupuesto.
**Fix:** Cambiar a `mappingStatus: 'paused'`. Verificar que la UI distingue `'paused'` vs `'paused_limit'` — si no, añadir el caso `'paused'` a la lógica de rendering de estados con texto/badge distinto ("Pausado manualmente" vs "Límite alcanzado").

### B1-3: Breadcrumb en sala de entrevista apunta a "/" — MEDIA
**Archivo:** `src/pages/Interview.jsx`
**Línea aprox.:** ~1172
**Fix:** Cambiar `to="/"` a `to={`/oferta/${candidate?.jobId}`}` con optional chaining.

### B1-4: Score bar falsy con aiScore=0 — MEDIA
**Archivo:** `src/pages/Interview.jsx`
**Línea aprox.:** ~1198
**Fix:** Cambiar `candidate?.aiScore` a `candidate?.aiScore != null` para aceptar 0 pero excluir null/undefined.

### B1-5: Modal de aprobación sin título del puesto — MEDIA
**Archivo:** `src/pages/CandidateProfile.jsx`
**Problema:** El modal de confirmación muestra el nombre del candidato pero no el puesto. RRHH necesita ambos para confirmar con seguridad.
**Fix:** Añadir en el cuerpo del modal: `para el puesto **[job.title]**`. Obtener `job` desde `jobs.find(j => j.id === candidate.jobId)` usando el contexto.

---

## BLOQUE 2 — Redundancias a eliminar

### B2-1: Eliminar `pipeline-flow-bar` de KanbanBoard
**Archivo:** `src/components/pipeline/KanbanBoard.jsx`
**Problema:** La barra `Recibidos → Preselección IA → … → En Taleo` encima del kanban duplica información. El flujo ya es evidente por las columnas del kanban.
**Fix:** Eliminar el bloque JSX `<div className="pipeline-flow-bar">...</div>` y todos sus estilos CSS del `<style>` scoped en ese archivo (`.pipeline-flow-bar`, `.pf-stage`, `.pf-stage-active`, `.pf-arrow`).

### B2-2: Mover estilos del tour de JSX inline a index.css (si aplica)
**Archivos:** `src/components/ui/OnboardingTour.jsx`, `src/index.css`
**Fix:** Verificar si OnboardingTour tiene un `<style>` scoped inline. Si lo tiene, mover esos estilos a `index.css`. Si ya están todos en `index.css` desde sesión 18, omitir esta tarea.

---

## BLOQUE 3 — Sidebar: 5 correcciones exactas

**Archivo:** `src/components/layout/Sidebar.jsx`

### B3-1: Eliminar "Bandeja de entrada" del sidebar
La Bandeja de entrada ya está accesible desde el header (icono + badge). Duplicarla en el sidebar crea confusión.
**Fix:** Eliminar el `<NavLink to="/inbox" data-tour="inbox-link">` completo (líneas ~52-56).

### B3-2: "Simulación" → "Canales de entrevista"
**Fix:** En `<NavLink to="/entrevistas/simulacion">`, cambiar el texto de `"Simulación"` a `"Canales de entrevista"`.

### B3-3: "Plantillas y Ana" → "Plantillas"
**Fix:** En `<NavLink to="/entrevistas/plantillas">`, cambiar `"Plantillas y Ana"` a `"Plantillas"`.

### B3-4: "Bandeja de entrevistas" → "Seguimiento"
**Fix:** En `<NavLink to="/entrevistas/bandeja">`, cambiar `"Bandeja de entrevistas"` a `"Seguimiento"`.

### B3-5: "Mapeo y activación" — no cambiar
Confirmar que el texto es exactamente `"Mapeo y activación"`. Sin cambios.

---

## BLOQUE 4 — Modal de activación drag-and-drop (reemplazar ActivationDrawer)

**Archivo:** `src/pages/interviews/InterviewMapping.jsx`

### B4-1: Reemplazar ActivationDrawer lateral con modal centrado
**Problema:** `ActivationDrawer` (líneas ~225-385) es un panel lateral `position: fixed, right:0`. El spec requiere modal centrado con backdrop blur.

**Nueva estructura del modal:**
```jsx
<div className="activation-modal-backdrop" onClick={closeActivation}>
  <div className="activation-modal" onClick={e => e.stopPropagation()}>
    <div className="activation-modal-header">
      <h2>Activar Ana para esta oferta</h2>
      <button className="btn btn-ghost btn-sm" onClick={closeActivation}><X size={18} /></button>
    </div>

    {/* Badge de cruce detectado — mostrar solo si hay mismatch */}
    {mismatch && (
      <div className="activation-cruce-badge">⚡ Cruce detectado</div>
    )}

    <div className="activation-modal-body">
      {/* title input, summary textarea, anaNotes textarea, budget selector (5/10/15/20), validation notes textarea */}
    </div>

    <div className="activation-modal-footer">
      <button className="btn btn-ghost" onClick={closeActivation}>Cancelar</button>
      <button className="btn btn-primary" onClick={handleActivate}>
        ⚡ Activar y lanzar
      </button>
    </div>
  </div>
</div>
```

**Estilos a añadir en `index.css`:**
```css
.activation-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,38,100,0.4);
  backdrop-filter: blur(4px);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.activation-modal {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  width: min(560px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  animation: modalEnter 200ms ease-out;
}
@keyframes modalEnter {
  from { opacity: 0; transform: scale(0.96) translateY(8px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
.activation-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid var(--border);
}
.activation-modal-body {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.activation-cruce-badge {
  background: var(--amber-pale, #FEF3C7);
  color: var(--amber, #D97706);
  border: 1px solid rgba(217,119,6,0.2);
  border-radius: var(--radius);
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  margin: 12px 24px 0;
  display: inline-block;
}
.activation-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 24px;
  border-top: 1px solid var(--border);
}
```

**Cambio en lógica `openActivation()`:** Actualmente llama a `assignTemplateToOrchestration` inmediatamente al hacer drop. Cambiar para que solo ABRA el modal con los datos pendientes — la asignación se ejecuta SOLO cuando el usuario confirma con "⚡ Activar y lanzar".

---

## BLOQUE 5 — Mejoras de valor para la demo

### B5-1: Eliminar auto-trigger del OnboardingTour
**Archivo:** `src/components/ui/OnboardingTour.jsx`
**Problema:** El `useEffect` (líneas ~43-47) inicia el tour automáticamente en la primera visita. Contradice el spec: SOLO debe iniciarse desde el botón HelpCircle del Header.
**Fix:** Eliminar el `useEffect` de auto-inicio. El componente arranca con `active=false` siempre.
**También:** Verificar que `src/components/layout/Header.jsx` tiene un botón HelpCircle con `onClick` que inicia el tour. Si no, añadirlo.

### B5-2: Ícono `ⓘ` → `<Info size={12} />` en KanbanColumn
**Archivo:** `src/components/pipeline/KanbanColumn.jsx`
**Fix:** Añadir `import { Info } from 'lucide-react'`. Cambiar `<span style={{ fontSize: 12 }}>ⓘ</span>` por `<Info size={12} />`.

### B5-3: Toast de aprobación más informativo
**Archivo:** `src/pages/CandidateProfile.jsx`
**Fix:** Cambiar el toast de aprobación a: `"${candidate.name} aprobado/a · Aparecerá en Bandeja de entrada listo/a para Taleo"` con type `'success'`.

### B5-4: h1 confuso en InterviewOperations
**Archivo:** `src/pages/interviews/InterviewOperations.jsx`
**Fix:** Cambiar el h1 `"Ofertas activas"` a `"Seguimiento de Ana"`.

### B5-5: Verificar badge inboxCount en Header tras B3-1
**Archivo:** `src/components/layout/Header.jsx`
**Contexto:** Al eliminar Inbox del sidebar, el único acceso rápido al badge de alertas será el Header.
**Fix:** Confirmar que el Header muestra `inboxCount` junto al icono de bandeja. Si no existe, añadirlo con la misma lógica de cálculo que el sidebar.

---

## Orden de ejecución

```
1. BLOQUE 3 + B5-5 — Sidebar + Header badge (riesgo mínimo, impacto en primera impresión)
2. BLOQUE 1 — Bugs críticos (B1-1 primero por ser BLOQUEANTE)
3. BLOQUE 2 — Redundancias
4. BLOQUE 5 (B5-1 a B5-4) — Mejoras demo
5. BLOQUE 4 — Modal activación (más complejo, al final)
```

---

## Tabla resumen

| Bloque | Items | Severidad máxima | Riesgo |
|--------|-------|-----------------|--------|
| B1 Bugs urgentes | 5 | BLOQUEANTE | Bajo |
| B2 Redundancias | 2 | Visual | Muy bajo |
| B3 Sidebar | 5 | Alta (primera impresión) | Muy bajo |
| B4 Modal activación | 1 | Alta (flujo crítico) | Medio |
| B5 Mejoras demo | 5 | Media | Muy bajo |

**Total: 18 fixes/mejoras — Estimación: 5-7 horas**
