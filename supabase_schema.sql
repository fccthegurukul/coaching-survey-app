-- Update the constraint to allow ratings from 1 to 10
-- If you are starting fresh, use this:
drop table if exists coaching_ratings;

create table coaching_ratings (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  rating integer check (rating >= 1 and rating <= 10),
  form_id text default 'coaching_feedback_v1',
  is_anonymous boolean default true
);

alter table coaching_ratings enable row level security;

create policy "Allow anonymous inserts"
on coaching_ratings
for insert
to anon
with check (true);
