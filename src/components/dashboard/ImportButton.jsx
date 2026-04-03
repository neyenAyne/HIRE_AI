import { useState } from 'react';
import { RefreshCw, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Skeleton from '../ui/Skeleton';

export default function ImportButton() {
  const { importData } = useApp();
  const [loading, setLoading] = useState(false);

  function handleImport() {
    if (loading) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      importData();
    }, 1500);
  }

  return (
    <div className="import-bar">
      <div className="import-bar-left">
        <span className="import-status">
          <CheckCircle size={15} />
          Datos de demostración cargados
        </span>
      </div>

      <div className="import-bar-right">
        {loading ? (
          <div className="import-skeletons">
            <Skeleton width={120} height={12} borderRadius={6} />
            <Skeleton width={80} height={12} borderRadius={6} />
            <Skeleton width={100} height={12} borderRadius={6} />
          </div>
        ) : (
          <button
            className="btn btn-ghost btn-sm import-btn"
            onClick={handleImport}
          >
            <RefreshCw size={14} />
            Volver a importar
          </button>
        )}
      </div>

      <style>{`
        .import-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 16px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          box-shadow: var(--shadow-sm);
          margin-bottom: 24px;
        }
        .import-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: var(--green);
        }
        .import-skeletons {
          display: flex;
          align-items: center;
          gap: 8px;
        }
      `}</style>
    </div>
  );
}
