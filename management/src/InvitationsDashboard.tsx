import { useEffect, useState } from 'react';
import {
  Ticket, Plus, RefreshCw, Copy, RotateCw, Ban,
  Clock, CheckCircle2, Mail, X
} from 'lucide-react';
import './InvitationsDashboard.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

type Invitation = {
  id: number;
  email: string;
  expires_at: string;
  sent_at: string | null;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
};

type GeneratedInvitation = {
  invitation_code: string;
  app_url: string;
  invitation: {
    id: number;
    email: string;
    expires_at: string;
  };
  email_sent: boolean;
};

export default function InvitationsDashboard() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [email, setEmail] = useState('');
  const [expiry, setExpiry] = useState('7');
  const [generated, setGenerated] = useState<GeneratedInvitation | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  function headers() {
    return {
      Authorization: `Bearer ${sessionStorage.getItem('veyra_management_token') || ''}`,
      'Content-Type': 'application/json',
    };
  }

  async function loadInvitations() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/management/invitations`, {
        headers: headers(),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || 'Unable to load invitations.');
      setInvitations(Array.isArray(result.invitations) ? result.invitations : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load invitations.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadInvitations();
  }, []);

  async function createInvitation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    setGenerated(null);

    try {
      const response = await fetch(`${API_BASE_URL}/management/invitations`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          email: email.trim(),
          expires_in_days: Number(expiry),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || 'Unable to create invitation.');
      setGenerated(result);
      setEmail('');
      setSuccess('Invitation code created. Copy it and share it with the creator.');
      await loadInvitations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create invitation.');
    } finally {
      setSaving(false);
    }
  }

  async function resendInvitation(item: Invitation) {
    if (!window.confirm(`Generate a replacement invitation for ${item.email}? The old code will stop working.`)) return;
    setWorkingId(item.id);
    setError('');
    setSuccess('');
    setGenerated(null);

    try {
      const response = await fetch(`${API_BASE_URL}/management/invitations/${item.id}/resend`, {
        method: 'POST',
        headers: headers(),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || 'Unable to resend invitation.');
      setGenerated(result);
      setSuccess('Replacement code created. Share the new code with the creator.');
      await loadInvitations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to resend invitation.');
    } finally {
      setWorkingId(null);
    }
  }

  async function revokeInvitation(item: Invitation) {
    if (!window.confirm(`Revoke the invitation for ${item.email}? Its code will no longer work.`)) return;
    setWorkingId(item.id);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_BASE_URL}/management/invitations/${item.id}/revoke`, {
        method: 'POST',
        headers: headers(),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || 'Unable to revoke invitation.');
      setSuccess('Invitation revoked.');
      await loadInvitations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revoke invitation.');
    } finally {
      setWorkingId(null);
    }
  }

  async function copyCode() {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.invitation_code);
      setCopied(true);
    } catch {
      setError('Unable to copy automatically. Select and copy the invitation code manually.');
    }
  }

  function formatDate(value: string | null) {
    if (!value) return '?';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? '?'
      : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }

  const counts = {
    total: invitations.length,
    pending: invitations.filter(item => item.status === 'pending').length,
    accepted: invitations.filter(item => item.status === 'accepted').length,
    expired: invitations.filter(item => item.status === 'expired').length,
  };

  return (
    <div className="invitations-dashboard">
      <div className="invitation-notice">
        <Mail size={19} />
        <div>
          <strong>Email delivery is not connected yet</strong>
          <p>Generate invitation codes here, then copy and share them with creators. They enter the code in the existing VEYRA app registration screen.</p>
        </div>
      </div>

      <div className="invitation-overview">
        <div className="invitation-stat"><span>Total invitations</span><strong>{counts.total}</strong></div>
        <div className="invitation-stat"><span>Pending</span><strong>{counts.pending}</strong></div>
        <div className="invitation-stat"><span>Accepted</span><strong>{counts.accepted}</strong></div>
        <div className="invitation-stat"><span>Expired</span><strong>{counts.expired}</strong></div>
      </div>

      <section className="invitation-panel">
        <div className="invitation-panel-heading">
          <div>
            <h2>Create an invitation</h2>
            <p>Generate a unique code for a new creator.</p>
          </div>
          <Ticket size={21} />
        </div>
        <form className="invitation-form" onSubmit={createInvitation}>
          <label>
            Creator email address
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="creator@example.com"
              required
              maxLength={254}
            />
          </label>
          <label>
            Code expiry
            <select value={expiry} onChange={event => setExpiry(event.target.value)}>
              <option value="1">1 day</option>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="90">90 days</option>
            </select>
          </label>
          <button className="invitation-primary-button" type="submit" disabled={saving}>
            <Plus size={16} /> {saving ? 'Creating...' : 'Generate invitation'}
          </button>
        </form>
      </section>

      {generated && (
        <section className="invitation-generated">
          <div className="invitation-generated-heading">
            <div><CheckCircle2 size={19} /><strong>Invitation code ready</strong></div>
            <button type="button" className="invitation-icon-button" onClick={() => { setGenerated(null); setCopied(false); }} aria-label="Close">
              <X size={17} />
            </button>
          </div>
          <p>Share this code with <strong>{generated.invitation.email}</strong>. It expires {formatDate(generated.invitation.expires_at)}.</p>
          <div className="invitation-code-row">
            <code>{generated.invitation_code}</code>
            <button type="button" className="invitation-secondary-button" onClick={copyCode}>
              <Copy size={15} /> {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>
          <p className="invitation-app-address">Creator app: {generated.app_url}</p>
        </section>
      )}

      {error && <div className="invitation-feedback error">{error}</div>}
      {success && <div className="invitation-feedback success">{success}</div>}

      <section className="invitation-panel">
        <div className="invitation-list-heading">
          <div>
            <h2>Invitation history</h2>
            <p>Track outstanding, accepted and expired creator invitations.</p>
          </div>
          <button type="button" className="invitation-secondary-button" onClick={() => void loadInvitations()} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="invitation-empty">Loading invitations...</div>
        ) : invitations.length === 0 ? (
          <div className="invitation-empty">
            <Ticket size={27} />
            <strong>No invitations yet</strong>
            <span>New invitations will appear here after you generate them.</span>
          </div>
        ) : (
          <div className="invitation-table-wrap">
            <table className="invitation-table">
              <thead>
                <tr>
                  <th>Creator email</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Accepted</th>
                  <th>Expires</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map(item => (
                  <tr key={item.id}>
                    <td className="invitation-email">{item.email}</td>
                    <td><span className={`invitation-status ${item.status}`}>{item.status}</span></td>
                    <td>{formatDate(item.created_at)}</td>
                    <td>{formatDate(item.accepted_at)}</td>
                    <td>{formatDate(item.expires_at)}</td>
                    <td>
                      <div className="invitation-row-actions">
                        {item.status === 'pending' || item.status === 'expired' ? (
                          <button
                            type="button"
                            className="invitation-icon-button"
                            title="Generate replacement code"
                            aria-label="Generate replacement code"
                            disabled={workingId === item.id}
                            onClick={() => void resendInvitation(item)}
                          ><RotateCw size={15} /></button>
                        ) : null}
                        {item.status === 'pending' ? (
                          <button
                            type="button"
                            className="invitation-icon-button danger"
                            title="Revoke invitation"
                            aria-label="Revoke invitation"
                            disabled={workingId === item.id}
                            onClick={() => void revokeInvitation(item)}
                          ><Ban size={15} /></button>
                        ) : null}
                        {workingId === item.id && <span className="invitation-working"><Clock size={13} /></span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
