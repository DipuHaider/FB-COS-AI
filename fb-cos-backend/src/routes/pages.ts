import { Router, Request, Response } from 'express';
import { supabase } from '../services/supabase';
import { verifyToken } from '../services/meta';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { is_active } = req.query;
  let query = supabase.from('pages').select('id,page_id,page_name,niche,target_audience,country,brand_voice,is_active,created_at').order('page_name');
  if (is_active !== undefined) query = query.eq('is_active', is_active === 'true');
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.get('/:id', async (req: Request, res: Response) => {
  const { data, error } = await supabase.from('pages').select('*').eq('id', req.params.id).single();
  if (error) return res.status(404).json({ error: 'Page not found' });
  res.json(data);
});

router.post('/', async (req: Request, res: Response) => {
  const { page_id, page_name, niche, target_audience, country, access_token, brand_voice } = req.body;
  if (!page_id || !page_name || !access_token) {
    return res.status(400).json({ error: 'page_id, page_name, and access_token are required' });
  }
  const { data, error } = await supabase
    .from('pages')
    .insert({ page_id, page_name, niche, target_audience, country, access_token, brand_voice })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/:id', async (req: Request, res: Response) => {
  const allowed = ['page_name', 'niche', 'target_audience', 'country', 'access_token', 'brand_voice', 'is_active'];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  const { data, error } = await supabase.from('pages').update(updates).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Verify a page's access token is still valid
router.post('/:id/verify-token', async (req: Request, res: Response) => {
  const { data: page, error } = await supabase.from('pages').select('access_token').eq('id', req.params.id).single();
  if (error || !page) return res.status(404).json({ error: 'Page not found' });
  const result = await verifyToken(page.access_token);
  res.json(result);
});

export default router;
