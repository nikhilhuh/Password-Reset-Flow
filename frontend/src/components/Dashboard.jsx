import React from 'react';
import { Database, ShieldAlert, ShieldCheck, Mail, ArrowRight, Info } from 'lucide-react';

export default function Dashboard({ users, refreshUsers, lastEmail }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Educational Banners */}
      <div className="card">
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignState: 'center', gap: '0.5rem' }}>
          <Info size={20} className="banner-icon" style={{ color: 'var(--primary)' }} />
          Educational Comparison
        </h3>
        
        <div className="banner banner-red">
          <ShieldAlert size={20} className="banner-icon" />
          <div>
            <strong>Insecure Flow Alert:</strong> Passwords can be sent directly via email because they are stored in plaintext. If your database is compromised or a malicious insider accesses it, all user accounts are fully compromised instantly.
          </div>
        </div>

        <div className="banner banner-green">
          <ShieldCheck size={20} className="banner-icon" />
          <div>
            <strong>Production-Grade Flow:</strong> Passwords are one-way hashed using <code>bcrypt</code> before storage. The server does not know the raw password, making it impossible to email it. Instead, a cryptographically secure reset link with a short-lived token must be generated.
          </div>
        </div>
      </div>

      {/* Simulated Database Records */}
      <div className="card">
        <div className="db-header">
          <div className="db-title">
            <Database size={22} style={{ color: 'var(--primary)' }} />
            Simulated User Database
          </div>
          <span className="db-badge">In-Memory JSON</span>
        </div>

        <div className="db-table-container">
          {users.length === 0 ? (
            <div className="empty-db">
              <Database size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
              <p>No user records registered yet.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Use the Register form on the left to create a user.</p>
            </div>
          ) : (
            <table className="db-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Plaintext Password (Insecure)</th>
                  <th>Bcrypt Hashed Password (Production)</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{user.email}</td>
                    <td className="plaintext-cell">{user.password_plain}</td>
                    <td className="hash-cell">{user.password_hash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-nav" onClick={refreshUsers} style={{ fontSize: '0.85rem' }}>
            🔄 Refresh DB State
          </button>
        </div>
      </div>

      {/* Simulated Email Inbox/Console */}
      <div className="email-sim-card">
        <div className="email-sim-header">
          <div className="email-sim-title">
            <Mail size={18} style={{ color: 'var(--primary)' }} />
            Simulated Mail Server Logger
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>console.log() Output</span>
        </div>
        {lastEmail ? (
          <div>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
              <strong>To:</strong> {lastEmail.to}<br />
              <strong>Subject:</strong> {lastEmail.subject}
            </div>
            <pre className="email-body">{lastEmail.body}</pre>
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>
            No outbound emails triggered in this session. Trigger a recovery flow to see logs here.
          </div>
        )}
      </div>
    </div>
  );
}
