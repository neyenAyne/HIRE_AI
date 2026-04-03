export default function InterviewSimulation() {
  return (
    <div style={{ padding: 32, maxWidth: 760 }}>
      <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: 'var(--navy)' }}>Simulación</h1>
      <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--text-3)' }}>
        Aquí podrás ensayar escenarios de entrevistas y validaciones. Próximamente.
      </p>
      <div
        style={{
          marginTop: 24,
          border: '1px dashed var(--border-strong)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-card)',
          padding: '40px 32px',
          textAlign: 'center',
          color: 'var(--text-3)',
        }}
      >
        La simulación avanzada quedará disponible en una siguiente iteración de la demo.
      </div>
    </div>
  );
}
