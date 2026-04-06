# Plan de Codex — Prompt 19

## Estado del documento

Este documento recoge el **plan de ejecución de Codex** tras la auditoría multi-agente realizada sobre Selekta IA.

Importante:
- **No describe cambios ya implementados**
- **No sustituye al historial del proyecto**
- Sirve como **plan de trabajo aprobado para ejecutar después**
- Consolida hallazgos de auditoría QA, UX y UI

Fecha de preparación: `2026-04-03`  
Workspace: `/Users/neyenbonansea/Documents/Playground/HIRE_AI`

---

## Contexto

La auditoría se planteó para revisar:
- navegación y consistencia del sidebar
- redundancias visuales en pipeline y kanban
- robustez funcional del flujo `Filtrar con IA`
- claridad UX para RRHH
- calidad visual del flujo de activación en `Mapeo y activación`

La conclusión general fue:
- la base del producto está bien encaminada
- pero todavía hay inconsistencias de naming, navegación, redundancias visuales y un riesgo funcional claro en `Filtrar con IA`

---

## Snapshot previo

Se intentó ejecutar el snapshot previo solicitado:

```bash
git add -A && git commit -m "snapshot: antes prompt-19 auditoria multi-agente"
```

Resultado:
- no se creó el commit
- el repo git activo detectado era el repo padre `Playground`
- desde `HIRE_AI` no había cambios stageables en ese contexto concreto

Conclusión:
- antes de ejecutar el plan conviene decidir si el snapshot debe hacerse:
  - en el repo padre
  - o en un repo específico del proyecto

---

## Bloque 1 — Sidebar: correcciones exactas

### 1. Eliminar `Bandeja de entrada` del sidebar

Archivo:
- `src/components/layout/Sidebar.jsx`

Qué buscar:
- `NavLink to="/inbox"`

Qué dejar:
- eliminar ese bloque completo del menú lateral
- `Bandeja de entrada` debe vivir solo en el header

Riesgo:
- bajo

### 2. Renombrar `Plantillas y Ana` a `Plantillas`

Archivo:
- `src/components/layout/Sidebar.jsx`

Qué buscar:
- `Plantillas y Ana`

Qué dejar:
- `Plantillas`

Riesgo:
- ninguno

### 3. Renombrar `Bandeja de entrevistas` a `Seguimiento`

Archivo:
- `src/components/layout/Sidebar.jsx`

Qué buscar:
- `Bandeja de entrevistas`

Qué dejar:
- `Seguimiento`

Riesgo:
- ninguno

### 4. Renombrar `Simulación` a `Canales de entrevista`

Archivo:
- `src/components/layout/Sidebar.jsx`

Qué buscar:
- `Simulación`

Qué dejar:
- `Canales de entrevista`

Riesgo:
- ninguno

### 5. Reordenar submenú de `Entrevistas`

Orden objetivo:
1. `Plantillas`
2. `Mapeo y activación`
3. `Seguimiento`
4. `Canales de entrevista`

Archivo:
- `src/components/layout/Sidebar.jsx`

Riesgo:
- bajo

### 6. Añadir rótulo visual `OFERTAS ACTIVAS`

Archivo:
- `src/components/layout/Sidebar.jsx`

Objetivo:
- separar visualmente las ofertas activas del resto del menú

Riesgo:
- bajo

### 7. Añadir rótulo visual `ENTREVISTAS`

Archivo:
- `src/components/layout/Sidebar.jsx`

Objetivo:
- homologar la navegación con el bloque `Sistema`

Riesgo:
- bajo

### 8. Desactivar auto-trigger del onboarding

Archivos:
- `src/components/layout/AppShell.jsx`
- `src/components/ui/OnboardingTour.jsx`
- `src/components/layout/Header.jsx`

Objetivo:
- el tour no debe activarse al montar
- debe abrirse solo al pulsar `?`

Riesgo:
- medio

---

## Bloque 2 — Redundancias a eliminar

### 1. Barra redundante del kanban

Qué es:
- la barra `Recibidos › Preselección IA › Pendientes › Completadas › En Taleo`

Archivo:
- `src/components/pipeline/KanbanBoard.jsx`

Qué eliminar:
- bloque JSX `.pipeline-flow-bar`
- CSS asociado

Resultado esperado:
- mantener solo KPI strip + columnas del kanban

### 2. Duplicidad de `Bandeja de entrada`

Archivo:
- `src/components/layout/Sidebar.jsx`

Qué eliminar:
- acceso lateral a `/inbox`

Resultado esperado:
- una única entrada desde header

### 3. Labels provisionales en navegación

Archivo:
- `src/components/layout/Sidebar.jsx`

Qué eliminar:
- `Plantillas y Ana`
- `Bandeja de entrevistas`
- `Simulación`

Resultado esperado:
- labels finales de producto

### 4. CSS huérfano en perfil de candidato

Archivo:
- `src/pages/CandidateProfile.jsx`

Qué eliminar:
- `.cp-left-divider` si ya no está en uso

Resultado esperado:
- limpieza de deuda visual/código muerto

---

## Bloque 3 — Bugs críticos a corregir

### 1. `Filtrar con IA` sin fallback operativo

Archivo:
- `src/components/pipeline/FilterButton.jsx`

Problema:
- si Claude falla o devuelve JSON inválido, la preselección queda bloqueada

Qué hacer:
- añadir fallback por reglas locales si la API falla

Fallback mínimo propuesto:
- para `job-001`, si `candidate.hasTIP === true`, mover a filtrado IA
- para `job-002`, si hay experiencia hotelera clara, mover a filtrado IA
- si no, dejar toast de revisión manual

Riesgo:
- medio

### 2. Onboarding automático dependiente de selectores inestables

Archivos:
- `src/components/layout/AppShell.jsx`
- `src/components/ui/OnboardingTour.jsx`
- `src/components/layout/Header.jsx`

Problema:
- el tour se activa solo y además usa selectores que pueden desaparecer

Qué hacer:
- quitar auto-trigger
- abrir solo desde `?`
- actualizar pasos a la navegación final

Riesgo:
- medio

### 3. Estado previo de entrevista con datos hardcoded

Archivo:
- `src/pages/Interview.jsx`

Problema:
- el panel previo hardcodea idioma y duración

Qué hacer:
- leer esos datos desde la configuración real de plantilla/oferta
- o usar copy neutro

Riesgo:
- bajo

---

## Bloque 4 — Modal de activación drag-and-drop

Archivo:
- `src/pages/interviews/InterviewMapping.jsx`

Acción:
- reemplazar el drawer lateral de activación por un modal centrado

Condición clave:
- mantener exactamente la misma lógica actual de activación
- solo cambiar la presentación visual

### Objetivo UX/UI

Convertir el gesto:

`oferta importada -> plantilla -> activación`

en un momento claro, demo-friendly y más enterprise.

### Especificación resumida del modal

Overlay:
- `position: fixed`
- `inset: 0`
- fondo oscuro con blur
- centrado total

Card:
- ancho aprox `600px`
- fondo blanco
- `border-radius: 16px`
- sombra profunda
- animación de entrada suave

Header:
- badge verde `Cruce detectado`
- título `Activar entrevista IA`
- botón cerrar `X`

Cuerpo:
- columna oferta
- flecha central
- columna plantilla

Fila de métricas:
- `Límite: 10 entrevistas`
- `Caducidad enlace: 5 días`
- `Idioma: Español España`

Banner condicional:
- si la asignación es sugerida por IA

Footer:
- CTA primaria `Activar y lanzar`
- texto de ayuda
- CTA secundaria `Cancelar`

Toast esperado al confirmar:

```txt
✓ Entrevista activada — Ana lista para [nombre oferta]
```

Commit sugerido:

```txt
feat: modal de activación drag-and-drop en Mapeo y activación
```

---

## Bloque 5 — Mejoras de valor para la demo

### 1. Reemplazar drawer por modal centrado

Qué hace:
- convierte la activación en un momento de producto claro

Archivo:
- `src/pages/interviews/InterviewMapping.jsx`

Esfuerzo:
- medio

Por qué impacta:
- hace más comprensible la relación entre oferta importada, plantilla y activación

### 2. Limpiar sidebar a arquitectura final

Archivos:
- `src/components/layout/Sidebar.jsx`
- `src/components/layout/AppShell.jsx`
- `src/components/ui/OnboardingTour.jsx`
- `src/components/layout/Header.jsx`

Esfuerzo:
- bajo

Por qué impacta:
- elimina sensación de navegación transitoria o beta

### 3. Eliminar duplicidades del kanban

Archivos:
- `src/components/pipeline/KanbanBoard.jsx`
- `src/components/pipeline/KanbanColumn.jsx`

Esfuerzo:
- bajo

Por qué impacta:
- la pantalla principal de trabajo gana claridad y madurez visual

### 4. Renombrar microcopy a lenguaje de RRHH

Archivos probables:
- `src/pages/Inbox.jsx`
- `src/pages/CandidateProfile.jsx`
- `src/pages/Dashboard.jsx`
- `src/pages/interviews/InterviewOperations.jsx`
- `src/pages/interviews/InterviewMapping.jsx`

Esfuerzo:
- medio

Por qué impacta:
- mejora credibilidad ante una directora o técnica de RRHH

### 5. Añadir fallback operativo a `Filtrar con IA`

Archivo:
- `src/components/pipeline/FilterButton.jsx`

Esfuerzo:
- medio

Por qué impacta:
- reduce el mayor riesgo funcional de la demo en directo

### 6. Reforzar mensaje de separación entre plantilla y oferta activa

Archivos:
- `src/pages/interviews/InterviewTemplates.jsx`
- `src/components/pipeline/JobSettingsDrawer.jsx`

Esfuerzo:
- bajo

Por qué impacta:
- evita dudas sobre consistencia de entrevistas ya lanzadas

---

## Vocabulario recomendado para RRHH

Sustituciones propuestas:

- `Filtrar con IA` → `Evaluar candidaturas con IA`
- `Mapeo y activación` → `Asignación y activación`
- `Bandeja de entrevistas` → `Seguimiento`
- `Plantillas y Ana` → `Plantillas`
- `Indicadores de ajuste` → `Indicadores de idoneidad`
- `Aprobar` → `Avanzar candidatura`
- `No continuar` → `Descartar candidatura`
- `Guía reutilizada` → `Plantilla aplicada`
- `Asignación sugerida` → `Plantilla sugerida`
- `Simulación` → `Canales de entrevista`

---

## Modales recomendados

### Modal — Avanzar candidatura

Título:
- `Avanzar candidatura`

Cuerpo:
- `Vas a validar esta candidatura para que continúe en el proceso de selección y quede lista para su publicación en Taleo.`

Botones:
- `Cancelar`
- `Avanzar candidatura`

### Modal — Descartar candidatura

Título:
- `Descartar candidatura`

Cuerpo:
- `Vas a cerrar esta candidatura para la oferta actual. Esta acción dejará constancia de la decisión de RRHH en el proceso de selección.`

Botones:
- `Cancelar`
- `Descartar candidatura`

### Modal — Activar proceso de entrevista

Título:
- `Activar proceso de entrevista`

Cuerpo:
- `La oferta importada se vinculará a esta plantilla de entrevista y pasará a estar disponible como oferta activa. Revisa el cruce, el límite de entrevistas y los ajustes finales antes de continuar.`

Botones:
- `Cancelar`
- `Activar y lanzar`

---

## Orden de ejecución recomendado

1. Resolver correctamente el snapshot git
2. Corregir sidebar y nomenclatura final
3. Quitar auto-trigger del onboarding
4. Eliminar redundancias del kanban
5. Añadir fallback a `Filtrar con IA`
6. Ajustar microcopy a vocabulario RRHH
7. Reemplazar el drawer por modal centrado en `Mapeo y activación`
8. Compactar `InstructionBanner` y homogenizar columnas
9. Corregir el pre-state de entrevista con datos reales
10. Pasada final de QA visual y documentación

---

## Resumen ejecutivo

Totales detectados en la auditoría:

- Bugs críticos: `3`
- Redundancias: `4`
- Correcciones de sidebar: `8`
- Mejoras de valor para la demo: `6`
- Tiempo estimado de ejecución: `6 horas`

---

## Nota final

Este archivo representa el **plan de Codex** para la siguiente iteración de mejora de Selekta IA.

No debe interpretarse como:
- trabajo ya ejecutado
- estado definitivo del producto
- sustitución de `RECRUITAI_PROJECT_HISTORY.md`

Debe interpretarse como:
- hoja de ruta concreta
- plan consolidado de auditoría
- base para una siguiente ejecución controlada
