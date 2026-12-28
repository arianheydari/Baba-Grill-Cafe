'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

const fieldClass =
  'w-full min-h-[44px] bg-baba-black text-baba-cream border border-baba-gold/30 px-4 py-2 font-inter text-sm placeholder:text-baba-cream/30 focus:outline-hidden focus:border-baba-gold transition-colors';
const labelClass =
  'block font-inter text-xs uppercase tracking-widest text-baba-cream/60 mb-1.5';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        router.replace('/admin');
        router.refresh();
        return;
      }

      let message = 'Something went wrong. Please try again.';
      try {
        const body = (await response.json()) as { error?: string };
        if (body.error) message = body.error;
      } catch {
        // use default message
      }
      setError(message);
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm border-2 border-baba-gold bg-baba-charcoal p-8">
        <div className="mb-6 text-center">
          <p className="font-inter text-[10px] uppercase tracking-widest text-baba-gold">
            Baba Cafe &amp; Grill
          </p>
          <h1 className="mt-1 font-cormorant text-3xl italic text-baba-cream">
            Admin Login
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className={labelClass}>
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className={labelClass}>
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldClass}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="border border-red-500/40 bg-red-950/30 px-4 py-3 font-inter text-sm text-red-200/90"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="min-h-[44px] w-full bg-baba-gold py-2 font-cormorant text-xl italic text-baba-black transition-colors hover:bg-baba-gold-light disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-charcoal"
          >
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </main>
  );
}
