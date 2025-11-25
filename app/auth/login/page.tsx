'use client';

import React, { useState, useEffect } from 'react';
import { getSupabaseClient } from '@/lib/supabaseClient';

export default function LoginPage() {
  const supabase = getSupabaseClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(res => setUser(res.data?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener?.subscription?.unsubscribe?.();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
      else {
        setMessage('Logged in successfully');
        setUser(data.user);
      }
    } catch (err: any) {
      setMessage(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setMessage('Logged out');
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Login</h2>

      {user ? (
        <div>
          <p>Signed in as <strong>{user.email}</strong></p>
          <button className="mt-4 px-4 py-2 bg-gray-600 text-white rounded" onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm">Email</label>
            <input className="w-full border p-2 rounded" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm">Password</label>
            <input className="w-full border p-2 rounded" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      )}

      {message && <p className="mt-4 text-sm">{message}</p>}
    </div>
  );
}
