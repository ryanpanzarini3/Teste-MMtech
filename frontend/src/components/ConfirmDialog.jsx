import React from 'react';

function ConfirmDialog({ contact, onConfirm, onCancel }) {
  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal confirm-modal">
        <div className="confirm-emoji">⚠️</div>
        <h2>Remover membro</h2>
        <p>
          Tem certeza que deseja remover{' '}
          <strong>{contact?.name}</strong> da equipe?
          <span className="confirm-warning">Esta ação não pode ser desfeita.</span>
        </p>
        <div className="modal-actions" style={{ justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            Sim, remover
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
