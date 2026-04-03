import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Briefcase, Plug, RotateCcw, MessageSquareQuote, AlertTriangle, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import BrandMark from './BrandMark';

export default function Sidebar({ isOpen, onClose }) {
  const { jobs, getCandidatesForJob, addToast, resetData, getOrchestrations, candidates } = useApp();

  const inboxCount = candidates.filter(c => {
    if (c.interviewScore !== null && c.humanApproved === null) return true;
    if (c.humanApproved === true && !c.publishedToATS) return true;
    if (c.stage === 'entrevistaPendiente' && c.interviewLinkSentAt) {
      const sentDays = Math.floor((Date.now() - new Date(c.interviewLinkSentAt)) / 86400000);
      const expiresIn = c.interviewLinkExpiresAt
        ? Math.ceil((new Date(c.interviewLinkExpiresAt) - Date.now()) / 86400000)
        : null;
      return (expiresIn !== null && expiresIn <= 2) || sentDays > 5;
    }
    return false;
  }).length;
  const orchs = getOrchestrations();
  const activeJobs = jobs.filter(j => {
    if (j.status !== 'active') return false;
    const orch = orchs.find(o => o.mappedJobId === j.id);
    return !orch || orch.isVisibleInActiveOffers;
  });

  const handleResetDemo = () => {
    const confirmed = window.confirm(
      '¿Quieres restablecer la demo al estado inicial? Se perderán los cambios locales de candidatos, pipeline y configuración.'
    );
    if (!confirmed) return;

    resetData();
    addToast('La demo se ha restablecido al estado inicial.', 'success');
    onClose?.();
  };

  return (
    <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
      <div className="sidebar-logo">
        <BrandMark size="sm" />
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-nav-main">
          <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={onClose}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/inbox" data-tour="inbox-link" className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={onClose}>
            <Inbox size={18} />
            <span>Bandeja de entrada</span>
            {inboxCount > 0 && <span className="nav-badge">{inboxCount}</span>}
          </NavLink>

          <NavLink to="/candidatos" className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={onClose}>
            <Users size={18} />
            <span>Candidatos</span>
          </NavLink>

          <div className="nav-group">
            <NavLink
              to="/ofertas-activas"
              end
              className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}
              onClick={onClose}
            >
              <Briefcase size={18} />
              <span>Ofertas activas</span>
            </NavLink>
            {activeJobs.map(job => (
              <NavLink
                key={job.id}
                to={`/oferta/${job.id}`}
                title={job.title}
                className={({ isActive }) => `nav-item nav-sub ${isActive ? 'nav-active' : ''}`}
                onClick={onClose}
              >
                <span className="nav-sub-text">
                  {job.title.length > 22 ? job.title.substring(0, 22) + '…' : job.title}
                </span>
                <span className="nav-badge">{getCandidatesForJob(job.id).length}</span>
              </NavLink>
            ))}
          </div>

          <div className="nav-group">
            <NavLink
              to="/entrevistas"
              end
              className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}
              onClick={onClose}
            >
              <MessageSquareQuote size={18} />
              <span>Entrevistas</span>
            </NavLink>
            <NavLink
              to="/entrevistas/simulacion"
              className={({ isActive }) => `nav-item nav-sub ${isActive ? 'nav-active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-sub-text">Simulación</span>
            </NavLink>
            <NavLink
              to="/entrevistas/plantillas"
              className={({ isActive }) => `nav-item nav-sub ${isActive ? 'nav-active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-sub-text">Plantillas y Ana</span>
            </NavLink>
            <NavLink
              to="/entrevistas/mapeo"
              className={({ isActive }) => `nav-item nav-sub ${isActive ? 'nav-active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-sub-text">Mapeo y activación</span>
            </NavLink>
            <NavLink
              to="/entrevistas/bandeja"
              className={({ isActive }) => `nav-item nav-sub ${isActive ? 'nav-active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-sub-text">Bandeja de entrevistas</span>
            </NavLink>
          </div>

        </div>

        <div className="sidebar-nav-system">
          <div className="nav-section-divider" />
          <div className="nav-section-label">Sistema</div>
          <NavLink to="/integraciones" className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={onClose}>
            <Plug size={18} />
            <span>Integraciones</span>
          </NavLink>
          <button type="button" className="nav-reset-discrete" onClick={handleResetDemo}>
            <AlertTriangle size={12} />
            <span>Restablecer demo</span>
          </button>
        </div>
      </nav>

      <style>{`
        .sidebar {
          width: var(--sidebar-w);
          background: var(--bg-page);
          border-right: 1px solid var(--border);
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          display: flex;
          flex-direction: column;
          z-index: 200;
        }
        @media (max-width: 1023px) {
          .sidebar {
            transform: translateX(-100%);
            transition: transform 250ms ease;
            box-shadow: var(--shadow-lg);
            z-index: 300;
          }
          .sidebar.sidebar-open {
            transform: translateX(0);
          }
        }
        .sidebar-logo {
          height: var(--header-h);
          display: flex;
          align-items: center;
          padding: 0 20px;
          border-bottom: 1px solid var(--border);
          gap: 2px;
          flex-shrink: 0;
        }
        .sidebar-nav {
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          flex: 1;
          overflow-y: auto;
        }
        .sidebar-nav-main {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }
        .sidebar-nav-system {
          flex-shrink: 0;
        }
        .nav-reset-discrete {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 11px;
          color: var(--text-3);
          margin-top: 8px;
        }
        .nav-reset-discrete:hover {
          color: var(--text-2);
        }
        .nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          border-radius: var(--radius);
          color: var(--text-2);
          font-size: 14px;
          font-weight: 500;
          transition: all var(--transition);
          text-decoration: none;
          border-left: 3px solid transparent;
          margin-left: -12px;
          padding-left: 9px;
        }
        .nav-item:hover {
          background: var(--bg);
          color: var(--text-1);
        }
        .nav-active {
          background: var(--blue-pale) !important;
          color: var(--blue) !important;
          border-left-color: var(--blue);
        }
        .nav-group {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .nav-group-label {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          color: var(--text-2);
          font-size: 14px;
          font-weight: 500;
          margin-left: -12px;
          padding-left: 12px;
        }
        .nav-sub {
          padding-left: 32px !important;
          font-size: 13px;
          margin-left: -12px;
          justify-content: space-between;
        }
        .nav-sub-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .nav-badge {
          background: var(--blue);
          color: white;
          font-size: 11px;
          border-radius: 10px;
          padding: 2px 7px;
          font-weight: 600;
          flex-shrink: 0;
        }
        .nav-section-divider {
          height: 1px;
          background: var(--border);
          margin: 12px 0;
        }
        .nav-section-label {
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: var(--text-3);
          padding: 0 12px 6px;
        }
      `}</style>
    </aside>
  );
}
