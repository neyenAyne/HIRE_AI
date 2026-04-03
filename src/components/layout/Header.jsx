import { Link, useLocation } from 'react-router-dom';
import { Menu, Inbox, ChevronDown, HelpCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import BrandMark from './BrandMark';

export default function Header({ onToggleSidebar }) {
  const location = useLocation();
  const { candidates } = useApp();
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

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="hamburger-btn" onClick={onToggleSidebar} aria-label="Abrir menú">
          <Menu size={20} />
        </button>
        <span className="header-logo-mobile"><BrandMark /></span>
      </div>
      <div className="header-right">
        <Link to="/inbox" data-tour="inbox-link" className={`header-inbox ${location.pathname === '/inbox' ? 'header-inbox-active' : ''}`} aria-label="Bandeja de entrada">
          <Inbox size={16} />
          <span>Bandeja de entrada</span>
          {inboxCount > 0 && <span className="header-inbox-badge">{inboxCount}</span>}
        </Link>

        <button
          type="button"
          className="header-tour-btn"
          title="Ver tutorial"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('start-onboarding-tour'));
          }}
        >
          <HelpCircle size={16} />
        </button>

        <button type="button" className="header-user" aria-label="Usuario conectado">
          <span className="header-user-avatar">RR</span>
          <span className="header-user-meta">
            <span className="header-user-name">Equipo RRHH</span>
            <span className="header-user-status">Sesión activa</span>
          </span>
          <ChevronDown size={14} />
        </button>
      </div>

      <style>{`
        .app-header {
          height: var(--header-h);
          background: var(--bg);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .hamburger-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius);
          color: var(--text-2);
          transition: all var(--transition);
          border: none;
          background: transparent;
          cursor: pointer;
        }
        .hamburger-btn:hover {
          background: var(--bg-page);
          color: var(--text-1);
        }
        @media (max-width: 1023px) {
          .hamburger-btn {
            display: flex;
          }
        }
        .header-logo-mobile {
          display: none;
        }
        @media (max-width: 1023px) {
          .header-logo-mobile {
            display: flex;
            align-items: center;
          }
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .header-inbox {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--bg-card);
          color: var(--text-2);
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: all var(--transition);
        }
        .header-inbox:hover {
          border-color: var(--blue-pale);
          color: var(--text-1);
          background: var(--blue-subtle);
        }
        .header-inbox-active {
          border-color: var(--blue);
          color: var(--blue);
          background: var(--blue-subtle);
        }
        .header-inbox-badge {
          min-width: 20px;
          height: 20px;
          border-radius: 999px;
          padding: 0 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--red);
          color: white;
          font-size: 11px;
          font-weight: 700;
        }
        .header-tour-btn {
          width: 32px;
          height: 32px;
          border-radius: var(--radius);
          border: none;
          background: transparent;
          color: var(--text-3);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition);
        }
        .header-tour-btn:hover {
          background: var(--bg-page);
          color: var(--text-2);
        }
        .header-user {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          border: 1px solid var(--border);
          background: var(--bg-card);
          border-radius: 999px;
          padding: 8px 10px 8px 8px;
          color: var(--text-2);
          cursor: default;
        }
        .header-user-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: var(--navy);
          color: white;
          display: grid;
          place-items: center;
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .header-user-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          line-height: 1.15;
        }
        .header-user-name {
          font-size: 12px;
          font-weight: 700;
          color: var(--text-1);
        }
        .header-user-status {
          font-size: 11px;
          color: var(--text-3);
        }
        @media (max-width: 767px) {
          .header-inbox span:nth-child(2),
          .header-user-meta,
          .header-user svg {
            display: none;
          }
          .header-inbox,
          .header-user {
            padding: 8px 10px;
          }
        }
      `}</style>
    </header>
  );
}
