import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getRoleHomePath } from "../../services/auth";
import { useAuth } from "../../services/useAuth";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { changePassword } = useAuth();
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmation: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.newPassword !== form.confirmation) {
      setError("New passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to update your password. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-slate-800">
          Change your temporary password
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Choose a new password before continuing.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Temporary password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.currentPassword}
              onChange={(event) =>
                setForm({ ...form, currentPassword: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={256}
              required
              value={form.newPassword}
              onChange={(event) =>
                setForm({ ...form, newPassword: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={256}
              required
              value={form.confirmation}
              onChange={(event) =>
                setForm({ ...form, confirmation: event.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:bg-blue-300"
          >
            {isSubmitting ? "Updating..." : "Change password"}
          </button>
        </form>
      </div>
    </div>
  );
}
