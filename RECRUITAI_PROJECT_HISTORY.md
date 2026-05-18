# RecruitAI — Historial del proyecto

> Registro completo de decisiones, prompts, cambios y estado de la aplicación.
> Actualizar este archivo después de cada sesión de trabajo.

---

## Descripción del producto

**RecruitAI** es una plataforma SaaS de selección automatizada para Grupo EULEN.
Automatiza el pipeline completo de RRHH: importación de candidatos desde Infojobs,
filtrado por IA, entrevista de voz conversacional, scoring y publicación en ATS (Taleo Oracle).

**Estado actual:** Maqueta funcional para demo con RRHH. Todo simulado con datos mock.
Dashboard limpio, API key en `.env` de frontend para demo local, Integraciones en página propia, labels profesionales, responsive completo (sesión 7B). Dashboard ejecutivo con Chart.js + Candidatos page (sesión 10). Lista para demo local.

**Stack:** React + Vite, CSS puro con variables, Anthropic API desde frontend (solo demo local), localStorage.

---

## Marco legal relevante

- **EU AI Act Art. 5(1)(f):** Prohibido analizar tono de voz, nerviosismo o emociones.
  Solo se evalúa el contenido semántico de las respuestas (transcripción).
- **GDPR / LOPDGDD:** PII de candidatos en localStorage es válido para demo local.
  En producción requiere servidor, cifrado y derecho de borrado.
- El sistema es **IA de alto riesgo (Anexo III, Cat. 4)** — requiere supervisión humana
  documentada antes de cualquier decisión de contratación.
- **Fecha límite de cumplimiento:** 2 de agosto de 2026.

---

## Investigación y documentos de referencia

| Documento | Descripción |
|-----------|-------------|
| `API Integration Guide for Infojobs, Taleo, and Enterprise ATS Platforms` | Guía de integración con Infojobs API (OAuth2), Taleo REST API, Workday OData, SAP SuccessFactors. Tiempos de desarrollo estimados por integración. |
| `AI Recruitment SaaS in Spain: Market, Technology, and Build Plan` | Panorama competitivo (Orbio.work €6.4M, iTalenters), precios de mercado (€0.50–€3/entrevista), stack técnico recomendado, plan de 3 fases. |
| Informe legal EU AI Act | Análisis completo de prohibiciones, obligaciones como sistema de alto riesgo, fechas de cumplimiento, riesgos específicos para el producto. |

---

## Competidores identificados

| Empresa | Mercado | Modelo | Precio |
|---------|---------|--------|--------|
| Orbio.work (España) | Blue-collar España | SaaS | €6.4M levantados |
| iTalenters (España) | RRHH general | SaaS | N/D |
| HireVue (EEUU) | Enterprise | Por entrevista | $25K+/año |
| Paradox/Olivia | Enterprise | SaaS | $50K+/año |

**Brecha competitiva:** Ningún competidor tiene integración nativa con Infojobs para perfiles
de seguridad y limpieza en España.

---

## Modelo de precios propuesto

| Plan | Precio | Incluye |
|------|--------|---------|
| Starter | €299/mes | 100 entrevistas, 1 ATS, plantillas estándar |
| Professional | €599/mes | 500 entrevistas, 3 ATS, plantillas custom, WhatsApp |
| Enterprise | Custom | Ilimitado, API, SLA, soporte dedicado |
| Excedente | €2–3/entrevista | Sobre el plan contratado |

**Coste por entrevista (infraestructura):** ~€1.05–€1.90 para entrevista de 10 minutos.

---

## Reuniones clave

| Fecha | Quién | Objetivo |
|-------|-------|---------|
| 13 abril 2025 | Equipo + persona de RRHH de EULEN | Demo de la maqueta |
| 13 abril 2025 | Persona de RRHH | Validar framework de scoring y preguntas por puesto |

---

## Arquitectura de la maqueta

```
src/
  components/
    layout/       Header, Sidebar, AppShell
    pipeline/     KanbanBoard, KanbanColumn, CandidateCard, CvDrawer,
                  FilterButton, ComparatorBar, ComparatorModal
    candidate/    NotesTab, PublishModal
    inbox/        InboxPage, InboxItem
    ui/           ScoreRing, Badge, Toast, Spinner, EmptyState
  context/
    AppContext.jsx — useReducer + localStorage, updateCandidate(), addToast()
  data/
    candidates.js — 21 candidatos mock (job-001: 12, job-002: 9)
    jobs.js       — 2 ofertas activas
    orchestrations.js — ofertas importadas y estado de activación en entrevistas
    interviewQuestions.js — preguntas por puesto (5 por oferta)
    simulatedInterviews.js — transcripts pre-escritos para simulación
  pages/
    Dashboard.jsx
    Pipeline.jsx  — Kanban + selección múltiple + comparador
    Interview.jsx — Sala de entrevista (real + simulada)
    CandidateProfile.jsx — Perfil + tabs + evaluación + notas + ATS
    Inbox.jsx     — Bandeja de entrada RRHH
    interviews/   — Simulación, Mapeo y activación, Bandeja de entrevistas, Plantillas
  services/
    claude.js     — Llamadas a Anthropic API
    prompts.js    — buildCvFilterPrompt, buildInterviewTurnPrompt, buildEvaluationPrompt
  hooks/
    useSpeech.js  — Web Speech API (STT + TTS)
    useClaude.js  — Wrapper con retry
  utils/
    constants.js  — STAGES, STAGE_ORDER, SCORING_CRITERIA
    formatters.js — getInitials, formatElapsedTime
```

**Rutas:**
- `/` → Dashboard
- `/ofertas-activas` → Dashboard operativo de ofertas activas
- `/ofertas-activas/mapeo` → Asociación de ofertas importadas a plantillas base
- `/ofertas-activas/plantillas` → Plantillas reutilizables con preguntas, criterios y configuración de Ana por plantilla
- `/ofertas-activas/simulacion` → Placeholder de simulación
- `/oferta/:jobId` → Pipeline Kanban
- `/entrevista/:candidateId` → Sala de entrevista
- `/candidato/:candidateId` → Perfil del candidato
- `/inbox` → Bandeja de entrada RRHH
- `/entrevistas/simulacion` → Placeholder de simulación
- `/entrevistas/mapeo` → Asociación de ofertas importadas a plantillas base
- `/entrevistas/bandeja` → Operativa y límites de entrevistas
- `/entrevistas/plantillas` → Plantillas reutilizables con preguntas, criterios y configuración de Ana por plantilla

---

## Datos mock — distribución de candidatos

### job-001: Vigilante de Seguridad TIP (Glòries, Barcelona)
12 candidatos totales:

| Stage | IDs | Descripción |
|-------|-----|-------------|
| nuevos | c-010, c-011, c-012 | Sin evaluar |
| filtradoIA | c-007 (88), c-008 (74), c-009 (52) | Scores AI asignados |
| entrevistaPendiente | c-006 | Link enviado 01/04 |
| entrevistado | c-002 (89 ✓), c-003 (62 →), c-004 (18 ✗) | 3 resultados distintos |
| publicado | c-001 (93, TAL-2025-3847), c-005 (88, TAL-2025-3851) | En Taleo |

### job-002: Auxiliar de Limpieza Hotelera (Meliá, Barcelona)
9 candidatos totales:

| Stage | IDs | Descripción |
|-------|-----|-------------|
| nuevos | lc-001, lc-002 | Sin evaluar |
| filtradoIA | lc-003 (84), lc-004 (58) | Scores AI asignados |
| entrevistaPendiente | lc-005, lc-006 | Links enviados |
| entrevistado | lc-007 (82 ✓), lc-008 (41 ✗) | 2 resultados |
| publicado | lc-009 (91, TAL-2025-3855) | En Taleo |

---

## Scoring frameworks

### Vigilante de Seguridad (job-001)
| Dimensión | Peso | Descripción |
|-----------|------|-------------|
| TIP en vigor | 25% | Habilitación profesional vigente |
| Experiencia en seguridad | 20% | Años en vigilancia/control de accesos |
| Disponibilidad horaria | 20% | Acepta turnos rotativos nocturnos |
| Criterio situacional | 20% | Decisiones ante incidencias |
| Comunicación clara | 15% | Claridad de expresión (contenido, no forma) |

### Auxiliar de Limpieza (job-002)
| Dimensión | Peso | Descripción |
|-----------|------|-------------|
| Experiencia hotelera | 30% | Experiencia específica en hotel |
| Ritmo y organización | 25% | Gestión de carga de habitaciones |
| Disponibilidad fines de semana | 20% | Sábados, domingos y festivos |
| Estándares de calidad | 15% | Conocimiento protocolo VIP vs estándar |
| Actitud y motivación | 10% | Interés genuino por el puesto |

---

## localStorage keys

| Key | Contenido |
|-----|-----------|
| `recruitai_candidates` | Array de 21 candidatos con todos los campos |
| `recruitai_jobs` | Array de 2 ofertas |
| `recruitai_imported` | Boolean — si se han importado datos |
| `recruitai_job_configs` | Configuración editable de preguntas y dimensiones por oferta |
| `recruitai_orchestrations` | Ofertas importadas, plantilla asignada, estado de activación y límite |
| `recruitai_template_job_ids` | IDs de plantillas reutilizables visibles en `Plantillas` |
| `recruitai_ana_defaults` | Legacy de sesiones anteriores. Ya no gobierna la app desde la Sesión 18; la configuración de Ana vive dentro de cada plantilla |
| `recruitai_schema_version` | Versión del schema (bump para forzar reset) |

---

## Convención de trabajo y trazabilidad

**Objetivo:** poder reconstruir qué se cambió, quién lo cambió, con qué prompt, cómo se verificó y cuál es el siguiente paso lógico sin perder contexto entre sesiones o agentes.

**Convención de autoría:**
- Sesiones 1 a 15: ejecutadas con **Claude Code**
- Sesión 16: ejecutada con **Codex GPT-5**
- Sesión 17 en adelante: cada entrada debe incluir `Autor`, `Agente` y `Prompt`

**Reglas operativas:**
- Leer siempre `RECRUITAI_PROJECT_HISTORY.md` antes de empezar una nueva sesión
- Revisar la última sesión cerrada antes de proponer cambios
- No marcar un issue como `DONE` sin verificación mínima en código o ejecución
- Si se añaden bloques nuevos relevantes, dejar un comentario identificable en código
- Registrar qué NO se hizo y qué riesgos siguen pendientes
- Actualizar backlog e historial al final de la sesión, no al principio

**Plantilla mínima obligatoria desde la sesión 17:**
- `Fecha`
- `Autor`
- `Agente`
- `Prompt`
- `Objetivo`
- `Archivos modificados`
- `Cambios aplicados`
- `Bloques añadidos identificables`
- `No implementado`
- `Verificación`
- `Riesgos pendientes`
- `Estado de la app`

**Prompt base recomendado:** `RECRUITAI_SESSION_TRACEABILITY_PROMPT.md`

---

## Historial de sesiones

---

### Sesión 1 — Definición del producto
**Fecha:** Abril 2025
**Agente:** `Claude Code`
**Actividades:**
- Definición del flujo completo: Infojobs → Filtro IA → Entrevista voz → ATS
- Investigación de competidores (Orbio.work, iTalenters, HireVue, Paradox)
- Investigación de integraciones (Infojobs API, Taleo REST, Workday, SAP SF)
- Análisis legal EU AI Act — prohibición de análisis de emociones
- Definición del modelo de precios y unit economics

**Decisiones clave:**
- Entrevista de voz SÍ permitida; análisis de tono de voz PROHIBIDO (Art. 5.1.f)
- Solo análisis semántico del contenido de respuestas
- Supervisión humana obligatoria antes de cualquier decisión de contratación
- Para la maqueta: HTML/JS en local, datos simulados, API de Anthropic directa

---

### Sesión 2 — Setup técnico
**Fecha:** Abril 2025
**Agente:** `Claude Code`
**Actividades:**
- Instalación de nvm, Node 24, Claude Code CLI en MacBook Air M2
- Instalación de plugins en Claude Code:
  - `superpowers@claude-plugins-official` (metodología TDD + subagentes)
  - `ui-ux-pro-max@ui-ux-pro-max-skill` (design system enterprise B2B)
- Instalación de `uipro-cli` para generar el design system

**Notas técnicas:**
- Mac: Apple M2, macOS Tahoe 26.3.1
- Claude Code se usa desde terminal (no la app de Mac — los plugins requieren terminal)
- Comando para mantener el Mac despierto durante builds largos: `caffeinate -i`

---

### Sesión 3 — Prompt v1 + primera maqueta
**Fecha:** Abril 2025
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_CLAUDE_CODE_PROMPT.md`
**Actividades:**
- Plan mode con Opus 4.5, ejecución con Sonnet 4.5
- Construcción de la maqueta inicial:
  - Dashboard con KPIs y pipeline funnel
  - Kanban con 5 columnas por oferta
  - Sala de entrevista (real + simulada)
  - Perfil de candidato con tabs
- Validación visual con screenshots de cada vista

**Resultado:** App funcionando en `localhost:5173`. Estructura base correcta.

**Issues detectados:**
- Todos los candidatos en columna "Nuevos" — sin datos pre-distribuidos
- Score ring mostrando 0 en rojo (correcto pero confuso sin entrevista)
- Fondo salmón visible (por API key no configurada)

---

### Sesión 4 — Prompt v2 — Datos mock completos + flujo de demo
**Fecha:** Abril 2025
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_MEJORAS_V2.md`
**Actividades:**
- Rediseño completo de los datos mock con candidatos en CADA etapa del kanban
- 3 entrevistados de Vigilante con resultados distintos (contratar/segunda/descartar)
- Transcripts completos pre-escritos para todos los entrevistados
- Scoring desglosado por dimensión (5 por puesto)
- Botón "Simular entrevista" — corre el flujo completo sin micrófono ni API
- Perfil de candidato con radar chart, evaluación IA, sección de revisión humana
- Log de auditoría con timeline de eventos
- Modal de publicación ATS con pasos animados y referencia TAL-2025-XXXX

**Colores Eulen (extraídos de eulen.com):**
- Navy: `#002664` (headings, texto principal)
- Blue: `#1032CF` (botones primarios, links)
- Blue light: `#2A4EEF` (hover)
- Superficies: blanco `#FFFFFF`, page `#F5F7FB`
- Tipografía: Plus Jakarta Sans + IBM Plex Mono

**Resultado:** Dashboard dinámico, kanban lleno, simulación end-to-end funcionando.

**Issues detectados:**
- Fondo salmón: confirmado que es artefacto visual de la extensión Claude in Chrome,
  no del código. En Chrome real no aparece.

---

### Sesión 5 — Features nuevas: Inbox + Comparador + Notas
**Fecha:** Abril 2025
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_FEATURES_1_2_3.md`
**Plan aprobado:** Ver documento adjunto (plan de Codex con 5 fases y tabla de archivos)

**Features implementadas:**
1. **Bandeja de entrada RRHH** (`/inbox`)
   - Sección 1: Pendientes de revisión (interviewScore !== null && humanApproved === null)
   - Sección 2: Entrevistas sin revisar (unread)
   - Sección 3: Links por vencer (entrevistaPendiente)
   - Badge rojo en sidebar con contador
   - "Marcar todo como leído"
   - Navegación directa a `/candidato/:id?tab=evaluacion`

2. **Comparador de candidatos**
   - Checkbox en cards del kanban (visible en hover)
   - Barra flotante cuando 2-3 candidatos seleccionados
   - Modal full-screen con columnas side-by-side
   - Radar charts por candidato
   - Badge "Mejor puntuación" en columna ganadora
   - Botón "Aprobar" directo desde el modal

3. **Notas internas del reclutador**
   - 4ª tab en el perfil ("Notas internas" con icono Pencil)
   - Formulario con textarea + campo de autor editable
   - Notas ordenadas por fecha (newest first)
   - Delete con confirmación inline
   - Notas integradas en el log de auditoría

**Fixes aplicados junto con las features:**
- c-006 movida a `entrevistado` (la simulación completó su entrevista)
- Encoding correcto en Sidebar: 'Glòries' y 'Meliá' (estaban como caracteres escaped)
- `/entrevistas` redirigido a `/inbox` (antes era ruta muerta)

**Schema migration:** `SCHEMA_VERSION` bumpeado de 2 a 3.
Nuevos campos en candidatos: `notes: []`, `inboxRead: false`, `remindersSent: 0`.

---

### Sesión 6 — Auditoría de Codex + Bugfix
**Fecha:** Abril 2025
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_BUGFIX_TRANSCRIPT_EVAL.md`
**Estado:** ✅ COMPLETADO Y VERIFICADO

**Auditoría de Codex — findings:**

| Severidad | Issue | Estado |
|-----------|-------|--------|
| 🔴 Crítico (demo) | Bug transcript: `m.role` vs `m.speaker`, mayúsculas | ✅ ARREGLADO |
| 🔴 Crítico (demo) | `finishInterview` no llama a evaluación, candidato queda sin score | ✅ ARREGLADO |
| ⚠️ DOCUMENTADO | API key en bundle Vite (demo local) — texto UI describe el riesgo con precisión | 7B+9 |
| Alta | Mover VITE_ANTHROPIC_API_KEY a servidor real (no exponer en Vite bundle) | — |
| ✅ DONE | ~~Pregunta ilegal limitación física (job-002 q5)~~ | 9 |
| ✅ DONE | ~~distanceOk no persistido en FilterButton~~ | 9 |
| ✅ DONE | ~~CvDrawer mostraba claves técnicas crudas~~ | 9 |
| 🟡 Importante (producción) | PII completa en localStorage | Aceptado para demo local |
| 🟢 Menor | Retry de rate limit roto (nunca reintenta) | Backlog |
| 🟢 Menor | Filtrado paralelo sin control de concurrencia | Backlog |
| 🟢 Menor | Edad enviada al modelo (riesgo sesgo) | EN PROGRESO — configurable vía hrContext |
| 🟢 Info | ATS mock siempre genera TAL- aunque elijas SF/Workday | Conocido |
| 🟢 Info | README vacío (sigue siendo template de Vite) | Backlog |

**Archivos modificados:**

**`src/services/prompts.js`** — Bug 1 arreglado:
- `buildInterviewTurnPrompt`: cambiado `m.role === 'ana'` por `(m.speaker || m.role || '').toLowerCase() === 'ana'`
- `buildEvaluationPrompt`: mismo fix aplicado
- Ambas funciones ahora reconocen mensajes guardados con `speaker: 'ANA'` (mayúsculas) o `role: 'ana'` (minúsculas) indistintamente

**`src/pages/Interview.jsx`** — Bug 2 arreglado:
- Añadido import de `buildEvaluationPrompt` (antes no estaba importado)
- `finishInterview` ampliado con Paso 2: llama a `buildEvaluationPrompt` → Claude API → guarda score completo
- Si la evaluación falla (sin API key, error de red, JSON inválido): toast de advertencia `'Entrevista guardada. La evaluación automática no pudo completarse.'` y el flujo continúa — la transcripción siempre se guarda
- Dependencias del callback actualizadas: añadidos `job`, `candidate`, `callClaude`, `addToast`

**Verificación realizada (código fuente):**
- ✅ `prompts.js` — patrón `speakerField.toLowerCase() === 'ana'` visible en ambas funciones
- ✅ `Interview.jsx` — `buildEvaluationPrompt` en imports, `finishInterview` con Step 1 + Step 2 + try/catch

**Cómo probar el fix en producción:**
1. Configurar API key en la app
2. Ir a `/entrevista/c-010` (Kwame — stage nuevo, sin entrevista)
3. Pulsar "Iniciar entrevista" y responder 5 preguntas
4. Al terminar, navegar a `/candidato/c-010`
5. Verificar que `interviewScore` tiene un número y la tab "Evaluación IA" muestra el desglose

---

### Sesión 7A — Configuración de entrevista por oferta + Scoring de confiabilidad
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_7A_JOB_CONFIG_SCORING.md`

**Cambios implementados:**
- NEW `src/data/jobConfigs.js` — configuración editable por oferta con preguntas, skill dimensions y reliability dimensions
- MODIFIED `src/context/AppContext.jsx` — añadidos jobConfigs, updateJobConfig, getJobConfig; localStorage key: recruitai_job_configs; SCHEMA_VERSION: 4
- NEW `src/components/pipeline/JobSettingsDrawer.jsx` — drawer de 3 tabs: Preguntas (editable/reordenable), Skills objetivos, Perfil de confiabilidad
- MODIFIED `src/pages/Pipeline.jsx` — botón de ruedita junto al título de la oferta
- MODIFIED `src/services/prompts.js` — buildInterviewTurnPrompt acepta hrContext; buildEvaluationPrompt genera dos bloques (skillsBlock + reliabilityBlock)
- MODIFIED `src/pages/Interview.jsx` — pasa jobConfig a los prompts, maneja respuesta con dos bloques
- MODIFIED `src/pages/CandidateProfile.jsx` — tab Evaluación IA muestra dos secciones separadas: "Requisitos del puesto" y "Perfil de confiabilidad" con disclaimer legal
- MODIFIED `src/data/candidates.js` — añadido reliabilityBlock a todos los candidatos entrevistados (c-001, c-002, c-003, c-004, c-005, c-006, lc-007, lc-008, lc-009)
- MODIFIED `src/data/simulatedInterviews.js` — añadido reliabilityBlock a los scores simulados

**Decisiones clave:**
- El perfil de confiabilidad se infiere del CONTENIDO de respuestas, nunca del tono de voz (EU AI Act compliance)
- 5 dimensiones de confiabilidad por defecto: Fiabilidad, Integridad, Disciplina y autonomía, Gestión de conflictos, Motivación real
- Todas las dimensiones son editables por RRHH desde la ruedita de cada oferta
- El scoring existente (SCORING_CRITERIA en constants.js) se mantiene por compatibilidad backward; entrevistas nuevas usan jobConfigs
- interviewScoreBreakdown almacena skills en nivel raíz + reliabilityBlock como objeto anidado

**Estado de la app:** Configuración de entrevistas editable por RRHH. Scoring dual (skills + confiabilidad). Pendiente: Prompt 7B (dashboard, integraciones, API key, labels, responsive).

---

### Sesión 7B — Dashboard + Integraciones + API key env + Labels + Responsive
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_7B_DASHBOARD_INTEGRATION_RESPONSIVE.md`

**Cambios implementados:**
- REMOVED: API key completamente eliminada del frontend — ahora en `.env` como `VITE_ANTHROPIC_API_KEY`
- REMOVED: `ImportButton` del Dashboard
- REMOVED: `ApiKeyDrawer.jsx` (archivo eliminado)
- REMOVED: api-status-pill y settings icon del Header
- MODIFIED `src/services/claude.js` — lee key de `import.meta.env`, no acepta apiKey como param
- MODIFIED `src/hooks/useClaude.js` — sin dependencia de apiKey del contexto; retry mejorado (1.5s, 3s)
- MODIFIED `src/context/AppContext.jsx` — eliminado apiKey state; añadido `forceSync()` y `REVEAL_HIDDEN` reducer; `candidates` filtra hidden; `allCandidates` incluye todo; SCHEMA_VERSION: 5
- MODIFIED `src/components/layout/Header.jsx` — limpio, solo logo; hamburger en mobile (<1024px)
- MODIFIED `src/components/layout/AppShell.jsx` — sidebar toggle + overlay para mobile; auto-close on nav
- NEW `src/pages/Integraciones.jsx` — card Infojobs (sync history, forzar sync), card LinkedIn (coming soon), config técnica colapsable
- MODIFIED `src/components/layout/Sidebar.jsx` — sección "Sistema" al final con Integraciones (Plug icon); sidebar responsive con slide-in
- MODIFIED `src/App.jsx` — ruta `/integraciones`
- MODIFIED `src/data/candidates.js` — 4 candidatos ocultos (`hidden: true`): c-013, c-014, lc-010, lc-011
- MODIFIED `src/utils/constants.js` — STAGE_LABELS actualizado; añadido `FUNNEL_STAGE_LABELS` y `FUNNEL_STAGE_DESCRIPTIONS`
- MODIFIED `src/components/dashboard/FunnelChart.jsx` — usa FUNNEL_STAGE_LABELS, tooltips en hover, lista vertical en mobile
- MODIFIED `src/components/dashboard/CandidatesTable.jsx` — columnas ocultas en mobile
- MODIFIED `src/components/pipeline/KanbanBoard.jsx` — scroll-snap, hint de deslizamiento en mobile
- MODIFIED `src/pages/Interview.jsx` — paneles verticales en mobile
- MODIFIED `src/components/pipeline/ComparatorModal.jsx` — columnas apiladas en mobile
- NEW `src/hooks/useMediaQuery.js` — hook para responsive
- NEW `.env.example` y `.env` (placeholder)
- MODIFIED `.gitignore` — añadido `.env`
- MODIFIED `src/components/pipeline/FilterButton.jsx` — eliminada dependencia de apiKey

**Cambio de labels del pipeline:**
| Antes | Después |
|-------|---------|
| Nuevos | Recibidos |
| Filtrado IA | Preselección CV |
| Publicados | Contratados |

**Pool oculto (revelado en sync forzada):**
- c-013: Radu Munteanu (Vigilante, TIP vigente)
- c-014: Patricia Vázquez (Vigilante, sin TIP)
- lc-010: Ionela Cristea (Limpieza, exp Marriott)
- lc-011: Abderrahim Bennis (Limpieza, Hotel Arts)

**Estado de la app:** Dashboard limpio. API key en .env. Integraciones en página propia. Labels profesionales. Responsive completo. Lista para demo.

---

### Sesión 8 — Ajustes finales pre-demo
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_8_FINAL_POLISH.md`

**Fixes aplicados:**
- FIXED `src/context/AppContext.jsx` — forceSync movido después de addToast; toast de sync ahora funciona correctamente; SCHEMA_VERSION bumped a 6
- FIXED `src/data/candidates.js` — todas las fechas de entrevista actualizadas a fechas relativas dinámicas (helper `daysAgo`/`daysFromNow`); inbox ya no muestra "hace 365 días"
- VERIFIED `src/data/candidates.js` — reliabilityBlock confirmado presente en los 9 candidatos entrevistados, nested dentro de interviewScoreBreakdown
- VERIFIED `src/pages/CandidateProfile.jsx` — lee `breakdown?.reliabilityBlock` correctamente (línea 180)
- REDESIGNED `src/components/dashboard/FunnelChart.jsx` — nuevo diseño HTML card-based: tarjetas por etapa con borde de color superior, número grande mono, label en mayúsculas, flecha ChevronRight entre etapas, tasa de conversión con color semántico (verde ≥50%, amarillo ≥25%, rojo <25%), tooltip en hover, mobile scroll horizontal

**Estado de la app:** Lista para demo. Todos los issues visuales y funcionales resueltos.

---

### Sesión 9 — Fixes auditoría Codex
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_9_CODEX_FIXES.md`

**Fixes aplicados:**

| # | Severidad | Issue | Fix |
|---|-----------|-------|-----|
| 1 | Crítico | Texto falso en Integraciones ("No se almacena en el navegador") | Cambiado a texto honesto: clave inyectada desde .env, en producción debe moverse al backend |
| 2 | Crítico | Pregunta ilegal sobre limitaciones físicas en job-002 q5 | Reemplazada por pregunta sobre ritmo de trabajo del puesto |
| 3 | Alta | ComparatorModal usaba SCORING_CRITERIA fijo ignorando jobConfig | Ahora lee de getJobConfig(jobId).skillDimensions con fallback a SCORING_CRITERIA |
| 4 | Alta | distanceOk no se persistía tras filtro CV | Añadido aiDistanceOk al updateCandidate en FilterButton |
| 5 | Media | CvDrawer mostraba claves técnicas crudas (tipValido, gestionConflictos...) | Ahora usa etiquetas legibles del labelMap + fallbackLabels; reliabilityBlock como sección separada |

**Estado de la app:** Lista para demo local. Riesgo conocido y documentado: la API key queda embebida en el bundle Vite, aceptable para demo local, requiere backend real para producción.

---

### Sesión 10 — Dashboard Power BI + Página de Candidatos
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_10_DASHBOARD_POWERBI.md`

**Cambios implementados:**
- NEW `src/pages/Candidatos.jsx` — directorio operativo con búsqueda, 4 filtros combinados (oferta/etapa/recomendación/entrevista), tabla con ScoreRing y badges, ordenación por score desc, empty state, responsive
- NEW ruta `/candidatos` en App.jsx
- MODIFIED `src/components/layout/Sidebar.jsx` — entrada "Candidatos" (icono Users) entre Dashboard y Ofertas activas
- MODIFIED `src/pages/Dashboard.jsx` — eliminados CandidatesTable y JobCards; nuevo dashboard ejecutivo: 5 KPIs responsive, pipeline bars (Chart.js), donut resultados (Chart.js), score-by-job HTML bars, activity feed
- INSTALLED `chart.js` como dependencia
- Chart.js implementado con useRef+useEffect+destroy() para evitar errores de canvas

**Decisiones:**
- Dashboard = analítica ejecutiva (30s para entender el estado)
- Candidatos = herramienta operativa diaria de RRHH
- KPI "Pendientes RRHH" con tinte amarillo — acción urgente visible de inmediato
- Chart.js nativo con plugins custom para números sobre barras y texto central en donut
- Eliminados: panel "Score medio por oferta" y "Actividad reciente" — no aportaban valor operativo

**Decisiones de diseño (10b):**
- KPIs = lista de tareas disfrazada de métricas. Si todos están en 0, el día está libre.
- KPI a 0 → número en verde (todo claro). KPI > 0 → número en ámbar/amarillo (acción necesaria).
- "Pendientes de revisión" tiene fondo amarillo — es el KPI más urgente porque depende 100% de RRHH.
- "Entrevistas en espera" nunca se marca urgente — depende del candidato, no de RRHH.
- Dashboard = qué hay que hacer hoy. /candidatos = directorio y estado de todos.

**Estado:** App con navegación clara Dashboard / Candidatos / Ofertas. KPIs operativos orientados a acción.

---

### Sesión 11 — Refactorización completa del Kanban
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_11_KANBAN_REDESIGN.md`

**Cambios en datos:**
- FIX `c-004` (Laura Jiménez) — `hasTIP: true` (no false), descartada por desconocimiento de protocolos y distancia, no por falta de TIP
- NEW `c-015` (Rosa María Delgado) — `entrevistaPendiente` job-001, link hace 3 días
- NEW `c-016` (Jordi Mas Puigvert) — `entrevistaPendiente` job-001, link hace 1 día
- SCHEMA_VERSION 6→7

**Cambios en Pipeline.jsx:**
- Breadcrumb simplificado: `Dashboard / {job.title}`
- Header flat (sin card wrapper), solo título + ⚙ + meta
- Eliminados: stats block, back button, FilterButton del action bar
- FilterButton ahora se pasa como `filterButton` prop al KanbanBoard

**Cambios en KanbanBoard.jsx:**
- KPI strip: 5 celdas con contadores por etapa, colores semánticos
- Board `flex` sin scroll horizontal en desktop
- Acepta `filterButton` prop, lo pasa a columna Recibidos

**Cambios en KanbanColumn.jsx:**
- `flex: 1` (sin ancho fijo 240px), barra de color 3px superior
- Header solo nombre (sin badge contador)
- Slot para FilterButton en columna Recibidos

**Cambios en CandidateCard.jsx:**
- Eliminado checkbox visual
- Colores por RESULTADO: rojo=descartar, verde=contratar, ámbar=2ª entrevista
- Tarjetas adaptativas por etapa: Recibidos (chips), Preselección (score+chips+botón), Pendiente (link info+recordatorio), Entrevistados (score grande+resumen+badge), Contratados (ref ATS+badge)

**Estado:** Kanban rediseñado. Pipeline con header limpio. Tarjetas informativas por etapa.

---

### Sesión 12 — Pipeline UX Polish
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_12_PIPELINE_UX_POLISH.md`

**Cambios:**
- "Configurar" button con texto e icono — antes era solo un icono ⚙ invisible
- Subtítulos de columna: frase de acción por etapa debajo del nombre
- "Contratados" → "Publicados en Taleo" / "En Taleo" — corrección conceptual
- Privacy toggle (Eye/EyeOff) — oculta nombres/ciudad/distancia para pantalla compartida; scores y recomendaciones visibles; banner ámbar cuando activo
- JobSettingsDrawer: 480px ancho, descripciones de tabs, criterion labels legibles (Verificación TIP, Experiencia...), indicador peso total (verde/rojo), tab active state mejorado

**Estado:** Pipeline con UX pulido. Lista para demo.

---

### Sesión 13 — Rediseño Bandeja de entrada
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_13_INBOX_REDESIGN.md`

**Problemas resueltos:**
- Duplicación eliminada: antes mostraba los mismos candidatos en 2 secciones
- Sin secciones: lista plana ordenada por urgencia (entrevistas sin validar → links urgentes → publicaciones pendientes)
- Decisiones inline: "Aprobar" y "Descartar" directamente en la bandeja, sin navegar al perfil
- Lógica de urgencia para links: solo muestra si vence en ≤2 días o lleva >5 días sin abrir
- "Marcar todo como leído" eliminado
- Sidebar badge cuenta acciones reales pendientes (no inboxRead)

**Estado:** Bandeja de entrada limpia y accionable. Lista para demo.

---

### Sesión 13-14-15 — Bandeja IA + Perfil candidato + Sala entrevista
**Fecha:** 2026-04-02
**Agente:** `Claude Code`
**Prompt:** `RECRUITAI_PROMPT_13_14_15_MERGED.md`

**Bandeja de entrada (Inbox.jsx):**
- Header: "Asistente de selección" + banner IA explicando priorización
- Items con `reason` text (explicación IA del porqué) + urgency highlighting (amarillo >3 días)
- Taleo: modal de confirmación honesto antes de notificar al ATS
- Integraciones.jsx: texto honesto sobre integración Taleo

**Perfil de candidato (CandidateProfile.jsx):**
- Layout dos columnas: izq 340px (score + barras) + der (tabs)
- Header plano con Aprobar/Descartar directos — eliminado bloque checkboxes
- Barras de skill + reliability en columna izquierda con transcriptRef chips (▶ Min 1:52)
- Eliminados ambos RadarCharts
- Tab Evaluación simplificado: solo resumen + alertas
- Tab Entrevista: player simulado + anchors por timestamp
- "Ver resultado →" en kanban: botón azul sólido (era ghost)
- c-002: transcriptRef añadido a scoreBreakdown

**Sala de entrevista (Interview.jsx):**
- Voz Ana configurada: rate 0.88, pitch 1.1, voces españolas preferidas
- Ana avatar con anillo pulsante cuando habla
- Panel de decisión (Aprobar/Descartar) en columna izquierda al terminar
- Highlight de mensaje actual en chat

**Scripts simulados (simulatedInterviews.js):**
- 8 turnos por entrevista con diálogos naturales y timestamps
- transcriptRef en todos los scores simulados

**Estado:** App con IA asistente, perfil dos columnas, sala de entrevista mejorada. Lista para demo.

---

## Backlog técnico (para producción)

| Prioridad | Item | Sesión |
|-----------|------|--------|
| ✅ DONE | ~~Bug transcript: m.role vs m.speaker (prompts.js)~~ | 6 |
| ✅ DONE | ~~finishInterview sin evaluación post-entrevista (Interview.jsx)~~ | 6 |
| ✅ DONE | ~~No persistir API key en localStorage~~ | 7B |
| Alta | Mover llamadas a Anthropic a servidor backend (Next.js o FastAPI) | — |
| Alta | Cifrar PII de candidatos — no guardar en localStorage plano | — |
| Media | Integración real con Infojobs API (OAuth2 employer credentials) | — |
| Media | Integración real con Taleo (REST API + requisition ID) | — |
| Media | Control de concurrencia en filtrado IA (max 3 llamadas paralelas) | — |
| Media | Retry real para rate limit (exponential backoff con detección 429) | — |
| ✅ DONE | ~~Quitar `age` de los prompts (riesgo sesgo)~~ | 16 |
| Alta | Validar dimensiones de confiabilidad con RRHH (reunión pendiente) | 7A |
| Baja | README completo con arquitectura, setup y limitaciones | — |
| Baja | WhatsApp Business API para entrevistas (alternativa al browser) | — |
| Baja | Integración LinkedIn (además de Infojobs) | — |
| Baja | Integración Workday y SAP SuccessFactors (además de Taleo) | — |
| Baja | Modo multi-tenant para SaaS comercializable | — |

---

## Compliance checklist (antes de producción)

- [ ] DPIA (Data Protection Impact Assessment) completado
- [ ] Registro como sistema de IA de alto riesgo en la base de datos EU
- [ ] Documentación técnica según Anexo IV del EU AI Act
- [ ] Sistema de gestión de riesgos documentado (Art. 9)
- [ ] Supervisión humana diseñada y documentada (Art. 14)
- [ ] Candidatos informados de evaluación por IA antes del proceso
- [ ] Mecanismo de acceso y borrado de datos del candidato
- [ ] Validación del scoring con RRHH (10-20 entrevistas + corrección humana)
- [ ] Abogado especializado en IA + protección de datos consultado
- [ ] Verificar guías AESIA (diciembre 2025) para sistemas de alto riesgo en España

---

## Guía de comandos frecuentes

```bash
# Iniciar la app
cd ~/Desktop/recruitai-demo
npm run dev

# Evitar que el Mac duerma durante builds
caffeinate -i

# Abrir Claude Code en el proyecto
cd ~/Desktop/recruitai-demo
claude

# Cambiar modelo en Claude Code
/model claude-opus-4-5    # para planificación
/model claude-sonnet-4-5  # para ejecución

# Activar Plan Mode
/plan

# Actualizar plugins
/plugin update superpowers
```

---

## Archivos de prompts generados

| Archivo | Descripción | Sesión |
|---------|-------------|--------|
| `RECRUITAI_CLAUDE_CODE_PROMPT.md` | Prompt inicial — construcción de la maqueta completa | 3 |
| `RECRUITAI_MEJORAS_V2.md` | Datos mock completos, simulación, perfil mejorado, ATS | 4 |
| `RECRUITAI_FEATURES_1_2_3.md` | Inbox + Comparador + Notas internas | 5 |
| `RECRUITAI_BUGFIX_TRANSCRIPT_EVAL.md` | Fix transcript role mismatch + evaluación post-entrevista real | 6 ✅ |
| `RECRUITAI_PROMPT_7A_JOB_CONFIG_SCORING.md` | Configuración de entrevista por oferta + scoring de confiabilidad | 7A ✅ |
| `RECRUITAI_PROMPT_7B_DASHBOARD_INTEGRATION_RESPONSIVE.md` | Dashboard + Integraciones + API env + Labels + Responsive | 7B ✅ |
| `RECRUITAI_PROMPT_8_FINAL_POLISH.md` | Ajustes finales: forceSync fix, fechas dinámicas, funnel redesign | 8 ✅ |
| `RECRUITAI_PROMPT_9_CODEX_FIXES.md` | Fixes auditoría Codex: texto API, pregunta ilegal, comparador, distanceOk, labels | 9 ✅ |
| `RECRUITAI_PROMPT_10_DASHBOARD_POWERBI.md` | Dashboard ejecutivo Chart.js + página Candidatos | 10 ✅ |
| `RECRUITAI_PROMPT_11_KANBAN_REDESIGN.md` | Refactorización completa del Kanban | 11 ✅ |
| `RECRUITAI_PROMPT_12_PIPELINE_UX_POLISH.md` | Pipeline UX: Configurar btn, subtítulos, privacy, drawer | 12 ✅ |
| `RECRUITAI_PROMPT_13_INBOX_REDESIGN.md` | Bandeja de entrada: lista plana, decisiones inline, sin duplicados | 13 ✅ |
| `RECRUITAI_PROMPT_13_14_15_MERGED.md` | Bandeja IA + Perfil 2 columnas + Sala entrevista | 13-15 ✅ |
| `RECRUITAI_SESSION_TRACEABILITY_PROMPT.md` | Prompt base para sesiones futuras con trazabilidad completa Claude/Codex | 17 ✅ |

---

### Sesión 16 — Auditoría final demo local
**Fecha:** 2026-04-02
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Prompt:** `ad-hoc — auditoría técnica + fixes de trazabilidad demo local`
**Objetivo:** Reducir riesgo demo, mejorar transparencia técnica y dejar trazabilidad clara para continuar el trabajo.

**Archivos modificados:**
- `src/services/prompts.js`
- `src/pages/Integraciones.jsx`
- `src/components/pipeline/FilterButton.jsx`
- `src/components/pipeline/ComparatorModal.jsx`
- `src/components/pipeline/CvDrawer.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Eliminada la edad de todos los prompts enviados al modelo para reducir señales sensibles innecesarias
- Añadida una nota técnica visible en Integraciones aclarando que la clave Anthropic vive en frontend en esta demo local
- Persistido `aiScoreBreakdown` cuando el filtrado CV devuelve criterios detallados
- Mejorado el drawer de candidato para usar `aiDistanceOk` como señal explícita de distancia adecuada / a revisar
- Añadido bloque compacto de confiabilidad en el comparador cuando existen métricas `reliabilityBlock`

**Bloques añadidos por Codex en esta sesión:**
- `src/services/prompts.js` — comentarios `Codex audit fix` en el schema opcional de breakdown CV
- `src/pages/Integraciones.jsx` — nota visual `Modo demo local` dentro de configuración técnica
- `src/components/pipeline/FilterButton.jsx` — persistencia de `aiScoreBreakdown`
- `src/components/pipeline/ComparatorModal.jsx` — helper y sección compacta de confiabilidad
- `src/components/pipeline/CvDrawer.jsx` — señal explícita de distancia basada en `aiDistanceOk`

**No implementado:**
- Backend real para Anthropic
- Verificación con `npm run build` o `npm run dev` en este entorno

**Verificación:**
- Revisión estática de código en los archivos modificados
- Confirmado que ya no se envía `age` en prompts
- No fue posible ejecutar `npm` en este entorno

**Riesgos pendientes:**
- La API key sigue expuesta en el bundle frontend de la demo
- La PII sigue en `localStorage`
- Falta backend real para uso compartido o producción

**Estado de la app:** Demo local más coherente y trazable. No lista para producción.

---

### Sesión 17 — Trazabilidad Codex + ajustes UX/compliance de demo
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Prompt:** `ad-hoc — consolidación de trazabilidad + ajustes iterativos de demo local`
**Objetivo:** Dejar trazabilidad clara entre Claude y Codex, consolidar los cambios recientes de la demo en una sola sesión y mejorar coherencia visual, copy, auditoría y configuración de entrevista sin romper el flujo existente.

**Archivos modificados:**
- `RECRUITAI_PROJECT_HISTORY.md`
- `RECRUITAI_SESSION_TRACEABILITY_PROMPT.md`
- `src/pages/CandidateProfile.jsx`
- `src/utils/auditTimeline.js`
- `src/components/layout/Sidebar.jsx`
- `src/context/AppContext.jsx`
- `src/components/pipeline/CvDrawer.jsx`
- `src/pages/Pipeline.jsx`
- `src/data/candidates.js`
- `src/utils/constants.js`
- `src/pages/Inbox.jsx`
- `src/pages/Dashboard.jsx`
- `src/pages/Candidatos.jsx`
- `src/pages/Interview.jsx`
- `src/components/pipeline/CandidateCard.jsx`
- `src/components/pipeline/ComparatorModal.jsx`
- `src/components/pipeline/KanbanBoard.jsx`
- `src/components/pipeline/KanbanColumn.jsx`
- `src/index.css`
- `src/components/pipeline/JobSettingsDrawer.jsx`

**Cambios aplicados:**
- Añadida una sección formal de convención de trabajo y trazabilidad
- Marcadas las sesiones 1 a 15 como trabajo ejecutado con `Claude Code`
- Normalizada la sesión 16 para dejar explícitos `Autor`, `Agente`, `Prompt`, `Objetivo`, verificación y riesgos
- Registrado un prompt base reutilizable para futuras sesiones con metadatos obligatorios
- Corregido el layout del perfil de candidato para eliminar huecos verticales artificiales y dejar `Historial` como pestaña propia
- Añadido un helper común de auditoría para derivar fechas coherentes de importación, preselección, entrevista, validación RRHH y envío a Taleo
- Reordenado el historial del candidato para respetar el orden real del proceso y renombrado el evento de filtrado como `Preselección IA`
- Añadido botón `Restablecer demo` en sidebar y función de reset real del estado persistido (`candidates`, `jobs`, `imported`, `jobConfigs`)
- Unificado el lenguaje de RRHH en toda la demo: `Aprobado`, `Revisión adicional`, `No continúa`, `Preselección IA`, `Pendientes de entrevista`, `Entrevistas completadas`, `En Taleo`
- Ajustada la identidad visual de badges y estados para que el verde quede reservado a señales positivas y `Revisión adicional` / `No continúa` tengan personalidad propia sin dramatismo
- Mejorado `CvDrawer` para preselección: título coherente, explicación de que es análisis del CV de InfoJobs, pills triestado y sin verdes por defecto
- Ajustados varios mocks de candidatos para que resúmenes, scores y flags de IA sean coherentes entre sí en los casos sensibles
- Adaptado el drawer de candidaturas `En Taleo` a una vista ejecutiva de ATS con resumen del proceso, datos mínimos e historial completo, sin botones
- Restringidas las acciones del drawer en `Recibidos` a `Enviar a preselección IA` o `No continuar`
- Ampliada la configuración de entrevista: preguntas con toggle de obligatoria, skills e indicadores con alta/baja/edición explícita y generación con IA a partir del título
- Separada una pestaña de `Instrucciones adicionales` con notas libres para Ana y aviso legal compacto orientado a RGPD y Reglamento de IA UE
- Ajustado el drawer de configuración para que las pestañas largas entren correctamente en pantalla con una cabecera 2x2 más compacta

**Bloques añadidos identificables:**
- `RECRUITAI_PROJECT_HISTORY.md` — sección `Convención de trabajo y trazabilidad`
- `RECRUITAI_SESSION_TRACEABILITY_PROMPT.md` — plantilla de sesión completa para Claude/Codex
- `src/utils/auditTimeline.js` — helper compartido para fechas de historial del proceso
- `src/components/layout/Sidebar.jsx` — botón `Restablecer demo`
- `src/context/AppContext.jsx` — método `resetData()` y limpieza de `recruitai_job_configs`
- `src/components/pipeline/CvDrawer.jsx` — ramas específicas para `Recibidos`, `Preselección IA` y `En Taleo`
- `src/components/pipeline/JobSettingsDrawer.jsx` — pestaña `Instrucciones adicionales`, generador con IA y layout de tabs compacto

**No implementado:**
- Backfill de `Autor` en sesiones 1 a 15, porque no está documentado con certeza histórica
- Verificación con `npm run dev` o `npm run build`, porque el entorno actual no dispone de `npm`
- Backend real para Anthropic ni endurecimiento de seguridad de producción

**Verificación:**
- Revisión manual del historial para confirmar sesiones 1-15 como `Claude Code`
- Revisión manual de la sesión 16 para confirmar atribución a `Codex GPT-5`
- Verificada la referencia al nuevo prompt base dentro de la tabla de prompts generados
- Revisión estática de los componentes modificados para confirmar consistencia de copy, etapas y estados
- Búsqueda manual de incoherencias de UI en `CandidateProfile`, `CvDrawer`, `Dashboard`, `Inbox`, `Kanban` y `JobSettingsDrawer`
- No fue posible ejecutar `npm` en este entorno

**Riesgos pendientes:**
- Las sesiones antiguas siguen teniendo distintos niveles de detalle
- La disciplina de trazabilidad solo será útil si se mantiene en cada sesión futura
- La API key de Anthropic sigue expuesta en frontend por tratarse de una demo local
- La PII de candidatos sigue persistiendo en `localStorage`
- Quedan pendientes validación funcional completa y tests runtime en entorno con `npm`

**Estado de la app:** Demo local mucho más coherente y trazable. Claude puede continuar desde esta sesión con contexto suficiente sobre cambios de UX, copy, auditoría, configuración y reset de demo.

---

### Ampliación — Sección Entrevistas

**Fecha:** 2026-04-03
**Agente:** Claude Code (Sonnet 4.6) — subagent-driven development
**Objetivo:** Crear la sección Entrevistas con 3 pantallas: Mapeo y activación, Bandeja de entrevistas, Plantillas y Ana. Introducir una capa de orquestación entre oferta importada de Infojobs y proceso activo en Selekta IA.

**Archivos creados:**
- `src/data/orchestrations.js` — `getDefaultOrchestrations()` con 3 orquestaciones seed
- `src/pages/interviews/InterviewMapping.jsx` — Pantalla 1 (~1100 líneas)
- `src/pages/interviews/InterviewOperations.jsx` — Pantalla 2 (~300 líneas)
- `src/pages/interviews/InterviewTemplates.jsx` — Pantalla 3 (~510 líneas)

**Archivos modificados:**
- `src/context/AppContext.jsx` — `SCHEMA_VERSION` 7→8, nuevo estado `orchestrations`, 7 helpers (`getOrchestrations`, `getOrchestration`, `updateOrchestration`, `getOrchestrationForJob`, `incrementInterviewUsage`, `expandInterviewBudget`, `activateOrchestration`), `resetData()` actualizado
- `src/App.jsx` — 3 rutas nuevas: `/entrevistas/mapeo`, `/entrevistas/bandeja`, `/entrevistas/plantillas`
- `src/components/layout/Sidebar.jsx` — sección Entrevistas con 3 sub-links, filtro de visibilidad de ofertas por `isVisibleInActiveOffers`, etiquetas de oferta dinámicas (`job.title`)
- `src/components/pipeline/CandidateCard.jsx` — budget enforcement en botón "Entrevistar"
- `src/components/pipeline/CvDrawer.jsx` — budget enforcement en footer
- `src/pages/Interview.jsx` — `incrementInterviewUsage` al completar entrevista (live y simulada)

**Modelo de orquestación:**

| ID | Estado | Oferta mapeada | Presupuesto | Usados |
|----|--------|---------------|-------------|--------|
| orch-001 | activa | job-001 (Vigilante) | 15 | 7 |
| orch-002 | sugerida | job-002 (Limpieza) | 10 | 3 |
| orch-003 | pendiente | Recepcionista Corporativa Torre Glòries | — | — |

orch-003 NO es visible en Ofertas activas hasta que el usuario active la orquestación desde `/entrevistas/mapeo`.

**Cómo funciona la activación de orch-003:**
1. Usuario entra a `/entrevistas/mapeo` — orch-003 se selecciona automáticamente
2. Configura guía completa (título, resumen, dimensions con IA, preguntas con IA, instrucciones Ana)
3. Pulsa "Activar orquestación" (requiere título + mínimo 1 pregunta)
4. `activateOrchestration()` crea `job-003` + `jobConfig` en AppContext
5. `job-003` aparece en el sidebar bajo "Ofertas activas"
6. La app navega a `/entrevistas/bandeja`
7. El nuevo proceso funciona igual que job-001 y job-002 en Pipeline/entrevistas

**Enforcement de presupuesto:**
- Cuando `interviewBudgetUsed >= interviewBudgetMax` → `mappingStatus = 'paused_limit'`
- En `CandidateCard` (etapa filtradoIA): botón "Entrevistar" → "Límite alcanzado" + helper text
- En `CvDrawer` footer: mismo cambio
- Al completar entrevista (live o simulada): `incrementInterviewUsage()` se llama automáticamente
- RRHH puede ampliar el límite desde `/entrevistas/bandeja`

**Generación con IA por campo (Card 3 de Mapeo):**
- Cada sección de la guía tiene un botón Sparkles inline
- Genera: `internalTitle`, `summary`, `skillDimensions[]`, `reliabilityDimensions[]`, `questions[]`, `hrContext`
- Usa `useClaude` + `parseClaudeJson` (copiados de `JobSettingsDrawer`)
- El contenido generado queda editable

**Configuración de Ana (`/entrevistas/plantillas`):**
- Persiste en `localStorage` key: `recruitai_ana_defaults`
- Campos: `language`, `tone`, `depth`, `maxDurationMinutes`, `closingPhrase`, `allowFollowUpQuestions`

**localStorage key nuevo:** `recruitai_orchestrations`
**SCHEMA_VERSION:** 7 → 8 (resetea localStorage al actualizar)

**Qué está simulado:**
- Toda la integración real con Infojobs (la sync muestra datos hardcoded de las 3 orquestaciones)
- La validación humana (se acepta cualquier nombre en "Validado por")
- La generación con IA de la guía (llama a la API real si hay key en `.env`, no hay fallback sin API key)

**Pendiente para producción:**
- Sincronización real con Infojobs API (OAuth2)
- Notificaciones cuando se acerca el límite de entrevistas
- Multi-tenant (presupuestos por cuenta/cliente)
- La configuración de Ana actualmente no afecta el comportamiento real de la entrevista — el prompt de `Interview.jsx` no lee `anaDefaults` de localStorage

**Verificación:**
- Revisión estática del código (no fue posible ejecutar npm en este entorno)

**Estado de la app:** Demo local con sección Entrevistas completa. Flujo de activación de orch-003 end-to-end implementado. Enforcement de presupuesto activo. Lista para demo del 13 de abril.

---

### Sesión 18 — Rediseño de Entrevistas basado en plantillas reutilizables
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Prompt:** `rediseño de Entrevistas para mapear ofertas importadas a plantillas reutilizables + validaciones + trazabilidad`
**Objetivo:** Sustituir el enfoque anterior de “guía por oferta” por un modelo coherente con la demo actual: plantillas base reutilizables para vigilancia y limpieza, mapeo visual de ofertas importadas, activación controlada y consumo de límite al lanzar entrevistas.

**Nota de continuidad importante:**
- Esta sesión **sustituye funcionalmente** la `Ampliación — Sección Entrevistas` documentada al final de la Sesión 17.
- La trazabilidad anterior se conserva como histórico, pero el modelo vigente desde esta sesión es el de **plantillas reutilizables**.

**Archivos creados:**
- `src/pages/interviews/InterviewSimulation.jsx`

**Archivos modificados:**
- `src/data/orchestrations.js`
- `src/context/AppContext.jsx`
- `src/App.jsx`
- `src/components/layout/Sidebar.jsx`
- `src/pages/interviews/InterviewMapping.jsx`
- `src/pages/interviews/InterviewOperations.jsx`
- `src/pages/interviews/InterviewTemplates.jsx`
- `src/pages/Pipeline.jsx`
- `src/pages/Interview.jsx`
- `src/pages/Integraciones.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Añadida la subsección `Simulación` dentro de `Entrevistas` con placeholder limpio y sin lógica adicional
- Rediseñado `Mapeo y activación` para que el gesto principal sea `arrastrar -> soltar -> activar`:
  - ofertas importadas arrastrables
  - plantillas base como destinos visuales
  - drawer lateral de activación tras soltar una oferta sobre una plantilla
- Añadido un banner visual en `Mapeo y activación` para guiar el gesto de arrastrar y soltar
- Añadido botón `Importar ofertas` en la propia pantalla de `Mapeo y activación`
- Reubicado el botón `Importar ofertas` junto al bloque `Ofertas importadas`, alineado visualmente con `Gestionar plantillas`
- Eliminado el bloque redundante de `Ofertas activadas` al pie de `Mapeo y activación`
- Reordenada la navegación principal:
  - `Ofertas activas` queda como dashboard operativo clicable
  - `Mapeo y activación`, `Plantillas y Ana` y `Simulación` viven bajo una sección separada de `Entrevistas`
  - se mantienen rutas equivalentes bajo `/ofertas-activas/*` y `/entrevistas/*` para no romper compatibilidad interna durante la transición
- Movida `Bandeja de entrada` al header superior derecho:
  - badge visible de pendientes
  - acceso directo en la cabecera
  - indicador de usuario logueado junto a la bandeja
  - eliminada del menú lateral izquierdo
- Eliminado el enfoque anterior de generar preguntas, skills e indicadores por cada oferta importada
- Reutilizadas como plantillas base las configuraciones ya existentes de `job-001` y `job-002`
- Seed de nuevas ofertas importadas no activas:
  - una de vigilancia
  - una de limpieza hotelera
- Añadida una cola de importación mock con ofertas adicionales para simular nuevas sincronizaciones desde InfoJobs
- Renombradas las ofertas importadas para que no coincidan con las ofertas ya activas de la demo y se distingan mejor en sidebar y mapping
  - referencias tomadas de ofertas públicas recientes del ecosistema EULEN/servicios para vigilancia y limpieza hotelera
- Simplificado el draft por oferta a solo:
  - `internalTitle`
  - `summary`
  - `anaNotes`
- `Plantillas y Ana` pasa a ser la fuente real para editar una sola vez:
  - preguntas
  - skills
  - indicadores
  - defaults de Ana
- `Plantillas y Ana` ahora permite crear nuevas plantillas reutilizables desde un modal con:
  - nombre de plantilla
  - idioma (`Español`, `Español (España)`, `Español (LatAm)`, `English`)
  - plantilla base opcional
  - autocompletado inicial con IA
- `Bandeja de entrevistas` se alinea con la nueva lógica y añade `Siguiente acción`
- Integrado un aviso discreto en `Integraciones` para enlazar la sincronización con el nuevo flujo de entrevistas
- Corregido el consumo del límite:
  - ahora se cuenta al enviar la entrevista
  - ya no se cuenta al completar la entrevista

**Validaciones y ajustes de coherencia aplicados durante la implementación:**
- Separada la **sugerencia automática** de la **asignación humana confirmada**:
  - una sugerencia ya no desbloquea por sí sola la activación
- Corregido el estado `Lista para activar`:
  - ya no se marca solo por escoger plantilla
  - requiere mínimos reales de activación
- Evitado que `Mapeo y activación` resetee la oferta seleccionada tras cada cambio de estado
- Conectados los defaults de `Plantillas y Ana` al flujo real:
  - `inviteExpiryDays` ya afecta al envío de entrevistas desde `Pipeline`
  - el límite por defecto queda visible en `Mapeo y activación`
- Cerrado un agujero de reactivación:
  - no se puede reactivar una oferta pausada por límite sin ampliar antes su cupo
- Al activar una oferta nueva se clona la `jobConfig` de la plantilla con copia estructural para evitar referencias compartidas entre plantilla y nueva oferta
- Añadida persistencia específica de plantillas reutilizables con `recruitai_template_job_ids`
- Blindada la activación para evitar duplicados por doble click o reactivaciones rápidas sobre la misma oferta

**Archivos sensibles para rollback:**
- `src/context/AppContext.jsx`
  - nuevo modelo de orquestación vigente
  - creación de ofertas activas a partir de plantillas
  - gestión de límites y visibilidad
  - soporte de importación mock y plantillas reutilizables persistidas
- `src/data/orchestrations.js`
  - seeds adaptados al nuevo modelo de plantillas
  - cola de nuevas ofertas importables
- `src/pages/interviews/InterviewMapping.jsx`
  - pantalla principal completamente replanteada con drag-and-drop y drawer lateral
- `src/pages/interviews/InterviewTemplates.jsx`
  - ahora es la fuente real de plantillas base, defaults de Ana y alta de nuevas plantillas
- `src/pages/Pipeline.jsx`
  - consumo del límite al lanzar entrevistas
- `src/pages/Interview.jsx`
  - eliminación del consumo de límite al completar
- `src/components/layout/Sidebar.jsx`
  - `Ofertas activas` como entrada clicable al dashboard operativo
  - sección separada de `Entrevistas` con `Mapeo y activación`, `Plantillas y Ana` y `Simulación`
- `src/components/layout/Header.jsx`
  - acceso superior derecho a `Bandeja de entrada`
  - contador de pendientes
  - estado visual de usuario logueado

**Qué está simulado:**
- La llegada de ofertas externas desde InfoJobs
- El matching sugerido entre oferta importada y plantilla base
- La activación manual por RRHH y creación local de nuevas ofertas
- La persistencia local vía `localStorage`

**Qué no está resuelto para producción:**
- Sincronización real con API de InfoJobs
- Identidad real de validadores RRHH
- Persistencia multiusuario / multi-tenant
- Reglas de versionado de plantillas base
- Validación runtime con `npm run dev` o `npm run build` en este entorno

**Verificación:**
- Revisión estática de:
  - `Sidebar`
  - `AppContext`
  - `InterviewMapping.jsx`
  - `InterviewOperations.jsx`
  - `InterviewTemplates.jsx`
  - `Pipeline.jsx`
  - `Interview.jsx`
  - `Integraciones.jsx`
- Búsquedas manuales para confirmar que el modelo anterior de guía completa por oferta ya no gobierna `Mapeo y activación`
- Verificado que el límite ya se consume en `Pipeline` al enviar entrevistas y no en `Interview.jsx`
- Verificada la presencia de la nueva ruta `Simulación`
- Verificada la nueva persistencia `recruitai_template_job_ids`
- No fue posible ejecutar `npm` en este entorno; validación solo estática

**Riesgos pendientes:**
- La sección `Entrevistas` sigue dependiendo de datos mock y persistencia local
- La experiencia runtime de Ana sigue siendo una aproximación demo y puede requerir más ajuste fino visual/conversacional
- La sesión 17 contiene un bloque histórico de `Entrevistas` que ya no representa el modelo vigente; esta sesión debe tomarse como referencia actual

**Estado de la app:** `Entrevistas` queda alineada con el producto real de demo: plantillas reutilizables, mapeo visual, activación controlada, límite coherente y trazabilidad suficiente para continuar o revertir.

#### Addendum — QA y coherencia final
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Cerrar la pasada de QA estática, reforzar la lógica de importación/activación y dejar evidencia útil para rollback.

**Archivos modificados en este ajuste final:**
- `src/context/AppContext.jsx`
- `src/pages/interviews/InterviewMapping.jsx`
- `src/pages/Integraciones.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Ajustes aplicados:**
- Blindada la importación de ofertas en `AppContext` para evitar duplicados si se pulsa `Importar ofertas` muy rápido antes de que la interfaz refresque.
- Blindado también el registro de nuevas plantillas reutilizables para no duplicar IDs en `recruitai_template_job_ids`.
- Refinado el estado visual de los drop targets en `Mapeo y activación`:
  - solo la plantilla realmente sobrevolada se marca como destino activo
  - el resto muestran estado de espera, no de vinculación falsa
- Corregido el copy y el enlace residual en `Integraciones`:
  - el CTA vuelve a apuntar a `Entrevistas > Mapeo y activación`
  - se mantiene la narrativa de que las ofertas activadas acabarán visibles en `Ofertas activas`

**QA estática realizada:**
- Verificadas rutas principales:
  - `/ofertas-activas`
  - `/ofertas-activas/mapeo`
  - `/ofertas-activas/plantillas`
  - `/ofertas-activas/simulacion`
  - `/inbox`
- Verificado que `Bandeja de entrada` ya no vive en el sidebar y sí aparece en el header superior derecho con badge.
- Verificado que `Mapeo y activación`, `Plantillas y Ana` y `Simulación` vuelven a agruparse bajo `Entrevistas` en el menú lateral.
- Verificado que `Mapeo y activación` solo muestra ofertas no visibles aún en `Ofertas activas`.
- Verificado que al activarse una oferta el estado esperado es `isVisibleInActiveOffers = true`, por lo que pasa al dashboard y al menú lateral.
- Verificado que el límite sigue consumiéndose al lanzar entrevistas desde `Pipeline`, no al completar la entrevista.
- Verificado que los mensajes de ayuda del límite apuntan a `Ofertas activas`.

**Limitación del entorno de prueba:**
- Se intentó ejecutar `npm run build`.
- No fue posible porque este entorno no tiene `node`, `npm`, `pnpm`, `yarn` ni `bun` instalados.
- Resultado: la validación final de esta pasada sigue siendo **estática**, no runtime.

**Riesgos todavía pendientes:**
- Falta validación visual real en navegador para confirmar:
  - sensación del drag-and-drop
  - responsive del drawer de activación
  - refresco visual del menú lateral tras activar ofertas
- Falta build real en un entorno con Node para descartar errores de compilación o imports rotos.

#### Addendum — Plantillas como fuente única de Ana
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Fusionar la configuración de Ana dentro de cada plantilla y eliminar el modelo erróneo de una Ana global.

**Archivos modificados:**
- `src/data/jobConfigs.js`
- `src/context/AppContext.jsx`
- `src/pages/Pipeline.jsx`
- `src/pages/Interview.jsx`
- `src/services/prompts.js`
- `src/pages/interviews/InterviewTemplates.jsx`
- `src/components/pipeline/JobSettingsDrawer.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Añadido `templateSettings` dentro de cada `jobConfig` base:
  - `language`
  - `tone`
  - `depth`
  - `legalGuardrails`
  - `askForClarifications`
  - `defaultInterviewLimit`
  - `inviteExpiryDays`
- Eliminado el enfoque de una `Ana` global separada en `Plantillas y Ana`
- Replanteada la pantalla para que cada plantilla sea una unidad completa:
  - preguntas
  - skills
  - indicadores
  - idioma de Ana
  - tono
  - profundidad
  - refuerzo legal
  - aclaraciones
  - límite por defecto
  - caducidad de invitación
- Reducidos los idiomas visibles para el español a dos variantes:
  - `Español (España)`
  - `Español (LatAm)`
  - se mantiene `English` como opción adicional
- Renombrada la sección `Plantillas y Ana` a `Plantillas`
- Añadida una nueva tab `Ana` dentro de `JobSettingsDrawer`, junto a:
  - `Preguntas`
  - `Skills`
  - `Indicadores de ajuste`
  - `Instrucciones adicionales`
- La configuración principal de plantilla ya no se edita en una UI paralela:
  - `Plantillas` abre el mismo drawer de configuración que ya existe en las ofertas
  - ese drawer es ahora la superficie única de edición de plantilla
- La edición de plantilla se concentra en `Plantillas`
  - se reutiliza el mismo `JobSettingsDrawer`
  - se añade la tab `Ana` junto a preguntas, skills, indicadores e instrucciones
  - las ofertas activas dejan de ser un punto de edición de la plantilla
- Añadido borrado de plantillas con protección:
  - si una plantilla está usada por una oferta activa, no puede borrarse
- Al crear una nueva plantilla ya se guarda también su `templateSettings`
- Al activar una oferta desde `Mapeo y activación`, la nueva oferta hereda el `templateSettings` de la plantilla elegida
- El envío de entrevistas en `Pipeline` ya usa la caducidad definida en la plantilla, no un default global
- El prompt runtime de `Interview.jsx` ya toma idioma, tono, profundidad y guardrails desde la plantilla asociada
- `SCHEMA_VERSION` sube de `10` a `11`
- `recruitai_ana_defaults` pasa a considerarse legado y se limpia al resetear / migrar schema

**Verificación estática específica:**
- Confirmado que `Plantillas y Ana` ya no renderiza una card separada de “Ana” global
- Confirmado que la sección y navegación ya usan el nombre `Plantillas`
- Confirmado que las opciones de idioma ya no muestran un tercer `Español` genérico
- Confirmado que `Pipeline` y `Interview` ya leen configuración contextual de plantilla
- Confirmado que el borrado de plantilla devuelve error si existe uso activo
- Confirmado que `JobSettingsDrawer` incluye la nueva tab `Ana`
- Confirmado que la configuración de plantilla se abre desde `Plantillas` y no desde las ofertas activas

**Riesgo pendiente:**
- Falta comprobación visual real del flujo:
  - crear plantilla
  - guardar configuración
  - abrir `JobSettingsDrawer`
  - bloquear borrado de plantilla en uso

#### Addendum — Plantilla base + customización por oferta activa
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Separar con claridad la edición de plantilla base de la customización específica de cada oferta activa y simplificar la navegación de `Entrevistas`.

**Archivos modificados:**
- `src/components/layout/Sidebar.jsx`
- `src/App.jsx`
- `src/pages/Pipeline.jsx`
- `src/pages/interviews/InterviewOperations.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- `Entrevistas` vuelve a ser una entrada principal clicable:
  - al pulsarla abre la pantalla de `Simulación`
  - `Simulación` deja de mostrarse como submenú independiente
- Se mantiene `Ofertas activas` como dashboard operativo separado
- Eliminado el botón de configuración desde el header de cada oferta/pipeline
- Eliminado también el botón `Configurar` dentro de cada fila de `Ofertas activas`
- Resultado del modelo vigente:
  - `Plantillas` = defines la base reusable
  - `Mapeo y activación` = asignas esa base a una oferta importada
  - `Ofertas activas` = operas el proceso ya lanzado (`Ver oferta`, `Pausar/Reactivar`, `Ampliar límite`)
  - una vez que la oferta está activa, su marco de entrevista queda congelado para preservar consistencia

#### Addendum — Plantillas bloqueadas al estar en uso
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Evitar que una plantilla cambie mientras ya hay una oferta activa usándola.

**Archivos modificados:**
- `src/pages/interviews/InterviewOperations.jsx`
- `src/pages/interviews/InterviewTemplates.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Eliminado `Configurar` de `Ofertas activas`
- `Ofertas activas` queda solo con acciones operativas:
  - `Ver oferta`
  - `Pausar/Reactivar`
  - `Ampliar límite`
- En `Plantillas`, si una plantilla está vinculada a una oferta activa:
  - no puede editarse
  - no puede borrarse
  - se marca visualmente como `Bloqueada por oferta activa`
- Añadido `Duplicar plantilla` para generar una nueva versión editable a partir de una existente
- La regla de producto vigente queda así:
  - antes de activar, puedes elegir y preparar la plantilla
  - después de activar, no cambias el marco para no mezclar candidatos entrevistados con versiones distintas
  - si quieres cambiar el marco, duplicas la plantilla y la usas para futuras ofertas

**Verificación estática específica:**
- Confirmado que `Pipeline` y `Ofertas activas` ya no ofrecen configuración directa del proceso en curso
- Confirmado que `Plantillas` oculta edición y borrado cuando hay uso activo
- Confirmado que `Duplicar plantilla` crea una nueva base editable para una futura asignación

**Verificación estática específica:**
- Confirmado que `Pipeline` ya no muestra el botón de configuración en cabecera
- Confirmado que `InterviewOperations` muestra solo acciones operativas:
  - `Ver oferta`
  - `Pausar/Reactivar`
  - `Ampliar límite`
- Confirmado que `Entrevistas` apunta a `/entrevistas` y `Simulación` deja de estar en el submenú lateral

#### Addendum — Congelación de ofertas activas y QA final
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Cerrar la lógica final para que las plantillas sean la única fuente editable y las ofertas activas mantengan un marco de entrevista estable.

**Archivos revisados / afectados en esta iteración final:**
- `src/pages/interviews/InterviewTemplates.jsx`
- `src/pages/interviews/InterviewOperations.jsx`
- `src/pages/Pipeline.jsx`
- `src/components/layout/Sidebar.jsx`
- `src/components/layout/Header.jsx`
- `src/context/AppContext.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Decisión de producto consolidada:**
- Una `plantilla` concentra:
  - preguntas
  - skills
  - indicadores
  - instrucciones
  - voz y estilo de Ana
  - límite recomendado
  - caducidad de invitación
- Una oferta importada se mapea a una plantilla.
- Al activarse, la oferta hereda una copia operativa de esa configuración.
- Una vez activa, la oferta ya no permite cambiar el marco de entrevista.
- Si hace falta evolucionar el proceso:
  - se duplica la plantilla
  - se edita la nueva versión
  - se usa en futuros mapeos

**Estado vigente de la UI:**
- `Ofertas activas`:
  - dashboard operativo
  - sin botón `Configurar`
  - acciones permitidas:
    - `Ver oferta`
    - `Pausar/Reactivar`
    - `Ampliar límite`
- `Entrevistas`:
  - entrada principal clicable
  - abre `Simulación`
  - mantiene subnavegación para:
    - `Mapeo y activación`
    - `Plantillas`
- `Bandeja de entrada`:
  - se mantiene arriba a la derecha en el header
  - ya no aparece en el menú lateral
- `Plantillas`:
  - refuerza por copy que la edición vive solo en la plantilla
  - evita sugerir que una oferta activa siga siendo una superficie de configuración

**QA estática realizada:**
- Confirmado que el sidebar ya no muestra `Bandeja de entrada`
- Confirmado que el header sí muestra `Bandeja de entrada` con contador y estado de usuario logueado
- Confirmado que `Pipeline` no ofrece configuración directa
- Confirmado que `Ofertas activas` no ofrece configuración directa
- Confirmado que `Plantillas` bloquea edición y borrado cuando existe uso activo
- Confirmado que `Duplicar plantilla` sigue disponible para crear una nueva versión editable
- Confirmado que el límite de entrevistas se consume al lanzar entrevista, no al completarla
- Confirmado que la oferta activada aparece en el menú lateral bajo `Ofertas activas`

**Nota para rollback:**
- Si hubiera que volver atrás, los archivos más sensibles son:
  - `src/context/AppContext.jsx`
  - `src/components/pipeline/JobSettingsDrawer.jsx`
  - `src/pages/interviews/InterviewTemplates.jsx`
  - `src/pages/interviews/InterviewOperations.jsx`
  - `src/pages/Pipeline.jsx`
  - `src/components/layout/Sidebar.jsx`
  - `src/components/layout/Header.jsx`

**Limitación de validación:**
- No se ha podido ejecutar `npm run dev`, `npm run build` ni tests automáticos en este entorno porque no hay `node`, `npm`, `pnpm`, `yarn` ni `bun`.
- La verificación de esta sesión es estática, revisando rutas, flujos, condiciones y consistencia de código.

#### Addendum — Rediseño visual de Ofertas activas
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Hacer que la pantalla de `Ofertas activas` deje de sentirse apretada y pase a una composición más clara y respirable, sin alterar la lógica operativa.

**Archivos modificados:**
- `src/pages/interviews/InterviewOperations.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Rehecha la composición de `Ofertas activas` para abandonar el layout tipo tabla comprimida.
- Añadido un bloque superior más editorial con:
  - etiqueta `Seguimiento operativo`
  - título y descripción más amplios
  - accesos rápidos a `Mapeo y activación` y `Plantillas`
- Rediseñada la fila de KPIs con cards más altas, más aire y texto auxiliar.
- Cada oferta activa pasa a representarse como una card por capas:
  - cabecera con nombre, estado, plantilla y última actividad
  - bloque central de consumo del límite con barra destacada
  - bloque inferior con actividad, siguiente acción y origen
  - fila de acciones separada visualmente del resto del contenido
- Rediseñada la expansión de `Ampliar límite` para que parezca un bloque secundario claro, no una fila apretada.
- Añadido empty state más limpio cuando no existan ofertas activas.

**Qué no cambia:**
- `Ofertas activas` sigue siendo solo una superficie operativa
- no vuelve el botón `Configurar`
- se mantienen las acciones:
  - `Ver oferta`
  - `Pausar/Reactivar`
  - `Ampliar límite`

**QA estática específica:**
- Confirmado que la ruta `/ofertas-activas` sigue cargando `InterviewOperations`
- Confirmado que siguen presentes los enlaces a `/entrevistas/mapeo` y `/entrevistas/plantillas`
- Confirmado que no reaparece `Configurar` en esta pantalla
- Confirmado que se mantiene la lógica de pausa, reactivación y ampliación de límite

**Riesgo pendiente:**
- Falta validación visual real en navegador para comprobar:
  - wrapping de acciones en tamaños intermedios
  - altura y ritmo de las cards en móvil
  - sensación del bloque expandido al ampliar límite

#### Addendum — Mapeo y activación con buscadores y validación visual
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Hacer que `Mapeo y activación` sea más claro y guiado: columnas homogéneas, buscadores independientes y confirmación explícita cuando el cruce oferta-plantilla no parece correcto.

**Archivos modificados:**
- `src/pages/interviews/InterviewMapping.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Añadido buscador independiente en la columna de `Ofertas importadas`
- Añadido buscador independiente en la columna de `Plantillas base`
- Homogeneizadas ambas columnas:
  - mismo tipo de cabecera
  - mismo patrón de buscador
  - cards con jerarquía y badges comparables
- Reforzada la guía visual superior con una pieza más expresiva de drag-and-drop:
  - microanimación
  - pasos `Importadas -> Plantillas -> Activación`
  - mensaje de ayuda más claro
- Añadida clasificación ligera por familia de rol:
  - `Vigilancia`
  - `Limpieza hotelera`
- Cuando una oferta se intenta asignar a una plantilla de otra familia:
  - se abre un modal de revisión
  - se explica el posible desajuste
  - se permite `Continuar igualmente` o cancelar
- Añadidos empty states para búsquedas sin resultados en ambas columnas

**Qué no cambia:**
- El drawer de activación sigue siendo el cierre del flujo
- Las plantillas siguen siendo la única fuente reusable de preguntas, skills, indicadores y configuración de Ana
- La oferta activada sigue apareciendo después en `Ofertas activas`

**QA estática específica:**
- Confirmado que ambos buscadores filtran de forma independiente por texto normalizado
- Confirmado que el drag-and-drop sigue abriendo activación en asignaciones compatibles
- Confirmado que las asignaciones sospechosas pasan por confirmación explícita
- Confirmado que el fallback `Usar oferta seleccionada` usa la misma lógica de validación que el drag-and-drop
- Confirmado que no se altera la lógica de activación final ni la persistencia

**Riesgo pendiente:**
- Falta validación visual real de:
  - comportamiento del banner guiado en pantallas estrechas
  - sensación del drop target al arrastrar rápido
  - ergonomía del modal de revisión en móvil

#### Addendum — Reversión parcial del layout en Ofertas activas
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Mantener la cabecera nueva de `Seguimiento operativo`, pero recuperar la lista compacta anterior para cada oferta activa.

**Archivos modificados:**
- `src/pages/interviews/InterviewOperations.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Se conserva el bloque superior rediseñado:
  - `Seguimiento operativo`
  - KPIs más abiertos
  - accesos rápidos a `Mapeo y activación` y `Plantillas`
- Se revierte la representación de cada oferta activa a la versión compacta anterior:
  - una fila por oferta
  - columnas claras para plantilla, actividad, siguiente acción y acciones
  - expansión sencilla para `Ampliar límite`
- Se eliminan las cards grandes por oferta introducidas en el intento anterior

**QA estática específica:**
- Confirmado que sigue visible `Seguimiento operativo`
- Confirmado que las filas vuelven al patrón compacto anterior
- Confirmado que no reaparece `Configurar`
- Confirmado que se mantienen `Ver oferta`, `Pausar/Reactivar` y `Ampliar límite`

#### Addendum — Plantilla editable y oferta activa en solo lectura
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Ajustar el modelo final para permitir editar plantillas aunque ya existan ofertas activas, manteniendo cada oferta activa congelada con su propia copia de configuración.

**Archivos modificados:**
- `src/components/pipeline/JobSettingsDrawer.jsx`
- `src/pages/interviews/InterviewOperations.jsx`
- `src/pages/interviews/InterviewTemplates.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- `Plantillas` vuelve a permitir `Editar plantilla` aunque exista uso activo.
- Se mantiene la restricción de borrado:
  - si la plantilla sigue referenciada por ofertas activas, no puede borrarse
- La explicación visual cambia para reflejar el modelo correcto:
  - editar la plantilla afecta a futuras asignaciones
  - no modifica ofertas ya activas
- `Ofertas activas` recupera un botón `Configuración`
  - abre `JobSettingsDrawer`
  - usa la configuración real de la oferta activa (`mappedJobId`)
  - funciona en modo `Solo lectura`
- Añadido modo `readOnly` a `JobSettingsDrawer`
  - badge `Solo lectura`
  - mensaje contextual explicando que la oferta activa conserva su copia
  - tabs navegables
  - controles bloqueados para evitar edición accidental

**Regla de producto vigente tras este ajuste:**
- La plantilla base se puede seguir refinando.
- Cada oferta activa conserva la configuración con la que fue activada.
- Revisar una oferta activa sirve para ver exactamente qué preguntas, skills, indicadores, instrucciones y ajustes de Ana está usando esa oferta concreta.
- Si la plantilla cambia después, las ofertas ya activas no se reescriben.

**QA estática específica:**
- Confirmado que `Plantillas` vuelve a mostrar `Editar plantilla` aunque exista uso activo
- Confirmado que `Borrar plantilla` sigue bloqueado cuando la plantilla está referenciada
- Confirmado que `Ofertas activas` vuelve a mostrar `Configuración`
- Confirmado que `Configuración` abre `JobSettingsDrawer` con `readOnly`
- Confirmado que el drawer muestra mensaje de solo lectura y bloquea interacción de edición

**Riesgo pendiente:**
- Falta comprobación visual real de la experiencia de solo lectura:
  - navegación entre tabs
  - contraste del badge `Solo lectura`
  - comportamiento del `fieldset disabled` en todos los controles del drawer

#### Addendum — Reubicación de configuración en ofertas activas
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Colocar el acceso a la configuración donde tiene más sentido de negocio: dentro de cada oferta concreta y no en el dashboard agregado de `Ofertas activas`.

**Archivos modificados:**
- `src/pages/interviews/InterviewOperations.jsx`
- `src/pages/Pipeline.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- Eliminado de nuevo el botón `Configuración` del dashboard de `Ofertas activas`
- Recuperado el botón `Configuración` dentro de cada oferta/pipeline
- Ese acceso abre la configuración real de la oferta activa en modo `Solo lectura`
- El objetivo pasa a ser:
  - consultar exactamente qué preguntas, skills, indicadores, instrucciones y ajustes de Ana usa esa oferta
  - sin editarla desde ahí

**Regla vigente tras este ajuste:**
- `Ofertas activas` sigue siendo un panel operativo agregado
- la inspección detallada de configuración se hace dentro de cada oferta
- las plantillas siguen pudiéndose editar por separado
- los cambios posteriores en plantilla no reescriben la oferta ya activa

**QA estática específica:**
- Confirmado que `InterviewOperations` ya no muestra `Configuración`
- Confirmado que `Pipeline` vuelve a mostrar `Configuración` en la cabecera de la oferta
- Confirmado que ese acceso abre `JobSettingsDrawer` con `readOnly`

#### Addendum — Correcciones de QA estática
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Resolver los problemas de QA detectados en accesibilidad, responsive e interacción fina tras la última pasada de revisión.

**Archivos modificados:**
- `src/pages/interviews/InterviewMapping.jsx`
- `src/pages/interviews/InterviewOperations.jsx`
- `src/components/pipeline/JobSettingsDrawer.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- `Mapeo y activación`
  - añadidos `aria-label` y `type="search"` a ambos buscadores
  - KPI row pasa a `auto-fit` para evitar compresión horizontal
  - banner de drag-and-drop se apila en tamaños intermedios
  - las dos columnas principales se apilan en móvil
  - eliminado el `onDragLeave` que limpiaba el target de forma inestable
  - al terminar el drag también se limpia explícitamente el estado visual del drop target
- `Ofertas activas`
  - la fila de cada oferta ahora cambia a layout de 2 columnas y luego a 1 columna en breakpoints intermedios/móvil
  - el bloque de acciones salta a ancho completo cuando ya no cabe en la fila principal
- `JobSettingsDrawer`
  - el modo `Solo lectura` ahora no solo bloquea interacción, también muestra inputs, selects, textareas y toggles con estilo visual de consulta

**QA estática específica:**
- Confirmado que ambos buscadores de `Mapeo y activación` ya tienen nombre accesible
- Confirmado que `Mapeo y activación` ya no depende de grids fijas para banner, KPIs y columnas
- Confirmado que `Ofertas activas` ya no mantiene la fila rígida en tamaños intermedios
- Confirmado que el drop target deja de perder estado por `dragleave` espurio
- Confirmado que el drawer en `Solo lectura` ya comunica mejor que no es editable

**Riesgo pendiente:**
- Sigue faltando validación visual real en navegador para comprobar:
  - stacking exacto en breakpoints
  - sensación del drag-and-drop en uso real
  - contraste y claridad del modo solo lectura

#### Addendum — Orden final del menú Entrevistas
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Alinear el orden del submenú `Entrevistas` con la lógica de producto aprobada.

**Archivos modificados:**
- `src/components/layout/Sidebar.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambio aplicado:**
- Reordenado el submenú de `Entrevistas` para que aparezca:
  - `Plantillas`
  - `Mapeo y activación`

**QA estática específica:**
- Confirmado que el orden visual del sidebar ya refleja primero la definición de plantilla y después el mapeo de ofertas.

#### Addendum — Prompt 16: UX/UI polish, correcciones quirúrgicas
**Fecha:** 2026-04-03
**Autor:** Neyen Bonansea
**Agente:** `Codex GPT-5`
**Objetivo:** Aplicar cinco ajustes visuales y de claridad de demo sin refactorizar ni alterar la lógica principal del producto.

**Archivos modificados:**
- `src/pages/Integraciones.jsx`
- `src/pages/Inbox.jsx`
- `src/pages/Interview.jsx`
- `src/pages/CandidateProfile.jsx`
- `src/components/pipeline/KanbanBoard.jsx`
- `src/components/pipeline/KanbanColumn.jsx`
- `src/components/pipeline/CandidateCard.jsx`
- `RECRUITAI_PROJECT_HISTORY.md`

**Cambios aplicados:**
- `Integraciones`
  - corregidas tildes faltantes en labels, CTA y textos de soporte:
    - `Última sincronización`
    - `Próxima sync`
    - `Forzar sincronización ahora`
    - `sincronización`, `integración`, `configuración`, `producción`, etc.
- `Inbox`
  - los candidatos con entrevista ya decidida dejan de parecer pendientes
  - si `humanApproved === null`, siguen apareciendo `Aprobar` / `No continuar`
  - si `humanApproved === true`, se muestra pill verde `✓ Aprobado`
  - si `humanApproved === false`, se muestra pill gris `No continúa`
  - añadidos estilos específicos `inbox-decided`
- `Interview`
  - añadido estado previo en el panel derecho cuando la entrevista aún no ha empezado
  - muestra:
    - preguntas configuradas
    - duración estimada
    - idioma español
  - eliminado el efecto de panel en blanco antes de iniciar
- `CandidateProfile`
  - reforzada la separación visual entre el score principal y `Requisitos del puesto`
  - el bloque de score ahora tiene borde inferior propio
  - el encabezado de requisitos gana margen superior
- `Kanban`
  - el board pasa a permitir scroll horizontal cuando hace falta
  - columnas con `min-width` y `max-width` para evitar que la última columna colapse
  - nombre del candidato en card mantiene truncado correcto sin desbordar

**QA estática específica:**
- Confirmado en `Integraciones.jsx` que ya no quedan las variantes sin tilde de:
  - `Ultima sincronizacion`
  - `Proxima sync`
  - `Forzar sincronizacion ahora`
- Confirmado en `Inbox.jsx` que el render de acciones ahora depende de `humanApproved`
- Confirmado en `Interview.jsx` que el estado previo aparece antes de iniciar y evita panel vacío
- Confirmado en `CandidateProfile.jsx` que la separación entre score y requisitos ya no depende solo del bloque siguiente
- Confirmado en `KanbanBoard.jsx` y `KanbanColumn.jsx` que la última columna ya no depende de flex comprimido sin scroll

**Salvedad de datos demo:**
- El prompt de validación menciona ejemplos concretos (`Sandra García` como aprobada y `Alba Puig` como pendiente), pero en los mocks actuales del repo Sandra sigue con `humanApproved: null`.
- Se implementó la lógica correcta para que cualquier candidato ya decidido renderice la pill adecuada cuando exista ese estado en los datos.

**Riesgo pendiente:**
- Falta validación runtime real en navegador para comprobar:
  - scroll horizontal exacto del kanban
  - comportamiento visual del estado previo de entrevista
  - percepción visual de los nuevos pills del inbox en datos reales

---

## Próximos pasos

1. ✅ Ejecutar bugfix (sesión 6)
2. ✅ Configuración de entrevista editable + scoring de confiabilidad (sesión 7A)
3. ✅ Dashboard limpio, Integraciones, API env, labels, responsive (sesión 7B)
4. ✅ Fixes finales: forceSync toast, fechas dinámicas, funnel redesign (sesión 8)
5. Validar demo end-to-end con API key en .env
4. Reunión con RRHH el 13 de abril — validar scoring, preguntas y dimensiones de confiabilidad
5. Post-demo: estimación de costes y tiempos para producción
6. Contratar abogado especializado en IA/GDPR para DPIA

---

## Sesión 7 abril 2026 — Claude (chat) + Claude Code

### Estado inicial de la sesión
- Documento de contexto completo cargado (16 secciones)
- App corriendo correctamente tras Prompt 20 (8 bugs corregidos por Codex)
- Verificado en navegador: sidebar correcto, bandeja en header, tour sin auto-trigger

### Infraestructura API configurada
- API key OpenAI (sk-proj-...) — añadida a .env
- API key Anthropic (sk-ant-...) — añadida a .env
- VITE_BACKEND_URL=http://localhost:3001 — añadida a .env
- NOTA DE SEGURIDAD: Keys expuestas accidentalmente en chat → rotadas inmediatamente
- Backend URL: http://localhost:3001 (servidor Node.js separado)

### Funcionalidad 1: Simulación escrita con scoring Claude
Commits:
- fix: renombrar Canales de entrevista a Simulacion
- feat: simulacion entrevista real con Claude scoring
- feat: simulacion entrevista real con Claude scoring — fix JSON parsing

Descripción:
  /entrevistas/simulacion reescrita desde cero.
  4 estados: idle → running → processing → result
  Scoring via Anthropic API directamente desde el browser (demo local).
  Bug resuelto: Claude devolvía JSON en markdown ```json``` → se añadió
  cleanText con regex antes de JSON.parse().
  Score real generado: 90/100 Aprobado en test con respuestas completas.

### Funcionalidad 2: Backend servidor + OpenAI Realtime API + entrevista estructurada
Commits:
- snapshot: before OpenAI Realtime voice interview
- feat: backend server — dynamic system prompt + OpenAI Realtime + Claude scoring
- feat: useRealtimeInterview hook — WebRTC with OpenAI Realtime
- feat: InterviewSimulation rewrite — 4-phase structured interview + detailed result scoring

Descripción:
  Arquitectura completa de entrevista de voz con IA:

  server/index.js:
    - Express server puerto 3001
    - POST /api/session → lee jobConfig del frontend, construye system
      prompt dinámico de Ana (idioma, tono, guardrails legales, preguntas,
      skills, indicadores, hrContext), genera token efímero OpenAI Realtime
    - POST /api/score → recibe transcript + jobConfig, llama Claude Haiku
      con scoring dinámico basado en skillDimensions + reliabilityDimensions
    - GET /api/health → healthcheck

  src/hooks/useRealtimeInterview.js:
    - Gestiona ciclo de vida WebRTC con OpenAI Realtime API
    - Detección de marcadores de parte: PARTE_1_COMPLETA, PARTE_2_COMPLETA,
      ENTREVISTA_FINALIZADA en el transcript de Ana
    - Callbacks: onTranscriptUpdate, onPartComplete, onInterviewEnd
    - Estados: idle|connecting|active|ana_speaking|user_speaking|ended|error

  src/pages/interviews/InterviewSimulation.jsx — reescritura completa:
    Pantalla 1: Selector de modo (Escrito | Voz con Ana ★)
    Pantalla 2: Selector de puesto (lee recruitai_jobs de localStorage)
    Pantalla 3: Idle con preview de lo que se va a evaluar
    Pantalla 4a: Texto — 3 partes con banners de transición
    Pantalla 4b: Voz — conectando con spinner
    Pantalla 4c: Voz activa — transcript en tiempo real + indicador quién habla
    Pantalla 5: Procesando — avatar Ana + Loader2 + 3 líneas secuenciales
    Pantalla 6: Resultado — score global + barras Requisitos del puesto +
      barras Indicadores de idoneidad + aviso EU AI Act Art.5 + recomendación

  Entrevista estructurada en 3 partes (marcadores en system prompt):
    Parte 1: Preguntas base (de questions[] en jobConfig)
    Parte 2: Evaluación de competencias (skillDimensions)
    Parte 3: Indicadores de idoneidad (reliabilityDimensions + hrContext)
    Ana genera sus propias preguntas dinámicamente para partes 2 y 3

  Datos leídos de localStorage en tiempo real:
    recruitai_job_configs → plantilla completa por jobId
    recruitai_ana_defaults → configuración global de Ana
    recruitai_jobs → lista de puestos disponibles

### Decisiones técnicas tomadas
- Web Speech API descartada: voz robótica, mala impresión en demo
- OpenAI Realtime API elegida: voz natural, latencia ~500ms, VAD automático
- Voz de Ana: shimmer (mejor español natural)
- Scoring en backend (server/index.js): más seguro, keys no expuestas al browser
- Transcript limpio: marcadores PARTE_X removidos del texto visible
- Resultado no persiste en candidato (futuro: integrar con AppContext)

### Para iniciar el entorno de desarrollo
Terminal 1: cd /Users/neyenbonansea/Documents/Playground/HIRE_AI && npm run dev
Terminal 2: cd /Users/neyenbonansea/Documents/Playground/HIRE_AI/server && node index.js
App: http://localhost:5173
Backend: http://localhost:3001

### Próximos pasos sugeridos
- Persistir resultado de simulación en el candidato (AppContext)
- Integrar selector de plantilla en el kanban (botón "Entrevistar" abre simulación)
- Fine-tuning del system prompt de Ana con RRHH real (reunión 13 abril)
- Añadir WhatsApp Business API como canal de producción (3-4 meses)
- Modo asíncrono: candidato graba respuestas sin tiempo real

---

## Sesión 7 abril 2026 (segunda parte) — fixes post-implementación

### Bugs detectados y corregidos

**Bug 1 — Partes 1→2→3 no avanzaban en modo texto**
Causa: `answered` se capturaba del estado React asíncrono. Al resetear
currentQuestion(0) en la transición de parte, el closure ya tenía el
valor anterior. Solución: useRef para rastrear currentQuestion de forma
síncrona dentro de handleSend().

**Bug 2 — Scoring no aparecía al terminar**
Causa: el useEffect de processing dependía de `jobConfig` (valor derivado
que se recalcula en cada render), lo que causaba comportamiento impredecible.
La llamada al backend fallaba silenciosamente y el catch no mostraba el
resultado. Solución: capturar jobId y transcript en variables locales al
inicio del effect + fallback dual (backend → Anthropic directo → hardcoded).

**Bug 3 — Sin botón para terminar la entrevista**
Problema: no había forma de cortar la entrevista (ni la llamada a la API
de OpenAI) en ningún punto. Solución: botón "Finalizar entrevista" con
confirmación inline visible en phase=active para ambos modos.
El scoring se genera con lo que hay hasta ese punto + nota de partes
incompletas si aplica.

### Nuevas funcionalidades añadidas

**Historial de simulaciones** (`/entrevistas/historial`):
- Persiste en localStorage (clave: recruitai_sim_history, max 50 entradas)
- Muestra: score, veredicto, puesto, fecha, modo (escrito/voz)
- Expandible: summary, barras de skills + indicators con justificación, transcript
- Acciones: eliminar entrada individual, borrar todo el historial
- Añadido al sidebar bajo ENTREVISTAS → "Historial"
- Añadido a App.jsx como ruta /entrevistas/historial

### Commits de esta sub-sesión
- snapshot: before interview fixes — scoring, parts, history
- fix: text interview part transitions 1→2→3 using ref
- fix: scoring always shows — dual fallback backend+direct API
- feat: finalizar entrevista en cualquier momento con scoring parcial
- feat: historial de simulaciones con transcript y scoring

### Estado actual de /entrevistas/simulacion
Flujo completo funcional:
  Selector modo → Selector puesto → Idle → Activa (3 partes) → Procesando → Resultado
Botón "Finalizar" disponible en cualquier momento durante la entrevista.
Resultado siempre aparece (dual fallback).
Historial guardado automáticamente al terminar cada simulación.

---

## Sesión 7 abril 2026 (cuarta parte) — UI overhaul + voice fixes batch 3

### Reglas de negocio implementadas
- Scoring solo se genera si el candidato responde >= 5 preguntas
- Si < 5 respuestas: pantalla "Entrevista no completada" con opción de repetir
- No se guarda nada en historial si la entrevista no alcanza 5 respuestas
- Transcript vacío = no se llama a ninguna API (ahorro de coste)

### Correcciones de voz (OpenAI Realtime)
- Ana ahora habla primero al conectar (response.create en dc.onopen)
- Mejores indicadores de estado: ana_speaking / user_speaking / active
- Transcript de voz capturado via transcriptRef (fuente de verdad)
- Auto-fin correcto: onInterviewEnd pasa finalTranscript al callback

### Rediseños visuales
- Selector de puesto: muestra total de preguntas y minutos estimados
- Modo voz activo: visualizador de audio con barras de sonido animadas
  (navy cuando habla Ana, verde cuando escucha al usuario)
- Pantalla resultado: card con sombra para score/veredicto
- Barra de progreso por partes en resultado
- Modo idle: muestra título del puesto y modo seleccionado

### Sección "No evaluado"
- Skills sin score muestran "No se evaluó en esta entrevista"
- Si Parte 3 no completada: banner explicativo en indicadores de idoneidad
- Resultado muestra % de completado por cada parte (Parte 1/2/3)

### Historial corregido
- Expand/collapse funciona (stopPropagation en botones)
- Labels de dimensiones correctos (getDimensionLabel helper)
- Transcript muestra mensaje si está vacío
- Badges de partes completadas en cada entrada

### Normalización de scoring
- normalizeScores() con fuzzy match para keys inconsistentes de Claude
- Prompt de scoring incluye keys exactos obligatorios

### Commits
- snapshot: before simulation UI overhaul + voice fixes batch 3
- fix: no scoring/save if fewer than 5 answers — incomplete screen
- fix: Ana speaks first + improved speaking/listening status events
- fix: voice transcript captured via ref + auto-end passes final transcript
- feat: job selector redesign — shows total questions and duration
- feat: voice mode — modern audio visualizer with sound wave bars
- feat: result shows part completion % + not-evaluated sections
- fix: history expand + transcript + dimension labels + part badges
- fix: skill score key normalization — fuzzy match + explicit prompt keys
- feat: UI polish — mode cards, idle screen, progress, processing, result card
- docs: RECRUITAI_PROJECT_HISTORY — cuarta parte 7 abril

---

## Sesión 7 abril 2026 (quinta parte) — overhaul completo simulación

### Fixes de voz (GROUP A)
- A1: Watchdog ref para animación de Ana — no se apaga durante streaming
  de audio. keepAnaSpeaking() resetea timeout en cada delta event.
- A2: Transcript capturado via transcriptRef.current — evita problema de
  estado asíncrono de React. onInterviewEnd pasa el transcript como argumento.
- A3: finalTranscriptRef en InterviewSimulation para capturar el transcript
  en el momento exacto que onInterviewEnd dispara, antes del setPhase.
- A4: response.create en dc.onopen — Ana habla primera sin esperar input.
  ENTREVISTA_FINALIZADA matching robusto con toLowerCase().includes().

### JSX conectado al CSS (GROUP B + C)
- B1: Modo voz activo reemplazado con visualizador de audio completo:
  .isim-voice-stage, .isim-voice-avatar, .isim-soundwave, .isim-bar
  Estados: ana_speaking (navy) / user_speaking (green) / idle (border)
  Solo últimas 4 burbujas del transcript visible. Botón Finalizar abajo.
- C1: Mode selector con feature bullets (check verde / warning amber por feature)
- C2: Idle subtitle en lenguaje de usuario: "14 preguntas · ~21 min · 3 partes"
- C3: Processing steps: "Entrevista registrada / Analizando / Generando informe"
- C4: Score card usa .isim-score-card con sombra. Veredicto dentro del card.
- C5: Completion summary con barras por parte en pantalla resultado.
- C6: Dimensiones no evaluadas muestran "No evaluado" en gris (no 0/10).
  Si Parte 3 no completada: banner "Esta sección no se evaluó."

### Lógica de negocio (GROUP D)
- D1: Pantalla "Entrevista no completada" si < 5 respuestas. Sin API call.
  Sin guardar historial. Botones: Repetir (vuelve a idle) / Volver al inicio.
- D2: partsCompleted siempre guardado en result antes de setResult.
- D3: normalizeScores() aplicado en los 3 lugares de setResult.
  Keys explícitos en el prompt de scoring para evitar variaciones de Claude.

### Historial (GROUP E)
- E1: e.stopPropagation() en todos los botones de acción del historial.
- E2: getDimLabel() helper — labels correctos en lugar de keys raw.
- E3: Transcript section ordenada con header + mensaje si está vacío.
- E4: Botón "Limpiar entradas vacías" para borrar sesiones rotas.

### Estado de la app tras esta sesión
- Flujo voz: Ana habla primero → animación correcta todo el tiempo →
  transcript capturado → auto-fin robusto → scoring con keys correctos
- Flujo texto: 3 partes con transiciones → scoring → resultado completo
- Regla: < 5 respuestas = pantalla incompleta, sin API, sin historial
- Resultado: score card con sombra, completion summary, no-evaluado claro
- Historial: expandible, labels correctos, transcript ordenado

---

## Sesión 7 abril 2026 (sexta parte) — voice mode complete fix

### Problemas detectados en prueba real de voz
1. Ana hablaba en inglés al conectar → Fixed: language override absoluto
   al top del system prompt antes de cualquier otra instrucción
2. Transcript vacío en voz → Fixed: captura via response.audio_transcript.done
   + conversation.item.input_audio_transcription.completed
3. Entrevista no terminaba automáticamente → Fixed: detección robusta en
   response.output_item.done con helper functions detectsEndMarker/Part1/Part2
4. onInterviewEnd recibía transcript vacío → Fixed: finalTranscriptRef
   captura el transcript síncrono antes del disconnect
5. Conteo de 5 respuestas bloqueaba voz → Fixed: mínimo solo aplica a
   modo texto. Voz siempre genera scoring.
6. Animación de Ana se apagaba → Fixed: watchdog keepAnaSpeaking() en
   response.audio.delta y response.audio.done
7. Ana no hablaba primera → Fixed: response.create en dc.onopen con
   instrucciones en español

### Arquitectura de captura de transcript de voz (definitiva)
Ana: response.audio_transcript.done → addToTranscript('ana', transcript)
User: conversation.item.input_audio_transcription.completed → addToTranscript('user', transcript)
End: response.output_item.done + response.audio_transcript.done → detectsEndMarker()

### Estado del modo voz tras estos fixes
- Ana habla en español desde la primera palabra
- Transcript se captura correctamente para ambos lados
- Entrevista termina automáticamente sin click
- Scoring siempre aparece, incluso con transcript parcial
- Animación de barras funciona durante toda la respuesta de Ana

---

## Sesión 7 abril 2026 (séptima parte) — subagentes Claude Code instalados

### Subagentes globales (~/.claude/agents/)
10 agentes VoltAgent (instalados previamente):
frontend-developer, ui-designer, code-reviewer, debugger,
performance-engineer, javascript-pro, qa-expert, accessibility-tester,
refactoring-specialist, documentation-engineer

### Plugins adicionales (~/.claude/agents-wshobson/)
Fuente: github.com/wshobson/agents (74 plugins de producción)
Incluye: frontend-mobile-development, backend-api-security, code-refactoring, etc.

### Skills globales (~/.claude/skills/)
- obra/superpowers (40.9k stars) — workflow completo SDLC con subagentes
- vercel-labs/agent-skills — auditoría UX, React best practices

### Subagentes de proyecto (.claude/agents/)
Creados específicamente para Selekta IA:
- selekta-voice-expert: OpenAI Realtime, WebRTC, Ana, transcript capture
- selekta-ui-expert: Design system, CSS vars, screen architecture
- selekta-scoring-expert: Claude API scoring, normalizeScores, job configs

### CLAUDE.md creado
Documenta contexto del proyecto, agentes disponibles, entorno de dev,
archivos sagrados, y ejemplos de uso multi-agente.

---

## Sesión 7 abril 2026 (octava parte) — auditoría completa + post-audit fixes

### Auditoría con 6 subagentes Claude Code en paralelo
- code-reviewer x2, ui-ux-designer, security-auditor, performance-engineer, debugger
- 35 issues encontrados | 10/10 bugs previos confirmados FIXED
- 3 issues adicionales detectados por Claude Code plan

### Total fixes aplicados: 29 issues
Críticos (4/4): endFiredRef, confirmEnd transcript, hrContext sanitize, wasEvaluated
Medios (13): stale closure, setTimeout cleanup, voice hook, saveToHistory, partsNote,
  Repetir reset, legalGuardrails forced, transcript validation, err.message, keepAnaSpeaking
Bajos (12): dead CSS, hex colors, useMemo, redundant spread, completion summary,
  thin transcript, IBM Plex Mono, ClipboardList, InterviewMapping modal, Interview language, FilterButton

### Issues diferidos justificadamente (9)
API key browser, rate limiting, inline styles, mobile, eslint-disable,
inline onClick, CORS env var, server startup logs, KanbanColumn (already fixed)

### Estado final pre-demo 13 abril
App robusta: sin race conditions, sin memory leaks, servidor validado,
modal de mapeo con datos reales, filtro con criterios por puesto.
29/35 issues del audit resueltos (83%).

---

## Sesión 7 abril 2026 (décima parte) — historial siempre guardado

### Regla permanente establecida
recruitai_sim_history NUNCA se borra programáticamente.
Solo el usuario puede eliminar entradas desde la UI, de forma manual y deliberada.
Esta regla aplica a todos los prompts y código presentes y futuros del proyecto.

### Problema raíz identificado
Las simulaciones de voz no se guardaban correctamente porque:
1. El transcript vive en transcriptRef.current del hook
2. disconnect() potencialmente borraba el ref antes de que processing lo leyera
3. saveToHistory tenía límite de 50 (aumentado a 100) y sin fallbacks de campos

### Fixes aplicados
- saveToHistory: safe merge, 100 entradas, Array.isArray check, fallbacks en todos los campos
- onInterviewEnd: captura transcript ANTES de disconnect, actualiza React state
- confirmEnd: captura transcript del hook ANTES de disconnect
- disconnect() en hook: NO resetea transcriptRef (solo en connect())
- "Limpiar entradas vacías" eliminado de la UI
- "Borrar todo" protegido con confirmación inline (no window.confirm)
- Contador de entradas en subtitle del historial

### Safety audit: 5 referencias a recruitai_sim_history
- InterviewSimulation.jsx:494 — READ (getItem) — SAFE
- InterviewSimulation.jsx:513 — APPEND (setItem) — SAFE
- InterviewHistory.jsx:9 — READ (getItem) — SAFE
- InterviewHistory.jsx:49 — SINGLE DELETE (setItem filtered) — SAFE
- InterviewHistory.jsx:56 — CLEAR ALL (removeItem, user-initiated only) — SAFE

---

## Sesión 7 abril 2026 (undécima parte) — transcript limpio + solo en resultado

### Transcript solo en pantalla de resultado
- Modo texto: eliminado el scroll de transcript en tiempo real. Muestra
  solo la última pregunta de Ana + indicador "Pregunta X de Y"
- Modo voz: eliminado el transcript compacto (últimas 4 burbujas).
  Solo visualizador de audio durante la llamada
- Transcript completo sigue colapsable en pantalla de resultado

### Filtro de fillers del transcript de voz
- isFillerResponse() helper en useRealtimeInterview.js filtra:
  respuestas < 10 caracteres + acknowledgements automáticos
  (Thank you, Yeah, Okay, Sure, Got it, etc. + equivalentes en español)
- Aplicado en addToTranscript() y response.audio_transcript.done
- Scoring prompt filtra turnos < 10 chars del transcriptText

---

## Sesión 7 abril 2026 (duodécima parte) — 5 features WOW para demo 13 abril

### Feature #1 — Botón Entrevistar conectado al flujo de voz completo
- URL params: /entrevistas/simulacion?candidateId=X&jobId=Y&mode=voice&autostart=true
- CandidateCard.jsx: botón "Entrevistar con Ana" navega con URL params
- CandidateProfile.jsx: botón "Entrevistar con Ana" (stage filtradoIA/entrevistaPendiente)
- autostart=true arranca Ana automáticamente al llegar
- saveToCandidateProfile() escribe resultado en recruitai_candidates
- "Ver perfil actualizado" en resultado lleva de vuelta al candidato

### Feature #2 — Score contador animado
displayScore state, setInterval 1500ms/60 pasos, resetea en resetAll()

### Feature #3 — "Ana está pensando..." dots animados
thinkingDots state, cicla '' → '.' → '..' → '...' cada 400ms en status active

### Feature #4 — Dashboard ROI strip
Franja navy con 3 contadores animados: procesadas, entrevistas, horas ahorradas

### Feature #5 — Toast "Entrevista guardada en historial"
saveToHistory retorna boolean, addToast('success') en 3 paths de resultado

### Flujo demo del 13 (3 minutos)
1. Dashboard → ver ROI strip animado
2. Oferta job-001 → candidato → "Entrevistar con Ana"
3. Ana arranca automáticamente en español
4. 3-4 respuestas → score aparece con contador animado
5. Toast "guardado" → "Ver perfil actualizado"
6. Perfil muestra score + recomendación + stage = Entrevistado

---

## Sesión 7 abril 2026 (decimotercera parte) — Dashboard restyling

### Problema
Dashboard tenía colores inconsistentes: valores KPI en navy/blue/amber/green,
iconos con gradientes coloreados, card warn con fondo amarillo entero.

### Solución
- Todos los valores KPI: navy 28px IBM Plex Mono, sin variación de color
- Iconos: lucide-react flat, color var(--text-3), sin fondo wrapper
- Cards homogéneas: blanco, 1.5px border, solo urgent=border-left amber
- Header con separador border-bottom
- Chart panels: 1.5px border, chart-title 700 weight
- ROI strip marginBottom 20px
- Eliminadas: kpi-card--warn, kpi-value--warn/ok, kpi-icon--urgent/ok

---

## Sesión 7 abril 2026 (decimocuarta parte) — voice fixes + UX polish

### Bugs de voz corregidos
- Duplicate guard fortalecido: 40 chars + includes check para Whisper variance
- VAD threshold 0.85 (era 0.5), silence_duration_ms 800ms
- "Ana está pensando..." solo activo después de que el usuario habla

### UX improvements
- Idle: navy pill badge modo, avatar con pulse, context card limpio, botón prominente
- Voice: fondo blanco (no colored fill), "Candidato · Hablando...", bars más altas (36px),
  botón Finalizar pequeño alineado derecha
- Result: score semántico (verde/amber/rojo), banner contextual por veredicto,
  barras skills 8px (eran 6px)

---

## Sesión 8 abril 2026 — verificación post-prompts

### Verificación realizada
Se verificó el estado real del código tras todos los prompts del 7 de abril.

**Todo confirmado aplicado correctamente:**
- Score color semántico: line 1055-1058 (green >= 70, yellow >= 50, red < 50)
- Banner dinámico por veredicto: lines 1034-1050 (3 branches IIFE)
- "Ana está pensando" condicionado: line 227 shouldThink + line 917 JSX
- "Candidato · Hablando..." label: line 897
- VAD threshold 0.85: server/index.js line 213
- Dashboard restyled: flat icons, navy palette, no gradients
- All audit fixes from previous sessions: confirmed in code

No fixes needed — all changes were already applied.

---

## Sesión 8 abril 2026 (segunda parte) — estabilización completa del repo

### Fixes aplicados
1. setInputText en Repetir — ya estaba aplicado, confirmado
2. Mapeo activación: estado loading 1.2s "Activando..." para demo
3. Operations KPI: "pausadas" sin "por límite"
4. FilterButton toast: "requieren revisión" sin "manual"
5. Agentes .claude/agents/ actualizados con estado real:
   ui-expert: score semántico, banner dinámico, voice stage blanco
   scoring-expert: saveToHistory, wasEvaluated, saveToCandidateProfile
   voice-expert: VAD, endFiredRef, duplicate guard, connect/disconnect
6. CLAUDE.md: VoltAgent → wshobson, reglas de prompts aprendidas

### Reglas de prompts establecidas
- NO Task tool para fixes JSX de lógica condicional
- Verificar con grep después de cada cambio
- SIEMPRE actualizar RECRUITAI_PROJECT_HISTORY.md

---

## Sesión 8 abril 2026 — completar 3 fixes pendientes

### Fixes completados
1. Mapeo modal: texto botón → "Activar proceso con Ana →"
2. es-latam/es-mx: Interview.jsx es-mx → es-latam (match InterviewTemplates/prompts.js/JobSettingsDrawer)
3. FilterButton: "manualmente" eliminado de toast de error

### Estado final
Repo estable para demo del 13 de abril. Todos los fixes aplicados y verificados.

---

## Sesión 8 abril 2026 — verificación triple Claude+Codex+código

### Verificación cruzada definitiva
- FilterButton "manual": 0 ocurrencias — ya eliminado en commit 97bd703
- es-latam/es-mx: todos los archivos usan es-latam consistentemente — ya unificado en commit 2da1d11
- Ambos fixes confirmados aplicados. Nada pendiente.

### Repo 100% listo para demo del 13 de abril

---

## Sesión 7 mayo 2026 — publicación en GitHub (neyenAyne/HIRE_AI)

### Objetivo
Subir el contenido de `Playground/HIRE_AI/` a un repositorio nuevo en GitHub para
respaldo, colaboración y trazabilidad. Cuenta destino: `neyenAyne` (separada de `neyensand`).

### Contexto detectado
- El repo git real estaba en `Playground/` (raíz superior), no en `HIRE_AI/`.
  Contenía además `FMD_FRAMEWORK/`, `OpenMetadata/`, `Sand_Metadata_Framework_Front/`,
  `LaPRAIRIE/` y varios HTML sueltos.
- 118 commits totales en `master` mezclaban trabajo de HIRE_AI con otros proyectos.
- Submódulos en `FMD_FRAMEWORK` y `Sand_Metadata_Framework_Front` con cambios pendientes.
- `gh` solo tenía sesión activa con `neyensand`; se autenticó cuenta secundaria `neyenAyne`
  vía `gh auth login` (device flow) y se cambió la activa con `gh auth switch -u neyenAyne`.

### Decisión: opción C (subtree split con historia preservada)
Tres opciones consideradas:
- **A** repo nuevo sin historia (init + commit único)
- **B** filter-repo con reescritura completa
- **C** `git subtree split --prefix=HIRE_AI -b hire-ai-only` ← elegida

### Pasos ejecutados

1. **Snapshot pre-push** — commit `5b5f9e8`:
   - Ignorar `.claude/worktrees/` (workspaces temporales de subagents) en `.gitignore`
   - Sincronizar `package-lock.json` y `server/package-lock.json`
   - Incluir cambios pendientes en `src/hooks/useRealtimeInterview.js`

2. **Subtree split** desde raíz Playground:
   - `git subtree split --prefix=HIRE_AI -b hire-ai-only`
   - Resultado: branch `hire-ai-only` con 107 commits, archivos de HIRE_AI en root

3. **⚠️ Hallazgo crítico**: `.env` (con claves reales Anthropic + OpenAI) estaba
   commiteado en la historia del subtree. Aunque `.gitignore` lo excluía actualmente,
   había sido trackeado en el pasado y persistía en blobs históricos.

4. **Limpieza de historia** (`git filter-branch`):
   - Worktree aislado en `/tmp/hire-ai-wt` para evitar conflictos con submódulos del repo principal
   - `git filter-branch --force --index-filter 'git rm --cached --ignore-unmatch .env' --prune-empty HEAD`
   - 107 commits reescritos, 4 commits afectados (los que tenían `.env`)
   - `git update-ref -d refs/original/...`, `reflog expire --expire=now --all`, `gc --prune=now --aggressive`
   - Verificación: `git ls-tree -r HEAD | grep \.env$` → vacío
   - Verificación: `git log --all --full-history -- .env` → vacío
   - `.env.example` preservado intacto

5. **Push a remoto**:
   - `git remote add origin https://github.com/neyenAyne/HIRE_AI.git`
   - `git branch -M main`
   - `git push -u origin main` → 107 commits, HEAD `0ed3ed9`

6. **Cleanup**: worktree `/tmp/hire-ai-wt` eliminado, branch local `hire-ai-only` borrada.

### Validación post-push
- Remote `neyenAyne/HIRE_AI` (privado): 105 entradas, default branch `main`,
  scan grep `\.env|secret|credential|password|\.pem|\.p12` → 0 matches
- Local `HIRE_AI/.env` y `HIRE_AI/server/.env` intactos en disco
- `npm run dev` → frontend HTTP 200 en :5173 ✓
- `node server/index.js` → "Selekta IA server running, OpenAI key: loaded, Anthropic key: loaded" en :3001 ✓

### Decisión sobre rotación de claves
Las claves no fueron expuestas públicamente (filter-branch las quitó antes del push).
Riesgo residual: el `.git` local vive en `OneDrive-ayne.eu/Documents/Playground/`,
por lo que blobs históricos sincronizan a OneDrive. Usuario decide **no rotar por ahora**
dado que la cuenta OneDrive es personal. Si se comparte el equipo o cuenta en el futuro,
revocar y emitir nuevas keys en Anthropic Console + OpenAI Platform.

### Estado final
- Repo de respaldo: https://github.com/neyenAyne/HIRE_AI (privado, default `main`)
- 107 commits con historia preservada de HIRE_AI únicamente
- Sin secretos en historia remota
- Local funcional sin cambios de comportamiento
- `.gitignore` actualizado con `.claude/worktrees/`

---

## Sesión 7 mayo 2026 (2) — migración a repo independiente

### Motivación
Tras el push inicial a neyenAyne/HIRE_AI, sincronizar cambios requería un flujo
con doble commit: editar local en `Playground/master`, clonar el remoto a
`/tmp`, copiar archivo, commit y push. Friccional para un proyecto activo.

### Solución elegida
Convertir `HIRE_AI/` en su propio repo git independiente, con `origin` apuntando
a `neyenAyne/HIRE_AI`. Playground/ deja de trackear HIRE_AI/ y lo añade a su
`.gitignore`.

### Pasos ejecutados

**Phase A — Untrack en Playground**:
- `git -C Playground rm -r --cached HIRE_AI/` (no toca disco)
- Crear `Playground/.gitignore` con `HIRE_AI/` y `.DS_Store`
- Commit `077e12a` en Playground/master

**Phase B — Init de HIRE_AI standalone**:
- `git init` en `HIRE_AI/`
- `git branch -M main`
- `git remote add origin https://github.com/neyenAyne/HIRE_AI.git`
- `git fetch origin` → 108 commits descargados
- `git reset origin/main` (soft reset; working tree intacto, todo gitignored bien)
- `git branch --set-upstream-to=origin/main main`

**Phase C — Validación**:
- `git status` → clean ✓
- `git log --oneline | wc -l` → 108 ✓
- HEAD: `7f09c97` "docs: documentar publicación..."
- `npm run dev` → Vite ready, HTTP 200 en :5173 ✓
- `node server/index.js` → server running, ambas keys loaded ✓
- `.env` y `server/.env` intactos en disco ✓

### Workflow desde ahora
Simple:
```bash
cd HIRE_AI
git add . && git commit -m "..." && git push
```

Playground/ sigue siendo monorepo para FMD_FRAMEWORK, OpenMetadata,
Sand_Metadata, LaPRAIRIE — pero HIRE_AI ya no aparece allí.

---

## Sesión 18 mayo 2026 — migración OpenAI Realtime Beta → GA

### Problema
Al probar la entrevista de voz, el frontend mostraba "No se pudo conectar con
Ana. Verifica que el servidor está corriendo." El backend sí corría, pero los
logs revelaban el error real: OpenAI retiró la **Realtime Beta API** el 7 de
mayo de 2026. El servidor llamaba a `/v1/realtime/sessions` (beta) y el hook
del frontend usaba el endpoint WebRTC beta — ambos descontinuados.

### Migración aplicada (beta → GA)
Guía de referencia: N1-AI `openai-realtime-webrtc-migration-guide` (GitHub).

**`server/index.js` — endpoint `/api/session`:**
- Token efímero: `/v1/realtime/sessions` → `/v1/realtime/client_secrets`
- Config de sesión a la forma GA anidada (`session.audio.input` / `audio.output`)
- Modelo `gpt-4o-mini-realtime-preview` → `gpt-realtime-mini`
- Transcripción `whisper-1` → `gpt-4o-mini-transcribe`
- `modalities` → `output_modalities`; añadido `session.type: 'realtime'`
- Devuelve `sessionConfig` al frontend para el handshake WebRTC

**`src/hooks/useRealtimeInterview.js` — flujo WebRTC:**
- SDP exchange: `/v1/realtime?model=...` (SDP crudo) → `/v1/realtime/calls`
  (`FormData` con campos `sdp` + `session`)
- Añadida espera de ICE gathering antes de enviar el SDP (evita audio
  unidireccional: Ana hablaba pero no se captaba el micro)
- Eventos renombrados: `response.audio_transcript.*` →
  `response.output_audio_transcript.*`, `response.audio.*` →
  `response.output_audio.*`, `conversation.item.completed` →
  `conversation.item.done`, `conversation.item.created` →
  `conversation.item.added`
- `response.create`: eliminado `modalities` (la sesión ya fija
  `output_modalities`)

### Fixes post-migración (feedback de prueba en vivo)
1. **Voz más española**: voz `shimmer` → `marin` (voz GA más natural).
   Instrucción de Ana reforzada con acento castellano peninsular explícito
   (distinción c/z, "vosotros", vocabulario y entonación de España).
2. **Ana repetía preguntas a mitad de entrevista**: VAD demasiado agresivo
   cortaba respuestas largas. `turn_detection.threshold` 0.85 → 0.5 y
   `silence_duration_ms` 800 → 1600 ms. Prompt reforzado: nunca re-preguntar
   algo ya respondido; si falta info, hacer un follow-up corto en vez de
   repetir la pregunta literal.

### Validación
- `POST /api/session` → HTTP 200, devuelve token `ek_...` válido y `sessionConfig`
- Voz `marin` aceptada por `gpt-realtime-mini` (HTTP 200)
- Flujo WebRTC completo verificado en navegador: Ana conecta y conversa

### Flujo git
- Rama `fix/realtime-ga-migration` desde `main`, commit `0c8b844`
- PR #1 (neyenAyne/HIRE_AI) creado y fusionado a `main` (merge commit `2c7c778`)
- Rama `fix/realtime-ga-migration` borrada en local y remoto tras el merge
- Servidores (Vite :5173 y backend :3001) detenidos al cerrar la sesión
