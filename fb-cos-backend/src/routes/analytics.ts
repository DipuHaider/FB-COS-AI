import { Router, Request, Response } from 'express';
import { supabase } from '../services/supabase';
import { getPostInsights, getPageInsights } from '../services/meta';

const router = Router();

// GET /api/analytics/:page_id — pulls fresh insights from Meta and stores them
router.get('/:page_id', async (req: Request, res: Response) => {
  const { page_id } = req.params;
  const { days = '7' } = req.query;

  const { data: page, error: pageErr } = await supabase
    .from('pages').select('*').eq('id', page_id).single();
  if (pageErr || !page) return res.status(404).json({ error: 'Page not found' });

  // Fetch posted entries with meta_post_id
  const { data: entries } = await supabase
    .from('content_calendar')
    .select('id, meta_post_id, title, scheduled_date, content_type')
    .eq('page_id', page_id)
    .eq('status', 'posted')
    .not('meta_post_id', 'is', null);

  const postResults = [];
  for (const entry of entries || []) {
    try {
      const insights = await getPostInsights(entry.meta_post_id!, page.access_token);
      const analyticsRow = {
        content_calendar_id: entry.id,
        page_id,
        reach: insights['post_reach'] || 0,
        impressions: insights['post_impressions'] || 0,
        saves: insights['post_saved'] || 0,
        shares: 0,
        comments: 0,
        reactions: 0,
        link_clicks: insights['post_clicks'] || 0,
      };
      await supabase.from('post_analytics').upsert(analyticsRow, { onConflict: 'content_calendar_id' });
      postResults.push({ ...entry, insights });
    } catch {
      postResults.push({ ...entry, insights: null });
    }
  }

  // Page-level insights
  const daysNum = parseInt(days as string, 10);
  const until = Math.floor(Date.now() / 1000);
  const since = until - daysNum * 86400;
  let pageInsights = null;
  try {
    pageInsights = await getPageInsights(page.page_id, page.access_token, since, until);
  } catch {
    // non-critical, skip
  }

  res.json({ page_insights: pageInsights, post_results: postResults });
});

// GET /api/analytics/:page_id/summary — stored analytics from DB
router.get('/:page_id/summary', async (req: Request, res: Response) => {
  const { page_id } = req.params;
  const { data, error } = await supabase
    .from('post_analytics')
    .select('*, content_calendar(title, scheduled_date, content_type, hook)')
    .eq('page_id', page_id)
    .order('snapshot_at', { ascending: false })
    .limit(50);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
