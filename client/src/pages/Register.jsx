import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Please enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter a valid email address';
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      push('success', `Welcome to Zaika, ${user.name.split(' ')[0]}!`);
      navigate('/menu');
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Could not create your account — please try again' });
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="card p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">Create your account</h1>
        <p className="mt-1 text-sm text-ink-500">It takes less than a minute.</p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="label">Full name</label>
            <input id="reg-name" className="input" placeholder="Ali Raza" value={form.name} onChange={set('name')} autoComplete="name" />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="reg-email" className="label">Email</label>
            <input id="reg-email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} autoComplete="email" />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="reg-phone" className="label">Phone <span className="font-normal text-ink-400">(optional)</span></label>
            <input id="reg-phone" className="input" placeholder="0300 1234567" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            {errors.phone && <p className="field-error">{errors.phone}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-password" className="label">Password</label>
              <input id="reg-password" type="password" className="input" placeholder="6+ characters" value={form.password} onChange={set('password')} autoComplete="new-password" />
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>
            <div>
              <label htmlFor="reg-confirm" className="label">Confirm password</label>
              <input id="reg-confirm" type="password" className="input" placeholder="Same again" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
              {errors.confirm && <p className="field-error">{errors.confirm}</p>}
            </div>
          </div>
          {errors.submit && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700" role="alert">{errors.submit}</p>}
          <button type="submit" className="btn-primary w-full py-3" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
