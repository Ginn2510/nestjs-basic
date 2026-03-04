'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { api, Task, User } from '@/lib/api';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<string>('TODO');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<string>('TODO');

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  const loadTasks = async () => {
    setTasksLoading(true);
    try {
      const data = await api.tasks.list();
      setTasks(data);
    } catch {
      setTasks([]);
    } finally {
      setTasksLoading(false);
    }
  };

  const loadUsers = async () => {
    if (user?.role !== 'ADMIN') return;
    setUsersLoading(true);
    try {
      const data = await api.users.list();
      setUsers(data);
    } catch {
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadTasks();
    loadUsers();
  }, [user?.id]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await api.tasks.create({ title: title.trim(), description: description.trim() || undefined, status });
      setTitle('');
      setDescription('');
      setStatus('TODO');
      loadTasks();
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (t: Task) => {
    setEditingId(t.id);
    setEditTitle(t.title);
    setEditDescription(t.description || '');
    setEditStatus(t.status);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      await api.tasks.update(editingId, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
        status: editStatus,
      });
      setEditingId(null);
      loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.tasks.delete(id);
      loadTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch {}
    window.location.href = '/login';
  };

  if (loading || !user) {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        Loading...
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: '2rem' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{user.email}</span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="card">
        <h2 style={{ marginTop: 0, marginBottom: '0.5rem', fontSize: '1.1rem' }}>User info</h2>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Email: {user.email} · Role: {user.role}
        </p>
      </div>

      {user.role === 'ADMIN' && (
        <div className="card">
          <h2 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem' }}>All users</h2>
          {usersLoading ? (
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>Loading users...</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-${u.role.toLowerCase()}`}>{u.role}</span></td>
                      <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem' }}>Create task</h2>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description (optional)</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={2}
            />
          </div>
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="DONE">DONE</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create task'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem' }}>
          {user.role === 'ADMIN' ? 'All tasks' : 'My tasks'}
        </h2>
        {tasksLoading ? (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>No tasks yet. Create one above.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Status</th>
                  {user.role === 'ADMIN' && <th>Owner</th>}
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    {editingId === t.id ? (
                      <>
                        <td colSpan={user.role === 'ADMIN' ? 6 : 5}>
                          <form onSubmit={handleUpdate} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'flex-end' }}>
                            <div className="form-group" style={{ marginBottom: 0, minWidth: '120px' }}>
                              <label>Title</label>
                              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, minWidth: '140px' }}>
                              <label>Description</label>
                              <input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, minWidth: '120px' }}>
                              <label>Status</label>
                              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                                <option value="TODO">TODO</option>
                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                <option value="DONE">DONE</option>
                              </select>
                            </div>
                            <button type="submit" className="btn btn-primary">Save</button>
                            <button type="button" className="btn btn-ghost" onClick={cancelEdit}>Cancel</button>
                          </form>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{t.title}</td>
                        <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description || '—'}</td>
                        <td><span className={`badge badge-${t.status.toLowerCase()}`}>{t.status}</span></td>
                        {user.role === 'ADMIN' && <td>{t.user?.email ?? '—'}</td>}
                        <td>{new Date(t.updatedAt).toLocaleDateString()}</td>
                        <td>
                          <button type="button" className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem', marginRight: '0.25rem' }} onClick={() => startEdit(t)}>Edit</button>
                          <button type="button" className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(t.id)}>Delete</button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
