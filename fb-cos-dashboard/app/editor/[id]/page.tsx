'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { ContentEntry, ContentType, CONTENT_TYPE_COLORS, STATUS_COLORS } from '@/lib/types';
import { ArrowLeft, RefreshCw, Send, Check, Upload } from 'lucide-react';

const CONTENT_TYPES: ContentType[] = ['Educational', 'Emotional', 'Entertainment', 'Authority', 'Engagement', 'Promotional'];

export default function EditorPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [entry, setEntry] = useState<ContentEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenCaption, setRegenCaption] = useState(false);
  const [regenImg, setRegenImg] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!id) return;
    (api.content.get(id) as Promise<ContentEntry>)
      .then(setEntry)
      .catch(() => setMsg('Failed to load entry'))
      .finally(() => setLoading(false));
  }, [id]);

  function update(field: keyof ContentEntry, value: unknown) {
    setEntry((prev) => prev ? { ...prev, [field]: value } : prev);
  }

  async function save() {
    if (!entry) return;
    setSaving(true);
    setMsg('');
    try {
      const updated = await api.content.update(entry.id, {
        title: entry.title, hook: entry.hook, caption: entry.caption,
        cta: entry.cta, image_prompt: entry.image_prompt, image_url: entry.image_url,
        hashtags: entry.hashtags, visual_style: entry.visual_style,
        emotional_trigger: entry.emotional_trigger, content_type: entry.content_type,
        scheduled_date: entry.scheduled_date, posting_time: entry.posting_time,
      }) as ContentEntry;
      setEntry(updated);
      setMsg('Saved successfully');
    } catch (e: unknown) {
      setMsg(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setSaving(false);
    }
  }

  async function approve() {
    if (!entry) return;
    await save();
    setSaving(true);
    try {
      const updated = await api.content.update(entry.id, { status: 'approved' }) as ContentEntry;
      setEntry(updated);
      setMsg('Approved! Now add an image and schedule.');
    } catch (e: unknown) {
      setMsg(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setSaving(false);
    }
  }

  async function regenerateCaption() {
    if (!entry) return;
    setRegenCaption(true);
    setMsg('');
    try {
      const res = await api.ai.generateCaption(entry.id) as { caption: string };
      update('caption', res.caption);
      setMsg('Caption regenerated');
    } catch (e: unknown) {
      setMsg(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setRegenCaption(false);
    }
  }

  async function regenerateImagePrompt() {
    if (!entry) return;
    setRegenImg(true);
    setMsg('');
    try {
      const res = await api.ai.generateImagePrompt(entry.id) as { image_prompt: string };
      update('image_prompt', res.image_prompt);
      setMsg('Image prompt regenerated');
    } catch (e: unknown) {
      setMsg(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setRegenImg(false);
    }
  }

  async function schedulePost() {
    if (!entry) return;
    if (!entry.image_url) { setMsg('Please set an image URL before scheduling'); return; }
    setScheduling(true);
    setMsg('');
    try {
      const res = await api.scheduler.post(entry.id, false) as { status: string; scheduled_for?: string };
      setMsg(`Post ${res.status}${res.scheduled_for ? ` for ${new Date(res.scheduled_for).toLocaleString()}` : ''}`);
      setEntry((prev) => prev ? { ...prev, status: res.status as ContentEntry['status'] } : prev);
    } catch (e: unknown) {
      setMsg(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setScheduling(false);
    }
  }

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>;
  if (!entry) return <div className="p-8 text-red-500">{msg || 'Entry not found'}</div>;

  const typeColor = CONTENT_TYPE_COLORS[entry.content_type];
  const statusColor = STATUS_COLORS[entry.status];

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Post Editor</h1>
        </div>
        <span className={`text-xs px-2 py-1 rounded-sm border ${typeColor}`}>{entry.content_type}</span>
        <span className={`text-xs px-2 py-1 rounded-sm ${statusColor}`}>{entry.status}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Main editing */}
        <div className="lg:col-span-2 space-y-4">
          {/* Title + Type */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Title</label>
              <input
                value={entry.title || ''}
                onChange={(e) => update('title', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                placeholder="Post title"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Content Type</label>
                <select
                  value={entry.content_type}
                  onChange={(e) => update('content_type', e.target.value as ContentType)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  {CONTENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Emotional Trigger</label>
                <input
                  value={entry.emotional_trigger || ''}
                  onChange={(e) => update('emotional_trigger', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. aspiration"
                />
              </div>
            </div>
          </div>

          {/* Hook */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            <label className="text-xs font-medium text-gray-500 mb-1 block">Hook <span className="text-gray-400">(opening line — max 125 chars)</span></label>
            <input
              value={entry.hook || ''}
              onChange={(e) => update('hook', e.target.value)}
              maxLength={125}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              placeholder="Attention-grabbing first line"
            />
            <p className="text-xs text-gray-400 mt-1">{(entry.hook?.length ?? 0)}/125 chars</p>
          </div>

          {/* Caption */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-gray-500">Caption <span className="text-gray-400">(HOOK → PROBLEM → STORY → VALUE → CTA)</span></label>
              <button
                onClick={regenerateCaption}
                disabled={regenCaption}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw size={12} className={regenCaption ? 'animate-spin' : ''} />
                {regenCaption ? 'Regenerating...' : 'Regenerate'}
              </button>
            </div>
            <textarea
              value={entry.caption || ''}
              onChange={(e) => update('caption', e.target.value)}
              rows={10}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 resize-none font-mono"
              placeholder="Facebook caption..."
            />
            <p className="text-xs text-gray-400 mt-1">{entry.caption?.length ?? 0}/2200 chars</p>
          </div>

          {/* CTA */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            <label className="text-xs font-medium text-gray-500 mb-1 block">Call to Action</label>
            <input
              value={entry.cta || ''}
              onChange={(e) => update('cta', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Comment your favourite below!"
            />
          </div>

          {/* Hashtags */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            <label className="text-xs font-medium text-gray-500 mb-1 block">Hashtags <span className="text-gray-400">(space-separated)</span></label>
            <input
              value={(entry.hashtags || []).join(' ')}
              onChange={(e) => update('hashtags', e.target.value.split(/\s+/).filter(Boolean))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              placeholder="#fashion #clothing #style"
            />
          </div>
        </div>

        {/* Right: Scheduling + Image */}
        <div className="space-y-4">
          {/* Schedule */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
            <h3 className="font-medium text-gray-900 text-sm">Schedule</h3>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Date</label>
              <input
                type="date"
                value={entry.scheduled_date}
                onChange={(e) => update('scheduled_date', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Time</label>
              <input
                type="time"
                value={entry.posting_time}
                onChange={(e) => update('posting_time', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Image */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
            <h3 className="font-medium text-gray-900 text-sm">Image</h3>
            {entry.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={entry.image_url} alt="post" className="w-full rounded-lg object-cover aspect-4/5" />
            )}
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Image URL</label>
              <input
                value={entry.image_url || ''}
                onChange={(e) => update('image_url', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>
            <p className="text-xs text-gray-400">Paste a public image URL or upload to Supabase Storage and paste the public URL here.</p>

            {/* Image Prompt */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-gray-500">AI Image Prompt</label>
                <button
                  onClick={regenerateImagePrompt}
                  disabled={regenImg}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  <RefreshCw size={12} className={regenImg ? 'animate-spin' : ''} />
                  {regenImg ? 'Generating...' : 'Regenerate'}
                </button>
              </div>
              <textarea
                value={entry.image_prompt || ''}
                onChange={(e) => update('image_prompt', e.target.value)}
                rows={4}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 resize-none font-mono"
                placeholder="Midjourney/Ideogram prompt..."
              />
              <p className="text-xs text-gray-400 mt-1">Copy this prompt into Midjourney or Ideogram to generate the image.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-2">
            <button
              onClick={save}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
            {entry.status === 'draft' && (
              <button
                onClick={approve}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check size={14} />
                Approve & Schedule
              </button>
            )}
            {entry.status === 'approved' && (
              <button
                onClick={schedulePost}
                disabled={scheduling || !entry.image_url}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={14} />
                {scheduling ? 'Scheduling...' : 'Push to Facebook'}
              </button>
            )}
            {!entry.image_url && entry.status === 'approved' && (
              <p className="text-xs text-amber-600 flex items-center gap-1">
                <Upload size={12} /> Add image URL above to enable scheduling
              </p>
            )}
          </div>

          {msg && (
            <div className={`text-xs p-3 rounded-lg ${msg.startsWith('Error') ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
              {msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
