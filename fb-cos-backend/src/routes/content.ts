import { Router, Request, Response } from 'express';
import { supabase } from '../services/supabase';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { page_id, status, date_from, date_to, scheduled_today } = req.query;

  let query = supabase
    .from('content_calendar')
    .select('*')
    .order('scheduled_date')
    .order('posting_time');

  if (page_id) query = query.eq('page_id', page_id as string);
  if (status) query = query.eq('status', status as string);
  if (date_from) query = query.gte('scheduled_date', date_from as string);
  if (date_to) query = query.lte('scheduled_date', date_to as string);
  if (scheduled_today === 'true') {
    const today = new Date().toISOString().split('T')[0];
    query = query.eq('scheduled_date', today);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.get('/:id', async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('content_calendar')
    .select('*')
    .eq('id', req.params.id)
    .single();
  if (error) return res.status(404).json({ error: 'Entry not found' });
  res.json(data);
});

router.patch('/:id', async (req: Request, res: Response) => {
  const allowed = [
    'title', 'hook', 'caption', 'cta', 'image_prompt', 'image_url', 'hashtags',
    'visual_style', 'emotional_trigger', 'status', 'rejection_note',
    'scheduled_date', 'posting_time', 'content_type',
  ];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No valid fields to update' });

  const { data, error } = await supabase
    .from('content_calendar')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.delete('/:id', async (req: Request, res: Response) => {
  const { error } = await supabase.from('content_calendar').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
});

// Stats endpoint for dashboard
router.get('/stats/summary', async (req: Request, res: Response) => {
  const { page_id } = req.query;

  let base = supabase.from('content_calendar').select('status', { count: 'exact', head: false });
  if (page_id) base = base.eq('page_id', page_id as string);

  const [drafts, approved, scheduled, posted, failed] = await Promise.all([
    supabase.from('content_calendar').select('*', { count: 'exact', head: true }).eq('status', 'draft').eq(page_id ? 'page_id' : 'status', page_id || 'draft'),
    supabase.from('content_calendar').select('*', { count: 'exact', head: true }).eq('status', 'approved').eq(page_id ? 'page_id' : 'status', page_id || 'approved'),
    supabase.from('content_calendar').select('*', { count: 'exact', head: true }).eq('status', 'scheduled').eq(page_id ? 'page_id' : 'status', page_id || 'scheduled'),
    supabase.from('content_calendar').select('*', { count: 'exact', head: true }).eq('status', 'posted').eq(page_id ? 'page_id' : 'status', page_id || 'posted'),
    supabase.from('content_calendar').select('*', { count: 'exact', head: true }).eq('status', 'failed').eq(page_id ? 'page_id' : 'status', page_id || 'failed'),
  ]);

  res.json({
    draft: drafts.count ?? 0,
    approved: approved.count ?? 0,
    scheduled: scheduled.count ?? 0,
    posted: posted.count ?? 0,
    failed: failed.count ?? 0,
  });
});

export default router;
