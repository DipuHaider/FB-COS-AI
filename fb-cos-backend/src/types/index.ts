export type ContentType = 'Educational' | 'Emotional' | 'Entertainment' | 'Authority' | 'Engagement' | 'Promotional';
export type PostStatus = 'draft' | 'approved' | 'scheduled' | 'posted' | 'failed';

export interface Page {
  id: string;
  page_id: string;
  page_name: string;
  niche: string | null;
  target_audience: string | null;
  country: string | null;
  access_token: string;
  brand_voice: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ContentCalendarEntry {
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

export interface PostAnalytics {
  id: string;
  content_calendar_id: string;
  page_id: string;
  reach: number;
  impressions: number;
  saves: number;
  shares: number;
  comments: number;
  reactions: number;
  link_clicks: number;
  follower_delta: number;
  snapshot_at: string;
}

export interface NicheResearch {
  pain_points: string[];
  content_pillars: Array<{
    name: string;
    percentage: number;
    post_ideas: string[];
  }>;
  viral_post_ideas: string[];
  emotional_triggers: string[];
  hashtags: string[];
  best_posting_times: string[];
  brand_voice: string;
}

export interface ContentPlanDay {
  day: number;
  date: string;
  content_type: ContentType;
  title: string;
  hook: string;
  caption: string;
  cta: string;
  image_prompt: string;
  visual_style: string;
  emotional_trigger: string;
  posting_time: string;
  hashtags: string[];
}
