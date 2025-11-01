create table twitter_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id text not null, -- This should correspond to your Clerk user ID
  consumer_key text not null,
  consumer_secret text not null,
  access_token text not null,
  access_token_secret text not null,
  created_at timestamp with time zone default timezone('utc', now())
);

-- Enable Row Level Security (RLS)
alter table twitter_credentials enable row level security;

-- Policy for users to view and manage their own credentials
create policy "Users can manage their own twitter credentials."
  on twitter_credentials for all
  using (auth.uid()::text = user_id);