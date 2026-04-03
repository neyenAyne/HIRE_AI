# RecruitAI — Prompt base de sesión con trazabilidad completa

## Antes de empezar

1. Leer `RECRUITAI_PROJECT_HISTORY.md`
2. Revisar la última sesión registrada
3. No romper funcionalidad existente
4. Todo el texto visible para usuario debe quedar en español
5. Todo el código debe quedar en inglés
6. Si añades bloques nuevos o fixes quirúrgicos, deja un comentario identificable con el agente:
   - `Claude session fix`
   - `Codex audit fix`

---

## Objetivo de la sesión

[Describir aquí el objetivo concreto de la sesión]

---

## Reglas de ejecución

- Haz cambios mínimos, quirúrgicos y consistentes con el estilo actual del repo
- No reescribas archivos enteros salvo que sea estrictamente necesario
- No marques un issue como `DONE` sin verificación mínima
- Si el entorno no permite `npm`, indícalo explícitamente al final
- No inventes verificación ni estados de completitud
- Si introduces un riesgo nuevo o detectas un riesgo viejo no documentado, añádelo al historial

---

## Al finalizar, actualiza `RECRUITAI_PROJECT_HISTORY.md` usando EXACTAMENTE esta estructura

```md
### Sesión [N] — [Título corto]
**Fecha:** [YYYY-MM-DD]
**Autor:** Neyen Bonansea
**Agente:** [Claude Code | Codex GPT-5]
**Prompt:** `[nombre exacto del prompt o "ad-hoc"]`
**Objetivo:** [objetivo concreto de la sesión]

**Archivos modificados:**
- `ruta/archivo1`
- `ruta/archivo2`

**Cambios aplicados:**
- cambio 1
- cambio 2
- cambio 3

**Bloques añadidos identificables:**
- `ruta/archivo` — comentario, helper, nota visual o fix reconocible
- `ruta/archivo` — bloque nuevo importante

**No implementado:**
- punto pendiente 1
- punto pendiente 2

**Verificación:**
- comprobación real 1
- comprobación real 2
- si no se pudo ejecutar algo, decirlo claramente

**Riesgos pendientes:**
- riesgo 1
- riesgo 2

**Estado de la app:** [estado real, sin exagerar]
```

---

## Además

- Si la sesión cambia el backlog, actualizar también `Backlog técnico (para producción)`
- Si la sesión introduce una nueva convención de trabajo, documentarla en el history
- Si se crea un prompt nuevo, añadirlo también a `Archivos de prompts generados`
- Si un cambio fue hecho por Codex y debe ser visible para Claude, deja un marcador identificable en código o doc
