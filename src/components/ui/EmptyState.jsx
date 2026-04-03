export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={64} className="empty-icon" />}
      <h3 className="empty-title">{title}</h3>
      {description && <p className="empty-desc">{description}</p>}
      {action && <div className="empty-action">{action}</div>}

      <style>{`
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          text-align: center;
        }
        .empty-icon {
          color: var(--border-strong);
          margin-bottom: 16px;
        }
        .empty-title {
          margin-bottom: 8px;
        }
        .empty-desc {
          color: var(--text-3);
          font-size: 14px;
          max-width: 360px;
          margin-bottom: 20px;
        }
      `}</style>
    </div>
  );
}
