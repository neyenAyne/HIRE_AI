import { useNavigate } from 'react-router-dom';
import { Monitor, CheckCircle, XCircle, ArrowRight } from 'lucide-react';

export default function InterviewSimulation() {
  const navigate = useNavigate();

  return (
    <div className="sim-page">
      <div className="sim-header">
        <h1 className="sim-title">Canales de entrevista</h1>
        <p className="sim-sub">Selekta IA puede entregar las entrevistas por dos canales según el perfil del candidato</p>
      </div>

      <div className="sim-cards">
        {/* === Card WhatsApp === */}
        <div className="sim-card">
          <div className="sim-card-head">
            {/* WhatsApp SVG icon */}
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="16" fill="#25D366"/>
              <path d="M22.5 9.5C20.8 7.8 18.5 6.8 16 6.8C10.8 6.8 6.6 11 6.6 16.2C6.6 17.9 7.1 19.6 7.9 21L6.5 25.5L11.1 24.1C12.4 24.9 13.9 25.4 15.5 25.4H16C21.2 25.4 25.4 21.2 25.4 16C25.4 13.5 24.2 11.2 22.5 9.5ZM16 23.9C14.6 23.9 13.2 23.5 12 22.8L11.7 22.6L8.7 23.5L9.6 20.6L9.4 20.3C8.6 19 8.2 17.6 8.2 16.2C8.2 11.9 11.7 8.4 16.1 8.4C18.2 8.4 20.2 9.2 21.7 10.7C23.2 12.2 24 14.1 24 16.2C23.9 20.5 20.4 23.9 16 23.9ZM20.4 18.1C20.1 17.9 18.7 17.3 18.4 17.1C18.1 17 18 16.9 17.8 17.2C17.6 17.5 17.2 18 17 18.2C16.9 18.4 16.7 18.4 16.5 18.3C15.3 17.7 14.5 17.2 13.7 15.9C13.5 15.5 13.9 15.5 14.3 14.8C14.4 14.6 14.3 14.5 14.2 14.3C14.1 14.1 13.7 12.8 13.4 12.2C13.2 11.6 12.9 11.7 12.7 11.7C12.5 11.7 12.4 11.7 12.2 11.7C12 11.7 11.6 11.8 11.3 12.1C11 12.4 10.3 13 10.3 14.3C10.3 15.6 11.3 16.9 11.5 17.1C11.7 17.3 13.7 20.3 16.6 21.4C18.5 22.1 19.3 22.2 20.3 22C20.9 21.9 22.1 21.3 22.4 20.6C22.7 19.9 22.7 19.3 22.6 19.1C22.5 19 22.4 18.9 22.2 18.8L20.4 18.1Z" fill="white"/>
            </svg>
            <div>
              <h2 className="sim-card-title">WhatsApp Business</h2>
              <span className="sim-badge sim-badge-future">Fase 2 · 3-4 meses</span>
            </div>
          </div>

          {/* Chat mockup */}
          <div className="sim-wa-mockup">
            <div className="wa-msg wa-msg-ana">👋 Hola, soy Ana de EULEN. ¿Puedes contestar unas preguntas sobre el puesto?</div>
            <div className="wa-msg wa-msg-candidate">Sí, adelante</div>
            <div className="wa-msg wa-msg-ana">¿Tienes disponibilidad para trabajar en turno de noche?</div>
            <div className="wa-msg wa-msg-candidate">Sí, tengo disponibilidad completa</div>
          </div>

          <div className="sim-metrics">
            <div className="sim-metric">
              <span className="sim-metric-label">Tasa de respuesta estimada</span>
              <span className="sim-metric-value">85–90%</span>
            </div>
            <div className="sim-metric">
              <span className="sim-metric-label">Coste por entrevista</span>
              <span className="sim-metric-value">~€0.05</span>
            </div>
            <div className="sim-metric">
              <span className="sim-metric-label">Fricción de acceso</span>
              <span className="sim-metric-value sim-metric-good">Muy baja</span>
            </div>
          </div>

          <div className="sim-pros-cons">
            <div className="sim-pros">
              {['No requiere app nueva ni registro', 'El candidato ya usa WhatsApp', 'Altas tasas de apertura (98%)'].map(p => (
                <div key={p} className="sim-pro"><CheckCircle size={13} style={{color:'#25D366', flexShrink:0}} />{p}</div>
              ))}
            </div>
            <div className="sim-cons">
              {['Requiere cuenta WhatsApp Business API', 'Coste de mensajes de plataforma'].map(c => (
                <div key={c} className="sim-con"><XCircle size={13} style={{color:'var(--red)', flexShrink:0}} />{c}</div>
              ))}
            </div>
          </div>

          <button className="btn btn-ghost" style={{width:'100%', justifyContent:'center', marginTop:'auto'}}>
            Explorar esta opción
          </button>
        </div>

        {/* === Card Navegador === */}
        <div className="sim-card sim-card-active">
          <div className="sim-card-head">
            <Monitor size={28} style={{color:'var(--blue)'}} />
            <div>
              <h2 className="sim-card-title">Navegador web</h2>
              <span className="sim-badge sim-badge-active">Activo ahora</span>
            </div>
          </div>

          {/* Browser mockup */}
          <div className="sim-browser-mockup">
            <div className="sim-ana-avatar">A</div>
            <div className="sim-browser-bubble sim-bubble-ana">Cuéntame sobre tu experiencia en seguridad privada</div>
            <div className="sim-browser-bubble sim-bubble-candidate">Llevo 5 años trabajando como vigilante en centros comerciales...</div>
          </div>

          <div className="sim-metrics">
            <div className="sim-metric">
              <span className="sim-metric-label">Tasa de respuesta estimada</span>
              <span className="sim-metric-value">60–70%</span>
            </div>
            <div className="sim-metric">
              <span className="sim-metric-label">Coste por entrevista</span>
              <span className="sim-metric-value">~€0.12</span>
            </div>
            <div className="sim-metric">
              <span className="sim-metric-label">Fricción de acceso</span>
              <span className="sim-metric-value sim-metric-warn">Media</span>
            </div>
          </div>

          <div className="sim-pros-cons">
            <div className="sim-pros">
              {['Entrevista por voz, más natural', 'Transcripción automática completa', 'Demo disponible hoy mismo'].map(p => (
                <div key={p} className="sim-pro"><CheckCircle size={13} style={{color:'var(--green)', flexShrink:0}} />{p}</div>
              ))}
            </div>
            <div className="sim-cons">
              {['Requiere enlace y acceso al navegador', 'Menor tasa de apertura que WhatsApp'].map(c => (
                <div key={c} className="sim-con"><XCircle size={13} style={{color:'var(--red)', flexShrink:0}} />{c}</div>
              ))}
            </div>
          </div>

          <button
            className="btn btn-primary"
            style={{width:'100%', justifyContent:'center', marginTop:'auto'}}
            onClick={() => navigate('/entrevistas/mapeo')}
          >
            Ir a sala de entrevista <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="sim-footer-note">
        <strong>Recomendación para EULEN:</strong> Para el perfil de candidato de EULEN (vigilantes, limpieza, recepción), recomendamos <strong>WhatsApp Business</strong> en producción por su mayor tasa de respuesta y menor fricción de acceso. La implementación actual por navegador es ideal para la fase de validación.
      </div>

      <style>{`
        .sim-page { display: flex; flex-direction: column; gap: 24px; max-width: 900px; }
        .sim-title { font-size: 22px; font-weight: 700; color: var(--navy); margin: 0 0 4px; }
        .sim-sub { font-size: 13px; color: var(--text-3); margin: 0; }
        .sim-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .sim-card {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .sim-card-active { border-color: var(--blue); border-width: 2px; }
        .sim-card-head { display: flex; align-items: center; gap: 12px; }
        .sim-card-title { font-size: 16px; font-weight: 700; color: var(--navy); margin: 0 0 4px; }
        .sim-badge {
          font-size: 11px;
          font-weight: 500;
          padding: 2px 8px;
          border-radius: 10px;
          display: inline-block;
        }
        .sim-badge-future { background: var(--bg-page); color: var(--text-3); border: 1px solid var(--border); }
        .sim-badge-active { background: var(--green-bg); color: var(--green); border: 1px solid var(--green); }

        /* WhatsApp mockup */
        .sim-wa-mockup {
          background: #ECE5DD;
          border-radius: var(--radius);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .wa-msg {
          max-width: 80%;
          padding: 6px 10px;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.4;
        }
        .wa-msg-ana {
          background: white;
          color: #111;
          align-self: flex-start;
          border-radius: 0 8px 8px 8px;
        }
        .wa-msg-candidate {
          background: #DCF8C6;
          color: #111;
          align-self: flex-end;
          border-radius: 8px 0 8px 8px;
        }

        /* Browser mockup */
        .sim-browser-mockup {
          background: var(--bg-page);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }
        .sim-ana-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--navy); color: white;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700;
        }
        .sim-browser-bubble {
          max-width: 85%; padding: 7px 11px;
          border-radius: 8px; font-size: 12px; line-height: 1.4;
        }
        .sim-bubble-ana { background: var(--bg); border: 1px solid var(--border); color: var(--text-1); }
        .sim-bubble-candidate {
          background: var(--blue);
          color: white;
          align-self: flex-end;
          border-radius: 8px 0 8px 8px;
        }

        /* Metrics */
        .sim-metrics {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 10px 12px;
          background: var(--bg-page);
          border-radius: var(--radius);
        }
        .sim-metric { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
        .sim-metric-label { color: var(--text-3); }
        .sim-metric-value { font-weight: 600; color: var(--text-1); }
        .sim-metric-good { color: var(--green); }
        .sim-metric-warn { color: var(--yellow); }

        /* Pros/cons */
        .sim-pros-cons { display: flex; flex-direction: column; gap: 4px; }
        .sim-pro, .sim-con {
          display: flex; align-items: flex-start; gap: 6px;
          font-size: 12px; color: var(--text-2); line-height: 1.4;
        }

        /* Footer note */
        .sim-footer-note {
          background: var(--blue-pale);
          border-left: 3px solid var(--blue);
          border-radius: var(--radius);
          padding: 12px 16px;
          font-size: 13px;
          color: var(--text-2);
          line-height: 1.6;
        }

        @media (max-width: 700px) {
          .sim-cards { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
