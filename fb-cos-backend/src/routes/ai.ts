import { Router, Request, Response } from 'express';
import { supabase } from '../services/supabase';
import { generateNicheResearch, generate30DayPlan, generateCaption, generateImagePrompt } from '../services/claude';
import { Page, ContentCalendarEntry } from '../types';

const router = Router();

// POST /api/ai/niche-research
router.post('/niche-research', async (req: Request, res: Response) => {
  const { page_id } = req.body;
  if (!page_id) return res.status(400).json({ error: 'page_id required' });

  const { data: page, error } = await supabase.from('pages').select('*').eq('id', page_id).single();
  if (error || !page) return res.status(404).json({ error: 'Page not found' });

  if (!page.niche) return res.status(400).json({ error: 'Page must have a niche set before running research' });

  try {
    const research = await generateNicheResearch(page as Page);
    // Persist brand_voice back to the page
    await supabase.from('pages').update({ brand_voice: research.brand_voice }).eq('id', page_id);
    res.json(research);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

// POST /api/ai/generate-plan
router.post('/generate-plan', async (req: Request, res: Response) => {
  const { page_id, start_date } = req.body;
  if (!page_id || !start_date) return res.status(400).json({ error: 'page_id and start_date required' });

  const { data: page, error } = await supabase.from('pages').select('*').eq('id', page_id).single();
  if (error || !page) return res.status(404).json({ error: 'Page not found' });

  try {
    const plan = await generate30DayPlan(page as Page, start_date);

    const rows = plan.map((day) => ({
      page_id,
      scheduled_date: day.date,
      posting_time: day.posting_time,
      content_type: day.content_type,
      title: day.title,
      hook: day.hook,
      caption: day.caption,
      cta: day.cta,
      image_prompt: day.image_prompt,
      visual_style: day.visual_style,
      emotional_trigger: day.emotional_trigger,
      hashtags: day.hashtags,
      status: 'draft',
    }));

    const { data: inserted, error: insertError } = await supabase
      .from('content_calendar')
      .insert(rows)
      .select();

    if (insertError) return res.status(500).json({ error: insertError.message });
    res.status(201).json({ inserted_count: inserted?.length ?? 0, entries: inserted });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

// POST /api/ai/generate-caption
router.post('/generate-caption', async (req: Request, res: Response) => {
  const { content_calendar_id } = req.body;
  if (!content_calendar_id) return res.status(400).json({ error: 'content_calendar_id required' });

  const { data: entry, error: entryErr } = await supabase
    .from('content_calendar').select('*').eq('id', content_calendar_id).single();
  if (entryErr || !entry) return res.status(404).json({ error: 'Entry not found' });

  const { data: page, error: pageErr } = await supabase
    .from('pages').select('*').eq('id', entry.page_id).single();
  if (pageErr || !page) return res.status(404).json({ error: 'Page not found' });

  try {
    const caption = await generateCaption(entry as ContentCalendarEntry, page as Page);
    await supabase.from('content_calendar').update({ caption }).eq('id', content_calendar_id);
    res.json({ caption });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

// POST /api/ai/generate-image-prompt
router.post('/generate-image-prompt', async (req: Request, res: Response) => {
  const { content_calendar_id } = req.body;
  if (!content_calendar_id) return res.status(400).json({ error: 'content_calendar_id required' });

  const { data: entry, error: entryErr } = await supabase
    .from('content_calendar').select('*').eq('id', content_calendar_id).single();
  if (entryErr || !entry) return res.status(404).json({ error: 'Entry not found' });

  const { data: page, error: pageErr } = await supabase
    .from('pages').select('*').eq('id', entry.page_id).single();
  if (pageErr || !page) return res.status(404).json({ error: 'Page not found' });

  try {
    const image_prompt = await generateImagePrompt(entry as ContentCalendarEntry, page as Page);
    await supabase.from('content_calendar').update({ image_prompt }).eq('id', content_calendar_id);
    res.json({ image_prompt });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ error: msg });
  }
});

export default router;
