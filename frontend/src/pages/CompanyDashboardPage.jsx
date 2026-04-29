import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Navbar from '../components/Navbar';
import Dashboard from '../components/Dashboard';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';

export default function CompanyDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview'); // overview | upload | tickets
  const [toast, setToast] = useState(null);

  // Upload state
  const [uploadTab, setUploadTab] = useState('single');
  const [complaintText, setComplaintText] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  // CSV state
  const [csvFile, setCsvFile] = useState(null);
  const [csvColumns, setCsvColumns] = useState([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [complaintCol, setComplaintCol] = useState('');
  const [nameCol, setNameCol] = useState('');
  const [emailCol, setEmailCol] = useState('');
  const [phoneCol, setPhoneCol] = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const [dashData, ticketData] = await Promise.all([
        api.getCompanyDashboard(),
        api.getTickets(),
      ]);
      setStats(dashData);
      setTickets(ticketData.tickets || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const analyzeSingle = async () => {
    if (!complaintText.trim()) return;
    setAnalyzing(true);
    try {
      await api.analyzeSingle({
        complaint_text: complaintText,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      });
      showToast('Ticket created successfully!');
      setComplaintText(''); setCustomerName(''); setCustomerEmail(''); setCustomerPhone('');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const onDrop = useCallback((files) => {
    const file = files[0];
    if (!file) return;
    setCsvFile(file);
    setCsvFileName(file.name);
    Papa.parse(file, {
      header: true, preview: 1,
      complete: (r) => {
        const cols = r.meta.fields || [];
        setCsvColumns(cols);
        setComplaintCol(cols[0] || '');
      },
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'text/csv': ['.csv'] }, maxFiles: 1,
  });

  const analyzeBulk = async () => {
    if (!csvFile || !complaintCol) return;
    setAnalyzing(true);
    try {
      const data = await api.analyzeBulk(csvFile, complaintCol, nameCol, emailCol, phoneCol);
      showToast(`Created ${data.total_processed} tickets!`);
      setCsvFile(null); setCsvFileName(''); setCsvColumns([]);
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  // Build results format for Dashboard component
  const dashboardResults = tickets.map((t) => ({
    category: t.category,
    priority: t.priority,
    sentiment: t.sentiment,
    assigned_team: t.assigned_team,
    status: t.status,
  }));

  if (loading) {
    return (
      <><Navbar /><div className="dashboard-page"><div className="spinner-wrap"><div className="spinner" /><p style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</p></div></div></>
    );
  }

  const handleAccountDelete = async () => {
    if (window.confirm('⚠️ WARNING: Are you sure you want to delete your company account? This will permanently remove all teams, tickets, and data. This action cannot be undone.')) {
      try {
        await api.deleteCompany();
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
          <h1>Welcome, {user?.name || 'Company'} 👋</h1>
          <p>Manage your complaints, tickets, and team performance</p>
        </div>

        {/* Tab Navigation */}
        <div className="analyzer__tabs" style={{ maxWidth: '500px', marginBottom: '2rem' }}>
          <button className={`analyzer__tab ${tab === 'overview' ? 'analyzer__tab--active' : ''}`} onClick={() => setTab('overview')}>📊 Overview</button>
          <button className={`analyzer__tab ${tab === 'upload' ? 'analyzer__tab--active' : ''}`} onClick={() => setTab('upload')}>📤 Upload</button>
          <button className={`analyzer__tab ${tab === 'tickets' ? 'analyzer__tab--active' : ''}`} onClick={() => setTab('tickets')}>🎫 Tickets</button>
        </div>

        {/* Overview Tab */}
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

        {/* Upload Tab */}
        {tab === 'upload' && (
          <div style={{ maxWidth: '800px' }}>
            <div className="analyzer__tabs" style={{ maxWidth: '400px', marginBottom: '1.5rem' }}>
              <button className={`analyzer__tab ${uploadTab === 'single' ? 'analyzer__tab--active' : ''}`} onClick={() => setUploadTab('single')}>Single</button>
              <button className={`analyzer__tab ${uploadTab === 'bulk' ? 'analyzer__tab--active' : ''}`} onClick={() => setUploadTab('bulk')}>Bulk CSV</button>
            </div>

            {uploadTab === 'single' && (
              <div className="glass-card">
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Complaint Text *</label>
                  <textarea className="analyzer__textarea" placeholder="Paste customer complaint here..." value={complaintText} onChange={(e) => setComplaintText(e.target.value)} />
                </div>
                <div className="form-row" style={{ marginBottom: '1rem' }}>
                  <div className="form-group"><label>Customer Name</label><input placeholder="John Doe" value={customerName} onChange={(e) => setCustomerName(e.target.value)} /></div>
                  <div className="form-group"><label>Customer Email</label><input placeholder="john@email.com" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} /></div>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem', maxWidth: '49%' }}>
                  <label>Customer Phone</label>
                  <input placeholder="+91 98765 43210" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                </div>
                <button className="btn btn--primary" style={{ width: '100%' }} onClick={analyzeSingle} disabled={analyzing || !complaintText.trim()}>
                  {analyzing ? 'Analyzing...' : '🔍 Analyze & Create Ticket'}
                </button>
              </div>
            )}

            {uploadTab === 'bulk' && (
              <div className="glass-card">
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}>
                  <input {...getInputProps()} />
                  <div className="dropzone__icon">📄</div>
                  {csvFileName ? <p className="dropzone__text">Loaded: <strong>{csvFileName}</strong></p> : <p className="dropzone__text">Drag & drop a CSV, or <strong>click to browse</strong></p>}
                </div>
                {csvColumns.length > 0 && (
                  <div style={{ marginTop: '1.5rem' }}>
                    <div className="form-row" style={{ marginBottom: '1rem' }}>
                      <div className="form-group"><label>Complaint Column *</label><select value={complaintCol} onChange={(e) => setComplaintCol(e.target.value)}>{csvColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                      <div className="form-group"><label>Name Column</label><select value={nameCol} onChange={(e) => setNameCol(e.target.value)}><option value="">-- None --</option>{csvColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    </div>
                    <div className="form-row" style={{ marginBottom: '1rem' }}>
                      <div className="form-group"><label>Email Column</label><select value={emailCol} onChange={(e) => setEmailCol(e.target.value)}><option value="">-- None --</option>{csvColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                      <div className="form-group"><label>Phone Column</label><select value={phoneCol} onChange={(e) => setPhoneCol(e.target.value)}><option value="">-- None --</option>{csvColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    </div>
                    <button className="btn btn--primary" style={{ width: '100%' }} onClick={analyzeBulk} disabled={analyzing}>{analyzing ? 'Processing...' : '🚀 Analyze All'}</button>
                  </div>
                )}
              </div>
            )}

            {analyzing && <div className="spinner-wrap"><div className="spinner" /><p style={{ color: 'var(--text-secondary)' }}>Running NLP pipeline...</p></div>}
          </div>
        )}

        {/* Tickets Tab */}
        {tab === 'tickets' && (
          <div className="glass-card" style={{ overflow: 'auto' }}>
            {tickets.length === 0 ? (
              <div className="empty-state"><div className="empty-state__icon">🎫</div><p className="empty-state__text">No tickets yet. Upload complaints to create tickets.</p></div>
            ) : (
              <table className="priority-table">
                <thead>
                  <tr><th>Ticket</th><th>Customer</th><th>Category</th><th>Priority</th><th>Status</th><th>Team</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr key={t.id}>
                      <td><strong>{t.ticket_number}</strong></td>
                      <td>{t.customer_name || '—'}</td>
                      <td>{t.category}</td>
                      <td><span className={`priority-badge priority-badge--${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                      <td><span className={`status-badge status-badge--${t.status}`}>{t.status.replace('_', ' ')}</span></td>
                      <td>{t.assigned_team}</td>
                      <td><Link to={`/company/tickets/${t.id}`} className="btn btn--outline btn--sm">View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Danger Zone */}
        <div className="danger-zone" style={{ marginTop: '4rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
          <h3 style={{ color: 'var(--red)', marginBottom: '0.5rem' }}>Danger Zone</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Once you delete your company account, there is no going back. Please be certain.</p>
          <button className="btn btn--outline" style={{ color: 'var(--red)', borderColor: 'var(--red)' }} onClick={handleAccountDelete}>
            🗑️ Delete Company Account
          </button>
        </div>
      </div>

      {toast && <div className={`toast toast--${toast.type}`}>{toast.message}</div>}
    </>
  );
}
