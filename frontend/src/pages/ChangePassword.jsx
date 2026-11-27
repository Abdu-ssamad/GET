import { useState } from 'react';
import { changePassword } from '../api/auth';
import { getErrorMessage } from '../utils/errorMessage';

const EMPTY_FORM = {
  current_password: '',
  new_password: '',
  new_password_confirmation: '',
};

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await changePassword(form);
      setSuccess('Mot de passe modifié avec succès.');
      setForm(EMPTY_FORM);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Changer mon mot de passe</h1>
        <p className="text-sm text-slate-500">
          Choisissez un nouveau mot de passe de 8 caractères minimum.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-success">
          {success}
        </div>
      )}

      <form className="card space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="label" htmlFor="current_password">
            Mot de passe actuel
          </label>
          <input
            id="current_password"
            type="password"
            className="input"
            autoComplete="current-password"
            value={form.current_password}
            onChange={(event) => updateField('current_password', event.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="new_password">
            Nouveau mot de passe
          </label>
          <input
            id="new_password"
            type="password"
            className="input"
            autoComplete="new-password"
            value={form.new_password}
            onChange={(event) => updateField('new_password', event.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="new_password_confirmation">
            Confirmation du nouveau mot de passe
          </label>
          <input
            id="new_password_confirmation"
            type="password"
            className="input"
            autoComplete="new-password"
            value={form.new_password_confirmation}
            onChange={(event) => updateField('new_password_confirmation', event.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition hover:from-primary-700 hover:to-primary-800 hover:shadow-primary-700/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V7a4.5 4.5 0 10-9 0v3.5M6 10.5h12a1.5 1.5 0 011.5 1.5v7A1.5 1.5 0 0118 20.5H6A1.5 1.5 0 014.5 19v-7A1.5 1.5 0 016 10.5z"
            />
          </svg>
          {saving ? 'Enregistrement…' : 'Changer mon mot de passe'}
        </button>
      </form>
    </div>
  );
}
