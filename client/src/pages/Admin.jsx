import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { playClick, playConfirm, playError } from '../lib/sound.js';

const TOKEN_KEY = 'ezhil.admin.token';

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  kicker: '',
  summary: '',
  description: '',
  tech: '',
  features: '',
  repoUrl: '',
  demoUrl: '',
  sortOrder: 0,
  featured: false,
};

const toForm = (project) => ({
  id: project.id,
  title: project.title || '',
  slug: project.slug || '',
  kicker: project.kicker || '',
  summary: project.summary || '',
  description: project.description || '',
  tech: (project.tech || []).join(', '),
  features: (project.features || []).join('\n'),
  repoUrl: project.links?.repo || '',
  demoUrl: project.links?.demo || '',
  sortOrder: project.sortOrder ?? 0,
  featured: Boolean(project.featured),
});

const toPayload = (form) => ({
  title: form.title.trim(),
  slug: form.slug.trim() || form.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  kicker: form.kicker.trim(),
  summary: form.summary.trim(),
  description: form.description.trim(),
  tech: form.tech.split(',').map((t) => t.trim()).filter(Boolean),
  features: form.features.split('\n').map((t) => t.trim()).filter(Boolean),
  repoUrl: form.repoUrl.trim() || null,
  demoUrl: form.demoUrl.trim() || null,
  sortOrder: Number(form.sortOrder) || 0,
  featured: Boolean(form.featured),
});

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState('projects');
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(null);
  const [notice, setNotice] = useState('');

  const signOut = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setProjects([]);
    setMessages([]);
  }, []);

  const handleAuthError = useCallback(
    (error) => {
      if (error.status === 401 || error.status === 403) {
        signOut();
        setAuthError('Session expired — sign in again.');
        return true;
      }
      return false;
    },
    [signOut]
  );

  const load = useCallback(async () => {
    if (!token) return;
    setLoadError('');
    try {
      const [projectList, messageList] = await Promise.all([
        api.listAdminProjects(token),
        api.listMessages(token),
      ]);
      setProjects(projectList.projects || []);
      setMessages(messageList.messages || []);
    } catch (error) {
      if (!handleAuthError(error)) setLoadError(error.message);
    }
  }, [token, handleAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const submitLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setAuthError('');
    try {
      const data = await api.login(credentials);
      sessionStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setCredentials({ email: '', password: '' });
    } catch (error) {
      setAuthError(error.message || 'Could not sign in.');
      playError();
    } finally {
      setBusy(false);
    }
  };

  const saveProject = async (event) => {
    event.preventDefault();
    const payload = toPayload(form);
    if (!payload.title || !payload.summary) {
      setNotice('Title and summary are required.');
      playError();
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      if (form.id) await api.updateProject(token, form.id, payload);
      else await api.createProject(token, payload);
      setForm(null);
      setNotice('Saved.');
      playConfirm();
      await load();
    } catch (error) {
      if (!handleAuthError(error)) setNotice(error.message);
      playError();
    } finally {
      setBusy(false);
    }
  };

  const removeProject = async (project) => {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api.deleteProject(token, project.id);
      setNotice('Project deleted.');
      playConfirm();
      await load();
    } catch (error) {
      if (!handleAuthError(error)) setNotice(error.message);
      playError();
    } finally {
      setBusy(false);
    }
  };

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  if (!token) {
    return (
      <div className="admin">
        <div className="admin__wrap">
          <div className="admin__login">
            <p className="admin__sub">Portfolio control room</p>
            <h1>Sign in</h1>
            <form className="panel" onSubmit={submitLogin} style={{ marginTop: 20 }}>
              <label className="field">
                <span className="field__label">Email</span>
                <input
                  className="admin-input"
                  type="email"
                  value={credentials.email}
                  onChange={(e) => setCredentials((p) => ({ ...p, email: e.target.value }))}
                  autoComplete="username"
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Password</span>
                <input
                  className="admin-input"
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials((p) => ({ ...p, password: e.target.value }))}
                  autoComplete="current-password"
                  required
                />
              </label>
              <button type="submit" className="btn" disabled={busy} style={{ width: '100%' }}>
                {busy ? 'Signing in…' : 'Sign in'}
              </button>
              {authError ? <p className="form-status form-status--err">{authError}</p> : null}
            </form>
            <Link className="link-inline" to="/">
              <ArrowLeft size={11} /> Back to portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin">
      <header className="admin__bar">
        <div className="brand">
          <span className="brand__mark">ez</span>
          <span className="brand__name">Control room</span>
        </div>
        <div className="topbar__actions">
          <Link className="small-btn" to="/">
            View site
          </Link>
          <button type="button" className="small-btn" onClick={signOut}>
            <LogOut size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            Sign out
          </button>
        </div>
      </header>

      <div className="admin__wrap">
        <p className="admin__sub">Portfolio control room</p>
        <h1>Manage content</h1>

        <div className="filter-row" style={{ marginTop: 18 }}>
          <button
            type="button"
            className={`filter ${tab === 'projects' ? 'is-on' : ''}`}
            onClick={() => {
              setTab('projects');
              playClick();
            }}
          >
            Projects ({projects.length})
          </button>
          <button
            type="button"
            className={`filter ${tab === 'messages' ? 'is-on' : ''}`}
            onClick={() => {
              setTab('messages');
              playClick();
            }}
          >
            Messages ({messages.filter((m) => m.status === 'new').length} new)
          </button>
        </div>

        {loadError ? <p className="form-status form-status--err">{loadError}</p> : null}
        {notice ? <p className="form-status">{notice}</p> : null}

        {tab === 'projects' ? (
          <>
            <div className="panel">
              <div className="panel__head">
                <h2>{form ? (form.id ? 'Edit project' : 'New project') : 'Projects'}</h2>
                {form ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="small-btn" onClick={() => setForm(null)}>
                      <RotateCcw size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      form="project-form"
                      className="small-btn small-btn--solid"
                      disabled={busy}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="small-btn small-btn--solid"
                    onClick={() => {
                      setForm({ ...EMPTY_PROJECT });
                      playClick();
                    }}
                  >
                    <Plus size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                    New project
                  </button>
                )}
              </div>

              {form ? (
                <form id="project-form" onSubmit={saveProject}>
                  <div className="admin-grid">
                    <label className="field">
                      <span className="field__label">Title</span>
                      <input className="admin-input" value={form.title} onChange={setField('title')} required />
                    </label>
                    <label className="field">
                      <span className="field__label">Slug (auto if empty)</span>
                      <input className="admin-input" value={form.slug} onChange={setField('slug')} />
                    </label>
                  </div>
                  <div className="admin-grid">
                    <label className="field">
                      <span className="field__label">Kicker</span>
                      <input className="admin-input" value={form.kicker} onChange={setField('kicker')} />
                    </label>
                    <label className="field">
                      <span className="field__label">Sort order</span>
                      <input
                        className="admin-input"
                        type="number"
                        value={form.sortOrder}
                        onChange={setField('sortOrder')}
                      />
                    </label>
                  </div>
                  <label className="field">
                    <span className="field__label">Summary (one line)</span>
                    <input className="admin-input" value={form.summary} onChange={setField('summary')} required />
                  </label>
                  <label className="field">
                    <span className="field__label">Description</span>
                    <textarea
                      className="admin-input"
                      rows={3}
                      value={form.description}
                      onChange={setField('description')}
                    />
                  </label>
                  <div className="admin-grid">
                    <label className="field">
                      <span className="field__label">Tech (comma separated)</span>
                      <input className="admin-input" value={form.tech} onChange={setField('tech')} />
                    </label>
                    <label className="field">
                      <span className="field__label">Repo URL</span>
                      <input className="admin-input" value={form.repoUrl} onChange={setField('repoUrl')} />
                    </label>
                  </div>
                  <div className="admin-grid">
                    <label className="field">
                      <span className="field__label">Demo URL</span>
                      <input className="admin-input" value={form.demoUrl} onChange={setField('demoUrl')} />
                    </label>
                    <label className="field" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 18 }}>
                      <input type="checkbox" checked={form.featured} onChange={setField('featured')} />
                      <span className="field__label" style={{ margin: 0 }}>
                        Featured
                      </span>
                    </label>
                  </div>
                  <label className="field">
                    <span className="field__label">Features (one per line)</span>
                    <textarea
                      className="admin-input"
                      rows={4}
                      value={form.features}
                      onChange={setField('features')}
                    />
                  </label>
                </form>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Tech</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id}>
                        <td style={{ width: 34, opacity: 0.6 }}>{project.sortOrder}</td>
                        <td>
                          <strong style={{ fontSize: 12.5 }}>{project.title}</strong>
                          <div style={{ opacity: 0.6, fontSize: 11, marginTop: 3 }}>{project.summary}</div>
                        </td>
                        <td style={{ width: 190, fontSize: 11, opacity: 0.7 }}>
                          {(project.tech || []).join(', ')}
                        </td>
                        <td style={{ width: 120, whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="small-btn"
                            onClick={() => setForm(toForm(project))}
                            aria-label={`Edit ${project.title}`}
                          >
                            <Pencil size={11} />
                          </button>{' '}
                          <button
                            type="button"
                            className="small-btn small-btn--danger"
                            onClick={() => removeProject(project)}
                            aria-label={`Delete ${project.title}`}
                          >
                            <Trash2 size={11} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!projects.length ? (
                      <tr>
                        <td colSpan={4} style={{ opacity: 0.6 }}>
                          No projects yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : (
          <div className="panel">
            <div className="panel__head">
              <h2>Inbox</h2>
              <button type="button" className="small-btn" onClick={load}>
                Refresh
              </button>
            </div>
            {messages.length ? (
              messages.map((message) => (
                <article
                  key={message.id}
                  style={{ borderTop: '1px solid var(--line-soft)', padding: '14px 0' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <strong style={{ fontSize: 12.5 }}>
                        {message.name} · <span style={{ opacity: 0.65 }}>{message.email}</span>
                      </strong>
                      <p style={{ margin: '6px 0 0', fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {message.message}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <span className={`badge ${message.status === 'new' ? 'badge--new' : ''}`}>
                        {message.status}
                      </span>
                      <div style={{ fontSize: 10, opacity: 0.55, marginTop: 6 }}>
                        {new Date(message.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p style={{ fontSize: 12, opacity: 0.6 }}>No messages yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
