import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Navbar from '../components/Navbar';
import Dashboard from '../components/Dashboard';

export default function TeamDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [filter, setFilter] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const [dashData, ticketData] = await Promise.all([
        api.getTeamDashboard(),
        api.getTickets(filter ? { status: filter } : {}),
      ]);
      setStats(dashData);
      setTickets(ticketData.tickets || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filter]);

  const updateStatus = async (ticketId, newStatus) => {
    try {
      await api.updateStatus(ticketId, newStatus);
      showToast(`Ticket marked as ${newStatus.replace('_', ' ')}`);
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const dashboardResults = tickets.map((t) => ({
    category: t.category,
    priority: t.priority,
    sentiment: t.sentiment,
    assigned_team: t.assigned_team,
  }));

  if (loading) {
    return (
      <><Navbar /><div className="dashboard-page"><div className="spinner-wrap"><div className="spinner" /><p style={{ color: 'var(--text-secondary)' }}>Loading...</p></div></div></>
    );
  }

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your staff account? This cannot be undone.')) {
      try {
        await api.deleteMember();
        logout();
        navigate('/');
      } catch (err) {
        showToast('Failed to delete account', 'error');
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="dashboard-page">
        <div className="dashboard-page__header">
          <h1>{user?.team_name || 'Team'} Dashboard 👋</h1>
          <p>{user?.company_name || ''} — Logged in as {user?.name}</p>
        </div>

        <div className="analyzer__tabs" style={{ maxWidth: '400px', marginBottom: '2rem' }}>
          <button className={`analyzer__tab ${tab === 'overview' ? 'analyzer__tab--active' : ''}`} onClick={() => setTab('overview')}>📊 Overview</button>
          <button className={`analyzer__tab ${tab === 'tickets' ? 'analyzer__tab--active' : ''}`} onClick={() => setTab('tickets')}>🎫 Tickets</button>
        </div>

        {tab === 'overview' && (
          <>
            <div className="dashboard-stats">
              <div className="stat-card">
                <div className="stat-card__number" style={{ color: 'var(--blue)' }}>{stats?.total_tickets || 0}</div>
                <div className="stat-card__label">Total Tickets</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__number" style={{ color: 'var(--green)' }}>{stats?.status_counts?.resolved || 0}</div>
                <div className="stat-card__label">Resolved</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__number" style={{ color: 'var(--yellow)' }}>{stats?.status_counts?.in_progress || 0}</div>
                <div className="stat-card__label">In Progress</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__number" style={{ color: 'var(--red)' }}>{stats?.status_counts?.open || 0}</div>
                <div className="stat-card__label">Open</div>
              </div>
            </div>
            <Dashboard results={dashboardResults} />
          </>
        )}

        {tab === 'tickets' && (
          <>
            {/* Filter bar */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['', 'open', 'in_progress', 'resolved', 'unresolved'].map((f) => (
                <button key={f} className={`btn btn--sm ${filter === f ? 'btn--primary' : 'btn--outline'}`} onClick={() => setFilter(f)}>
                  {f ? f.replace('_', ' ') : 'All'}
                </button>
              ))}
            </div>

            <div className="glass-card" style={{ overflow: 'auto' }}>
              {tickets.length === 0 ? (
                <div className="empty-state"><div className="empty-state__icon">✅</div><p className="empty-state__text">No tickets {filter ? `with status "${filter.replace('_', ' ')}"` : 'assigned yet'}.</p></div>
              ) : (
                <table className="priority-table">
                  <thead>
                    <tr><th>Ticket</th><th>Customer</th><th>Priority</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {tickets.map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.ticket_number}</strong></td>
                        <td>{t.customer_name || '—'}</td>
                        <td><span className={`priority-badge priority-badge--${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                        <td>
                          <select
                            className="ticket-detail__status-select"
                            value={t.status}
                            onChange={(e) => updateStatus(t.id, e.target.value)}
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="unresolved">Unresolved</option>
                          </select>
                        </td>
                        <td><Link to={`/team/tickets/${t.id}`} className="btn btn--outline btn--sm">View</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* Danger Zone */}
        <div className="danger-zone" style={{ marginTop: '4rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
          <h3 style={{ color: 'var(--red)', marginBottom: '0.5rem' }}>Danger Zone</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Remove your access to this organization.</p>
          <button className="btn btn--outline" style={{ color: 'var(--red)', borderColor: 'var(--red)' }} onClick={handleDeleteAccount}>
            🗑️ Delete My Account
          </button>
        </div>
      </div>
      {toast && <div className={`toast toast--${toast.type}`}>{toast.message}</div>}
    </>
  );
}
