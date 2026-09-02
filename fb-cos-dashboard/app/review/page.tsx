'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { Page, ContentEntry } from '@/lib/types';
import ContentCard from '@/components/ContentCard';
import ApprovalActions from '@/components/ApprovalActions';
import { CheckSquare } from 'lucide-react';

export default function ReviewPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState('');
  const [entries, setEntries] = useState<ContentEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);

  useEffect(() => {
    (api.pages.list(true) as Promise<Page[]>).then((p) => {
      setPages(p);
      if (p.length > 0) setSelectedPage(p[0].id);
    }).catch(() => {});
  }, []);

  const loadEntries = useCallback(() => {
    if (!selectedPage) return;
    setLoading(true);
    (api.content.list({ page_id: selectedPage, status: 'draft' }) as Promise<ContentEntry[]>)
      .then(setEntries)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedPage]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  async function approveAll() {
    setBulkLoading(true);
    try {
      await Promise.all(entries.map((e) => api.content.update(e.id, { status: 'approved' })));
      loadEntries();
    } finally {
      setBulkLoading(false);
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Review Queue</h1>
          <p className="text-sm text-gray-500 mt-0.5">{entries.length} draft posts awaiting approval</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedPage}
            onChange={(e) => setSelectedPage(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {pages.map((p) => <option key={p.id} value={p.id}>{p.page_name}</option>)}
          </select>
          {entries.length > 0 && (
            <button
              onClick={approveAll}
              disabled={bulkLoading}
              className="flex items-center gap-2 bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              <CheckSquare size={14} />
              {bulkLoading ? 'Approving...' : `Approve All (${entries.length})`}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-gray-400">Loading...</div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-xs">
          <CheckSquare size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">Queue is empty</p>
          <p className="text-sm text-gray-400 mt-1">Generate a content plan from the Dashboard to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {entries.map((entry) => (
            <ContentCard
              key={entry.id}
              entry={entry}
              actions={<ApprovalActions entryId={entry.id} onDone={loadEntries} />}
            />
          ))}
        </div>
      )}
    </div>
  );
}
