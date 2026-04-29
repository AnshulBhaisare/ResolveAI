import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Navbar from '../components/Navbar';

export default function TicketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchTicket = async () => {
    try {
      const data = await api.getTicket(id);
      setTicket(data.ticket);
      setComments(data.comments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTicket(); }, [id]);

  const updateStatus = async (newStatus) => {
    try {
      await api.updateStatus(id, newStatus);
      showToast(`Status updated to ${newStatus.replace('_', ' ')}`);
      fetchTicket();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addComment = async () => {
    if (!newComment.trim()) return;
    try {
      await api.addComment(id, newComment);
      setNewComment('');
      showToast('Comment added');
      fetchTicket();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const backPath = user?.type === 'company' ? '/company/dashboard' : '/team/dashboard';

  if (loading) {
    return <><Navbar /><div className="ticket-detail"><div className="spinner-wrap"><div className="spinner" /></div></div></>;
  }

  if (!ticket) {
    return <><Navbar /><div className="ticket-detail"><div className="empty-state"><div className="empty-state__icon">❌</div><p className="empty-state__text">Ticket not found.</p></div></div></>;
  }

  const priorityClass = ticket.priority.toLowerCase();
  const sentimentClass = ticket.sentiment.toLowerCase().replace(' ', '-');

  return (
    <>
      <Navbar />
      <div className="ticket-detail">
        <Link to={backPath} className="btn btn--outline btn--sm" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>← Back</Link>

        <div className="ticket-detail__header">
          <span className="ticket-detail__number">{ticket.ticket_number}</span>
          <span className={`status-badge status-badge--${ticket.status}`}>{ticket.status.replace('_', ' ')}</span>
          <select className="ticket-detail__status-select" value={ticket.status} onChange={(e) => updateStatus(e.target.value)}>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="unresolved">Unresolved</option>
          </select>
        </div>

        {/* Metrics */}
        <div className="result-card__metrics">
          <div className="metric"><div className="metric__label">Category</div><div className="metric__value">{ticket.category}</div></div>
          <div className="metric"><div className="metric__label">Priority</div><div className={`metric__value metric__value--${priorityClass}`}>{ticket.priority}</div></div>
          <div className="metric"><div className="metric__label">Sentiment</div><div className={`metric__value metric__value--${sentimentClass}`}>{ticket.sentiment}</div></div>
          <div className="metric"><div className="metric__label">Team</div><div className="metric__value">{ticket.assigned_team}</div></div>
        </div>

        {/* Customer Info */}
        {(ticket.customer_name || ticket.customer_email || ticket.customer_phone) && (
          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent)', marginBottom: '0.5rem' }}>Customer Info</h4>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {ticket.customer_name && <div>👤 {ticket.customer_name}</div>}
              {ticket.customer_email && <div>📧 {ticket.customer_email}</div>}
              {ticket.customer_phone && <div>📞 {ticket.customer_phone}</div>}
            </div>
          </div>
        )}

        {/* Complaint */}
        <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent)', marginBottom: '0.5rem' }}>Original Complaint</h4>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7' }}>{ticket.original_complaint}</p>
        </div>

        {/* Summary & Response */}
        <div className="result-card__section">
          <h4>AI Summary</h4>
          <p>{ticket.summary || 'No summary available.'}</p>
        </div>
        <div className="result-card__section">
          <h4>Suggested Response</h4>
          <p>{ticket.suggested_response}</p>
        </div>

        {/* Comments */}
        <div className="comments-section glass-card">
          <div className="comments-section__title">💬 Comments ({comments.length})</div>
          {comments.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No comments yet. Start the conversation.</p>}
          {comments.map((c) => (
            <div className="comment" key={c.id}>
              <div className={`comment__avatar comment__avatar--${c.author_type}`}>
                {c.author_type === 'company' ? '🏢' : '👤'}
              </div>
              <div className="comment__body">
                <div className="comment__meta">
                  <strong>{c.author_name}</strong> · {c.author_type === 'company' ? 'Company' : 'Team'} · {new Date(c.created_at).toLocaleString()}
                </div>
                <div className="comment__text">{c.content}</div>
              </div>
            </div>
          ))}

          <div className="comment-form">
            <textarea placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
            <button className="btn btn--primary btn--sm" onClick={addComment} disabled={!newComment.trim()}>Send</button>
          </div>
        </div>
      </div>
      {toast && <div className={`toast toast--${toast.type}`}>{toast.message}</div>}
    </>
  );
}
