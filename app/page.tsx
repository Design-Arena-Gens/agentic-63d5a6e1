import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Agentic Trading Assistant</h1>
      <p className="text-gray-300">Secure, scalable, AI-native system with memory.</p>
      <div className="flex gap-3">
        <Link href="/dashboard" className="px-4 py-2 bg-emerald-600 rounded hover:bg-emerald-500">Open Dashboard</Link>
        <Link href="/login" className="px-4 py-2 bg-gray-800 rounded hover:bg-gray-700">Login</Link>
      </div>
    </main>
  );
}
