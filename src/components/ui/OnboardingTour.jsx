import { useState, useEffect, useRef } from 'react';

const STEPS = [
  {
    selector: '.sidebar-nav',
    title: 'Tu panel de navegación',
    desc: 'Aquí accedes a todas las secciones: ofertas activas, candidatos y la bandeja de entrada con las acciones del día.',
    position: 'right',
  },
  {
    selector: '.kpi-grid',
    title: 'Estado del proceso en tiempo real',
    desc: 'Estos indicadores muestran cuántos candidatos hay en cada etapa. Haz clic en cualquiera para ir directamente a esa vista.',
    position: 'bottom',
  },
  {
    selector: '[data-tour="inbox-link"]',
    title: 'Tu bandeja de entrada inteligente',
    desc: 'La IA prioriza automáticamente lo que necesita tu atención hoy: entrevistas sin validar, invitaciones por vencer y candidatos listos para publicar.',
    position: 'bottom',
  },
  {
    selector: '.pipeline-flow-bar',
    title: 'El pipeline de cada oferta',
    desc: 'Dentro de cada oferta activa encontrarás el kanban: los candidatos avanzan de izquierda a derecha, desde que llegan hasta que se publican en Taleo.',
    position: 'bottom',
  },
  {
    selector: '[data-tour="sim-button"]',
    title: 'Ana hace la entrevista por ti',
    desc: 'Ana es la entrevistadora IA de EULEN. Lanza una entrevista y devuelve un score y evaluación completa en minutos.',
    position: 'top',
  },
];

export default function OnboardingTour({ onDone }) {
  const [step, setStep] = useState(0);
  const [active, setActive] = useState(false);
  const [targetRect, setTargetRect] = useState(null);
  const spotlightRef = useRef(null);

  // Auto-start on first visit
  useEffect(() => {
    if (!localStorage.getItem('selekta_tour_done')) {
      // Small delay to ensure DOM is ready
      setTimeout(() => setActive(true), 800);
    }
  }, []);

  // Update spotlight position when step changes
  useEffect(() => {
    if (!active) return;
    const el = document.querySelector(STEPS[step].selector);
    if (el) {
      const rect = el.getBoundingClientRect();
      setTargetRect(rect);
      // Apply spotlight class
      el.classList.add('tour-spotlight-active');
      return () => el.classList.remove('tour-spotlight-active');
    } else {
      setTargetRect(null);
    }
  }, [step, active]);

  function finish() {
    setActive(false);
    localStorage.setItem('selekta_tour_done', 'true');
    onDone?.();
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      finish();
    }
  }

  function prev() {
    if (step > 0) setStep(s => s - 1);
  }

  if (!active) return null;

  const currentStep = STEPS[step];

  // Calculate tooltip position
  let tooltipStyle = { position: 'fixed', zIndex: 9002, width: 300 };
  if (targetRect) {
    const pos = currentStep.position;
    if (pos === 'right') {
      tooltipStyle.left = targetRect.right + 16;
      tooltipStyle.top = Math.max(20, targetRect.top);
    } else if (pos === 'bottom') {
      tooltipStyle.left = Math.max(16, Math.min(targetRect.left, window.innerWidth - 316));
      tooltipStyle.top = targetRect.bottom + 12;
    } else if (pos === 'top') {
      tooltipStyle.left = Math.max(16, Math.min(targetRect.left, window.innerWidth - 316));
      tooltipStyle.bottom = window.innerHeight - targetRect.top + 12;
      tooltipStyle.top = 'auto';
    } else {
      // center
      tooltipStyle.left = '50%';
      tooltipStyle.top = '50%';
      tooltipStyle.transform = 'translate(-50%, -50%)';
    }
  } else {
    // No element found — center on screen
    tooltipStyle.left = '50%';
    tooltipStyle.top = '50%';
    tooltipStyle.transform = 'translate(-50%, -50%)';
  }

  return (
    <>
      {/* Overlay */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9000,
          background: 'transparent',
          pointerEvents: 'none',
        }}
      />

      {/* Tooltip */}
      <div className="tour-tooltip" style={tooltipStyle}>
        {/* Progress dots */}
        <div className="tour-dots">
          {STEPS.map((_, i) => (
            <div key={i} className={`tour-dot${i === step ? ' active' : ''}`} />
          ))}
        </div>

        <div className="tour-title">{currentStep.title}</div>
        <div className="tour-desc">{currentStep.desc}</div>

        <div className="tour-actions">
          <button className="tour-skip" onClick={finish}>Saltar tour</button>
          <div style={{ display: 'flex', gap: 8 }}>
            {step > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={prev}>← Anterior</button>
            )}
            <button className="btn btn-primary btn-sm" onClick={next}>
              {step === STEPS.length - 1 ? 'Finalizar' : 'Siguiente →'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
