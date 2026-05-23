-- FB-COS Database Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql

-- Pages table (one row per Facebook page)
create table if not exists pages (
  id              uuid primary key default gen_random_uuid(),
  page_id         text unique not null,
  page_name       text not null,
  niche           text,
  target_audience text,
  country         text,
  access_token    text not null,
  brand_voice     text,
  is_active       boolean default true,
  created_at      timestamptz default now()
);

-- Content calendar
create table if not exists content_calendar (
  id                uuid primary key default gen_random_uuid(),
  page_id           uuid references pages(id) on delete cascade,
  scheduled_date    date not null,
  posting_time      time not null default '09:00',
  content_type      text check (content_type in (
                      'Educational','Emotional','Entertainment',
                      'Authority','Engagement','Promotional'
                    )),
  title             text,
  hook              text,
  caption           text,
  cta               text,
  image_prompt      text,
  image_url         text,
  hashtags          text[],
  visual_style      text,
  emotional_trigger text,
  status            text default 'draft' check (status in (
                      'draft','approved','scheduled','posted','failed'
                    )),
  meta_post_id      text,
  rejection_note    text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- Analytics snapshots
create table if not exists post_analytics (
  id                   uuid primary key default gen_random_uuid(),
  content_calendar_id  uuid references content_calendar(id) on delete cascade,
  page_id              uuid references pages(id) on delete cascade,
  reach                int default 0,
  impressions          int default 0,
  saves                int default 0,
  shares               int default 0,
  comments             int default 0,
  reactions            int default 0,
  link_clicks          int default 0,
  follower_delta       int default 0,
  snapshot_at          timestamptz default now()
);

-- Auto-update updated_at on content_calendar
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists content_calendar_updated_at on content_calendar;
create trigger content_calendar_updated_at
  before update on content_calendar
  for each row execute procedure update_updated_at();

-- Indexes for common queries
create index if not exists idx_content_calendar_page_date on content_calendar(page_id, scheduled_date);
create index if not exists idx_content_calendar_status on content_calendar(status);
create index if not exists idx_post_analytics_page on post_analytics(page_id);

-- Row-level security (enable and add policies before going to production)
alter table pages enable row level security;
alter table content_calendar enable row level security;
alter table post_analytics enable row level security;

-- Temporary open policy for development — restrict in production
create policy "Allow all for service role" on pages for all using (true);
create policy "Allow all for service role" on content_calendar for all using (true);
create policy "Allow all for service role" on post_analytics for all using (true);
