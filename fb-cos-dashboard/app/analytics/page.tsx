'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Page, AnalyticsSummary } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { TrendingUp, Eye, Share2, MousePointer } from 'lucide-react';

export default function AnalyticsPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState('');
  const [data, setData] = useState<AnalyticsSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [pulling, setPulling] = useState(false);

  useEffect(() => {
    (api.pages.list(true) as Promise<Page[]>).then((p) => {
      setPages(p);
      if (p.length > 0) setSelectedPage(p[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedPage) return;
    setLoading(true);
    (api.analytics.summary(selectedPage) as Promise<AnalyticsSummary[]>)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedPage]);

  async function pullFresh() {
    if (!selectedPage) return;
    setPulling(true);
    try {
      await api.analytics.pull(selectedPage);
      const fresh = await api.analytics.summary(selectedPage) as AnalyticsSummary[];
      setData(fresh);
    } finally {
      setPulling(false);
    }
  }

  const totals = data.reduce(
    (acc, d) => ({
      reach: acc.reach + d.reach,
      impressions: acc.impressions + d.impressions,
      link_clicks: acc.link_clicks + d.link_clicks,
      reactions: acc.reactions + d.reactions,
    }),
    { reach: 0, impressions: 0, link_clicks: 0, reactions: 0 }
  );

  const chartData = data.slice(0, 20).map((d) => ({
    label: d.content_calendar?.title?.slice(0, 20) || d.content_calendar?.scheduled_date || '',
    reach: d.reach,
    impressions: d.impressions,
    clicks: d.link_clicks,
  })).reverse();

  function exportCsv() {
    const headers = 'Title,Date,Type,Reach,Impressions,Reactions,Clicks\n';
    const rows = data.map((d) =>
      [d.content_calendar?.title, d.content_calendar?.scheduled_date, d.content_calendar?.content_type, d.reach, d.impressions, d.reactions, d.link_clicks].join(',')
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'analytics.csv'; a.click();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Post performance from Meta Insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {pages.map((p) => <option key={p.id} value={p.id}>{p.page_name}</option>)}
          </select>
          <button
            onClick={pullFresh}
            disabled={pulling}
            className="border border-gray-200 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {pulling ? 'Pulling...' : 'Refresh from Meta'}
          </button>
          <button
            onClick={exportCsv}
            className="border border-gray-200 text-sm px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Reach', value: totals.reach.toLocaleString(), icon: Eye, color: 'text-blue-600 bg-blue-50' },
          { label: 'Impressions', value: totals.impressions.toLocaleString(), icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
          { label: 'Reactions', value: totals.reactions.toLocaleString(), icon: Share2, color: 'text-red-600 bg-red-50' },
          { label: 'Link Clicks', value: totals.link_clicks.toLocaleString(), icon: MousePointer, color: 'text-emerald-600 bg-emerald-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${color}`}>
              <Icon size={16} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {loading ? (
        <div className="text-sm text-gray-400">Loading analytics...</div>
      ) : data.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-xs">
          <p className="text-gray-500 font-medium">No analytics data yet</p>
          <p className="text-sm text-gray-400 mt-1">Post content and click "Refresh from Meta" to pull insights.</p>
        </div>
      ) : (
        <>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs mb-6">
            <h2 className="font-semibold text-gray-900 text-sm mb-4">Reach & Impressions by Post</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ left: 0, right: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="reach" fill="#3b82f6" radius={[4,4,0,0]} name="Reach" />
                <Bar dataKey="impressions" fill="#a78bfa" radius={[4,4,0,0]} name="Impressions" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs mb-6">
            <h2 className="font-semibold text-gray-900 text-sm mb-4">Link Clicks Over Time</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="clicks" stroke="#10b981" strokeWidth={2} dot={false} name="Clicks" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Post</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Date</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Reach</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Impressions</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Reactions</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Clicks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 max-w-[200px] truncate text-gray-700">{d.content_calendar?.title || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{d.content_calendar?.scheduled_date}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{d.reach.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{d.impressions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{d.reactions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{d.link_clicks.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
