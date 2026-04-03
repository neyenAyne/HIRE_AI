import { useState } from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../utils/formatters';

export default function NotesTab({ candidate }) {
  const { updateCandidate, addToast } = useApp();
  const [noteText, setNoteText] = useState('');
  const [author, setAuthor] = useState('Marta Solà — Técnica de RRHH');
  const [deletingNoteId, setDeletingNoteId] = useState(null);

  const notes = candidate.notes ?? [];
  const sortedNotes = [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  function handleSave() {
    if (!noteText.trim()) return;
    const newNote = {
      id: crypto.randomUUID(),
      text: noteText.trim(),
      author: author.trim() || 'Anónimo',
      createdAt: new Date().toISOString(),
    };
    updateCandidate(candidate.id, { notes: [...notes, newNote] });
    setNoteText('');
    addToast('Nota guardada', 'success');
  }

  function handleDeleteClick(noteId) {
    setDeletingNoteId(noteId);
    setTimeout(() => {
      setDeletingNoteId(prev => (prev === noteId ? null : prev));
    }, 3000);
  }

  function handleDeleteConfirm(noteId) {
    updateCandidate(candidate.id, { notes: notes.filter(n => n.id !== noteId) });
    setDeletingNoteId(null);
    addToast('Nota eliminada', 'success');
  }

  function handleDeleteCancel() {
    setDeletingNoteId(null);
  }

  return (
    <>
      <style>{`
        .nt-root {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* Add note form */
        .nt-form-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .nt-form-label {
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 12px;
          color: var(--text-1);
          display: block;
        }
        .nt-textarea {
          min-height: 88px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius);
          padding: 10px 14px;
          font-size: 14px;
          font-family: inherit;
          width: 100%;
          resize: vertical;
          box-sizing: border-box;
          color: var(--text-1);
          background: var(--bg);
          transition: border-color 0.15s, box-shadow 0.15s;
          outline: none;
        }
        .nt-textarea:focus {
          border-color: var(--blue);
          box-shadow: 0 0 0 3px var(--blue-pale);
        }
        .nt-textarea::placeholder {
          color: var(--text-3);
        }
        .nt-form-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 12px;
          gap: 12px;
          flex-wrap: wrap;
        }
        .nt-author-row {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .nt-author-label {
          font-size: 12px;
          color: var(--text-3);
          white-space: nowrap;
        }
        .nt-author-input {
          border: none;
          border-bottom: 1px solid var(--border);
          font-size: 12px;
          color: var(--text-3);
          padding: 2px 4px;
          background: transparent;
          font-family: inherit;
          outline: none;
          min-width: 180px;
        }
        .nt-author-input:focus {
          border-bottom-color: var(--blue);
          color: var(--text-2);
        }

        /* Empty state */
        .nt-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 40px 20px 12px;
          text-align: center;
        }
        .nt-empty-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--text-2);
          margin: 0;
        }
        .nt-empty-sub {
          font-size: 13px;
          color: var(--text-3);
          margin: 0;
        }

        /* Notes list */
        .nt-list {
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .nt-note-card {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px;
          margin-bottom: 12px;
          position: relative;
        }
        .nt-note-card:last-child {
          margin-bottom: 0;
        }
        .nt-note-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .nt-note-author {
          font-weight: 600;
          color: var(--navy);
          font-size: 13px;
        }
        .nt-note-date {
          font-size: 12px;
          color: var(--text-3);
        }
        .nt-note-body {
          color: var(--text-2);
          font-size: 14px;
          line-height: 1.6;
          white-space: pre-wrap;
          margin-bottom: 10px;
        }
        .nt-note-actions {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 6px;
        }
        .nt-delete-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          color: var(--text-3);
          display: flex;
          align-items: center;
          border-radius: 4px;
          transition: color 0.15s;
        }
        .nt-delete-btn:hover {
          color: var(--red);
        }
        .nt-confirm-text {
          font-size: 12px;
          color: var(--text-2);
        }
        .nt-confirm-yes,
        .nt-confirm-no {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 4px;
          transition: background 0.12s;
        }
        .nt-confirm-yes {
          color: var(--red);
        }
        .nt-confirm-yes:hover {
          background: var(--red-bg, #fff1f2);
        }
        .nt-confirm-no {
          color: var(--text-3);
        }
        .nt-confirm-no:hover {
          background: var(--border);
        }
      `}</style>

      <div className="nt-root">

        {/* Add note form — always visible at top */}
        <div className="nt-form-card">
          <label className="nt-form-label">Añadir nota interna</label>
          <textarea
            className="nt-textarea"
            placeholder="Escribe tu observación sobre este candidato..."
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
          />
          <div className="nt-form-footer">
            <div className="nt-author-row">
              <span className="nt-author-label">Nota de:</span>
              <input
                type="text"
                className="nt-author-input"
                value={author}
                onChange={e => setAuthor(e.target.value)}
              />
            </div>
            <button
              className="btn btn-primary"
              disabled={!noteText.trim()}
              onClick={handleSave}
            >
              Guardar nota
            </button>
          </div>
        </div>

        {/* Empty state */}
        {notes.length === 0 && (
          <div className="nt-empty">
            <MessageSquare size={48} color="var(--text-3)" />
            <p className="nt-empty-title">Sin notas todavía</p>
            <p className="nt-empty-sub">Añade observaciones privadas sobre este candidato</p>
          </div>
        )}

        {/* Notes list — sorted newest first */}
        {sortedNotes.length > 0 && (
          <div className="nt-list">
            {sortedNotes.map(note => (
              <div key={note.id} className="nt-note-card">
                <div className="nt-note-header">
                  <span className="nt-note-author">{note.author}</span>
                  <span className="nt-note-date">{formatDate(note.createdAt)}</span>
                </div>
                <div className="nt-note-body">{note.text}</div>
                <div className="nt-note-actions">
                  {deletingNoteId === note.id ? (
                    <>
                      <span className="nt-confirm-text">¿Eliminar?</span>
                      <button className="nt-confirm-yes" onClick={() => handleDeleteConfirm(note.id)}>
                        Sí
                      </button>
                      <button className="nt-confirm-no" onClick={handleDeleteCancel}>
                        No
                      </button>
                    </>
                  ) : (
                    <button
                      className="nt-delete-btn"
                      title="Eliminar nota"
                      onClick={() => handleDeleteClick(note.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </>
  );
}
