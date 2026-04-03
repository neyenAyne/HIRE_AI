import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const borderColors = {
  success: 'var(--green)',
  error: 'var(--red)',
  info: 'var(--blue)',
  warning: 'var(--yellow)',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        const Icon = icons[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className="toast"
            style={{ borderLeftColor: borderColors[toast.type] || borderColors.info }}
          >
            <Icon size={16} style={{ color: borderColors[toast.type], flexShrink: 0 }} />
            <span className="toast-message">{toast.message}</span>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>
              <X size={14} />
            </button>
          </div>
        );
      })}

      <style>{`
        .toast-container {
          position: fixed;
          top: 16px;
          right: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          z-index: 9999;
          pointer-events: none;
        }
        .toast {
          pointer-events: auto;
          background: var(--bg);
          border: 1px solid var(--border);
          border-left: 4px solid var(--blue);
          border-radius: var(--radius);
          padding: 12px 16px;
          box-shadow: var(--shadow-md);
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 280px;
          max-width: 420px;
          animation: slideInRight 200ms ease;
          font-size: 14px;
          color: var(--text-1);
        }
        .toast-message {
          flex: 1;
        }
        .toast-close {
          color: var(--text-3);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 4px;
          flex-shrink: 0;
        }
        .toast-close:hover {
          background: var(--bg-page);
          color: var(--text-1);
        }
      `}</style>
    </div>
  );
}
