'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Page, ContentEntry } from '@/lib/types';
import { FileText, CheckSquare, CalendarCheck, Send, AlertCircle, RefreshCw } from 'lucide-react';

interface Stats { draft: number; approved: number; scheduled: number; posted: number; failed: number }

export default function DashboardPage() {
  const router = useRouter();
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<ContentEntry[]>([]);
  const [generating, setGenerating] = useState(false);
  const [genDate, setGenDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [genMsg, setGenMsg] = useState('');

  useEffect(() => {
    (api.pages.list(true) as Promise<Page[]>).then((p) => {
      setPages(p);
      if (p.length > 0) setSelectedPage(p[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedPage) return;
    (api.content.list({ page_id: selectedPage }) as Promise<ContentEntry[]>)
      .then((entries) => {
        setRecent(entries.slice(0, 6));
        // Compute stats client-side from the list
        const s: Stats = { draft: 0, approved: 0, scheduled: 0, posted: 0, failed: 0 };
        for (const e of entries) s[e.status]++;
        setStats(s);
      })
      .catch(() => {});
  }, [selectedPage]);

  async function generatePlan() {
    if (!selectedPage || !genDate) return;
    setGenerating(true);
    setGenMsg('');
    try {
      const result = await api.ai.generatePlan(selectedPage, genDate) as { inserted_count: number };
      setGenMsg(`Generated ${result.inserted_count} posts. Go to Calendar to review.`);
      router.refresh();
    } catch (e: unknown) {
      setGenMsg(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setGenerating(false);
    }
  }

  const statCards = [
    { label: 'Drafts', value: stats?.draft ?? '—', icon: FileText, color: 'text-gray-600 bg-gray-100' },
    { label: 'Pending Approval', value: stats?.approved ?? '—', icon: CheckSquare, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Scheduled', value: stats?.scheduled ?? '—', icon: CalendarCheck, color: 'text-blue-600 bg-blue-50' },
    { label: 'Posted', value: stats?.posted ?? '—', icon: Send, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Failed', value: stats?.failed ?? '—', icon: AlertCircle, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">AI-powered Facebook content at a glance</p>
        </div>
        <select
          value={selectedPage}
          onChange={(e) => setSelectedPage(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {pages.map((p) => <option key={p.id} value={p.id}>{p.page_name}</option>)}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${color}`}>
              <Icon size={16} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Generate Plan */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
          <h2 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <RefreshCw size={16} className="text-blue-500" /> Generate 30-Day Plan
          </h2>
          <p className="text-xs text-gray-500 mb-4">Claude will create a full content calendar starting from the selected date.</p>
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-1 block">Start Date</label>
              <input
                type="date"
                value={genDate}
                onChange={(e) => setGenDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={generatePlan}
              disabled={generating || !selectedPage}
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
            >
              {generating ? 'Generating...' : 'Generate'}
            </button>
          </div>
          {genMsg && (
            <p className={`text-xs mt-2 ${genMsg.startsWith('Error') ? 'text-red-600' : 'text-emerald-600'}`}>
              {genMsg}
            </p>
          )}
        </div>

        {/* Review Queue shortcut */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
          <h2 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <CheckSquare size={16} className="text-emerald-500" /> Review Queue
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            {stats?.draft ?? 0} draft posts waiting for your approval.
          </p>
          <button
            onClick={() => router.push('/review')}
            className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700"
          >
            Go to Review →
          </button>
        </div>
      </div>

      {/* Recent entries */}
      <div>
        <h2 className="font-semibold text-gray-900 mb-3">Recent Content</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400">No content yet. Generate a 30-day plan to get started.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((e) => (
              <div
                key={e.id}
                onClick={() => router.push(`/editor/${e.id}`)}
                className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs cursor-pointer hover:border-blue-300 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-400">{e.scheduled_date}</span>
                  <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded-sm text-gray-600">{e.content_type}</span>
                </div>
                <p className="text-sm font-medium text-gray-800 line-clamp-1">{e.title || '(untitled)'}</p>
                <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{e.hook}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
