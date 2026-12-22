import React, { useCallback, useEffect, useState } from "react";

import {
  createAdminUser,
  getRolePermissions,
  listAdminUsers,
  saveRolePermissions,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "../services/auth";
import { useAuth } from "../services/useAuth";

const ROLES = ["admin", "doctor", "staff", "patient"];

const PERMISSIONS = [
  ["view_patient", "View patient records"],
  ["admit_patient", "Admit patients"],
  ["discharge_patient", "Discharge patients"],
  ["update_patient", "Update patient records"],
  ["view_activities", "View activity log"],
  ["manage_users", "Manage users and permissions"],
];

const emptyForm = {
  username: "",
  email: "",
  role: "doctor",
  temporary_password: "",
};

export default function Admin() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleGrants, setRoleGrants] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [userRows, grantRows] = await Promise.all([
        listAdminUsers(),
        getRolePermissions(),
      ]);
      setUsers(userRows);
      setRoleGrants(
        Object.fromEntries(
          grantRows.map(({ role, permissions }) => [role, permissions]),
        ),
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to load administration data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await createAdminUser(form);
      setForm(emptyForm);
      setNotice("Account created. Give the temporary password to the user securely.");
      await loadData();
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Unable to create the account.");
    }
  };

  const handleRoleChange = async (userId, role) => {
    setError("");
    try {
      await updateAdminUserRole(userId, role);
      await loadData();
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Unable to change the role.");
    }
  };

  const handleStatusChange = async (userId, isActive) => {
    setError("");
    try {
      await updateAdminUserStatus(userId, isActive);
      await loadData();
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Unable to change account status.");
    }
  };

  const togglePermission = (role, permission) => {
    setRoleGrants((current) => {
      const selected = new Set(current[role] || []);
      if (selected.has(permission)) selected.delete(permission);
      else selected.add(permission);
      return { ...current, [role]: [...selected] };
    });
  };

  const handleSavePermissions = async (role) => {
    setError("");
    setNotice("");
    try {
      const updated = await saveRolePermissions(role, roleGrants[role] || []);
      setRoleGrants((current) => ({
        ...current,
        [role]: updated.permissions,
      }));
      setNotice(`Permissions saved for ${role}.`);
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      await loadData();
      setError(
        typeof detail === "string"
          ? detail
          : `Unable to save permissions for ${role}.`,
      );
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Loading administration...</div>;
  }

  return (
    <section className="mx-auto max-w-6xl space-y-8 p-6 lg:p-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          Administration
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          Users and permissions
        </h1>
        <p className="mt-2 text-slate-600">
          Signed in as {currentUser?.username}. Public registration remains patient-only.
        </p>
      </header>

      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </p>
      ) : null}

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Create an account</h2>
        <form onSubmit={handleCreate} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Username
            <input
              required
              maxLength={150}
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Role
            <select
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Temporary password
            <input
              required
              type="password"
              minLength={12}
              maxLength={256}
              autoComplete="new-password"
              value={form.temporary_password}
              onChange={(event) =>
                setForm({ ...form, temporary_password: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
            >
              Create account
            </button>
            <p className="mt-2 text-xs text-slate-500">
              The user must change this password at first sign-in.
            </p>
          </div>
        </form>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Accounts</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-3">User</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">First sign-in</th>
                <th className="px-3 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((account) => (
                <tr key={account.id}>
                  <td className="px-3 py-3">
                    <div className="font-medium text-slate-900">{account.username}</div>
                    <div className="text-slate-500">{account.email}</div>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={account.role}
                      disabled={account.id === currentUser?.id}
                      onChange={(event) =>
                        handleRoleChange(account.id, event.target.value)
                      }
                      className="rounded border border-slate-300 px-2 py-1 disabled:bg-slate-100"
                      aria-label={`Role for ${account.username}`}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">{account.is_active ? "Active" : "Inactive"}</td>
                  <td className="px-3 py-3">
                    {account.must_change_password ? "Password change required" : "Ready"}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      disabled={account.id === currentUser?.id}
                      onClick={() =>
                        handleStatusChange(account.id, !account.is_active)
                      }
                      className="text-blue-700 underline disabled:text-slate-400"
                    >
                      {account.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Role permission matrix
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Permission identifiers are fixed by the backend; this matrix controls their role grants.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {ROLES.map((role) => (
            <article key={role} className="rounded-xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold capitalize text-slate-900">
                {role}
              </h3>
              <div className="mt-4 space-y-3">
                {PERMISSIONS.map(([permission, label]) => (
                  <label
                    key={permission}
                    className="flex items-start gap-3 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={(roleGrants[role] || []).includes(permission)}
                      onChange={() => togglePermission(role, permission)}
                      className="mt-0.5"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleSavePermissions(role)}
                className="mt-5 rounded-lg border border-blue-700 px-4 py-2 font-medium text-blue-700 hover:bg-blue-50"
              >
                Save {role} permissions
              </button>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
