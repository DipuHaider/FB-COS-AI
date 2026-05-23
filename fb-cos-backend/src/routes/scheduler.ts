import { Router, Request, Response } from 'express';
import { supabase } from '../services/supabase';
import { schedulePost, publishPostNow } from '../services/meta';

const router = Router();

// POST /api/scheduler/post/:id
router.post('/post/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { publish_now = false } = req.body;

  const { data: entry, error: entryErr } = await supabase
    .from('content_calendar').select('*').eq('id', id).single();
  if (entryErr || !entry) return res.status(404).json({ error: 'Entry not found' });

  if (entry.status !== 'approved') {
    return res.status(400).json({ error: `Cannot post entry with status "${entry.status}". Must be "approved".` });
  }
  if (!entry.image_url) {
    return res.status(400).json({ error: 'image_url must be set before posting' });
  }

  const { data: page, error: pageErr } = await supabase
    .from('pages').select('*').eq('id', entry.page_id).single();
  if (pageErr || !page) return res.status(404).json({ error: 'Page not found' });

  const caption = [entry.caption, '', (entry.hashtags || []).join(' ')]
    .filter(Boolean)
    .join('\n');

  try {
    let metaPostId: string;

    if (publish_now) {
      metaPostId = await publishPostNow(page.access_token, page.page_id, caption, entry.image_url);
      await supabase.from('content_calendar').update({ meta_post_id: metaPostId, status: 'posted' }).eq('id', id);
      res.json({ success: true, meta_post_id: metaPostId, status: 'posted' });
    } else {
      // Schedule for the entry's date + time
      const scheduledDate = new Date(`${entry.scheduled_date}T${entry.posting_time}:00`);
      const scheduledUnixTime = Math.floor(scheduledDate.getTime() / 1000);
      // Meta requires scheduled_publish_time to be at least 10 minutes in the future
      if (scheduledUnixTime < Math.floor(Date.now() / 1000) + 600) {
        return res.status(400).json({ error: 'Scheduled time must be at least 10 minutes in the future' });
      }
      metaPostId = await schedulePost(page.access_token, page.page_id, caption, entry.image_url, scheduledUnixTime);
      await supabase.from('content_calendar').update({ meta_post_id: metaPostId, status: 'scheduled' }).eq('id', id);
      res.json({ success: true, meta_post_id: metaPostId, status: 'scheduled', scheduled_for: scheduledDate.toISOString() });
    }
  } catch (err: unknown) {
    await supabase.from('content_calendar').update({ status: 'failed' }).eq('id', id);
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

export default router;
