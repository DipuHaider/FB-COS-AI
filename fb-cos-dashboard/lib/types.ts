export type ContentType = 'Educational' | 'Emotional' | 'Entertainment' | 'Authority' | 'Engagement' | 'Promotional';
export type PostStatus = 'draft' | 'approved' | 'scheduled' | 'posted' | 'failed';

export interface Page {
  id: string;
  page_id: string;
  page_name: string;
  niche: string | null;
  target_audience: string | null;
  country: string | null;
  brand_voice: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ContentEntry {
  id: string;
  page_id: string;
  scheduled_date: string;
  posting_time: string;
  content_type: ContentType;
  title: string | null;
  hook: string | null;
  caption: string | null;
  cta: string | null;
  image_prompt: string | null;
  image_url: string | null;
  hashtags: string[] | null;
  visual_style: string | null;
  emotional_trigger: string | null;
  status: PostStatus;
  meta_post_id: string | null;
  rejection_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsSummary {
  id: string;
  reach: number;
  impressions: number;
  saves: number;
  shares: number;
  comments: number;
  reactions: number;
  link_clicks: number;
  snapshot_at: string;
  content_calendar: {
    title: string;
    scheduled_date: string;
    content_type: ContentType;
    hook: string;
  };
}

export const CONTENT_TYPE_COLORS: Record<ContentType, string> = {
  Educational:   'bg-blue-100 text-blue-800 border-blue-300',
  Emotional:     'bg-red-100 text-red-800 border-red-300',
  Entertainment: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Authority:     'bg-purple-100 text-purple-800 border-purple-300',
  Engagement:    'bg-green-100 text-green-800 border-green-300',
  Promotional:   'bg-orange-100 text-orange-800 border-orange-300',
};

export const STATUS_COLORS: Record<PostStatus, string> = {
  draft:     'bg-gray-100 text-gray-600',
  approved:  'bg-emerald-100 text-emerald-700',
  scheduled: 'bg-blue-100 text-blue-700',
  posted:    'bg-indigo-100 text-indigo-700',
  failed:    'bg-red-100 text-red-700',
};
