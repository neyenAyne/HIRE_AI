import { useApp } from '../../context/AppContext';
import { STAGES } from '../../utils/constants';

function Card({ label, value, subText, index }) {
  return (
    <div
      className="kpi-card card animate-fade-in"
      style={{ animationDelay: `${index * 80}ms`, opacity: 0 }}
    >
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      {subText && <div className="kpi-sub">{subText}</div>}
    </div>
  );
}

export default function KpiCards() {
  const { candidates } = useApp();

  const total = candidates.length;

  const filtrados = candidates.filter(c => c.aiScore !== null && c.aiScore !== undefined).length;
  const tasaPaso = total > 0 ? Math.round((filtrados / total) * 100) : 0;

  const entrevistados = candidates.filter(c => c.interviewScore !== null && c.interviewScore !== undefined).length;
  const entrevistaPendiente = candidates.filter(c => c.stage === STAGES.ENTREVISTA_PENDIENTE).length;

  const publicados = candidates.filter(c => c.publishedToATS === true).length;

  return (
    <>
      <Card
        index={0}
        label="Candidatos totales"
        value={total}
        subText="Importados desde Infojobs"
      />
      <Card
        index={1}
        label="Filtrados por IA"
        value={filtrados}
        subText={`↑ ${tasaPaso}% tasa paso`}
      />
      <Card
        index={2}
        label="Entrevistas realizadas"
        value={entrevistados}
        subText={`${entrevistaPendiente} pendientes`}
      />
      <Card
        index={3}
        label="Publicados en ATS"
        value={publicados}
        subText="Taleo Oracle"
      />

      <style>{`
        .kpi-card {
          padding: 20px 24px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .kpi-value {
          font-size: 36px;
          font-weight: 700;
          color: var(--navy);
          line-height: 1.1;
        }
        .kpi-label {
          font-size: 14px;
          color: var(--text-2);
          font-weight: 500;
          margin-top: 2px;
        }
        .kpi-sub {
          font-size: 12px;
          color: var(--text-3);
          margin-top: 2px;
        }
      `}</style>
    </>
  );
}
