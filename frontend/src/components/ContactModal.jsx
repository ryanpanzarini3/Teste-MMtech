import React, { useState, useEffect, useRef } from 'react';

function maskPhone(raw) {
  const d = raw.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2)  return d.replace(/^(\d{1,2})/, '($1');
  if (d.length <= 6)  return d.replace(/^(\d{2})(\d+)/, '($1) $2');
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
  return d.replace(/^(\d{2})(\d{5})(\d+)/, '($1) $2-$3');
}

function ContactModal({ contact, onSave, onClose }) {
  const [form, setForm]     = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);

  useEffect(() => {
    if (contact) {
      setForm({ name: contact.name, email: contact.email, phone: contact.phone });
    }
    const t = setTimeout(() => nameRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [contact]);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      e.name = 'Nome deve ter pelo menos 2 caracteres';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      e.email = 'Informe um email válido';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11) {
      e.phone = 'Telefone inválido. Use (XX) XXXX-XXXX ou (XX) XXXXX-XXXX';
    }
    return e;
  };

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handlePhone = (value) => set('phone', maskPhone(value));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setSaving(true);
    const serverErrors = await onSave(form);
    setSaving(false);
    if (serverErrors) setErrors(serverErrors);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">
            {contact ? '✏️ Editar membro' : '✨ Novo membro'}
          </h2>
          <button className="modal-close" onClick={onClose} aria-label="Fechar">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <div className={`form-group${errors.name ? ' has-error' : ''}`}>
            <label htmlFor="fm-name" className="form-label">Nome *</label>
            <input
              ref={nameRef}
              id="fm-name"
              className="form-input"
              type="text"
              placeholder="Ex: Maria Silva"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              maxLength={100}
              autoComplete="name"
            />
            {errors.name && (
              <span className="error-msg" role="alert">⚠ {errors.name}</span>
            )}
          </div>

          <div className={`form-group${errors.email ? ' has-error' : ''}`}>
            <label htmlFor="fm-email" className="form-label">Email *</label>
            <input
              id="fm-email"
              className="form-input"
              type="email"
              placeholder="Ex: maria@empresa.com"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              autoComplete="email"
            />
            {errors.email && (
              <span className="error-msg" role="alert">⚠ {errors.email}</span>
            )}
          </div>

          <div className={`form-group${errors.phone ? ' has-error' : ''}`}>
            <label htmlFor="fm-phone" className="form-label">Telefone *</label>
            <input
              id="fm-phone"
              className="form-input"
              type="tel"
              placeholder="Ex: (11) 99999-9999"
              value={form.phone}
              onChange={(e) => handlePhone(e.target.value)}
              autoComplete="tel"
            />
            {errors.phone && (
              <span className="error-msg" role="alert">⚠ {errors.phone}</span>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? '⏳ Salvando…' : contact ? 'Atualizar' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ContactModal;
