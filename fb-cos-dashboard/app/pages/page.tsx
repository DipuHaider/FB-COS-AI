'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Page } from '@/lib/types';
import { Plus, Globe, CheckCircle, XCircle } from 'lucide-react';

const EMPTY_FORM = { page_id: '', page_name: '', niche: '', target_audience: '', country: '', access_token: '', brand_voice: '' };

export default function PagesPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [researchLoading, setResearchLoading] = useState<string | null>(null);

  function load() {
    (api.pages.list() as Promise<Page[]>).then(setPages).catch(() => {});
  }

  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await api.pages.create(form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
      setMsg('Page added successfully');
    } catch (err: unknown) {
      setMsg(`Error: ${err instanceof Error ? err.message : 'Failed'}`);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(page: Page) {
    await api.pages.update(page.id, { is_active: !page.is_active });
    load();
  }

  async function runNicheResearch(page: Page) {
    setResearchLoading(page.id);
    try {
      await api.ai.nicheResearch(page.id);
      load();
      setMsg(`Niche research complete for ${page.page_name}`);
    } catch (err: unknown) {
      setMsg(`Error: ${err instanceof Error ? err.message : 'Failed'}`);
    } finally {
      setResearchLoading(null);
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Facebook Pages</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pages.length} page{pages.length !== 1 ? 's' : ''} connected</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus size={14} />
          Add Page
        </button>
      </div>

      {msg && (
        <div className={`text-xs px-4 py-2 rounded-lg mb-4 ${msg.startsWith('Error') ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
          {msg}
        </div>
      )}

      {/* Add Page Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Add New Page</h2>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Facebook Page ID *', key: 'page_id', placeholder: '123456789012345' },
              { label: 'Page Name *', key: 'page_name', placeholder: 'JDV Clothing' },
              { label: 'Niche', key: 'niche', placeholder: 'clothing brand, streetwear' },
              { label: 'Target Audience', key: 'target_audience', placeholder: '18-35 fashion-conscious youth' },
              { label: 'Country', key: 'country', placeholder: 'Philippines' },
              { label: 'Brand Voice', key: 'brand_voice', placeholder: 'youthful, bold, aspirational' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                <input
                  value={form[key as keyof typeof form]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  required={label.includes('*')}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-gray-500 mb-1 block">Page Access Token *</label>
              <input
                value={form.access_token}
                onChange={(e) => setForm((f) => ({ ...f, access_token: e.target.value }))}
                placeholder="EAAxxxxxxxx... (long-lived system user token)"
                required
                type="password"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Adding...' : 'Add Page'}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                className="border border-gray-200 text-sm px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pages list */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {pages.map((page) => (
          <div key={page.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Globe size={16} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">{page.page_name}</h3>
                  <p className="text-xs text-gray-400">{page.page_id}</p>
                </div>
              </div>
              <button onClick={() => toggleActive(page)} title={page.is_active ? 'Deactivate' : 'Activate'}>
                {page.is_active
                  ? <CheckCircle size={18} className="text-emerald-500" />
                  : <XCircle size={18} className="text-gray-300" />
                }
              </button>
            </div>

            <div className="space-y-1 mb-4">
              {page.niche && <p className="text-xs text-gray-500"><span className="font-medium text-gray-700">Niche:</span> {page.niche}</p>}
              {page.target_audience && <p className="text-xs text-gray-500"><span className="font-medium text-gray-700">Audience:</span> {page.target_audience}</p>}
              {page.country && <p className="text-xs text-gray-500"><span className="font-medium text-gray-700">Country:</span> {page.country}</p>}
              {page.brand_voice && <p className="text-xs text-gray-500"><span className="font-medium text-gray-700">Voice:</span> {page.brand_voice}</p>}
            </div>

            <button
              onClick={() => runNicheResearch(page)}
              disabled={researchLoading === page.id || !page.niche}
              className="w-full text-xs border border-blue-200 text-blue-600 rounded-lg py-2 hover:bg-blue-50 disabled:opacity-50"
              title={!page.niche ? 'Set a niche first' : ''}
            >
              {researchLoading === page.id ? 'Running research...' : 'Run Niche Research'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
