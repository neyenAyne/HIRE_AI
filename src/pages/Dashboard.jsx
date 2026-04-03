import { useRef, useEffect } from 'react';
import { Chart, registerables } from 'chart.js';
import { FileSearch, SendHorizonal, Hourglass, ClipboardCheck, CheckSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STAGES, STAGE_ORDER, FUNNEL_STAGE_LABELS } from '../utils/constants';

Chart.register(...registerables);

// ---------------------------------------------------------------------------
// Pipeline bar chart
// ---------------------------------------------------------------------------
function PipelineChart({ stageCounts, stageLabels }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current?.destroy();

    const BAR_COLORS = ['#1E3A8A', '#1D4ED8', '#2563EB', '#3B82F6', '#60A5FA'];
    const maxCount = Math.max(...stageCounts, 1);

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: stageLabels,
        datasets: [{
          data: stageCounts,
          backgroundColor: BAR_COLORS,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.7,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: i => ` ${i.raw} candidatos` },
            backgroundColor: '#1E293B',
            cornerRadius: 6,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { font: { size: 11 }, color: '#64748B', maxRotation: 0 },
          },
          y: { display: false, max: maxCount * 1.35 },
        },
        layout: { padding: { top: 30 } },
      },
      plugins: [{
        id: 'topNums',
        afterDatasetsDraw(chart) {
          const { ctx, data } = chart;
          chart.getDatasetMeta(0).data.forEach((bar, i) => {
            ctx.save();
            ctx.font = '600 18px "IBM Plex Mono", monospace';
            ctx.fillStyle = BAR_COLORS[i];
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(data.datasets[0].data[i], bar.x, bar.y - 3);
            ctx.restore();
          });
        },
      }],
    });

    return () => chartRef.current?.destroy();
  }, [stageCounts, stageLabels]);

  return (
    <div style={{ position: 'relative', height: 200 }}>
      <canvas ref={canvasRef} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Donut chart
// ---------------------------------------------------------------------------
function DonutChart({ hire, second, discard, noInterview, entrevistaCount }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current?.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Aprobado', 'Revisión adicional', 'No continúa', 'Sin entrevistar'],
        datasets: [{
          data: [hire, second, discard, noInterview],
          backgroundColor: ['#059669', '#94A3B8', '#CBD5E1', '#E2E8F0'],
          borderWidth: 0,
          hoverOffset: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: i => ` ${i.raw} candidatos` },
            backgroundColor: '#1E293B',
            cornerRadius: 6,
          },
        },
      },
      plugins: [{
        id: 'centerText',
        beforeDraw(chart) {
          const { ctx, chartArea: { top, bottom, left, right } } = chart;
          const cx = (left + right) / 2;
          const cy = (top + bottom) / 2;
          ctx.save();
          ctx.font = '700 20px "IBM Plex Mono",monospace';
          ctx.fillStyle = '#002664';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(entrevistaCount), cx, cy - 8);
          ctx.font = '400 10px system-ui';
          ctx.fillStyle = '#8A93A8';
          ctx.fillText('entrevistas', cx, cy + 9);
          ctx.restore();
        },
      }],
    });

    return () => chartRef.current?.destroy();
  }, [hire, second, discard, noInterview, entrevistaCount]);

  const legendItems = [
    { label: 'Aprobado', count: hire, color: '#059669' },
    { label: 'Revisión adicional', count: second, color: '#94A3B8' },
    { label: 'No continúa', count: discard, color: '#CBD5E1' },
    { label: 'Sin entrevistar', count: noInterview, color: '#E2E8F0' },
  ];

  return (
    <>
      <div style={{ position: 'relative', height: 160 }}>
        <canvas ref={canvasRef} />
      </div>
      <div className="donut-legend">
        {legendItems.map(item => (
          <div key={item.label} className="donut-legend-item">
            <span className="donut-legend-dot" style={{ background: item.color }} />
            <span className="donut-legend-label">{item.label}</span>
            <span className="donut-legend-count">{item.count}</span>
          </div>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Main Dashboard
// ---------------------------------------------------------------------------
export default function Dashboard() {
  const { candidates } = useApp();

  // Operational KPIs — what does RRHH need to do today?
  const cvsPorEvaluar = candidates.filter(c => c.stage === 'nuevo' && c.aiScore === null).length;
  const listosParaEntrevistar = candidates.filter(c => c.stage === 'filtradoIA').length;
  const entrevistasEnEspera = candidates.filter(c => c.stage === 'entrevistaPendiente').length;
  const pendienteRevision = candidates.filter(c => c.interviewScore !== null && c.humanApproved === null).length;
  const listosParaPublicar = candidates.filter(c => c.humanApproved === true && !c.publishedToATS).length;

  // Donut data
  const hire = candidates.filter(c => c.interviewRecommendation === 'hire').length;
  const second = candidates.filter(c => c.interviewRecommendation === 'second_interview').length;
  const discard = candidates.filter(c => c.interviewRecommendation === 'discard').length;
  const noInterview = candidates.filter(c => c.interviewScore === null).length;
  const entrevistaCount = candidates.filter(c => c.interviewScore !== null).length;

  // Pipeline
  const stageCounts = STAGE_ORDER.map(stage => candidates.filter(c => c.stage === stage).length);
  const stageLabels = STAGE_ORDER.map(stage => FUNNEL_STAGE_LABELS[stage]);

  const kpis = [
    { icon: FileSearch,     value: cvsPorEvaluar,       label: 'CVs por evaluar',         sub: 'Nuevos sin filtro IA',       urgent: cvsPorEvaluar > 0,       warn: false },
    { icon: SendHorizonal,  value: listosParaEntrevistar, label: 'Listos para entrevistar', sub: 'Preseleccionados, sin cita', urgent: listosParaEntrevistar > 0, warn: false },
    { icon: Hourglass,      value: entrevistasEnEspera,  label: 'Entrevistas en espera',   sub: 'Link enviado, sin completar', urgent: false,                    warn: false },
    { icon: ClipboardCheck, value: pendienteRevision,    label: 'Pendientes de revisión',  sub: 'Entrevistas sin validar',     urgent: pendienteRevision > 0,    warn: true },
    { icon: CheckSquare,    value: listosParaPublicar,   label: 'Listos para publicar',    sub: 'Aprobados, sin subir a ATS',  urgent: listosParaPublicar > 0,   warn: false },
  ];

  return (
    <div className="dashboard-root">
      <div className="dash-header">
        <h1 className="dash-title">Dashboard</h1>
        <p className="dash-subtitle">Estado operativo del proceso de selección</p>
      </div>

      {/* Row 1 — Operational KPI cards */}
      <div className="kpi-grid">
        {kpis.map(({ icon: Icon, value, label, sub, urgent, warn }) => {
          const isWarn = warn && value > 0;
          const isUrgent = urgent && value > 0;
          const isOk = value === 0;
          return (
            <div key={label} className={`kpi-card${isWarn ? ' kpi-card--warn' : ''}`}>
              <div className={`kpi-icon-wrap${isUrgent ? ' kpi-icon--urgent' : ''}${isOk ? ' kpi-icon--ok' : ''}`}>
                <Icon size={15} />
              </div>
              <div className={`kpi-value${isWarn ? ' kpi-value--warn' : ''}${isOk ? ' kpi-value--ok' : ''}`}>
                {value}
              </div>
              <div className="kpi-label">{label}</div>
              <div className="kpi-sub">{sub}</div>
            </div>
          );
        })}
      </div>

      {/* Row 2 — Pipeline + Donut */}
      <div className="charts-row">
        <div className="chart-panel chart-panel-wide">
          <p className="chart-title">Pipeline de selección</p>
          <p className="chart-sub">Candidatos por etapa del proceso</p>
          <PipelineChart stageCounts={stageCounts} stageLabels={stageLabels} />
        </div>

        <div className="chart-panel chart-panel-narrow">
          <p className="chart-title">Resultado entrevistas IA</p>
          <p className="chart-sub">Recomendación de la entrevistadora Ana</p>
          <DonutChart
            hire={hire}
            second={second}
            discard={discard}
            noInterview={noInterview}
            entrevistaCount={entrevistaCount}
          />
        </div>
      </div>

      <style>{`
        .dashboard-root {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .dash-header { margin-bottom: 2px; }
        .dash-title {
          font-size: 22px;
          font-weight: 700;
          color: var(--navy);
          margin: 0 0 4px;
          line-height: 1.2;
        }
        .dash-subtitle {
          font-size: 13px;
          color: var(--text-3);
          margin: 0;
        }

        /* KPI grid */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 14px;
        }
        .kpi-card {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 18px 20px;
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .kpi-card--warn {
          background: var(--yellow-bg);
          border-color: var(--yellow);
        }
        .kpi-icon-wrap {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 30px;
          height: 30px;
          border-radius: var(--radius);
          background: var(--blue-pale);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--blue);
        }
        .kpi-icon--urgent {
          background: var(--yellow-bg);
          border: 1px solid var(--yellow);
          color: var(--yellow);
        }
        .kpi-icon--ok {
          background: var(--green-bg);
          border: 1px solid var(--green);
          color: var(--green);
        }
        .kpi-card--warn .kpi-icon-wrap {
          background: var(--yellow-bg);
          border: 1px solid var(--yellow);
          color: var(--yellow);
        }
        .kpi-value {
          font-size: 32px;
          font-weight: 700;
          color: var(--navy);
          font-family: 'IBM Plex Mono', monospace;
          line-height: 1.1;
          margin-bottom: 4px;
          padding-right: 36px;
        }
        .kpi-value--warn { color: var(--yellow); }
        .kpi-value--ok { color: var(--green); }
        .kpi-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-2);
        }
        .kpi-sub {
          font-size: 11px;
          color: var(--text-3);
          margin-top: 2px;
        }

        /* Charts */
        .charts-row {
          display: flex;
          gap: 16px;
        }
        .chart-panel {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 18px 20px;
        }
        .chart-panel-wide { flex: 3; }
        .chart-panel-narrow { flex: 2; }
        .chart-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--navy);
          margin: 0;
        }
        .chart-sub {
          font-size: 12px;
          color: var(--text-3);
          margin: 2px 0 14px;
        }

        /* Donut legend */
        .donut-legend {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 14px;
        }
        .donut-legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .donut-legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
          border: 1px solid rgba(0,0,0,0.08);
        }
        .donut-legend-label {
          flex: 1;
          font-size: 12px;
          color: var(--text-2);
        }
        .donut-legend-count {
          font-size: 12px;
          font-weight: 600;
          color: var(--navy);
          font-family: 'IBM Plex Mono', monospace;
        }

        /* Responsive */
        @media (max-width: 1100px) {
          .kpi-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 900px) {
          .kpi-grid { grid-template-columns: repeat(2, 1fr); }
          .charts-row { flex-direction: column; }
          .chart-panel-wide,
          .chart-panel-narrow { flex: none; }
        }
        @media (max-width: 600px) {
          .kpi-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
