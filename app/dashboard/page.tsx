"use client";
import { useEffect, useMemo, useRef, useState } from 'react';

function useAuthHeaders(): Record<string, string> {
  return useMemo(() => {
    const headers: Record<string, string> = {};
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }, []);
}

export default function DashboardPage() {
  const [signals, setSignals] = useState<any[]>([]);
  const [memories, setMemories] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const headers = useAuthHeaders();
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function refresh() {
    const [s, m] = await Promise.all([
      fetch('/api/signals', { headers }).then(r=>r.json()),
      fetch('/api/memory/search', { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: 'recent', topK: 20 }) }).then(r=>r.json())
    ]);
    setSignals(s.items || []);
    setMemories(m.items || []);
  }

  useEffect(() => { refresh(); }, []);

  async function onUpload(file: File) {
    setUploading(true);
    setError(null);
    const form = new FormData();
    form.append('image', file);
    try {
      const res = await fetch('/api/analyze', { method: 'POST', headers, body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analyze failed');
      await refresh();
    } catch (e:any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <div className="flex gap-2">
          <button className="px-3 py-2 bg-gray-800 rounded" onClick={()=>refresh()}>Refresh</button>
          <button className="px-3 py-2 bg-emerald-600 rounded" onClick={()=>fileInputRef.current?.click()} disabled={uploading}>{uploading ? 'Processing...' : 'Upload Chart'}</button>
          <input ref={fileInputRef} className="hidden" type="file" accept="image/*" onChange={e=>{ const f=e.target.files?.[0]; if (f) onUpload(f); }} />
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-gray-900/50 border border-gray-800 rounded p-4">
          <h3 className="font-semibold mb-3">Signals</h3>
          <ul className="space-y-3">
            {signals.map((s, i)=> (
              <li key={i} className="p-3 bg-gray-900 rounded border border-gray-800">
                <div className="text-sm text-gray-400">{new Date(s.timestamp).toLocaleString()}</div>
                <div className="font-medium">{s.type} @ {s.price} (conf {Math.round(s.confidence*100)}%)</div>
                <div className="text-sm text-gray-300">{s.reason}</div>
              </li>
            ))}
          </ul>
        </section>
        <section className="bg-gray-900/50 border border-gray-800 rounded p-4">
          <h3 className="font-semibold mb-3">Memory</h3>
          <ul className="space-y-3">
            {memories.map((m,i)=> (
              <li key={i} className="p-3 bg-gray-900 rounded border border-gray-800">
                <div className="text-sm text-gray-400">score {m.score?.toFixed(3)}</div>
                <div className="font-medium">{m.text}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
