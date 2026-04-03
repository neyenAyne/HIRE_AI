export default function ComparatorBar({ selectedCount, onCompare, onClear }) {
  if (selectedCount < 2) return null;

  return (
    <>
      <div className="comparator-bar">
        <span className="comparator-bar-label">
          {selectedCount} candidatos seleccionados
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="comparator-bar-btn-compare" onClick={onCompare}>
            Comparar →
          </button>
          <button
            className="comparator-bar-btn-clear"
            onClick={onClear}
            title="Limpiar selección"
            aria-label="Limpiar selección"
          >
            ✕
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            transform: translateX(-50%) translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
          }
        }

        .comparator-bar {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--navy);
          color: white;
          border-radius: var(--radius-lg);
          padding: 14px 24px;
          box-shadow: var(--shadow-lg);
          min-width: 380px;
          z-index: 500;
          display: flex;
          align-items: center;
          justify-content: space-between;
          animation: slideUp 250ms ease-out;
        }

        .comparator-bar-label {
          font-size: 14px;
          font-weight: 500;
        }

        .comparator-bar-btn-compare {
          background: white;
          color: var(--navy);
          border: none;
          border-radius: var(--radius);
          padding: 8px 18px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity var(--transition);
          font-family: inherit;
        }
        .comparator-bar-btn-compare:hover {
          opacity: 0.85;
        }

        .comparator-bar-btn-clear {
          background: transparent;
          border: none;
          color: white;
          font-size: 16px;
          cursor: pointer;
          padding: 4px 6px;
          line-height: 1;
          opacity: 0.7;
          transition: opacity var(--transition);
          font-family: inherit;
        }
        .comparator-bar-btn-clear:hover {
          opacity: 1;
        }
      `}</style>
    </>
  );
}
