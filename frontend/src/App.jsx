import React, { useState, useEffect, useCallback, useRef } from 'react';
import ContactRow from './components/ContactCard';
import ContactModal from './components/ContactModal';
import ConfirmDialog from './components/ConfirmDialog';
import Toast from './components/Toast';
import { getContacts, createContact, updateContact, deleteContact } from './services/api';
import './App.css';

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

function exportCSV(contacts) {
  const header = 'Nome,Email,Telefone,Data de Adição';
  const rows = contacts
    .map((c) => `"${c.name}","${c.email}","${c.phone}","${fmtDate(c.createdAt)}"`)
    .join('\n');
  const blob = new Blob([`${header}\n${rows}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'equipe.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <button className={`nav-item${active ? ' nav-item--active' : ''}`} onClick={onClick}>
      <span className="nav-icon">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className={`stat-card${accent ? ' stat-card--accent' : ''}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-body">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
}

function App() {
  const [contacts, setContacts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [searchTerm, setSearchTerm]     = useState('');
  const [modal, setModal]               = useState({ open: false, contact: null });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, contact: null });
  const [toast, setToast]               = useState(null);
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const [page, setPage]                 = useState('dashboard');
  const searchTimeout = useRef(null);

  const showToast = (message, type = 'success') =>
    setToast({ message, type, id: Date.now() });

  const fetchContacts = useCallback(async (search = '') => {
    try {
      setLoading(true);
      const { data } = await getContacts(search);
      setContacts(data);
    } catch {
      showToast('Erro ao carregar contatos', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => fetchContacts(value), 400);
  };

  const handleSave = async (formData) => {
    try {
      if (modal.contact) {
        await updateContact(modal.contact._id, formData);
        showToast('Membro atualizado com sucesso!');
      } else {
        await createContact(formData);
        showToast('Membro adicionado com sucesso!');
      }
      setModal({ open: false, contact: null });
      fetchContacts(searchTerm);
      return null;
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) return errors;
      showToast('Erro ao salvar membro', 'error');
      return null;
    }
  };

  const handleDelete = async () => {
    try {
      await deleteContact(confirmDelete.contact._id);
      showToast('Membro removido com sucesso!');
      setConfirmDelete({ open: false, contact: null });
      fetchContacts(searchTerm);
    } catch {
      showToast('Erro ao remover membro', 'error');
    }
  };

  const weekAgo      = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newThisWeek  = contacts.filter((c) => new Date(c.createdAt) >= weekAgo).length;
  const mostRecent   = contacts.reduce((a, b) =>
    !a || new Date(b.createdAt) > new Date(a.createdAt) ? b : a, null);

  return (
    <div className="app">
      <aside className={`sidebar${sidebarOpen ? ' sidebar--open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-emoji">👥</span>
          <div>
            <span className="brand-name">MMTech</span>
            <span className="brand-sub">Gestão de equipe</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section">MENU</span>
          <NavItem icon="📊" label="Dashboard" active={page === 'dashboard'} onClick={() => setPage('dashboard')} />
          <NavItem icon="👥" label="Membros" active={page === 'membros'} onClick={() => setPage('membros')} />
          <NavItem icon="🏢" label="Departamentos" active={page === 'departamentos'} onClick={() => setPage('departamentos')} />
          <NavItem icon="⭐" label="Habilidades" active={page === 'habilidades'} onClick={() => setPage('habilidades')} />
        </nav>

        <div className="sidebar-bottom">
          <NavItem icon="⚙️" label="Configurações" />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen((s) => !s)}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
              <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
            </svg>
          </button>

          <div className="topbar-search">
            <svg className="search-icon" viewBox="0 0 20 20" fill="none">
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Buscar por nome, email ou telefone…"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button className="search-clear" onClick={() => handleSearch('')}>✕</button>
            )}
          </div>

          <div className="topbar-actions">
            <button className="btn-primary" onClick={() => setModal({ open: true, contact: null })}>
              <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15">
                <path d="M10 4a1 1 0 011 1v4h4a1 1 0 110 2h-4v4a1 1 0 11-2 0v-4H5a1 1 0 110-2h4V5a1 1 0 011-1z" />
              </svg>
              Adicionar membro
            </button>
            <button className="btn-outline" onClick={() => exportCSV(contacts)}>
              <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Exportar
            </button>
          </div>
        </header>

        <div className="content">
          {page === 'dashboard' && (
            <>
              <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-sub">Bem-vindo de volta! Gerencie sua equipe.</p>
              </div>
              <div className="stats-grid">
                <StatCard icon="👥" label="Total Membros"   value={loading ? '…' : contacts.length} accent />
                <StatCard icon="✅" label="Membros Ativos"  value={loading ? '…' : contacts.length} />
                <StatCard icon="✨" label="Novos na Semana" value={loading ? '…' : newThisWeek} />
                <StatCard icon="🕐" label="Última Adição"   value={loading ? '…' : fmtDate(mostRecent?.createdAt)} />
              </div>
            </>
          )}
          {page === 'membros' && (
            <div className="page-header">
              <h1 className="page-title">Membros</h1>
              <p className="page-sub">Gerencie os membros da equipe.</p>
            </div>
          )}
          {page === 'departamentos' && (
            <div className="state-box" style={{ marginTop: 64 }}>
              <div className="empty-emoji">🏢</div>
              <h3 className="state-title">Departamentos</h3>
              <p className="state-sub">Esta funcionalidade estará disponível em breve.</p>
            </div>
          )}
          {page === 'habilidades' && (
            <div className="state-box" style={{ marginTop: 64 }}>
              <div className="empty-emoji">⭐</div>
              <h3 className="state-title">Habilidades</h3>
              <p className="state-sub">Esta funcionalidade estará disponível em breve.</p>
            </div>
          )}

          {(page === 'dashboard' || page === 'membros') && <div className="table-card">
            <div className="table-card-header">
              <h2 className="table-title">Membros da Equipe</h2>
              <div className="table-header-actions">
                <button className="btn-outline-sm">
                  <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13">
                    <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.553.894l-4 2A1 1 0 016 17v-5.586L3.293 6.707A1 1 0 013 6V3z" />
                  </svg>
                  Filtros
                </button>
                <button className="btn-outline-sm" onClick={() => exportCSV(contacts)}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Exportar
                </button>
              </div>
            </div>

            {loading ? (
              <div className="state-box">
                <div className="spinner" />
                <p className="state-sub">Carregando equipe…</p>
              </div>
            ) : contacts.length === 0 ? (
              <div className="state-box">
                <div className="empty-emoji">{searchTerm ? '🔍' : '🚀'}</div>
                <h3 className="state-title">
                  {searchTerm ? 'Nenhum resultado' : 'Equipe vazia!'}
                </h3>
                <p className="state-sub">
                  {searchTerm
                    ? `Nenhum membro corresponde a "${searchTerm}".`
                    : 'Adicione os primeiros membros da equipe.'}
                </p>
                {!searchTerm && (
                  <button
                    className="btn-primary"
                    onClick={() => setModal({ open: true, contact: null })}
                    style={{ marginTop: 8 }}
                  >
                    + Adicionar primeiro membro
                  </button>
                )}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="contacts-table">
                  <thead>
                    <tr>
                      <th>Membro</th>
                      <th>Email</th>
                      <th>Telefone</th>
                      <th>Data de Adição</th>
                      <th style={{ textAlign: 'right' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.map((contact) => (
                      <ContactRow
                        key={contact._id}
                        contact={contact}
                        onEdit={() => setModal({ open: true, contact })}
                        onDelete={() => setConfirmDelete({ open: true, contact })}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && contacts.length > 0 && (
              <div className="table-footer">
                {contacts.length} membro{contacts.length !== 1 ? 's' : ''} encontrado{contacts.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>}
        </div>
      </div>

      {modal.open && (
        <ContactModal
          contact={modal.contact}
          onSave={handleSave}
          onClose={() => setModal({ open: false, contact: null })}
        />
      )}

      {confirmDelete.open && (
        <ConfirmDialog
          contact={confirmDelete.contact}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete({ open: false, contact: null })}
        />
      )}

      {toast && <Toast key={toast.id} message={toast.message} type={toast.type} />}
    </div>
  );
}

export default App;
