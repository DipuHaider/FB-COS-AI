'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Check, X, Pencil } from 'lucide-react';

interface Props {
  entryId: string;
  onDone?: () => void;
}

export default function ApprovalActions({ entryId, onDone }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');

  async function approve() {
    setLoading('approve');
    try {
      await api.content.update(entryId, { status: 'approved' });
      onDone?.();
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  async function reject() {
    setLoading('reject');
    try {
      await api.content.update(entryId, { status: 'draft', rejection_note: note });
      setRejecting(false);
      setNote('');
      onDone?.();
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  if (rejecting) {
    return (
      <div className="space-y-2">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Rejection reason (optional)"
          className="w-full text-xs border border-gray-200 rounded-sm p-2 resize-none h-16 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
        />
        <div className="flex gap-2">
          <button
            onClick={reject}
            disabled={loading === 'reject'}
            className="flex-1 text-xs bg-red-600 text-white rounded-sm py-1.5 hover:bg-red-700 disabled:opacity-50"
          >
            {loading === 'reject' ? 'Saving...' : 'Confirm Reject'}
          </button>
          <button
            onClick={() => setRejecting(false)}
            className="text-xs border border-gray-200 rounded-sm px-3 py-1.5 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={approve}
        disabled={loading !== null}
        className="flex items-center gap-1 text-xs bg-emerald-600 text-white rounded-sm px-3 py-1.5 hover:bg-emerald-700 disabled:opacity-50"
      >
        <Check size={12} />
        {loading === 'approve' ? 'Saving...' : 'Approve'}
      </button>
      <button
        onClick={() => router.push(`/editor/${entryId}`)}
        className="flex items-center gap-1 text-xs border border-gray-200 rounded-sm px-3 py-1.5 hover:bg-gray-50"
      >
        <Pencil size={12} />
        Edit
      </button>
      <button
        onClick={() => setRejecting(true)}
        className="flex items-center gap-1 text-xs border border-red-200 text-red-600 rounded-sm px-3 py-1.5 hover:bg-red-50"
      >
        <X size={12} />
        Reject
      </button>
    </div>
  );
}
