"use client";
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Login failed');
      return;
    }
    // store in both cookie (for middleware) and localStorage (for client fetch convenience)
    document.cookie = `token=${data.token}; Path=/; SameSite=Lax`;
    localStorage.setItem('token', data.token);
    window.location.href = '/dashboard';
  }

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <input className="w-full p-2 rounded bg-gray-900 border border-gray-700" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full p-2 rounded bg-gray-900 border border-gray-700" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button className="px-4 py-2 bg-emerald-600 rounded hover:bg-emerald-500" type="submit">Login</button>
      </form>
    </div>
  );
}
