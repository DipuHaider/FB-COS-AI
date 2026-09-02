import Anthropic from '@anthropic-ai/sdk';
import { Page, ContentCalendarEntry, NicheResearch, ContentPlanDay, ContentType } from '../types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-opus-5';

// Content type distribution: 40% Educational, 20% Emotional, 15% Entertainment,
// 10% Authority, 10% Engagement, 5% Promotional (totals to 30 days)
const CONTENT_DISTRIBUTION: ContentType[] = [
  ...Array(12).fill('Educational'),
  ...Array(6).fill('Emotional'),
  ...Array(4).fill('Entertainment'),
  ...Array(3).fill('Authority'),
  ...Array(3).fill('Engagement'),
  ...Array(2).fill('Promotional'),
] as ContentType[];

function interleaveTypes(types: ContentType[]): ContentType[] {
  const groups: Record<string, ContentType[]> = {};
  for (const t of types) {
    if (!groups[t]) groups[t] = [];
    groups[t].push(t);
  }
  const keys = Object.keys(groups);
  const result: ContentType[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const key of keys) {
      if (groups[key].length > 0) {
        result.push(groups[key].shift()!);
        added = true;
      }
    }
  }
  return result;
}

function extractJson(text: string): string {
  const fenceMatch = text.match(/```(?:json)?\n?([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  const start = text.indexOf('[');
  const objStart = text.indexOf('{');
  if (start !== -1 && (objStart === -1 || start < objStart)) {
    return text.slice(start, text.lastIndexOf(']') + 1);
  }
  if (objStart !== -1) {
    return text.slice(objStart, text.lastIndexOf('}') + 1);
  }
  return text.trim();
}

// Opus 5 runs adaptive thinking by default, so content[0] is normally a
// thinking block — always pick the text block out rather than indexing.
function textFrom(msg: Anthropic.Message): string {
  const block = msg.content.find((b) => b.type === 'text');
  return block ? block.text : '';
}

export async function generateNicheResearch(page: Page): Promise<NicheResearch> {
  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    messages: [
      {
        role: 'user',
        content: `You are a senior social media strategist. Analyze this Facebook page and return ONLY a valid JSON object with no extra text, no markdown fences.

Page niche: ${page.niche}
Target country: ${page.country}
Target audience: ${page.target_audience}

Return this exact JSON structure (fill in real, specific values for this brand):
{
  "pain_points": ["specific pain point 1", "specific pain point 2", "specific pain point 3", "specific pain point 4", "specific pain point 5"],
  "content_pillars": [
    { "name": "Educational", "percentage": 40, "post_ideas": ["specific idea 1", "specific idea 2", "specific idea 3"] },
    { "name": "Emotional", "percentage": 20, "post_ideas": ["specific idea 1", "specific idea 2", "specific idea 3"] },
    { "name": "Entertainment", "percentage": 15, "post_ideas": ["specific idea 1", "specific idea 2", "specific idea 3"] },
    { "name": "Authority", "percentage": 10, "post_ideas": ["specific idea 1", "specific idea 2", "specific idea 3"] },
    { "name": "Engagement", "percentage": 10, "post_ideas": ["specific idea 1", "specific idea 2", "specific idea 3"] },
    { "name": "Promotional", "percentage": 5, "post_ideas": ["specific idea 1", "specific idea 2", "specific idea 3"] }
  ],
  "viral_post_ideas": ["idea 1", "idea 2", "idea 3", "idea 4", "idea 5", "idea 6", "idea 7", "idea 8", "idea 9", "idea 10"],
  "emotional_triggers": ["aspiration", "identity", "fomo", "belonging", "pride"],
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5", "#tag6", "#tag7", "#tag8", "#tag9", "#tag10", "#tag11", "#tag12", "#tag13", "#tag14", "#tag15"],
  "best_posting_times": ["9:00 AM", "12:00 PM", "6:00 PM"],
  "brand_voice": "1-2 sentence description of the brand voice and tone"
}`,
      },
    ],
  });

  const raw = textFrom(msg) || '{}';
  return JSON.parse(extractJson(raw)) as NicheResearch;
}

export async function generate30DayPlan(page: Page, startDate: string): Promise<ContentPlanDay[]> {
  const types = interleaveTypes(CONTENT_DISTRIBUTION);
  const typeAssignment = types.map((t, i) => `Day ${i + 1}: ${t}`).join('\n');

  const msg = await anthropic.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    thinking: { type: 'adaptive' },
    messages: [
      {
        role: 'user',
        content: `You are a senior social media content strategist. Create a 30-day Facebook content calendar. Return ONLY a valid JSON array — no markdown fences, no extra text.

Brand: ${page.page_name}
Niche: ${page.niche}
Target audience: ${page.target_audience}
Country: ${page.country}
Brand voice: ${page.brand_voice || 'professional, engaging, and authentic'}
Start date: ${startDate}

Assign content types exactly as listed (do not change):
${typeAssignment}

For each of the 30 days return an object with these exact fields:
{
  "day": 1,
  "date": "YYYY-MM-DD",
  "content_type": "Educational",
  "title": "concise post title",
  "hook": "attention-grabbing opening line, exactly 1 sentence, under 125 characters",
  "caption": "full Facebook caption using HOOK → PROBLEM → STORY → VALUE → CTA structure, 500-1800 characters, use line breaks, use 2-4 emojis naturally",
  "cta": "specific call to action, one sentence",
  "image_prompt": "detailed cinematic image prompt for Midjourney/Ideogram: describe subject, lighting, camera angle, color palette, mood, background, text area, --ar 4:5",
  "visual_style": "2-4 word visual style description",
  "emotional_trigger": "primary emotional trigger (one word or short phrase)",
  "posting_time": "HH:MM",
  "hashtags": ["#relevant1", "#relevant2", "#relevant3", "#relevant4", "#relevant5"]
}

Return a JSON array of exactly 30 such objects.`,
      },
    ],
  }).finalMessage();

  const raw = textFrom(msg) || '[]';
  return JSON.parse(extractJson(raw)) as ContentPlanDay[];
}

export async function generateCaption(entry: ContentCalendarEntry, page: Page): Promise<string> {
  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    messages: [
      {
        role: 'user',
        content: `You are a social media copywriter for ${page.page_name}, a ${page.niche} brand targeting ${page.target_audience} in ${page.country}.
Brand voice: ${page.brand_voice || 'professional and engaging'}

Write a fresh Facebook caption using the HOOK → PROBLEM → STORY → VALUE → CTA formula.

Post details:
- Title: ${entry.title}
- Content type: ${entry.content_type}
- Hook to use (first line): ${entry.hook}
- CTA: ${entry.cta}
- Emotional trigger: ${entry.emotional_trigger}

Rules:
- Start with the exact hook provided (it must be the very first line)
- Total caption: 500-1800 characters
- Use paragraph breaks (blank lines) for readability
- Use 2-4 emojis naturally placed (not at every sentence)
- End with the CTA
- Do NOT include hashtags (added separately)
- Return ONLY the caption text`,
      },
    ],
  });

  return textFrom(msg).trim();
}

export async function generateImagePrompt(entry: ContentCalendarEntry, page: Page): Promise<string> {
  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    messages: [
      {
        role: 'user',
        content: `Generate a detailed AI image prompt for a Facebook post. Return ONLY the prompt text — no intro, no labels, no extra commentary.

Brand: ${page.page_name} (${page.niche})
Post title: ${entry.title}
Content type: ${entry.content_type}
Emotional tone: ${entry.emotional_trigger}
Visual style: ${entry.visual_style || 'modern, clean, vibrant'}
Target audience: ${page.target_audience}

The prompt must naturally include: subject, lighting style, camera angle, color palette, emotional atmosphere, background/setting, text-safe area at top or bottom, aspect ratio --ar 4:5. Quality tags: cinematic, 8k, sharp focus, photorealistic or illustration style as appropriate.`,
      },
    ],
  });

  return textFrom(msg).trim();
}
