import React from 'react';

const GRADIENTS = [
  ['#FF7A2F', '#E0641A'],
  ['#6c63ff', '#5a52d5'],
  ['#43e97b', '#38b25b'],
  ['#fa709a', '#e05a85'],
  ['#4facfe', '#00c6ff'],
  ['#f59e0b', '#e0641a'],
  ['#30cfd0', '#5b86e5'],
  ['#667eea', '#764ba2'],
  ['#f093fb', '#cc5fd8'],
  ['#4481eb', '#04befe'],
];

function getGradient(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

function getInitials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('');
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ContactRow({ contact, onEdit, onDelete }) {
  const [c1, c2] = getGradient(contact.name);
  const initials = getInitials(contact.name);

  return (
    <tr className="contact-row">
      <td>
        <div className="member-cell">
          <div
            className="row-avatar"
            style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <span className="member-name">{contact.name}</span>
        </div>
      </td>
      <td><span className="cell-text">{contact.email}</span></td>
      <td><span className="cell-text">{contact.phone}</span></td>
      <td><span className="cell-date">{fmtDate(contact.createdAt)}</span></td>
      <td>
        <div className="row-actions">
          <button
            className="row-btn row-btn--edit"
            onClick={onEdit}
            aria-label="Editar membro"
            title="Editar"
          >
            ✏️
          </button>
          <button
            className="row-btn row-btn--delete"
            onClick={onDelete}
            aria-label="Remover membro"
            title="Remover"
          >
            🗑️
          </button>
        </div>
      </td>
    </tr>
  );
}
