const STEP_GAP_MS = 30 * 60 * 1000;

function toTimestamp(value) {
  if (!value) return null;
  const ts = new Date(value).getTime();
  return Number.isNaN(ts) ? null : ts;
}

export function getAuditTimelineDates(candidate, job) {
  const atsAt = toTimestamp(candidate?.atsPublishedAt);
  const approvalAt = toTimestamp(candidate?.humanApprovedAt) ?? (atsAt != null ? atsAt - STEP_GAP_MS : null);
  const interviewAt = toTimestamp(candidate?.interviewCompletedAt) ?? (approvalAt != null ? approvalAt - STEP_GAP_MS : null);

  const importedAt =
    toTimestamp(candidate?.importedAt) ??
    toTimestamp(job?.createdAt) ??
    (interviewAt != null ? interviewAt - (2 * STEP_GAP_MS) : approvalAt != null ? approvalAt - (3 * STEP_GAP_MS) : atsAt != null ? atsAt - (4 * STEP_GAP_MS) : null);

  const aiEvaluatedAt =
    toTimestamp(candidate?.aiEvaluatedAt) ??
    (importedAt != null ? importedAt + STEP_GAP_MS : interviewAt != null ? interviewAt - STEP_GAP_MS : approvalAt != null ? approvalAt - (2 * STEP_GAP_MS) : atsAt != null ? atsAt - (3 * STEP_GAP_MS) : null);

  return {
    importedAt,
    aiEvaluatedAt,
    interviewAt,
    approvalAt,
    atsAt,
  };
}
