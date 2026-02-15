'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Shield, Clock, Eye, Lock } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedStatus, setSeedStatus] = useState<string | null>(null);

  useEffect(() => {
    async function autoSeed() {
      try {
        const res = await fetch('/api/seed', { method: 'POST' });
        const data = await res.json();
        setSeedStatus(data.message);
      } catch {
        // Silently fail
      }
    }
    autoSeed();
  }, []);

  const handleStartTest = async () => {
    if (!name.trim()) return;
    setIsLoading(true);

    try {
      const res = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateName: name.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Failed to start test');
        return;
      }

      const attempt = await res.json();
      router.push(`/test/${attempt._id}`);
    } catch (err) {
      alert('Failed to start test. Is MongoDB running?');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      setSeedStatus(data.message);
    } catch {
      setSeedStatus('Failed to seed database');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-lg">
        <div className="rounded-2xl bg-white p-8 shadow-xl">
          <div className="mb-6 flex justify-center">
            <div className="rounded-full bg-blue-100 p-4">
              <Shield className="h-10 w-10 text-blue-600" />
            </div>
          </div>

          <h1 className="mb-2 text-center text-2xl font-bold text-gray-900">
            Secure Assessment Portal
          </h1>
          <p className="mb-8 text-center text-sm text-gray-500">
            This is a proctored environment. Your activity will be monitored.
          </p>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-gray-50 p-3 text-center">
              <Clock className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xs font-medium text-gray-700">30 Min Timer</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 text-center">
              <Eye className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xs font-medium text-gray-700">Activity Monitored</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 text-center">
              <Lock className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xs font-medium text-gray-700">Fullscreen Required</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 text-center">
              <Shield className="mx-auto mb-1 h-5 w-5 text-gray-600" />
              <p className="text-xs font-medium text-gray-700">Copy/Paste Disabled</p>
            </div>
          </div>

          <div className="mb-4">
            <label
              htmlFor="candidateName"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Your Full Name
            </label>
            <input
              id="candidateName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleStartTest();
              }}
            />
          </div>

          <Button
            onClick={handleStartTest}
            disabled={!name.trim() || isLoading}
            size="lg"
            className="w-full"
          >
            {isLoading ? 'Starting...' : 'Start Assessment'}
          </Button>

          <div className="mt-6 border-t pt-4">
            <div className="flex items-center justify-between">
              <a
                href="/admin/attempts"
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
              >
                Admin Dashboard
              </a>
              <button
                onClick={handleSeed}
                disabled={isSeeding}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                {isSeeding ? 'Seeding...' : 'Seed Database'}
              </button>
            </div>
            {seedStatus && (
              <p className="mt-2 text-xs text-gray-400">{seedStatus}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
