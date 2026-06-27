import { type FormEvent, useMemo, useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../context/AuthContext';
import type { AuthRole, UserAccount } from '../types/auth';
import {
  createUserAccount,
  deleteUserAccount,
  formatRoleLabel,
  listUserAccounts,
  toPublicUser,
  updateUserAccount,
} from '../services/userManagementService';

interface UserFormState {
  username: string;
  email: string;
  password: string;
  role: AuthRole;
}

const emptyForm: UserFormState = {
  username: '',
  email: '',
  password: '',
  role: 'user',
};

export function UserManagementPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserAccount[]>(() => listUserAccounts());
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<UserFormState>(emptyForm);
  const [formError, setFormError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const editingUser = useMemo(
    () => users.find((entry) => entry.id === editingUserId),
    [editingUserId, users],
  );

  function refreshUsers() {
    setUsers(listUserAccounts());
  }

  function openCreateForm() {
    setEditingUserId(null);
    setForm(emptyForm);
    setFormError('');
    setActionMessage('');
    setIsFormOpen(true);
  }

  function openEditForm(account: UserAccount) {
    setEditingUserId(account.id);
    setForm({
      username: account.username,
      email: account.email,
      password: '',
      role: account.role,
    });
    setFormError('');
    setActionMessage('');
    setIsFormOpen(true);
  }

  function closeForm() {
    setEditingUserId(null);
    setForm(emptyForm);
    setFormError('');
    setIsFormOpen(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setActionMessage('');

    if (editingUserId) {
      const result = updateUserAccount(editingUserId, {
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
      });

      if ('error' in result) {
        setFormError(result.error);
        return;
      }

      setActionMessage(`Updated ${result.username}.`);
      refreshUsers();
      closeForm();
      return;
    }

    const result = createUserAccount(form);
    if ('error' in result) {
      setFormError(result.error);
      return;
    }

    setActionMessage(`Added ${result.username}.`);
    refreshUsers();
    closeForm();
  }

  function handleDelete(account: UserAccount) {
    const confirmed = window.confirm(`Delete ${account.username} (${account.email})?`);
    if (!confirmed) {
      return;
    }

    const result = deleteUserAccount(account.id, user?.email ?? '');
    if (result.error) {
      setActionMessage(result.error);
      return;
    }

    setActionMessage(`Deleted ${account.username}.`);
    if (editingUserId === account.id) {
      closeForm();
    }
    refreshUsers();
  }

  return (
    <div className="page">
      <PageHeader
        title="User Management"
        description="Add and edit platform accounts, roles, and access for product operating teams."
        actions={
          <button type="button" className="button button--primary" onClick={openCreateForm}>
            Add User
          </button>
        }
      />

      {actionMessage && <p className="banner banner--info">{actionMessage}</p>}

      {isFormOpen && (
        <section className="card user-form-card">
          <div className="card__header">
            <h2>{editingUser ? `Edit ${editingUser.username}` : 'Add User'}</h2>
            <button type="button" className="button button--secondary button--small" onClick={closeForm}>
              Cancel
            </button>
          </div>

          <form className="user-form" onSubmit={handleSubmit}>
            <div className="input-grid">
              <label className="field">
                <span>Username</span>
                <input
                  type="text"
                  className="input"
                  value={form.username}
                  onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                  required
                />
              </label>

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </label>

              <label className="field">
                <span>{editingUser ? 'New Password (optional)' : 'Password'}</span>
                <input
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder={editingUser ? 'Leave blank to keep current password' : 'Enter password'}
                  required={!editingUser}
                />
              </label>

              <label className="field">
                <span>Access Level</span>
                <select
                  className="select"
                  value={form.role}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, role: event.target.value as AuthRole }))
                  }
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
            </div>

            {formError && (
              <p className="field-error" role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="button button--primary">
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </form>
        </section>
      )}

      <section className="card">
        <div className="filters-bar">
          <span className="chip">{users.length} users</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Access Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => {
                const publicUser = toPublicUser(account);
                const isCurrentUser = account.email === user?.email;

                return (
                  <tr key={account.id}>
                    <td>
                      {publicUser.username}
                      {isCurrentUser && <span className="table-subtext">Current session</span>}
                    </td>
                    <td>{publicUser.email}</td>
                    <td>{formatRoleLabel(publicUser.role)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="button button--secondary button--small"
                          onClick={() => openEditForm(account)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="button button--secondary button--small"
                          onClick={() => handleDelete(account)}
                          disabled={isCurrentUser}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
